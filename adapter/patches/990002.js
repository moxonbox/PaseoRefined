function(g,r,i,a,m,e,d){
function applyDesktopLayout(styles, theme, scope) {
  if (!globalThis.__paseoRefined.desktopLook && scope !== 5151) return styles; // desktop app, or a browser with a mouse (adapter); the project headings also on a touch tablet: their + and ⋮ stand above those of the workspaces
  const result = { ...styles };
  function patch(name, values) {
    const original = result[name];
    if (!original || typeof original !== "object") return;
    const updated = { ...original };
    for (const [key, value] of Object.entries(values)) {
      const previous = original[key];
      const responsive = previous && typeof previous === "object" && ("xs" in previous || "md" in previous)
        ? previous : previous === undefined ? {} : { xs: previous };
      updated[key] = { ...responsive, md: value };
    }
    updated.uni__dependencies = [...new Set([...(original.uni__dependencies ?? []), 0])];
    result[name] = updated;
  }
  // Move physical horizontal padding/margin (all breakpoints) onto logical keys; logical values win per breakpoint.
  function toLogical(name) {
    const original = result[name];
    if (!original || typeof original !== "object") return;
    const updated = { ...original };
    const wrap = v => v && typeof v === "object" && ("xs" in v || "md" in v) ? v : v === undefined ? {} : { xs: v };
    for (const [physical, logical] of [["paddingLeft", "paddingStart"], ["paddingRight", "paddingEnd"], ["marginLeft", "marginStart"], ["marginRight", "marginEnd"]]) {
      if (!(physical in updated)) continue;
      const merged = { ...wrap(updated[physical]), ...wrap(updated[logical]) };
      delete updated[physical];
      updated[logical] = merged;
    }
    result[name] = updated;
  }
  switch (scope) {
    case 4974:
      patch("sidebarHeaderGroup", { gap: 2, paddingBottom: 16 });
      patch("footerRows", { paddingHorizontal: 8, paddingVertical: 10, gap: 4 });
      break;
    case 4173:
      patch("row", { minHeight: 30, borderRadius: 10 });
      patch("button", { minHeight: 30, paddingVertical: 4, paddingHorizontal: 8 });
      patch("label", { fontSize: theme.fontSize.base, color: theme.colors.foreground });
      // 0.22.4: lower rows for the plugins' entries
      patch("rowCompact", { minHeight: 30 });
      patch("buttonCompact", { minHeight: 30, paddingVertical: 4 });
      break;
    case 5080:
    case 5121:
      patch("projectRow", { minHeight: 30, paddingVertical: 0, paddingHorizontal: 8, gap: 8, borderRadius: 10, marginBottom: 0 });
      patch("workspaceRowHovered", { backgroundColor: "transparent" });
      patch("statusGroupLeadingVisualSlot", { width: "auto", minWidth: 24, height: 24 });
      patch("projectIconActionButton", { width: 28, height: 28, borderRadius: 14 });
      patch("projectTrailingActions", { width: "auto", minWidth: 0, flexShrink: 0, justifyContent: "flex-end", gap: 2, marginRight: 0 });
      patch("projectTrailingControlSlot", { width: 28, height: 28 });
      patch("workspaceRowRight", { gap: 2 });
      patch("kebabButton", { width: 28, height: 28, borderRadius: 14, padding: 3, marginLeft: 0 });
      patch("workspaceRow", { minHeight: 30, paddingVertical: 0, paddingStart: 20, paddingEnd: 8,
        borderRadius: 10, gap: 0, marginBottom: 0, justifyContent: "center" });
      toLogical("workspaceRow");
      patch("projectShortcutBadgeOverlay", { start: 8, top: 0, bottom: 0, width: 24, alignItems: "center", justifyContent: "center", zIndex: 2 });
      break;
    case 5068:
      patch("header", { minHeight: 24, marginTop: 8, marginBottom: 4 });
      for (const name of ["title", "titleLit"]) patch(name, { fontWeight: "500", lineHeight: 4 * theme.fontSize.sm / 3 }); // titleLit: under the pointer
      break;
    case 5151: // sidebarGroupStyles: project and status group headings
      patch("name", { fontSize: theme.fontSize.sm, lineHeight: 1.5 * theme.fontSize.sm });
      patch("headerHovered", { backgroundColor: "transparent" });
      patch("header", { paddingRight: 8 });
      patch("block", { paddingBottom: 16 });
      patch("slot", { width: 28, height: 28, marginRight: 0 }); // 0.22: around the + of a project or of the group without one
      break;
    case 5125:
      patch("leadingVisualWrapper", { width: 24, minWidth: 24, height: 24 });
      patch("workspaceBranchText", { flex: "0 1 auto", lineHeight: 1.5 * theme.fontSize.sm, fontSize: theme.fontSize.sm, color: theme.colors.foreground, opacity: 1 });
      patch("workspaceRowContent", { minHeight: 30, justifyContent: "center" });
      patch("workspaceRowMain", { alignItems: "center", minHeight: 30 });
      patch("leadingVisualWrapper", { alignItems: "center", justifyContent: "center" });
      patch("workspaceContentColumn", { justifyContent: "center", flexDirection: "row", alignItems: "center", gap: 6 });
      patch("archivingSpinnerSlot", { width: 28, height: 28 });
      patch("workspaceTitleEditorSlot", { justifyContent: "center" });
      patch("workspaceTitleRow", { flex: 1, justifyContent: "flex-start", alignItems: "center", minWidth: 0, gap: 4, overflow: "hidden" });
      patch("rowRight", { alignItems: "center", alignSelf: "center", minHeight: 24, flexShrink: 0, gap: 4 });
      patch("trailingActionOverlay", { top: 0, bottom: 0, height: "auto", left: 0, right: 0, alignItems: "center", justifyContent: "flex-end", gap: 32 });
      patch("trailingActionSlot", { width: 58, minWidth: 58, minHeight: 28, justifyContent: "center" }); // two buttons; "reserved": the time or diff before them too, where the archive button comes with the pointer
      patch("trailingActionSlotReserved", { width: "auto", minWidth: 88, minHeight: 28, justifyContent: "center" });
      patch("shortcutBadgeOverlay", { start: 0, top: 0, bottom: 0, width: 24, alignItems: "center", justifyContent: "center", zIndex: 2 });
      break;
    case 5730:
      patch("target", { paddingLeft: 0 });
      break;
    case 5447:
      patch("headerTitleTextGroup", { flexDirection: "column", alignItems: "flex-start", gap: 0 });
      patch("titleTextGroupWide", { flexDirection: "column", alignItems: "flex-start", gap: 0 });
      patch("headerRight", { gap: 6 });
      patch("containerWorkspaceBackground", { backgroundColor: theme.colors.surface0 });
      break;
    case 9936:
      patch("container", { backgroundColor: theme.colors.surface0 });
      break;
    case 5450:
      patch("paneSplitActions", { marginRight: 8, paddingHorizontal: 2, flexShrink: 0, alignSelf: "center" });
      patch("tab", { borderRadius: 8, ...(styles.tab && "paddingLeft" in styles.tab ? { paddingLeft: 10, paddingRight: 10 } : { paddingHorizontal: 10 }) }); // 0.23.0 names the sides
      patch("tabsContent", { paddingHorizontal: 8 });
      patch("tabLabel", { fontSize: theme.fontSize.sm });
      patch("tabLabelActive", { fontWeight: "500" });
      break;
    case 5593:
      patch("project", { fontSize: theme.fontSize.sm });
      break;
    case 5177:
      patch("inputAreaContainer", { paddingHorizontal: 12, paddingBottom: 8 });
      patch("inputAreaContent", { gap: 8 });
      break;
    case 5266:
      patch("inputWrapper", { gap: 8, backgroundColor: theme.colors.surface0,
        minHeight: 99, borderRadius: 20, borderColor: theme.colors.border, paddingTop: 13, paddingBottom: 8, paddingHorizontal: 8 });
      patch("buttonRow", { minHeight: 28, flexWrap: "nowrap", gap: 8, marginTop: "auto" });
      patch("leftButtonGroup", { gap: 4, flexWrap: "nowrap", flexBasis: 120, minWidth: 0, maxWidth: "100%" });
      patch("rightButtonGroup", { gap: 8, marginStart: "auto" });
      toLogical("rightButtonGroup");
      patch("attachButton", { width: 28, height: 28 });
      patch("voiceButton", { width: 28, height: 28 });
      patch("attachButtonAnchor", { width: 28, height: 28 });
      patch("voiceButtonRecordingDisc", { width: 28, height: 28 });
      patch("sendButton", { minWidth: 28, height: 28 });
      patch("sendButtonDisc", { width: 28, height: 28, backgroundColor: theme.colors.foreground });
      patch("sendButtonDiscLabeled", { height: 28, backgroundColor: theme.colors.foreground });
      patch("sendButtonLabel", { color: theme.colors.surface0 });
      patch("inputWrapperFocused", { borderColor: theme.colors.border });
      patch("textInput", { minHeight: 40, lineHeight: 10 * theme.fontSize.content / 7 });
      break;
    case 5636:
      patch("contentWrapper", { paddingHorizontal: 16 });
      patch("streamItemWrapper", { paddingHorizontal: 16 });
      patch("forwardListContentContainer", { paddingTop: 24, paddingBottom: 20 });
      break;
    case 5641:
      if (styles.bubble) {
        patch("content", { maxWidth: "80%" });
        patch("bubble", { backgroundColor: "var(--paseo-feedback-selected," + theme.colors.surface2 + ")", borderRadius: 20,
          borderTopRightRadius: 20, paddingVertical: 12, paddingHorizontal: 16 });
        // its color and corners in a narrow window too (Paseo: darker, one square corner)
        Object.assign(result.bubble, { backgroundColor: result.bubble.backgroundColor.md, borderRadius: 20, borderTopRightRadius: 20 });
        patch("containerFirstInGroup", { marginTop: 24 });
        patch("containerLastInGroup", { marginBottom: 20 });
        // the row under a message on hover: the menus' 12px time; the copy button fills the 24px row (Paseo: 22px), its icon in place, so its hover is a 24px circle
        patch("timestampText", { fontSize: theme.fontSize.sm });
        patch("copyButton", { padding: 5, paddingTop: 5, marginLeft: -1, marginRight: -5, borderRadius: 12 });
      }
      break;
    case 5575:
      patch("dock", { backgroundColor: theme.colors.surface0 });
      patch("content", { backgroundColor: theme.colors.surface0 });
      break;
    case 5807:
      patch("toolbar", { minHeight: 40, paddingHorizontal: 12, gap: 8 });
      break;
    case 5877:
      patch("paneHeader", { minHeight: 36, paddingHorizontal: 4 });
      patch("entriesContent", { paddingTop: 6 });
      break;
    case 5953:
      patch("composerTitleContainer", { marginBottom: 24, paddingStart: 24 });
      toLogical("composerTitleContainer");
      break;
  }
  return result;
}
e.applyDesktopLayout = applyDesktopLayout;

}
