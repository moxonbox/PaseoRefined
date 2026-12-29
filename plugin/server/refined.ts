import { existsSync, lstatSync, readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { brotliDecompressSync } from "node:zlib";
import type { RefinedStatus } from "../shared/refined";
// @ts-expect-error: plain JavaScript (a copy of adapter/apply-refined.cjs), no types
import * as installer from "./generated/apply-refined.cjs";
import stored from "./generated/assets.json";
import font from "./generated/font.json";
import { appBundle, isLaterPatch, paseoVersion, testedPaseo } from "./paseo-version";

const mapped = <T, U>(object: Record<string, T>, change: (value: T) => U) => Object.fromEntries(Object.entries(object).map(([key, value]) => [key, change(value)]));
/** What gets installed. Its code is stored as lines (adapter/build-plugin.cjs). */
const assets = {
  ...stored,
  files: mapped(stored.files, (lines) => lines.join("\n")),
  patches: { ...stored.patches, customs: mapped(stored.patches.customs, (m) => ({ ...m, src: m.src.join("\n") })) },
};

/** The part of the pieces that must fit a later patch release of a tested series; with fewer, plain Paseo stays. */
const LEAST = 0.85;

type Reason = NonNullable<RefinedStatus["reason"]>;

/** Why the last apply() failed; empty when it worked. */
let lastError = "";
let lastReason: Reason | undefined;
/** The switch took it off since this start, and nothing put it back. */
let switchedOff = false;

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Where the Paseo desktop app may be: the one that runs this plugin, then where its installer puts it. */
function appFolders(localAppData: string | undefined): string[] {
  const program = process.execPath;
  if (process.platform === "darwin") {
    // The program is a helper app inside Paseo.app; with Paseo's server from npm it is some other program.
    return [appBundle(program), "/Applications/Paseo.app", path.join(homedir(), "Applications", "Paseo.app")].map((app) => path.join(app, "Contents", "Resources"));
  }
  const usual = process.platform === "win32" ? localAppData && path.join(localAppData, "Programs", "Paseo") : "/opt/Paseo";
  return [path.dirname(program), ...(usual ? [usual] : [])].map((dir) => path.join(dir, "resources"));
}

/** The folder with the Paseo desktop app's pages; null when there is none here. */
function appDist(): string | null {
  const { PASEO_REFINED_APP_DIST, LOCALAPPDATA } = process.env;
  const folders = PASEO_REFINED_APP_DIST // set by tests
    ? [PASEO_REFINED_APP_DIST]
    : appFolders(LOCALAPPDATA).map((dir) => path.join(dir, "app-dist"));
  return folders.find((dir) => existsSync(path.join(dir, "index.html"))) ?? null;
}

/**
 * The Paseo version of the pages in `dist`: the daemon's, unless another program runs this daemon (Paseo's native app, or its
 * server from npm) and the desktop app beside it may be of another version. null: not known.
 */
async function pagesVersion(dist: string | null): Promise<string | null> {
  const { PASEO_REFINED_APP_DIST } = process.env;
  if (!dist || PASEO_REFINED_APP_DIST || dist.startsWith(appFolders(undefined)[0])) return paseoVersion();
  const [, main = ""] = /src="\/(_expo\/static\/js\/web\/index-[^"]+\.js)"/.exec(await readFile(path.join(dist, "index.html"), "utf8")) ?? [];
  return /name:"@getpaseo\/app",version:"([^"]+)"/.exec(main && (await readFile(path.join(dist, main), "utf8")))?.[1] ?? null;
}

/** Set while Paseo stops this plugin: whether it leaves for good (removed, disabled). */
let leaving: Promise<boolean> | undefined;
/** Paseo waits 2 s, less than an install may take: one still under way ends before its next step, and what it wrote goes with the removal. */
export async function leave(leaves: Promise<boolean>): Promise<void> {
  leaving = leaves.catch(() => false);
  if (await leaves) await apply(false);
}
/** Lets a message of Paseo that came meanwhile in first. */
const isLeavingNow = async () => {
  await new Promise<void>((resolve) => setTimeout(resolve, 10));
  return (await leaving) === true;
};

