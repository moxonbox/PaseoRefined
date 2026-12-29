// All access to the browser page. On a phone there is no page, and nothing here does anything.
type Page = {
  document?: { querySelector?(selector: string): { getAttribute(name: string): string | null } | null };
  /** Set when this window loaded the whole refined UI (the ports file is written last). */
  __paseoRefinedPorts?: unknown;
  /** The Paseo desktop app's API; absent in a browser. `paseoRefinedButtons`: how the running program places a Mac's window buttons. */
  paseoDesktop?: { platform?: string; paseoRefinedButtons?: string | null; invoke?(command: string): Promise<unknown> };
  fetch(url: string, options: { cache: "no-store" }): Promise<{ ok: boolean; text(): Promise<string> }>;
  performance?: { now(): number };
  sessionStorage: { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void };
  location: { reload(): void };
};
const page = globalThis as unknown as Page;
const MARK = "paseo-refined:reloaded";
/** The row that asks for a restart was opened in this window. */
const OPENED = "paseo-refined:restart-opened";
/** A window younger than this still starts: Paseo's start opened it before the plugin had put its new files in place. */
const START_MS = 60_000;

export const canReload = () => page.document !== undefined;
export const reload = () => page.location.reload();
/** This window loaded the refined UI. */
export const isRefined = () => page.__paseoRefinedPorts !== undefined;
/** A plugin update installed another build than this window loaded: the page's own server names another ports file (`?v=`) now. */
export async function isOutdated(): Promise<boolean> {
  const loaded = page.document?.querySelector?.('script[src*="/paseo-refined-ports."]')?.getAttribute("src");
  const html = loaded ? await page.fetch("/", { cache: "no-store" }).then((reply) => reply.text()).catch(() => "") : "";
  return html.includes("/paseo-refined-ports.") && !html.includes(loaded!);
}
/** The side the running app has its Mac window buttons on; the files on disk only count from its next start. null: not a Mac app. */
export const buttonsNow = () => (page.paseoDesktop?.platform === "darwin" ? (page.paseoDesktop.paseoRefinedButtons?.startsWith("right") ? "right" : "left") : null);
/** Only a restart helps: `side`, where a Mac's window buttons go at the next start (from the status), is not where the running app has them. */
const isMoving = (side: string | undefined) => Boolean(side && buttonsNow() && side !== buttonsNow());
/** The running app has the edit that is on disk, not an older plugin's with the same side. `argument`: from the status; null: not known. */
export const isButtonsEdit = (argument: string | null | undefined) => !argument || page.paseoDesktop?.paseoRefinedButtons === argument;

/** Whether this window is the app that the daemon `serverId` changes, not another computer's. A browser, and an older daemon, cannot tell: yes. */
export async function isOwn(serverId: string | null | undefined): Promise<boolean> {
  const { paseoDesktop } = page;
  if (!serverId || !paseoDesktop?.invoke) return true;
  const own = (await paseoDesktop.invoke("desktop_daemon_status").catch(() => null)) as { serverId?: string; status?: string } | null;
  if (own?.status === "stopped") return false; // this computer's own is off, so the answer came from another
  return !own?.serverId || own.serverId === serverId;
}

/** This page's own server has the refined files; the host may be another PC. */
async function hasFiles(): Promise<boolean> {
  const reply = await page.fetch("/paseo-refined-adapter.0000000000000000.js", { cache: "no-store" });
  return reply.ok && (await reply.text()).includes("__paseoRefined");
}

/**
 * Call when the host has the refined UI installed. This window still shows plain Paseo or an older build, and reloadOnce leaves
 * it so until Paseo is restarted: on a Mac after every Paseo update. False once the row that says so was opened in this window.
 */
export async function needsRestart(serverId: string | null | undefined, buttons: string | undefined): Promise<boolean> {
  if (!isMoving(buttons) || page.sessionStorage.getItem(OPENED)) return false;
  return (!isRefined() || (await isOutdated())) && (await isOwn(serverId)) && (await hasFiles());
}
export const restartOpened = () => page.sessionStorage.setItem(OPENED, "1");

/**
 * Call when the host has the refined UI installed. A Paseo update wipes it and the plugin puts it back, but by then this
 * window shows the plain one: reload it, once per window (the mark) or it could loop. The same when the plugin itself was
 * updated while Paseo was closed: a starting window then still loaded the build before. `buttons`: the side a Mac's window
 * buttons get at the next start. While the running app still has them on the other one, only a restart helps: no reload.
 */
export async function reloadOnce(serverId: string | null | undefined, buttons: string | undefined, stopped: () => boolean): Promise<void> {
  try {
    if (!canReload()) return;
    // Loaded here, so the reload worked: the next Paseo update may have its own.
    if (isRefined() && !((page.performance?.now() ?? START_MS) < START_MS && (await isOutdated()))) return page.sessionStorage.removeItem(MARK);
    if (!(await isOwn(serverId)) || isMoving(buttons)) return;
    if (!(await hasFiles())) return;
    if (stopped() || page.sessionStorage.getItem(MARK)) return;
    page.sessionStorage.setItem(MARK, "1");
    if (page.sessionStorage.getItem(MARK)) reload();
  } catch {
    // No storage, no network: the plain UI stays until the next reload.
  }
}
