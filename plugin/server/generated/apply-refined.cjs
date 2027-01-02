#!/usr/bin/env node
/*
 * SPDX-License-Identifier: GPL-3.0-only. Copyright (c) 2026 moxonbox; see LICENSE.txt, ADDITIONAL_TERMS.txt and NOTICE.
 * apply-refined.cjs: puts the old UI on the installed Paseo, or takes it off again. Re-run after each Paseo update.
 * Usage: apply-refined.cjs [app-dist dir] [--check | --remove] [--accept-changed]
 *   default   copy FILES into app-dist and add our tags to its index.html (app-dist: %LOCALAPPDATA%\Programs\Paseo)
 *   --check   report only; writes nothing
 *   --remove  undo: take the tags out and delete FILES (on a Mac app.asar first; when that fails, nothing is removed). Works on any Paseo version.
 *   --accept-changed  also keep pieces whose stock code changed but whose edits still fit (check them by eye)
 * Paseo's own files are never edited except index.html (and on a Mac three files in app.asar: placeButtons), and never copied from another version.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const vm = require("vm");
const zlib = require("zlib");
const { build, readPatches, applyEdits } = require("./build-ports.cjs");

// Names in app-dist. Paseo's web UI lets browsers keep a file for good only if its name has 16 hex digits between dots. Ours never
// change (the address ends in ?v=, new at each install), except the font's: its SHA-256, as paseo-refined.css writes it without ?v=.
const PORTS = "paseo-refined-ports.0000000000000000.js"; // generated per installed bundle (build-ports.cjs)
const NAMES = {
  "paseo-refined.css": "paseo-refined.0000000000000000.css",
  "paseo-refined-adapter.js": "paseo-refined-adapter.0000000000000000.js",
  "PretendardVariable.ttf": "PretendardVariable.3090ccde0442bb34.ttf",
  "PretendardVariable-OFL.txt": "PretendardVariable-OFL.txt",
};
const [CSS, ADAPTER, FONT, LICENCE] = Object.values(NAMES);
// The web UI sends <file>.br or <file>.gz instead when they exist (.gz: browsers take no brotli over plain http). The desktop app never reads them.
const PACKED = [CSS, ADAPTER, PORTS, FONT];
const FILES = [CSS, ADAPTER, PORTS, FONT, LICENCE, ...PACKED.flatMap((f) => [f + ".br", f + ".gz"])];
/** A file on its way: with the process in its name, since the daemons of several users or versions may write into one Paseo at the same time. */
const staged = (name) => `${name}.${process.pid}.new`;
const STAGED_HTML = /^paseo-refined-index\.html(\.\d+)?\.new$/;
// Exactly the names this and older versions install (up to 1.0.0 without hex digits), their compressed copies, and leftovers of a stopped install.
// The font only ever shipped as 3090ccde0442bb34: another PretendardVariable.<hex>.ttf is not ours and stays.
const OURS = /^(paseo-refined(\.0{16})?\.css|paseo-refined-(adapter|ports)(\.0{16})?\.js|PretendardVariable(\.3090ccde0442bb34)?\.ttf)(\.br|\.gz)?((\.\d+)?\.new|\.\d+\.old)?$|^PretendardVariable-OFL\.txt((\.\d+)?\.new|\.\d+\.old)?$/;
const BEGIN = "<!-- paseo-refined:begin -->";
const END = "<!-- paseo-refined:end -->";
// One block as any version wrote it: exactly our stylesheet and scripts (up to 1.0.0 without hex digits, at first without ?v=), nothing else.
const BLOCK = new RegExp(`${BEGIN}(?:<link rel="stylesheet" href="/paseo-refined(?:\\.0{16})?\\.css(?:\\?v=\\w+)?">|<script src="/paseo-refined-(?:adapter|ports)(?:\\.0{16})?\\.js(?:\\?v=\\w+)?" defer></script>)+${END}`, "g");
const RUNTIME_TAG = /<script src="\/_expo\/static\/js\/web\/__expo-metro-runtime-[^"]+\.js" defer><\/script>/;

/**
 * Stylesheet last in <head> (same order as the old UI); scripts right after the Metro runtime (defer order: runtime, adapter, common, index).
 * `version` goes into the addresses: Paseo and browsers keep the files they have for an address, so each install needs a new one.
 */
function insertTags(html, version) {
  const clean = stripTags(html);
  const m = RUNTIME_TAG.exec(clean);
  const head = clean.indexOf("</head>");
  if (!m || head < 0 || head > m.index) throw new Error("</head> or Metro runtime <script defer> tag not found in index.html");
  const at = m.index + m[0].length;
  const url = (file) => `"/${file}?v=${version}"`;
  const css = `${BEGIN}<link rel="stylesheet" href=${url(CSS)}>${END}`;
  const scripts = BEGIN + [ADAPTER, PORTS].map((file) => `<script src=${url(file)} defer></script>`).join("") + END;
  return clean.slice(0, head) + css + clean.slice(head, at) + scripts + clean.slice(at);
}

/** Takes out our blocks. Throws when anything but our tags is between two markers, or a marker has no partner: then nobody knows what is Paseo's. */
function stripTags(html) {
  const clean = html.replace(BLOCK, "");
  if (/paseo-refined:(begin|end)/.test(clean))
    throw Object.assign(new Error("The refined UI's marks in Paseo's index.html are damaged, so nothing was changed. Reinstall Paseo (your chats and settings stay), then try again."), { refused: true, text: "marks" });
  return clean;
}