/** The code with which the system keeps Paseo from changing its own folder, or the disk is full; empty for any other error. */
function denied(error: unknown): string {
  const code = (error as NodeJS.ErrnoException | null)?.code ?? "";
  return ["EACCES", "EPERM", "EROFS", "ENOSPC"].includes(code) ? code : "";
}

/** The folder belongs to another user of this computer (a Mac or Linux). */
function isOthers(dist: string | null): boolean {
  try {
    return !!dist && !!process.getuid && lstatSync(dist).uid !== process.getuid();
  } catch {
    return false;
  }
}

/** Other people have a home folder on this Mac or Linux computer and start the same Paseo: they get the refined UI too. */
function isShared(dist: string): boolean {
  const home = homedir(), homes = path.dirname(home);
  if (!["darwin", "linux"].includes(process.platform) || !["Users", "home"].includes(path.basename(homes)) || dist.startsWith(home + path.sep)) return false;
  try {
    return readdirSync(homes, { withFileTypes: true }).filter((entry: { name: string; isDirectory(): boolean }) => entry.isDirectory() && !/^(\.|Shared$|Guest$|lost\+found$|linuxbrew$)/.test(entry.name)).length > 1;
  } catch {
    return false;
  }
}

/** Why it failed: in English (`error`: the log, and all that is not known here) and, where it is known, for the page to say in its own language. */
function explain(error: unknown): { error: string; reason?: Reason } {
  const code = denied(error), original = message(error), dist = appDist();
  const say = (text: Reason["text"], english = original, detail = `(${original})`) => ({ error: english, reason: { text, value: code, detail } });
  if (!code) {
    const { text } = (error ?? {}) as { text?: Reason["text"] };
    return text ? { error: original, reason: { text, value: "" } } : { error: original }; // our own words: said once
  }
  if (code === "ENOSPC") return { error: original, reason: { text: "full", value: code } };
  if (process.platform === "win32") return { error: original, reason: { text: "denied", value: code } };
  if (process.platform === "darwin") {
    return code === "EACCES" && isOthers(dist)
      ? say("macOwner", `This Paseo belongs to another user of this Mac (${code}). Download Paseo again, put that copy into the Applications folder inside your home folder, open it, then try again.`)
      : say("macDenied", `macOS does not let Paseo change its own app (${code}). Move Paseo to the Applications folder, allow it in System Settings > Privacy & Security > App Management, then try again.`);
  }
  if (process.platform !== "linux") return { error: original };
  if (code === "EROFS") {
    return process.env.APPIMAGE || dist?.includes("/.mount_")
      ? say("linuxImage", "Paseo runs from an AppImage, which cannot be changed. Unpack it with --appimage-extract and start squashfs-root/AppRun.")
      : say("readOnly", "Paseo is in a place that can only be read. Run a copy of Paseo from a folder of your own, then try again.");
  }
  const command = `sudo env ELECTRON_RUN_AS_NODE=1 "${process.execPath}" "<plugin folder>/server/generated/apply-refined.cjs" "${dist}" --remove`;
  return say(
    "linuxDenied",
    `Paseo may not change its own folder (${code}): it belongs to another user, as with a deb or rpm package. Run a copy of Paseo that your user owns (an AppImage unpacked with --appimage-extract, started with squashfs-root/AppRun), then try again. To take the refined UI out of this folder by hand: ${command}`,
    `${command} (${original})`,
  );
}

// One operation at a time: an install waits for Paseo's files to be read, and meanwhile status() must not see it half written.
let last: Promise<unknown> = Promise.resolve();
function queued<T>(run: () => T | Promise<T>): Promise<T> {
  const next = last.then(run);
  last = next.catch(() => {});
  return next;
}

