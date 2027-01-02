import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import type { PluginServerContext } from "@getpaseo/plugin/server";
import { z } from "zod";
import { accountsEvent, applyRpc, checkRpc, limitRpc, planRpc, saverSettings, tellRpc, undoRpc, type SaverValues, type Undo } from "../shared/saver";
import { changeSettingsFile, isLeaving, readSettingsFile } from "./leaving";
import { paseoVersion, testedPaseo } from "./paseo-version";

type Entry = Record<string, unknown>;
/** The parts of Paseo's settings used here. */
export type Config = {
  tools?: { enabled?: boolean; groups?: Record<string, boolean> };
  providers?: Record<string, Entry>;
  agentProfiles?: Entry[];
  metadataGeneration?: { providers?: { provider: string }[] };
  /** Set where the rest is as in Paseo's settings file (fromFile()): the settings Paseo runs with. */
  running?: Config;
};
/** Where Paseo's settings file (config.json) keeps them. */
export type SettingsFile = { daemon?: Pick<Config, "tools" | "agentProfiles">; agents?: Pick<Config, "providers" | "metadataGeneration"> };
export type Patch = Omit<Config, "running"> & { removeProviders?: string[] };
type Paseo = {
  config: { get(): Promise<Config | { config: Config }>; patch(patch: Patch): Promise<unknown> };
  providers: {
    listAvailable(): Promise<{ providers: { provider: string; available: boolean }[] }>;
    diagnostic(provider: string): Promise<{ diagnostic: string }>;
  };
  agents: {
    /** Asks nothing: a handle. Its address names the daemon that answers here. */
    ref(id: string): { address: { serverId: string } };
    list(query: object): Promise<{ entries: { agent: { provider: string } }[]; pageInfo: { nextCursor: string | null } }>;
  };
  /** Paseo's client API has it (0.21.5 to 0.22.4); the plugin SDK does not name it. */
  observeEvents?(events: string[], options?: { signal?: AbortSignal }): { ready?: Promise<unknown>; subscribe(observer: { snapshot(): void; update(message: unknown): void }): unknown };
};

/**
 * Added to the instructions of chats that have Paseo's tools while the token saver is on: each line costs tokens, so keep it
 * short. The others get none: in Codex, which names all of Paseo's tools in one line, the rules would cost more than the
 * tools did, and a changed system prompt makes an older Claude chat lose its prompt cache.
 */
const RULES = `## Paseo
- Solo first. Native subagents for bounded local work; Paseo agents only for cross-provider, parallel or resumable work the user approved.
- Only a Lead the user assigned or asked for starts or messages Paseo agents. Others report findings, changes, tests and blockers.
- After a long pause in a long chat, suggest a new one with a short handoff: goal, files, state, checks.
- No redundant context, no polling loops.
- Lead: pick a fitting profile; at most 3 workers, no recursive delegation; reuse a worker only if its context is relevant and recent. Brief each one: goal, paths, constraints, acceptance. Workers that write at the same time each get their own worktree (create_workspace). Tell the user when a worker waits for a permission. Collect brief results, then verify.`;
/** A chat does not see which profile started it. */
const YOU_LEAD = "\n- You are the Lead.";
/** The rules for a chat with this provider; empty when it has no Paseo tools. */
export function rulesFor(provider: string, config: Config): string {
  // Without the group "orchestration" there are no tools for other agents.
  if (config.tools?.enabled === false || config.tools?.groups?.orchestration === false || (config.providers?.[provider]?.paseoTools as Entry | undefined)?.enabled === false) return "";
  return RULES + (provider.startsWith("token-saver-") ? YOU_LEAD : "");
}

const NO_TOOLS = { enabled: false };
/**
 * Leaves create_agent, send_agent_prompt, get_agent_activity, get_agent_status, the four list_ tools a lead needs,
 * create_workspace (the only way to a worktree), cancel_agent and archive_agent (to stop and tidy up workers), and
 * subscribe_agent / unsubscribe_agent (told when a worker settles: no polling). Browser tools go with their group.
 * A deny list: each new Paseo tool stays on until it is listed here.
 */
const LEAD_TOOLS = {
  enabled: true,
  disabledTools: [
    "archive_workspace", "capture_terminal", "create_heartbeat",
    "create_schedule", "create_terminal", "delete_heartbeat", "delete_schedule",
    "inspect_provider", "inspect_schedule", "inspect_workspace", "kill_agent", "kill_terminal",
    "list_agent_subscriptions", "list_hosts", "list_pending_permissions", "list_schedules", "list_terminals",
    "list_workspace_scripts", "list_workspaces", "pause_schedule", "rename_workspace", "respond_to_permission",
    "resume_schedule", "run_schedule_once", "schedule_logs", "send_terminal_keys", "set_agent_mode", "speak",
    "start_workspace_script", "stop_workspace_script", "subscribe_change_request", "unsubscribe_change_request",
    "update_agent", "update_schedule", "update_workspace",
  ],
};
/** Tool groups few chats need; their descriptions cost tokens in each. */
const GROUPS = ["schedules", "changeRequests", "browser"];
/** Those of them that a new Paseo has on. */
const PASEO_GROUPS = ["schedules", "changeRequests"];

