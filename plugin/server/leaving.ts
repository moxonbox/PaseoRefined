import { readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";

/** As Paseo reads it: some editors put a byte order mark first. */
const readJson = (file: string) => JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));

/** A blank PASEO_HOME counts as none, as in Paseo 0.23. */
const paseoHome = () => path.resolve((process.env.PASEO_HOME?.trim() ? process.env.PASEO_HOME : "~/.paseo").replace(/^~(?=$|\/)/, () => homedir()));

/**
 * Asked while Paseo stops this plugin. True: it was removed or disabled, or all plugins were; Paseo saves that before it stops
 * us, and deletes our settings after. False: Paseo quits, or reloads or updates the plugin; also when a file cannot be read.
 * A plugin is not told its id (`--id` gives a second copy another one): it is any id under which Paseo keeps the settings
 * `values`. So a copy that stays, with the same settings, keeps things as they are.
 */
export function isLeaving<T>({ id, schema }: { id: string; schema: { parse(values: unknown): T } }, values: T): boolean {
  const home = paseoHome();
  const read = (...file: string[]) => readJson(path.join(home, ...file));
  const isOurs = (plugin: string) => {
    try {
      return isDeepStrictEqual(schema.parse(read("plugin-settings", plugin, `${id}.json`).values), values);
    } catch {
      return false; // another plugin's
    }
  };
  try {
    const { pluginsEnabled, plugins } = read("config.json");
    const ids = readdirSync(path.join(home, "plugin-settings")).filter(isOurs);
    return ids.length > 0 && (pluginsEnabled !== true /* as Paseo: not set is off */ || !ids.some((plugin: string) => plugins?.[plugin] && plugins[plugin].enabled !== false));
  } catch {
    return false;
  }
}

/** Paseo's settings file as it is now. */
export const readSettingsFile = <T>(): T => readJson(path.join(paseoHome(), "config.json"));

/** Paseo loads the file anew before each write of its own, so the change stays; it takes effect at Paseo's next start. */
export function changeSettingsFile<T>(change: (config: T) => void): void {
  const file = realpathSync(path.join(paseoHome(), "config.json")); // a link to the file stays one
  const config = readJson(file);
  change(config);
  // As Paseo writes it: whole or not at all, only for this user (it may hold keys), and no copy stays.
  const next = `${file}.token-saver.tmp`;
  try {
    writeFileSync(next, JSON.stringify(config, null, 2) + "\n", { mode: 0o600 });
    renameSync(next, file);
  } catch (error) {
    rmSync(next, { force: true });
    throw error;
  }
}