/** Installs or removes the refined UI. Never throws: the reason of a failure is in status(). `bySwitch`: the user asked, not this start. */
export const apply = (on: boolean, bySwitch = false): Promise<void> => queued(() => change(on, bySwitch));

/** True after the emergency undo (mac-remove.sh) of this Paseo, until the user's switch-on worked. */
export function stopped(): boolean {
  const dist = appDist();
  return dist !== null && installer.isStopped(dist);
}

async function change(on: boolean, bySwitch: boolean): Promise<void> {
  lastError = "";
  lastReason = undefined;
  if (on && (await leaving)) return;
  const dist = appDist();
  const version = await pagesVersion(dist).catch(() => null);
  // Another Paseo version may have changed what the refined UI edits: removing it is fine, installing waits.
  const wait = () => {
    lastError = `Waiting for an update of this plugin for Paseo ${version ?? "(version unknown)"}. Plain Paseo stays until then.`;
    lastReason = { text: "waits", value: version ?? "?" };
    console.warn("Refined UI:", lastError);
  };
  const later = isLaterPatch(version);
  if (on && !later && !testedPaseo(version)) return wait();
  try {
    if (!dist) throw new Error("The Paseo desktop app was not found on this computer.");
    // Async: a file Windows holds for a moment is tried again without blocking the daemon.
    if (!on) {
      await installer.removeAsync(dist);
      switchedOff = bySwitch;
    } else {
      switchedOff = false;
      const mark = bySwitch ? installer.stopMark(dist) : 0;
      const packed = Buffer.from(font.brotli, "base64");
      const files = { ...assets.files, "PretendardVariable.ttf": brotliDecompressSync(packed) };
      const all = { ...assets, files, brotli: { "PretendardVariable.ttf": packed } };
      // Not again when it is installed: the new build id would end the safe mode after a crash.
      if (!(await installer.repairAsync(dist, all))) {
        // Off the daemon's thread first: the virus scanner's first look at a Paseo update's files (Windows: seconds).
        await installer.preload(dist);
        if (!(await installer.installAsync(dist, all, LEAST, isLeavingNow))) return wait();
      }
      if (mark && mark === installer.stopMark(dist)) installer.clearStop(dist); // last: a failed switch-on leaves the emergency undo in force
      else if (installer.isStopped(dist)) await installer.removeAsync(dist); // it ran during this install: it wins
    }
  } catch (error) {
    ({ error: lastError, reason: lastReason } = explain(error));
    console.error("Refined UI:", error);
  } finally {
    setTimeout(freeMemory, 1000);
  }
}

/** The check or install unpacked the font (about 25 MB in all). This process then rests, so Node would keep that until Paseo ends. */
function freeMemory(): void {
  try {
    setFlagsFromString("--expose-gc");
    runInNewContext("gc")({ type: "major", execution: "sync", flavor: "last-resort" }); // a plain gc() leaves Paseo's code (43 MB after an install) in the compile cache
    setFlagsFromString("--no-expose-gc");
  } catch {
    // Only memory is at stake.
  }
}

export const status = (): Promise<RefinedStatus> => queued(current);

function current(): RefinedStatus {
  const dist = appDist();
  const none = { supported: dist !== null, installed: false, on: 0, total: 0, plain: [], error: lastError, native: null, stopped: false, ...(lastReason && { reason: lastReason }) };
  if (!dist) return none;
  try {
    const { installed, on, off, native, buttonsError, stopped } = installer.status(dist);
    const plain = Object.keys(off), buttons = buttonsError ? explain(buttonsError) : null;
    return {
      ...none,
      installed,
      on: on.length,
      total: on.length + plain.length,
      plain,
      native: native && { ...native, reason: buttons?.error ?? "", ...(buttons?.reason && { cause: buttons.reason }) },
      stopped,
      ...(switchedOff && !installed && { switchedOff }),
      ...(installed && isShared(dist) && { shared: true }),
    };
  } catch (error) {
    return { ...none, error: lastError || message(error) };
  }
}