const profile = (id: string, name: string, provider: string, notes: string) => ({ id: `token-saver-${id}`, name: `${name} (Token saver)`, provider, notes });
const LEAD_NOTES = "Lead with only the Paseo tools it needs. Orchestration, planning, delegation and synthesis.";
/** What each provider gets, if it is available. Workers need no provider entry of their own: the normal one has no Paseo tools. */
const SETUP: Record<string, { tools: Entry; providers: Record<string, Entry>; profiles: Entry[] }> = {
  claude: {
    tools: NO_TOOLS,
    providers: { "token-saver-claude-lead": { extends: "claude", label: "Claude Lead (Token saver)", paseoTools: LEAD_TOOLS } },
    profiles: [
      profile("claude-worker", "Claude Worker", "claude", "Lean Claude worker. Default for coding, edits and focused tasks."),
      profile("claude-lead", "Claude Lead", "token-saver-claude-lead", LEAD_NOTES),
    ],
  },
  codex: {
    tools: NO_TOOLS,
    providers: {},
    profiles: [profile("codex-worker", "Codex Worker", "codex", "Lean Codex worker and reviewer. Second opinion, diff review, parallel slices.")],
  },
  antigravity: {
    tools: LEAD_TOOLS,
    providers: {},
    profiles: [profile("antigravity-lead", "Antigravity Lead", "antigravity", LEAD_NOTES)],
  },
};

/** An added provider after switching off, while chats still use it: without it they could not go on. No limits any more. */
const UNLIMITED = { enabled: true, disabledTools: [] };
const unlimited = (entry: Entry): Entry => ({ ...entry, paseoTools: UNLIMITED });
/** No limits, or only what the token saver leaves behind. */
const isFree = (entry?: Entry) => !entry?.paseoTools || isDeepStrictEqual(entry.paseoTools, UNLIMITED);
/** Exactly these limits. Paseo merges inside `paseoTools`: an empty list may be left from the last switch-off. */
const hasLimits = (value: Entry, entry?: Entry) => isDeepStrictEqual({ disabledTools: [], ...(entry?.paseoTools as Entry) }, { disabledTools: [], ...value });
/** Its ids, as far as they are still exactly as left behind. */
function leftovers(config: Config): string[] {
  const added = Object.values(SETUP).flatMap((one) => Object.entries(one.providers));
  return added.filter(([id, entry]) => isDeepStrictEqual(config.providers?.[id], unlimited(entry))).map(([id]) => id);
}
/** Providers that agent profiles or the settings for generated texts use. */
const usedBy = (profiles: Entry[], config: Config) => new Set([...profiles, ...(config.metadataGeneration?.providers ?? [])].map(({ provider }) => provider));

/**
 * The accounts added to a provider (Paseo 0.23): each is a provider of its own that takes no limits from the first one. Only
 * those both in Paseo's file and known to Paseo: one written or deleted there by hand comes or goes with its next start.
 */
const accounts = ({ providers = {}, running = { providers } }: Config, base: string) =>
  Object.entries(running.providers ?? {}).filter(([id, one]) => id in providers && one.extends === base && one.instanceSettings).map(([id]) => id);

/**
 * What to change, skipping all the user already has; null when none of the providers is available. `adopt`: no switch-on is
 * saved, so what is there exactly as onPatch() makes it was left behind (the plugin was removed while Paseo did not run it):
 * the next switch-off takes it back too. A limit alone may be the user's own: it counts only next to one of our names.
 */
export function plan(config: Config, available: string[], adopt = false): Undo | null {
  const ids = Object.keys(SETUP).filter((id) => available.includes(id));
  if (!ids.length) return null;
  const providers = config.providers ?? {};
  const isOurs = ([id, entry]: [string, Entry]) => adopt && isDeepStrictEqual(providers[id], entry);
  const isLeft = (one: Entry) => adopt && !!config.agentProfiles?.some((other) => isDeepStrictEqual(other, one));
  const behind = ids.filter((id) => SETUP[id].profiles.some(isLeft) || Object.entries(SETUP[id].providers).some(isOurs));
  const isLimited = (base: string, entry?: Entry) => behind.includes(base) && hasLimits(SETUP[base].tools, entry);
  const left = leftovers(config);
  const taken = new Set((config.agentProfiles ?? []).map(({ id }) => id));
  const added = ids.flatMap((id) => Object.entries(SETUP[id].providers));
  // A name of ours that another provider of the user has: the profile that needs ours would start that one.
  const foreign = added.filter(([id, entry]) => id in providers && !left.includes(id) && !isDeepStrictEqual(providers[id], entry)).map(([id]) => id);
  return {
    groups: behind.length && GROUPS.every((group) => config.tools?.groups?.[group] === false) ? PASEO_GROUPS : GROUPS.filter((group) => config.tools?.groups?.[group] === true),
    tools: ids.flatMap((base) =>
      [base, ...accounts(config, base)]
        .filter((id) => isFree(providers[id]) || isLimited(base, providers[id]))
        .map((id) => ({ id, created: !(id in providers) || (isLimited(base, providers[id]) && Object.keys(providers[id]).length === 1), value: SETUP[base].tools })),
    ),
    providers: Object.fromEntries(added.filter((one) => !(one[0] in providers) || left.includes(one[0]) || isOurs(one))),
    profiles: ids.flatMap((id) => SETUP[id].profiles).filter((one) => isLeft(one) || (!taken.has(one.id) && !foreign.includes(one.provider as string))),
  };
}

/** Whether another version of this plugin made `undo`: it sets something that this one does not. */
function fromOther({ tools, providers, profiles }: Undo): boolean {
  const ours = Object.values(SETUP);
  const known = (one: unknown, all: unknown[]) => all.some((other) => isDeepStrictEqual(one, other));
  return !(
    tools.every(({ value }) => known(value, ours.map((one) => one.tools))) &&
    Object.entries(providers).every(([id, entry]) => known(entry, ours.map((one) => one.providers[id]))) &&
    profiles.every((one) => known(one, ours.flatMap((other) => other.profiles)))
  );
}

/** Whether all that `undo` says is still as plan() found it. */
function fits(config: Config, undo: Undo): boolean {
  const now = plan(config, Object.keys(SETUP), true)!;
  const within = (some: unknown[], all: unknown[]) => some.every((one) => all.some((other) => isDeepStrictEqual(one, other)));
  return (
    within(undo.groups, now.groups) &&
    within(undo.tools, now.tools) &&
    within(Object.entries(undo.providers), Object.entries(now.providers)) &&
    within(undo.profiles, now.profiles)
  );
}

