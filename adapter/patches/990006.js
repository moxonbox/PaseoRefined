function(g,r,i,a,m,e,d){
"use strict";
const React=r(d[0]),View=r(d[1]).View,jsx=r(d[2]).jsx,jsxs=r(d[2]).jsxs;
// New workspace and search live in the Workspaces header edit: if Paseo changes that module (piece off or crashed) or a plugin's view replaces the list with its header, they show here instead (else CSS hides this row while the piece is on).
function ToolsFallback(){const tools=r(990005);return jsx(View,{testID:"sidebar-tools-fallback",dataSet:r(990007).usePluginView?.()?{paseoPluginView:"true"}:undefined,style:{flexDirection:"row",justifyContent:"flex-end",paddingTop:14,paddingHorizontal:16,flexShrink:0},children:jsx(tools.PanelContext.Provider,{value:true,children:jsx(tools.SidebarTools,{fallback:true})})});}
const isRtl=()=>typeof document!=="undefined"&&document.documentElement.dir==="rtl";
function foldStep(side,previous,raw,maximum,restore){
  const min=side==="left"?180:220,close=side==="left"?120:160,reopen=side==="left"?140:180;
  const requested=Math.max(0,Math.min(maximum,raw));
  let closed=previous.closed,reopened=previous.reopened;
  if(closed&&requested>=reopen){closed=false;reopened=true;}
  else if(!closed&&requested<close){closed=true;reopened=false;}
  const width=closed?0:reopened?Math.min(maximum,restore):requested<min?min+(requested-min)*.25:requested;
  return {closed,reopened,width,snap:closed!==previous.closed};
}
e.foldStep=foldStep;
function createFoldTransaction(spec){
  let state={closed:!spec.open,reopened:false,width:spec.open?spec.width:0};
  const maximum=Math.max(spec.minimum??0,spec.maximum);
  const restore=Math.min(maximum,spec.defaultSize??320);
  return {direction:(spec.side==="left"?1:-1)*(isRtl()?-1:1),allowTouch:true,defaultSize:restore,
    getSize:()=>spec.open?spec.width:0,clamp:value=>Math.max(0,Math.min(maximum,value)),
    preview:raw=>{state=foldStep(spec.side,state,raw,maximum,restore);spec.preview(state);},
    commit:()=>spec.commit(state),rollback:()=>spec.rollback(),active:spec.active};
}
e.createFoldTransaction=createFoldTransaction;
function useFold(spec){
  const [preview,setPreview]=React.useState(null),[moving,setMoving]=React.useState(false),timer=React.useRef(null),contentWidth=React.useRef(spec.width);
  React.useEffect(()=>()=>clearTimeout(timer.current),[]);
  const rollback=()=>{clearTimeout(timer.current);setMoving(false);setPreview(null);};
  const open=preview?!preview.closed:spec.open,width=preview?.width??(spec.open?spec.width:0);
  if(open)contentWidth.current=Math.max(spec.minimum??0,width);
  const read=()=>createFoldTransaction({...spec,preview:state=>{
    if(state.snap){clearTimeout(timer.current);setMoving(true);timer.current=setTimeout(()=>setMoving(false),260);}
    setPreview(state);
  },commit:state=>{
    try{if(state.closed)spec.hide();else {spec.save(Math.max(spec.minimum??0,state.width));spec.show();}setPreview(null);}
    catch(error){try{spec.save(spec.width);if(spec.open)spec.show();else spec.hide();}finally{rollback();}throw error;}
  },rollback});
  // right-click on the handle (FoldHandle, left and right panel): fold away at once, or come back at the width it had (hide keeps the saved width)
  const toggle=()=>{clearTimeout(timer.current);setMoving(true);timer.current=setTimeout(()=>setMoving(false),260);setPreview(null);if(open)spec.hide();else spec.show();};
  return {width,closed:!open,narrowest:open&&width<=(spec.minimum??0),moving,contentWidth:contentWidth.current,read,rollback,toggle};
}
function FoldHandle({fold,side,testID,inline=false,pane=false,scope=side}){
  const latest=React.useRef(null),ref=React.useRef(null),[hovered,setHovered]=React.useState(false),[dragging,setDragging]=React.useState(false);
  const gripTop=r(d[3]).useFreeGrip(ref,inline?"self":"window");
  latest.current=()=>({...fold.read(),active:setDragging});
  const controller=React.useMemo(()=>r(d[3]).createPointerResize(()=>latest.current()),[]);
  React.useEffect(()=>()=>controller.cancel(),[controller,scope]);
  const {theme}=r(d[4]).useUnistyles(),{i18n}=r(637).useTranslation();
  // The strip lies on the panel's side of its border, as Paseo's: the text beside it can be selected from its first letter. The right panel closed has no such side:
  // a piece as high as the grip stays beside the scrollbars' 8px at the window's edge, the grip 4px clear of their thumb (its left side is 6px in, a chat's and any other's) (user, 2027-01-02).
  // The left panel closed: the grip stands at the rail's line, over the page (user, 2027-01-02); there the strip has a piece as high as the grip, no more.
  const edge=!inline&&side==="right"&&fold.closed,rail=!inline&&side==="left"&&fold.closed,at=typeof gripTop==="number"?gripTop+"px":gripTop,x=px=>isRtl()?`calc(100% - ${px}px)`:px+"px";
  // The header and its buttons run on above the right panel: no pointer there. A clip, not a top offset, so the box and the grip (measured from that box) never move.
  const clipPath=rail?`polygon(${x(0)} 0px,${x(10)} 0px,${x(10)} calc(${at} - 22px),${x(18)} calc(${at} - 22px),${x(18)} calc(${at} + 22px),${x(10)} calc(${at} + 22px),${x(10)} 100%,${x(0)} 100%)`
    :edge?`inset(calc(${at} - 22px) -4px calc(100% - ${at} - 22px))`:"inset(52px -9px 0px)";
  const onKeyDown=event=>{
    const key=event.nativeEvent?.key??event.key,wider=(side==="left")!==isRtl()?"ArrowRight":"ArrowLeft";
    if(fold.closed&&key===wider)controller.onDoubleClick(event);
    // A 10px step from the narrowest width never reaches the fold point: it folds, as Home does.
    else controller.onKeyDown(fold.narrowest&&key===(wider==="ArrowRight"?"ArrowLeft":"ArrowRight")?{key:"Home",preventDefault:()=>event.preventDefault(),stopPropagation:()=>event.stopPropagation()}:event);
  };
  const target=jsx(View,{testID,ref,role:"separator","aria-orientation":"vertical","aria-label":pane?r(990004).layoutText(i18n,"Workspace pane width"):r(990007).qrStr(i18n,side==="left"?"leftWidth":"rightWidth"),
    ...controller.accessibilityProps(),onPointerDown:controller.onPointerDown,onClick:event=>{if((event.detail??event.nativeEvent?.detail)===2)controller.onDoubleClick(event);},onKeyDown,
    onPointerEnter:()=>setHovered(true),onPointerLeave:()=>setHovered(false),pointerEvents:"auto",
    onContextMenu:!inline&&fold.toggle?event=>{const touch=event?.nativeEvent??event;if(touch?.pointerType==="touch"||touch?.sourceCapabilities?.firesTouchEvents)return;event.preventDefault();event.stopPropagation?.();setHovered(false);controller.cancel();fold.toggle();}:undefined,
    style:{position:"absolute",top:0,bottom:0,width:rail?18:10,flexShrink:0,zIndex:50,
      ...inline?{start:-4.5}:{[side==="left"||edge?"end":"start"]:rail?-8:edge?8:0},
      ...inline||side==="left"&&!rail?{}:{clipPath},
      cursor:"col-resize",touchAction:"none",userSelect:"none"},
    children:jsx(View,{pointerEvents:"none",testID:testID+"-grip",style:{position:"absolute",top:gripTop,marginTop:-18,
      start:inline?3:rail?10:edge||side==="left"?4:2,width:4,height:36,borderRadius:2,backgroundColor:theme.colors.foreground,opacity:hovered||dragging?.8:.38}})
  });
  return inline?jsx(View,{style:{position:"relative",width:1,alignSelf:"stretch",flexShrink:0,zIndex:50},children:[jsx(View,{pointerEvents:"none",style:{position:"absolute",top:40,bottom:0,start:0,width:1,backgroundColor:theme.colors.border}}),target]}):target;
}
e.FoldHandle=FoldHandle;
function useHiddenContent(ref,closed){
  React.useEffect(()=>{const node=ref.current;if(!node)return;node.inert=closed;
    if(closed&&node.contains?.(document.activeElement))node.closest?.('[data-testid="paseo-left-sidebar"],[data-testid="paseo-right-sidebar"]')?.querySelector('[role="separator"]')?.focus();
  },[ref,closed]);
}
const transition=moving=>({transitionProperty:"width, opacity",transitionDuration:moving?"260ms":"0s",transitionTimingFunction:"ease-out"});
// Paseo's shell layout solver (0.21+) decides where every region goes. Sidebar folded on a wide window: it would undock the
// sidebar; we keep it docked at the rail's width, so the centre and the right panel are solved for the room that is left.
// Sidebar wanted but no room: stock overlay drawer, no rail (as before).
const RAIL_WIDTH=60;
e.RAIL_WIDTH=RAIL_WIDTH;
// The Mac window buttons (piece mac-buttons-right) keep their size and place in the window at any page zoom, the page's pixels do not.
// The zoom: the window's size to the page's, in the half steps of Paseo's View menu (docked developer tools take from one side only).
const isMac=()=>globalThis.paseoDesktop?.windowChromeMode==="native-mac";
const macZoom=()=>{const zoom=isMac()?Math.min(outerWidth/innerWidth,outerHeight/innerHeight):1;return zoom>0&&zoom<Infinity?1.2**(Math.round(Math.log(zoom)/Math.log(1.2)*2)/2):1;};
const onResize=listener=>{addEventListener("resize",listener);return()=>removeEventListener("resize",listener);};
const useMacZoom=()=>React.useSyncExternalStore(onResize,macZoom);
e.useMacZoom=useMacZoom;
// The corner Paseo keeps free (its 78 x 45 at 100%): on the left as Paseo places them, on the right (24 px, then the three buttons) once the main program with our edits runs.
e.macCorner=(width,height)=>globalThis.paseoDesktop?.paseoRefinedButtons?.startsWith("right")?{topLeft:null,topRight:{width:Math.ceil(24+(width-24)/macZoom()),height}}:{topLeft:{width:Math.ceil(width/macZoom()),height},topRight:null};
// Tells the stylesheet which corner they take, and keeps them level with the header's icons: 28 px down, 36 in a window under 600 px. On the left Paseo's
// main program takes an offset from 21 px, 10 at most (its page always sends -4); on the right it takes any as a sign to measure again.
e.useMacCorner=function(corner,mode,zoom,host){
  const mac=mode==="native-mac",narrow=React.useSyncExternalStore(onResize,()=>innerWidth<600);
  React.useLayoutEffect(()=>{
    const root=document.documentElement,side=mac&&(corner.topLeft?"left":corner.topRight?"right":null);
    side?root.setAttribute("data-paseo-mac-corner",side):root.removeAttribute("data-paseo-mac-corner");
    root.style.setProperty("--paseo-corner-left",(corner.topLeft?.width??0)+"px");root.style.setProperty("--paseo-corner-right",(corner.topRight?.width??0)+"px");
  },[corner,mac]);
  React.useLayoutEffect(()=>{if(!mac)return;const stock=host.updateChrome;
    host.updateChrome=update=>stock.call(host,update.trafficLightOffsetY==null?update:{...update,trafficLightOffsetY:Math.max(-10,Math.min(10,Math.round((innerWidth<600?36:28)*macZoom())-21))});
    return()=>{host.updateChrome=stock;};},[mac,host]);
  React.useEffect(()=>{if(mac)host.updateChrome({trafficLightOffsetY:0})?.catch?.(()=>{});},[mac,host,zoom,narrow]);
};
// The icon rail: where the Mac buttons stand over it (on the left, until Paseo restarts), as wide as all three of them (16 px, 54, 16) and its first icon below them.
e.useRailRoom=function(){
  const zoom=useMacZoom(),under=r(d[7]).useHasWindowChromeObstruction(isRtl()?"top-right":"top-left")&&isMac();
  return {width:under?Math.max(RAIL_WIDTH,Math.round(86/zoom)):RAIL_WIDTH,top:under?42:0};
};
e.solveWithRail=function(solve,viewport,intent){
  const stock=solve(viewport,intent);
  if(!stock.canDockSidebars||stock.division||intent.leadingWantedDocked||stock.leading.placement!=="overlay")return stock;
  const folded=solve(viewport,{...intent,leadingWantedDocked:true,leadingPreferredWidth:RAIL_WIDTH});
  return folded.leading.placement==="dock"?folded:stock;
};
// "hidden" (Settings, focus mode) says nothing about docked or drawer: what was drawn stays, or the whole sidebar is built again on the way there and back.
e.useKeptDock=function(placement){const kept=React.useRef(true);if(placement!=="hidden")kept.current=placement==="dock";return kept.current;};
e.LeftSidebarFrame=function LeftSidebarFrame({rail,children,width,viewportWidth,topInset=0,active=true}){
  const {theme}=r(d[4]).useUnistyles(),railWidth=e.useRailRoom().width;
  r(990007).useSidebarThemeVars(theme);
  const panel=r(d[5]).usePanelStore,open=panel(state=>state.desktop.agentListOpen),saved=panel(state=>state.sidebarWidth);
  // Hidden but mounted (Settings, focus mode): the rail's own flag (990005) is taken back, or the stylesheet goes on dropping what the rail replaces (Mac: the room for the window buttons above Settings' Back).
  // A name being typed is not saved: hiding its field takes the focus, which saves what stands there, and an empty field closes instead.
  React.useLayoutEffect(()=>{if(active)return;const field=document.activeElement;if(field?.matches?.('[data-testid^="sidebar-workspace-rename-input"]'))field.value="";
    r(990007).setFlag("rail",-1);return()=>r(990007).setFlag("rail",1);},[active]);
  const save=panel(state=>state.setSidebarWidth),show=panel(state=>state.openDesktopAgentList),hide=panel(state=>state.closeDesktopAgentList);
  const max=Math.max(180,r(d[6]).resolveDesktopSidebarWidth({requestedWidth:Number.MAX_SAFE_INTEGER,viewportWidth})-railWidth); // Paseo leaves the chat 400px: under a 640px window too little for our minimum
  const fold=useFold({side:"left",open,width:Math.min(max,Math.max(180,width-60)),minimum:180,maximum:max,defaultSize:260,save:value=>save(value+60),show,hide});
  const content=React.useRef(null);useHiddenContent(content,fold.closed);
  return jsx(r(d[7]).WindowChromeRootRegion,{corners:"both",children:jsxs(View,{
    testID:"paseo-left-sidebar",style:{width:railWidth+fold.width,flexShrink:0,minHeight:0,position:"relative",zIndex:30,flexDirection:"row",...transition(fold.moving)},children:[
      rail,jsx(View,{testID:"paseo-left-sidebar-clip",style:{width:fold.width,minHeight:0,overflow:"hidden",...transition(fold.moving)},children:
        jsx(View,{ref:content,testID:"paseo-left-sidebar-content",accessibilityElementsHidden:fold.closed,importantForAccessibility:fold.closed?"no-hide-descendants":"auto",
          pointerEvents:fold.closed?"none":"auto",style:{width:fold.contentWidth,flex:1,paddingTop:topInset,opacity:fold.closed?0:1,...transition(fold.moving)},children:
            // Design themes find the left panel as the box that holds Paseo's footer ([data-testid="sidebar-footer"], which the rail replaces) and draw their frame, title or background on it.
            jsxs(View,{style:{flex:1,minHeight:0},children:[children,jsx(ToolsFallback,{},"paseo-tools-fallback"),jsx(r(990007).QuickReplyDock,{},"paseo-quick-reply"),rail&&jsx(View,{testID:"sidebar-footer",style:{display:"none"}},"paseo-footer-mark")]})})}),
      jsx(FoldHandle,{fold,side:"left",testID:"left-sidebar-resize-handle"})
    ]})});
};
e.ExplorerFrame=function ExplorerFrame({children,isOpen,isWorkspaceActive,persistenceKey}){
  const store=r(d[8]).useWorkspaceLayoutStore;
  const saved=store(state=>state.explorerSidebarWidthByWorkspace[persistenceKey]??320),save=store(state=>state.resizeExplorerSidebar);
  const [container,setContainer]=React.useState(0),ref=React.useRef(null),content=React.useRef(null),{theme}=r(d[4]).useUnistyles();
  React.useEffect(()=>{const node=ref.current?.parentElement;if(!node)return;const measure=()=>setContainer(node.getBoundingClientRect().width);
    measure();const observer=new ResizeObserver(measure);observer.observe(node);return()=>observer.disconnect();},[]);
  const clamp=value=>r(d[9]).resolveExplorerSidebarWidth({requestedWidth:value,containerWidth:container});
  const fold=useFold({side:"right",open:isOpen,width:clamp(saved),minimum:240,maximum:container>0?clamp(Number.MAX_SAFE_INTEGER):Math.max(320,saved),defaultSize:320,
    save:value=>save(persistenceKey,value),show:()=>store.getState().showExplorerSidebar(persistenceKey),hide:()=>store.getState().hideExplorerSidebar(persistenceKey)});
  useHiddenContent(content,fold.closed);
  const focusMode=r(d[5]).usePanelStore(state=>state.desktop.focusModeEnabled);
  return jsxs(View,{ref,testID:"paseo-right-sidebar",pointerEvents:"box-none",style:{width:fold.width,flexShrink:0,minHeight:0,position:"relative",zIndex:30,...transition(fold.moving)},children:[
    jsx(View,{dataSet:{paseoRightClip:"true"},style:{position:"absolute",start:0,top:0,bottom:0,width:fold.contentWidth,overflow:"hidden",opacity:fold.closed?0:1,...transition(fold.moving)},children:
      jsx(View,{ref:content,testID:"paseo-right-sidebar-content",accessibilityElementsHidden:fold.closed,importantForAccessibility:fold.closed?"no-hide-descendants":"auto",
        pointerEvents:fold.closed?"none":"auto",style:{flex:1,minHeight:0,backgroundColor:theme.colors.surfaceSidebar},children:jsx(r(d[10]).RetainedPanelActivity,{active:isWorkspaceActive&&!fold.closed,children})})}),
    isWorkspaceActive&&!focusMode?jsx(FoldHandle,{fold,side:"right",scope:persistenceKey,testID:"workspace-explorer-sidebar-resize-handle"}):null
  ]});
};
function useSplitFoldPreview(scope){
  const [preview,setPreview]=React.useState(null),[moving,setMoving]=React.useState(false),timer=React.useRef(null);
  React.useEffect(()=>{clearTimeout(timer.current);setPreview(null);setMoving(false);return()=>clearTimeout(timer.current);},[scope]);
  const update=(state,cancel=false)=>{
    if(cancel){clearTimeout(timer.current);setMoving(false);}
    else if(state?.snap){clearTimeout(timer.current);setMoving(true);timer.current=setTimeout(()=>setMoving(false),260);}
    setPreview(state);
  };
  return [preview,update,moving];
}
e.useSplitFoldPreview=useSplitFoldPreview;
e.splitFoldTransition=moving=>({transitionProperty:"flex-grow, opacity",transitionDuration:moving?"260ms":"0s",transitionTimingFunction:"ease-out"});
function nodeHidden(node){return node.kind==="pane"?!!node.pane.hidden:node.group.children.every(nodeHidden);}
function visibleNode(node,hidden){return node.kind==="pane"?{...node,pane:{...node.pane,hidden}}:{...node,group:{...node.group,children:node.group.children.map(child=>visibleNode(child,hidden))}};}
e.previewNodes=(nodes,preview)=>preview?nodes.map((node,index)=>index===preview.index?visibleNode(node,preview.hidden):node):nodes;
e.SplitFoldHandle=function SplitFoldHandle({workspaceKey,node,leftNode,groupId,index,sizes,containerSize,onResize,onPreview}){
  const closed=nodeHidden(node),pair=(sizes[index]??0)+(sizes[index+1]??0);
  const width=(sizes[index+1]??0)*containerSize;
  const restore=Math.min(320,Math.max(220,pair*containerSize-180));
  const nextSizes=value=>{const next=sizes.slice();next[index+1]=value/Math.max(1,containerSize);next[index]=Math.max(.01,pair-next[index+1]);return next;};
  const store=r(d[8]).useWorkspaceLayoutStore;
  const setHidden=hidden=>store.setState(state=>{
    const before=state.layoutByWorkspace[workspaceKey];if(!before)return state;
    const ids=r(d[11]).collectAllPanesIncludingHidden(node).map(pane=>pane.id);let layout=before;
    for(const paneId of ids)layout=r(d[11]).setPaneHiddenInLayout({layout,paneId,hidden})??layout;
    return {layoutByWorkspace:{...state.layoutByWorkspace,[workspaceKey]:layout}};
  });
  const read=()=>createFoldTransaction({side:"right",open:!closed,width,minimum:220,maximum:Math.max(220,pair*containerSize-180),defaultSize:restore,
    preview:state=>onPreview({index:index+1,hidden:false,sizes:nextSizes(state.closed?220:Math.max(220,state.width)),snap:false}),
    commit:state=>{const snapshot=store.getState(),layout=snapshot.layoutByWorkspace[workspaceKey],ratios=snapshot.splitSizesByWorkspace[workspaceKey];
      try{onResize(groupId,nextSizes(state.closed?220:Math.max(220,state.width)));setHidden(false);onPreview(null);}
      catch(error){store.setState(current=>({layoutByWorkspace:{...current.layoutByWorkspace,[workspaceKey]:layout},splitSizesByWorkspace:{...current.splitSizesByWorkspace,[workspaceKey]:ratios}}));onPreview(null,true);throw error;}
    },rollback:()=>onPreview(null,true)});
  return jsx(FoldHandle,{side:"right",inline:true,pane:true,scope:workspaceKey+"/"+groupId+"/"+index,testID:"workspace-split-resize-handle",fold:{closed,read}});
};
// Beside a group of panes nothing folds: the two sides share the width, a double click makes them equal.
e.SplitGroupHandle=function SplitGroupHandle({workspaceKey,groupId,index,sizes,containerSize,onPreviewResizeSplit,onResizeSplit}){
  const start=(sizes[index]??0)*containerSize,next=value=>r(4064).computeResizeHandleSizes({sizes,index,deltaRatio:(value-start)/Math.max(1,containerSize)});
  const read=()=>({getSize:()=>start,defaultSize:(start+(sizes[index+1]??0)*containerSize)/2,direction:isRtl()?-1:1,allowTouch:true,clamp:value=>next(value)[index]*containerSize,
    preview:value=>onPreviewResizeSplit(groupId,next(value)),commit:value=>onResizeSplit(groupId,next(value)),rollback:()=>onPreviewResizeSplit(groupId,sizes)});
  return jsx(FoldHandle,{side:"right",inline:true,pane:true,scope:workspaceKey+"/"+groupId+"/"+index,testID:"workspace-split-resize-handle",fold:{closed:false,read}});
};
// Between panes one above the other: Paseo's own handle, with our grip on its line.
e.SplitRowHandle=function SplitRowHandle({Handle,...props}){
  const ref=React.useRef(null),[hovered,setHovered]=React.useState(false),left=r(d[3]).useFreeGrip(ref,"self","x"),{theme}=r(d[4]).useUnistyles();
  return jsxs(View,{ref,onPointerEnter:()=>setHovered(true),onPointerLeave:()=>setHovered(false),style:{position:"relative",flexShrink:0,zIndex:50},children:[jsx(Handle,props),
    jsx(View,{pointerEvents:"none",testID:props.testID+"-grip",style:{position:"absolute",top:-1.5,left,marginLeft:-18,width:36,height:4,borderRadius:2,backgroundColor:theme.colors.foreground,opacity:hovered?.8:.38}})]});
};
e.nodeHidden=nodeHidden;
}
