import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * The Paseo releases this plugin was tested on. Here the refined UI installs by itself and the token saver trusts Paseo's
 * settings without checking them. On a later patch release (isLaterPatch) the refined UI installs only where most of its pieces
 * still fit. On all others the plugin loads, leaves the UI plain and still removes what it installed. The token saver switches
 * on outside this list only where Paseo's settings look as it knows them.
 */
export const TESTED = ["0.21.3", "0.21.4", "0.21.5", "0.21.6", "0.22.0", "0.22.1", "0.22.2", "0.22.3", "0.22.4", "0.23.0", "0.23.1", "0.23.2", "0.23.3"];

function versionIn(file: string, name?: string): string | null {
  try {
    const pkg = JSON.parse(readFileSync(file, "utf8"));
    return (!name || pkg.name === name) && typeof pkg.version === "string" ? pkg.version : null;
  } catch {
    return null;
  }
}

/** The version of the Paseo daemon that runs this plugin; null when it cannot be found. */
export function paseoVersion(): string | null {
  const { PASEO_REFINED_PASEO_VERSION } = process.env; // set by tests
  if (PASEO_REFINED_PASEO_VERSION) return PASEO_REFINED_PASEO_VERSION;
  // The plugin runs in a process of Paseo's server package: the version Paseo checks the plugin's requirements against.
  for (let dir = path.dirname(String(process.argv[1] ?? "")); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    const file = path.join(dir, "package.json");
    if (existsSync(file) && path.basename(dir) === "server") {
      const version = versionIn(file, "@getpaseo/server");
      if (version) return version;
    }
  }
  // Else the desktop app around this program.
  const resources =
    process.platform === "darwin" ? path.join(appBundle(process.execPath), "Contents", "Resources") : path.join(path.dirname(process.execPath), "resources");
  return versionIn(path.join(resources, "app.asar", "package.json"), "@getpaseo/desktop");
}

/** On macOS the program is a helper app inside Paseo.app: the outermost .app folder. */
export const appBundle = (program: string): string => program.split(/(?<=\.app)[\\/]Contents[\\/]/)[0];

export const testedPaseo = (version: string | null): boolean => version !== null && TESTED.includes(version);

/** A release after the last tested one of the same series (0.23.1 after 0.23.0): no nightly or beta, none in between, no new series. */
export function isLaterPatch(version: string | null): boolean {
  const [, series, patch] = /^(\d+\.\d+\.)(\d+)$/.exec(version ?? "") ?? [];
  const tested = TESTED.filter((one) => series && one.startsWith(series));
  return tested.length > 0 && tested.every((one) => Number(patch) > Number(one.slice(series.length)));
}
