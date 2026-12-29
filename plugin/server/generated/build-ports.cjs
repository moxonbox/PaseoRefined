// SPDX-License-Identifier: GPL-3.0-only. Copyright (c) 2026 moxonbox; see LICENSE.txt, ADDITIONAL_TERMS.txt and NOTICE.
// Builds paseo-refined-ports.js for ONE installed Paseo bundle (called by apply-refined.cjs).
// patches/patches.json: hosts = small find/replace edits on stock modules; customs = our own modules (99000x.js).
// Numeric ids in the patch sources are those of the `base` release only: every stock module is found again in the installed
// bundle (by exact text, else by its signature) and rewritten to its real id. An edit is kept only when the stock module it
// edits is byte-identical to the one it was made for; otherwise that piece stays stock. Stock modules we merely call may
// change: they are listed in `changed`. A missing one is listed too, and drops only the pieces whose code reaches it.
// A host may carry `older` forms ({paseo, hash, edits}) for other releases: the one whose stock code is installed is used.
// `since` / `until`: a piece (or an external) made only for the releases with / without the stock module that signature finds (piecesFor).
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const REQ = /\b(_?r)\((\d{2,6})\)/g;

/** Same function as moduleHash() in paseo-refined-adapter.js. */
function moduleHash(s) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  return (a >>> 0).toString(16) + (b >>> 0).toString(16);
}

/** Module id -> factory source, by running the bundles against a recording __d (no module code executes). `where`: id -> index of its source. */
function loadModules(sources, where = new Map()) {
  const mods = new Map();
  let at = 0;
  const ctx = { __d: (f, id) => mods.has(id) || (mods.set(id, Function.prototype.toString.call(f)), where.set(id, at)), __r() {} };
  ctx.globalThis = ctx;
  ctx.window = ctx;
  for (; at < sources.length; at++) vm.runInNewContext(sources[at], ctx);
  return mods;
}

