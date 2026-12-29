// SPDX-License-Identifier: GPL-3.0-only. Copyright (c) 2026 moxonbox; see LICENSE.txt, ADDITIONAL_TERMS.txt and NOTICE.
import { settingsRpc } from "@getpaseo/plugin";
import { useSettings, useTranslation, type PluginClientContext } from "@getpaseo/plugin/client";
import { SidebarRow } from "@getpaseo/plugin/client/ui";
import { SettingsPage } from "./client/SettingsPage";
import { messages } from "./client/i18n";
import { texts, watchUpdates } from "./client/saver-update";
import { isOwn, needsRestart, reloadOnce, restartOpened } from "./client/web";
import { RESOURCES } from "./shared/i18n";
import { refinedSettings, statusRpc, type RefinedStatus } from "./shared/refined";
import { tellRpc } from "./shared/saver";

const isOff = (now: RefinedStatus) => now.stopped || now.switchedOff;
/**
 * It is off, but may still be saved as on: the emergency undo's mark is inside the Mac app, which a Paseo update replaces;
 * or the window in which it was switched off was reloaded or closed before it could save. Else it would come back.
 */
async function saveStop(rpc: PluginClientContext["rpc"]) {
  const store = settingsRpc(refinedSettings.id), now = await rpc(store.read, {});
  if (now.status !== "ready" || !refinedSettings.schema.parse(now.values).on) return;
  // Asked again after the choice was read: the user may have switched it on meanwhile.
  if (isOff(await rpc(statusRpc, {}))) await rpc(store.write, { revision: now.revision, values: { on: false } });
}

/** Saves for which Paseo `version` this was said (`notice`: the notification, `seen`: the row). True for the window whose save wins. */
async function saveTold(rpc: PluginClientContext["rpc"], key: "notice" | "seen", version: string) {
  const store = settingsRpc(refinedSettings.id), now = await rpc(store.read, {});
  if (now.status !== "ready") return false;
  const values = refinedSettings.schema.parse(now.values);
  return values.on && values[key] !== version && (await rpc(store.write, { revision: now.revision, values: { ...values, [key]: version } })).status === "saved";
}

/** One notification for each Paseo `version` this plugin does not fit yet. */
async function tellWaits(rpc: PluginClientContext["rpc"], version: string) {
  if (!(await saveTold(rpc, "notice", version))) return;
  const t = texts(RESOURCES);
  await rpc(tellRpc, { title: t.title, body: t.waits.replace("{{value}}", version), key: "refined-ui-waits" });
}

/** A row in the left panel that leads to the settings page, until it is opened or Refined UI is switched off. Returns what takes it away. */
function addRow(client: PluginClientContext, text: "waiting" | "restart", onOpen: () => void): () => void {
  const remove = client.addSidebarFooterItem({
    id: text === "waiting" ? "refined-waits" : "refined-restart",
    title: messages.message(text),
    Component: function Row() {
      const { t } = useTranslation(messages);
      const { values } = useSettings(refinedSettings);
      const open = () => {
        client.openSettings("refined");
        remove();
        onOpen();
      };
      return values && !values.on ? null : <SidebarRow icon="Sparkles" label={t(text)} onPress={open} />;
    },
  });
  return remove;
}

/** The same as a row, until it is opened once: notifications may be off, or gone unread. */
async function showWaits(client: PluginClientContext, { serverId, reason }: RefinedStatus): Promise<(() => void) | undefined> {
  const now = await client.rpc(settingsRpc(refinedSettings.id).read, {});
  if (now.status !== "ready" || !(await isOwn(serverId))) return;
  const { on, seen } = refinedSettings.schema.parse(now.values), version = reason!.value;
  if (!on || seen === version) return;
  return addRow(client, "waiting", () => void saveTold(client.rpc, "seen", version).catch(() => {}));
}

/** A Mac's Paseo that must be quit and opened again to show the refined UI, as after each Paseo update. */
async function showRestart(client: PluginClientContext, { serverId, native }: RefinedStatus): Promise<(() => void) | undefined> {
  const now = await client.rpc(settingsRpc(refinedSettings.id).read, {});
  if (now.status !== "ready" || !refinedSettings.schema.parse(now.values).on || !(await needsRestart(serverId, native?.side))) return;
  return addRow(client, "restart", restartOpened);
}

export default function contribute(client: PluginClientContext) {
  const remove = client.addSettingsScreen({
    id: "refined",
    title: messages.message("title"),
    icon: "Sparkles",
    Component: SettingsPage,
  });
  // What a notification of this plugin says is explained on its settings page.
  client.onNotificationOpen(() => client.openSettings("refined"));
  let stopped = false;
  let removeRow: (() => void) | undefined;
  const updates = watchUpdates(client);
  const status = client.rpc(statusRpc, {});
  status.then(({ reason }) => (!stopped && reason?.text === "waits" ? tellWaits(client.rpc, reason.value) : undefined)).catch(() => {});
  status
    .then((now) => (stopped ? undefined : now.reason?.text === "waits" ? showWaits(client, now) : now.installed && !isOff(now) ? showRestart(client, now) : undefined))
    .then((off) => (stopped ? off?.() : (removeRow = off)))
    .catch(() => {});
  Promise.all([status, updates.started])
    .then(([status]) => (stopped ? undefined : isOff(status) ? saveStop(client.rpc) : !status.installed ? undefined : reloadOnce(status.serverId, status.native?.side, () => stopped)))
    .catch(() => {});
  return () => {
    if (stopped) return;
    stopped = true;
    updates.stop();
    removeRow?.();
    remove();
  };
}