export function onPatch(config: Config, undo: Undo): Patch {
  const profiles = config.agentProfiles ?? [];
  return {
    tools: { groups: Object.fromEntries(undo.groups.map((group) => [group, false])) },
    providers: { ...undo.providers, ...Object.fromEntries(undo.tools.map(({ id, value }) => [id, { paseoTools: value }])) },
    agentProfiles: [...profiles, ...undo.profiles.filter((mine) => !profiles.some(({ id }) => id === mine.id))],
  };
}

/**
 * Undoes what is still as onPatch() made it, in Paseo's settings file or in the settings Paseo runs with; what the user changed
 * since stays, also what they changed in the file by hand. `inChats`: providers that chats use.
 */
export function offPatches(config: Config, undo: Undo, inChats: (provider: string) => boolean): Patch[] {
  const { running = config, providers = {}, agentProfiles: profiles = [] } = config;
  const loaded = running.providers ?? {};
  const metadata = config.metadataGeneration?.providers ?? [];
  const groups = undo.groups.filter((group) => [config, running].some(({ tools }) => tools?.groups?.[group] === false));
  const isMine = (one: Entry) => undo.profiles.some((mine) => isDeepStrictEqual(mine, one));
  const kept = profiles.filter((one) => !isMine(one));
  // An added provider that chats, the user's own profiles or settings use now stays, without its limits: sweep() takes it later.
  const used = usedBy(kept, config);
  const needed = (id: string) => used.has(id) || inChats(id);
  const added = Object.entries(undo.providers)
    .filter(([id, mine]) => isDeepStrictEqual(providers[id], mine) || (isDeepStrictEqual(loaded[id], mine) && (!(id in providers) || isDeepStrictEqual(providers[id], unlimited(mine)))))
    .map(([id]) => id);
  const stays = (id: string) => id in providers && needed(id); // deleted in the file by hand: gone
  const removeProviders = added.filter((id) => !stays(id));
  const stay: Record<string, Entry> = Object.fromEntries(added.filter(stays).map((id) => [id, unlimited(undo.providers[id])]));
  // A patch cannot remove one key, so an entry that only loses its `paseoTools` is removed and added again.
  const restored: Record<string, Entry> = {};
  for (const { id, created, value } of undo.tools) {
    if (!hasLimits(value, providers[id]) && !(hasLimits(value, loaded[id]) && isFree(providers[id]))) continue;
    const { paseoTools, ...rest } = providers[id] ?? {};
    // Paseo 0.23 deletes the saved API key and folder of a provider that is removed, even when the same patch adds it again.
    // And an entry written by hand in an older form, which Paseo converts only when it loads its file, cannot be sent.
    if (rest.instanceSettings || loaded[id]?.instanceSettings || (config.running && (rest.extends !== loaded[id]?.extends || (rest.command && !Array.isArray(rest.command))))) {
      if (id in providers) stay[id] = { paseoTools: UNLIMITED };
      continue;
    }
    removeProviders.push(id);
    if (id in providers && (!created || Object.keys(rest).length)) restored[id] = rest;
  }
  // Paseo drops a removed provider from this list too, so send the list along.
  const again: Patch = {};
  if (Object.keys(restored).length) again.providers = restored;
  if (metadata.some(({ provider }) => removeProviders.includes(provider))) again.metadataGeneration = { providers: metadata };
  const first: Patch = { ...again };
  if (Object.keys(stay).length) first.providers = { ...again.providers, ...stay };
  if (groups.length) first.tools = { groups: Object.fromEntries(groups.map((group) => [group, true])) };
  if (kept.length < profiles.length || running.agentProfiles?.some(isMine)) first.agentProfiles = kept;
  if (removeProviders.length) first.removeProviders = removeProviders;
  // The first one leaves Paseo's settings file right, but Paseo itself removes last: without the second it would not know
  // the entries until its next start.
  return [first, again].filter((patch) => Object.keys(patch).length);
}

/** Nothing of `undo` is there. A tool group that the user switched off themselves looks like ours: where another one is on, only the rest counts. */
function isGone(config: Config, undo: Undo): boolean {
  const back = undo.tools.length > 0 && undo.groups.some((group) => config.tools?.groups?.[group] !== false);
  return !offPatches(config, back ? { ...undo, groups: [] } : undo, () => false).length;
}

/** The accounts without limits while it is on: added since, or once more under the same name. One with `paseoTools` is the user's choice. */
export function newAccounts(config: Config, undo: Undo): Undo["tools"] {
  if (isGone(config, undo)) return []; // not applied yet, or taken back: a plan has them all
  return Object.entries(SETUP).flatMap(([base, { tools }]) =>
    accounts(config, base)
      .filter((id) => ![config, config.running].some((one) => one?.providers?.[id]?.paseoTools))
      .map((id) => ({ id, created: false, value: tools })),
  );
}

const inFile = ({ daemon = {}, agents = {} }: SettingsFile): Config => ({ tools: daemon.tools, providers: agents.providers, agentProfiles: daemon.agentProfiles, metadataGeneration: agents.metadataGeneration });
/** An agent profile of the file. Paseo converts older forms; `held`, its own copy, where it says the same. */
function asLoaded(one: Entry, held?: Entry): Entry {
  // `featureValues`: the older place of `options`. Empty, not left out: Paseo keeps its own value of what a patch leaves out.
  const whole = ({ featureValues, options, systemPrompt = "", ...rest }: Entry): Entry => ({ ...rest, options: { ...(featureValues as Entry), ...(options as Entry) }, systemPrompt });
  if (!held) return one;
  return isDeepStrictEqual(whole(one), whole(held)) ? held : whole(one);
}
/**
 * Paseo's settings as its file has them. Paseo reads the file only at its start, but writes each patch into it: an entry or a
 * list that a patch sends whole must be the file's, or what the user changed there by hand since is lost. `running`: the
 * settings Paseo runs with. Not `tested`: this Paseo may keep a part that is not in the file elsewhere.
 */
