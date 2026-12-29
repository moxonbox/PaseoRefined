function(g,r,i,a,m,e,d){/* paseo-pointer-resize-v1 */
'use strict';

// Each read captures a transaction so React previews cannot move its starting point.
function createPointerResize(read, environment = window) {
  let active = null;
  function cleanup() {
    const state = active;
    active = null;
    if (!state) return;
    for (const [name, handler] of listeners) environment.removeEventListener(name, handler, true);
    if (environment.document?.body) environment.document.body.style.cursor = state.cursor;
    try {
      if (state.target.hasPointerCapture?.(state.id)) state.target.releasePointerCapture(state.id);
    } finally { state.transaction.active?.(false); }
  }
  function cancel() {
    const state = active;
    if (!state) return;
    try { state.transaction.rollback(state.startSize); } finally { cleanup(); }
  }
  function update(event) {
    const state = active;
    if (!state || event.pointerId !== state.id || !Number.isFinite(event.clientX)) return;
    const delta = (event.clientX - state.startX) / state.scale;
    state.size = state.transaction.clamp(state.startSize + state.transaction.direction * delta);
    if (event.clientX !== state.startX) state.moved = true;
    state.transaction.preview(state.size);
    event.preventDefault();
  }
  function move(event) {
    if (!active || event.pointerId !== active.id) return;
    try { update(event); } catch (error) { cancel(); throw error; }
  }
  function end(event) {
    if (!active || event.pointerId !== active.id) return;
    try {
      update(event);
      if (active.moved) active.transaction.commit(active.size);
      else active.transaction.rollback(active.startSize);
    } catch (error) { cancel(); throw error; }
    finally { cleanup(); }
  }
  function pointerCancel(event) { if (active && event.pointerId === active.id) cancel(); }
  function lostCapture(event) {
    if (active && event.pointerId === active.id && event.target === active.target) cancel();
  }
  function keyDown(event) { if (event.key === 'Escape' && active) { event.preventDefault(); cancel(); } }
  function blur(event) { if (event.target === environment) cancel(); }
  const listeners = [['pointermove', move], ['pointerup', end], ['pointercancel', pointerCancel],
    ['lostpointercapture', lostCapture], ['blur', blur], ['keydown', keyDown]];
  function onPointerDown(event) {
    const native = event.nativeEvent ?? event;
    // Ctrl + click on a Mac is its right-click: the fold toggle's, not a resize.
    if (active || native.button !== 0 || native.isPrimary === false || (native.ctrlKey && /Mac/.test(environment.navigator?.platform ?? ""))) return;
    const transaction = read();
    if (!transaction || (native.pointerType === 'touch' && !transaction.allowTouch)) return;
    const target = event.currentTarget;
    const size = transaction.getSize();
    if (!target || !Number.isFinite(size) || !Number.isFinite(native.clientX)) return;
    const ratio = target.offsetWidth > 0 ? target.getBoundingClientRect().width / target.offsetWidth : 1;
    active = { target, transaction, id: native.pointerId, startX: native.clientX,
      scale: Number.isFinite(ratio) && ratio > 0 ? ratio : 1, startSize: size, size, moved: false,
      cursor: environment.document?.body?.style.cursor ?? '' };
    try {
      target.setPointerCapture(native.pointerId);
      for (const [name, handler] of listeners) environment.addEventListener(name, handler, true);
      if (environment.document?.body) environment.document.body.style.cursor = 'col-resize';
      transaction.active?.(true);
      event.preventDefault();
      event.stopPropagation();
    } catch (error) { cancel(); throw error; }
  }
  function onDoubleClick(event) {
    if (event.button !== undefined && event.button !== 0) return;
    cancel();
    const transaction = read();
    if (!transaction) return;
    event.preventDefault(); event.stopPropagation();
    const previousSize = transaction.getSize();
    try {
      const size = transaction.clamp(transaction.defaultSize);
      transaction.preview(size);
      transaction.commit(size);
    } catch (error) { transaction.rollback(previousSize); throw error; }
  }
  function accessibilityProps() {
    const transaction = read();
    return transaction ? { tabIndex: 0, focusable: true,
      "aria-valuemin": transaction.clamp(0), "aria-valuemax": transaction.clamp(Number.MAX_SAFE_INTEGER),
      "aria-valuenow": transaction.getSize() } : {};
  }
  function onKeyDown(event) {
    const key = event.nativeEvent?.key ?? event.key;
    if (!["ArrowLeft","ArrowRight","Home","End","Escape"].includes(key)) return;
    if (key === "Escape") { cancel(); return; }
    cancel();
    const transaction = read();
    if (!transaction) return;
    event.preventDefault(); event.stopPropagation();
    const current = transaction.getSize();
    const requested = key === "Home" ? 0 : key === "End" ? Number.MAX_SAFE_INTEGER
      : current + (key === "ArrowRight" ? 10 : -10) * transaction.direction;
    try { const size = transaction.clamp(requested); transaction.preview(size); transaction.commit(size); }
    catch (error) { transaction.rollback(current); throw error; }
  }
  return { onPointerDown, onDoubleClick, onKeyDown, accessibilityProps, cancel };
}
function measureWindowCenter(node, viewportHeight) {
  const rect = node.getBoundingClientRect();
  const scale = node.offsetHeight > 0 && rect.height > 0 ? rect.height / node.offsetHeight : 1;
  return (viewportHeight / 2 - rect.top) / scale;
}
function useWindowCenteredGrip(ref) {
  const React = r(d[0]);
  const [top, setTop] = React.useState("50%");
  const measure = React.useCallback(() => {
    const node = ref.current;
    if (node?.getBoundingClientRect && typeof window !== "undefined" && window.innerHeight > 0) {
      const next = measureWindowCenter(node, window.innerHeight);
      setTop(prev => typeof prev === "number" && Math.abs(prev - next) < 0.5 ? prev : next);
    }
  }, [ref]);
  React.useLayoutEffect(() => { measure(); }, [measure]);
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node || typeof window === "undefined") return;
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(node);
    window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, [ref, measure]);
  return top;
}

