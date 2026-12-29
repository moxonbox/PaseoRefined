import { defineRpc, defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

/** `on`: the user switched the refined UI on; the server puts it back when a Paseo update wiped it. Saved by the client: on before the install, off after the removal. */
export const refinedSettings = defineSettings({
  id: "refined",
  scope: "host",
  version: 1,
  schema: z.object({
    on: z.boolean().default(false),
    /** The Paseo version for which a notification has said that the refined UI waits for an update of this plugin. */
    notice: z.string().optional(),
    /** The Paseo version for which the row in the left panel that says so was opened: it does not show there again. */
    seen: z.string().optional(),
  }),
});

/** Why something failed, for the page to say in its own language: `text` names the text, `value` fills it, `detail` follows it as it is (the system's own words, a command). */
const reason = z.object({
  text: z.enum(["waits", "denied", "full", "macDenied", "macOwner", "linuxDenied", "linuxImage", "readOnly", "marks", "edited", "checksAsar", "odd", "undoLost"]),
  value: z.string(),
  detail: z.string().optional(),
});

const status = z.object({
  /** False where this plugin cannot install: no Paseo desktop app on this host. */
  supported: z.boolean(),
  installed: z.boolean(),
  /** Pieces on / all pieces (0/0 while not installed). */
  on: z.number(),
  total: z.number(),
  /** Pieces left as plain Paseo, because this Paseo version changed them. */
  plain: z.array(z.string()),
  /** Empty, or why the last attempt failed. */
  error: z.string(),
  /** That reason where it is known. `waits`: for an update of this plugin (`value`: Paseo's version); the others: `value` is the system's code, or empty. */
  reason: reason.optional(),
  /**
   * The Mac's window buttons, a part of their own (not in `on` and `total`); null on Windows and Linux.
   * `side`: where Paseo's files put them at its next start; only the page can see where the running Paseo has them (client/web.ts).
   * `state`: what app.asar holds: Paseo's own files, our edits as recorded, our edits otherwise, or none of these.
   * `recoverable`: Paseo's own files are there or can be put back; false: only a new install of Paseo helps.
   * `reason`: empty, or why the buttons could not be moved although the refined UI is on.
   */
  native: z
    .object({
      side: z.enum(["left", "right"]),
      state: z.enum(["stock", "patched", "unknown", "incomplete"]),
      recoverable: z.boolean(),
      reason: z.string(),
      /** That reason where it is known. */
      cause: reason.optional(),
      /** What Paseo's main program tells the page once it runs the edit on disk; null: no edit, or not known which. */
      argument: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  /** The emergency undo (mac-remove.sh) ran here: nothing is installed at a start until the refined UI is switched on again. */
  stopped: z.boolean().optional(),
  /** Switched off since the plugin started. A choice still saved as on is then from a window that went away before it could save. */
  switchedOff: z.boolean().optional(),
  /** Mac and Linux: other people on this computer start the same Paseo, so they see the refined UI too. */
  shared: z.boolean().optional(),
  /** The daemon's own id; null: not known. A client may show another computer's Paseo. */
  serverId: z.string().nullable().optional(),
});
export type RefinedStatus = z.infer<typeof status>;

/** Reports only; waits for the install that runs when the plugin starts. */
export const statusRpc = defineRpc({ name: "refined.status", input: z.object({}), output: status });
/** on: installs the refined UI into the Paseo app on this PC. off: removes it. Never throws for an install problem: see `error`. */
export const setRpc = defineRpc({ name: "refined.set", input: z.object({ on: z.boolean() }), output: status });
