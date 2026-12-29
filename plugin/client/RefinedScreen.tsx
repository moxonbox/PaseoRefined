import { settingsRpc } from "@getpaseo/plugin";
import { useRpc, useSettings, useTranslation } from "@getpaseo/plugin/client";
import { SettingsAction, SettingsCard, SettingsRow, SettingsSection, SettingsSwitch } from "@getpaseo/plugin/client/ui";
import { useEffect, useState } from "react";
import { refinedSettings, setRpc, statusRpc, type RefinedStatus } from "../shared/refined";
import { isDenied } from "./access";
import { messages } from "./i18n";
import { buttonsNow, canReload, isButtonsEdit, isOutdated, isOwn, isRefined, reload } from "./web";

const store = settingsRpc(refinedSettings.id);
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export function RefinedScreen() {
  const { t } = useTranslation(messages);
  const getStatus = useRpc(statusRpc);
  const setRefined = useRpc(setRpc);
  const settings = useSettings(refinedSettings);
  const read = useRpc(store.read);
  const write = useRpc(store.write);
  const [status, setStatus] = useState<RefinedStatus | null>(null);
  /** This window is the app that the host changes: only then a reload or a restart of it shows the change. null: Paseo has not said yet. */
  const [own, setOwn] = useState<boolean | null>(null);
  const [outdated, setOutdated] = useState(false);
  const [failure, setFailure] = useState("");
  const [notSaved, setNotSaved] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(work: () => Promise<RefinedStatus>) {
    setBusy(true);
    setFailure("");
    setNotSaved("");
    try {
      const next = await work();
      setStatus(next);
      void isOwn(next.serverId).then(setOwn); // not waited for: Paseo may start a program to answer
      void isOutdated().then(setOutdated);
    } catch (error) {
      setFailure(message(error));
    } finally {
      setBusy(false);
    }
  }

  /** Waits for an install under way. Paseo gives up on a call after 30 s, the install does not: then asked again. */
  async function ask(tries = 9): Promise<RefinedStatus> {
    try {
      return await getStatus({});
    } catch (error) {
      if (!tries || !/timed out/i.test(String(error))) throw error;
      return ask(tries - 1);
    }
  }

  function load() {
    void run(() => ask());
  }

  /** Saves the choice, also over what another window saved a moment ago. Not possible: the switch says why. */
  async function save(on: boolean): Promise<boolean> {
    let why = "";
    try {
      for (let tries = 3; tries; tries--) {
        const now = await read({});
        if (now.status !== "ready") throw new Error(now.error);
        const values = refinedSettings.schema.parse(now.values);
        if (values.on === on) return true;
        const saved = await write({ revision: now.revision, values: { ...values, on } });
        if (saved.status === "saved") return true;
        why = saved.error;
      }
    } catch (error) {
      why = message(error);
    }
    setNotSaved(why);
    return false;
  }

  function change(on: boolean) {
    void run(async () => {
      // On: saved first, so that no reload, closed window or slow install leaves the refined UI there without it.
      if (on && !(await save(true))) return ask();
      const next = await setRefined({ on }).catch(async (error) => {
        const now = await ask();
        return now.installed === on ? now : { ...now, error: now.error || message(error) };
      });
      // Off: only once it is gone. On: taken back when it failed; or saved again, if another window switched it off meanwhile.
      if (on || (!next.installed && !next.error)) await save(next.installed);
      return next;
    });
  }

  useEffect(load, []);

  /** Why it failed, in the page's language where that is known; the system's own words follow. */
  function why(reason: RefinedStatus["reason"], error: string) {
    return reason ? [t(reason.text, { value: reason.value }), reason.detail].filter(Boolean).join(" ") : error;
  }

  function hint(now: RefinedStatus) {
    if (!now.supported) return t("unsupported");
    if (busy) return t("working");
    if (now.stopped && !now.installed) return t("stopped");
    if (!now.installed) return t("hint");
    return [t("pieces", { on: now.on, total: now.total }), now.shared && t("shared")].filter(Boolean).join(" ");
  }

  /** What the files on disk do at the next start, what the running app does, and whether Paseo's own file can be put back. */
  function controls({ side, state, recoverable, reason, cause }: NonNullable<RefinedStatus["native"]>) {
    const lines = [
      running && t(running === "right" ? "nowRight" : "nowLeft"),
      running !== side && t(side === "right" ? "nextRight" : "nextLeft"),
      state === "unknown" || state === "incomplete" ? t("odd") : "",
      state !== "stock" && t(recoverable ? "undoReady" : "undoLost"),
      restart && t("quit"),
      why(cause, reason),
    ];
    return [...new Set(lines.filter(Boolean))].join(" ");
  }

  const running = own ? buttonsNow() : null;
  const restart = Boolean(running && status?.native && (running !== status.native.side || !isButtonsEdit(status.native.argument)));
  const denied = isDenied(failure);
  const unsaved = notSaved || settings.error;
  return (
    <SettingsSection title={t("section")}>
      <SettingsCard>
        {status && !denied ? (
          <SettingsSwitch
            label={t("title")}
            hint={hint(status)}
            error={[why(status.reason, status.error), unsaved && t("notSaved", { error: unsaved })].filter(Boolean).join(" ")}
            value={status.installed || (status.reason?.text === "waits" && !!settings.values?.on)}
            disabled={busy || !status.supported || settings.revision === undefined}
            onValueChange={change}
          />
        ) : null}
        {!status && !failure ? <SettingsRow label={t("title")} hint={t("loading")} /> : null}
        {denied ? <SettingsSwitch label={t("title")} hint={t("owner")} value={false} disabled onValueChange={change} /> : null}
        {failure && !denied ? <SettingsAction label={t("failed")} error={failure} actionLabel={t("retry")} disabled={busy} onPress={load} /> : null}
        {status?.plain.length ? <SettingsRow label={t("plain")} hint={status.plain.join(", ")} /> : null}
        {status?.native && own !== null ? <SettingsRow label={t("controls")} hint={controls(status.native)} /> : null}
        {status && own && !restart && canReload() && (outdated || status.installed !== isRefined()) ? (
          <SettingsAction label={t("reload")} hint={t("reloadHint")} actionLabel={t("reload")} onPress={reload} />
        ) : null}
        <SettingsRow label={t("remove")} hint={t("removeHint")} />
      </SettingsCard>
    </SettingsSection>
  );
}