/** The name a module's code has for its exports: `e` or `_e`, another one in a large module (from about 69 KB on Paseo's build renames them all). */
const exportsOf = (src) => /Object\.defineProperty\((\w+),'__esModule'/.exec(src)?.[1];
const defines = (src, n) =>
  [...new Set(["e", "_e", exportsOf(src) ?? "e"])].some((e) => src.includes(`defineProperty(${e},"${n}"`) || new RegExp(`[^.\\w$]${e}\\.${n}=`).test(src));
/** A signature: export names ("a,b": the module defines each), or "src:" literal text; " && " joins texts that must all be in it.
 *  Signatures name no minified locals: those change in every Paseo build. */
const matches = (src, sig) =>
  sig.startsWith("src:") ? sig.slice(4).split(" && ").every((part) => src.includes(part)) : sig.split(",").every((n) => src.includes(n) && defines(src, n));

/** The hosts made for the Paseo with these module sources: the others are not missing, there is nothing for them to do. */
function piecesFor(hosts, sources) {
  const known = new Map();
  const has = (sig) => known.get(sig) ?? known.set(sig, sources.some((src) => matches(src, sig))).get(sig);
  return Object.fromEntries(Object.entries(hosts).filter(([, h]) => (!h.since || has(h.since)) && !(h.until && has(h.until))));
}

/** Applies [find, replace] pairs; each find must occur exactly once. Returns null when an anchor is gone or ambiguous. */
function applyEdits(src, edits) {
  let out = "";
  let at = 0;
  for (const [find, replace] of edits) {
    const k = src.indexOf(find, at);
    if (k < 0 || src.split(find).length !== 2) return null;
    out += src.slice(at, k) + replace;
    at = k + find.length;
  }
  return out + src.slice(at);
}

// Which parts of our own modules use which modules. A missing module that one of ours only calls later (inside a function)
// cuts just the exports whose code reaches it, and the pieces using those exports stay stock. What runs while our module is
// defined (requires read then, top-level statements such as listeners) is needed by the whole module: React, the jsx runtime,
// View and Text are, in every one of ours that draws. A "use" is "id" (the module), "id.name" (one export of ours) or "id.*".
const P3 = ["===", "!==", "...", "**=", "<<=", ">>=", "&&=", "||=", "??="];
const P2 = ["=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "**", "<<", ">>"];
const BEFORE_REGEX = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"]);
const NO_CALL = new Set(["function", "if", "for", "while", "switch", "catch", "typeof", "return", "void", "await", "in", "of", "instanceof", "delete", "case"]);

/** Tokens {t: id|num|str|re|p, v, s, e} of our own module text (strings, template parts and regexes as single tokens). */
function tokenize(src) {
  const out = [];
  const holes = []; // brace depth at each open `${`
  let depth = 0;
  let i = 0;
  const push = (t, s) => out.push({ t, v: src.slice(s, i), s, e: i });
  const template = (s) => {
    for (; i < src.length; i++) {
      if (src[i] === "\\") i++;
      else if (src[i] === "`") return i++, push("str", s);
      else if (src[i] === "$" && src[i + 1] === "{") return (i += 2), push("str", s), holes.push(depth);
    }
    throw new Error("open template");
  };
  while (i < src.length) {
    const c = src[i];
    const s = i;
    const p = out.at(-1);
    if (/\s/.test(c)) i++;
    else if (src.startsWith("//", i)) i = src.includes("\n", i) ? src.indexOf("\n", i) : src.length;
    else if (src.startsWith("/*", i)) {
      i = src.indexOf("*/", i + 2) + 2;
      if (i < 2) throw new Error("open comment");
    }
    else if (c === "'" || c === '"') {
      for (i++; src[i] !== c; i++) {
        if (i >= src.length || src[i] === "\n") throw new Error("open string");
        if (src[i] === "\\") i++;
      }
      i++;
      push("str", s);
    } else if (c === "`") i++, template(s);
    else if (c === "}" && holes.at(-1) === depth) holes.pop(), i++, template(s);
    else if (/[A-Za-z_$]/.test(c)) {
      while (/[\w$]/.test(src[i] ?? "")) i++;
      push("id", s);
    } else if (/\d/.test(c) || (c === "." && /\d/.test(src[i + 1]))) {
      while (/[\w.]/.test(src[i] ?? "")) i++;
      push("num", s);
    } else if (c === "/" && (!p || (p.t === "p" && !/^[)\]}]$/.test(p.v)) || (p.t === "id" && BEFORE_REGEX.has(p.v)))) {
      let set = false; // inside [...]
      for (i++; set || src[i] !== "/"; i++) {
        if (i >= src.length || src[i] === "\n") throw new Error("open regex");
        if (src[i] === "\\") i++;
        else if (src[i] === "[") set = true;
        else if (src[i] === "]") set = false;
      }
      for (i++; /[a-z]/i.test(src[i] ?? ""); ) i++;
      push("re", s);
    } else {
      const v = P3.includes(src.substr(i, 3)) ? src.substr(i, 3) : P2.includes(src.substr(i, 2)) && !/^\?\.\d/.test(src.substr(i, 3)) ? src.substr(i, 2) : c;
      i += v.length;
      if ("([{".includes(v)) depth++;
      else if (")]}".includes(v)) depth--;
      push("p", s);
    }
  }
  return out;
}