function fromFile(running: Config, tested: boolean): Config {
  assertReadable(running, []);
  let file: Config;
  try {
    file = inFile(readSettingsFile<SettingsFile>());
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return running; // Paseo writes a new one
    // Without the reason: it may quote the file, which can hold keys.
    throw new Error("Paseo's settings file (config.json) cannot be read, so Token saver changed nothing. Correct the file, then try again.");
  }
  assertReadable(file, []);
  const missing: Config = tested ? {} : running;
  return {
    tools: { ...running.tools, groups: { ...running.tools?.groups, ...file.tools?.groups } },
    providers: file.providers ?? missing.providers,
    agentProfiles: file.agentProfiles?.map((one) => asLoaded(one, running.agentProfiles?.find(({ id }) => id === one.id))) ?? missing.agentProfiles,
    metadataGeneration: file.metadataGeneration ?? missing.metadataGeneration,
    running,
  };
}
/** As isGone(), of Paseo's settings file; false when it cannot be read. */
function isGoneFromFile(undo: Undo): boolean {
  try {
    return isGone(inFile(readSettingsFile<SettingsFile>()), undo);
  } catch {
    return false;
  }
}

/** offPatches() on Paseo's settings file (parsed), for when there is no API: Paseo reads it at its next start. */
export function offFile(file: SettingsFile, undo: Undo): void {
  const { daemon = {}, agents = {} } = file;
  const config = inFile(file);
  assertReadable(config, touched(undo));
  // Chats not known: keep the provider, they may need it.
  const [first] = offPatches(config, undo, () => true);
  if (!first) return;
  const providers = { ...agents.providers };
  for (const id of first.removeProviders ?? []) delete providers[id];
  for (const [id, entry] of Object.entries(first.providers ?? {})) providers[id] = { ...providers[id], ...entry };
  file.agents = { ...agents, providers };
  file.daemon = { ...daemon };
  if (first.tools) file.daemon.tools = { ...daemon.tools, groups: { ...daemon.tools?.groups, ...first.tools.groups } };
  if (first.agentProfiles) file.daemon.agentProfiles = first.agentProfiles;
}

/** The second patch of offPatches(), after `removed` went: without what is there again or the user changed since. */
function stillMissing({ running, ...file }: Config, again: Patch, removed: string[]): Patch {
  const patch: Patch = {};
  const now = running ?? file;
  // The file has the first patch, and what the user changed there by hand since.
  // shortcut: a `command` they wrote in Paseo's older form in between is refused here until Paseo starts again; the file is right.
  const { providers, metadataGeneration } = running ? file : again;
  // Field by field, each one whole: Paseo merges inside a field in memory, but not in its file.
  for (const id of Object.keys(again.providers ?? {})) {
    const saved = providers?.[id];
    if (!saved) continue; // deleted there by hand
    const there = now.providers?.[id];
    const fields = Object.entries(saved).filter(([key]) => !there || !(key in there));
    if (!there || fields.length) patch.providers = { ...patch.providers, [id]: Object.fromEntries(fields) };
  }
  const listed = again.metadataGeneration && metadataGeneration?.providers;
  const left = listed?.filter(({ provider }) => !removed.includes(provider));
  if (listed && isDeepStrictEqual(now.metadataGeneration?.providers ?? [], left)) patch.metadataGeneration = { providers: listed };
  return patch;
}

const flag = z.boolean().optional();
const PROVIDER = z.object({ extends: z.string().optional(), paseoTools: z.object({ enabled: flag, disabledTools: z.array(z.string()).optional() }).optional() });
/** The parts of Paseo's settings the token saver reads and writes, as Paseo 0.21 has them. */
const KNOWN = z.object({
  tools: z.object({ groups: z.record(z.string(), z.boolean()).optional() }).optional(),
  providers: z.record(z.string(), PROVIDER).optional(),
  agentProfiles: z.array(z.object({ id: z.string(), provider: z.string() })).optional(),
  metadataGeneration: z.object({ providers: z.array(z.object({ provider: z.string() })).optional() }).optional(),
});
const entry = z.record(z.string(), z.unknown());
/** What plan() and offPatches() can read at all. */
const READABLE = z.object({
  tools: z.object({ groups: entry.optional() }).optional(),
  providers: z.record(z.string(), entry).optional(),
  agentProfiles: z.array(entry).optional(),
  metadataGeneration: z.object({ providers: z.array(entry).optional() }).optional(),
});
/** The providers that `undo` changes or adds. */
const touched = (undo: Undo) => [...undo.tools.map(({ id }) => id), ...Object.keys(undo.providers)];
/** The part of `undo` that `kept` does not change too. */
export function without(undo: Undo, kept: Undo): Undo {
  const ids = new Set(kept.tools.map(({ id }) => id));
  return {
    groups: undo.groups.filter((group) => !kept.groups.includes(group)),
    tools: undo.tools.filter(({ id }) => !ids.has(id)),
    providers: Object.fromEntries(Object.entries(undo.providers).filter(([id]) => !(id in kept.providers))),
    profiles: undo.profiles.filter((one) => !kept.profiles.some((theirs) => isDeepStrictEqual(theirs, one))),
  };
}
/**
 * A switch-off, or a switch-on that Paseo took in time: its `undo`, the list of agent profiles it wrote, and where its write
 * is among the changes Paseo told (`seq`).
 */
type Switch = { off: boolean; undo?: Undo; seq?: number; list?: Entry[] };
/** A switch-on's whole list of agent profiles on its way to Paseo, its turn, and the change Paseo told it with (`seq`). */
type Sent = { list: Entry[]; turn: { over: boolean }; seq?: number };
/** A list of agent profiles that Paseo told, and the number of that change. */
type Heard = { seq: number; list: Entry[] };
/**
 * What goes back after the late patch `mine` wrote its whole list of agent profiles: the list right before it, if Paseo wrote
 * it after kept's write and told no change of the profiles since (the user's, even if it ends as the late list: it stays).
 * `heard`: the last two lists Paseo told.
 */
