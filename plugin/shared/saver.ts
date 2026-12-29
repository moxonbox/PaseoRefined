import { defineRpc, defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

const entry = z.record(z.string(), z.unknown());

/** What switching on changes in Paseo's settings: enough to undo exactly that, also by a later version of this plugin. */
const undo = z.object({
  /** Paseo tool groups that were on and are switched off. */
  groups: z.array(z.string()),
  /** Providers that had no `paseoTools` and get `value`. `created`: they had no entry at all. */
  tools: z.array(z.object({ id: z.string(), created: z.boolean(), value: entry })),
  /** Added provider entries and agent profiles. */
  providers: z.record(z.string(), entry),
  profiles: z.array(entry),
});
export type Undo = z.infer<typeof undo>;
const pause = z.object({ version: z.string().nullable(), boot: z.string(), pending: z.boolean().optional(), tries: z.number().optional() });

/**
 * The token saver is on while `undo` is not null and it is not `paused`. Only the client can save it: before switching on,
 * after switching off, and around a Paseo update (client/saver-update.ts).
 */
export const saverSettings = defineSettings({
  id: "token-saver",
  scope: "host",
  version: 1,
  schema: z.object({
    undo: undo.nullable().default(null),
    /**
     * Set before a Paseo update: its changes are undone (`undo` stays until it is on again). `boot`: of that daemon.
     * `pending`: they are not undone yet. `tries`: counts the new tries, so that of two windows only one saves each.
     */
    paused: pause.nullable().default(null),
    /** The boot of the daemon in which the user switched it on again during a pause: no window pauses it there any more. */
    manual: z.string().optional(),
    /**
     * The Paseo version where it could not go on again after an update; shown until the switch is used. With `paused`: its
     * changes could not be undone there either, and `undo` still says what they are.
     */
    notice: z.string().nullable().default(null),
    /**
     * New with each switch-on (any window): a failed switch-on cleans up only its own, never a newer one of another window,
     * even when that one planned the same changes.
     */
    op: z.string().optional(),
  }),
});
export type SaverValues = z.infer<typeof saverSettings.schema>;

const nothing = z.object({});
/** Changes nothing. `undo` is null when there is no provider here that the token saver knows. */
export const planRpc = defineRpc({ name: "saver.plan", input: nothing, output: z.object({ undo: undo.nullable() }) });
/**
 * Does what the saved `undo` says. Refused where this Paseo's settings are not as the token saver knows them. `conflict`:
 * they changed since the plan, so it did nothing: plan again.
 */
export const applyRpc = defineRpc({
  name: "saver.apply",
  input: z.object({ op: z.string().optional() }),
  /** `stale`: the saved switch-on is no longer `op` (another window switched since): it did nothing, and the window stops. */
  output: z.object({ conflict: z.boolean().optional(), stale: z.boolean().optional() }),
});
/**
 * Puts back what the saved `undo` says. Safe to run again, also when only part of it was applied, or nothing. Fails, and
 * changes nothing, where it cannot read Paseo's settings: keep `undo` then. `claim`: the saved `paused` it is for; changes
 * nothing when that is another one by now (the request came late: another window took over, or the user switched it on again).
 * `op`: the saved switch-on it is for (null: one saved before ops existed); changes nothing, and says `skipped`, when it is
 * another one by now. Checked when its turn comes and again right before Paseo's settings change.
 */
export const undoRpc = defineRpc({
  name: "saver.undo",
  input: z.object({ claim: pause.optional(), op: z.string().nullable().optional() }),
  output: z.object({ skipped: z.boolean().optional() }),
});
/**
 * An account was added while it is on (Paseo 0.23): `tools` as in `undo`. The client saves them there, then asks for their
 * limits. A plain object: `defineSubscription` may be missing in an older Paseo, where nothing sends this.
 */
export const accountsEvent = { name: "saver.accounts", input: nothing, event: z.object({ tools: undo.shape.tools }) };
/** Limits the accounts that the saved `undo` names and that have no `paseoTools` yet. `op`: as for undo. */
export const limitRpc = defineRpc({ name: "saver.limit", input: z.object({ op: z.string().nullable() }), output: nothing });
/** A new switch-on id. */
export const newOp = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
/**
 * Changes nothing. `version`: of Paseo's daemon (null: not known); `tested`: a Paseo this plugin was made for; `boot`: new
 * each time the daemon starts; `serverId`: the daemon's own id (null: not known); `problem`: why switching on is not safe here,
 * or empty; `undone`: switched on, but nothing of it is in Paseo's settings, as after the plugin was disabled;
 * `outdated`: switched on by another version of this plugin, with other limits or profiles than this one sets; or its changes
 * are no longer in Paseo's settings file, only in the running Paseo.
 */
export const checkRpc = defineRpc({
  name: "saver.check",
  input: nothing,
  output: z.object({ version: z.string().nullable(), tested: z.boolean(), boot: z.string(), serverId: z.string().nullable(), problem: z.string(), undone: z.boolean().optional(), outdated: z.boolean().optional() }),
});
/** Shows a Paseo notification; of those with the same `key` only one. */
export const tellRpc = defineRpc({ name: "saver.tell", input: z.object({ title: z.string(), body: z.string(), key: z.string().optional() }), output: nothing });
