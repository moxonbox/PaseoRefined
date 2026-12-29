#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only. Copyright (c) 2026 moxonbox; see LICENSE.txt, ADDITIONAL_TERMS.txt and NOTICE.
// build-plugin.cjs: copies what the plugin installs into plugin/server/generated/. Run it by hand after any edit in adapter/.
// (The plugin is compiled from its own folder only, so it cannot import these files from here.)
"use strict";
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const crypto = require("crypto");
const { readAssets } = require("./apply-refined.cjs");

const OUT = path.join(__dirname, "..", "plugin", "server", "generated");
const FONT = "PretendardVariable.ttf";
const mapped = (object, change) => Object.fromEntries(Object.entries(object).map(([key, value]) => [key, change(value)]));

/** The generated files except font.json (file name -> text), and the font they go with. */
function generate() {
  const { files, patches, hash } = readAssets();
  const { [FONT]: font, ...rest } = files;
  const text = mapped(rest, (data) => data.toString("utf8"));
  const licence = "PretendardVariable-OFL.txt"; // the font's licence must also ship as a readable file
  // One line of code per row, so that people can read and compare what the plugin installs; refined.ts puts the lines together again.
  const lines = (code) => code.split("\n");
  const assets = { hash, files: mapped(text, lines), patches: { ...patches, customs: mapped(patches.customs, (m) => ({ ...m, src: lines(m.src) })) } };
  const out = { "assets.json": JSON.stringify(assets, null, 1) + "\n", [licence]: text[licence] };
  for (const f of ["apply-refined.cjs", "build-ports.cjs"]) out[f] = fs.readFileSync(path.join(__dirname, f), "utf8");
  return { out, font, sha256: crypto.createHash("sha256").update(font).digest("hex") };
}

function main() {
  const { out, font, sha256 } = generate();
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, text] of Object.entries(out)) fs.writeFileSync(path.join(OUT, name), text);
  const file = path.join(OUT, "font.json");
  // Compressing takes 18 s: only when the font changed.
  if (!fs.existsSync(file) || JSON.parse(fs.readFileSync(file, "utf8")).sha256 !== sha256) {
    const brotli = zlib.brotliCompressSync(font, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).toString("base64");
    fs.writeFileSync(file, JSON.stringify({ sha256, brotli }) + "\n");
  }
  for (const f of fs.readdirSync(OUT)) console.log(f, fs.statSync(path.join(OUT, f)).size);
}

if (require.main === module) main();
module.exports = { generate, OUT };