function listBefore(heard: Heard[], kept: Switch, mine: Sent): Entry[] | undefined {
  const last = heard.at(-1);
  if (mine.seq) {
    if (mine.seq <= kept.seq! || last?.seq !== mine.seq) return undefined;
    const prev = heard.at(-2);
    return prev && prev.seq >= kept.seq! ? prev.list : kept.list!;
  }
  // Not told: it changed nothing, or Paseo tells nothing.
  // shortcut: a Paseo that tells nothing (no observeEvents): what the user changed between kept and the late patch is lost.
  return last && last.seq > kept.seq! ? undefined : kept.list!;
}
/** All that plan() may change or add. */
const OURS = Object.entries(SETUP).flatMap(([id, { providers }]) => [id, ...Object.keys(providers)]);
/** `ids`: the providers that must be as the token saver knows them, or it could not tell whether its limits are there. */
function assertReadable(config: Config, ids: string[]): void {
  if (config?.running) assertReadable(config.running, ids);
  const { error } = READABLE.safeParse(config);
  const paths = error
    ? [error.issues[0].path]
    : ids.flatMap((id) => PROVIDER.optional().safeParse(config.providers?.[id]).error?.issues.map(({ path }) => ["providers", id, ...path]) ?? []);
  const where = paths[0]?.join(".") || (error && "settings");
  if (where) throw new Error(`Paseo's settings changed (${where}), so Token saver left them as they are.`);
}
/** Why switching on may not be safe on a Paseo this plugin was not made for: its settings look different. Empty: safe. */
export function misfit(config: unknown): string {
  const known = KNOWN.safeParse(config);
  if (known.success) return "";
  const where = known.error.issues[0]?.path.join(".") || "settings";
  return `Paseo's settings changed (${where}).`;
}
/** On while switched on and not paused for a Paseo update. */
export const isOn = (values: SaverValues) => !!values.undo && !values.paused;

const DIAGNOSTIC_MS = 10_000;
const VERSION_MS = 10 * 60_000;
/** How long a Codex too old, or not known, stays so before it is asked again. */
const NOT_YET_MS = 30_000;
/** How long the list of chats may take while Paseo stops the plugin: it ends the process after 2 s. */
const LEAVING_MS = 1_000;
/** How long one change of the token saver may take before the next one goes ahead. */
const TURN_MS = 30_000;
/** Codex before 0.121 refuses to open a chat with added instructions. `text` is Paseo's own report on the provider. */
function takesRules(text: string): boolean {
  const version = /^\s*Version:[^\d\n]*(\d+)\.(\d+)\.\d/m.exec(text);
  return !!version && (Number(version[1]) > 0 || Number(version[2]) >= 121);
}

/** The daemon's own id; null when this Paseo does not tell. */
export function serverId(context: { paseo: unknown }): string | null {
  try {
    return (context.paseo as Paseo).agents.ref("none").address.serverId || null;
  } catch {
    return null;
  }
}

