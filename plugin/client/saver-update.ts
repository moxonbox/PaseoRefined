// Token saver around a Paseo update: on before the update -> off while it installs -> on again after it.
// The daemon cannot do it alone: it is stopped before the update without being told why, and only the client saves the
// token saver's settings. See docs/ops/updates.md.
import { settingsRpc } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { accountsEvent, applyRpc, checkRpc, limitRpc, newOp, planRpc, saverSettings, tellRpc, undoRpc, type SaverValues } from "../shared/saver";
import { RESOURCES } from "../shared/saver-i18n";

type Rpc = PluginClientContext["rpc"];
/** What the Paseo desktop app gives its pages (preload.js); absent in a browser or on a phone. */
type Desktop = {
  invoke(command: string, args?: unknown): Promise<unknown>;
  events?: { on(event: string, handler: (payload: unknown) => void): Promise<() => void> };
};
type Check = { version: string | null; tested: boolean; boot: string; serverId: string | null; problem: string; undone?: boolean; outdated?: boolean };

const OFF: SaverValues = { undo: null, paused: null, notice: null };
/** Before each new try to pause. Then a later download event may start over. */
const RETRY_MS = [2_000, 5_000, 15_000, 30_000];

const store = settingsRpc(saverSettings.id);

/** The texts in the language set in Paseo; "system" (and no setting): the one of this page. */
export function texts<T>(all: Record<string, T>): T {
  const page = globalThis as { navigator?: { language?: string }; localStorage?: { getItem(key: string): string | null } };
  let set: unknown;
  try {
    set = JSON.parse(page.localStorage?.getItem("@paseo:app-settings") ?? "{}").language;
  } catch {} // no storage, or not readable
  const lang = String((set !== "system" && set) || page.navigator?.language || "");
  return all[lang] ?? all[lang.split("-")[0]] ?? all.en;
}