/** What one of our modules (`src`, its `deps`) uses: {load, exports: name -> uses, all}; null when it is not understood. */
function usesOf(src, deps) {
  const key = deps.join() + "\n" + src;
  if (!understood.has(key)) understood.set(key, readUses(src, deps));
  return understood.get(key);
}
const understood = new Map();
function readUses(src, deps) {
  try {
    const toks = tokenize(src);
    const v = (k) => toks[k]?.v;
    const punct = (k, ...set) => toks[k]?.t === "p" && set.includes(toks[k].v);
    const close = (k) => {
      for (let depth = 0; k < toks.length; k++) if (punct(k, "(", "[", "{")) depth++; else if (punct(k, ")", "]", "}") && !--depth) return k;
      return -1;
    };
    // [from, to) cut at `sep` on its own depth
    const split = (from, to, sep) => {
      const parts = [];
      let start = from;
      for (let k = from, depth = 0; k < to; k++) {
        if (punct(k, "(", "[", "{")) depth++;
        else if (punct(k, ")", "]", "}")) depth--;
        else if (!depth && punct(k, sep)) parts.push([start, k]), (start = k + 1);
      }
      return start < to ? [...parts, [start, to]] : parts;
    };
    const body = toks.findIndex((t) => t.v === "{") + 1;
    const end = toks.length - 1;
    const list = [];
    for (let k = body, start = body, depth = 0; k < end; k++) {
      if (punct(k, "(", "[", "{")) depth++;
      else if (punct(k, ")", "]", "}")) depth--;
      const kind = v(start) === "async" ? v(start + 1) : v(start);
      const block = /^(function|class|if|try|for|while|switch|\{)$/.test(kind) && !/^(else|catch|finally)$/.test(v(k + 1));
      if (k === end - 1 || (!depth && ((punct(k, ";") && !(kind === "if" && v(k + 1) === "else")) || (punct(k, "}") && block)))) list.push([start, k + 1]), (start = k + 1);
    }
    // Self-check with V8: each statement alone must parse as exactly one statement (strings and regexes blanked, so a misread
    // regex or string fails here).
    const text = (a, b) =>
      toks.slice(a, b).map((t, n) => (n && /\n/.test(src.slice(toks[a + n - 1].e, t.s)) ? "\n" : " ") +
        (t.t === "re" ? "(/x/)" : t.t !== "str" ? t.v : t.v[0] !== "`" && t.v[0] !== "}" ? '""' : t.v[0] === "`" ? (t.v.endsWith("${") ? '(""+(' : '""') : t.v.endsWith("${") ? ")+(" : "))")).join("");
    new vm.Script("(function(g,r,i,a,m,e,d){" + list.map(([a, b]) => {
      const head = v(a) === "class" ? `var ${v(a + 1)}=` : v(a) === "async" ? `var ${v(a + 2)}=` : "";
      return "if(0) " + head + text(a, b).replace(/^ (const|let)(?=\s)/, " var") + "\nelse;";
    }).join("\n") + "\n})");

    const required = (k) => { // r(d[n]) or r(N) at k: [module id, index after it]
      if (!/^_?r$/.test(v(k)) || !punct(k + 1, "(") || punct(k - 1, ".", "?.")) return null;
      if (toks[k + 2].t === "num" && punct(k + 3, ")")) return [v(k + 2), k + 4];
      if (v(k + 2) === "d" && punct(k + 3, "[") && toks[k + 4].t === "num" && punct(k + 5, "]") && punct(k + 6, ")")) return [String(deps[+v(k + 4)]), k + 7];
      throw new Error("require not understood at " + toks[k].s);
    };
    const member = (k) => (punct(k, ".", "?.") && toks[k + 1]?.t === "id" ? v(k + 1) : null);
    const names = new Map(); // top-level name -> its statements
    const exported = new Map(); // export name -> its code
    const alias = new Map(); // const X = r(...) (.name): X -> use
    const roots = []; // code that runs anyway: top-level statements, and declarations that call something while defined
    const add = (map, name, span) => map.set(name, [...(map.get(name) ?? []), span]);
    const props = (from, to) => {
      for (const [x, y] of split(from, to, ",")) {
        const key = toks[x].t === "str" ? v(x).slice(1, -1) : v(x);
        if (punct(x + 1, ":")) add(exported, key, [x + 2, y]);
        else if (toks[x].t === "id" && (y === x + 1 || punct(x + 1, "("))) add(exported, key, [x, y]);
      } // spreads, computed keys, getters: unknown names, used as the whole module
    };
    const next = (k, value) => {
      while (k < toks.length && !punct(k, value)) k++;
      return k;
    };
    const isFunction = (x, y) => {
      const k = v(x) === "async" ? x + 1 : x;
      if (v(k) === "function") return close(close(next(k, "(")) + 1) === y - 1;
      if (v(k) === "class") return close(next(k, "{")) === y - 1;
      return (toks[k].t === "id" && punct(k + 1, "=>")) || (punct(k, "(") && punct(close(k) + 1, "=>"));
    };
    const calls = (x, y) => {
      for (let k = x; k < y; k++) {
        const req = required(k);
        if (req) k = req[1] - 1;
        else if (v(k) === "new" || (punct(k, "(") && k > x && ((toks[k - 1].t === "id" && !NO_CALL.has(v(k - 1))) || punct(k - 1, ")", "]")))) return true;
        else if (toks[k].t === "str" && v(k)[0] === "`" && k > x && toks[k - 1].t === "id") return true;
      }
      return false;
    };
    for (const [a, b] of list) {
      const last = punct(b - 1, ";") ? b - 1 : b;
      const assign = v(a) === "Object" && punct(a + 1, ".") && v(a + 3) === "(" && v(a + 4) === "e" && punct(a + 5, ",");
      if (/^(function|class)$/.test(v(a)) || (v(a) === "async" && v(a + 1) === "function")) add(names, v(a + (v(a) === "async" ? 2 : 1) + (v(a + 1) === "*" || v(a + 2) === "*" ? 1 : 0)), [a, b]);
      else if (/^(const|let|var)$/.test(v(a))) {
        for (const [x, y] of split(a + 1, last, ",")) {
          const eq = split(x, y, "=")[1]?.[0] - 1;
          if (!(eq > x)) {
            add(names, v(x), [x, x]);
            continue;
          }
          const req = toks[x].t === "id" && eq === x + 1 && required(eq + 1);
          const name = req && member(req[1]);
          if (req && (name ? req[1] + 2 : req[1]) === y) {
            alias.set(v(x), name ? req[0] + "." + name : req[0]);
            continue;
          }
          for (let k = x; k < eq; k++) if (toks[k].t === "id" && !punct(k + 1, ":")) add(names, v(k), [x, y]);
          if (!isFunction(eq + 1, y) && calls(eq + 1, y)) roots.push([x, y]);
        }
      } else if (v(a) === "e" && punct(a + 1, ".") && punct(a + 3, "=")) add(exported, v(a + 2), [a + 4, last]);
      else if (v(a) === "m" && v(a + 2) === "exports" && punct(a + 3, "=") && punct(a + 4, "{") && close(a + 4) === last - 1) props(a + 5, last - 1);
      else if (assign && /^(assign|defineProperties)$/.test(v(a + 2)) && punct(a + 6, "{") && close(a + 6) === last - 2) props(a + 7, last - 2);
      else if (assign && v(a + 2) === "defineProperty" && toks[a + 6].t === "str" && punct(a + 7, ",")) add(exported, v(a + 6).slice(1, -1), [a + 8, last]);
      else roots.push([a, b]);
    }
    const scanned = new Map();
    const scan = ([a, b]) => {
      if (scanned.has(a + "," + b)) return scanned.get(a + "," + b);
      const uses = new Set();
      const refs = new Set();
      scanned.set(a + "," + b, { uses, refs });
      for (let k = a; k < b; k++) {
        if (toks[k].t !== "id" || punct(k - 1, ".", "?.")) continue;
        if (v(k) === "optional" && names.has("optional") && punct(k + 1, "(") && punct(k + 2, "(") && punct(k + 3, ")") && punct(k + 4, "=>")) {
          k = close(k + 1); // optional(() => ...) in our modules: the code copes without it
          continue;
        }
        const req = required(k);
        const name = req ? member(req[1]) : member(k + 1);
        const held = req && !name && punct(k - 1, "=") && toks[k - 2].t === "id" && !punct(k - 3, ".", "?.") && v(k - 2);
        if (held) { // x = r(...) in a function: each x.name read in it, else all of the module
          uses.add(req[0]);
          for (let j = a; j < b; j++) if (v(j) === held && toks[j].t === "id" && !punct(j - 1, ".", "?.") && !punct(j + 1, "=")) uses.add(req[0] + "." + (member(j + 1) ?? "*"));
          k = req[1] - 1;
        } else if (req) uses.add(name ? req[0] + "." + name : req[0] + ".*"), (k = req[1] - 1);
        else if (alias.has(v(k))) uses.add(alias.get(v(k)).includes(".") ? alias.get(v(k)) : alias.get(v(k)) + "." + (name ?? "*"));
        else if (names.has(v(k))) refs.add(v(k));
        else if (v(k) === "e" && exported.has(name)) refs.add(" " + name); // our own export, read back
      }
      return { uses, refs };
    };
    const reach = (spans) => {
      const uses = new Set();
      const seen = new Set();
      const todo = [...spans];
      while (todo.length) {
        const found = scan(todo.pop());
        found.uses.forEach((u) => uses.add(u));
        for (const n of found.refs) if (!seen.has(n)) seen.add(n), todo.push(...(n[0] === " " ? exported.get(n.slice(1)) : names.get(n)));
      }
      return uses;
    };
    const load = new Set([...reach(roots), ...loadUses(src, deps)]);
    return { load, exports: new Map([...exported].map(([name, spans]) => [name, reach(spans)])), all: new Set([...reach([[body, end]]), ...load]) };
  } catch {
    return null;
  }
}

/** Modules one of ours requires while it is defined ("id"), and the exports it reads then ("id.name"): runs it on stand-ins. */
function loadUses(src, deps) {
  const used = new Set();
  const stand = (id, top) =>
    new Proxy(function () {}, {
      get: (_, k) =>
        k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : typeof k === "symbol" || k === "then" ? undefined : (top && used.add(id + "." + k), stand(id)),
      ownKeys: (target) => (top && used.add(id + ".*"), Reflect.ownKeys(target)),
      apply: () => stand(id),
      construct: () => stand(id),
    });
  const req = (id) => (used.add(String(id)), stand(id, true));
  const m = { exports: {} };
  vm.runInNewContext("(" + src + ")", {})({}, req, req, req, m, m.exports, deps);
  return used;
}

/** What a host's edits use: each stock module they call ("id"), each export of ours they read ("id.name"; "id.*": all of it). */
function hostUses(text, customs) {
  const out = new Set();
  for (const m of text.matchAll(REQ)) {
    const id = m[2];
    const name = customs[id] && /^\s*\??\.\s*([\w$]+)/.exec(text.slice(m.index + m[0].length))?.[1];
    const held = customs[id] && !name && /(?:^|[^\w$.])([\w$]+)\s*=\s*$/.exec(text.slice(0, m.index))?.[1]; // x = r(990007): each x.name
    const reads = held ? [...text.matchAll(new RegExp(`(?<![\\w$.])${held.replace(/\$/g, "\\$")}(?![\\w$])(?!\\s*=[^=>])(\\s*\\??\\.\\s*([\\w$]+))?`, "g"))] : [];
    if (!customs[id]) out.add(id);
    else if (name) out.add(id + "." + name);
    else for (const r of reads.length ? reads : [[]]) out.add(id + "." + (r[2] ?? "*"));
  }
  return out;
}

/** patches.json with the text of each of our own modules put in as its `src`. */
function readPatches() {
  const dir = path.join(__dirname, "patches");
  const patches = JSON.parse(fs.readFileSync(path.join(dir, "patches.json"), "utf8"));
  for (const [id, c] of Object.entries(patches.customs)) c.src = fs.readFileSync(path.join(dir, id + ".js"), "utf8").trim();
  return patches;
}

/**
 * @param sources bundle texts in load order: the `eager` scripts of index.html first, then the chunks Paseo loads later
 * @param acceptChanged keep patches whose stock code changed if edits still fit  @param patches what readPatches() returns
 * @param eager how many of `sources` load at start (default: all). A later chunk's modules exist only once it has loaded.
 * @returns {{text: string, on: string[], off: Record<string, string>, changed: string[], stock: Record<string, string>}}
 */
function build(sources, { acceptChanged = false, patches = readPatches(), eager = sources.length } = {}) {
  const { customs } = patches;
  const where = new Map();
  const mods = loadModules(sources, where);
  const later = (id) => (where.get(id) ?? 0) >= eager; // our modules (99000x) are defined at start
  const find = (sig) => {
    const hits = [...mods].filter(([, src]) => matches(src, sig));
    return hits.length === 1 ? hits[0] : null;
  };

  const byHash = new Map();
  for (const [id, src] of mods) {
    const h = moduleHash(src);
    byHash.set(h, byHash.has(h) ? null : [id, src]); // null: several identical modules
  }
  const fitted = (part) => Object.fromEntries(Object.entries(part).map(([id, x]) => [id, { ...x, ...x.older?.find((was) => byHash.get(was.hash)) }]));
  const [hosts, externals] = [patches.hosts, patches.externals].map((x) => fitted(piecesFor(x, [...mods.values()])));
  const ids = {}; // patch-source id -> installed id
  const bad = {}; // patch-source id -> reason
  const changed = []; // stock modules we call that Paseo changed (signature still found), then those it removed
  const stock = {}; // piece name -> installed stock source
  for (const [id, x] of Object.entries({ ...externals, ...hosts })) {
    let hit = byHash.get(x.hash) || find(x.sig);
    // When a changed host still fits a different release's edits, keep its signature and guards together.
    if (hosts[id] && !byHash.get(x.hash) && (!hit || (acceptChanged && !applyEdits(hit[1], x.edits)))) {
      for (const form of x.older ?? []) {
        const found = form.sig ? find(form.sig) : hit;
        if (found && applyEdits(found[1], form.edits)) {
          Object.assign(x, form);
          hit = found;
          break;
        }
      }
    }
    if (!hit) {
      bad[id] = "not found in this Paseo build";
      continue;
    }
    ids[id] = hit[0];
    const same = moduleHash(hit[1]) === x.hash;
    if (hosts[id]) stock[x.name] = hit[1];
    if (!hosts[id]) same || changed.push(x.sig.slice(0, 40));
    else if (!same && !acceptChanged) bad[id] = "changed by Paseo";
    else if (!applyEdits(hit[1], x.edits)) bad[id] = "edits no longer fit";
  }
  for (const id of Object.keys(customs)) ids[id] = +id;

  // Drop a piece when a module it calls is gone, an export of ours it uses was cut, or a piece it needs was dropped.
  const literal = (text) => [...text.matchAll(REQ)].map((m) => m[2]);
  const calls = {};
  const needs = {};
  const uses = {}; // host -> what its edits use
  const shapes = {}; // our module -> usesOf()
  for (const [id, h] of Object.entries(hosts)) {
    const text = h.edits.map((e) => e[1]).join("\n");
    calls[id] = literal(text);
    needs[id] = h.needs.map(String);
    uses[id] = hostUses(text, customs);
  }
  for (const [id, c] of Object.entries(customs)) {
    calls[id] = [...c.deps.map(String), ...literal(c.src)];
    needs[id] = c.needs.map(String);
    const all = new Set(calls[id].map((n) => (customs[n] ? n + ".*" : n))); // not understood: all or nothing
    shapes[id] = usesOf(c.src, c.deps) ?? { load: all, exports: new Map(), all };
  }
  const label = (id) => (hosts[id] ? hosts[id].name : externals[id] ? externals[id].sig.slice(0, 40) : id);
  // Strict checks (no `changed`) still catch a missing module that cuts nothing.
  const called = new Set(Object.values(calls).flat());
  for (const id of Object.keys(externals)) if (!(id in ids) && called.has(id)) changed.push(label(id) + " (not found)");
  // A later chunk's module can be required only by code in that chunk (it loaded first). Our modules load at start: none of theirs.
  for (const id of Object.keys(calls)) {
    if (bad[id]) continue;
    const home = customs[id] ? undefined : where.get(ids[id]);
    const far = calls[id].find((n) => n in ids && !customs[n] && later(ids[n]) && where.get(ids[n]) !== home);
    if (far !== undefined) bad[id] = `calls ${label(far)} in a chunk that may not be loaded yet`;
  }
  const cut = Object.fromEntries(Object.keys(customs).map((id) => [id, {}])); // our module -> export -> why it cannot work
  const part = {}; // our module -> why some export (any: a name we cannot see) cannot work
  /** [label, reason] of the first use in `set` that cannot work. */
  const lacking = (set) => {
    for (const use of set) {
      const [id, name] = use.split(".");
      const known = customs[id] && shapes[id].exports.has(name);
      const why = !customs[id] ? !(id in ids) && (bad[id] || "unknown") : bad[id] || (name && (known ? cut[id][name] : part[id]));
      if (why) return [known && !bad[id] ? use : label(id), why];
    }
    return null;
  };
  for (let again = true; again; ) {
    again = false;
    for (const id of Object.keys(needs)) {
      if (bad[id]) continue;
      const dep = needs[id].find((n) => bad[n]);
      const gone = lacking(customs[id] ? shapes[id].load : uses[id]);
      if (gone || dep !== undefined) {
        bad[id] = gone ? `needs ${gone[0]}${customs[id] ? " to load" : ""} (${gone[1]})` : `needs ${label(dep)} (${bad[dep] || "unknown"})`;
        again = true;
        continue;
      }
      if (!customs[id]) continue;
      for (const [name, set] of [...shapes[id].exports, ["", shapes[id].all]]) {
        const lack = !(name ? cut[id][name] : part[id]) && lacking(set);
        if (!lack) continue;
        if (name) cut[id][name] = `needs ${lack[0]} (${lack[1]})`;
        else part[id] = `needs ${lack[0]} (${lack[1]})`;
        again = true;
      }
    }
  }

  // A module that is gone (or ours that was dropped) becomes null: Metro's require throws "Cannot find module" if it is ever called.
  const at = (n) => (n in ids && !(customs[n] && bad[n]) ? ids[n] : null);
  const relink = (text) => text.replace(REQ, (all, r, n) => `${r}(${at(n)})`);
  const hostOut = [];
  const on = [];
  const off = {};
  for (const [id, h] of Object.entries(hosts)) {
    if (!bad[id]) {
      const src = mods.get(ids[id]);
      const factory = applyEdits(src, h.edits.map(([f, r]) => [f, relink(r)]));
      try {
        new vm.Script("(" + factory + ")");
        hostOut.push(`${ids[id]}:{name:${JSON.stringify(h.name)},guard:${JSON.stringify(h.guard)},hash:"${moduleHash(src)}",factory:${factory}}`);
        on.push(h.name);
        continue;
      } catch (error) {
        bad[id] = "syntax: " + error.message;
      }
    }
    off[h.name] = bad[id];
  }
  const customOut = Object.keys(customs)
    .filter((id) => !bad[id])
    .map((id) => `G.__d(${relink(customs[id].src)},${id},${JSON.stringify(customs[id].deps.map(at))});`);
  // Before 0.21.5 the question card has no scrolling body: <html data-paseo-question-flat> picks its layout in paseo-refined.css (a mark for the old form: without it the browser skips those rules).
  const flat = [...mods.values()].some((src) => src.includes('"question-form-body"')) ? "" : '\nG.document&&G.document.documentElement.setAttribute("data-paseo-question-flat","");';
  const text = `/* GENERATED by apply-refined.cjs for the installed Paseo bundle; re-run it after each Paseo update.
 * Contains modified portions of Paseo (Apache-2.0, Copyright (c) 2025-present Mohamed Boudra), React Native for Web 0.21.2 (MIT, Copyright (c) Nicolas Gallagher), react-native-enriched-markdown (MIT, Copyright (c) 2025 Software Mansion), and Lucide/Feather icons (ISC/MIT).
 * Paseo Refined additions: Copyright (c) 2026 moxonbox (GPL-3.0-only with additional terms). Source, license and NOTICE: https://github.com/moxonbox/PaseoRefined */
(function(){var G=globalThis;
G.__paseoRefinedPorts={id:"${Date.now()}",off:${JSON.stringify(off)},hosts:{
${hostOut.join(",\n")}
}};
${customOut.join("\n")}${flat}
})();
`;
  return { text, on, off, changed, stock };
}

module.exports = { build, readPatches, piecesFor, moduleHash, loadModules, applyEdits, matches, usesOf };