// Grip position along the separator (axis "y" for vertical lines, "x" for stacked ones) that clears pane tab rows and crossing separators.
function freeGrip(node, prefer, axis) {
  const rect = node.getBoundingClientRect(), y = axis === "y";
  const scale = y ? (node.offsetHeight > 0 && rect.height > 0 ? rect.height / node.offsetHeight : 1) : (node.offsetWidth > 0 && rect.width > 0 ? rect.width / node.offsetWidth : 1);
  const start = y ? rect.top : rect.left, end = y ? rect.bottom : rect.right, mid = y ? rect.left + rect.width / 2 : rect.top + rect.height / 2, half = 24;
  const query = y ? '[data-testid="workspace-tabs-row"],[role="separator"][aria-orientation="horizontal"]' : '[role="separator"][aria-orientation="vertical"]';
  const blocks = [...document.querySelectorAll(query)].map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0 && (y ? b.left < mid + 14 && b.right > mid - 14 : b.top < mid + 14 && b.bottom > mid - 14))
    .map(b => y ? [b.top, b.bottom] : [b.left, b.right]).filter(([a, b]) => b > start && a < end).sort((p, q) => p[0] - q[0]);
  const free = []; let at = start;
  for (const [a, b] of blocks) { if (a > at) free.push([at, a]); at = Math.max(at, b); }
  if (end > at) free.push([at, end]);
  // shortcut: every vertical grip shares the center below the 49.333px header row; measure it if that row changes height.
  const want = y ? (49.333 + window.innerHeight) / 2 : (start + end) / 2;
  const fits = free.filter(([a, b]) => b - a >= 2 * half);
  let center = want;
  if (!fits.some(([a, b]) => want >= a + half && want <= b - half)) {
    const best = (fits.length ? fits : free).reduce((m, seg) => seg[1] - seg[0] > m[1] - m[0] ? seg : m, [want, want]);
    center = (best[0] + best[1]) / 2;
  }
  return (center - start) / scale;
}
const grips = new Set();
// A tab row came or went (990004's ClosePaneButton is in each): a new one is not among those a grip watches yet.
const tabRowsChanged = () => { for (const measure of grips) measure(); };
function useFreeGrip(ref, prefer = "window", axis = "y") {
  const React = r(d[0]);
  const [pos, setPos] = React.useState("50%");
  const measure = React.useCallback(() => {
    const node = ref.current;
    if (!node?.getBoundingClientRect || typeof document === "undefined") return;
    const next = freeGrip(node, prefer, axis);
    setPos(prev => typeof prev === "number" && Math.abs(prev - next) < 0.5 ? prev : next);
  }, [ref, prefer, axis]);
  React.useLayoutEffect(() => { measure(); }, [measure]);
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node || typeof window === "undefined") return;
    let frame = 0;
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => later()) : null;
    // Panes move without this node resizing (stacked drags, splits); observe pane tab rows, re-scanning on each change so new splits are tracked.
    const watch = () => { if (observer) for (const row of document.querySelectorAll('[data-testid="workspace-tabs-row"]')) if (row.parentElement) observer.observe(row.parentElement); };
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { watch(); measure(); }); };
    observer?.observe(node);
    watch();
    grips.add(later);
    window.addEventListener("resize", later); window.addEventListener("pointerup", later);
    return () => { cancelAnimationFrame(frame); grips.delete(later); observer?.disconnect(); window.removeEventListener("resize", later); window.removeEventListener("pointerup", later); };
  }, [ref, measure]);
  return pos;
}

m.exports = { createPointerResize, measureWindowCenter, useWindowCenteredGrip, useFreeGrip, tabRowsChanged, freeGrip };

}