export function createUpdateWatch(rpc: Rpc, desktop: Desktop | undefined) {
  async function read() {
    const now = await rpc(store.read, {});
    return now.status === "ready" ? { revision: now.revision, values: saverSettings.schema.parse(now.values) } : null;
  }
  /** The new revision; null when another window or the settings saved first (the revision is a hash of the content). */
  async function write(revision: string, values: SaverValues): Promise<string | null> {
    const saved = await rpc(store.write, { revision, values });
    return saved.status === "saved" ? saved.revision : null;
  }
  /** One Paseo notification. Two windows may both send it: Paseo shows one. */
  async function tell(text: "kept" | "stuck" | "unpaused" | "unknownHost", version = "") {
    const t = texts(RESOURCES);
    await rpc(tellRpc, { title: t.title, body: t[text].replace("{{version}}", version) }).catch(() => {});
  }
  /** Not on again on this Paseo; tells the user once (the window whose save wins). `undo`: what it could not undo, or null. */
  async function keepOff(revision: string, check: Check, undo: SaverValues["undo"]) {
    const version = check.version ?? "?";
    const paused = undo && { version: check.version, boot: check.boot };
    if (await write(revision, { undo, paused, notice: version })) await tell(undo ? "stuck" : "kept", version);
  }

  /** At start: on again after an update (of Paseo, or of this plugin with other limits), or after the plugin was disabled; off where it cannot stay on safely. */
  async function atStart(): Promise<void> {
    const now = await read();
    if (!now?.values.undo) return;
    const { revision, values } = now;
    const check = await rpc(checkRpc, {});
    if (values.paused) {
      if (values.paused.boot === check.boot) {
        // The update has not happened yet. A window that closed may have left the undo unfinished.
        if (values.paused.pending) pause().catch((error) => console.warn("Token saver:", error));
        else settled = true;
        return;
      }
      // Claimed for this window first: another one must not undo what this one puts back. Paused as of this start, so a
      // window that stops halfway leaves it for the next start.
      const paused = { version: check.version, boot: check.boot };
      const claimed = await write(revision, { ...values, paused });
      if (!claimed) return;
      try {
        // Finishes the undo in case the update came before it was done.
        await rpc(undoRpc, { claim: paused });
      } catch (error) {
        if (check.problem) return keepOff(claimed, check, values.undo);
        if (await write(claimed, values)) await tell("unpaused"); // the next start tries again
        throw error;
      }
      if (check.problem) return keepOff(claimed, check, null);
      await switchOn(claimed, values, check);
    } else if (check.problem) {
      // On, but the update came without a pause first (installed at quit, or too fast).
      // Only the switch-on read here: another window may have saved since.
      const undone = await rpc(undoRpc, { op: values.op ?? null }).then(
        ({ skipped }) => !skipped,
        () => false,
      );
      await keepOff(revision, check, undone ? null : values.undo);
    } else if (check.undone) await switchOn(revision, values, check);
    else if (check.outdated) {
      // This plugin was updated and now sets other limits. A window that stops halfway leaves them undone: the next start puts them on.
      const { skipped } = await rpc(undoRpc, { op: values.op ?? null });
      if (!skipped) await switchOn(revision, values, check);
    }
  }
  /** Whatever stops it (no provider found while its CLI is being updated, an error, settings that keep changing): the saved choice stays, shown as paused, and the next start tries again. */
  async function switchOn(revision: string, chosen: SaverValues, check: Check): Promise<void> {
    const later: SaverValues = { ...chosen, paused: { version: check.version, boot: check.boot } };
    for (const last of [false, true]) {
      const { undo } = await rpc(planRpc, {}).catch(async (error) => {
        await write(revision, later);
        throw error;
      });
      if (!undo) return void (await write(revision, later));
      const op = newOp();
      const saved = await write(revision, { ...OFF, undo, op });
      if (!saved) return;
      let conflict: boolean | undefined, stale: boolean | undefined;
      try {
        ({ conflict, stale } = await rpc(applyRpc, { op }));
      } catch (error) {
        // Only this switch-on: a newer one of another window stays. Not undone (error): it stays saved for later.
        const { skipped } = await rpc(undoRpc, { op });
        if (!skipped) await write(saved, later);
        throw error;
      }
      if (!conflict || stale) return;
      // Nothing was applied, so there is nothing to undo.
      const forgotten = await write(saved, last ? later : OFF);
      if (!forgotten) return;
      revision = forgotten;
    }
  }

  /** Accounts added since the switch-on (Paseo 0.23): saved first, like every change of the token saver, then limited. */
  async function limit(tools: NonNullable<SaverValues["undo"]>["tools"]): Promise<void> {
    const now = await read();
    if (!now?.values.undo || now.values.paused) return;
    const { undo, op = null } = now.values;
    const others = undo.tools.filter(({ id }) => !tools.some((one) => one.id === id));
    // Refused: another window saved first, and does it.
    if (await write(now.revision, { ...now.values, undo: { ...undo, tools: [...others, ...tools] } })) await rpc(limitRpc, { op });
  }

  let stopped = false;
  let pausing = false;
  /** Nothing more to do in this window: paused, or off, or not this app's daemon. If the user switches it on again before the update installs, it stays on. */
  let settled = false;
  let told = false;
  /** The revision of an unfinished pause, of this window or another one. */
  let claim: string | null = null;

  /** An update is being downloaded: it installs next. Undoes the changes, but keeps what to put back. */
  async function pause(): Promise<void> {
    if (pausing || settled || !desktop) return;
    pausing = true;
    let failure: unknown = new Error("The settings kept changing, so it could not be paused.");
    for (const delay of [0, ...RETRY_MS]) {
      if (delay) await new Promise<void>((resolve) => setTimeout(resolve, delay));
      if (stopped) return;
      try {
        if ((settled = await tryPause(desktop))) break;
      } catch (error) {
        failure = error;
      }
    }
    pausing = false;
    if (settled) return;
    if (!told) await tell("unpaused");
    told = true;
    throw failure;
  }
  /** True when it is settled; false: look again later. */
  async function tryPause(app: Desktop): Promise<boolean> {
    const now = await read();
    if (!now) return false;
    const { undo, paused, manual } = now.values;
    if (!undo || (claim && !paused)) return true; // off, or the user switched it on again
    const check = await rpc(checkRpc, {});
    const done = { version: check.version, boot: check.boot };
    if (paused) {
      if (!paused.pending || paused.boot !== check.boot) return true;
      if (claim !== now.revision) {
        claim = now.revision; // another window is at it: take over only if it does not finish
        return false;
      }
    } else if (manual === check.boot) return true; // the user switched it on again, maybe in another window
    // Only the daemon that this app runs is updated with it; another host keeps its version and its token saver.
    const local = (await app.invoke("desktop_daemon_status").catch(() => null)) as { desktopManaged?: boolean; serverId?: unknown } | null;
    const known = local?.serverId && check.serverId;
    if (!known || !local.desktopManaged || local.serverId !== check.serverId) {
      // An unfinished pause stays unfinished: say so.
      if (!known || paused) await tell("unknownHost");
      return true;
    }
    // Saved before each try, also one more of this window: of two windows at once only one gets through.
    const next = { ...done, pending: true, ...(paused && { tries: (paused.tries ?? 0) + 1 }) };
    const claimed = await write(now.revision, { ...now.values, paused: next });
    if (!claimed) return false;
    claim = claimed;
    await rpc(undoRpc, { claim: next }); // may arrive late: the daemon does it only while this try is the saved one
    await write(claim, { ...now.values, paused: done });
    return true;
  }

  return { atStart, limit, pause, stop: () => void (stopped = true) };
}

/** Starts the watch. `started`: token saver is done with the start; a page reload before that would leave it paused. */
export function watchUpdates({ rpc, subscribe }: Pick<PluginClientContext, "rpc" | "subscribe">): { started: Promise<void>; stop(): void } {
  const desktop = (globalThis as { paseoDesktop?: Desktop }).paseoDesktop;
  const watch = createUpdateWatch(rpc, desktop);
  const report = (error: unknown) => console.warn("Token saver:", error);
  const started = watch.atStart().catch(report);
  let stopped = false;
  let unsubscribe = () => {};
  /** `waits`: before each new try once it ended, as when Paseo's server restarts. None at first: refused by a Paseo before 0.23, or no owner. */
  function follow(waits: number[]): void {
    if (stopped) return;
    const onClosed = () => {
      const [wait, ...rest] = waits;
      if (wait) setTimeout(() => follow(rest), wait);
    };
    subscribe?.(accountsEvent, {}, ({ tools }) => void watch.limit(tools).catch(report), { onClosed }).ready.then(() => (waits = RETRY_MS), () => {});
  }
  started.then(() => follow([])); // the start may switch on with a new plan
  // Sent while the app downloads an update; it installs right after (Update button), or when Paseo quits (automatic).
  desktop?.events
    ?.on("app-update-download-progress", (progress) => {
      if (progress) watch.pause().catch(report);
    })
    .then((off) => (stopped ? off() : (unsubscribe = off)), report);
  return {
    started,
    stop() {
      stopped = true;
      watch.stop();
      unsubscribe();
    },
  };
}