/** Paseo's own scripts as paths in app-dist, in load order: common (not in every release), index. */
function bundles(html) {
  const [common, index] = ["__common", "index"].map((n) => new RegExp(`src="/(_expo/static/js/web/${n}-[0-9a-f]+\.js)"`).exec(html)?.[1]);
  if (!index) throw new Error("index-*.js entry tag not found in index.html");
  return common ? [common, index] : [index];
}

/**
 * The chunks the entry bundle loads later (settings, panes, diff, languages, …), as paths in app-dist, first-seen order.
 * Metro names each one in the dependency map of the module that imports it: {"0":46,…,"paths":{"4335":"/_expo/static/js/web/x-<hash>.js"}}.
 * Any spacing or quotes another minifier may choose; still only values of a "paths" map that are chunk addresses.
 */
function chunks(index) {
  const found = new Set();
  for (const [, , map] of index.matchAll(/(?<![\w$])(["']?)paths\1\s*:\s*\{([^{}]*)\}/g))
    for (const [, , file] of map.matchAll(/:\s*(["'])\/(_expo\/static\/js\/web\/[\w.-]+\.js)\1/g)) found.add(file);
  return [...found];
}

const read = (dist, file) => fs.readFileSync(path.join(dist, file), "utf8");

/** Port build for the installed bundle; writes nothing. Throws if that bundle was edited by hand. */
function buildPorts(dist, { patches, acceptChanged } = {}) {
  const sources = bundles(read(dist, "index.html"))
    .filter((f) => f.includes("/index-") || fs.existsSync(path.join(dist, f)))
    .map((f) => read(dist, f));
  const index = sources.at(-1);
  if (/\},99000[1-8],\[/.test(index)) {
    throw Object.assign(new Error("refusing: this Paseo bundle was edited by hand (patch_0202); reinstall Paseo first"), { refused: true, text: "edited" });
  }
  // A chunk that is missing here cannot load in Paseo either: its pieces are not found and stay stock.
  const later = chunks(index), present = later.filter((f) => fs.existsSync(path.join(dist, f)));
  return { ...build([...sources, ...present.map((f) => read(dist, f))], { patches, acceptChanged, eager: sources.length }), seen: seen(later, (f) => present.includes(f)) };
}

/**
 * First line of the ports file: which of our files, on which Paseo bundle, and `later`: the chunks it loads later that the build had.
 * The entry's file name already changes with the chunks (it holds their names); a chunk that was missing and is back needs a new build.
 */
const firstLine = (hash, html, later = "") => `/* paseo-refined ${hash} ${bundles(html).map((f) => path.posix.basename(f)).join(" ")}${later} */\n`;
/** Chunks as firstLine() lists them: " a-1.js -b-2.js" (b missing). */
const seen = (files, has) => files.map((f) => ` ${has(f) ? "" : "-"}${path.posix.basename(f)}`).join("");

/** Windows refuses a rename for a moment while another program (the web UI, a virus scanner) reads the old file. */
const locked = (error) => process.platform === "win32" && /^(EPERM|EACCES|EBUSY)$/.test(error?.code);
/** False while the daemon runs an operation (*Async below): it waits between tries without blocking its thread. */
let waitHere = true;

/**
 * Paseo's web UI never closes a file whose download a browser broke off. Until Paseo ends, Windows then refuses to replace that file, and once
 * deleted its name stays taken; only renaming works. So our files go aside first (not index.html: Paseo must never be without it).
 */
function setAside(file) {
  const aside = `${file}.${process.hrtime.bigint()}.old`;
  fs.renameSync(file, aside);
  return aside;
}
/** Deletes one of our files; its name is free at once, also while it is held open. */
function discard(file) {
  let gone = file;
  try {
    if (process.platform === "win32" && !file.endsWith(".old") && fs.existsSync(file)) gone = setAside(file);
  } catch {} // then as it is
  try {
    fs.rmSync(gone, { force: true });
  } catch (error) {
    if (!gone.endsWith(".old") || !locked(error)) throw error; // deleted already: it goes when Paseo ends
  }
}
/** `staged` in place of a file that is held open; when that fails, the old one is back. */
function swap(staged, file) {
  const aside = setAside(file);
  try {
    fs.renameSync(staged, file);
  } catch (error) {
    fs.renameSync(aside, file);
    throw error;
  }
  discard(aside);
}

/** Leaves the old file or the whole new one, even if the computer stops midway (between the two renames of swap(): none; the next start repairs it). */
function replaceFile(file, text, next = staged(file), again = 5) {
  fs.writeFileSync(next, text, { flush: true });
  // Mac, Linux: as readable as Paseo's index.html (for the record of a Mac's window buttons: app.asar), whatever the umask: with 077 other
  // users of the same Paseo got a blank window, also after an undo.
  const { mode } = ["index.html", "app.asar"].map((name) => afs.statSync(path.join(path.dirname(file), name), { throwIfNoEntry: false })).find(Boolean) ?? {};
  for (let tries = waitHere ? 20 : 1; ; ) {
    try {
      if (mode && process.platform !== "win32") fs.chmodSync(next, mode);
      return fs.renameSync(next, file);
    } catch (error) {
      // Another daemon's sweep() took it for a leftover.
      if (error.code === "ENOENT" && again && !fs.existsSync(next)) return replaceFile(file, text, next, again - 1);
      if (locked(error) && path.basename(file) !== "index.html" && fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
        try {
          return swap(next, file);
        } catch {}
      }
      if (locked(error) && --tries) {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100); // up to 2 s: a virus scan can hold a new file that long
        continue;
      }
      fs.rmSync(next, { force: true });
      throw error;
    }
  }
}
const replaceHtml = (dist, html) => replaceFile(path.join(dist, "index.html"), html, path.join(dist, staged("paseo-refined-index.html")));

/** A file's contents, also from its .br or .gz copy; null when it is missing or damaged. */
function contents(file) {
  try {
    const data = fs.readFileSync(file);
    return file.endsWith(".br") ? zlib.brotliDecompressSync(data) : file.endsWith(".gz") ? zlib.gunzipSync(data) : data;
  } catch {
    return null;
  }
}
const copiesOf = (name) => (PACKED.includes(name) ? [name + ".br", name + ".gz"] : []);
/** True when the file and its compressed copies all hold `data`. */
const isIntact = (dist, name, data) => [name, ...copiesOf(name)].every((f) => contents(path.join(dist, f))?.equals(data));

/** Kept across the tries of one operation (retryLocked): the files written already and the compressed copies made. */
const newMemo = () => ({ done: new Set(), packed: new Map() });

/**
 * One of our files and its compressed copies: damaged copies go first and come back last, so copies that exist always match
 * the file. Copies that hold `data` stay: if the file cannot be replaced, they still have it (repair reads them).
 */
function writeFile(dist, name, data, brotli, memo = newMemo()) {
  if (memo.done.has(name)) return; // a retry: written by an earlier try
  const files = [name, ...copiesOf(name)].map((f) => path.join(dist, f));
  const good = files.map((f) => !!contents(f)?.equals(data)); // mostly the font: 0.5 s
  if (!good.every(Boolean)) {
    files.forEach((f, i) => i && !good[i] && discard(f));
    if (!good[0]) replaceFile(files[0], data);
    const { BROTLI_PARAM_QUALITY, BROTLI_PARAM_SIZE_HINT } = zlib.constants;
    const packed = (file, make) => memo.packed.get(file) ?? memo.packed.set(file, make()).get(file);
    // Quality 5: 0.05 s for the ports file; 11 takes 3.6 s for 12% less.
    const br = () => brotli ?? zlib.brotliCompressSync(data, { params: { [BROTLI_PARAM_QUALITY]: 5, [BROTLI_PARAM_SIZE_HINT]: data.length } });
    if (files[1] && !good[1]) replaceFile(files[1], packed(files[1], br));
    if (files[2] && !good[2]) replaceFile(files[2], packed(files[2], () => zlib.gzipSync(data)));
  }
  memo.done.add(name);
}

/**
 * Deletes our files, or those that this version does not install. Not a page that another daemon staged less than a minute ago: it may be
 * renaming it to index.html right now, and Windows then carries out both renames on that one file, so Paseo's index.html would be gone.
 */
function sweep(dist, keep = []) {
  const isFresh = (f) => f !== staged("paseo-refined-index.html") && Date.now() - (fs.statSync(path.join(dist, f), { throwIfNoEntry: false })?.mtimeMs ?? 0) < 60e3;
  for (const f of fs.readdirSync(dist)) if ((STAGED_HTML.test(f) && !isFresh(f)) || (OURS.test(f) && !keep.includes(f))) discard(path.join(dist, f));
}

/** Writes FILES and the tags (not yet while `memo.hold`). `brotli`: contents already compressed, optional. Returns false if the tags were there already, for the same files. */
function writeFiles(dist, { files, hash, brotli = {} }, ports, memo = newMemo()) {
  const html = read(dist, "index.html");
  const text = firstLine(hash, html, ports.seen) + ports.text;
  const next = insertTags(html, contentHash(text));
  // The ports file goes first and comes back last: without it isCurrent() is false, so an interrupted install runs again.
  if (!memo.done.has(PORTS)) discard(path.join(dist, PORTS));
  for (const [f, name] of Object.entries(NAMES)) writeFile(dist, name, Buffer.from(files[f]), brotli[f], memo);
  writeFile(dist, PORTS, Buffer.from(text), undefined, memo);
  if (memo.hold) return false;
  if (next !== html) replaceHtml(dist, next);
  sweep(dist, FILES);
  return next !== html;
}

/** What gets installed: `files` (the ones in NAMES: contents), `patches`, and a hash of it all. The plugin has these in its bundle. */
function readAssets() {
  const patches = readPatches();
  const files = Object.fromEntries(Object.keys(NAMES).map((f) => [f, fs.readFileSync(path.join(__dirname, f))]));
  const hash = crypto.createHash("sha256").update(JSON.stringify(patches)).update(read(__dirname, "build-ports.cjs")).update(BUTTONS_VERSION);
  for (const f of Object.keys(files)) hash.update(files[f]);
  return { files, patches, hash: hash.digest("hex").slice(0, 16) };
}

/**
 * Reads Paseo's scripts once without blocking: after a Paseo update the virus scanner checks the new 24 MB at their first read (Windows:
 * 6 s or more), here on Node's file threads instead of the caller's; install() then reads them from the cache. Never throws: install() reports.
 */
async function preload(dist) {
  const load = (f, encoding) => fs.promises.readFile(path.join(dist, f), encoding).catch(() => "");
  try {
    const index = (await Promise.all(bundles(await load("index.html", "utf8")).map((f) => load(f, "utf8")))).at(-1);
    await Promise.all(chunks(index).map((f) => load(f).then(() => {})));
  } catch {}
}

// Mac: Paseo's main program (app.asar beside app-dist) pins the window buttons 16px from the left. With the piece mac-buttons-right
// on, they go to the right, as on Windows: three edits in app.asar, each file kept at its byte length (its full-line // comments give
// way), so only those bytes and their SHA-256 in the asar header change. The main program passes --paseo-refined-buttons=right-<version>
// (right), the preload hands it to the page (paseoDesktop.paseoRefinedButtons), and the piece then reserves Paseo's corner on the right: the page
// follows the main program that runs, also before Paseo restarts. The original bytes stay in BUTTONS_RECORD: removal is byte for byte.
// Their height: the 14px circles centered on the header's icons, at 28px, or 36px in Paseo's compact header (a page under 600px wide), and
// 24px from the page's edge, both times the page zoom (the buttons' own size never changes). The page's update with an offset only says
// that they must be placed again (its zoom changed: 990006 useMacCorner), so all four moments ask one function.
const BUTTONS_PIECE = "mac-buttons-right";
const BUTTONS_RECORD = "app.asar.paseo-refined.json";
/** The record that a newer one took the place of. */
const BUTTONS_KEPT = BUTTONS_RECORD + ".old";
const BUTTONS_EDITS = {
  "dist/window/window-manager.js": [
    [
      '    input.win.setWindowButtonVisibility(input.mode === "native-mac");\n}\n',
      '    input.win.setWindowButtonVisibility(input.mode === "native-mac");\n    if (input.mode !== "native-mac")\n        return;\n' +
        '    const place = () => paseoRefinedButtons(input.win);\n    input.win.on("resize", place);\n    input.win.on("leave-full-screen", place);\n    place();\n}\n' +
        "function paseoRefinedButtons(win) {\n    if (win.isDestroyed())\n        return;\n    const width = win.getSize()[0], zoom = win.webContents.getZoomFactor();\n" +
        "    win.setWindowButtonPosition({ x: Math.max(MAC_TRAFFIC_LIGHT_POSITION.x, Math.round(width - 52 - 24 * zoom)), y: Math.round((width / zoom < 600 ? 36 : 28) * zoom) - 7 });\n}\n",
    ],
    [
      "    input.win.setWindowButtonPosition({\n        x: MAC_TRAFFIC_LIGHT_POSITION.x,\n        y: MAC_TRAFFIC_LIGHT_POSITION.y + input.update.trafficLightOffsetY,\n    });\n",
      "    paseoRefinedButtons(input.win);\n",
    ],
  ],
  "dist/preload.js": [["    windowChromeMode: readWindowChromeMode(),\n", '    windowChromeMode: readWindowChromeMode(),\n    paseoRefinedButtons: readArgValue("--paseo-refined-buttons="),\n']],
  "dist/main.js": [
    ["(0, chrome_js_1.windowChromeModeArgument)(DESKTOP_WINDOW_CHROME_MODE),\n", '(0, chrome_js_1.windowChromeModeArgument)(DESKTOP_WINDOW_CHROME_MODE), "--paseo-refined-buttons=right",\n'],
  ],
};
/** What every version's edits leave in each of the three files, and Paseo's own never have. */
const BUTTONS_MARK = /paseo-?refined-?buttons/i;
/** mac-remove.sh writes this file beside app.asar: the plugin then stays off at its start, until Refined UI is switched on in Settings. */
const STOP = "app.asar.paseo-refined.stop";
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
/** Which edits these are: a record of others (the first ones have no version) is redone. */
const BUTTONS_VERSION = sha256(JSON.stringify(BUTTONS_EDITS)).slice(0, 16);
/** What the main program with a record's edits tells the page, so Settings sees a running Paseo with older ones. */
const buttonsArgument = (version) => (version ? "right-" + version : "right");
BUTTONS_EDITS["dist/main.js"][0][1] = BUTTONS_EDITS["dist/main.js"][0][1].replace("=right", "=" + buttonsArgument(BUTTONS_VERSION));
// Electron's Node (Paseo's daemon) reads *.asar paths as folders; original-fs reads the file itself.
const afs = (() => {
  try {
    return require("original-fs");
  } catch {
    return fs;
  }
})();

/** `length` bytes of an open file from `at` on, with `laid` ([position, bytes]) over them: what a copy with those written would hold. */
function readAt(fd, at, length, laid = []) {
  if (at + length > afs.fstatSync(fd).size) throw new Error("app.asar is cut off or damaged");
  const out = Buffer.alloc(length);
  afs.readSync(fd, out, 0, length, at);
  for (const [start, bytes] of laid) {
    const from = Math.max(at, start), to = Math.min(at + length, start + bytes.length);
    if (from < to) bytes.copy(out, from - at, from - start, to - start);
  }
  return out;
}

/**
 * The files our edits touch in app.asar (with `laid` over it): the raw header, and per file its entry, position and bytes (none when it
 * is not there), `whole`: its bytes are the ones the header has the SHA-256 of, `ours`: it has our edits. `stock`: all are Paseo's own.
 */
function buttonsFiles(fd, laid) {
  const head = readAt(fd, 0, 16, laid);
  const raw = readAt(fd, 16, head.readUInt32LE(12), laid), base = 8 + head.readUInt32LE(4);
  const json = JSON.parse(raw.toString("utf8"));
  const files = Object.keys(BUTTONS_EDITS).map((name) => {
    const entry = name.split("/").reduce((n, k) => n?.files?.[k], json);
    if (!entry?.integrity || entry.unpacked || entry.offset === undefined) return { name };
    const at = base + Number(entry.offset), data = readAt(fd, at, entry.size, laid);
    const { hash, blocks, blockSize } = entry.integrity;
    const whole = hash === sha256(data) && blocks.join() === blockHashes(data, blockSize).join();
    return { name, entry, at, data, whole, ours: BUTTONS_MARK.test(data.toString("latin1")) };
  });
  return { raw, files, stock: files.every((f) => f.whole && !f.ours) };
}
function blockHashes(data, size) {
  const hashes = [];
  for (let i = 0; i < data.length; i += size) hashes.push(sha256(data.subarray(i, i + size)));
  return hashes;
}

/** `text` (one char per byte) cut or padded to `size` bytes inside its full-line // comments; null when they are too short. */
function fitTo(text, size) {
  let extra = text.length - size;
  const line = /^([ \t]*\/\/)(?![#@])([^\r\n]*)$/gm;
  if (extra < 0) {
    const pad = " ".repeat(-extra);
    return line.test(text) ? text.replace(new RegExp(line.source, "m"), (m) => m + pad) : null;
  }
  const out = text.replace(line, (m, lead, body) => {
    const cut = Math.min(extra, body.length);
    extra -= cut;
    return lead + body.slice(0, body.length - cut);
  });
  return extra ? null : out;
}

/**
 * True when this Electron checks app.asar against a hash (fuse EnableEmbeddedAsarIntegrityValidation): then an edit would stop Paseo.
 * Throws when its fuses are not as we know them, in any of the program's parts (a universal app has one per processor).
 */
function checksAsar(dist, framework = buttonsPath(dist, "../Frameworks/Electron Framework.framework/Electron Framework")) {
  const sentinel = Buffer.from("dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX"), chunk = Buffer.alloc(8 << 20), wires = new Map();
  const fd = afs.openSync(framework, "r");
  try {
    for (let pos = 0, tail = Buffer.alloc(0), n; (n = afs.readSync(fd, chunk, 0, chunk.length, pos)); pos += n) {
      const buf = Buffer.concat([tail, chunk.subarray(0, n)]), start = pos - tail.length;
      // After the sentinel: wire version, fuse count, then one byte per fuse ("1" on).
      for (let at = -1; (at = buf.indexOf(sentinel, at + 1)) >= 0 && at + sentinel.length + 11 <= buf.length; )
        wires.set(start + at, buf.subarray(at + sentinel.length, at + sentinel.length + 11).toString("latin1"));
      tail = Buffer.from(buf.subarray(Math.max(0, buf.length - 64)));
    }
    const head = readAt(fd, 0, 8), parts = [0xcafebabe, 0xcafebabf].includes(head.readUInt32BE(0)) ? head.readUInt32BE(4) : 1;
    const known = [...wires.values()];
    if (known.length < parts || !known.every((wire) => /^\x01\x09[01r]{9}$/.test(wire)) || new Set(known.map((wire) => wire[6])).size > 1)
      throw Object.assign(new Error("Electron's fuses are not as expected, so the window buttons stay on the left"), { text: "odd" });
    return known[0][6] === "1"; // the fifth fuse
  } finally {
    afs.closeSync(fd);
  }
}

/** Writes `parts` ([position, bytes]) into a copy of app.asar, reads them back, and puts the copy in its place (a clone on APFS: instant). */
function patchCopy(file, parts) {
  const staged = file + ".paseo-refined.new";
  try {
    afs.rmSync(staged, { force: true }); // of a stopped try: an APFS clone may refuse to go over it
    afs.copyFileSync(file, staged, afs.constants.COPYFILE_FICLONE);
    const fd = afs.openSync(staged, "r+");
    try {
      for (const [at, bytes] of parts) afs.writeSync(fd, bytes, 0, bytes.length, at);
      afs.fsyncSync(fd);
      if (!parts.every(([at, bytes]) => readAt(fd, at, bytes.length).equals(bytes))) throw new Error("the copy of app.asar is not as written, so nothing was changed");
    } finally {
      afs.closeSync(fd);
    }
    afs.renameSync(staged, file);
  } catch (error) {
    afs.rmSync(staged, { force: true });
    throw error;
  }
}

const buttonsPath = (dist, name = "app.asar") => path.join(dist, "..", name);

/** The records that can be read: the current one, then the one kept aside. */
function buttonsRecords(dist) {
  return [BUTTONS_RECORD, BUTTONS_KEPT].flatMap((name) => {
    try {
      const { version, parts } = JSON.parse(fs.readFileSync(buttonsPath(dist, name), "utf8"));
      const bytes = parts.map(({ at, original, patched }) => ({ at, original: Buffer.from(original, "base64"), patched: Buffer.from(patched, "base64") }));
      return bytes.every((p) => Number.isSafeInteger(p.at) && p.at >= 0) ? [{ name, version, parts: bytes }] : [];
    } catch {
      return [];
    }
  });
}

/**
 * What app.asar holds: "stock": Paseo's own three files; "patched": our edits, exactly as a record has them; "incomplete": our edits,
 * otherwise; "unknown": none of these (`error`: it could not be read at all). `side`: where the buttons will be when Paseo starts next.
 * `undo`: the record that brings Paseo's own files back. That is proven, not assumed: some of its bytes are there now, and with its
 * original bytes the three files have the SHA-256 in the header again. So a record of another app.asar never counts.
 */
function buttonsState(dist) {
  let fd;
  try {
    fd = afs.openSync(buttonsPath(dist), "r");
    const now = buttonsFiles(fd);
    if (now.stock) return { state: "stock", side: "left" };
    const holds = ({ at, patched }) => readAt(fd, at, patched.length).equals(patched);
    const undo = buttonsRecords(dist).find(({ parts }) => {
      try {
        return parts.some(holds) && buttonsFiles(fd, parts.map((p) => [p.at, p.original])).stock;
      } catch {
        return false;
      }
    });
    const state = undo?.parts.every(holds) ? "patched" : undo || now.files.some((f) => f.ours) ? "incomplete" : "unknown";
    return { state, side: now.files[0].ours ? "right" : "left", undo };
  } catch (error) {
    return { state: "unknown", side: "left", error };
  } finally {
    if (fd !== undefined) afs.closeSync(fd);
  }
}

/** Our edits for an app.asar that holds Paseo's own files once `laid` is over it: [position, bytes, original bytes]. Writes nothing. */
function buttonsParts(fd, laid) {
  const { raw, files } = buttonsFiles(fd, laid), parts = [];
  let header = raw.toString("latin1");
  for (const { name, entry, at, data } of files) {
    const text = applyEdits(data.toString("latin1"), BUTTONS_EDITS[name]);
    if (!text) throw new Error(`${name} in app.asar is not as expected, so the window buttons stay as they are`);
    const next = fitTo(text, entry.size);
    if (!next) throw new Error(`${name} in app.asar has no room for our change, so the window buttons stay as they are`);
    new vm.Script(`(function(exports,require,module,__filename,__dirname){${next}\n})`, { filename: name }); // still JavaScript
    const bytes = Buffer.from(next, "latin1");
    parts.push([at, bytes, data]);
    // Its hash and block hashes in the header: same length, so nothing else moves.
    const key = `"size":${entry.size},"offset":"${entry.offset}"`, from = header.indexOf(key), end = header.indexOf("]}", from);
    if (from < 0 || header.indexOf(key, from + 1) >= 0 || end < 0) throw new Error(`${name}: its entry in app.asar's header was not found`);
    const { hash, blocks, blockSize } = entry.integrity, old = header.slice(from, end);
    let own = old.replace(hash, sha256(bytes));
    blockHashes(bytes, blockSize).forEach((now, i) => (own = own.replace(`"${blocks[i]}"`, `"${now}"`)));
    parts.push([16 + from, Buffer.from(own, "latin1"), Buffer.from(old, "latin1")]);
    header = header.slice(0, from) + own + header.slice(end);
  }
  if (!buttonsFiles(fd, [...laid, ...parts]).files.every((f) => f.whole && f.ours)) throw new Error("the changed app.asar would not be whole, so the window buttons stay as they are");
  return parts;
}

/**
 * Mac only: window buttons on the right (`on`) or back where Paseo puts them. Takes effect when Paseo starts next. Returns "right",
 * "left", or null elsewhere. Throws with the reason when app.asar cannot be changed safely; it and its record are then left as they were.
 */
function placeButtons(dist, on, { platform = process.platform, framework } = {}) {
  if (platform !== "darwin") return null;
  const asar = buttonsPath(dist), record = buttonsPath(dist, BUTTONS_RECORD), kept = buttonsPath(dist, BUTTONS_KEPT);
  const { state, undo, error } = buttonsState(dist);
  const laid = undo ? undo.parts.map((p) => [p.at, p.original]) : [];
  if (state === "incomplete" && !undo)
    throw Object.assign(new Error("Paseo's app.asar has the refined UI's window buttons, but there is no fitting copy of the original bytes to undo that. Reinstall Paseo (your chats and settings stay)."), { refused: true, text: "undoLost" });
  if (!on) {
    if (error && (fs.existsSync(record) || fs.existsSync(kept))) throw error; // our edits may be in there
    if (undo) patchCopy(asar, laid);
    // "unknown" has nothing of ours to undo, but a record there is no proof about stays.
    if (state === "unknown") return "left";
    for (const file of [record + ".new", asar + ".paseo-refined.new"]) fs.rmSync(file, { force: true });
    // The daemon may be installing meanwhile, and only the record undoes what it puts there. So aside before the second look: an install
    // that ends during it writes its record again.
    if (fs.existsSync(record)) fs.renameSync(record, kept);
    if (buttonsState(dist).state !== "stock") return placeButtons(dist, on, { platform, framework });
    fs.rmSync(kept, { force: true });
    return "left";
  }
  if (state === "patched" && undo.version === BUTTONS_VERSION) return "right";
  if (state === "unknown") throw error ?? Object.assign(new Error("Paseo's app.asar is not as Paseo shipped it, so the window buttons stay as they are"), { text: "odd" });
  if (checksAsar(dist, framework)) throw Object.assign(new Error("this Paseo checks its app.asar, so the window buttons stay on the left"), { text: "checksAsar" });
  const fd = afs.openSync(asar, "r");
  let parts;
  try {
    parts = buttonsParts(fd, laid);
  } finally {
    afs.closeSync(fd);
  }
  // The old record stays beside the new one until app.asar is replaced: whichever app.asar a stop leaves, one of the two undoes it.
  const b64 = (b) => b.toString("base64");
  const text = JSON.stringify({ version: BUTTONS_VERSION, parts: parts.map(([at, patched, original]) => ({ at, original: b64(original), patched: b64(patched) })) });
  if (fs.existsSync(record) && undo?.name !== BUTTONS_KEPT) fs.renameSync(record, kept);
  try {
    replaceFile(record, text, record + ".new");
    patchCopy(asar, [...new Map([...laid, ...parts].map(([at, bytes]) => [at, bytes]))]);
  } catch (failure) {
    if (fs.existsSync(kept)) fs.renameSync(kept, record);
    else fs.rmSync(record, { force: true });
    throw failure;
  }
  // An undo in another process may have taken it for a leftover before app.asar was replaced.
  if (!fs.existsSync(record)) replaceFile(record, text, record + ".new");
  if (undo) fs.rmSync(kept, { force: true });
  return "right";
}

/** Why the window buttons could not be moved at the last try; null when they could. */
let buttonsError = null;
/** placeButtons() for an install: the refined UI stays usable when the buttons cannot move, so the reason goes to status() and the log. */
function tryButtons(dist, on) {
  buttonsError = null;
  try {
    placeButtons(dist, on);
  } catch (error) {
    buttonsError = error;
    console.warn("[paseo-refined] window buttons:", error.message);
  }
}

function install(dist, assets) {
  const ports = buildPorts(dist, assets);
  writeFiles(dist, assets, ports);
  tryButtons(dist, ports.on.includes(BUTTONS_PIECE));
}

/**
 * For the daemon: `run` (sync) once; while Windows holds a file it reads or writes, again every 100 ms for up to 2 s, waiting without
 * blocking the daemon's thread. Each try leaves the old file or the whole new one; the last refusal is thrown as it came.
 */
async function retryLocked(run) {
  for (let tries = 20; ; ) {
    waitHere = false;
    try {
      return run();
    } catch (error) {
      if (!locked(error) || !--tries) throw error;
    } finally {
      waitHere = true;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}
/**
 * install(), with the ports built once: a retry writes the same files, so the build id stays; only what is not written yet.
 * False, and nothing written: a smaller part than `least` of the pieces fits this Paseo. `leaves`: asked before the first file and
 * before the tags; true: the plugin is being taken off, so this ends there. A failure takes the files away again, unless the page asks for them.
 */
async function installAsync(dist, assets, least = 0, leaves = async () => false) {
  const ports = await retryLocked(() => buildPorts(dist, assets));
  if (ports.on.length < least * (ports.on.length + Object.keys(ports.off).length)) return false;
  if (await leaves()) return true;
  try {
    for (let tries = 3; ; ) {
      const memo = newMemo();
      await retryLocked(() => writeFiles(dist, assets, ports, { ...memo, hold: true }));
      if (await leaves()) return true;
      await retryLocked(() => writeFiles(dist, assets, ports, memo));
      // Again when another daemon that uninstalled at the same time took some of them away.
      if (!--tries || FILES.every((f) => fs.existsSync(path.join(dist, f)))) break;
    }
  } catch (error) {
    try {
      if (!status(dist).installed) sweep(dist);
    } catch {} // the reason above counts
    throw error;
  }
  tryButtons(dist, ports.on.includes(BUTTONS_PIECE));
  return true;
}
const removeAsync = (dist) => retryLocked(() => remove(dist));
/**
 * repair(), with the installed ports read once: a try may already have removed the compressed copies they came from, so a
 * retry writes the same bytes from memory and the build id stays.
 */
async function repairAsync(dist, assets) {
  const ports = await retryLocked(() => installedPorts(dist, assets.hash));
  if (!ports) return false;
  const memo = newMemo();
  await retryLocked(() => rewrite(dist, assets, ports, memo));
  tryButtons(dist, status(dist).on.includes(BUTTONS_PIECE)); // after a Paseo update that kept app-dist but not app.asar
  return true;
}

function remove(dist) {
  const html = read(dist, "index.html");
  const clean = stripTags(html);
  placeButtons(dist, false); // first: when it is refused, the refined UI stays, and with it the switch to try again
  buttonsError = null;
  if (clean !== html) replaceHtml(dist, clean);
  sweep(dist);
}

/** Digest of the actual ports bytes, including their stock bundle and safe-mode build ID. */
const contentHash = (text) => crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);

/** The ports file that index.html asks for, from itself or a compressed copy; null when none is whole, or it is for other files or another Paseo. */
function installedPorts(dist, hash) {
  const html = read(dist, "index.html");
  const start = firstLine(hash, html).slice(0, -" */\n".length);
  const tagged = (text) => {
    const line = text.slice(0, text.indexOf("\n") + 1);
    if (!line.startsWith(start)) return false;
    // And each chunk the build listed is still there or still missing.
    const listed = line.slice(start.length, -" */\n".length).split(" ").filter(Boolean).map((f) => "_expo/static/js/web/" + f.replace(/^-/, ""));
    return line === firstLine(hash, html, seen(listed, (f) => fs.existsSync(path.join(dist, f)))) && insertTags(html, contentHash(text)) === html;
  };
  return [PORTS, ...copiesOf(PORTS)].map((f) => contents(path.join(dist, f))).find((data) => data && tagged(data.toString("utf8"))) ?? null;
}

/** True when everything is installed and undamaged. `assets`: as readAssets() gives them. */
function isCurrent(dist, { files, hash }) {
  const ports = installedPorts(dist, hash);
  return !!ports && isIntact(dist, PORTS, ports) && Object.entries(NAMES).every(([f, name]) => isIntact(dist, name, Buffer.from(files[f])));
}

/** Rewrites only lost or damaged files; the build ID stays, so a safe mode after a crash does too. False: not installed for this Paseo, or beyond repair. */
function repair(dist, assets) {
  const ports = installedPorts(dist, assets.hash);
  if (!ports) return false;
  rewrite(dist, assets, ports);
  tryButtons(dist, status(dist).on.includes(BUTTONS_PIECE)); // after a Paseo update that kept app-dist but not app.asar
  return true;
}

/** Rewrites what is lost or damaged of our files, and the ports file from `ports` (the installed one). */
function rewrite(dist, { files, brotli = {} }, ports, memo = newMemo()) {
  for (const [f, name] of Object.entries(NAMES)) writeFile(dist, name, Buffer.from(files[f]), brotli[f], memo);
  writeFile(dist, PORTS, ports, undefined, memo);
}

/** `stopped`: the emergency undo (mac-remove.sh) ran on this Paseo, and nobody switched the refined UI on since. */
const isStopped = (dist) => stopMark(dist) > 0;
/** When it ran last (0: no mark), to tell a second undo from the first. */
const stopMark = (dist) => fs.statSync(buttonsPath(dist, STOP), { throwIfNoEntry: false })?.mtimeMs ?? 0;
const clearStop = (dist) => fs.rmSync(buttonsPath(dist, STOP), { force: true });

/** app.asar on a Mac: where the window buttons will be at Paseo's next start, what the file holds, and whether Paseo's own bytes are there or can come back. */
function native(dist) {
  const { state, side, undo } = buttonsState(dist);
  return { side, state, recoverable: state === "stock" || !!undo, argument: state === "patched" ? buttonsArgument(undo.version) : null };
}

/** Names of the pieces that are on, and of those left stock (with the reason). `native`: null off the Mac. */
function status(dist) {
  const installed = read(dist, "index.html").includes(BEGIN);
  const text = installed && fs.existsSync(path.join(dist, PORTS)) ? read(dist, PORTS) : "";
  const off = /^G\.__paseoRefinedPorts=\{id:"\d+",off:(\{.*\}),hosts:\{$/m.exec(text);
  return { installed, on: [...text.matchAll(/^\d+:\{name:"([\w-]+)"/gm)].map((m) => m[1]), off: off ? JSON.parse(off[1]) : {}, native: process.platform === "darwin" ? native(dist) : null, buttonsError, stopped: isStopped(dist) };
}

function main(argv) {
  const args = argv.slice(2);
  const usage = "usage: apply-refined.cjs [app-dist dir] [--check | --remove] [--accept-changed] | --help";
  const flags = args.filter((a) => a.startsWith("-"));
  const paths = args.filter((a) => !a.startsWith("-"));
  const invalid = flags.some((a) => !["--help", "-h", "--check", "--remove", "--accept-changed"].includes(a)) ||
    new Set(flags).size !== flags.length || paths.length > 1 ||
    (args.includes("--check") && args.includes("--remove")) ||
    (args.includes("--remove") && args.includes("--accept-changed")) ||
    (flags.some((a) => a === "--help" || a === "-h") && flags.length > 1);
  if (invalid) { console.error(usage); return 2; }
  if (args.includes("--help") || args.includes("-h")) { console.log(usage); return 0; }
  const dist =
    paths[0] ||
    (process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Programs", "Paseo", "resources", "app-dist"));
  const mode = args.includes("--remove") ? "remove" : args.includes("--check") ? "check" : "apply";
  if (!dist || !fs.existsSync(path.join(dist, "index.html"))) {
    console.error(usage);
    return 2;
  }
  if (mode === "remove") {
    remove(dist);
    console.log("removed");
    return 0;
  }
  // The plugin's folder and the Mac test kit have this program without the files it installs.
  const missing = ["patches", ...(mode === "apply" ? Object.keys(NAMES) : [])].find((f) => !fs.existsSync(path.join(__dirname, f)));
  if (missing) {
    console.error(`${missing} is not beside this program, so it cannot ${mode === "apply" ? "install" : "check"} the refined UI from here; nothing was changed. Use the switch in Settings > Plugins > Paseo Refined. Taking it off works from here: --remove`);
    return 2;
  }
  const html = read(dist, "index.html");
  const id = /^\/\* paseo-refined (\w+) /.exec(contents(path.join(dist, PORTS)) ?? "")?.[1];
  console.log(`bundle ${path.posix.basename(bundles(html).at(-1))}, refined UI ${html.includes(BEGIN) ? `installed, build ${id ?? "unknown"}` : "not installed"}`);
  const ports = buildPorts(dist, { acceptChanged: args.includes("--accept-changed") });
  const off = Object.entries(ports.off);
  console.log(`pieces ${ports.on.length}/${ports.on.length + off.length} on`);
  for (const [name, why] of off) console.log(`  stock kept: ${name}: ${why}`);
  if (ports.changed.length) console.log(`  note: Paseo changed ${ports.changed.length} modules these call: ${ports.changed.join("; ")}`);
  const mac = () => {
    const { native, stopped } = status(dist);
    if (native) console.log(`window buttons: ${native.side} (app.asar: ${native.state}${native.recoverable ? "" : ", cannot be undone: reinstall Paseo"})`);
    if (stopped) console.log(`stopped: ${STOP} keeps the plugin from installing the refined UI until it is switched on in Settings`);
    return !native || native.state === "stock" || native.state === "patched";
  };
  if (mode === "check") {
    if (process.platform === "darwin") {
      try {
        console.log(checksAsar(dist) ? "Electron's fuses: it checks app.asar, so the window buttons cannot move" : "Electron's fuses: as expected, the window buttons can move");
      } catch (error) {
        console.log(error.message);
      }
    }
    return mac() ? 0 : 1;
  }
  const tagged = writeFiles(dist, readAssets(), ports);
  console.log((tagged ? "applied" : "already applied (files refreshed)") + "; press Ctrl+Shift+R in Paseo to load it");
  tryButtons(dist, ports.on.includes(BUTTONS_PIECE));
  mac();
  return 0;
}

if (require.main === module) {
  try {
    process.exitCode = main(process.argv);
  } catch (error) {
    if (!error.refused) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { main, preload, install, installAsync, writeFiles, repair, repairAsync, remove, removeAsync, status, isCurrent, readAssets, insertTags, stripTags, contentHash, chunks, placeButtons, fitTo, isStopped, stopMark, clearStop, FILES, BEGIN, END, BUTTONS_EDITS, BUTTONS_RECORD, BUTTONS_KEPT, STOP };
