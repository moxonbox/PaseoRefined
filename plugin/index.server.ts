// SPDX-License-Identifier: GPL-3.0-only. Copyright (c) 2026 moxonbox; see LICENSE.txt, ADDITIONAL_TERMS.txt and NOTICE.
import type { PluginServerContext } from "@getpaseo/plugin/server";
import { isLeaving } from "./server/leaving";
import { apply, leave, status, stopped } from "./server/refined";
import { serverId, startSaver } from "./server/saver";
import { refinedSettings, setRpc, statusRpc } from "./shared/refined";

/** Each of the two returns what to do when Paseo stops the plugin: undo its changes, but only when the plugin leaves. */
function startRefined(server: PluginServerContext) {
  const settings = server.registerSettings(refinedSettings);
  // Later than contribute(), so an install (seconds) does not hold up the plugin's start.
  const started = new Promise<void>((resolve) => setTimeout(resolve, 0))
    .then(() => settings.read())
    .then((saved) => {
      // Off: leave it alone, it may have been installed by hand.
      if (saved.status !== "ready" || !saved.values.on) return;
      if (stopped()) console.warn("Refined UI: off since the emergency undo (mac-remove.sh); switch it on in Settings to use it again");
      else return apply(true);
    })
    .catch((error) => console.error("Refined UI: cannot read the settings:", error));
  server.handle(statusRpc, async (_, context) => ({ ...(await started.then(status)), serverId: serverId(context) }));
  server.handle(setRpc, async ({ on }, context) => ({ ...(await started.then(() => apply(on, true)).then(status)), serverId: serverId(context) }));
  // Off: as at the start.
  return () => leave(settings.read().then((saved) => saved.status === "ready" && saved.values.on && isLeaving(refinedSettings, saved.values)));
}

export default function contribute(server: PluginServerContext) {
  // Two independent features: neither may keep the other from starting.
  const stops: (() => Promise<void>)[] = [];
  for (const start of [startRefined, startSaver]) {
    try {
      stops.push(start(server));
    } catch (error) {
      console.error("Paseo Refined:", error);
    }
  }
  // Paseo waits 2 s for this, then ends the process: both at once.
  return async () => {
    await Promise.all(stops.map((stop) => stop().catch((error) => console.error("Paseo Refined:", error))));
  };
}