export function startSaver(server: PluginServerContext): () => Promise<void> {
  const settings = server.registerSettings(saverSettings);
  const version = paseoVersion();
  const tested = testedPaseo(version);
  /** New with each start of the daemon (this process lives as long as it). */
  const boot = randomUUID();
  let on = false;
  /** The settings as they were when this process started. */
  let first: SaverValues | undefined;
  /** Paseo's API, for the cleanup: a plugin gets it only with a request or a hook. */
  // From 0.23.0 on: the plugin's own API. A request's or a hook's stops working when its handler has returned.
  const own = (server as unknown as { paseo?: Paseo }).paseo;
  let api = own;
  const known = (context: { paseo: unknown }): Paseo => {
    api = own ?? (context.paseo as Paseo);
    return context.paseo as Paseo;
  };
  /** The second patch of a switch-off, when it failed. */
  let unsent: { patch: Patch; removed: string[] } | undefined;

  async function saved(): Promise<SaverValues> {
    const now = await settings.read();
    if (now.status !== "ready") throw new Error("Cannot read the plugin's settings.");
    return now.values;
  }
  async function read(paseo: Paseo): Promise<Config> {
    const now = await paseo.config.get();
    return "config" in now ? now.config : now;
  }
  /** For all that writes. */
  const current = async (paseo: Paseo): Promise<Config> => fromFile(await read(paseo), tested);
  let last: Promise<unknown> = Promise.resolve();
  /**
   * One at a time: two windows may ask at once, and each change starts from the settings it read. A turn that Paseo
   * leaves hanging fails after TURN_MS, so the next ones do not wait until the daemon restarts. `run` gets a `paseo`
   * that writes nothing once its turn is `over`: the next turns may have changed what it read.
   */
  function inTurn<T>(paseo: Paseo, run: (paseo: Paseo, turn: { over: boolean }) => Promise<T>): Promise<T> {
    const result = last.then(() => {
      const turn = { over: false };
      const guarded: Paseo = {
        ...paseo,
        config: {
          get: () => paseo.config.get(),
          patch: async (patch) => {
            if (turn.over) throw new Error("Token saver stopped waiting for Paseo, so it changed nothing more.");
            return paseo.config.patch(patch);
          },
        },
      };
      let timer: NodeJS.Timeout | undefined;
      const late = new Promise<never>(
        (_, reject) =>
          (timer = setTimeout(() => {
            turn.over = true;
            reject(new Error("Paseo did not answer in time, so Token saver stopped waiting."));
          }, TURN_MS)),
      );
      return Promise.race([run(guarded, turn), late]).finally(() => clearTimeout(timer));
    });
    last = result.catch(() => {});
    return result;
  }
  /**
   * A new one with each switch-off and each switch-on that Paseo took in time (with its `undo`): a late switch-on looks at
   * what came after it.
   */
  let lastSwitch: Switch = { off: false };
  /** The switch-on (op) undone last. Its apply can still be on its way, from another window: it would stay, with nothing saved to undo it. */
  let dropped: string | undefined;
  const sent = new Set<Sent>();
  /** The changes Paseo told, counted, and the last two lists of agent profiles among them. */
  let seq = 0;
  const heard: Heard[] = [];
  let listening = false;
  /**
   * Paseo tells every change of its settings, also the user's (status.daemon_config_changed, sent before the patch's own
   * answer), in the order it made them. A late whole-list patch can then go back to the list right before it, if Paseo wrote
   * it after the newer switch-on, even before that one's answer. Not told: as the newer switch-on wrote it.
   */
  function listen(paseo: Paseo): void {
    if (listening || !paseo.observeEvents) return;
    listening = true;
    try {
      const events = paseo.observeEvents(["status.daemon_config_changed"]);
      events.ready?.catch(() => {});
      events.subscribe({
        snapshot() {},
        update(message) {
          const { status, config } = (message as { payload?: { status?: string; config?: Config } })?.payload ?? {};
          if (status !== "daemon_config_changed" || !config?.agentProfiles) return;
          const changed = !isDeepStrictEqual(heard.at(-1)?.list, config.agentProfiles); // else another setting changed
          seq += 1;
          // One write per change, the newest one's: with the same plan, a newer switch-on's write matches an older late one too.
          // Another setting's change is no late patch's write: that one changes the profiles, or tells nothing.
          const mine = [...sent].reverse().find((one) => !one.seq && (changed || !one.turn.over) && isDeepStrictEqual(one.list, config.agentProfiles));
          if (mine) mine.seq = seq;
          if (!changed) return;
          heard.push({ seq, list: config.agentProfiles });
          if (heard.length > 2) heard.shift();
        },
      });
    } catch (error) {
      console.error("Token saver:", error);
    }
  }
  async function finish(paseo: Paseo) {
    if (!unsent) return;
    // The user may have changed these since the first patch.
    const config = await current(paseo);
    assertReadable(config, Object.keys(unsent.patch.providers ?? {}));
    const patch = stillMissing(config, unsent.patch, unsent.removed);
    if (Object.keys(patch).length) await paseo.config.patch(patch);
    unsent = undefined;
  }

  async function inChats(paseo: Paseo): Promise<Set<string>> {
    const used = new Set<string>();
    let cursor: string | null | undefined;
    do {
      const { entries, pageInfo } = await paseo.agents.list({ includeBackground: true, page: { limit: 200, ...(cursor ? { cursor } : {}) } });
      for (const { agent } of entries) used.add(agent.provider);
      cursor = pageInfo.nextCursor;
    } while (cursor);
    return used;
  }
  /** While off: removes a left-behind provider once no chat uses it. */
  async function sweep(paseo: Paseo): Promise<void> {
    if (on || !leftovers(await read(paseo)).length) return;
    const chats = await inChats(paseo);
    // Read again: the user may have changed it while the chats were listed.
    const config = await current(paseo);
    const used = new Set([...chats, ...usedBy(config.agentProfiles ?? [], config)]);
    const removeProviders = leftovers(config).filter((id) => !used.has(id));
    if (removeProviders.length && !on) await paseo.config.patch({ removeProviders });
  }

  /** Paseo's report on a Codex; false when it fails or takes longer than DIAGNOSTIC_MS. */
  function askCodex(paseo: Paseo, provider: string): Promise<boolean> {
    let timer: NodeJS.Timeout | undefined;
    const late = new Promise<boolean>((resolve) => (timer = setTimeout(resolve, DIAGNOSTIC_MS, false)));
    const asked = paseo.providers.diagnostic(provider).then(
      ({ diagnostic }) => takesRules(diagnostic),
      () => false,
    );
    return Promise.race([asked, late]).finally(() => clearTimeout(timer));
  }
  // shortcut: a Codex replaced by one before 0.121 may refuse a chat until the next report (VERSION_MS, then one more
  // chat while it refreshes); a shorter time costs more reports.
  const codex = new Map<string, { until: number; rules?: boolean; asking?: Promise<boolean> }>();
  /**
   * False while the version is not known, so that the chat opens. Only the first chat with a Codex waits for its report
   * (at most DIAGNOSTIC_MS, shared by all chats opening meanwhile); later ones get the last answer at once while an old
   * one is asked again in the background. Not known, or too old: kept only NOT_YET_MS, it may be updated.
   */
  function codexTakesRules(paseo: Paseo, provider: string, config: Config): Promise<boolean> {
    const key = JSON.stringify([provider, config.providers?.[provider], config.providers?.codex]);
    let known = codex.get(key);
    if (!known) codex.set(key, (known = { until: 0 }));
    const entry = known;
    if (entry.until < Date.now() && !entry.asking) {
      entry.asking = askCodex(paseo, provider).then((yes) => {
        Object.assign(entry, { rules: yes, until: Date.now() + (yes ? VERSION_MS : NOT_YET_MS), asking: undefined });
        return yes;
      });
    }
    return entry.rules === undefined ? entry.asking! : Promise.resolve(entry.rules);
  }

  server.handle(planRpc, async (_, context) => {
    const paseo = context.paseo as unknown as Paseo;
    const { providers } = await paseo.providers.listAvailable();
    const config = await current(paseo);
    assertReadable(config, OURS);
    const { undo } = await saved();
    return { undo: plan(config, providers.filter((one) => one.available).map((one) => one.provider), !undo) };
  });
  /** Why switching on is not safe here; empty on the Paseo versions this plugin was made for. */
  async function problem(paseo: Paseo): Promise<string> {
    if (tested) return "";
    try {
      return misfit(await read(paseo));
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  }

  server.handle(checkRpc, async (_, context) => {
    const paseo = known(context);
    const why = await problem(paseo);
    const values = await saved();
    // Disabled, then enabled: the cleanup took its changes back, the saved choice stayed. Not a switch-on under way: that one is new.
    const kept = !why && isOn(values) && isDeepStrictEqual(values, first);
    const undone = kept && isGone(await read(paseo), values.undo!);
    // Disabled with no window since Paseo's start (offFile()), and enabled while it runs on: it still keeps to the changes, its file has lost them.
    // The user's next edit of a profile would bring only the profiles back, and the next start would take that for "on".
    // Saved by a window that went away before its apply (reloaded within a second), so nothing of it is there. Or still on its way: undone first, it is stale then.
    const unapplied = !!first && values.op !== first.op && !lastSwitch.undo;
    const outdated = !why && isOn(values) && (unapplied || fromOther(values.undo!) || (kept && !undone && isGoneFromFile(values.undo!)));
    return { version, tested, boot, serverId: serverId(context), problem: why, undone, outdated };
  });
  server.handle(tellRpc, async ({ title, body, key = "token-saver-update" }) => {
    await server.notifications?.send({ title, body, key });
    return {};
  });
  /** Undoes `undo` as far as Paseo's settings are still as it left them. `late`: asked once the chats are listed; true: stop. */
  async function takeBack(paseo: Paseo, undo: Undo, late = async () => false, chats = inChats(paseo)): Promise<void> {
    // Chats not known: keep the provider, they may need it.
    const used = await chats.catch(() => null);
    const config = await current(paseo);
    assertReadable(config, touched(undo));
    const [first, second] = offPatches(config, undo, (id) => !used || used.has(id));
    // Again: listing the chats takes a while.
    if (await late()) return;
    if (first) await paseo.config.patch(first);
    unsent = second && { patch: second, removed: first.removeProviders ?? [] };
    await finish(paseo);
  }

  /**
   * After a late switch-on whose patch wrote its whole list of agent profiles over a newer one's: `list`, the one right
   * before, goes back, with the user's own profiles and edits. Only while Paseo's list is still `left` (the late one, as
   * takeBack() left it): a late answer for a patch Paseo wrote before the newer switch-on, or any change since, stays.
   * `moved`: true once Paseo told a change of the profiles that is not the clean-up's own, even one that ends as `left`.
   */
  async function putBack(paseo: Paseo, list: Entry[], left: Entry[], late: () => Promise<boolean>, moved: () => boolean): Promise<void> {
    const still = async () => {
      const config = await current(paseo);
      assertReadable(config, []);
      return !moved() && isDeepStrictEqual(config.agentProfiles ?? [], left);
    };
    if (isDeepStrictEqual(list, left) || !(await still()) || (await late())) return;
    // Again after the last check: what changed while it waited is the user's.
    // shortcut: Paseo has no "change only if still the same"; a change between this read and the patch can still be lost.
    if (await still()) await paseo.config.patch({ agentProfiles: list });
  }

  /** False when `op` was given and the saved switch-on is another one by now. */
  const owns = (values: SaverValues, op: string | null | undefined) => op === undefined || (values.op ?? null) === op;

  server.handle(applyRpc, ({ op }, context) =>
    inTurn(known(context), async (paseo, turn) => {
      listen(own ?? paseo);
      await finish(paseo);
      const why = await problem(paseo);
      if (why) throw new Error(`Token saver cannot switch on in Paseo ${version ?? "(version unknown)"}: ${why}`);
      const now = await saved();
      if (!owns(now, op) || (op && op === dropped)) return { stale: true };
      const { undo } = now;
      if (!undo) return {};
      const config = await current(paseo);
      assertReadable(config, touched(undo));
      // shortcut: Paseo has no "change only if still the same"; a change within these few ms can still be lost.
      if (!fits(config, undo)) return { conflict: true };
      if (!owns(await saved(), op)) return { stale: true }; // again, right before the change
      const before = lastSwitch;
      const patch = onPatch(config, undo);
      const mine: Sent = { list: patch.agentProfiles!, turn };
      const from = seq;
      sent.add(mine);
      await paseo.config.patch(patch).finally(() => sent.delete(mine));
      if (!turn.over) {
        // Not told: it changed nothing, so it is after what Paseo told before it was sent (or Paseo tells nothing).
        lastSwitch = { off: false, undo, seq: mine.seq ?? from, list: patch.agentProfiles! };
        return {};
      }
      // Sent in time, taken late: the window gave up on it. Undone if it was switched off since, or is not on; but what a
      // newer switch-on that Paseo took changes too is that one's now (even with the same plan): it stays.
      void inTurn(own ?? (context.paseo as unknown as Paseo), async (paseo) => {
        const later = await saved();
        const newer = lastSwitch;
        if (owns(later, op) && (newer === before ? isOn(later) : !newer.off)) return;
        const kept = newer !== before && newer.undo ? newer : undefined;
        const rest = kept ? without(undo, kept.undo!) : undo;
        // Its patch wrote the whole list of agent profiles: the newer one's may be gone. Taken now: takeBack() is told too.
        const stale = patch.agentProfiles!;
        // Told before the newer one's write: Paseo wrote it first, only its answer is late. Told after it: it went over it,
        // also when the newer one's answer came later.
        // shortcut: a user's edit that leaves exactly its list, before a late write that then changes nothing (so Paseo tells
        // nothing more), looks like that write: the list before comes back. Paseo gives no sign which one it was.
        const list = kept ? listBefore(heard, kept, mine) : undefined;
        // From now on too, a change of the profiles that Paseo tells, other than the clean-up's own, is the user's: it stays.
        let told = heard.at(-1)?.seq;
        const moved = () => heard.at(-1)?.seq !== told;
        const own: Paseo = {
          ...paseo,
          config: {
            get: () => paseo.config.get(),
            patch: async (patch) => {
              const quiet = !moved();
              const result = await paseo.config.patch(patch);
              // Told before its answer.
              if (quiet && patch.agentProfiles && isDeepStrictEqual(heard.at(-1)?.list, patch.agentProfiles)) told = heard.at(-1)!.seq;
              return result;
            },
          },
        };
        await finish(own); // takeBack() replaces what an earlier switch-off left to send
        // Again once the chats are listed, and before each change: a switch since then decides anew.
        let stop = false;
        const late = async () => (stop = lastSwitch !== newer || !isDeepStrictEqual(await saved(), later));
        await takeBack(own, rest, late);
        const left = stale.filter((one) => !rest.profiles.some((mine) => isDeepStrictEqual(mine, one))); // as offPatches() leaves it
        if (list && !stop) await putBack(paseo, list, left, late, moved);
      }).catch((error) => console.error("Token saver:", error));
      return {};
    }),
  );
  server.handle(undoRpc, ({ claim, op }, context) =>
    inTurn(context.paseo as unknown as Paseo, async (paseo) => {
      const late = (now: SaverValues) => (!!claim && !isDeepStrictEqual(now.paused, claim)) || !owns(now, op);
      const values = await saved();
      // A newer switch-on, or a pause that is not the one claimed: not this window's to undo.
      if (late(values)) return { skipped: true };
      const { undo } = values;
      let skipped = false;
      try {
        await finish(paseo);
        if (undo) await takeBack(paseo, undo, async () => (skipped = late(await saved())));
        if (!skipped) dropped = values.op;
      } finally {
        // Only a switch-off that went ahead counts: a skipped one leaves what a late switch-on looks at as it was.
        if (!skipped) lastSwitch = { off: true };
      }
      return skipped ? { skipped } : {};
    }),
  );

  // Told to each window at once and with each change of Paseo's settings; only an own API lasts that long (0.23, as the accounts).
  if (own?.observeEvents)
    server.handle(accountsEvent, (_, { push, signal }) => {
      const look = async () => {
        const { undo, paused } = await saved();
        const tools = undo && !paused ? newAccounts(await current(own), undo) : [];
        if (tools.length) await push({ tools });
      };
      const tell = () => void look().catch((error) => console.error("Token saver:", error));
      const events = own.observeEvents!(["status.daemon_config_changed"], { signal });
      events.ready?.catch(() => {});
      events.subscribe({ snapshot() {}, update: tell });
      tell();
    });
  server.handle(limitRpc, ({ op }, context) =>
    inTurn(known(context), async (paseo, turn) => {
      const values = await saved();
      if (!isOn(values) || !owns(values, op)) return {};
      const named = ({ undo }: SaverValues) => (one: Undo["tools"][number]) => !!undo?.tools.some((other) => isDeepStrictEqual(one, other));
      const tools = newAccounts(await current(paseo), values.undo!).filter(named(values));
      if (!tools.length) return {};
      await paseo.config.patch({ providers: Object.fromEntries(tools.map(({ id, value }) => [id, { paseoTools: value }])) });
      // Taken late, as in apply: undone if it was switched off since.
      if (turn.over)
        void inTurn(own ?? (context.paseo as unknown as Paseo), async (paseo) => {
          const later = await saved();
          if (isOn(later) && tools.every(named(later))) return;
          await finish(paseo);
          await takeBack(paseo, { groups: [], tools, providers: {}, profiles: [] });
        }).catch((error) => console.error("Token saver:", error));
      return {};
    }),
  );

  settings.subscribe((now) => {
    if (now.status === "ready") on = isOn(now.values);
  });
  settings.read().then(
    (now) => {
      if (now.status !== "ready") return;
      first = now.values;
      on = isOn(first);
    },
    (error) => console.error("Token saver:", error),
  );
  server.addHook("agent.archive.after", async (_, context) => {
    await inTurn(context.paseo as unknown as Paseo, sweep).catch((error) => console.error("Token saver:", error));
  });
  server.addHook("agent.open.before", async ({ request }, context) => {
    // Paseo waits for this, and an error here would keep the chat from opening.
    try {
      const paseo = known(context);
      if (!on) {
        // Not for a chat that needs the provider and is not listed yet.
        if (!request.provider.startsWith("token-saver-")) void inTurn(own ?? paseo, sweep).catch(() => {});
        return undefined;
      }
      // Paseo's own helper that names a new chat and its branch.
      if (request.workspaceId === null && request.reason === "create") return undefined;
      const config = await read(paseo);
      const rules = rulesFor(request.provider, config);
      if (!rules) return undefined;
      const base = config.providers?.[request.provider]?.extends ?? request.provider;
      if (base === "codex" && !(await codexTakesRules(paseo, request.provider, config))) return undefined;
      return { ...request, appendSystemPrompt: [...(request.appendSystemPrompt ?? []), rules] };
    } catch {
      return undefined;
    }
  });
  return async () => {
    const values = await saved();
    const { undo } = values;
    if (!undo || !isLeaving(saverSettings, values)) return;
    // Paseo gives its API only with a request or a hook, so after a start that no window and no chat followed there is none.
    if (!api) return changeSettingsFile<SettingsFile>((file) => offFile(file, undo));
    await inTurn(api, async (paseo) => {
      await finish(paseo);
      let timer: NodeJS.Timeout | undefined;
      const slow = new Promise<never>((_, reject) => (timer = setTimeout(reject, LEAVING_MS)));
      await takeBack(paseo, undo, undefined, Promise.race([inChats(paseo), slow])).finally(() => clearTimeout(timer));
      // Refused, for example for a value in a profile written by hand: nothing is left later to undo it.
    }).catch(() => changeSettingsFile<SettingsFile>((file) => offFile(file, undo)));
  };
}
