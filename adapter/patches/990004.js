function(g,r,i,a,m,e,d){
const React = r(d[0]);
const store = r(d[1]).useWorkspaceLayoutStore;
const jsx = r(d[2]);
const { PressHighlight } = r(d[3]);
const { Text } = r(d[4]);

// Texts Paseo has no key for, by their English and in LANGS' order: the layout store's errors (795) that a click can lead to, and a handle's label.
const LANGS = ["ko", "ja", "zh", "es", "fr", "pt", "ru", "ar"];
const TEXTS = {
  "Workspace pane width": ["워크스페이스 창 너비", "ワークスペースのペインの幅", "工作区窗格宽度", "Ancho del panel del espacio de trabajo", "Largeur du panneau de l’espace de travail", "Largura do painel do workspace", "Ширина панели рабочего пространства", "عرض جزء مساحة العمل"],
  "Tabs or splits changed after Review opened. Preserve the current layout.": ["검토를 연 뒤 탭이나 분할이 바뀌어 현재 레이아웃을 유지합니다.", "レビューを開いた後にタブまたは分割が変わったため、現在のレイアウトを維持します。", "打开审查后标签页或拆分已更改，因此保留当前布局。", "Las pestañas o divisiones cambiaron después de abrir la revisión. Se conserva el diseño actual.", "Les onglets ou les divisions ont changé depuis l’ouverture de la revue. La disposition actuelle est conservée.", "As abas ou divisões mudaram depois que a revisão foi aberta. O layout atual foi mantido.", "После открытия ревью вкладки или разделение изменились. Текущая раскладка сохранена.", "تغيّرت علامات التبويب أو التقسيمات بعد فتح المراجعة. تم الإبقاء على التخطيط الحالي."],
  "This pane cannot be split further.": ["이 창은 더 이상 분할할 수 없습니다.", "このペインはこれ以上分割できません。", "此窗格无法再拆分。", "Este panel no se puede dividir más.", "Ce panneau ne peut plus être divisé.", "Este painel não pode mais ser dividido.", "Эту панель больше нельзя разделить.", "لا يمكن تقسيم هذا الجزء أكثر من ذلك."],
  "A conversation or another main tab is needed beside this panel.": ["이 패널 옆에 대화나 다른 기본 탭이 필요합니다.", "このパネルの横に会話または別のメインタブが必要です。", "此面板旁边需要有一个对话或其他主标签页。", "Se necesita una conversación u otra pestaña principal junto a este panel.", "Une conversation ou un autre onglet principal est nécessaire à côté de ce panneau.", "É necessária uma conversa ou outra aba principal ao lado deste painel.", "Рядом с этой панелью нужен чат или другая основная вкладка.", "يلزم وجود محادثة أو علامة تبويب رئيسية أخرى بجانب هذه اللوحة."],
  "The previous layout no longer matches the open tabs.": ["이전 레이아웃이 열려 있는 탭과 더 이상 맞지 않습니다.", "前のレイアウトは開いているタブと一致しなくなりました。", "之前的布局与打开的标签页不再匹配。", "El diseño anterior ya no coincide con las pestañas abiertas.", "La disposition précédente ne correspond plus aux onglets ouverts.", "O layout anterior não corresponde mais às abas abertas.", "Предыдущая раскладка больше не соответствует открытым вкладкам.", "لم يعد التخطيط السابق يطابق علامات التبويب المفتوحة."],
  "Review has additional state. Close it through Paseo's tab controls.": ["검토 탭에 추가 상태가 있습니다. Paseo의 탭 버튼으로 닫으세요.", "レビューのタブに追加の状態があります。Paseo のタブ操作で閉じてください。", "审查标签页有额外状态。请用 Paseo 的标签页按钮关闭它。", "La pestaña de revisión tiene un estado adicional. Ciérrala con los controles de pestañas de Paseo.", "L’onglet de revue contient un état supplémentaire. Fermez-le avec les commandes d’onglets de Paseo.", "A aba de revisão tem um estado adicional. Feche-a pelos controles de abas do Paseo.", "У вкладки ревью есть дополнительное состояние. Закройте её кнопками вкладок Paseo.", "تحتوي علامة تبويب المراجعة على حالة إضافية. أغلقها من عناصر التحكم في علامات التبويب في Paseo."],
  "No main pane is available.": ["사용할 수 있는 기본 창이 없습니다.", "利用できるメインペインがありません。", "没有可用的主窗格。", "No hay ningún panel principal disponible.", "Aucun panneau principal n’est disponible.", "Nenhum painel principal disponível.", "Нет доступной основной панели.", "لا يوجد جزء رئيسي متاح."],
};
function layoutText(i18n, text) {
  const language = LANGS.indexOf((i18n?.resolvedLanguage ?? i18n?.language ?? "en").split("-")[0]);
  return language < 0 ? text : TEXTS[text]?.[language];
}
// In another language an error without its text here gets the general one.
function layoutError(error, general = "layFailed") {
  const i18n = r(d[5]).getI18n();
  return (error instanceof Error && layoutText(i18n, error.message)) || r(990007).qrStr(i18n, general);
}
e.layoutText = layoutText;
e.layoutError = layoutError;
function useLayoutActions({ workspaceKey, toast, createTerminal }) {
  const { i18n } = r(d[5]).useTranslation();
  const L = key => r(990007).qrStr(i18n, key);
  const execute = React.useCallback(action => {
    try {
      const state = store.getState();
      if (action === "toggle") state.toggleReviewSidebar(workspaceKey);
      else if (action === "restore") {
        if (state.undoReviewLayout(workspaceKey)) toast.show(L("layRestored"));
      } else if (action === "splitRight" || action === "splitDown") { const state=store.getState(),layout=state.layoutByWorkspace[workspaceKey];if(layout)state.splitPaneEmpty(workspaceKey,{targetPaneId:layout.focusedPaneId,position:action === "splitRight" ? "right" : "bottom"}); }
      else if (action === "move") state.moveReviewRight(workspaceKey);
      else if (action === "terminal") {
        const layout = state.layoutByWorkspace[workspaceKey];
        const terminal = layout && r(d[1]).collectAllTabs(layout.root).find(tab => tab.target.kind === "terminal");
        if (terminal) state.dockTerminalLayout(workspaceKey, terminal.target.terminalId);
        else createTerminal();
      } else state.arrangeReviewLayout(workspaceKey);
    } catch (error) { toast.error(layoutError(error)); }
  }, [workspaceKey, toast, createTerminal, i18n]);
  const needs = { review: "arrangeReviewLayout", move: "moveReviewRight", terminal: "dockTerminalLayout", restore: "undoReviewLayout" };
  return React.useMemo(() => [
    { id: "review", label: L("layReview"), closeLabel: L("layCloseRight"), run: () => execute("review"), toggle: () => execute("toggle") },
    { id: "splitRight", label: L("laySplitRight"), run: () => execute("splitRight") },
    { id: "splitDown", label: L("laySplitDown"), run: () => execute("splitDown") },
    { id: "move", label: L("layMoveReview"), run: () => execute("move") },
    { id: "terminal", label: L("layTerminal"), run: () => execute("terminal") },
    { id: "restore", label: L("layRestore"), run: () => execute("restore") },
  ].filter(action => !needs[action.id] || store.getState()[needs[action.id]]), [execute, i18n, i18n.resolvedLanguage]);
}
function useLayoutCommands(props) {
  const actions = useLayoutActions(props);
  const contributions = React.useMemo(() => actions.map((action, index) => ({
    id: action.id, group: "layout", groupRank: 2, rank: index, visibility: "query",
    keywords: ["layout", "review", "terminal", "restore", "패널", "배치"],
    presentation: { kind: "action", title: action.label, subtitle: "Paseo",
      icon: r(d[9]).getCommandCenterIcon(r(d[10]).PanelRight) },
    run: action.run,
  })), [actions]);
  r(d[6]).useCommandCenterActions({ sourceId: "paseo-native-layout:" + props.workspaceKey,
    enabled: props.enabled, actions: contributions });
}
// 0.23.0 names actions paseo.x, before that paseo/x.
function useKeys(action) { const now=r(d[14]).useShortcutKeys("paseo."+action),was=r(d[14]).useShortcutKeys("paseo/"+action);return now??was; }
const optional = load => { try { return load(); } catch { return undefined; } }; // (see 990007)
// A button's hover text: gone at a press and while `busy` (its menu or question is open), and not back only because that returned the focus.
function ButtonTip({label,keys,busy,children}) {
  const { theme } = r(d[7]).useUnistyles(), tooltip = optional(() => r(1266)), View = r(855).View, quiet = React.useRef(false);
  const [open, setOpen] = React.useState(false);
  const hide = () => { quiet.current = true; setOpen(false); };
  React.useEffect(() => { if (busy) hide(); }, [busy]);
  if (!tooltip) return children;
  return jsx.jsxs(tooltip.Tooltip, { delayDuration:300,enabledOnMobile:false,open:open&&!busy,onOpenChange:next=>setOpen(next&&!quiet.current),children: [
    jsx.jsx(tooltip.TooltipTrigger, { asChild:true,children:jsx.jsx(View, { onPointerEnter:()=>{quiet.current=false;},onPointerLeave:()=>setOpen(false),onPointerDown:hide,onBlur:()=>{if(!busy)quiet.current=false;},children }) }),
    jsx.jsx(tooltip.TooltipContent, { side:"bottom",children:jsx.jsxs(View, { style:{flexDirection:"row",alignItems:"center",gap:8},children: [
      jsx.jsx(Text, { style:{flexShrink:1,fontSize:theme.fontSize.sm,color:theme.colors.popoverForeground},children:label }),
      keys?jsx.jsx(r(d[15]).Shortcut,{chord:keys}):null] }) }),
  ] });
}
e.ButtonTip = ButtonTip;
function LayoutActions(props) {
  const actions = useLayoutActions(props);
  const { theme } = r(d[7]).useUnistyles(), { i18n } = r(d[5]).useTranslation();
  const [, refresh] = React.useState(0);
  const [open,setOpen]=React.useState(false);
  const restored = store(state => !!state.hasReviewCheckpoint?.(props.workspaceKey));
  // Paseo's own side panel, which the entry shows and hides (selectIsRightSidebarVisible also counts a review moved right).
  const rightOpen=store(state=>r(d[1]).selectIsExplorerSidebarVisible(state,props.workspaceKey));
  const toggleRight=()=>{try{const s=store.getState();rightOpen?s.hideExplorerSidebar(props.workspaceKey):s.showExplorerSidebar(props.workspaceKey);}catch(error){props.toast?.error?.(layoutError(error));}};
  const menu = r(d[11]);
  const splitRightKeys=useKeys("workspace.pane.split.right"),splitDownKeys=useKeys("workspace.pane.split.down"),rightKeys=useKeys("sidebar.toggle.right");
  return jsx.jsxs(menu.DropdownMenu, { open,onOpenChange:setOpen,children: [
    jsx.jsx(ButtonTip,{label:r(990007).qrStr(i18n,"layPanelMenu"),keys:rightKeys,busy:open,children:jsx.jsx(menu.DropdownMenuTrigger, { accessibilityRole:"button",accessibilityLabel:r(990007).qrStr(i18n,"layPanelMenu"),accessibilityState:{expanded:open},
      testID:"workspace-layout-review",onContextMenu:event=>{const touch=event?.nativeEvent??event;if(touch?.pointerType==="touch"||touch?.sourceCapabilities?.firesTouchEvents)return;event.preventDefault();event.stopPropagation();const key=r(990007).isMenuKey(event);setOpen(key);if(!key)toggleRight();},
      style:state=>[r(d[8]).iconButtonChromeStyle({size:"small",state}),{width:28,height:28,borderRadius:14,padding:0}],
      children:jsx.jsx(r(d[10]).PanelRight,{size:16,color:theme.colors.foregroundMuted}) })}),
    jsx.jsx(menu.DropdownMenuContent, { align:"end",width:260,testID:"workspace-layout-context-menu",
      children:[jsx.jsx(menu.DropdownMenuItem,{leading:jsx.jsx(r(d[10]).PanelRight,{size:16,color:theme.colors.foregroundMuted}),trailing:rightKeys?jsx.jsx(r(d[15]).Shortcut,{chord:rightKeys}):undefined,onSelect:toggleRight,testID:"workspace-layout-right",children:r(990007).qrStr(i18n,rightOpen?"layCloseRight":"layOpenRight")},"right"),...actions.filter(action=>action.id!=="review").map(action=>jsx.jsx(menu.DropdownMenuItem, {
        leading:jsx.jsx({splitRight:r(d[10]).Columns2,splitDown:r(d[10]).Rows2,move:r(d[10]).ArrowRightToLine,terminal:r(d[10]).SquareTerminal,restore:r(d[10]).Undo2}[action.id]??r(d[10]).Square,{size:16,color:theme.colors.foregroundMuted}),
        trailing:(action.id==="splitRight"?splitRightKeys:action.id==="splitDown"?splitDownKeys:null)?jsx.jsx(r(d[15]).Shortcut,{chord:action.id==="splitRight"?splitRightKeys:splitDownKeys}):undefined,
        disabled:action.id==="restore"?!restored:action.id==="terminal"&&props.connected===false,
        onSelect:()=>{action.run();refresh(value=>value+1);},
        testID:"workspace-layout-"+action.id,children:action.label,
      },action.id))],
    }),
  ] });
}
// Not in the compact layout (narrow window, phone): there the right panel is an overlay with Paseo's own x; ours would only hide the wide layout's right pane. Not in focus mode: there it sits by the window buttons, beside the x that leaves focus mode.
e.ClosePaneButton=function(props){
  React.useEffect(()=>{r(990001).tabRowsChanged();return r(990001).tabRowsChanged;},[]);
  const focusMode=r(2038).usePanelStore(state=>state.desktop.focusModeEnabled);
  return store(state=>state.layoutMode)==="compact"||focusMode?null:jsx.jsx(ClosePane,props);
};
function ClosePane({workspaceKey,paneId}){const {theme}=r(d[7]).useUnistyles(),{i18n}=r(d[5]).useTranslation();const [pending,setPending]=React.useState(false);return jsx.jsx(ButtonTip,{label:r(990007).qrStr(i18n,"closePane"),busy:pending,children:jsx.jsx(PressHighlight,{testID:"workspace-close-pane-"+paneId,accessibilityRole:"button",accessibilityLabel:r(990007).qrStr(i18n,"closePane"),disabled:pending,onPress:async event=>{event?.stopPropagation?.();setPending(true);try{await r(d[13]).closeWorkspacePane(workspaceKey,paneId,{confirm:false});}finally{setPending(false);}},style:{width:28,height:28,borderRadius:14,alignItems:"center",justifyContent:"center"},children:jsx.jsx(r(d[10]).X,{size:16,color:theme.colors.foregroundMuted})})});}
e.useLayoutCommands = useLayoutCommands;
e.LayoutActions = LayoutActions;

}
