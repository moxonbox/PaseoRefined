/*
 * SPDX-License-Identifier: GPL-3.0-only. Copyright (c) 2026 moxonbox; see LICENSE.txt, ADDITIONAL_TERMS.txt and NOTICE.
 * paseo-refined-adapter.js: puts the old UI on a stock Paseo without editing its files.
 * Loaded with `defer` right after `__expo-metro-runtime-*.js`, so it wraps `globalThis.__d` before Paseo defines its
 * modules. For each module in paseo-refined-ports.js (built per install by build-ports.cjs) the edited code runs instead
 * of the stock code; if it throws, the stock code runs. Small hooks (font default and its migration, plugin themes) find
 * their module by export names. Report: `globalThis.__paseoRefined`.
 */
(function () {
  "use strict";
  var G = typeof globalThis !== "undefined" ? globalThis : window;
  if (G.__paseoRefined) return;
  var report = { version: 1, applied: [], duplicates: [], errors: [], missing: [] };
  G.__paseoRefined = report;
  var define = G.__d;
  if (typeof define !== "function") {
    report.errors.push("no __d: adapter must load after the Metro runtime");
    return;
  }

  // Desktop app on a PC with a touch screen: Chromium calls the primary pointer coarse even when a mouse is used, and Paseo
  // 0.21+ then switches to its touch layout (touch sizes, always-shown chevrons, no project kebab, no hover cards, no
  // shortcut hints, no refocus after send). 0.20.3 kept the mouse layout, and so do we: only the three pointer queries
  // Paseo asks are answered as for a mouse; every other query goes to the browser unchanged.
  // Paseo's web UI (daemon --web-ui) gets the same in a desktop-class browser, one with a mouse, touchpad or pen: desktopLook
  // also stands for "Electron" in our desktop sizing (990002, message-input, workspace-screen). Phones and touch-only tablets
  // keep Paseo's touch layout; narrow windows still get Paseo's compact layout by width.
  var MOUSE_QUERIES = { "(hover: hover) and (pointer: fine)": "all", "(any-pointer: coarse)": "not all", "(pointer: coarse)": "not all" };
  report.desktopLook = !!G.paseoDesktop || (typeof G.matchMedia === "function" && !!G.matchMedia("(any-pointer: fine)").matches);
  if (report.desktopLook && typeof G.matchMedia === "function" && !G.matchMedia.paseoRefined) {
    var browserMatchMedia = G.matchMedia;
    var mouseMatchMedia = function (query) {
      // Safe mode (asked when called: the ports file loads after this one): genuine plain Paseo, the browser's own answer.
      var mouse = Object.prototype.hasOwnProperty.call(MOUSE_QUERIES, query) && !safeMode();
      return browserMatchMedia.call(G, mouse ? MOUSE_QUERIES[query] : query);
    };
    mouseMatchMedia.paseoRefined = true;
    G.matchMedia = mouseMatchMedia;
    report.mousePointer = !browserMatchMedia.call(G, "(hover: hover) and (pointer: fine)").matches; // true: this PC needed it
  }

  // <html data-paseo-unfocused> while another app is in front (or the window is hidden): the running-icon shimmer then
  // stands still (paseo-refined.css). Events only; focus moving into a frame of our own page is not "another app".
  var doc = G.document;
  if (report.desktopLook && doc && doc.documentElement && doc.documentElement.setAttribute) doc.documentElement.setAttribute("data-paseo-desktop-look", ""); // for the style sheet
  // <html data-paseo-touch> from a finger's tap until the mouse moves: in that mouse layout it shows what else only comes with a mouse over it
  // (a tab's x, a prompt's time and Copy, Copy code: paseo-refined.css).
  if (report.desktopLook && doc && doc.documentElement && typeof doc.addEventListener === "function") {
    var touched = false;
    var mouseMoved = function (event) {
      if (event.pointerType === "touch") return;
      touched = false;
      doc.removeEventListener("pointermove", mouseMoved, true);
      doc.documentElement.removeAttribute("data-paseo-touch");
    };
    doc.addEventListener("pointerdown", function (event) {
      if (touched || event.pointerType !== "touch") return;
      touched = true;
      doc.documentElement.setAttribute("data-paseo-touch", "");
      doc.addEventListener("pointermove", mouseMoved, true);
    }, true);
  }
  if (doc && doc.documentElement && typeof G.addEventListener === "function" && typeof doc.addEventListener === "function") {
    var markFocus = function (event) {
      var type = event && event.type;
      var away =
        doc.visibilityState === "hidden" ||
        (type === "blur" ? !/^(IFRAME|WEBVIEW)$/.test((doc.activeElement && doc.activeElement.tagName) || "") : type !== "focus" && !doc.hasFocus());
      if (away) doc.documentElement.setAttribute("data-paseo-unfocused", "");
      else doc.documentElement.removeAttribute("data-paseo-unfocused");
    };
    G.addEventListener("focus", markFocus);
    G.addEventListener("blur", markFocus);
    doc.addEventListener("visibilitychange", markFocus);
    markFocus();
    // Paseo's shortcuts take keys on the window, before the page sees them. This listener stands before them: what is in report.keys sees each key first (990007).
    report.keys = new Set();
    G.addEventListener("keydown", function (event) {
      report.keys.forEach(function (see) { see(event); });
    }, true);
    // Running icons draw together (paseo-refined.css paseo-sweep; same frames, same pace). Each shimmer starts on the 50 ms grid of its
    // own steps, under one step early: icons that started at different moments drew 20 frames a second each, now 20 serve them all.
    // And 50 sweeps make one iteration: before each iteration ends Chrome runs the main thread for 40 ms, every frame, per icon.
    doc.addEventListener("animationstart", function (event) {
      var icon = /^paseo-sweep/.test(event.animationName) && event.target.closest && event.target.closest("[data-paseo-sweep]");
      if (!icon || !icon.getAnimations) return;
      var moves = icon.getAnimations({ subtree: true }).filter(function (move) { return /^paseo-sweep/.test(move.animationName); });
      if (!moves.length) return;
      var start = moves[0].startTime == null ? doc.timeline.currentTime : moves[0].startTime; // null: not on the compositor yet
      start -= start % 50;
      moves.forEach(function (move) {
        if (move.effect.getKeyframes().length === 2) { // not done yet: both boxes send the event
          // the two keyframes of paseo-refined.css, exactly: read back, -200%/3 comes rounded, and badges on a half pixel draw differently
          var from = move.animationName === "paseo-sweep" ? "translateX(calc(-200% / 3))" : "translateX(200%)", frames = [];
          for (var i = 0; i < 50; i++) frames.push({ transform: from, offset: i / 50 }, { transform: "none", offset: (i + 1) / 50 });
          move.effect.setKeyframes(frames);
          // the 28 steps of each sweep as the effect's easing (1400 in 50 sweeps), the same frames: with steps per keyframe, Chrome restyled
          // the boxes on every frame the main thread drew (streaming: 60 a second); now only when a step changes, 20 a second at most
          move.effect.updateTiming({ duration: 70000, easing: "steps(1400,end)" });
        }
        if (move.startTime !== start) move.startTime = start; // the two boxes always together
      });
    });
  }

  /** localStorage call; undefined when storage is missing or blocked (even reading the property may throw). */
  function storage(method, key, value) {
    try {
      return G.localStorage[method](key, value);
    } catch (error) {
      return undefined;
    }
  }
  function text(error) {
    return error && error.message ? error.message : String(error);
  }
  /** Records a problem; the console line ends up in Paseo's main.log. */
  function log(message) {
    report.errors.push(message);
    console.warn("[paseo-refined] " + message);
  }
  // The notices' texts in LANGS' order; {n}: how many parts, {x}: their names. They can come before Paseo's own texts are there: its language setting, else the browser's.
  var LANGS = ["ko", "ja", "zh", "es", "fr", "pt", "ru", "ar"];
  var TEXTS = {
    lost: [
      "Refined UI: {n}개 부분이 기본 Paseo로 돌아갔습니다({x}). 다시 시작해도 계속되면 껐다가 다시 켜세요.",
      "Refined UI: {n} 個の部分が元の Paseo に戻りました（{x}）。再起動しても直らない場合は、オフにしてからもう一度オンにしてください。",
      "Refined UI：{n} 个部分已恢复为 Paseo 原样（{x}）。如果重启后仍然如此，请关闭后重新打开。",
      "Refined UI: partes que volvieron a ser como en Paseo original: {n} ({x}). Si sigue así tras reiniciar, desactívala y vuelve a activarla.",
      "Refined UI : éléments redevenus comme dans Paseo d'origine : {n} ({x}). Si cela persiste après un redémarrage, désactivez-la puis réactivez-la.",
      "Refined UI: partes que voltaram a ser como no Paseo original: {n} ({x}). Se continuar assim depois de reiniciar, desligue e ligue de novo.",
      "Refined UI: частей, снова ставших как в обычном Paseo: {n} ({x}). Если после перезапуска так и останется, выключите и снова включите.",
      "Refined UI: أجزاء عادت كما في Paseo الأصلي: {n} ({x}). إذا بقي الأمر كذلك بعد إعادة التشغيل، فأوقفها ثم شغّلها من جديد.",
    ],
    changed: [
      "Refined UI: Paseo에서 {n}개 부분이 바뀌었습니다. 플러그인이 업데이트될 때까지 기본 Paseo로 남습니다.",
      "Refined UI: Paseo 側で {n} 個の部分が変わりました。プラグインが更新されるまで元の Paseo のままです。",
      "Refined UI：Paseo 更改了 {n} 个部分。在插件更新之前，它们保持 Paseo 原样。",
      "Refined UI: partes que Paseo ha cambiado: {n}. Siguen como en Paseo original hasta que se actualice el plugin.",
      "Refined UI : éléments modifiés par Paseo : {n}. Ils restent comme dans Paseo d'origine jusqu'à la mise à jour du plugin.",
      "Refined UI: partes que o Paseo mudou: {n}. Elas ficam como no Paseo original até o plugin ser atualizado.",
      "Refined UI: частей, изменённых в Paseo: {n}. До обновления плагина они остаются как в обычном Paseo.",
      "Refined UI: أجزاء غيّرها Paseo: {n}. ستبقى كما في Paseo الأصلي حتى يتم تحديث الإضافة.",
    ],
    crashed: [
      "Refined UI가 켜진 상태에서 Paseo가 비정상 종료되어 Refined UI를 껐습니다.",
      "Refined UI がオンのときに Paseo がクラッシュしたため、Refined UI をオフにしました。",
      "Refined UI 开启时 Paseo 崩溃，因此已将其关闭。",
      "Refined UI está desactivada porque Paseo falló mientras estaba activa.",
      "Refined UI est désactivée, car Paseo a planté alors qu'elle était active.",
      "A Refined UI está desligada porque o Paseo travou enquanto ela estava ligada.",
      "Refined UI выключен: Paseo аварийно завершился, когда он был включён.",
      "تم إيقاف Refined UI لأن Paseo تعطّل أثناء تشغيلها.",
    ],
    again: ["다시 켜기", "もう一度オンにする", "重新打开", "Volver a activar", "Réactiver", "Ligar de novo", "Включить снова", "تشغيلها من جديد"],
    dismiss: ["닫기", "閉じる", "关闭", "Cerrar", "Fermer", "Dispensar", "Закрыть", "إغلاق"],
  };
  function say(key, english, n, x) {
    var language;
    try {
      language = JSON.parse(storage("getItem", "@paseo:app-settings")).language;
    } catch (error) {}
    if (!language || language === "system") language = (G.navigator && G.navigator.language) || "en";
    var words = TEXTS[key][LANGS.indexOf(language.split("-")[0])];
    return words ? words.replace("{n}", n).replace("{x}", x) : english;
  }
  // A small box in the window, so a switch back to plain Paseo is never silent. `button` = {label, run}, optional.
  var notice = null;
  function showNotice(message, button) {
    if (typeof document === "undefined" || !document.body) return;
    if (notice) notice.remove();
    notice = document.createElement("div");
    notice.setAttribute("role", "status");
    notice.setAttribute("data-testid", "paseo-refined-notice");
    notice.setAttribute("data-paseo-notice", ""); // the stylesheet's key (a rule ending in data-testid restyles every element with one)
    notice.style.cssText =
      "position:fixed;left:0;right:0;top:100px;margin:0 auto;box-sizing:border-box;width:fit-content;max-width:min(420px,calc(100vw - 32px));" +
      "z-index:2147483647;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 10px 10px 14px;" +
      "border-radius:14px;background:#1c1c1c;color:#ececec;border:1px solid #424242;font:12px/16px 'Pretendard Variable',system-ui,sans-serif";
    notice.appendChild(document.createTextNode(message));
    [button, { label: say("dismiss", "Dismiss"), run: function () {} }].filter(Boolean).forEach(function (b, i) {
      var el = document.createElement("button");
      el.textContent = b.label;
      el.style.cssText = (i ? "" : "margin-left:auto;") + "flex:none;min-height:28px;border:1px solid #555;border-radius:14px;background:none;color:inherit;font:inherit;padding:4px 12px;cursor:pointer";
      el.onclick = function () {
        notice.remove();
        b.run();
      };
      notice.appendChild(el);
    });
    document.body.appendChild(notice);
    // The left panel's list ends above it (stylesheet); gone, it is 0 high.
    if (typeof ResizeObserver === "function") new ResizeObserver(function (_, watch) {
      if (!notice.isConnected) watch.disconnect();
      document.documentElement.style.setProperty("--paseo-notice-room", notice.offsetHeight && notice.offsetHeight + 8 + "px");
    }).observe(notice);
  }
  var lost = []; // pieces that turned plain while Paseo runs
  function pieceLost(name) {
    lost.push(name);
    var names = lost.slice(0, 3).join(", ") + (lost.length > 3 ? ", …" : "");
    showNotice(say("lost", "Refined UI: " + lost.length + (lost.length > 1 ? " parts" : " part") + " switched back to plain Paseo (" + names + "). Turn it off and on again if this stays after a restart.", lost.length, names));
  }

  // Pieces the ports build had to leave plain (Paseo changed them): one notice per build, i.e. per Paseo or plugin update.
  var OFF_MARK = "paseo-refined:off-notice";
  function offNotice() {
    var off = Object.keys((G.__paseoRefinedPorts && G.__paseoRefinedPorts.off) || {});
    if (!off.length || !buildId() || safeMode() || (notice && notice.isConnected) || storage("getItem", OFF_MARK) === buildId()) return;
    showNotice(say("changed", "Refined UI: Paseo changed " + off.length + (off.length > 1 ? " parts; they stay" : " part; it stays") + " plain until the plugin is updated.", off.length));
    storage("setItem", OFF_MARK, buildId());
  }
  if (doc && typeof doc.addEventListener === "function") {
    if (doc.readyState === "complete") setTimeout(offNotice, 0);
    else doc.addEventListener("DOMContentLoaded", offNotice); // after the deferred ports script
  }

  var captured = {};
  // Interface font: Paseo's default stack starts with the bundled Pretendard (hook ui-font-default), so no setting is saved and
  // stock Paseo keeps its own stack once we are gone. Up to 1.0.0 we saved uiFontFamily = "Pretendard Variable" (no fallback:
  // serif after removal on a PC without the font) and set this mark; that exact value goes back to empty, once.
  var UI_FONT = "Pretendard Variable";
  var UI_FONT_MARK = "paseo-refined:ui-font-default";
  function undoUiFontSetting() {
    if (storage("getItem", UI_FONT_MARK) !== "1") return; // never saved by us, already undone, or no storage
    captured
      .persistAppSettings(function (current) {
        return current && current.uiFontFamily === UI_FONT ? { uiFontFamily: "" } : {};
      })
      .then(function () {
        storage("removeItem", UI_FONT_MARK);
      })
      .catch(function (error) {
        log("ui-font-migrate: " + text(error));
      });
  }

  // Ports (paseo-refined-ports.js, built by apply-refined.cjs for this exact bundle): edited factories that run INSTEAD of
  // the stock ones, so each module still has a single instance and its state cannot drift. Stock code runs only when the
  // edited one throws; then every swapped component of that module switches together (shared contexts stay paired).
  var active = {}; // port name -> true
  // <html data-paseo-refined>, for CSS that depends on a port: also the ports whose module Paseo loads later. Each change of it restyles
  // the whole page (0.15 s with 60 workspaces), so it only changes when a port is lost.
  var marked = null;
  function setActive(name, on) {
    if (on) active[name] = true;
    else delete active[name];
    if (typeof document === "undefined" || !document.documentElement || !document.documentElement.setAttribute) return;
    var hosts = G.__paseoRefinedPorts.hosts, first = !marked;
    if (first) {
      marked = {};
      Object.keys(hosts).forEach(function (id) { marked[hosts[id].name] = true; });
    }
    if (first || !on !== !marked[name]) {
      if (on) marked[name] = true;
      else delete marked[name];
      document.documentElement.setAttribute("data-paseo-refined", Object.keys(marked).join(" "));
    }
  }
  /** Same function as moduleHash() in build-ports.cjs. */
  function moduleHash(s) {
    var a = 0xdeadbeef,
      b = 0x41c6ce57;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    return (a >>> 0).toString(16) + (b >>> 0).toString(16);
  }
  /** The port for a module, only if the module being defined is the stock code the port was built from. */
  function portFor(moduleId, factory) {
    var spec = G.__paseoRefinedPorts && G.__paseoRefinedPorts.hosts[moduleId];
    if (!spec || safeMode()) return null;
    if (moduleHash(Function.prototype.toString.call(factory)) === spec.hash) {
      setActive(spec.name, true);
      return { name: spec.name, guard: spec.guard, factory: spec.factory, failed: false, mounted: [] };
    }
    log(spec.name + ": stock code differs from the ports build (cached bundle or Paseo update); stock kept");
    pieceLost(spec.name);
    setActive(spec.name, false);
    return null;
  }
  function failPort(port, error) {
    log(port.name + " (stock fallback): " + text(error));
    if (port.failed) return;
    port.failed = true;
    pieceLost(port.name);
    setActive(port.name, false);
    port.mounted.slice().forEach(function (boundary) {
      boundary.setState({ failed: true });
    });
  }
  var catching = 0; // since when guards catch without a pause (the timer runs once the page is free again)
  function guarded(port, name, Refined, stockExports) {
    var Boundary = null;
    function define() {
      var React = captured.React;
      Boundary = function (props) {
        React.Component.call(this, props);
        this.state = { failed: false };
        this.plain = port.failed; // stock is on screen
      };
      Boundary.prototype = Object.create(React.Component.prototype);
      Boundary.prototype.constructor = Boundary;
      Boundary.getDerivedStateFromError = function (error) {
        if (!catching) {
          catching = Date.now();
          setTimeout(function () { catching = 0; }, 0);
        }
        return { failed: true, caught: { error: error, late: Date.now() - catching > 3000 } }; // a new object per catch
      };
      Boundary.prototype.componentDidCatch = function (error) {
        failPort(port, error);
      };
      Boundary.prototype.componentDidMount = function () {
        port.mounted.push(this);
        this.componentDidUpdate();
      };
      // Noted once on screen: React also throws finished drawings away.
      Boundary.prototype.componentDidUpdate = function () {
        this.plain = this.drewPlain;
        this.caught = this.state.caught;
      };
      Boundary.prototype.componentWillUnmount = function () {
        port.mounted.splice(port.mounted.indexOf(this), 1);
      };
      Boundary.prototype.render = function () {
        // Stock threw too: not this piece's error, so it goes on to Paseo's own error screen (and safe mode). Kept here, everything below
        // would mount and throw again without end: a frozen page, at every start. The same after 3 s of it: guards inside guards, each
        // trying twice, double the work per level.
        var caught = this.state.caught;
        if (caught && caught !== this.caught && (this.plain || caught.late)) throw caught.error;
        this.drewPlain = this.state.failed || port.failed;
        return React.createElement(this.drewPlain ? stockExports()[name] : Refined, this.props.p);
      };
      Boundary.displayName = "PaseoRefined(" + port.name + ":" + name + ")";
    }
    function Guarded(props) {
      if (!Boundary) define();
      return captured.React.createElement(Boundary, { p: props });
    }
    Guarded.displayName = "PaseoRefined." + name;
    return Guarded;
  }
  /** A guard whose name starts in lower case is a plain function without state (no component, no hook): on a throw the same call goes to stock.
   *  An async one (confirmDialog) that rejects goes to stock the same way. */
  function guardedCall(port, name, refined, stockExports) {
    return function () {
      var self = this,
        args = arguments;
      if (!port.failed)
        try {
          var out = refined.apply(self, args);
          if (!out || typeof out.then !== "function") return out;
          return out.then(null, function (error) {
            failPort(port, error);
            return stockExports()[name].apply(self, args);
          });
        } catch (error) {
          failPort(port, error);
        }
      return stockExports()[name].apply(self, args);
    };
  }
  /** Runs the edited factory in place of the stock one; a throw while loading runs the stock factory instead. */
  function runPort(port, stockFactory, self, args) {
    var m = args[4];
    try {
      port.factory.apply(self, args);
    } catch (error) {
      failPort(port, error);
      m.exports = {};
      return stockFactory.call(self, args[0], args[1], args[2], args[3], m, m.exports, args[6]);
    }
    var stock = null;
    function stockExports() {
      if (stock) return stock;
      var sm = { exports: {} };
      stockFactory.call(self, args[0], args[1], args[2], args[3], sm, sm.exports, args[6]);
      return (stock = sm.exports);
    }
    var overrides = {};
    port.guard.forEach(function (name) {
      var refined = m.exports[name];
      overrides[name] = value(/^[a-z]/.test(name) ? guardedCall(port, name, refined, stockExports) : guarded(port, name, refined, stockExports));
    });
    if (port.guard.length) m.exports = cloneWith(m.exports, overrides);
  }

  // Last resort: if Paseo's own crash screen appears, restart once with the plain UI; the notice's button or the next apply
  // (new build id) ends it.
  var SAFE_MARK = "paseo-refined:safe-mode";
  function buildId() {
    return G.__paseoRefinedPorts && G.__paseoRefinedPorts.id;
  }
  function safeMode() {
    return !!buildId() && storage("getItem", SAFE_MARK) === buildId();
  }
  // The build this page loaded, null before the ports file runs.
  Object.defineProperty(report, "build", { enumerable: true, get: function () { return buildId() || null; } });

  function value(v) {
    return { value: v };
  }
  function getter(fn) {
    return { get: fn };
  }

  /** Colors of a plugin's theme that no theme can bring: states, changed lines, gauges. One that is hard to read on that theme's page keeps its hue (orange waits,
      red failed, blue works, green done) and gets the nearest lightness that reads (OKLCH). `ink*`, `gauge*` and `accentInk` are ours: elsewhere fixed colors and the accent. */
  function linear(hex) {
    var h = hex.length < 6 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
    return [1, 3, 5].map(function (i) {
      var v = parseInt(h.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
  }
  function luminance(c) {
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  /** The weakest contrast of a color on these grounds ({l: luminance, k: weight}). */
  function contrast(l, grounds) {
    return Math.min.apply(null, grounds.map(function (g) {
      return ((Math.max(l, g.l) + 0.05) / (Math.min(l, g.l) + 0.05)) * g.k;
    }));
  }
  function readable(hex, grounds, goal) {
    var c = linear(hex);
    var best = { ratio: contrast(luminance(c), grounds), color: c };
    if (best.ratio >= goal) return hex;
    var need = goal + 0.02; // the rounding to whole color steps
    var l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]);
    var m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]);
    var s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
    var L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    var A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    var B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    /** The color at lightness t, with as much of its chroma as the screen can show there; a darker one gets a little more, or orange turns brown. */
    function at(t) {
      for (var k = t < L ? 1.25 : 1; ; k *= 0.9) {
        if (k < 0.05) k = 0;
        var x = Math.pow(t + k * (0.3963377774 * A + 0.2158037573 * B), 3);
        var y = Math.pow(t - k * (0.1055613458 * A + 0.0638541728 * B), 3);
        var z = Math.pow(t - k * (0.0894841775 * A + 1.291485548 * B), 3);
        var out = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
        if (!k || Math.min.apply(null, out) >= -0.0005 && Math.max.apply(null, out) <= 1.0005) return out;
      }
    }
    for (var i = 1; i <= 100 && best.ratio < need; i++)
      [L - i / 100, L + i / 100].forEach(function (t) {
        if (t < 0 || t > 1) return;
        var color = at(t), ratio = contrast(luminance(color), grounds);
        if (ratio > best.ratio && best.ratio < need) best = { ratio: ratio, color: color };
      });
    return "#" + best.color.map(function (v) {
      v = Math.min(1, Math.max(0, v));
      v = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
      return Math.round(v * 255).toString(16).padStart(2, "0");
    }).join("");
  }
  var HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
  /** (color, goal) => the color that reads on this theme's pages and cards; on a hovered or selected row two thirds of the goal do.
      Where a row or card is so far from the page that nothing reads on all of them, the pages count. */
  function inkFor(c) {
    function grounds(names, k) {
      return names.filter(function (n) { return HEX.test(c[n]); }).map(function (n) { return { l: luminance(linear(c[n])), k: k }; });
    }
    var pages = grounds(["surface0", "surfaceSidebar"], 1);
    var all = pages.concat(grounds(["surface1", "surface2"], 1), grounds(["surfaceSidebarHover", "surfaceSidebarSelected"], 1.5));
    return function (color, goal) {
      if (!HEX.test(color)) return color;
      var ink = readable(color, all, goal);
      return contrast(luminance(linear(ink)), all) < goal * 0.7 ? readable(color, pages, goal) : ink;
    };
  }
  // Words 4.5 (a gauge's stand on its own faint color: a little more), marks 3.3 (a badge's number stands on one), the quietest texts and many icons 3 (Paseo aims at 2.55).
  var INKS = [
    [4.5, ["statusSuccess", "statusDanger", "statusWarning", "statusMerged", "diffAddition", "diffDeletion", "diffAddedText", "diffRemovedText", "destructive", "accentBright", "accentInk", "promptAccent"]],
    [5.4, ["gaugeFive", "gaugeWeekly", "gaugeOther"]],
    [3.3, ["statusDotSuccess", "statusDotDanger", "statusDotWarning", "statusDotRunning", "diffAdded", "diffRemoved", "diffModified", "success", "inkNeedsInput", "inkFailed"]],
    [3, ["foregroundExtraMuted"]],
  ];
  function readableInks(theme) {
    var c = Object.assign({}, theme.colors, { inkNeedsInput: "#e0996d", inkFailed: theme.colorScheme === "dark" ? "#e08a8a" : "#d87a7a", gaugeFive: "#95c2e0", gaugeWeekly: "#92979f", gaugeOther: "#6b7078" });
    c.accentInk = c.accent;
    var ink = inkFor(c);
    INKS.forEach(function (group) {
      group[1].forEach(function (n) { if (c[n]) c[n] = ink(c[n], group[0]); });
    });
    // Words on a filled button: Paseo writes them in the page's color, which a bright point color (yellow on white) swallows.
    function words(fill, now, goal) {
      if (!HEX.test(c[fill]) || !HEX.test(now)) return now;
      var on = [{ l: luminance(linear(c[fill])), k: 1 }];
      function ratio(color) { return HEX.test(color) ? contrast(luminance(linear(color)), on) : 0; }
      return ratio(now) >= goal ? now : [now, c.foreground, "#ffffff", "#18181b"].sort(function (a, b) { return ratio(b) - ratio(a); })[0];
    }
    c.accentForeground = words("accent", c.accentForeground, 3);
    c.destructiveForeground = words("destructive", c.destructiveForeground, 3);
    c.gaugeWords = words("gaugeFive", "#ffffff", 4.5);
    return Object.assign({}, theme, { colors: c });
  }
  /** The chosen code colors, on such a theme: comments stay quieter than the rest. */
  function readableCode(theme) {
    var c = theme.colors, ink = inkFor(c), syntax = {};
    Object.keys(c.syntax || {}).forEach(function (n) { syntax[n] = ink(c.syntax[n], n === "comment" ? 3 : 4.5); });
    return Object.assign({}, theme, { colors: Object.assign({}, c, { syntax: syntax }) });
  }

  /**
   * Hooks: `exports` = names that must all be own exports of one module (unique on stock 0.21.3 to 0.21.6).
   * `apply(orig)` returns override descriptors ({value}|{get}) keyed by export name, or nothing (capture/mutate only).
   */
  var HOOKS = [
    {
      id: "capture-react",
      exports: ["cloneElement", "isValidElement", "createElement", "useState"],
      apply: function (orig) {
        captured.React = orig;
      },
    },
    {
      id: "safe-mode",
      exports: ["RootErrorBoundary", "RootErrorFallback"],
      apply: function (orig) {
        if (safeMode()) {
          log("safe mode: Paseo crashed with the refined UI on; plain UI until it is turned back on");
          showNotice(say("crashed", "The refined UI is off because Paseo crashed while it was on."), {
            label: say("again", "Turn back on"),
            run: function () {
              storage("removeItem", SAFE_MARK);
              G.location.reload();
            },
          });
          var css = document.querySelector('link[href^="/paseo-refined."]');
          if (css) css.remove();
          return;
        }
        var proto = orig.RootErrorBoundary.prototype;
        var caught = proto.componentDidCatch;
        proto.componentDidCatch = function () {
          caught.apply(this, arguments);
          if (!buildId()) return;
          storage("setItem", SAFE_MARK, buildId());
          if (safeMode()) G.location.reload(); // without storage the mark is lost: reloading would loop
        };
      },
    },
    {
      // The stack Paseo uses while the interface font setting is empty. The base-colors piece already starts it with Pretendard.
      id: "ui-font-default",
      exports: ["DEFAULT_UI_FONT_STACK", "DEFAULT_MONO_FONT_STACK"],
      apply: function (orig) {
        var stack = orig.DEFAULT_UI_FONT_STACK;
        if (safeMode() || typeof stack !== "string" || stack.indexOf(UI_FONT) >= 0) return;
        return { DEFAULT_UI_FONT_STACK: value('"' + UI_FONT + '", ' + stack) };
      },
    },
    {
      // Deferred so the query client and storage modules finish loading first.
      id: "ui-font-migrate",
      exports: ["persistAppSettings", "useAppSettings"],
      apply: function (orig) {
        // Kept in safe mode on purpose: it only takes back a font setting that versions before 1.0.0 saved.
        captured.persistAppSettings = orig.persistAppSettings;
        setTimeout(undoUiFontSetting, 0);
      },
    },
    {
      // Expose surface3 + sidebar tokens to every plugin (light contrast).
      id: "plugin-theme",
      exports: ["toPluginTheme"],
      apply: function (orig) {
        if (safeMode()) return; // plain Paseo: plugins get its own theme
        var to = orig.toPluginTheme;
        return {
          toPluginTheme: value(function (theme) {
            var out = to(theme);
            var c = (theme && theme.colors) || {};
            var extra = {};
            ["surface3", "surfaceSidebar", "surfaceSidebarHover", "surfaceSidebarSelected"].forEach(function (k) {
              if (typeof c[k] === "string") extra[k] = c[k];
            });
            return Object.assign({}, out, { colors: Object.assign({}, out.colors, extra) });
          }),
        };
      },
    },
    {
      // A theme of another plugin, as Paseo builds it: readableInks. Paseo's own themes do not pass here.
      id: "plugin-theme-inks",
      exports: ["buildPluginTheme"],
      apply: function (orig) {
        if (safeMode()) return;
        var build = orig.buildPluginTheme;
        return {
          buildPluginTheme: value(function () {
            var theme = build.apply(this, arguments);
            try {
              return readableInks(theme);
            } catch (error) {
              log("plugin-theme-inks: " + text(error));
              return theme;
            }
          }),
        };
      },
    },
    {
      id: "capture-unistyles",
      exports: ["UnistylesRuntime", "ScopedTheme"],
      apply: function (orig) {
        captured.unistyles = orig;
      },
    },
    {
      // Paseo puts the code colors into the theme after each change of a theme or of the appearance settings, the same for every light (or dark) theme.
      id: "plugin-theme-code",
      exports: ["applyAppearance"],
      apply: function (orig) {
        if (safeMode()) return;
        var run = orig.applyAppearance;
        return {
          applyAppearance: value(function () {
            var out = run.apply(this, arguments);
            try {
              var runtime = captured.unistyles.UnistylesRuntime;
              if (/^plugin(Light|Dark)$/.test(runtime.themeName)) runtime.updateTheme(runtime.themeName, readableCode);
            } catch (error) {
              log("plugin-theme-code: " + text(error));
            }
            return out;
          }),
        };
      },
    },
    {
      // Paseo's server calls a Claude version it does not know by the older one: 0.22.2 knows no Opus or Sonnet 5.6 and says "claude-opus-5".
      // The model that really runs is beside it. A chat that is set to the short name keeps it.
      id: "claude-model",
      exports: ["normalizeAgentSnapshot"],
      apply: function (orig) {
        if (safeMode()) return;
        var read = orig.normalizeAgentSnapshot;
        return {
          normalizeAgentSnapshot: value(function () {
            var agent = read.apply(this, arguments);
            var info = agent && agent.runtimeInfo;
            var real = /(claude-[a-z]+-\d+)-\d{1,2}(?!\d)/.exec((info && info.extra && info.extra.runtimeModel) || "");
            if (!real || info.model === agent.model || String(info.model).replace("[1m]", "") !== real[1]) return agent;
            var model = String(agent.model).indexOf(real[0]) === 0 ? agent.model : real[0];
            return Object.assign({}, agent, { runtimeInfo: Object.assign({}, info, { model: model }) });
          }),
        };
      },
    },
    {
      // Windows and Linux: Paseo draws the window buttons itself and drops them in full screen (F11), where nothing else leaves it. They stay, with
      // their corner kept free; the middle one shows "restore" and leaves full screen. A Mac shows its own at the top edge.
      id: "full-screen-buttons",
      exports: ["createElectronWindowChromeHost", "desktopWindowChromeHost"],
      apply: function (orig) {
        if (safeMode()) return;
        var host = orig.desktopWindowChromeHost, from, shown;
        function full() {
          var now = host.getSnapshot();
          return now.isFullscreen && /^custom-/.test(now.mode) ? now : null;
        }
        return {
          desktopWindowChromeHost: value(Object.assign({}, host, {
            getSnapshot: function () {
              var now = full();
              if (!now) return host.getSnapshot();
              if (now !== from) shown = Object.assign({}, (from = now), { isFullscreen: false, isMaximized: true }); // the same object until something changes: React compares it
              return shown;
            },
            toggleMaximize: function () {
              return full() ? host.setFullscreen(false) : host.toggleMaximize();
            },
          })),
        };
      },
    },
  ];

  var done = {}; // hook id -> exports object it installed (clone or original)
  var seen = {}; // hook id -> original exports object it matched
  function hasAll(ex, names) {
    for (var i = 0; i < names.length; i++) if (!Object.prototype.hasOwnProperty.call(ex, names[i])) return false;
    return true;
  }
  // Overrides replace descriptors before defineProperties: Metro getters are non-configurable, so they cannot be redefined after.
  // Everything else reads through to the original object, so an export the module reassigns later never goes stale.
  function cloneWith(ex, overrides) {
    var descriptors = Object.getOwnPropertyDescriptors(ex);
    Object.keys(descriptors).forEach(function (k) {
      if ("value" in descriptors[k])
        descriptors[k] = {
          enumerable: descriptors[k].enumerable,
          configurable: true,
          get: function () {
            return ex[k];
          },
        };
    });
    Object.keys(overrides).forEach(function (k) {
      var d = overrides[k];
      descriptors[k] = d.get
        ? { enumerable: true, configurable: true, get: d.get }
        : { enumerable: true, configurable: true, writable: true, value: d.value };
    });
    return Object.create(Object.getPrototypeOf(ex), descriptors);
  }
  function patch(moduleObject, id) {
    var ex = moduleObject && moduleObject.exports;
    if (!ex || (typeof ex !== "object" && typeof ex !== "function")) return;
    for (var h = 0; h < HOOKS.length; h++) {
      var hook = HOOKS[h];
      if (!hasAll(ex, hook.exports)) continue;
      if (done[hook.id]) {
        // A CJS wrapper re-exporting the matched object (e.g. react) is the same module, not a duplicate.
        if (done[hook.id] !== ex && seen[hook.id] !== ex) report.duplicates.push(hook.id + "@" + id);
        continue;
      }
      done[hook.id] = ex;
      try {
        var overrides = hook.apply(ex);
        seen[hook.id] = ex;
        if (overrides && Object.keys(overrides).length) moduleObject.exports = ex = cloneWith(ex, overrides);
        done[hook.id] = ex;
        report.applied.push(hook.id);
      } catch (error) {
        log(hook.id + ": " + text(error));
      }
    }
  }

  function refinedDefine(factory, moduleId) {
    var args = Array.prototype.slice.call(arguments);
    if (typeof factory === "function") {
      var port = portFor(moduleId, factory);
      args[0] = function (g, r, i, a, m) {
        var result = port ? runPort(port, factory, this, arguments) : factory.apply(this, arguments);
        try {
          patch(m, moduleId);
        } catch (error) {
          log("patch@" + moduleId + ": " + text(error));
        }
        return result;
      };
    }
    return define.apply(this, args);
  }
  G.__d = refinedDefine;
  G.__paseoRefinedHooks = HOOKS.map(function (h) {
    return { id: h.id, exports: h.exports.slice() };
  });
  report.ports = function () {
    return { on: Object.keys(active), off: (G.__paseoRefinedPorts && G.__paseoRefinedPorts.off) || {} };
  };
  report.pending = function () {
    return HOOKS.filter(function (h) {
      return !done[h.id];
    }).map(function (h) {
      return h.id;
    });
  };
})();
