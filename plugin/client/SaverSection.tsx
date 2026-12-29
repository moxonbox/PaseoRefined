import { useRpc, useSettings, useTranslation } from "@getpaseo/plugin/client";
import { SettingsCard, SettingsRow, SettingsSection, SettingsSwitch } from "@getpaseo/plugin/client/ui";
import { useRef, useState } from "react";
import { applyRpc, newOp, planRpc, saverSettings, undoRpc, type Undo } from "../shared/saver";
import { isDenied } from "./access";
import { messages } from "./saver-i18n";

export function SaverSection() {
  const { t } = useTranslation(messages);
  const plan = useRpc(planRpc);
  const apply = useRpc(applyRpc);
  const undoChanges = useRpc(undoRpc);
  const settings = useSettings(saverSettings);
  // Two saves in one run: the second needs the revision the first one made.
  const latest = useRef(settings);
  latest.current = settings;
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  // Switched on during a pause for an update: it stays on, in every window (saver-update.ts).
  const { paused: pause, notice: stuck, manual: before } = settings.values ?? {};
  const manual = pause && !stuck ? pause.boot : before;
  const save = (undo: Undo | null, op?: string, revision = latest.current.revision) =>
    latest.current.save({ undo, ...(manual && { manual }), ...(op && { op }) }, revision);
  /** Still this window's switch-on `op`: no other window switched since. */
  const mine = (op: string) => latest.current.values?.op === op;

  /** Undoes and forgets the switch-on shown now (null: one saved without an op); never a newer one saved meanwhile. */
  async function turnOff() {
    const { values, revision } = latest.current;
    const { skipped } = await undoChanges({ op: values?.op ?? null });
    // Only the revision it read: another window may have switched off and on again while this one waited.
    if (!skipped) await save(null, undefined, revision);
  }
  /** After a failed switch-on: undoes and forgets only `op`; a newer switch-on of another window stays as it is. */
  async function cleanUp(op: string) {
    const { skipped } = await undoChanges({ op });
    if (!skipped && mine(op)) await save(null);
  }

  async function turnOn() {
    // Bound to the settings this window showed when switched (before the first wait): if another window saves first, its
    // switch and its undo stay, and this turn ends. A retry moves on only to the revision its own write made.
    let { revision } = latest.current;
    let cleared: string | undefined; // the revision this turn's own clearing replaced (a retry)
    const { paused: was, op: older = null } = latest.current.values ?? {};
    // Paused for a Paseo update: what may still be there goes first, or the new plan would leave it out.
    // Scoped like a switch-off; skipped: another window switched since, and it is on.
    if (was && (await undoChanges({ op: older })).skipped) return;
    if (latest.current.revision !== revision) return;
    for (const last of [false, true]) {
      const { undo } = await plan({});
      const now = latest.current;
      if (cleared === undefined) {
        if (now.revision !== revision) return; // the plan was asked or answered after another window saved
      } else {
        // The revision is a hash of the content: still the cleared record this turn wrote, no other window's.
        if (now.revision === cleared || now.values?.undo !== null || now.values?.op) return;
        revision = now.revision;
      }
      if (!undo) throw new Error(t("none"));
      const op = newOp();
      // Saved first: whatever happens next, switching off can undo it.
      if (!(await save(undo, op, revision))) return;
      let conflict: boolean | undefined, stale: boolean | undefined;
      try {
        ({ conflict, stale } = await apply({ op }));
      } catch (error) {
        await cleanUp(op).catch(() => {}); // failed too: the switch stays on, so the user can switch it off later
        throw error;
      }
      if (!conflict || stale) return;
      // Paseo's settings changed since the plan and nothing was applied: forget it, or switching off would undo the user's edit.
      if (!mine(op)) return;
      cleared = latest.current.revision; // this turn's own write: its op is new
      if (!(await save(null, undefined, cleared))) return;
      if (last) throw new Error(t("conflict"));
    }
  }

  async function change(on: boolean) {
    setBusy(true);
    setFailure("");
    try {
      await (on ? turnOn() : turnOff());
    } catch (error) {
      setFailure(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  const ready = settings.status === "ready";
  const denied = isDenied(settings.error);
  const paused = ready && !!settings.values.paused;
  const notice = ready && settings.values.notice ? t(paused ? "stuck" : "kept", { version: settings.values.notice }) : "";
  return (
    <SettingsSection title={t("section")}>
      <SettingsCard>
        <SettingsSwitch
          label={t("title")}
          hint={denied ? t("owner") : busy ? t("working") : paused && !notice ? t("paused") : t("hint")}
          error={failure || settings.saveError || (!denied && settings.error) || notice}
          value={ready && settings.values.undo !== null} // also while paused: the saved choice, so that it can be switched off
          disabled={busy || !ready}
          onValueChange={change}
        />
        <SettingsRow label={t("remove")} hint={t("removeHint")} />
      </SettingsCard>
    </SettingsSection>
  );
}
