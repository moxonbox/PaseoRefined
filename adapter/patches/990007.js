function(g,r,i,a,m,e,d){
"use strict";
const React=r(d[0]),View=r(d[1]).View,Text=r(d[2]).Text,jsx=r(d[3]),icons=r(d[4]);
const expansion=new Map(),listeners=new Map();
function expanded(key){if(!expansion.has(key)){let value=false;try{value=localStorage.getItem("paseo-workspace-tabs:"+key)==="true";}catch{}expansion.set(key,value);}return expansion.get(key);}
function toggleWorkspace(key){const value=!expanded(key);expansion.set(key,value);try{localStorage.setItem("paseo-workspace-tabs:"+key,String(value));}catch{}for(const notify of listeners.get(key)??[])notify();}
function useExpanded(key){return React.useSyncExternalStore(notify=>{let group=listeners.get(key);if(!group)listeners.set(key,group=new Set());group.add(notify);return()=>{group.delete(notify);if(!group.size&&listeners.get(key)===group)listeners.delete(key);};},()=>expanded(key),()=>false);}
e.toggleWorkspace=toggleWorkspace;e.expanded=expanded;
function IconAction({icon:Icon,label,onPress,onContextMenu,disabled=false,selected=false,expanded,controls,describedBy,tip,testID,children,size=24,side="top",dim=false}){
  const {theme}=r(d[5]).useUnistyles(),tooltip=r(d[6]);
  return jsx.jsxs(tooltip.Tooltip,{delayDuration:300,children:[jsx.jsx(tooltip.TooltipTrigger,{asChild:true,children:jsx.jsx(View,{
    onContextMenu:onContextMenu?event=>{event.preventDefault();event.stopPropagation();if(!disabled)return onContextMenu();}:undefined,
    onPointerDown:event=>event.stopPropagation(),children:jsx.jsx(r(d[7]).PressHighlight,{
      testID,disabled,"aria-controls":controls,"aria-describedby":describedBy,dataSet:{paseoIconButton:"true"},accessible:true,accessibilityRole:"button",accessibilityLabel:label,accessibilityState:{disabled,selected,...expanded===undefined?{}:{expanded}},
      onPress:event=>{event?.stopPropagation?.();if(!disabled)return onPress?.();},
      style:({hovered,pressed})=>({width:size,height:size,borderRadius:size/2,alignItems:"center",justifyContent:"center",opacity:disabled||dim?.4:1,
        backgroundColor:selected||hovered||pressed?theme.colors.surface3:"transparent"}),
      children:children??jsx.jsx(Icon,{size:16,color:theme.colors.foregroundMuted})
    })})}),jsx.jsx(tooltip.TooltipContent,{side,offset:6,children:jsx.jsxs(Text,{style:{fontSize:theme.fontSize.sm,color:theme.colors.popoverForeground},children:[label,tip]})})]});
}
e.IconAction=IconAction;
// A pull request's actions carry the forge's mark (GitHub's cat), as the editor button beside them ("Open in GitHub") does: as bare icons they show a pull request instead.
const PULL_REQUEST_ACTION=/^pr$|^(create|view)-pr$|^merge-pr-|auto-merge/; // "pr" up to 0.22, create-pr and view-pr from 0.23.0
function gitActionIcon(action,color){return PULL_REQUEST_ACTION.test(action.id)?jsx.jsx(icons.GitPullRequest,{size:16,color}):action.icon;}
e.gitActionIcon=gitActionIcon;
// From nightly 0.23.1-nightly.20261229.1 on Paseo's Git button is in the Changes panel only: ours stays in the workspace header, icon only (workspace-screen edit).
// A click opens the menu (the next action is in it, first where Paseo's list lacks it); a right click runs that action (once: a second event within 0.7 s is the same click).
// Paseo's own menu loads with the panel, so the rows are written out here as it has them (actions-split-button.tsx).
// Without one of the modules it calls there is no button, and the header stays ours.
e.HeaderGitButton=props=>{const Button=optional(()=>(r(9940),r(9943),r(9944),r(1557),r(d[6]),HeaderGitMenu));return Button?jsx.jsx(Button,props):null;};
let headerGitAt=0;
function HeaderGitMenu({serverId,cwd}){
  const {gitActions:{primary,secondary}}=r(9940).useGitActions({serverId,cwd}),run=r(9940).useGitActionRunner();
  const {theme}=r(d[5]).useUnistyles(),{t,i18n}=r(637).useTranslation(),D=r(1557),tooltip=r(d[6]);
  if(!secondary.length)return null;
  const actions=!primary||secondary.some(action=>action.id===primary.id)?secondary:[primary,...secondary],busy=primary?.status==="pending",color=theme.colors.foregroundMuted;
  const tip=primary?qrStr(i18n,"ctaTip",{label:primary.label}):t("workspace.git.actions.gitActions");
  const runPrimary=event=>{const native=event?.nativeEvent??event;
    if(e.isMenuKey(event)){event.preventDefault();event.stopPropagation();event.currentTarget?.click?.();return;}
    if(native?.type==="pointerup"&&native.button!==2||native?.pointerType==="touch"||native?.sourceCapabilities?.firesTouchEvents)return;
    event?.preventDefault?.();event?.stopPropagation?.();const now=Date.now();if(now-headerGitAt<700)return;headerGitAt=now;if(primary&&!primary.disabled&&!busy)run(primary);};
  const detail=({detail})=>!detail?undefined:detail.kind==="text"?detail.text:t("workspace.git.branch.fetchedAgo",{time:r(9943).formatTimeAgo(new Date(detail.at))});
  return jsx.jsx(View,{dataSet:{paseoCta:"true"},style:{overflow:"hidden"},children:jsx.jsxs(D.DropdownMenu,{children:[
    jsx.jsxs(tooltip.Tooltip,{delayDuration:300,enabledOnDesktop:true,enabledOnMobile:false,children:[jsx.jsx(tooltip.TooltipTrigger,{asChild:true,children:jsx.jsx(D.DropdownMenuTrigger,{testID:"changes-primary-cta",
      style:()=>({width:28,height:28,borderRadius:14,alignItems:"center",justifyContent:"center",opacity:primary&&(primary.disabled||primary.unavailableMessage)?.6:1}),onContextMenu:runPrimary,onPointerUp:runPrimary,accessibilityRole:"button",accessibilityLabel:tip,"aria-busy":busy,
      children:busy?jsx.jsx(r(9944).LoadingSpinner,{size:16,color}):primary?gitActionIcon(primary,color):jsx.jsx(icons.GitCompareArrows,{size:16,color})})}),
      jsx.jsx(tooltip.TooltipContent,{side:"bottom",children:jsx.jsx(Text,{style:{fontSize:theme.fontSize.sm,color:theme.colors.popoverForeground},children:tip})})]}),
    jsx.jsx(D.DropdownMenuContent,{align:"end",testID:"changes-primary-cta-menu",children:actions.map((action,n)=>jsx.jsxs(React.Fragment,{children:[action.startsGroup&&n>0?jsx.jsx(D.DropdownMenuSeparator,{}):null,
      jsx.jsx(D.DropdownMenuItem,{testID:"changes-menu-"+action.id,leading:action.icon,disabled:action.disabled,muted:!!action.unavailableMessage,description:detail(action),descriptionTone:action.detail?.kind==="text"?action.detail.tone:"muted",
        status:action.status,pendingLabel:action.pendingLabel,successLabel:action.successLabel,closeOnSelect:action.status==="idle"&&action.id==="view-pr",onSelect:()=>run(action),children:action.label})]},action.id))})]})});
}
// The commit button menu's actions (the button's own first) as round icon buttons for the Commits header (changes-surface passes the actions and Paseo's runner hook, commits-section shows them).
// What merges, or arms a merge, runs at one click without a question: only in the menu, where it has its name. Icons that find no room are left out (from the end, all are in the menu), not cut: a hidden one would still take the keyboard focus. (flexGrow 1000: the room beside the count, which grows by 1; 24: an icon's width by the stylesheet.)
// 0.23.0's force push, rebase pull and the compound commits too: their icon is another action's (push, pull, commit), only their names tell them apart.
const MERGE_ACTION=/^merge-branch$|^merge-pr-|auto-merge|^force-push$|^pull-rebase$|^commit-and-push$|^commit-push-and-create-pr$/;
function GitActionIcons({gitActions,useRunner}){const run=useRunner(),{theme}=r(d[5]).useUnistyles(),[room,setRoom]=React.useState(Infinity);const primary=gitActions?.primary;const list=[...primary?[primary]:[],...(gitActions?.secondary??[]).filter(action=>action.id!==primary?.id)].filter(action=>!MERGE_ACTION.test(action.id));if(!list.length)return null;
  return jsx.jsx(View,{dataSet:{paseoCommitActions:"true"},onLayout:event=>setRoom(Math.floor((event.nativeEvent.layout.width+.5)/24)),style:{flexDirection:"row",alignItems:"center",justifyContent:"flex-end",marginVertical:-4,flexGrow:1000,flexShrink:1,flexBasis:0,minWidth:0,minHeight:22,overflow:"hidden"},children:list.slice(0,room).map(action=>jsx.jsx(IconAction,{size:22,label:action.status==="pending"?action.pendingLabel??action.label:action.label,testID:"commits-action-"+action.id,disabled:!!action.disabled||action.status==="pending",dim:!!action.unavailableMessage,onPress:()=>run(action),children:gitActionIcon(action,theme.colors.foregroundMuted)},action.id))});}
e.GitActionIcons=GitActionIcons;
// Skeleton in place of a spinner while panel content loads (files, changes, commits: kind "rows", the panel's 28px pill rows with a circle
// for the icon and a bar for the name; a file or diff: kind "lines"). The block shimmers with the status icons' stepped mask sweep (CSS data-paseo-skeleton).
const SKELETON_WIDTHS=[62,44,78,52,70,38,58,66];
function PanelSkeleton({kind="rows",rows=kind==="lines"?9:7,label,testID}){
  const {theme}=r(d[5]).useUnistyles(),fill=theme.colors.surface3,bar=(width,height)=>jsx.jsx(View,{style:{width,height,borderRadius:height/2,backgroundColor:fill}});
  const items=Array.from({length:rows},(_,n)=>{const w=SKELETON_WIDTHS[n%SKELETON_WIDTHS.length];
    return kind==="lines"?jsx.jsx(View,{style:{height:20,justifyContent:"center"},children:bar(n%4===3?w/2+"%":w+22+"%",8)},n)
      :jsx.jsxs(View,{style:{height:28,marginHorizontal:6,paddingHorizontal:8,flexDirection:"row",alignItems:"center",gap:8},children:[bar(14,14),bar(w+"%",8)]},n);});
  return jsx.jsx(View,{testID,accessible:true,accessibilityRole:"progressbar",accessibilityLabel:label,dataSet:{paseoSkeleton:kind},style:{alignSelf:"stretch",paddingTop:kind==="lines"?12:4,paddingHorizontal:kind==="lines"?16:0},children:items});
}
e.PanelSkeleton=PanelSkeleton;
// The Commits header is also the split handle between the file tree and the commits (commits-section draws its container through this: same View, same style).
// A drag (4px or more) sets the section's height (saved in localStorage); a click still toggles; the icons keep their own presses. Upward from collapsed: expands.
// Limits: about two commit rows under the header, 88px of tree above; max-height keeps that when the panel gets shorter.
const COMMITS_HEIGHT="paseo-refined:commits-height",commitsListeners=new Set();let commitsHeight;
function readCommitsHeight(){if(commitsHeight===undefined){commitsHeight=null;try{const v=Math.round(Number(localStorage.getItem(COMMITS_HEIGHT)));if(v>0)commitsHeight=v;}catch{}}return commitsHeight;}
function setCommitsHeight(value){commitsHeight=value;for(const notify of commitsListeners)notify();}
function CommitsResizable({as:Box,style,collapsed,onToggle,children}){
  const ref=React.useRef(null),live=React.useRef(null);
  const height=React.useSyncExternalStore(notify=>{commitsListeners.add(notify);return()=>commitsListeners.delete(notify);},readCommitsHeight,()=>null);
  const [cap,setCap]=React.useState(null);
  live.current={collapsed,onToggle};
  const limits=()=>{const box=ref.current,row=box?.firstElementChild;if(!box?.parentElement||row?.dataset?.testid!=="commits-section-header")return null;
    const parent=box.parentElement.getBoundingClientRect(),own=box.getBoundingClientRect(),head=Math.ceil(row.getBoundingClientRect().height);
    let tree=box.previousElementSibling;while(tree&&!(parseFloat(getComputedStyle(tree).flexGrow)>0))tree=tree.previousElementSibling;
    const top=tree?tree.getBoundingClientRect().top:parent.top,max=Math.max(head,Math.floor(own.bottom-top-88));
    return{head,max,min:Math.min(head+56,max),cap:`max(${head}px, calc(100% - ${Math.round(top-parent.top+88+Math.max(0,parent.bottom-own.bottom))}px))`};};
  React.useLayoutEffect(()=>{if(collapsed||height==null)return;const m=limits();if(m&&m.cap!==cap)setCap(m.cap);}); // rows above may come later: re-measured each render (rare: memoized)
  React.useEffect(()=>{const box=ref.current,row=box?.firstElementChild;if(row?.dataset?.testid!=="commits-section-header")return;
    let drag=null,swallow=false;
    const down=e=>{if(!e.isPrimary||e.button!==0||e.target?.closest?.("[data-paseo-commit-actions]"))return;drag={id:e.pointerId,y:e.clientY};try{row.setPointerCapture(e.pointerId);}catch{}};
    const move=e=>{if(!drag||drag.id!==e.pointerId)return;const dy=e.clientY-drag.y;
      if(!drag.m){if(Math.abs(dy)<4)return;const shut=live.current.collapsed,m=!(shut&&dy>0)&&limits();if(!m){drag=null;return;}
        drag.m=m;drag.start=shut?m.head:box.getBoundingClientRect().height;setCap(m.cap);if(shut)live.current.onToggle?.();}
      e.preventDefault();drag.h=Math.round(Math.min(drag.m.max,Math.max(drag.m.min,drag.start-dy)));setCommitsHeight(drag.h);};
    const end=e=>{if(!drag||drag.id!==e.pointerId)return;const done=drag;drag=null;if(!done.m)return;
      if(e.type==="pointerup"){swallow=true;setTimeout(()=>{swallow=false;},0);}
      try{localStorage.setItem(COMMITS_HEIGHT,String(done.h));}catch{}};
    const click=e=>{if(swallow){swallow=false;e.stopPropagation();e.preventDefault();}};
    // the pointer on an icon: the row's pill steps aside so the icon's circle shows (no `:has(:hover)`)
    const over=e=>row.toggleAttribute("data-paseo-commits-btn-hover",!!e.target?.closest?.("[data-paseo-commit-actions] [data-paseo-icon-button]"));
    const leave=()=>row.removeAttribute("data-paseo-commits-btn-hover");
    const on=[["pointerdown",down],["pointermove",move],["pointerup",end],["pointercancel",end],["lostpointercapture",end],["pointerover",over],["pointerleave",leave],["click",click,true]];
    for(const [type,fn,capture] of on)row.addEventListener(type,fn,!!capture);
    return()=>{for(const [type,fn,capture] of on)row.removeEventListener(type,fn,!!capture);leave();};
  },[]);
  const sized=!collapsed&&height!=null;
  return jsx.jsxs(Box,{ref,dataSet:{paseoCommitsResize:"true"},style:sized?[...(Array.isArray(style)?style:[style]),{height,...cap?{maxHeight:cap}:null}]:style,children});
}
e.CommitsResizable=CommitsResizable;
// 0.21.1 left the project row's menu on right-click only: this kebab opens that menu by the menu's own state, also where that is off without a mouse, placed under the kebab. Always shown, so it always takes the press: a tap comes without a hover first.
// In a window under 600px Paseo's + is a 44px square that reaches 20px past its place: this one stands right of it, as large, in line with the other rows' last buttons.
e.ProjectKebab=function ProjectKebab({testID,style,visualStyle,hoveredStyle}){
  const {theme}=r(d[5]).useUnistyles(),{t}=r(637).useTranslation(),ref=React.useRef(null),row=React.useRef(null),menu=r(2590).useContextMenu();
  const own=!style,wide=own&&r(d[16]).useIsCompactFormFactor(),round={width:28,height:28,borderRadius:14,alignItems:"center",justifyContent:"center"};
  // While the menu opens, this button stands in for the row as its trigger: closing it gives the focus back here.
  const open=event=>{event?.stopPropagation?.();const el=ref.current;if(!el?.getBoundingClientRect)return;const b=el.getBoundingClientRect();row.current=menu.triggerRef.current;menu.triggerRef.current=el;menu.setAnchorRect({x:b.left,y:b.bottom,width:0,height:0});menu.setOpen(true);};
  React.useLayoutEffect(()=>{if(menu.open&&row.current){menu.triggerRef.current=row.current;row.current=null;}},[menu.open]);
  return jsx.jsx(View,{collapsable:false,style:wide?{marginLeft:18,marginRight:-20}:undefined,children:jsx.jsx(r(d[7]).PressHighlight,{ref,style:own?wide?{...round,width:44,height:44}:round:style,onPress:open,accessibilityLabel:t("sidebar.project.actions.menu"),testID,
    children:({hovered,pressed})=>jsx.jsx(View,{style:own?round:[visualStyle,(hovered||pressed)&&hoveredStyle],children:jsx.jsx(icons.EllipsisVertical,{size:15,color:hovered||pressed?theme.colors.foreground:theme.colors.foregroundMuted})})})});
};
// Features that are on: fast mode (yellow in Paseo) a solid icon in the text color without its stroke (the path keeps its round corners), Ultra Code (purple in Paseo) an icon in the point color.
// Codex's Flex speed (slower and cheaper; yellow in Paseo too): the outline in the text color, only its lower half solid.
const onIcons={yellow:new Map(),flex:new Map(),purple:new Map()};
e.onIcon=function onIcon(Icon,highlight,value){
 const look=highlight==="yellow"&&value==="flex"?"flex":highlight,made=onIcons[look];
 if(!made)return null;
 if(!made.has(Icon))made.set(Icon,function OnIcon(props){const {theme}=r(d[5]).useUnistyles(),{foreground,accent}=theme.colors,solid={...props,color:foreground,fill:foreground,strokeWidth:0},{size}=props;
  if(look!=="flex")return jsx.jsx(Icon,look==="yellow"?solid:{...props,color:accent});
  return jsx.jsxs(View,{style:{width:size,height:size},children:[jsx.jsx(Icon,{...props,color:foreground}),jsx.jsx(View,{style:{position:"absolute",left:0,bottom:0,width:size,height:size/2,overflow:"hidden"},children:jsx.jsx(View,{style:{position:"absolute",left:0,bottom:0},children:jsx.jsx(Icon,solid)})})]});});
 return{icon:made.get(Icon),highlight:undefined};
};
// The chat box's Speed (and a Fast that is a list): a few fixed choices need no search, and the closed control says the chosen one.
e.fixedChoices=(control,value)=>/^(service_tier|fast_mode)$/.test(control.key)?{searchable:false,accessibilityLabel:control.label+": "+(control.choices.find(choice=>choice.value===value)?.label??control.label)}:null;
// Model list: the provider (and Profiles) settings button is a ⋯ on the right of its row in the left column, beside the row, so pressing it never selects the row.
e.railRow=(row,menu)=>menu?jsx.jsxs(View,{dataSet:{paseoRailMenu:"true"},style:{position:"relative"},children:[row,jsx.jsx(View,{style:{position:"absolute",top:0,bottom:0,right:4,justifyContent:"center"},children:menu})]}):row;
e.WorkspaceDisclosure=function WorkspaceDisclosure({workspace}){
 const open=useExpanded(workspace.workspaceKey),{i18n}=r(637).useTranslation(),{theme}=r(d[5]).useUnistyles();
 const loaded=r(d[15]).useWorkspaceLayoutStore(state=>!!state.layoutByWorkspace[workspace.workspaceKey]); // open but never opened here: no chat rows that could show a status, so the circle stays
 const byStatus=r(3231).useSidebarViewStore(state=>state.groupMode==="status");
 const circle=!(open&&loaded&&!byStatus),count="sidebar-workspace-chat-count-"+workspace.workspaceKey; // the circle's number is said to screen readers, and in the hover text (read only while that is open)
 return jsx.jsx(IconAction,{describedBy:circle?count:undefined,tip:circle?jsx.jsx(ChatStatusText,{workspace}):null,children:!circle?undefined:jsx.jsx(ChatBadge,{tipped:true,workspaces:[workspace],fallback:open?jsx.jsx(icons.ChevronDown,{size:16,color:theme.colors.foregroundMuted}):undefined,testID:count}),icon:open?icons.ChevronDown:icons.ChevronRight,label:qrStr(i18n,open?"collapseWs":"expandWs"),testID:"sidebar-workspace-disclosure-"+workspace.workspaceKey,expanded:open,controls:open?"sidebar-workspace-tabs-"+workspace.workspaceKey:undefined,onPress:()=>toggleWorkspace(workspace.workspaceKey)});
};
function ChatStatusText({workspace}){const {bucket,count,members}=useChatStatus([workspace]),{i18n}=r(637).useTranslation();return bucket==="done"?null:" · "+statusCount(i18n,bucket,count)+(members.length?"\n"+qrStr(i18n,"rmbReply"):"");}
// What this build adds to a workspace's two menus in the left panel, the ⋮ and the right click: Review, Paseo's "Import session" and its list of archived agents (both as in the header's ⋮).
// Made once for both, by the right-click menu: that one holds the row with its ⋮.
const WorkspaceMenuContext=React.createContext(null);
// Paseo's sheet for it is drawn from the first opening of one of the menus on: closed, but there, it was an eighth of a row's work, in every row.
function WorkspaceImport({workspace,sheet}){
 const session=r(d[8]).useImportSession({serverId:workspace.serverId,cwd:workspace.workspaceDirectory,workspaceId:workspace.workspaceId});
 React.useLayoutEffect(()=>{sheet.open=session.open;});
 return session.sheet;
}
e.WorkspaceMenus=function WorkspaceMenus({Menu,...props}){
 const {workspace,contextMenuOpen}=props,[used,use]=React.useState(false),[sheet]=React.useState(()=>({}));
 const onReview=e.useWorkspaceReviewAction(workspace),archived=r(9966).useArchivedAgentsMenu(workspace),key=workspace.workspaceKey;
 const more=React.useMemo(()=>({onReview,onImportSession:()=>sheet.open(),pages:archived.pages,prepare:()=>use(true),
  archived:archived.trigger&&React.cloneElement(archived.trigger,{testID:"sidebar-workspace-menu-archived-agents-"+key})}),[sheet,onReview,archived,key]);
 React.useLayoutEffect(()=>{if(contextMenuOpen)use(true);},[contextMenuOpen]);
 return jsx.jsxs(WorkspaceMenuContext.Provider,{value:more,children:[jsx.jsx(Menu,{...props,more}),
   jsx.jsx(View,{style:{position:"absolute",width:0,height:0},pointerEvents:"box-none",onPointerDown:event=>event.stopPropagation(),onClick:event=>event.stopPropagation(),onKeyDown:event=>event.stopPropagation(),children:used?jsx.jsx(WorkspaceImport,{workspace,sheet}):null})]});
};
e.useWorkspaceMenu=menuOpen=>{const more=React.useContext(WorkspaceMenuContext);React.useLayoutEffect(()=>{if(menuOpen)more?.prepare();},[menuOpen,more]);return more;};
e.useMenuPages=(pages,more)=>React.useMemo(()=>more?.pages.length?[...pages,...more.pages]:pages,[pages,more]);
function ChatProviderIcon({provider,serverId,color}){
 const Icon=r(d[23]).useProviderIcon(provider??"",serverId);
 return jsx.jsx(provider?Icon:icons.MessageSquare,{size:16,color});
}
function modelIconProvider(model,fallback){
 const id=typeof model==="string"?model:typeof model?.id==="string"?model.id:"";
 if(/(?:^|[/:])(?:claude|opus|sonnet|haiku)(?:[-_.]|$)/i.test(id))return "claude";
 if(/(?:^|[/:])(?:gpt|chatgpt|codex|openai|o[1-9]\d*)(?:[-_.]|$)/i.test(id))return "codex";
 if(/(?:^|[/:])gemini(?:[-_.]|$)/i.test(id))return "gemini";
 return fallback;
}
e.modelIconProvider=modelIconProvider;
const draftLogos=new Map(),draftLogoListeners=new Set();
const logoKey=(serverId,draftId)=>JSON.stringify([serverId,draftId]);
function publishDraftLogo(key,value){if(draftLogos.get(key)===value)return;draftLogos.set(key,value);for(const listener of draftLogoListeners)listener();}
e.useDraftLogo=function({serverId,draftId,provider,modelId,configuredModel}){
 const value=modelIconProvider(modelId,modelIconProvider(configuredModel,provider)),key=logoKey(serverId,draftId);
 React.useEffect(()=>{if(!serverId||!draftId)return;publishDraftLogo(key,value);return()=>queueMicrotask(()=>{
  const layouts=r(d[15]).useWorkspaceLayoutStore.getState().layoutByWorkspace??{};
  const retained=Object.entries(layouts).some(([workspaceKey,layout])=>workspaceKey.startsWith(serverId+":")&&r(d[15]).collectAllTabs(layout.root).some(tab=>tab.target.kind==="draft"&&tab.target.draftId===draftId));
  if(!retained&&draftLogos.get(key)===value){draftLogos.delete(key);for(const listener of draftLogoListeners)listener();}
 });},[serverId,draftId,key,value]);
};
e.useDraftLogoProvider=function(serverId,draftId,fallback){const key=logoKey(serverId,draftId);return React.useSyncExternalStore(listener=>{draftLogoListeners.add(listener);return()=>draftLogoListeners.delete(listener);},()=>draftLogos.get(key)??fallback,()=>fallback);};
// A terminal that starts, or failed to, is known to its workspace's screen only (0.23): a tab in there lends the screen's model to the same workspace's rows in the left list.
const lentModels=[],modelListeners=new Set(),tellModels=()=>{for(const listener of modelListeners)listener();};
e.useTabModel=function(model,{serverId,workspaceId}){
 const key=serverId+"\n"+workspaceId;
 React.useEffect(()=>{if(!model)return;const lent={key,model};lentModels.push(lent);tellModels();return()=>{lentModels.splice(lentModels.indexOf(lent),1);tellModels();};},[model,key]);
 return React.useSyncExternalStore(listener=>{modelListeners.add(listener);return()=>modelListeners.delete(listener);},()=>model??lentModels.find(lent=>lent.key===key)?.model??null,()=>model);
};
const terminalLogos=new Map(),terminalLogoListeners=new Set();
const terminalLogoKey=(serverId,id)=>"paseo-terminal-logo:"+JSON.stringify([serverId,id]);
function terminalProfileModel(profile){const args=profile?.args??[];for(let i=0;i<args.length;i++){if(args[i]==="--model"||args[i]==="-m")return args[i+1];if(typeof args[i]==="string"&&/^(?:--model|-m)=/.test(args[i]))return args[i].slice(args[i].indexOf("=")+1);}return null;}
e.terminalProfileModel=terminalProfileModel;
e.rememberTerminalLogo=function(serverId,id,profile,icon){if(!profile||!icon||!serverId||!id)return;const value=modelIconProvider(terminalProfileModel(profile),icon);if(!value)return;const key=terminalLogoKey(serverId,id);terminalLogos.set(key,value);try{localStorage.setItem(key,value);}catch{}for(const listener of terminalLogoListeners)listener();};
e.useTerminalLogoProvider=function(serverId,id,name){const key=terminalLogoKey(serverId,id),known={codex:"codex",claudecode:"claude",claude:"claude",antigravity:"antigravity",agy:"antigravity",opencode:"opencode",gemini:"gemini",geminicli:"gemini",pi:"pi",kiro:"kiro",copilot:"copilot"},fallback=known[String(name??"").trim().toLowerCase().replace(/[ _-]+/g,"")];
 const read=()=>{if(terminalLogos.has(key))return terminalLogos.get(key);try{return localStorage.getItem(key)??fallback;}catch{return fallback;}};
 React.useEffect(()=>()=>queueMicrotask(()=>{const layouts=r(d[15]).useWorkspaceLayoutStore.getState().layoutByWorkspace??{};const retained=Object.entries(layouts).some(([workspaceKey,layout])=>workspaceKey.startsWith(serverId+":")&&r(d[15]).collectAllTabs(layout.root).some(tab=>tab.target.kind==="terminal"&&tab.target.terminalId===id));if(!retained){terminalLogos.delete(key);try{localStorage.removeItem(key);}catch{}for(const listener of terminalLogoListeners)listener();}}),[serverId,id,key]);
 return React.useSyncExternalStore(listener=>{terminalLogoListeners.add(listener);return()=>terminalLogoListeners.delete(listener);},read,()=>fallback);
};

e.ChatProviderIcon=ChatProviderIcon;
e.MenuActionIcon=function({icon:Icon,size=16}){const {theme}=r(d[5]).useUnistyles();return jsx.jsx(Icon,{size,color:theme.colors.foregroundMuted});};
e.CloseChatButton=function({workspace,tabId}){const [pending,setPending]=React.useState(false);const toast=r(d[10]).useToast(),{i18n}=r(637).useTranslation();return jsx.jsx(IconAction,{icon:icons.X,size:28,label:qrStr(i18n,"closeChat"),testID:"sidebar-close-chat-"+tabId,disabled:pending,onPress:async()=>{setPending(true);try{await r(d[24]).closeWorkspaceTab(workspace.workspaceKey,tabId);}catch(error){toast.error(error.message);}finally{setPending(false);}}});};
function workspaceTabs(agents,layout,i18n,gone){
 const byId=new Map(agents.map(agent=>[agent.id,agent]));
 return (layout?r(d[15]).collectAllTabs(layout.root):[]).map(tab=>{const target=tab.target,draft=target.kind==="draft",id=draft?target.draftId:target.kind==="agent"?target.agentId:target.kind==="terminal"?target.terminalId:tab.tabId,agent=target.kind==="agent"?byId.get(id):undefined,missing=target.kind==="agent"&&!agent?gone?.get(id):undefined;
 return {key:tab.tabId,id,tabId:tab.tabId,draft,provider:agent?.provider??target.setup?.provider,missing,label:agent?.title?.trim()||agent?.provider||missing||qrStr(i18n,draft?"newChat":target.kind==="terminal"?"terminal":"chat"),agent,nativeTab:{key:tab.tabId,tabId:tab.tabId,kind:target.kind,target,state:tab.state}};});
}
e.workspaceTabs=workspaceTabs;
// Paseo's useAggregatedAgents copies, compares and sorts every chat at each change of its host store, also at each ping, and redraws whoever calls it.
// With one call per badge, 60 workspaces and 217 chats blocked the page for 200 ms every 12 s. So the first part on screen that needs the chats
// draws the one reader beside it, which shares them by workspace; when that part leaves, the next one does. The others redraw only at a change.
const agentReaders=[],agentListeners=new Set();let agentsByWorkspace=new Map();
const onAgents=listener=>{agentListeners.add(listener);return()=>agentListeners.delete(listener);},readAgents=()=>agentsByWorkspace;
function useAgentsByWorkspace(){return React.useSyncExternalStore(onAgents,readAgents,readAgents);}
function AgentReader(){
 const {agents}=r(d[17]).useAggregatedAgents({demand:true,includeArchived:true});
 React.useLayoutEffect(()=>{
  const m=new Map();for(const agent of agents){const k=agent.serverId+"\n"+agent.workspaceId;let list=m.get(k);if(!list)m.set(k,list=[]);list.push(agent);}
  agentsByWorkspace=m;for(const listener of [...agentListeners])listener();
 },[agents]);
 return null;
}
/** Draws `Part`, a component that calls useAgentsByWorkspace. */
function withAgents(Part,props){
 const [me]=React.useState(()=>({})),[,redraw]=React.useState(0);
 React.useLayoutEffect(()=>{
  me.redraw=()=>redraw(n=>n+1);if(agentReaders.push(me)===1)me.redraw();
  return()=>{const led=agentReaders[0]===me;agentReaders.splice(agentReaders.indexOf(me),1);if(led)agentReaders[0]?.redraw();};
 },[me]);
 return jsx.jsxs(jsx.Fragment,{children:[jsx.jsx(Part,props),agentReaders[0]===me?jsx.jsx(AgentReader,{}):null]});
}
function useWorkspaceChats(workspace){
 const byWorkspace=useAgentsByWorkspace(),{t,i18n}=r(637).useTranslation();
 const layout=r(d[15]).useWorkspaceLayoutStore(state=>state.layoutByWorkspace[workspace.workspaceKey]);
 const own=byWorkspace.get(workspace.serverId+"\n"+workspace.workspaceId)??NONE;
 const explorer=r(d[15]).useWorkspaceLayoutStore(state=>r(d[15]).selectExplorerSidebarPaneId(state,workspace.workspaceKey));
 const main=layout?r(d[15]).resolveMainSplitTree(layout.root,explorer):null,mainLayout=main?{...layout,root:main}:null;
 // A kept chat tab whose agent the host has neither as active nor in its details (archived, deleted, another device: it cannot tell).
 // Paseo would draw a blank Codex chat there: "Loading…" until the host's list has loaded, then a neutral "Chat unavailable".
 const ids=mainLayout?r(d[15]).collectAllTabs(mainLayout.root).flatMap(tab=>tab.target.kind==="agent"?[tab.target.agentId]:[]):NONE;
 const goneKey=r(663).useSessionStore(state=>{const s=state.sessions?.[workspace.serverId],gone=ids.filter(id=>!(s?.agents?.get(id)??s?.agentDetails?.get(id)));return gone.length?(s?.hasHydratedAgents?"+":"-")+gone.join("\n"):"";});
 const goneLabel=goneKey[0]==="+"?qrStr(i18n,"chatGone"):t("workspace.tabs.loading"),gone=goneKey?new Map(goneKey.slice(1).split("\n").map(id=>[id,goneLabel])):null;
 return {layout:mainLayout,unloaded:!layout,tabs:workspaceTabs(own,mainLayout,i18n,gone)};
}
function useChatStatus(workspaces){
 const byWorkspace=useAgentsByWorkspace();
 // Only its own workspaces' tabs: with everybody's, each click on a tab drew every badge of the panel again (60 workspaces: 120 of them).
 const store=r(d[15]).useWorkspaceLayoutStore,same=React.useRef(NONE);
 const layouts=store(state=>{const next=workspaces.map(w=>state.layoutByWorkspace[w.workspaceKey]);return next.length===same.current.length&&next.every((x,i)=>x===same.current[i])?same.current:same.current=next;});
 const permSig=r(663).useSessionStore(state=>{const ids=[];for(const sid of Object.keys(state.sessions??{}))for(const p of state.sessions[sid]?.pendingPermissions?.values?.()??[])ids.push(sid+"\t"+p.agentId);return ids.length?ids.sort().join("\n"):"";});
 // The host's own word for each workspace: it also knows of agents that run in a terminal, which are no chats.
 const hostSig=r(663).useSessionStore(state=>workspaces.map(w=>w.statusBucket??state.sessions?.[w.serverId]?.workspaces?.get(w.workspaceId)?.status??"").join("\t"));
 const wsSig=workspaces.map(w=>w.serverId+"\n"+w.workspaceId+"\n"+w.workspaceKey).join("\t");
 const ws=React.useRef(workspaces);ws.current=workspaces;
 const result=React.useMemo(()=>{
  const permSet=permSig?new Set(permSig.split("\n")):null;
  const bucketOf=agent=>permSet?.has(agent.serverId+"\t"+agent.id)?"needs_input":r(d[22]).deriveSidebarStateBucket(agent);
  const buckets=[],members=[],each=[],host=hostSig.split("\t"),order=["needs_input","failed","running","waiting","attention"];
  const top=list=>order.find(b=>list.includes(b))??"done";
  for(const [i,workspace] of ws.current.entries()){const layout=layouts[i],start=buckets.length;
   // Where that is more urgent than the workspace's chats, it counts as one more of them.
   const close=()=>{const more=top([host[i],...buckets.slice(start)]);if(more!==top(buckets.slice(start))){buckets.push(more);members.push(null);}const own=buckets.slice(start),b=top(own);each.push({bucket:b,count:own.filter(x=>x===b).length});};
   const all=byWorkspace.get(workspace.serverId+"\n"+workspace.workspaceId)??NONE;
   const wsAgents=all.filter(agent=>!agent.archivedAt&&!agent.background);
   // Never opened here, so no saved layout: count live top-level agents plus waiting subagents.
   if(!layout){for(const agent of wsAgents){const b=bucketOf(agent);if(!agent.parentAgentId||b==="needs_input"){buckets.push(b);members.push(agent);}}close();continue;}
   const main=r(d[15]).resolveMainSplitTree(layout.root,r(d[15]).selectExplorerSidebarPaneId(store.getState(),workspace.workspaceKey));
   const tabs=workspaceTabs(all,main?{...layout,root:main}:null);
   const seen=new Set();
   for(const tab of tabs)if(tab.agent&&!tab.agent.background){seen.add(tab.agent.id);buckets.push(bucketOf(tab.agent));members.push(tab.agent);}
   // Bubble waiting (needs_input) subagents into collapsed workspace/project badges.
   for(const agent of wsAgents)if(agent.parentAgentId&&!seen.has(agent.id)&&bucketOf(agent)==="needs_input"){buckets.push("needs_input");members.push(agent);}
   close();}
  // Most urgent child wins: stopped (orange) > working (blue) > completed (green) > idle.
  const bucket=top(buckets);
  return {each,count:buckets.filter(b=>b===bucket).length,bucket,members:members.filter((x,i)=>x&&buckets[i]===bucket)};
 },[byWorkspace,layouts,permSig,hostSig,wsSig,store]);
 return result;
}
const STATUS_NAME={needs_input:["needsInput","Needs input"],failed:["failed","Failed"],running:["working","Working"],waiting:["waiting","Waiting"],attention:["readyToReview","Ready to review"],done:["done","Done"]};
const statusName=(i18n,bucket)=>{const [key,defaultValue]=STATUS_NAME[bucket]??STATUS_NAME.done;return i18n.t("sidebar.statusBucket."+key,{defaultValue});}; // Paseo's own names, as on its rows
const statusCount=(i18n,bucket,count)=>statusName(i18n,bucket)+": "+count;
// `mark`: another plugin's count in the status color, without a status' name, check or movement; `label`: that plugin's words for it.
function BucketBadge({bucket,count,testID,mark,label}){
 const {theme}=r(d[5]).useUnistyles(),{i18n}=r(637).useTranslation();
 const color=statusInk(bucket,theme),own=mark==null;
 // All children finished: a green check replaces the count. Running: the badge slides back inside the shimmer box (see sweep).
 const badge=jsx.jsxs(View,{testID,nativeID:testID,accessibilityLabel:own?statusCount(i18n,bucket,count):label??mark,dataSet:{...(own&&{paseoStatus:bucket}),paseoStatusBadge:"true",...(own&&bucket==="running"&&SWEEP_BOX)},style:{minWidth:16,height:16,paddingHorizontal:3,borderRadius:8,alignItems:"center",justifyContent:"center",position:"relative"},
  children:[jsx.jsx(View,{pointerEvents:"none",style:{position:"absolute",top:0,right:0,bottom:0,left:0,borderRadius:8,backgroundColor:color,opacity:theme.colors.inkFailed?1:.8}}),own&&bucket==="attention"?jsx.jsx(View,{style:{position:"relative",transform:[{translateX:-.33},{translateY:.67}]},children:jsx.jsx(icons.Check,{size:10,strokeWidth:3.5,color:theme.colors.surfaceSidebar})}):jsx.jsx(Text,{numberOfLines:1,style:{position:"relative",fontSize:ui(10),lineHeight:ui(12,12),fontWeight:"600",color:theme.colors.surfaceSidebar},children:mark??(count>99?"99+":String(count))})]});
 return bucket==="running"?jsx.jsx(View,{dataSet:{paseoSweep:"true"},children:jsx.jsx(View,{dataSet:SWEEP_BOX,children:badge})}):badge;
}
e.BucketBadge=BucketBadge;
// Header of a status group: the sum of the numbers in the circles under it; "Done" has none, there it counts the workspaces.
e.StatusGroupBadge=function StatusGroupBadge(props){return withAgents(StatusGroupCount,props);};
function StatusGroupCount({bucket,workspaces}){
 const {each}=useChatStatus(workspaces);
 return jsx.jsx(BucketBadge,{bucket,count:each.reduce((sum,own)=>own.bucket==="done"?sum+(bucket==="done"?1:0):sum+own.count,0),testID:"sidebar-status-count-"+bucket});
}
// What a right click does, as the browser's hover text: on marks that have none of ours (a long list has hundreds).
const rmbHint=i18n=>({onPointerEnter:event=>{event.currentTarget.title=qrStr(i18n,"rmbReply");}});
function ChatBadge(props){return withAgents(ChatCount,props);}
function ChatCount({workspaces,testID,fallback,tipped}){
 const status=useChatStatus(workspaces??[]),{theme}=r(d[5]).useUnistyles(),{i18n}=r(637).useTranslation(),{bucket,count}=status;if(!workspaces||bucket==="done")return fallback??jsx.jsx(icons.ChevronRight,{size:16,color:theme.colors.foregroundMuted});
 const target=status.members[0]??null;
 const badge=jsx.jsx(BucketBadge,{bucket,count,testID});
 return target?jsx.jsx(View,{style:{width:24,height:24,alignItems:"center",justifyContent:"center"},onContextMenu:event=>{event?.preventDefault?.();event?.stopPropagation?.();focusQuickReply({serverId:target.serverId,agentId:target.id});},...(!tipped&&rmbHint(i18n)),children:badge}):badge;
}
e.FolderIcon=function FolderIcon({open}){const {theme}=r(d[5]).useUnistyles();return jsx.jsx(open?icons.FolderOpen:icons.Folder,{size:16,color:theme.colors.foregroundMuted});};
e.ChatBadge=ChatBadge;
// 0.22 projects and status groups share one header. The projection supplies all rows, even when folded.
e.HeaderMark=function HeaderMark({fold,collapsed,mark,children}){
 const compact=r(d[16]).useIsCompactFormFactor();
 if(compact)return children;
 const badge=!mark.workspaces||children?.props?.isArchiving?children // "No project": its own icon, in the column of the others; a project that is being removed: Paseo's spinner
  :fold.kind==="project"
  ?collapsed?jsx.jsx(ChatBadge,{workspaces:mark.workspaces,testID:"sidebar-project-chat-count-"+fold.viewKey,fallback:jsx.jsx(e.FolderIcon,{open:false})}):jsx.jsx(e.FolderIcon,{open:true})
  :jsx.jsx(e.StatusGroupBadge,{bucket:mark.bucket,workspaces:mark.workspaces});
 return jsx.jsx(View,{dataSet:{paseoRowHoverIcon:"true"},style:{width:24,height:24,alignItems:"center",justifyContent:"center",flexShrink:0},children:badge});
};
// The row's own marks and other plugins' badges stand on a second line, under the name and as wide as the row (WorkspaceRowActions, its last box); a phone keeps them where Paseo has them.
// Where the list has no project headings (pinned, by status, no grouping), the project's name comes first: Paseo's row says it with the project's icon, ours has the arrow there.
function RowProject({name}){
 const {theme}=r(d[5]).useUnistyles();
 return r(3962).useSidebarRowItems().project?null:jsx.jsx(Text,{testID:"sidebar-workspace-project-name",numberOfLines:1,style:{fontSize:theme.fontSize.sm,lineHeight:ui(16),color:theme.colors.foregroundMuted},children:name});
}
function rowMarks(meta,style,compact){const name=meta.props.projectName;return jsx.jsxs(View,{dataSet:compact?undefined:{paseoWorkspaceBadges:"true"},style:compact?[style,{flexDirection:"row",flexWrap:"wrap",columnGap:8}]:style,children:[name?jsx.jsx(RowProject,{name}):null,meta]});}
e.WorkspaceRowMeta=function WorkspaceRowMeta({style,children}){return r(d[16]).useIsCompactFormFactor()?rowMarks(children,style,true):null;};
// The time or diff: as wide as its text, before the two buttons; hidden it keeps its room, so nothing moves when Archive comes in its place.
e.WorkspaceTrailingValue=function WorkspaceTrailingValue({style,children,hidden}){
 const compact=r(d[16]).useIsCompactFormFactor();
 return jsx.jsx(View,compact?{testID:"sidebar-workspace-trailing-base",style,children}:{testID:"sidebar-workspace-trailing-base",pointerEvents:"none","aria-hidden":hidden,style:[style,{minHeight:28,paddingEnd:60,alignItems:"flex-end",justifyContent:"center"}],children});
};
e.WorkspaceActionTrack=function WorkspaceActionTrack({workspace,visible,pending=false,style,archive,menu}){
 const compact=r(d[16]).useIsCompactFormFactor(),{i18n}=r(637).useTranslation();
 if(compact||!workspace)return pending||visible&&menu?jsx.jsxs(View,{testID:pending?"workspace-archive-pending-indicator":undefined,style,children:pending?menu:[archive,menu]}):null;
 const cell={width:28,minWidth:28,height:28,alignItems:"center",justifyContent:"center",flexShrink:0};
 return jsx.jsxs(View,{testID:pending?"workspace-archive-pending-indicator":undefined,dataSet:{paseoWorkspaceOverlay:"true"},style:[style,{height:28,flexDirection:"row",alignItems:"center",justifyContent:"flex-end",gap:2}],children:[
  jsx.jsx(View,{dataSet:{paseoWorkspaceActionCell:"archive"},style:cell,children:visible&&!pending?archive:null}),
  jsx.jsx(View,{dataSet:{paseoWorkspaceActionCell:"new-chat"},style:cell,children:(visible||pending)&&jsx.jsx(IconAction,{icon:icons.Plus,size:28,label:qrStr(i18n,"newChat"),testID:"sidebar-new-agent-"+workspace.workspaceKey,disabled:pending,onPress:()=>r(d[18]).navigateToWorkspace({serverId:workspace.serverId,workspaceId:workspace.workspaceId,target:{kind:"draft",draftId:r(d[20]).generateDraftId()}})})}),
  jsx.jsx(View,{dataSet:{paseoWorkspaceActionCell:"menu"},style:cell,children:pending||visible?menu:null})]});
};
// Not "sidebar-workspace-row-…": themes of other plugins style every mark that starts so as a row.
e.WorkspaceRowActions=function WorkspaceRowActions({workspace,children,style,meta,metaStyle}){
 const compact=r(d[16]).useIsCompactFormFactor(),key=workspace.workspaceKey,waiting=r(3962).useSidebarRowItems().waitingCount&&workspace.waitingOn>0,mark=useFolded(key)&&waiting;
 if(compact)return children?jsx.jsx(View,{style,children}):null;
 return jsx.jsxs(jsx.Fragment,{children:[jsx.jsxs(View,{testID:"sidebar-row-actions-"+key,dataSet:mark?{paseoWorkspaceWaiting:"true"}:undefined,style:[style,{position:"relative",minWidth:58,height:28,padding:0,margin:0}],children:[children,mark?jsx.jsx(e.WorkspaceShellCount,{button:true,workspaceKey:key,count:workspace.waitingOn,testID:"sidebar-workspace-waiting-count-"+key}):null]}),
  rowMarks(meta,metaStyle)]});
};

e.useWorkspaceReviewAction=function useWorkspaceReviewAction({serverId,workspaceId,workspaceKey}){
 const toast=r(d[10]).useToast(),compact=r(d[16]).useIsCompactFormFactor();
 const review=React.useCallback(()=>{
  const state=r(d[15]).useWorkspaceLayoutStore.getState,arrange=()=>state().arrangeReviewLayout(workspaceKey),open=()=>r(d[18]).navigateToWorkspace({serverId,workspaceId}),fail=error=>toast.error(r(990004).layoutError(error,"openReviewErr"));
  try{if(state().layoutByWorkspace[workspaceKey]){arrange();open();return;}open();}catch(error){fail(error);return;}
  // Not opened since Paseo's start: it has no layout to arrange until it is on the page with its tabs.
  const end=Date.now()+1e4,soon=()=>setTimeout(()=>{try{arrange();}catch(error){if(Date.now()<end)soon();else fail(error);}},150);soon();
 },[serverId,workspaceId,workspaceKey,toast]);
 return compact||!r(d[15]).useWorkspaceLayoutStore.getState().arrangeReviewLayout?undefined:review;
};
// Opens the native pane-tab context menu (anchored at the event point) for a chat; calls fallback when the tab is not mounted.
function openChatTabMenu(tabId,x,y,open){if(typeof document==="undefined")return;const sel='[data-testid="workspace-tab-'+String(tabId).replace(/["\\]/g,"\\$&")+'"]';const find=()=>[...document.querySelectorAll(sel)].find(el=>{const b=el.getBoundingClientRect();return b.width>0&&b.height>0;});const fire=el=>el.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:x,clientY:y,screenX:x,screenY:y,button:2,buttons:2,view:window}));const el=find();if(el){fire(el);setTimeout(()=>el.dispatchEvent(new PointerEvent("pointerout",{bubbles:true,pointerType:"mouse"})));return;}open();} // the menu marks its tab as hovered, and the pointer is not there to leave it
// Sidebar-owned copy of the native pane-tab menu (same entries, labels, icons, callbacks) for chats whose pane tab is not mounted; close-left/right/others follow sidebar order.
const menuIcon=key=>({copy:icons.Copy,"rotate-cw":icons.RotateCw,"arrow-left-to-line":icons.ArrowLeftToLine,"arrow-right-to-line":icons.ArrowRightToLine,"copy-x":icons.CopyX,pencil:icons.Pencil,x:icons.X})[key]; // read on use: a missing icon cuts only this menu
function ChatMenuAnchor({req,setOpen}){const ctx=r(2590).useContextMenu();React.useEffect(()=>{ctx.setAnchorRect({x:req.x,y:req.y,width:0,height:0});setOpen(true);},[req.seq]);return null;}
// Paseo's own rename hook is gone from 0.23 on (its state moved into the workspace screen's model); the dialog is still there.
function useTabRename(client,serverId,qc,termKey,t){
 const [renamingTab,setRenaming]=React.useState(null);
 return {renamingTab,close:()=>setRenaming(null),
  open:tab=>{const kind=tab.target.kind,id=kind==="terminal"?tab.target.terminalId:kind==="agent"?tab.target.agentId:null;if(!id)return;
   const now=kind==="terminal"?qc.getQueryData(termKey)?.terminals?.find(x=>x.id===id):r(663).useSessionStore.getState().sessions[serverId]?.agents?.get(id);
   setRenaming({kind,id,currentTitle:now?.title??(kind==="terminal"?now?.name:null)??""});},
  submit:async text=>{if(!renamingTab)return;if(!client)throw new Error(t("workspace.terminal.hostDisconnected"));
   const {kind,id}=renamingTab,name=text.trim();
   if(kind==="terminal"){const result=await client.renameTerminal({terminalId:id,title:name});if(!result.success)throw new Error(result.error??"Failed to rename terminal");return void qc.invalidateQueries({queryKey:termKey});}
   await client.updateAgent(id,{name});for(const list of ["sidebarAgentsList","allAgents"])qc.invalidateQueries({queryKey:[list,serverId]});}};
}
function ChatRowMenu({workspace,tabs,req}){
 const serverId=workspace.serverId,key=workspace.workspaceKey,{t}=r(637).useTranslation(),toast=r(d[10]).useToast(),{theme}=r(d[5]).useUnistyles();
 const client=r(448).useHostRuntimeClient(serverId),connected=r(448).useHostRuntimeIsConnected(serverId),qc=r(708).useQueryClient();
 const termKey=r(2221).buildTerminalsQueryKey(serverId,workspace.workspaceDirectory??null,workspace.workspaceId);
 const rn=useTabRename(client,serverId,qc,termKey,t);
 const [open,setOpen]=React.useState(false);
 const tabId=req.tab.tabId,idx=Math.max(0,tabs.findIndex(x=>x.tabId===tabId));
 const fail=error=>toast.error(error instanceof Error?error.message:String(error));
 const copy=async(text,label)=>{try{await navigator.clipboard.writeText(text);toast.copied(t(label));}catch{toast.error(t("workspace.tabs.toasts.copyFailed"));}};
 const closeMany=async(ids,dir)=>{if(!ids.length)return;try{await r(2229).closeWorkspaceTabs(key,ids,dir);}catch(error){fail(error);}};
 const labels=Object.fromEntries(Object.keys(r(4183).DEFAULT_WORKSPACE_TAB_MENU_LABELS).map(k=>[k,t("workspace.tabs.menu."+k)]));
 const entries=r(4183).buildWorkspaceTabMenuEntries({surface:"desktop",tab:req.tab.nativeTab,index:idx,tabCount:tabs.length,menuTestIDBase:"sidebar-tab-context-"+tabId,labels,
  onCopyResumeCommand:id=>{const agent=r(663).useSessionStore.getState().sessions[serverId]?.agents?.get(id)??null,sid=agent?.runtimeInfo?.sessionId??agent?.persistence?.sessionId??null;if(!agent||!sid)return void toast.error(t("workspace.tabs.toasts.resumeIdUnavailable"));const cmd=r(4172).buildProviderCommand({provider:agent.provider,id:"resume",sessionId:sid})??null;cmd?copy(cmd,"workspace.tabs.toasts.resumeCommandCopiedLabel"):toast.error(t("workspace.tabs.toasts.resumeCommandUnavailable"));},
  onCopyAgentId:id=>copy(id,"workspace.tabs.toasts.agentIdCopiedLabel"),
  onCopyTerminalId:id=>copy(id,"workspace.tabs.toasts.terminalIdCopiedLabel"),
  onReloadAgent:async id=>{if(!client||!connected)return void toast.error(t("workspace.terminal.hostDisconnected"));toast.show(t("workspace.tabs.toasts.reloadingAgent"),{durationMs:null});try{const res=await client.refreshAgent(id),cur=r(663).useSessionStore.getState().sessions[serverId]?.agentTimelineCursor?.get(id);const runtime=r(448).getHostRuntimeStore();/* 0.23.0: the latest rows replace what the chat has loaded */await(runtime.replaceAgentTimeline?runtime.replaceAgentTimeline(serverId,id):runtime.fetchAgentTimeline(serverId,id,{...r(2847).planTimelineTailFetch(),...cur?{cursor:{epoch:cur.epoch,seq:cur.endSeq}}:{}}));res?.historyDiverged?toast.show(t("workspace.tabs.toasts.reloadedAgentHistoryDiverged"),{variant:"warning"}):toast.show(t("workspace.tabs.toasts.reloadedAgent"),{variant:"success"});}catch(error){toast.error(error instanceof Error?error.message:t("workspace.tabs.toasts.failedToReloadAgent"));}},
  onRenameTab:rn.open,
  onCloseTab:async id=>{try{await r(2229).closeWorkspaceTab(key,id);}catch(error){fail(error);}},
  onCloseTabsBefore:()=>closeMany(tabs.slice(0,idx).map(x=>x.tabId),"left"),
  onCloseTabsAfter:()=>closeMany(tabs.slice(idx+1).map(x=>x.tabId),"right"),
  onCloseOtherTabs:()=>closeMany(tabs.filter(x=>x.tabId!==tabId).map(x=>x.tabId),"others")});
 const cm=r(2590),muted=theme.colors.foregroundMuted;
 return jsx.jsxs(React.Fragment,{children:[
  jsx.jsxs(cm.ContextMenu,{open,onOpenChange:setOpen,children:[jsx.jsx(ChatMenuAnchor,{req,setOpen}),jsx.jsx(cm.ContextMenuContent,{align:"start",minWidth:220,testID:"sidebar-tab-context-"+tabId,children:entries.map(en=>en.kind==="separator"?jsx.jsx(cm.ContextMenuSeparator,{},en.key):en.kind!=="item"?null:jsx.jsx(cm.ContextMenuItem,{testID:en.testID,disabled:en.disabled,destructive:en.destructive,onSelect:en.onSelect,tooltip:en.tooltip,leading:menuIcon(en.icon)?jsx.jsx(menuIcon(en.icon),{size:16,color:muted}):undefined,trailing:en.hint?jsx.jsx(Text,{style:{color:muted,fontSize:theme.fontSize.sm},children:en.hint}):undefined,children:en.label},en.key))})]}),
  jsx.jsx(r(4170).WorkspaceTabRenameModal,{renamingTab:rn.renamingTab,onSubmit:rn.submit,onClose:rn.close})]});
}

const closeDrawer=()=>r(2038).usePanelStore.getState().showMobileAgent();
function paneOf(node,tabId){if(!node)return null;if(node.kind==="pane")return node.pane?.tabs?.some(t=>t.tabId===tabId)?node.pane:null;for(const child of node.group?.children??[]){const pane=paneOf(child,tabId);if(pane)return pane;}return null;}
// Drag a chat by its name to another place among its pane's tabs: the order the tabs row and this list share, which Paseo keeps. A press that moves less than 4 px is a click.
function useChatDrag(workspace,layout,tabs){
 const ref=React.useRef({droppedAt:0,stop:null});
 React.useEffect(()=>()=>ref.current.stop?.(),[]);
 const onPointerDown=event=>{
  const ne=event?.nativeEvent??event;
  if(ne?.button!==0||ne.pointerType==="touch"||!ne.target?.closest?.('[data-paseo-chat-name]')||!layout||typeof document==="undefined")return;
  const row=ne.target.closest('[data-testid^="sidebar-conversation-row-"]'),tab=tabs.find(t=>row?.getAttribute("data-testid")==="sidebar-conversation-row-"+workspace.workspaceKey+"-"+t.key);if(!row||!tab)return;
  const pane=paneOf(layout.root,tab.tabId);if(!pane?.id)return;
  const own=new Set(pane.tabs.map(t=>t.tabId)),list=row.parentElement;
  const rows=tabs.filter(t=>own.has(t.tabId)).map(t=>({tabId:t.tabId,el:[...list.children].find(el=>el.getAttribute("data-testid")==="sidebar-conversation-row-"+workspace.workspaceKey+"-"+t.key)})).filter(x=>x.el);
  const from=rows.findIndex(x=>x.el===row);if(from<0||rows.length<2)return;
  const startX=ne.clientX,startY=ne.clientY,h=row.getBoundingClientRect().height,mids=rows.map(x=>{const b=x.el.getBoundingClientRect();return b.top+b.height/2;});
  let to=from,active=false;
  // Over the whole window while dragging: the grabbing cursor everywhere, without restyling every element.
  const surface=document.createElement("div");surface.setAttribute("data-paseo-drag-surface","");surface.style.cssText="position:fixed;inset:0;z-index:2147483647;cursor:grabbing";
  const noSelect=e=>e.preventDefault();
  const place=dy=>{const y=mids[from]+dy;to=rows.filter((_,i)=>i!==from&&mids[i]<y).length;
   rows.forEach((x,i)=>{const shift=i===from?Math.max(mids[0]-mids[from],Math.min(mids[rows.length-1]-mids[from],dy)):from<to&&i>from&&i<=to?-h:to<from&&i>=to&&i<from?h:0;x.el.style.transform=shift?"translateY("+shift+"px)":"";});};
  const stop=()=>{document.removeEventListener("pointermove",move,true);document.removeEventListener("pointerup",up,true);document.removeEventListener("pointercancel",stop,true);document.removeEventListener("keydown",key,true);document.removeEventListener("selectstart",noSelect,true);window.removeEventListener("blur",stop);
   for(const x of rows){x.el.style.transform="";x.el.removeAttribute("data-paseo-chat-drag");}surface.remove();ref.current.stop=null;};
  const move=e=>{if(!(e.buttons&1)){stop();return;} // released where the page could not see it
   const dx=e.clientX-startX,dy=e.clientY-startY;
   if(!active){if(Math.abs(dy)<4&&Math.abs(dx)<4)return;active=true;row.setAttribute("data-paseo-chat-drag","moving");for(const x of rows)if(x.el!==row)x.el.setAttribute("data-paseo-chat-drag","shift");document.body.append(surface);}
   e.preventDefault();place(dy);};
  const up=()=>{const moved=active,target=to;stop();if(!moved)return;ref.current.droppedAt=Date.now();if(target===from)return;
   const ids=rows.map(x=>x.tabId),[id]=ids.splice(from,1);ids.splice(target,0,id);
   const order=[...ids,...pane.tabs.map(t=>t.tabId).filter(x=>!ids.includes(x))];
   r(d[15]).useWorkspaceLayoutStore.getState().reorderTabsInPane?.(workspace.workspaceKey,pane.id,order);};
  const key=e=>{if(e.key==="Escape"&&active){e.preventDefault();e.stopPropagation();active=false;stop();}};
  ref.current.stop?.();ref.current.stop=stop;
  document.addEventListener("pointermove",move,true);document.addEventListener("pointerup",up,true);document.addEventListener("pointercancel",stop,true);document.addEventListener("keydown",key,true);document.addEventListener("selectstart",noSelect,true);
  window.addEventListener("blur",stop); // not capturing: only the window's own blur, not that of a field in it
 };
 return {onPointerDown,dropped:()=>Date.now()-ref.current.droppedAt<400};
}
// Folded, a workspace draws none of its chats and listens to nothing for them.
e.WorkspaceTabs=function WorkspaceTabs(props){return useExpanded(props.workspace.workspaceKey)?jsx.jsx(OpenChatRows,props):null;};
function OpenChatRows(props){return withAgents(ChatRows,props);}
function ChatRows({workspace}){
 const ref=React.useMemo(()=>({serverId:workspace.serverId,workspaceId:workspace.workspaceId,key:workspace.workspaceKey}),[workspace.serverId,workspace.workspaceId,workspace.workspaceKey]);
 const compact=r(d[16]).useIsCompactFormFactor(),surface=usePanelSurface(),{theme}=r(d[5]).useUnistyles(),{i18n}=r(637).useTranslation();
 const {tabs,layout,unloaded}=useWorkspaceChats(workspace),active=r(d[18]).useActiveWorkspaceSelection(),[menuReq,setMenuReq]=React.useState(null);
 const drag=useChatDrag(workspace,layout,tabs),rows=React.useRef(null);
 if(unloaded)return jsx.jsx(r(d[7]).PressHighlight,{testID:"sidebar-load-conversations-"+workspace.workspaceKey,accessibilityRole:"button",onPress:()=>{r(d[18]).navigateToWorkspace({serverId:workspace.serverId,workspaceId:workspace.workspaceId});if(compact)closeDrawer();},style:{minHeight:30,paddingStart:64,paddingEnd:8,justifyContent:"center"},children:jsx.jsx(Text,{style:{fontSize:theme.fontSize.sm,lineHeight:ui(18),color:theme.colors.foregroundMuted},children:qrStr(i18n,"loadChats")})});
 r(3813).ensurePanelsRegistered(); // else a start on a chat link draws these tabs before Paseo knows their kinds, and throws
 const focused=layout&&r(d[15]).findPaneById(layout.root,layout.focusedPaneId);
 const navigate=tab=>{if(drag.dropped())return;r(d[18]).navigateToWorkspace({serverId:workspace.serverId,workspaceId:workspace.workspaceId});r(d[15]).useWorkspaceLayoutStore.getState().focusTab(workspace.workspaceKey,tab.tabId);if(compact)closeDrawer();};
 // A row is drawn again only when something in it changed: at every click on a tab all of them were, 200 ms with 206 chats. (`theme` and each tab's target are new objects every time.)
 const last=rows.current,kept=rows.current=new Map();
 const once=(tab,parts,draw)=>{const old=last?.get(tab.key),row=old&&parts.every((x,i)=>x===old.parts[i])?old.row:draw();kept.set(tab.key,{parts,row});return row;};
 return jsx.jsxs(View,{testID:"sidebar-workspace-tabs-"+workspace.workspaceKey,nativeID:"sidebar-workspace-tabs-"+workspace.workspaceKey,onPointerDown:event=>{event.stopPropagation();drag.onPointerDown(event);},style:{minHeight:30,paddingEnd:0,marginBottom:5},children:[tabs.length?tabs.map(tab=>{const selected=active?.serverId===workspace.serverId&&active?.workspaceId===workspace.workspaceId&&focused?.focusedTabId===tab.tabId;
 return once(tab,[selected,workspace,compact,surface,theme.colors,theme.fontSize,i18n.language,tab.label,tab.agent,tab.provider,tab.missing,JSON.stringify(tab.nativeTab.target),tab.nativeTab.state],()=>jsx.jsx(r(d[25]).WorkspaceTabPresentationResolver,{tab:tab.nativeTab,workspace:ref,serverId:workspace.serverId,workspaceId:workspace.workspaceId,children:presentation=>{
  const bucket=presentation.statusBucket??(tab.agent?r(d[22]).deriveSidebarStateBucket(tab.agent):null),statusColor=statusInk(bucket,theme);
  const status=bucket&&STATUS_NAME[bucket]?statusName(i18n,bucket):undefined,label=presentation.titleState==="loading"?tab.label:presentation.label||tab.label;
  return jsx.jsxs(r(d[7]).PressHighlight,{testID:"sidebar-conversation-row-"+workspace.workspaceKey+"-"+tab.key,accessibilityRole:"button",accessibilityLabel:label+(tab.provider?", "+tab.provider:"")+(status?", "+status:""),accessibilityState:{selected},"aria-selected":selected,onPress:()=>navigate(tab),onContextMenu:event=>{event?.preventDefault?.();event?.stopPropagation?.();const ne=event?.nativeEvent??event;if(tab.agent&&ne?.target?.closest?.('[data-paseo-row-hover-icon]')){focusQuickReply({serverId:workspace.serverId,agentId:tab.agent.id});return;}const x=ne?.clientX??0,y=ne?.clientY??0;openChatTabMenu(tab.tabId,x,y,()=>setMenuReq({tab,x,y,seq:Date.now()}));},style:{minHeight:30,paddingStart:32,paddingEnd:8,borderRadius:10,flexDirection:"row",alignItems:"center",gap:8,backgroundColor:selected?theme.colors[surface.selected]:"transparent"},children:[jsx.jsx(View,{dataSet:{paseoRowHoverIcon:"true",paseoStatus:bucket},...(tab.agent&&rmbHint(i18n,"rmbReply")),style:{width:24,height:24,alignItems:"center",justifyContent:"center"},children:sweep(bucket,jsx.jsx(tab.missing?icons.MessageSquare:presentation.icon,{size:16,color:statusColor}))}),jsx.jsx(Text,{numberOfLines:1,dataSet:{paseoChatName:"true"},onPointerEnter:event=>{const el=event.currentTarget;el.title=el.scrollWidth>el.clientWidth?label:"";},style:{flex:1,minWidth:0,fontSize:theme.fontSize.sm,lineHeight:ui(18),color:selected?theme.colors.foreground:theme.colors.foregroundMuted},children:label}),jsx.jsxs(View,{style:{flexDirection:"row",alignItems:"center",gap:2,flexShrink:0},children:[tab.agent?jsx.jsxs(View,{dataSet:{paseoChatMarks:"true"},style:{flexDirection:"row",gap:2},children:[jsx.jsx(BackgroundWorkButton,{workspace,agent:tab.agent,tabId:tab.tabId,bucket}),jsx.jsx(SubagentsButton,{workspace,agent:tab.agent,tabId:tab.tabId})]}):null,jsx.jsx(e.CloseChatButton,{workspace,tabId:tab.tabId})]})]});
 }},tab.key));}):[jsx.jsx(Text,{testID:"sidebar-no-conversations-"+workspace.workspaceKey,numberOfLines:1,style:{paddingStart:64,fontSize:theme.fontSize.sm,lineHeight:ui(18),color:theme.colors.foregroundMuted},children:qrStr(i18n,"noChats")})],menuReq?jsx.jsx(ChatRowMenu,{workspace,tabs,req:menuReq},"chat-row-menu"):null]});
}
// ---- patch24 ----
function isDarkTheme(theme){const s=String(theme?.colors?.surface0??"").trim().toLowerCase();let rgb;const m=/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s);if(m){const h=m[1].length<5?[...m[1]].map(c=>c+c).join(""):m[1];rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));}else{const f=/^(rgb|hsl)a?\(([^)]*)\)$/.exec(s),v=f?f[2].split(/[\s,\/]+/).filter(Boolean).slice(0,3):[],n=v.map(parseFloat);if(n.length<3||n.some(isNaN))return false;if(f[1]==="rgb")rgb=n.map((x,i)=>v[i].endsWith("%")?x*2.55:x);else{const S=n[1]/100,L=n[2]/100,a=S*Math.min(L,1-L),k=t=>((t+n[0]/30)%12+12)%12;rgb=[0,8,4].map(t=>255*(L-a*Math.max(-1,Math.min(k(t)-3,9-k(t),1))));}}const [R,G,B]=rgb;return .299*R+.587*G+.114*B<128;}
// Stopped-for-input stays orange; failed is a softer coral so the two read apart.
// In a plugin's theme both are its ink* colors: the same, but readable there (readableInks in the adapter).
const failedInk=theme=>theme.colors.inkFailed??(isDarkTheme(theme)?"#e08a8a":"#d87a7a");
function statusInk(bucket,theme){return bucket==="needs_input"?theme.colors.inkNeedsInput??"#e0996d":bucket==="failed"?failedInk(theme):bucket==="running"||bucket==="waiting"?theme.colors.statusDotRunning:bucket==="attention"?theme.colors.statusDotSuccess:theme.colors.foregroundMuted;}
e.isDarkTheme=isDarkTheme;e.statusInk=statusInk;
// A running status icon sits in three boxes (paseo-refined.css paseo-sweep): the middle one carries the shimmer mask and slides, the inner one slides back.
// The same frames as sliding the mask, but the compositor moves them; the inner box is ours, so a remounted icon cannot fall out of step.
function sweep(bucket,child,why="true"){return bucket==="running"?jsx.jsx(View,{dataSet:{paseoSweep:why},children:jsx.jsx(View,{dataSet:SWEEP_BOX,children:jsx.jsx(View,{dataSet:SWEEP_BOX,children:child})})}):child;}
// The sweep boxes mark themselves: rules that end in [data-paseo-sweep]>* are tried on every element, and an <html> flag over them restyled all.
const SWEEP_BOX={paseoSweepBox:"1"};
e.sweep=sweep;
// While a chat's agent is reloaded (its right-click menu) its icon shimmers too, in the tab and in the left panel, in the status and color it had before.
// Paseo shows a reload only as a toast, so the host's own call is watched. At least one whole sweep: a quick reload would be a flicker.
const reloads=new Map(),reloadListeners=new Set(),watchedHosts=new WeakSet(),reloadIcons=new WeakMap();
function countReload(id,n){const left=(reloads.get(id)??0)+n;if(left)reloads.set(id,left);else reloads.delete(id);for(const listener of [...reloadListeners])listener();}
function watchReloads(client){
 if(!client?.refreshAgent||watchedHosts.has(client))return;
 watchedHosts.add(client);const refresh=client.refreshAgent;
 client.refreshAgent=function(id,...rest){
  const answer=refresh.call(this,id,...rest),since=Date.now(),end=()=>setTimeout(countReload,Math.max(0,1400-(Date.now()-since)),id,-1);
  countReload(id,1);answer.then(end,end);return answer;};
}
function reloadIcon(Icon){let own=reloadIcons.get(Icon);if(!own)reloadIcons.set(Icon,own=props=>sweep("running",jsx.jsx(Icon,props),"reload"));return own;}
e.useReloadLook=function(look,{agentId},{serverId}){
 const client=r(663).useSessionStore(state=>state.sessions[serverId]?.client),on=React.useSyncExternalStore(listener=>{reloadListeners.add(listener);return()=>reloadListeners.delete(listener);},()=>reloads.has(agentId),()=>false),before=React.useRef(look.statusBucket);
 React.useEffect(()=>watchReloads(client),[client]);
 if(!on)before.current=look.statusBucket;
 const statusBucket=before.current;
 return React.useMemo(()=>on?{...look,statusBucket,icon:statusBucket==="running"?look.icon:reloadIcon(look.icon)}:look,[on,look,statusBucket]);
};
// Presence flags for the stylesheet, in place of `:has()` (any `:has()` rule makes Chrome pay on every element added or removed): a mounted component sets `data-paseo-on-<name>` on <html> while it is on the page.
const flagCounts=new Map();
function setFlag(name,delta){if(typeof document==="undefined")return;const n=Math.max(0,(flagCounts.get(name)??0)+delta);flagCounts.set(name,n);if(n)document.documentElement.setAttribute("data-paseo-on-"+name,"");else document.documentElement.removeAttribute("data-paseo-on-"+name);}
function useFlag(name,on=true){React.useLayoutEffect(()=>{if(!on)return;setFlag(name,1);return()=>setFlag(name,-1);},[name,on]);}
e.useFlag=useFlag;e.setFlag=setFlag;
// A short message lies under an open menu, which it could cover in the left panel (Paseo's own place for it is far from any menu). Over a dialog the message stays on top, also with a menu of that dialog.
// By what is on the page: Paseo puts a menu opened by a right click on the same layer as a dialog. At 0 none is open: one that closes is still on the page when Paseo tells it.
const LIST='[data-testid="combobox-desktop-container"]',menuOnPage=()=>{const root=document.getElementById("overlay-root");return!!root?.querySelector('[data-menu-surface="true"],'+LIST)&&!root.querySelector('[aria-modal="true"]:not('+LIST+')');};
e.useMenuFlag=()=>{const {subscribeOverlays,getTopOverlayLayer}=r(763);useFlag("menu-open",React.useSyncExternalStore(subscribeOverlays,()=>getTopOverlayLayer()>0&&menuOnPage(),()=>false));};
// The narrow workspace header's title with under 24px of room shows no readable letter: it is hidden, and its ⋯ menu (workspace-header-menu) names
// the workspace instead. Returns [the name while the title is hidden, else ""; the id to give an element in the menu's button, to find its own header].
e.useHiddenTitle=function useHiddenTitle(title){
 const id=React.useId(),[hidden,setHidden]=React.useState(false);
 React.useLayoutEffect(()=>{
  if(typeof ResizeObserver==="undefined")return;
  const button=document.getElementById(id),box=[...document.querySelectorAll('[data-testid="workspace-header-title"]')].map(x=>x.parentElement).find(x=>x.nextElementSibling?.contains(button));
  if(!box)return setHidden(false);
  const watch=new ResizeObserver(()=>{if(!box.getClientRects().length)return;const on=box.clientWidth<24;box.toggleAttribute("data-paseo-title-hidden",on);setHidden(on);});
  watch.observe(box);return()=>{watch.disconnect();box.removeAttribute("data-paseo-title-hidden");};
 },[title]);
 return [hidden?title:"",id];
};
// A sidebar row whose own button is under the pointer gets data-paseo-row-btn-hover (workspace rows: -ws-btn-hover): its icon circle steps aside (no `:has(:hover)`).
const ROW_BTN='[data-paseo-icon-button],[data-testid^="sidebar-background-work-"],[data-testid^="sidebar-project-kebab-"],[data-testid^="sidebar-workspace-kebab-"],[data-testid^="sidebar-project-new-worktree-"]';
const ROW_OF_BTN='[data-paseo-icon-row="true"],[data-testid^="sidebar-project-row-"],[data-testid^="sidebar-status-group-"]:not([data-testid^="sidebar-status-group-rows-"]):not([data-testid^="sidebar-status-group-show-more-"]),[data-testid^="sidebar-conversation-row-"]';
const WS_BTN='[data-paseo-icon-button],[data-testid^="sidebar-project-kebab-"],[data-testid^="sidebar-workspace-kebab-"],[data-testid^="sidebar-workspace-archive-button-"]';
const WS_OF_BTN='[data-testid^="sidebar-workspace-row-"]:not([data-testid^="sidebar-row-actions-"])';
let btnRows=[];
function markButtonRows(target){
 const next=[];let row=false,ws=false;
 for(let x=target;x&&x.nodeType===1;x=x.parentElement){
  if(row&&x.matches(ROW_OF_BTN))next.push([x,"data-paseo-row-btn-hover"]);
  if(ws&&x.matches(WS_OF_BTN))next.push([x,"data-paseo-ws-btn-hover"]);
  row||=x.matches(ROW_BTN);ws||=x.matches(WS_BTN);
 }
 for(const [x,name] of btnRows)if(!next.some(([y,n])=>y===x&&n===name))x.removeAttribute(name);
 for(const [x,name] of next)if(!x.hasAttribute(name))x.setAttribute(name,"");
 btnRows=next;
}
if(typeof document!=="undefined"){document.addEventListener("pointerover",event=>markButtonRows(event.target),{capture:true,passive:true});document.addEventListener("pointerout",event=>{if(!event.relatedTarget)markButtonRows(null);},{capture:true,passive:true});}
// A Paseo element (as) that sets presence flag `flag` while it is on the page (branch-switcher: the branch menu's rows).
function FlagItem({flag,as,...props}){useFlag(flag);return jsx.jsx(as,props);}
// Sets presence flag `flag` while mounted and draws nothing (QuickReplyDock: one card, no peeks -> qr-single: the message above sits as close as the stacked cards).
function FlagMark({flag}){useFlag(flag);return null;}
e.FlagItem=FlagItem;
// Another plugin's own pop-up content reaches the card's edge as in Paseo: its box is marked (Paseo draws menus in the same box, and those keep our 4px). A search field that would touch the round corners gets our menus' inset.
e.PluginContentMark=function PluginContentMark(){
 const ref=React.useRef(null);
 React.useLayoutEffect(()=>{const box=ref.current?.closest?.('[data-menu-surface="true"]');if(!box)return;
  box.setAttribute("data-paseo-plugin-content","");
  const field=box.querySelector("[data-paseo-plugin-field]");
  if(field&&field.getBoundingClientRect().left-box.getBoundingClientRect().left<4)box.setAttribute("data-paseo-plugin-content","inset");
  return()=>box.removeAttribute("data-paseo-plugin-content");},[]);
 return jsx.jsx(View,{ref,style:{display:"none"}});
};
// A one-line text field of another plugin that has a face or border of its own (not one inside a framed row).
e.fieldMark=({style,multiline,dataSet})=>{const {borderWidth,backgroundColor}=Object.assign({},...[style].flat(9));return !multiline&&(borderWidth>0||backgroundColor&&backgroundColor!=="transparent")?{...dataSet,paseoPluginField:""}:dataSet;};
// The context ring belongs to the toolbar (agent-controls draws it before the model button). While that piece is off or fell back to stock, the message box draws it in its right group, as Paseo does.
function watchPieces(l){const o=new MutationObserver(l);o.observe(document.documentElement,{attributes:true,attributeFilter:["data-paseo-refined"]});return()=>o.disconnect();}
const usePiece=name=>React.useSyncExternalStore(watchPieces,()=>(document.documentElement.getAttribute("data-paseo-refined")||"").split(" ").includes(name),()=>true);
e.RingFallback=function RingFallback({children}){
 const drawn=usePiece("agent-controls");
 return drawn?null:children??null;
};
// Tells the parent's callback whether this element is drawn, so the parent can mark itself (editor-button -> workspace-screen's header group).
function useReport(report,on){React.useLayoutEffect(()=>{if(!report)return;report(on);return()=>report(false);},[report,on]);}
e.useReport=useReport;
// The branch's page at GitHub (or another forge): the editor button plans it, and the header's ⋮ menu has the entry, unless the button itself opens it.
const forgeTargets=new Map(),forgeListeners=new Set(),tellForge=()=>{for(const notify of forgeListeners)notify();};
e.useForgeTarget=function useForgeTarget(workspace,target,open){React.useLayoutEffect(()=>{if(!workspace||!target)return;const own={...target,open:()=>open(target)};forgeTargets.set(workspace,own);tellForge();return()=>{if(forgeTargets.get(workspace)!==own)return;forgeTargets.delete(workspace);tellForge();};},[workspace,target||null,open]);};
e.ForgeItem=function ForgeItem({Item,workspace}){
 const target=React.useSyncExternalStore(notify=>{forgeListeners.add(notify);return()=>forgeListeners.delete(notify);},()=>forgeTargets.get(workspace),()=>undefined);
 return target?jsx.jsx(Item,{testID:"workspace-header-open-forge",leading:target.icon,onSelect:target.open,children:target.label}):null;
};
// A menu asked for with the keyboard (Shift+F10, menu key: Chrome says button -1 but still "mouse"), not by a right click; Ctrl+click is one on a Mac.
e.isMenuKey=event=>{const native=event?.nativeEvent??event;return native?.type==="contextmenu"&&native.button!==2&&!native.ctrlKey&&!/touch|pen/.test(native.pointerType);};

let quickFocus=null;const quickListeners=new Set();
let quickMini=false,quickRestored=null,quickSeen=new Set();const QUICK_KEY="paseo-quick-reply";
try{const saved=typeof localStorage!=="undefined"?JSON.parse(localStorage.getItem(QUICK_KEY)??"null"):null;if(saved&&typeof saved.serverId==="string"&&typeof saved.agentId==="string"){quickFocus={serverId:saved.serverId,agentId:saved.agentId,requestKey:typeof saved.requestKey==="string"?saved.requestKey:undefined};quickMini=saved.mini===true;quickSeen=new Set(Array.isArray(saved.seen)?saved.seen.filter(k=>typeof k==="string"):[]);quickRestored=saved.serverId+"\n"+saved.agentId;}}catch{}
function persistQuick(){try{if(typeof localStorage!=="undefined")localStorage.setItem(QUICK_KEY,JSON.stringify(quickFocus?{...quickFocus,mini:quickMini,seen:[...quickSeen]}:null));}catch{}}
// The dock height before it collapses or expands: QuickReplyDock grows or shrinks from it.
let quickFromHeight=0;function noteQuickHeight(){const dock=typeof document!=="undefined"?document.querySelector('[data-testid="sidebar-quick-reply"]'):null;quickFromHeight=dock?dock.getBoundingClientRect().height:0;}
function reducedMotion(){return typeof window==="undefined"||window.matchMedia?.("(prefers-reduced-motion:reduce)")?.matches!==false;}
// QR_OUT: leaving eases in and out (the entering curve dropped most of a leave in its first frames, then lingered faint).
const QR_EASE="cubic-bezier(.2,.8,.2,1)",QR_OUT="cubic-bezier(.4,0,.2,1)",QR_MS=200;
// A copy that keeps the look its original has right now, wherever it goes and without its testIDs: each element's computed look is written on it.
// What the leaving animations move (opacity, transform, height, vertical padding) is written softly, so they can still animate it.
const STILL_SOFT=new Set(["opacity","transform","height","padding-top","padding-bottom"]);
const STILL_LOOK=[...STILL_SOFT,"display","position","top","right","bottom","left","z-index","box-sizing","width","min-width","max-width","min-height","max-height","flex-direction","flex-wrap","flex-grow","flex-shrink","flex-basis","align-items","align-self","justify-content","gap","padding-left","padding-right","margin-top","margin-right","margin-bottom","margin-left",
 ..."top right bottom left".split(" ").flatMap(s=>["border-"+s+"-width","border-"+s+"-style","border-"+s+"-color"]),"border-top-left-radius","border-top-right-radius","border-bottom-left-radius","border-bottom-right-radius",
 "background-color","background-image","box-shadow","outline-style","outline-width","outline-color","color","fill","stroke","font-family","font-size","font-weight","font-style","line-height","letter-spacing","text-align","text-decoration-line","white-space","text-overflow","overflow-x","overflow-y","visibility","filter","translate","scale","rotate"];
function stillCopy(node){
 const from=[node,...node.querySelectorAll("*")],looks=from.map(el=>{const c=getComputedStyle(el);return STILL_LOOK.map(p=>c.getPropertyValue(p));});
 const scrolls=from.map((el,i)=>[i,el.scrollTop,el.scrollLeft]).filter(([,top,left])=>top||left);
 // No CSS animation of its own: a copy would play the card's entrance again (the leaving animations are Web Animations, not touched).
 const copy=node.cloneNode(true),to=[copy,...copy.querySelectorAll("*")];to.forEach((el,i)=>{const st=el.style;if(!st||!looks[i])return;STILL_LOOK.forEach((p,j)=>st.setProperty(p,looks[i][j],STILL_SOFT.has(p)?"":"important"));st.setProperty("animation","none","important");});
 // Cloning drops scroll positions: put back once the copy is on the page.
 copy.__paseoScroll=()=>{for(const [i,top,left] of scrolls){to[i].scrollTop=top;to[i].scrollLeft=left;}};
 return copy;
}
// Something closing (the dock, a message above it): a still copy fades and slides down in its place while its room closes, so nothing jumps.
// fixedAt: where it was (fixed on the page); spot: {parent,next,rect} where it was in the flow.
function leaveInPlace(node,fixedAt,spot){
 if(!node||reducedMotion())return;
 const b=fixedAt??spot?.rect;if(!b||b.height<1||spot&&!spot.parent.isConnected)return;
 const copy=node.isConnected?stillCopy(node):node;for(const el of [copy,...copy.querySelectorAll("[data-testid],[id]")]){el.removeAttribute("data-testid");el.removeAttribute("id");}
 copy.setAttribute("aria-hidden","true");copy.inert=true;copy.setAttribute("data-paseo-leaving","");
 const st=copy.style;st.setProperty("pointer-events","none","important");st.setProperty("overflow","hidden","important");st.setProperty("flex-shrink","0","important");
 if(fixedAt){for(const [k,v] of Object.entries({position:"fixed",left:b.left+"px",top:b.top+"px",width:b.width+"px",height:b.height+"px",margin:"0","z-index":"30",animation:"none"}))st.setProperty(k,v,"important");document.body.append(copy);}
 else{st.setProperty("anchor-name","--paseo-dock");spot.parent.insertBefore(copy,spot.next?.parentNode===spot.parent?spot.next:null);}
 copy.__paseoScroll?.();
 const out={duration:QR_MS,easing:QR_OUT};
 playLeaving(copy,[[copy,fixedAt?[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(12px)"}]:[{height:b.height+"px"},{height:"0px",paddingTop:"0px",paddingBottom:"0px"}],out],
  ...(fixedAt?[]:[[copy,[{opacity:1},{opacity:0}],out]]), // the fade on its own runs off the main thread: page work right after an answer froze it with the height (1.00 to 0.08 in one frame)
  // Added to each part's own transform (the peeks behind the card keep their offset and width).
  ...(fixedAt?[]:[...copy.children].map(child=>[child,[{transform:"translateY(0)"},{transform:"translateY(12px)"}],{...out,composite:"add"}]))]);
}
// A leaving copy's animations: [element, keyframes, timing] each; the copy goes when the first ends.
// They start on the first frame after the work of the click, from the real time: that frame carries the time it was due (before the work),
// and an animation begun in it counted the work as played: it jumped near its end (copy gone at once, or cut while half faded).
function playLeaving(copy,parts){
 const done=()=>copy.remove();
 requestAnimationFrame(()=>{if(!copy.isConnected)return;const now=performance.now();
  const anims=parts.map(([el,frames,timing])=>{const a=el.animate(frames,{...timing,fill:"both"});a.startTime=now;return a;});
  anims[0].onfinish=anims[0].oncancel=done;});
 setTimeout(done,1500); // in case no frame comes (hidden window)
}
// The dock as it looked when it was answered (a button, Enter): Paseo first redraws it (the follow-up field) while busy, unseen, then takes it away;
// the copy that leaves must be the one on screen, not that redraw.
let dockShot=null;const KEEPS_DOCK=/^sidebar-quick-reply-(open|switcher)$/;
if(typeof document!=="undefined"&&!globalThis.__paseoDockShot){globalThis.__paseoDockShot=true;const shoot=event=>{
 const dock=event.target?.closest?.('[data-testid="sidebar-quick-reply"]');if(!dock||reducedMotion())return;
 // only what can answer or close it: not open, the request switcher or a card peeking behind; Enter only in its field (Enter on a button clicks it)
 if(event.type==="click"){const button=event.target.closest("button,[role=button]");if(!button||KEEPS_DOCK.test(button.closest("[data-testid]")?.getAttribute("data-testid")??"")||button.closest('[data-paseo-qr="peek"]'))return;}
 else if(event.key!=="Enter"||event.shiftKey||composing(event)||!event.target.closest?.("input,textarea,[contenteditable=true]"))return;
 dockShot={dock,copy:stillCopy(dock),rect:dock.getBoundingClientRect(),at:Date.now()};};
 document.addEventListener("click",shoot,true);document.addEventListener("keydown",shoot,true);}
// A message of the side panel that is dismissed fades the same way (Paseo takes it off the page at once).
if(typeof document!=="undefined"&&!globalThis.__paseoNoticeLeave){globalThis.__paseoNoticeLeave=true;document.addEventListener("click",event=>{
 const notice=event.target?.closest?.('[data-testid="paseo-sidebar-panel"] [role="alert"][data-testid*="callout"]'),parent=notice?.parentNode;if(!parent||!event.target.closest("button,[role=button]"))return;
 const at=notice.getBoundingClientRect(),keep=reducedMotion()?null:stillCopy(notice),watch=new MutationObserver(()=>{if(notice.isConnected)return;watch.disconnect();leaveInPlace(keep,at);});
 watch.observe(notice.closest('[data-testid="paseo-sidebar-panel"]')??parent,{childList:true,subtree:true});setTimeout(()=>watch.disconnect(),1500);},true);}
function focusQuickReply(target,keepMini){if(!keepMini&&quickMini)noteQuickHeight();quickFocus=target&&target.agentId?{serverId:target.serverId,agentId:target.agentId,requestKey:target.requestKey}:null;if(!keepMini)quickMini=false;persistQuick();for(const l of quickListeners)l();}function minimizeQuickReply(value){if(quickMini!==(value!==false))noteQuickHeight();quickMini=value!==false;persistQuick();for(const l of quickListeners)l();}e.minimizeQuickReply=minimizeQuickReply;
// State that outlives a reload of the window, but not the window. Picked options (Sets) are not kept.
function useKept(name){
 const key="paseo-quick-reply-"+name,state=React.useState(()=>{try{return JSON.parse(sessionStorage.getItem(key))??{};}catch{return {};}});
 React.useEffect(()=>{try{sessionStorage.setItem(key,JSON.stringify(state[0],(_,value)=>value instanceof Set?undefined:value));}catch{}},[key,state[0]]);
 return state;
}
e.focusQuickReply=focusQuickReply;
// optional(load): a module that only an extra like this listener needs; undefined once Paseo lacks it (build-ports then cuts nothing).
const optional=load=>{try{return load();}catch{return undefined;}};
// What lies under the left panel's rows, as names of theme colors: from 0.23.0 an open drawer (narrow window) is white like the page.
const DOCKED={base:"surfaceSidebar",selected:"surfaceSidebarSelected"},usePanelSurface=()=>optional(()=>r(990202))?.useSidebarSurfaceBackdrops()??DOCKED;
if(typeof document!=="undefined"&&!globalThis.__paseoGroupRmb){globalThis.__paseoGroupRmb=true;document.addEventListener("contextmenu",event=>{if(!event.target?.closest?.('[data-testid="sidebar-display-preferences-menu"]'))return;const view=optional(()=>r(3231).useSidebarViewStore.getState());if(!view)return;event.preventDefault();event.stopPropagation();view.setGroupMode(view.groupMode==="status"?"project":"status");},true);}
function useQuickFocus(){return React.useSyncExternalStore(l=>{quickListeners.add(l);return()=>quickListeners.delete(l);},()=>quickFocus,()=>null);}function useQuickMini(){return React.useSyncExternalStore(l=>{quickListeners.add(l);return()=>quickListeners.delete(l);},()=>quickMini,()=>false);}
const NONE=[],NO_FORM={selected:{},other:{},text:""};
const without=(o,k)=>{if(!(k in o))return o;const n={...o};delete n[k];return n;};
const sameList=(a,b)=>a===b||a.length===b.length&&a.every((x,i)=>x===b[i]);
const splitKey=key=>{const [serverId,agentId,...rest]=key.split("\n");return {serverId,agentId,requestKey:rest.join("\n")||undefined};};
// One key per pending request, across hosts: one chat can hold several (Codex sub-agents ask in their parent's name). Archived agents are skipped.

// ---- patch28 ----
const QR_T={
 en:{rmbReply:"Right-click: quick reply",rmbRefresh:"Right-click: refresh",rmbGroup:"Right-click: group by project or status",updateReady:"A new version of Paseo Refined is available.",updateView:"View update",loadChats:"Open to load conversations",region:"Quick reply: {{title}}",open:"Open chat",close:"Close quick reply",expand:"Expand quick reply",send:"Send",reply:"Reply…",followUp:"Send a follow-up…",submit:"Submit",dismiss:"Dismiss",other:"Other answer",waiting:"{{i}} / {{n}} waiting",prev:"Previous waiting chat",next:"Next waiting chat",openReply:"Quick reply: {{title}}",peek:"Switch waiting chat",peekNamed:"Switch to {{title}}",requests:"{{i}} / {{n}} requests",subButton:"Subagents: {{n}}",confirmArchive:"Confirm archive {{label}}",message:"Message",expandWs:"Expand workspace",collapseWs:"Collapse workspace",closeChat:"Close chat",newChat:"New chat",noChats:"No conversations",openReviewErr:"Unable to open review",editorTip:"{{label}} — click: Open; right-click: switch",ctaTip:"{{label}} — click: menu; right-click: {{label}}",editorNone:"Explorer / VSCode unavailable",chat:"Chat",chatGone:"Chat unavailable",terminal:"Terminal",editorSelectErr:"Unable to select editor",openWorkspaceErr:"Unable to open workspace",layReview:"Review",layOpenRight:"Open right sidebar",layCloseRight:"Close right sidebar",laySplitRight:"Split right",laySplitDown:"Split down",layMoveReview:"Move review right",layTerminal:"Bottom terminal",layRestore:"Restore layout",layRestored:"Previous layout restored.",layFailed:"Layout action failed.",layPanelMenu:"Panel menu — right-click: toggle right sidebar",closePane:"Close pane",railWorkspaces:"Workspaces",usageResetsIn:"resets in",usageRemaining:"remaining",usagePeriod:"{{period}} {{pct}} remaining",usage5hNone:"5h unavailable",period5h:"5h",periodWeek:"Weekly",usageUpdated:"Updated just now",usageRefreshing:"Refreshing usage…",usageWeekNone:"Weekly unavailable",usageAccounts:"{{n}} accounts: open details",usageFailed:"usage refresh failed",leftWidth:"Left sidebar width",rightWidth:"Right sidebar width",delTip:"Delete",delOne:"Delete {{label}}",delFinished:"Delete all completed",delTitleOne:"Delete {{label}}?",delTitleMany:"Delete {{n}} subagents?",delPaseoOne:"Its history will be deleted with it. This can't be undone.",delPaseoMany:"Paseo subagents ({{n}}) will be deleted with their history. This can't be undone.",delHelperOne:"This built-in helper only leaves the list; its text stays in the parent chat.",delHelperMany:"Built-in helpers ({{n}}) only leave the list; their text stays in the parent chat.",delRunningOne:"It is still running and will be stopped first.",delRunningMany:"Running subagents ({{n}}) will be stopped first.",delConfirm:"Delete",delFailed:"Subagents not deleted: {{n}}"},
 ko:{rmbReply:"우클릭: 빠른 응답",rmbRefresh:"우클릭: 새로고침",rmbGroup:"우클릭: 프로젝트별/상태별 전환",updateReady:"Paseo Refined의 새 버전이 나왔습니다.",updateView:"업데이트 보기",loadChats:"열어서 대화 불러오기",region:"빠른 응답: {{title}}",open:"채팅 열기",close:"빠른 응답 닫기",expand:"빠른 응답 펼치기",send:"보내기",reply:"답장…",followUp:"후속 메시지 보내기…",submit:"제출",dismiss:"닫기",other:"기타 답변",waiting:"대기 {{i}} / {{n}}",prev:"이전 대기 채팅",next:"다음 대기 채팅",openReply:"빠른 응답: {{title}}",peek:"대기 채팅 전환",peekNamed:"{{title}}(으)로 전환",requests:"요청 {{i}} / {{n}}",subButton:"하위 에이전트: {{n}}",confirmArchive:"{{label}} 보관 확인",message:"메시지",expandWs:"워크스페이스 펼치기",collapseWs:"워크스페이스 접기",closeChat:"채팅 닫기",newChat:"새 채팅",noChats:"대화 없음",openReviewErr:"검토를 열 수 없습니다",editorTip:"{{label}} — 클릭: 열기, 우클릭: 전환",ctaTip:"{{label}} — 클릭: 메뉴, 우클릭: {{label}}",editorNone:"탐색기 / VSCode 사용 불가",chat:"채팅",chatGone:"사용할 수 없는 채팅",terminal:"터미널",editorSelectErr:"편집기를 선택할 수 없습니다",openWorkspaceErr:"워크스페이스를 열 수 없습니다",layReview:"검토",layOpenRight:"오른쪽 패널 열기",layCloseRight:"오른쪽 패널 닫기",laySplitRight:"오른쪽 분할",laySplitDown:"아래쪽 분할",layMoveReview:"검토를 오른쪽으로 이동",layTerminal:"하단 터미널",layRestore:"이전 레이아웃 복원",layRestored:"이전 레이아웃을 복원했습니다.",layFailed:"레이아웃 작업에 실패했습니다.",layPanelMenu:"패널 메뉴 — 우클릭: 오른쪽 패널 전환",closePane:"창 닫기",railWorkspaces:"워크스페이스",usageResetsIn:"재설정:",usageRemaining:"남음",usagePeriod:"{{period}} {{pct}} 남음",usage5hNone:"5시간 정보 없음",period5h:"5시간",periodWeek:"주간",usageUpdated:"방금 업데이트됨",usageRefreshing:"사용량 새로고침 중…",usageWeekNone:"주간 정보 없음",usageAccounts:"계정 {{n}}개: 자세히 보기",usageFailed:"사용량 새로고침 실패",leftWidth:"왼쪽 사이드바 너비",rightWidth:"오른쪽 패널 너비",delTip:"삭제",delOne:"{{label}} 삭제",delFinished:"완료된 항목 모두 삭제",delTitleOne:"{{label}}을(를) 삭제할까요?",delTitleMany:"하위 에이전트 {{n}}개를 삭제할까요?",delPaseoOne:"기록도 함께 삭제됩니다. 되돌릴 수 없습니다.",delPaseoMany:"Paseo 하위 에이전트 {{n}}개가 기록과 함께 삭제됩니다. 되돌릴 수 없습니다.",delHelperOne:"이 내장 도우미는 목록에서만 사라지며, 내용은 상위 채팅에 남습니다.",delHelperMany:"내장 도우미 {{n}}개는 목록에서만 사라지며, 내용은 상위 채팅에 남습니다.",delRunningOne:"아직 실행 중이라 먼저 중지됩니다.",delRunningMany:"실행 중인 {{n}}개는 먼저 중지됩니다.",delConfirm:"삭제",delFailed:"삭제하지 못한 하위 에이전트: {{n}}"},
 ja:{rmbReply:"右クリック: クイック返信",rmbRefresh:"右クリック: 更新",rmbGroup:"右クリック: プロジェクト別/ステータス別の切替",updateReady:"Paseo Refined の新しいバージョンがあります。",updateView:"更新を見る",loadChats:"開いて会話を読み込む",region:"クイック返信: {{title}}",open:"チャットを開く",close:"クイック返信を閉じる",expand:"クイック返信を展開",send:"送信",reply:"返信…",followUp:"フォローアップを送信…",submit:"送信する",dismiss:"閉じる",other:"その他の回答",waiting:"待機中 {{i}} / {{n}}",prev:"前の待機チャット",next:"次の待機チャット",openReply:"クイック返信: {{title}}",peek:"待機チャットを切替",peekNamed:"{{title}} に切替",requests:"リクエスト {{i}} / {{n}}",subButton:"サブエージェント: {{n}}",confirmArchive:"{{label}} のアーカイブを確認",message:"メッセージ",expandWs:"ワークスペースを展開",collapseWs:"ワークスペースを折りたたむ",closeChat:"チャットを閉じる",newChat:"新しいチャット",noChats:"会話なし",openReviewErr:"レビューを開けません",editorTip:"{{label}} — クリック: 開く / 右クリック: 切替",ctaTip:"{{label}} — クリック: メニュー / 右クリック: {{label}}",editorNone:"Explorer / VSCode 利用不可",chat:"チャット",chatGone:"利用できないチャット",terminal:"ターミナル",editorSelectErr:"エディターを選択できません",openWorkspaceErr:"ワークスペースを開けません",layReview:"レビュー",layOpenRight:"右サイドバーを開く",layCloseRight:"右サイドバーを閉じる",laySplitRight:"右に分割",laySplitDown:"下に分割",layMoveReview:"レビューを右へ移動",layTerminal:"下部ターミナル",layRestore:"以前のレイアウトに戻す",layRestored:"以前のレイアウトを復元しました。",layFailed:"レイアウト操作に失敗しました。",layPanelMenu:"パネルメニュー — 右クリック: 右サイドバーの切り替え",closePane:"ペインを閉じる",railWorkspaces:"ワークスペース",usageResetsIn:"リセット",usageRemaining:"残り",usagePeriod:"{{period}} 残り {{pct}}",usage5hNone:"5時間: 利用不可",period5h:"5時間",periodWeek:"週間",usageUpdated:"たった今更新しました",usageRefreshing:"使用量を更新中…",usageWeekNone:"週間: 利用不可",usageAccounts:"{{n}} アカウント: 詳細を開く",usageFailed:"使用量の更新に失敗しました",leftWidth:"左サイドバーの幅",rightWidth:"右サイドバーの幅",delTip:"削除",delOne:"{{label}} を削除",delFinished:"完了したものをすべて削除",delTitleOne:"{{label}} を削除しますか？",delTitleMany:"{{n}} 個のサブエージェントを削除しますか？",delPaseoOne:"履歴も一緒に削除されます。元に戻せません。",delPaseoMany:"Paseo サブエージェント {{n}} 個が履歴とともに削除されます。元に戻せません。",delHelperOne:"この組み込みヘルパーは一覧から消えるだけで、内容は親チャットに残ります。",delHelperMany:"組み込みヘルパー {{n}} 個は一覧から消えるだけで、内容は親チャットに残ります。",delRunningOne:"まだ実行中のため、先に停止されます。",delRunningMany:"実行中の {{n}} 個は先に停止されます。",delConfirm:"削除",delFailed:"削除できなかったサブエージェント: {{n}}"},
 "zh-CN":{rmbReply:"右键：快速回复",rmbRefresh:"右键：刷新",rmbGroup:"右键：按项目/按状态切换分组",updateReady:"Paseo Refined 有新版本可用。",updateView:"查看更新",loadChats:"打开以加载对话",region:"快速回复：{{title}}",open:"打开聊天",close:"关闭快速回复",expand:"展开快速回复",send:"发送",reply:"回复…",followUp:"发送后续消息…",submit:"提交",dismiss:"忽略",other:"其他答案",waiting:"等待中 {{i}} / {{n}}",prev:"上一个等待的聊天",next:"下一个等待的聊天",openReply:"快速回复：{{title}}",peek:"切换等待的聊天",peekNamed:"切换到 {{title}}",requests:"请求 {{i}} / {{n}}",subButton:"子智能体：{{n}}",confirmArchive:"确认归档 {{label}}",message:"消息",expandWs:"展开工作区",collapseWs:"折叠工作区",closeChat:"关闭聊天",newChat:"新建聊天",noChats:"暂无对话",openReviewErr:"无法打开审查",editorTip:"{{label}} — 单击打开；右键切换",ctaTip:"{{label}} — 单击打开菜单；右键{{label}}",editorNone:"资源管理器 / VSCode 不可用",chat:"聊天",chatGone:"聊天不可用",terminal:"终端",editorSelectErr:"无法选择编辑器",openWorkspaceErr:"无法打开工作区",layReview:"审查",layOpenRight:"打开右侧边栏",layCloseRight:"关闭右侧边栏",laySplitRight:"向右拆分",laySplitDown:"向下拆分",layMoveReview:"将审查移到右侧",layTerminal:"底部终端",layRestore:"恢复布局",layRestored:"已恢复之前的布局。",layFailed:"布局操作失败。",layPanelMenu:"面板菜单 — 右键：切换右侧边栏",closePane:"关闭窗格",railWorkspaces:"工作区",usageResetsIn:"距重置",usageRemaining:"剩余",usagePeriod:"{{period}} 剩余 {{pct}}",usage5hNone:"5 小时不可用",period5h:"5 小时",periodWeek:"每周",usageUpdated:"刚刚更新",usageRefreshing:"正在刷新用量…",usageWeekNone:"每周不可用",usageAccounts:"{{n}} 个账户：打开详情",usageFailed:"用量刷新失败",leftWidth:"左侧边栏宽度",rightWidth:"右侧边栏宽度",delTip:"删除",delOne:"删除 {{label}}",delFinished:"删除所有已完成",delTitleOne:"删除 {{label}}？",delTitleMany:"删除 {{n}} 个子智能体？",delPaseoOne:"其历史记录也会一并删除。此操作无法撤销。",delPaseoMany:"{{n}} 个 Paseo 子智能体将连同历史记录一起删除。此操作无法撤销。",delHelperOne:"此内置助手只会从列表中移除，其内容仍保留在父聊天中。",delHelperMany:"{{n}} 个内置助手只会从列表中移除，其内容仍保留在父聊天中。",delRunningOne:"它仍在运行，将先被停止。",delRunningMany:"{{n}} 个正在运行的将先被停止。",delConfirm:"删除",delFailed:"未能删除的子智能体：{{n}}"},
 es:{rmbReply:"Clic derecho: respuesta rápida",rmbRefresh:"Clic derecho: actualizar",rmbGroup:"Clic derecho: agrupar por proyecto o estado",updateReady:"Hay una nueva versión de Paseo Refined.",updateView:"Ver actualización",loadChats:"Abrir para cargar conversaciones",region:"Respuesta rápida: {{title}}",open:"Abrir chat",close:"Cerrar respuesta rápida",expand:"Expandir respuesta rápida",send:"Enviar",reply:"Responder…",followUp:"Enviar otro mensaje…",submit:"Enviar respuesta",dismiss:"Descartar",other:"Otra respuesta",waiting:"{{i}} / {{n}} en espera",prev:"Chat en espera anterior",next:"Siguiente chat en espera",openReply:"Respuesta rápida: {{title}}",peek:"Cambiar chat en espera",peekNamed:"Cambiar a {{title}}",requests:"{{i}} / {{n}} solicitudes",subButton:"Subagentes: {{n}}",confirmArchive:"Confirmar el archivado de {{label}}",message:"Mensaje",expandWs:"Expandir espacio de trabajo",collapseWs:"Contraer espacio de trabajo",closeChat:"Cerrar chat",newChat:"Nuevo chat",noChats:"Sin conversaciones",openReviewErr:"No se pudo abrir la revisión",editorTip:"{{label}} — clic: abrir; clic derecho: cambiar",ctaTip:"{{label}} — clic: menú; clic derecho: {{label}}",editorNone:"Explorador / VSCode no disponible",chat:"Chat",chatGone:"Chat no disponible",terminal:"Terminal",editorSelectErr:"No se puede seleccionar el editor",openWorkspaceErr:"No se puede abrir el espacio de trabajo",layReview:"Revisar",layOpenRight:"Abrir panel derecho",layCloseRight:"Cerrar panel derecho",laySplitRight:"Dividir a la derecha",laySplitDown:"Dividir hacia abajo",layMoveReview:"Mover revisión a la derecha",layTerminal:"Terminal inferior",layRestore:"Restaurar diseño",layRestored:"Diseño anterior restaurado.",layFailed:"Error en la acción de diseño.",layPanelMenu:"Menú del panel — clic derecho: mostrar u ocultar el panel derecho",closePane:"Cerrar panel",railWorkspaces:"Espacios de trabajo",usageResetsIn:"reinicio:",usageRemaining:"restante",usagePeriod:"{{period}} {{pct}} restante",usage5hNone:"5 h no disponible",period5h:"5 h",periodWeek:"Semanal",usageUpdated:"Actualizado ahora mismo",usageRefreshing:"Actualizando uso…",usageWeekNone:"Semanal no disponible",usageAccounts:"{{n}} cuentas: abrir detalles",usageFailed:"error al actualizar el uso",leftWidth:"Ancho de la barra lateral izquierda",rightWidth:"Ancho del panel derecho",delTip:"Eliminar",delOne:"Eliminar {{label}}",delFinished:"Eliminar todos los completados",delTitleOne:"¿Eliminar {{label}}?",delTitleMany:"¿Eliminar {{n}} subagentes?",delPaseoOne:"Su historial también se eliminará. No se puede deshacer.",delPaseoMany:"Los subagentes de Paseo ({{n}}) se eliminarán con su historial. No se puede deshacer.",delHelperOne:"Este ayudante integrado solo sale de la lista; su texto se queda en el chat principal.",delHelperMany:"Los ayudantes integrados ({{n}}) solo salen de la lista; su texto se queda en el chat principal.",delRunningOne:"Aún se está ejecutando y se detendrá primero.",delRunningMany:"Los que están en ejecución ({{n}}) se detendrán primero.",delConfirm:"Eliminar",delFailed:"Subagentes no eliminados: {{n}}"},
 fr:{rmbReply:"Clic droit : réponse rapide",rmbRefresh:"Clic droit : actualiser",rmbGroup:"Clic droit : grouper par projet ou par statut",updateReady:"Une nouvelle version de Paseo Refined est disponible.",updateView:"Voir la mise à jour",loadChats:"Ouvrir pour charger les conversations",region:"Réponse rapide : {{title}}",open:"Ouvrir le chat",close:"Fermer la réponse rapide",expand:"Développer la réponse rapide",send:"Envoyer",reply:"Répondre…",followUp:"Envoyer un autre message…",submit:"Valider",dismiss:"Ignorer",other:"Autre réponse",waiting:"{{i}} / {{n}} en attente",prev:"Chat en attente précédent",next:"Chat en attente suivant",openReply:"Réponse rapide : {{title}}",peek:"Changer de chat en attente",peekNamed:"Passer à {{title}}",requests:"{{i}} / {{n}} demandes",subButton:"Sous-agents : {{n}}",confirmArchive:"Confirmer l’archivage de {{label}}",message:"Message",expandWs:"Développer l’espace de travail",collapseWs:"Réduire l’espace de travail",closeChat:"Fermer le chat",newChat:"Nouveau chat",noChats:"Aucune conversation",openReviewErr:"Impossible d’ouvrir la revue",editorTip:"{{label}} — clic : ouvrir ; clic droit : changer",ctaTip:"{{label}} — clic : menu ; clic droit : {{label}}",editorNone:"Explorateur / VSCode indisponible",chat:"Chat",chatGone:"Chat indisponible",terminal:"Terminal",editorSelectErr:"Impossible de sélectionner l’éditeur",openWorkspaceErr:"Impossible d’ouvrir l’espace de travail",layReview:"Revue",layOpenRight:"Ouvrir le panneau droit",layCloseRight:"Fermer le panneau droit",laySplitRight:"Diviser à droite",laySplitDown:"Diviser vers le bas",layMoveReview:"Déplacer la revue à droite",layTerminal:"Terminal en bas",layRestore:"Restaurer la disposition",layRestored:"Disposition précédente restaurée.",layFailed:"Échec de l’action de disposition.",layPanelMenu:"Menu du panneau — clic droit : afficher/masquer le panneau droit",closePane:"Fermer le panneau",railWorkspaces:"Espaces de travail",usageResetsIn:"réinit. :",usageRemaining:"restant",usagePeriod:"{{period}} {{pct}} restant",usage5hNone:"5 h indisponible",period5h:"5 h",periodWeek:"Hebdomadaire",usageUpdated:"Mis à jour à l’instant",usageRefreshing:"Actualisation de l’utilisation…",usageWeekNone:"Limite hebdomadaire indisponible",usageAccounts:"{{n}} comptes : ouvrir les détails",usageFailed:"échec de l’actualisation de l’utilisation",leftWidth:"Largeur de la barre latérale gauche",rightWidth:"Largeur du panneau droit",delTip:"Supprimer",delOne:"Supprimer {{label}}",delFinished:"Supprimer tous les terminés",delTitleOne:"Supprimer {{label}} ?",delTitleMany:"Supprimer {{n}} sous-agents ?",delPaseoOne:"Son historique sera supprimé aussi. Action irréversible.",delPaseoMany:"Les sous-agents Paseo ({{n}}) seront supprimés avec leur historique. Action irréversible.",delHelperOne:"Cet assistant intégré quitte seulement la liste ; son texte reste dans le chat parent.",delHelperMany:"Les assistants intégrés ({{n}}) quittent seulement la liste ; leur texte reste dans le chat parent.",delRunningOne:"Il est encore en cours et sera d’abord arrêté.",delRunningMany:"Ceux en cours ({{n}}) seront d’abord arrêtés.",delConfirm:"Supprimer",delFailed:"Sous-agents non supprimés : {{n}}"},
 "pt-BR":{rmbReply:"Clique direito: resposta rápida",rmbRefresh:"Clique direito: atualizar",rmbGroup:"Clique direito: agrupar por projeto ou status",updateReady:"Há uma nova versão do Paseo Refined.",updateView:"Ver atualização",loadChats:"Abrir para carregar conversas",region:"Resposta rápida: {{title}}",open:"Abrir chat",close:"Fechar resposta rápida",expand:"Expandir resposta rápida",send:"Enviar",reply:"Responder…",followUp:"Enviar outra mensagem…",submit:"Confirmar",dismiss:"Dispensar",other:"Outra resposta",waiting:"{{i}} / {{n}} aguardando",prev:"Chat aguardando anterior",next:"Próximo chat aguardando",openReply:"Resposta rápida: {{title}}",peek:"Trocar chat aguardando",peekNamed:"Ir para {{title}}",requests:"{{i}} / {{n}} solicitações",subButton:"Subagentes: {{n}}",confirmArchive:"Confirmar o arquivamento de {{label}}",message:"Mensagem",expandWs:"Expandir espaço de trabalho",collapseWs:"Recolher espaço de trabalho",closeChat:"Fechar chat",newChat:"Novo chat",noChats:"Nenhuma conversa",openReviewErr:"Não foi possível abrir a revisão",editorTip:"{{label}} — clique: abrir; clique direito: alternar",ctaTip:"{{label}} — clique: menu; clique direito: {{label}}",editorNone:"Explorer / VSCode indisponível",chat:"Chat",chatGone:"Chat indisponível",terminal:"Terminal",editorSelectErr:"Não foi possível selecionar o editor",openWorkspaceErr:"Não foi possível abrir o espaço de trabalho",layReview:"Revisar",layOpenRight:"Abrir painel direito",layCloseRight:"Fechar painel direito",laySplitRight:"Dividir à direita",laySplitDown:"Dividir para baixo",layMoveReview:"Mover revisão para a direita",layTerminal:"Terminal inferior",layRestore:"Restaurar layout",layRestored:"Layout anterior restaurado.",layFailed:"Falha na ação de layout.",layPanelMenu:"Menu do painel — clique direito: mostrar ou ocultar o painel direito",closePane:"Fechar painel",railWorkspaces:"Espaços de trabalho",usageResetsIn:"reinício:",usageRemaining:"restante",usagePeriod:"{{period}} {{pct}} restante",usage5hNone:"5 h indisponível",period5h:"5 h",periodWeek:"Semanal",usageUpdated:"Atualizado agora mesmo",usageRefreshing:"Atualizando uso…",usageWeekNone:"Semanal indisponível",usageAccounts:"{{n}} contas: abrir detalhes",usageFailed:"falha ao atualizar o uso",leftWidth:"Largura da barra lateral esquerda",rightWidth:"Largura do painel direito",delTip:"Excluir",delOne:"Excluir {{label}}",delFinished:"Excluir todos os concluídos",delTitleOne:"Excluir {{label}}?",delTitleMany:"Excluir {{n}} subagentes?",delPaseoOne:"O histórico também será excluído. Não é possível desfazer.",delPaseoMany:"Os subagentes do Paseo ({{n}}) serão excluídos com o histórico. Não é possível desfazer.",delHelperOne:"Este assistente integrado só sai da lista; o texto fica no chat principal.",delHelperMany:"Os assistentes integrados ({{n}}) só saem da lista; o texto fica no chat principal.",delRunningOne:"Ainda está em execução e será interrompido primeiro.",delRunningMany:"Os que estão em execução ({{n}}) serão interrompidos primeiro.",delConfirm:"Excluir",delFailed:"Subagentes não excluídos: {{n}}"},
 ru:{rmbReply:"ПКМ: быстрый ответ",rmbRefresh:"ПКМ: обновить",rmbGroup:"ПКМ: группировка по проекту или статусу",updateReady:"Доступна новая версия Paseo Refined.",updateView:"Открыть обновление",loadChats:"Откройте, чтобы загрузить беседы",region:"Быстрый ответ: {{title}}",open:"Открыть чат",close:"Закрыть быстрый ответ",expand:"Развернуть быстрый ответ",send:"Отправить",reply:"Ответить…",followUp:"Отправить ещё сообщение…",submit:"Подтвердить",dismiss:"Отклонить",other:"Другой ответ",waiting:"Ожидают: {{i}} / {{n}}",prev:"Предыдущий ожидающий чат",next:"Следующий ожидающий чат",openReply:"Быстрый ответ: {{title}}",peek:"Переключить ожидающий чат",peekNamed:"Переключить на {{title}}",requests:"Запросы: {{i}} / {{n}}",subButton:"Субагенты: {{n}}",confirmArchive:"Подтвердить архивацию {{label}}",message:"Сообщение",expandWs:"Развернуть рабочее пространство",collapseWs:"Свернуть рабочее пространство",closeChat:"Закрыть чат",newChat:"Новый чат",noChats:"Нет бесед",openReviewErr:"Не удалось открыть ревью",editorTip:"{{label}} — клик: открыть; ПКМ: переключить",ctaTip:"{{label}} — клик: меню; ПКМ: {{label}}",editorNone:"Проводник / VSCode недоступен",chat:"Чат",chatGone:"Чат недоступен",terminal:"Терминал",editorSelectErr:"Не удалось выбрать редактор",openWorkspaceErr:"Не удалось открыть рабочее пространство",layReview:"Ревью",layOpenRight:"Открыть правую панель",layCloseRight:"Закрыть правую панель",laySplitRight:"Разделить вправо",laySplitDown:"Разделить вниз",layMoveReview:"Переместить ревью вправо",layTerminal:"Терминал снизу",layRestore:"Восстановить раскладку",layRestored:"Предыдущая раскладка восстановлена.",layFailed:"Не удалось выполнить действие с раскладкой.",layPanelMenu:"Меню панели — правый клик: показать/скрыть правую панель",closePane:"Закрыть панель",railWorkspaces:"Рабочие пространства",usageResetsIn:"сброс:",usageRemaining:"осталось",usagePeriod:"{{period}}: осталось {{pct}}",usage5hNone:"5 ч недоступно",period5h:"5 ч",periodWeek:"Еженедельно",usageUpdated:"Обновлено только что",usageRefreshing:"Обновление использования…",usageWeekNone:"Недельный лимит недоступен",usageAccounts:"Аккаунтов: {{n}} — открыть подробности",usageFailed:"не удалось обновить использование",leftWidth:"Ширина левой боковой панели",rightWidth:"Ширина правой боковой панели",delTip:"Удалить",delOne:"Удалить {{label}}",delFinished:"Удалить все завершённые",delTitleOne:"Удалить {{label}}?",delTitleMany:"Удалить субагентов ({{n}})?",delPaseoOne:"Его история тоже будет удалена. Это нельзя отменить.",delPaseoMany:"Субагенты Paseo ({{n}}) будут удалены вместе с историей. Это нельзя отменить.",delHelperOne:"Этот встроенный помощник только исчезнет из списка; его текст останется в родительском чате.",delHelperMany:"Встроенные помощники ({{n}}) только исчезнут из списка; их текст останется в родительском чате.",delRunningOne:"Он ещё работает и сначала будет остановлен.",delRunningMany:"Работающие ({{n}}) сначала будут остановлены.",delConfirm:"Удалить",delFailed:"Не удалось удалить субагентов: {{n}}"},
 ar:{rmbReply:"نقر بالزر الأيمن: رد سريع",rmbRefresh:"نقر بالزر الأيمن: تحديث",rmbGroup:"نقر بالزر الأيمن: التجميع حسب المشروع أو الحالة",updateReady:"يتوفر إصدار جديد من Paseo Refined.",updateView:"عرض التحديث",loadChats:"افتح لتحميل المحادثات",region:"رد سريع: {{title}}",open:"فتح المحادثة",close:"إغلاق الرد السريع",expand:"توسيع الرد السريع",send:"إرسال",reply:"رد…",followUp:"أرسل متابعة…",submit:"تأكيد",dismiss:"تجاهل",other:"إجابة أخرى",waiting:"قيد الانتظار {{i}} / {{n}}",prev:"المحادثة المنتظرة السابقة",next:"المحادثة المنتظرة التالية",openReply:"رد سريع: {{title}}",peek:"تبديل المحادثة المنتظرة",peekNamed:"التبديل إلى {{title}}",requests:"الطلبات {{i}} / {{n}}",subButton:"الوكلاء الفرعيون: {{n}}",confirmArchive:"تأكيد أرشفة {{label}}",message:"رسالة",expandWs:"توسيع مساحة العمل",collapseWs:"طي مساحة العمل",closeChat:"إغلاق المحادثة",newChat:"محادثة جديدة",noChats:"لا توجد محادثات",openReviewErr:"تعذر فتح المراجعة",editorTip:"{{label}} — نقر: فتح؛ نقر بالزر الأيمن: تبديل",ctaTip:"{{label}} — نقر: القائمة؛ نقر بالزر الأيمن: {{label}}",editorNone:"المستكشف / VSCode غير متاح",chat:"محادثة",chatGone:"المحادثة غير متاحة",terminal:"الطرفية",editorSelectErr:"تعذّر اختيار المحرر",openWorkspaceErr:"تعذّر فتح مساحة العمل",layReview:"مراجعة",layOpenRight:"فتح الشريط الجانبي الأيمن",layCloseRight:"إغلاق الشريط الجانبي الأيمن",laySplitRight:"تقسيم إلى اليمين",laySplitDown:"تقسيم إلى الأسفل",layMoveReview:"نقل المراجعة إلى اليمين",layTerminal:"طرفية سفلية",layRestore:"استعادة التخطيط",layRestored:"تمت استعادة التخطيط السابق.",layFailed:"فشل إجراء التخطيط.",layPanelMenu:"قائمة اللوحة — نقر بالزر الأيمن: تبديل الشريط الجانبي الأيمن",closePane:"إغلاق الجزء",railWorkspaces:"مساحات العمل",usageResetsIn:"التجديد:",usageRemaining:"متبقٍ",usagePeriod:"{{period}} متبقٍ {{pct}}",usage5hNone:"5 س غير متاح",period5h:"5 س",periodWeek:"الأسبوعي",usageUpdated:"تم التحديث الآن",usageRefreshing:"جارٍ تحديث الاستخدام…",usageWeekNone:"الأسبوعي غير متاح",usageAccounts:"عدد الحسابات: {{n}} — فتح التفاصيل",usageFailed:"فشل تحديث الاستخدام",leftWidth:"عرض الشريط الجانبي الأيسر",rightWidth:"عرض الشريط الجانبي الأيمن",delTip:"حذف",delOne:"حذف {{label}}",delFinished:"حذف كل المكتملة",delTitleOne:"حذف {{label}}؟",delTitleMany:"حذف الوكلاء الفرعيين ({{n}})؟",delPaseoOne:"سيُحذف سجله أيضًا. لا يمكن التراجع عن ذلك.",delPaseoMany:"سيُحذف وكلاء Paseo الفرعيون ({{n}}) مع سجلهم. لا يمكن التراجع عن ذلك.",delHelperOne:"هذا المساعد المدمج يُزال من القائمة فقط؛ ويبقى نصه في المحادثة الأصلية.",delHelperMany:"المساعدون المدمجون ({{n}}) يُزالون من القائمة فقط؛ ويبقى نصهم في المحادثة الأصلية.",delRunningOne:"ما زال يعمل وسيُوقف أولًا.",delRunningMany:"الوكلاء العاملون ({{n}}) سيُوقفون أولًا.",delConfirm:"حذف",delFailed:"وكلاء فرعيون لم يُحذفوا: {{n}}"},
};
function qrStr(i18n,k,v){const lang=i18n?.resolvedLanguage??i18n?.language??"en",bag=QR_T[lang]??QR_T[lang.split("-")[0]]??QR_T.en,raw=bag[k]??QR_T.en[k]??k;return v?raw.replace(/\{\{(\w+)\}\}/g,(_,x)=>String(v[x]??"")):raw;}
// An edit's old and new text as one change: of the lines both start and end with, three stand on each side, once and unmarked (some agents send the whole file).
function editLines(old,now){
 // The line break at the end is not shown, except where it is the only change.
 const cut=text=>(text??"").replace(/\n$/,""),lines=text=>text?(cut(old)===cut(now)?text:cut(text)).split("\n"):[],a=lines(old),b=lines(now),least=Math.min(a.length,b.length);
 let top=0,end=0;
 while(top<least&&a[top]===b[top])top++;
 while(end<least-top&&a[a.length-1-end]===b[b.length-1-end])end++;
 const mark=(list,m)=>list.map(line=>m+line),more=n=>n>3?["  …"]:[];
 return [...more(top),...mark(a.slice(Math.max(0,top-3),top),"  "),...mark(a.slice(top,a.length-end),"- "),...mark(b.slice(top,b.length-end),"+ "),...mark(a.slice(a.length-end).slice(0,3),"  "),...more(end)].join("\n");
}
/** A change's text in runs of added, removed and other lines ("+++ b/file" and "--- a/file" are others; below "@@", "--- text" is a removed "-- text"). */
function diffParts(text){
 const parts=[];let head=true;
 for(const line of text.split("\n")){
  if(line.startsWith("@@"))head=false;else if(line.startsWith("diff "))head=true;
  const sign=head&&/^(\+\+\+|---) /.test(line)?undefined:/^[+-]/.exec(line)?.[0],last=parts[parts.length-1];
  if(last&&last.sign===sign)last.text+="\n"+line;else parts.push({sign,text:line});
 }
 return parts;
}
function permissionDetail(req){
 const str=(o,k)=>o&&typeof o[k]==="string"?o[k].trim():"";
 const d=req?.detail&&typeof req.detail==="object"?req.detail:null;
 if(req?.kind==="plan"){const x=str(req.metadata,"planText")||str(req.input,"plan");if(x)return x;}
 if(d){
  if(d.type==="shell"){const c=str(d,"command"),cwd=str(d,"cwd");if(c)return cwd?"$ "+c+"\n"+cwd:"$ "+c;}
  if(d.type==="read"||d.type==="edit"||d.type==="write"){const p=str(d,"filePath"),x=d.type==="read"?"":str(d,"unifiedDiff")||str(d,"content")||editLines(d.oldString,d.newString);if(p)return x?p+"\n"+x:p;}
  if(d.type==="search"){const q=str(d,"query");if(q)return q;}
  if(d.type==="fetch"){const u=str(d,"url");if(u)return u;}
  if(d.type==="plan"){const x=str(d,"text");if(x)return x;}
  if(d.type==="plain_text"){const x=str(d,"text")||str(d,"label");if(x)return x;}
  if(d.type==="worktree_setup"){const b=str(d,"branchName"),p=str(d,"worktreePath");if(b&&p)return b+" ("+p+")";if(p||b)return p||b;}
  if(d.type==="sub_agent"){const x=str(d,"description");if(x)return x;}
 }
 const inp=req?.input&&typeof req.input==="object"?req.input:null;
 // Its other arguments stand under it: the same command on another computer is another thing to allow.
 if(inp&&(str(inp,"command")||str(inp,"cmd")||Object.keys(inp).length===1))for(const k of["command","cmd","file_path","filePath","path","url","query","pattern"]){const v=str(inp,k),{[k]:_,...rest}=inp;if(v)return (k==="command"||k==="cmd"?"$ "+v:v)+(Object.keys(rest).length?"\n"+JSON.stringify(rest,null,1):"");}
 return d?.type==="unknown"&&d.input!=null||inp&&Object.keys(inp).length?JSON.stringify(d?.input??inp,null,1):null;
}
function mergePending(store,serverId,agentId,beforeKeys,list){
 store.getState().setPendingPermissions(serverId,prev=>{
  const next=new Map(prev??[]);
  const fresh=new Set();
  for(const req of list){const k=r(2812).derivePendingPermissionKey(agentId,req);fresh.add(k);next.set(k,{key:k,agentId,request:req});}
  for(const k of beforeKeys)if(!fresh.has(k))next.delete(k);
  return next;
 });
}
function waitingKeys(state){const out=[];for(const serverId of Object.keys(state.sessions??{})){const session=state.sessions[serverId];for(const p of session?.pendingPermissions?.values?.()??[]){const a=session.agents?.get?.(p.agentId)??session.agentDetails?.get?.(p.agentId);if(a?.archivedAt||a?.background)continue;out.push(serverId+"\n"+p.agentId+"\n"+p.key);}}return out.length?out:NONE;}
// The focused chat's card: its focused request, else its first one, else the chat itself (a follow-up).
function focusKey(focus,waiting){
 if(!focus)return null;
 const base=focus.serverId+"\n"+focus.agentId,own=waiting.filter(k=>k.startsWith(base+"\n"));
 return own.find(k=>k===base+"\n"+focus.requestKey)??own[0]??base;
}
// Codex sub-agents ask in their parent chat's name; the request's thread id is the sub-agent's.
function askerName(subagents,serverId,agentId,request){
 const id=request?.metadata?.threadId,at=id=>r(2219).providerSubagentKey(serverId,agentId,id),sub=typeof id==="string"?subagents.get(at(id))??subagents.get(at(""))?.get?.(at(id)):null; // 0.23: one map per parent chat
 return sub?r(3853).buildSubagentRowPresentationData({...sub,kind:"provider"}).label||null:null;
}
e.waitingKeys=waitingKeys;e.focusKey=focusKey;e.askerName=askerName;

// A bare check mark says no more than these; "Always allow", or an agent's own words for what happens, stand on the button.
const plainAllow=/^(yes|ok|allow|accept|approve|implement|run|continue|proceed)( once)?$/i;
// The one filled answer, never one that allows more than this request ("Always allow", "for this session", "and auto-accept edits"): Paseo's main one (`variant`), else the one the
// agent itself marks "allow_once" (ACP; Paseo passes its options on in the metadata), else only a plain word above. In doubt, or with two of them, none.
const moreWords=/always|session|forever|persist|don.?t ask|auto.?(accept|approve|run)|\bauto\b|for th(is|e) (chat|conversation|project|workspace|folder)|bypass|\b(all|every|whole)\b/i;
const optionKind=(a,request)=>{const m=request.metadata,list=m?.options??m?.rawRequest?.options;return Array.isArray(list)?list.find(o=>o?.optionId===a.id)?.kind:undefined;};
function allowsOnce(a,request){
 if(a.behavior!=="allow"||(a.variant??"primary")!=="primary"||moreWords.test(a.id+" "+a.label))return false;
 const kind=optionKind(a,request);
 return kind?kind==="allow_once":a.variant==="primary"||plainAllow.test(a.label);
}
const mainAction=(a,request)=>allowsOnce(a,request)&&!request.actions?.some(b=>b.id!==a.id&&allowsOnce(b,request)); // by id: Paseo's card keeps its first copy of the request
e.mainAction=mainAction;
// Half-width letters: a Korean, Chinese or Japanese one is as wide as two. About 40 fit a line of the card.
const letters=text=>{let n=0;for(const c of text)n+=c>"\u10ff"?2:1;return n;},rows=text=>text.split("\n").reduce((n,line)=>n+Math.max(1,Math.ceil(letters(line)/40)),0);
// A long answer shows two lines, the whole of it on hover and to screen readers. Not cut where that could hide what it does: its name (up to the dash, colon or full stop)
// may not fit them, another answer has the same name, or it allows more than this request.
const answerName=label=>label.split(/\s[-\u2013\u2014]\s|[:.;]\s|[\uff1a\u3002\uff1b]|\n/)[0].trim();
const cutAnswer=(a,request)=>{const name=answerName(a.label);return rows(a.label)>1&&letters(name)<=60&&!request.actions?.some(b=>b.id!==a.id&&answerName(b.label)===name)
 &&!(a.behavior==="allow"&&(optionKind(a,request)==="allow_always"||moreWords.test(a.id+" "+a.label)));};
e.cutAnswer=cutAnswer;

function appSettings(){try{return JSON.parse(localStorage.getItem("@paseo:app-settings"))??{};}catch{return {};}}
// `cut`: the label shows two lines, and the whole of it on hover.
function DockButton({label,description,cut,onPress,variant,disabled,selected}){
 const {theme}=r(d[5]).useUnistyles(),primary=variant==="primary",danger=variant==="danger";
 return jsx.jsx(r(d[7]).PressHighlight,{dataSet:primary?{paseoQrPrimary:"true"}:selected===undefined?undefined:{paseoQrAnswer:""},accessibilityRole:"button",accessibilityLabel:description?label+": "+description:label,"aria-pressed":selected,disabled, // told only for the answers of a question; the page drops accessibilityState
  onPress:event=>{event?.stopPropagation?.();if(!disabled)onPress();},
  style:({hovered,pressed})=>({minHeight:28,maxWidth:"100%",paddingHorizontal:10,paddingVertical:4,borderRadius:14,borderWidth:1,justifyContent:"center",opacity:disabled?.5:1,
   borderColor:primary?theme.colors.foreground:theme.colors.border,
   backgroundColor:primary?theme.colors.foreground:selected?theme.colors.surface3:hovered||pressed?theme.colors.surface2:"transparent"}),
  children:jsx.jsxs(View,{style:{gap:1},children:[jsx.jsx(Text,{...(cut&&{numberOfLines:2,ref:el=>{if(el)el.title=label;}}),style:{fontSize:ui(12),lineHeight:ui(16),color:primary?theme.colors.surface0:danger?theme.colors.destructive:theme.colors.foreground},children:label}),description?jsx.jsx(Text,{style:{fontSize:ui(11),lineHeight:ui(14),opacity:primary?.85:1,color:primary?theme.colors.surface0:theme.colors.foregroundMuted},children:description}):null]})});
}
// the page's direction, not the language's: Paseo keeps its left-to-right layout in Arabic
function qrRtl(){return typeof document!=="undefined"&&document.documentElement.dir==="rtl";}
e.qrRtl=qrRtl;
// A Korean, Japanese or Chinese character being typed: Enter and Escape belong to it (229: Safari and some input methods set no isComposing).
const composing=event=>!!event&&(event.isComposing===true||event.keyCode===229);
// The fill of what is open, one's own or a field: the theme's "control" color, or, where a plugin's theme makes that the page's own, Paseo's next shade.
const selectedFill=theme=>theme.colors[String(theme.colors.surface2).toLowerCase()===String(theme.colors.surface0).toLowerCase()?"surface3":"surface2"];
function DockInput({value,placeholder,hint,disabled,trailing,onChangeText,onSubmit,onEscape,label}){
 const {theme}=r(d[5]).useUnistyles(),inputRef=React.useRef(null);
 const fit=React.useCallback(()=>{const el=inputRef.current;if(!el||typeof el.scrollHeight!=="number")return;el.style.height="28px";const h=Math.min(160,Math.max(28,Math.ceil(el.scrollHeight)));el.style.height=h+"px";el.style.overflowY=el.scrollHeight>160?"auto":"hidden";},[]);
 React.useLayoutEffect(fit,[value,placeholder,fit]); // an empty box is as high as its placeholder
 return jsx.jsxs(View,{style:{position:"relative",flexGrow:1,flexShrink:1,flexBasis:"auto",minWidth:0,minHeight:28,borderRadius:14,flexDirection:"row",alignItems:"flex-end",opacity:disabled?.6:1,backgroundColor:selectedFill(theme)},children:[
  jsx.jsx(r(1160).TextInput,{ref:inputRef,value,placeholder,editable:!disabled,accessibilityLabel:label??placeholder,placeholderTextColor:theme.colors.foregroundMuted,onChangeText,onLayout:fit,multiline:true,numberOfLines:1,dataSet:{paseoQrInput:"true",paseoQrHint:hint},
   onKeyPress:event=>{const n=event.nativeEvent;if(composing(n))return;if(onEscape&&n.key==="Escape"){event.preventDefault?.();onEscape();return;}if(!disabled&&onSubmit&&n.key==="Enter"&&!n.shiftKey&&(appSettings().sendShortcut!=="mod-enter"||n.ctrlKey||n.metaKey)){event.preventDefault?.();onSubmit();}},
   style:{flexGrow:1,flexShrink:1,flexBasis:"auto",alignSelf:"stretch",minWidth:0,minHeight:28,maxHeight:160,paddingStart:10,paddingEnd:trailing?38:10,paddingVertical:5,borderWidth:0,backgroundColor:"transparent",color:theme.colors.foreground,fontSize:ui(12),lineHeight:ui(16),outlineStyle:"none"}}),
  trailing?jsx.jsx(View,{style:{position:"absolute",end:0,bottom:0},children:trailing}):null]});
}

function DiscAction({label,disabled,onPress,testID,bg,children}){
 const {theme}=r(d[5]).useUnistyles(),tooltip=r(d[6]);
 return jsx.jsxs(tooltip.Tooltip,{delayDuration:300,children:[jsx.jsx(tooltip.TooltipTrigger,{asChild:true,children:jsx.jsx(View,{onPointerDown:event=>event.stopPropagation(),children:jsx.jsx(r(d[7]).PressHighlight,{testID,disabled,accessible:true,accessibilityRole:"button",accessibilityLabel:label,accessibilityState:{disabled:!!disabled},onPress:event=>{event?.stopPropagation?.();if(!disabled)onPress?.();},style:{width:28,height:28,borderRadius:14,alignItems:"center",justifyContent:"center",flexShrink:0,opacity:disabled?.35:1},children:jsx.jsx(View,{style:{width:24,height:24,borderRadius:12,alignItems:"center",justifyContent:"center",backgroundColor:bg},children})})})}),jsx.jsx(tooltip.TooltipContent,{side:"top",offset:6,children:jsx.jsx(Text,{style:{fontSize:theme.fontSize.sm,color:theme.colors.popoverForeground},children:label})})]});
}
e.qrStr=qrStr;
// Theme CSS vars shared by LeftSidebarFrame (desktop) and every QuickReplyDock mount (desktop, overlay, compact drawer).
// Ref-counted so compact <600px (no LeftSidebarFrame) keeps them and the last unmount removes them.
// Paseo's own setting for a message to a running chat (default: into the running turn). Without it the server stops the turn.
function sendAs(session,waits){const v=appSettings().sendBehavior;return v==="interrupt"||v==="queue"&&waits?"interrupt":v==="queue"&&session?.serverInfo?.features?.agentMessageQueue?v:"steer";}
let themeVarUsers=0;
function useSidebarThemeVars(theme){
 React.useLayoutEffect(()=>{if(typeof document==="undefined")return;themeVarUsers++;return()=>{if(--themeVarUsers>0)return;const st=document.documentElement.style;st.removeProperty("--paseo-feedback-hover");st.removeProperty("--paseo-feedback-selected");st.removeProperty("--paseo-panel-selected");st.removeProperty("--paseo-status-failed");st.removeProperty("--paseo-card");st.removeProperty("--paseo-card-border");};},[]);
 const dark=isDarkTheme(theme),failed=failedInk(theme);
 React.useLayoutEffect(()=>{if(typeof document==="undefined")return;const st=document.documentElement.style;st.setProperty("--paseo-feedback-hover",theme.colors.surface1);st.setProperty("--paseo-feedback-selected",selectedFill(theme));st.setProperty("--paseo-panel-selected",theme.colors[dark?"surface2":"surface3"]);st.setProperty("--paseo-status-failed",failed);st.setProperty("--paseo-card",theme.colors.surface0);st.setProperty("--paseo-card-border",dark?theme.colors.border:"transparent");},[theme.colors.surface0,theme.colors.surface1,theme.colors.surface2,theme.colors.surface3,theme.colors.border,dark,failed]);
}
e.useSidebarThemeVars=useSidebarThemeVars;
// Our fixed sizes suit Paseo's default interface font (its small text: 12px) and follow its setting: --paseo-ui on <html>, its small text over 12, read by the
// stylesheet and through ui(px) by our modules. Not set at the default, or where the theme can't be read. Texts stop at 9px, Paseo's own smallest.
const uiScale=theme=>{const s=theme?.fontSize?.sm/12;return s>0&&s<Infinity?s:1;};
const ui=(px,least=9)=>"max("+least+"px,"+px+"px*var(--paseo-ui,1))";
const setUiScale=()=>optional(()=>{const s=uiScale(r(d[5]).UnistylesRuntime.getTheme()),st=document.documentElement.style;if(s===1)st.removeProperty("--paseo-ui");else if(st.getPropertyValue("--paseo-ui")!==String(s))st.setProperty("--paseo-ui",String(s));});
if(typeof document!=="undefined"){optional(()=>r(d[5]).StyleSheet.addChangeListener(setUiScale));setUiScale();}
e.ui=ui;
/** That factor for sizes a module works out itself; the component is drawn again when it changes. */
e.useUiScale=()=>uiScale(r(d[5]).useUnistyles().theme);
// Host sidebar view selection (module 4983 in 0.19.2); a missing export on a future bundle falls back to "default".
let viewSelectionHook;
function sidebarViewSelectionHook(){if(viewSelectionHook===undefined){try{viewSelectionHook=r(3758)?.useSidebarViewSelection??null;}catch{viewSelectionHook=null;}if(typeof viewSelectionHook!=="function")viewSelectionHook=null;}return viewSelectionHook;}
const DEFAULT_VIEW={status:"ready",selection:"default"};
// True while a plugin's sidebar view (SidebarViewSlot) stands in the left panel instead of the workspace list.
function usePluginView(){const hook=sidebarViewSelectionHook(),view=hook?hook().state??DEFAULT_VIEW:DEFAULT_VIEW,plugins=r(808).useInstalledPlugins();return view.status==="ready"&&view.selection!=="default"&&r(3757).sidebarViews(plugins).some(v=>v.id===view.selection);}
e.usePluginView=usePluginView;
// An open menu, popover, listbox or dialog (outside the dock) owns Escape first; so does a plugin's own (Popover API).
function openLayer(dock){if(optional(()=>document.querySelector(":popover-open")))return true;for(const el of document.querySelectorAll('[role="menu"],[role="dialog"],[role="alertdialog"],[role="listbox"]')){if(dock?.contains?.(el))continue;if(el.getClientRects().length)return true;}return false;}
// A dock that stays mounted in a closed desktop sidebar or closed compact drawer must not own global Escape.
function dockVisible(el){
 if(!el||!el.isConnected||typeof el.getBoundingClientRect!=="function")return false;
 const b=el.getBoundingClientRect();
 if(b.width<1||b.height<1||b.right<=0||b.bottom<=0||b.left>=window.innerWidth||b.top>=window.innerHeight)return false;
 for(let n=el;n&&n.nodeType===1;n=n.parentElement){if(n.inert||n.getAttribute("aria-hidden")==="true")return false;const cs=getComputedStyle(n);if(cs.display==="none"||cs.visibility==="hidden"||Number(cs.opacity)===0)return false;}
 const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
 return !!hit&&el.contains(hit);
}
e.QuickReplyDock=function QuickReplyDock(){
 const surface=usePanelSurface();
 const {theme}=r(d[5]).useUnistyles(),{t,i18n}=r(637).useTranslation(),toast=r(d[10]).useToast();
 const compact=r(d[16]).useIsCompactFormFactor();
 useSidebarThemeVars(theme);
 // A plugin sidebar view (SidebarViewSlot) replaces the default sidebar: render nothing and leave Escape alone.
 const pluginView=usePluginView();
 const store=r(663).useSessionStore,select=r(2927).useStoreWithEqualityFn;
 const focus=useQuickFocus(),mini=useQuickMini(),waiting=select(store,waitingKeys,sameList);
 // Paseo's saved copy of a chat holds no requests, and after a reload its server sends only the chats that changed since: one that waits came back as "working".
 // Its workspace still says that something waits there, so each running chat in it is read once per load. Paseo 0.21.3's chat list can arrive after that and take
 // the requests away again: a chat that comes back here is read again, at most twice.
 const unhydrated=select(store,state=>{const out=[];for(const serverId of Object.keys(state.sessions??{})){const ss=state.sessions[serverId];if(!ss?.client)continue;const asks=new Set();for(const w of ss.workspaces?.values?.()??[])if(w.status==="needs_input")asks.add(w.id);if(!asks.size)continue;const have=new Set();for(const p of ss.pendingPermissions?.values?.()??[])have.add(p.agentId);for(const a of ss.agents?.values?.()??[])if(a.status==="running"&&!a.archivedAt&&!a.background&&!have.has(a.id)&&asks.has(a.workspaceId))out.push(serverId+"\n"+a.id);}return out.length?out:NONE;},sameList);
 const hydratedRef=React.useRef(new Map()),mountedRef=React.useRef(true);
 React.useEffect(()=>{mountedRef.current=true;return()=>{mountedRef.current=false;};},[]);
 React.useEffect(()=>{
  // A plugin sidebar view owns the sidebar: no duplicate daemon RPCs from this hidden dock.
  if(pluginView)return;
  const reads=hydratedRef.current;
  for(const [k,read] of reads)if(!unhydrated.includes(k))read.here=false;
  for(const k of unhydrated){
   const read=reads.get(k)??{here:false,times:0};
   if(read.here||read.times>2)continue;
   read.here=true;read.times++;reads.set(k,read);
   const {serverId,agentId}=splitKey(k),ss=store.getState().sessions[serverId],client=ss?.client;
   if(!client?.fetchAgent)continue;
   const beforeKeys=[];for(const [pk,p] of ss.pendingPermissions??[])if(p.agentId===agentId)beforeKeys.push(pk);
   client.fetchAgent({agentId}).then(res=>{const list=res?.agent?.pendingPermissions;if(!mountedRef.current||!list?.length)return;const host=optional(()=>r(448).getHostRuntimeStore());if(host?.acceptFetchedAgent)host.acceptFetchedAgent(serverId,res);else mergePending(store,serverId,agentId,beforeKeys,list);},()=>{reads.delete(k);});
  }
 },[unhydrated,pluginView]);
 const base=focus?focus.serverId+"\n"+focus.agentId:null,key=focusKey(focus,waiting),isWaiting=key!==base;
 const agent=select(store,state=>{if(!focus)return null;const session=state.sessions[focus.serverId];return session?.agents?.get?.(focus.agentId)??session?.agentDetails?.get?.(focus.agentId)??null;});
 const agentsLoaded=select(store,state=>{if(!focus)return false;const ss=state.sessions[focus.serverId];return ss?.hasHydratedAgents===true||(ss?.agents?.size??0)>0;});
 const hydratedHosts=select(store,state=>Object.entries(state.sessions??{}).filter(([,ss])=>ss?.hasHydratedAgents===true&&ss.hasHydratedWorkspaces===true).map(([id])=>id).sort().join("\n"));
 const workspace=select(store,state=>focus?state.sessions[focus.serverId]?.workspaces?.get?.(agent?.workspaceId)??null:null),hosts=optional(()=>r(448).useHosts())??NONE;
 const pending=select(store,state=>{if(!focus)return NONE;const out=[];for(const p of state.sessions[focus.serverId]?.pendingPermissions?.values?.()??[])if(p.agentId===focus.agentId)out.push(p);return out.length?out:NONE;},sameList);
 // A chat restored after a restart whose host is not connected yet: nothing to show, and other waiting chats may come up.
 const blank=Boolean(focus)&&!agent&&!pending.length;
 // Resolved, archived, or deleted: advance to the next waiting chat, or hide.
 const prev=React.useRef({base:null,waiting:false}),seenAgent=React.useRef(null),dismissedRef=React.useRef(new Set());
 const miniSeenRef={get current(){return quickSeen;},set current(value){quickSeen=value;}};
 // Close tucks the stack into a peeking strip while any chat waits; otherwise it hides.
 const close=React.useCallback(()=>{
  const others=waiting.filter(k=>k!==key);
  if(!isWaiting){const unseen=others.find(k=>!miniSeenRef.current.has(k));if(unseen){focusQuickReply(splitKey(unseen));return;}}
  if(isWaiting||others.length){if(!isWaiting)focusQuickReply(splitKey(others[0]),true);miniSeenRef.current=new Set(waiting);minimizeQuickReply(true);
   // Escape in the field: the field goes, and the focus with it. The button that unfolds the card gets it, once drawn.
   setTimeout(()=>dockRef.current?.querySelector?.('[data-testid="sidebar-quick-reply-close"]')?.focus());return;}
  focusQuickReply(null);
 },[waiting,isWaiting,key]);
 React.useEffect(()=>{
  const liveSet=new Set(waiting);
  for(const k of dismissedRef.current)if(!liveSet.has(k))dismissedRef.current.delete(k);
  if(key&&!blank){dismissedRef.current.delete(key);if(mini&&!pluginView){const fresh=waiting.find(k=>!miniSeenRef.current.has(k));if(fresh){focusQuickReply(splitKey(fresh));return;}
   // Gone for good, not just missing after a reload: the server's own lists are in, and its chat is not one whose requests are still to be read.
   {const hydrated=new Set(hydratedHosts.split("\n"));let pruned=false;for(const k of miniSeenRef.current)if(!liveSet.has(k)&&hydrated.has(k.split("\n")[0])&&!unhydrated.some(chat=>k.startsWith(chat+"\n"))){miniSeenRef.current.delete(k);pruned=true;}if(pruned)persistQuick();}}return;}
  if(pluginView)return;
  const next=waiting.find(k=>!dismissedRef.current.has(k));
  if(next)focusQuickReply(splitKey(next));
 },[waiting,key,blank,pluginView,mini,agentsLoaded,hydratedHosts,unhydrated]);
 React.useEffect(()=>{
  const was=prev.current.base===base&&prev.current.waiting;
  prev.current={base,waiting:isWaiting};
  if(!base){seenAgent.current=null;return;}
  const leave=()=>{dropDraft(base);const next=waiting.find(k=>!k.startsWith(base+"\n")&&!dismissedRef.current.has(k));focusQuickReply(next?splitKey(next):null,true);};
  // A chat restored after restart that its loaded host no longer lists is dropped.
  if(quickRestored===base&&!agent&&agentsLoaded){quickRestored=null;leave();return;}
  if(agent)quickRestored=null;
  if(agent?.archivedAt||(seenAgent.current===base&&!agent)){leave();return;}
  if(agent)seenAgent.current=base;
  if(was&&!isWaiting){const next=waiting.find(k=>k!==key&&!dismissedRef.current.has(k));focusQuickReply(next?splitKey(next):null,true);}
  // Hold on to the request now shown: an answered one that comes back must not take its place under the pointer.
  else if(isWaiting&&quickFocus===focus&&base+"\n"+focus.requestKey!==key)focusQuickReply(splitKey(key),true);
 },[base,key,focus,isWaiting,agent,waiting,agentsLoaded]);
 // Escape closes the dock from anywhere inside it (a field does so itself: onEscape), and does nothing on a closed one. With the focus elsewhere Escape is Paseo's (it stops the open chat).
 React.useEffect(()=>{
  const keys=globalThis.__paseoRefined?.keys; // the loader's: Paseo's shortcuts take the key before any listener added here
  if(!key||pluginView||!keys)return;
  const onKey=event=>{const at=document.activeElement;if(event.key!=="Escape"||composing(event)||!dockRef.current?.contains(at)||at.matches("textarea")||!dockVisible(dockRef.current)||openLayer(dockRef.current))return;event.preventDefault();event.stopImmediatePropagation();if(!quickMini)close();};
  keys.add(onKey);
  return()=>keys.delete(onKey);
 },[key,close,pluginView]);
 const permission=pending.find(p=>base+"\n"+p.key===key)??pending[0]??null,request=permission?.request??null,Q=r(3996);
 const subagents=r(2219).useProviderSubagentStore(state=>state.descriptors);
 const questions=request?.kind==="question"?Q.parseQuestionFormQuestions(request.input):null;
 // Typed and picked answers, one form per request; gone once sent.
 const reqKey=permission?base+"\n"+permission.key:null,[forms,setForms]=useKept("forms"),{selected,other,text:formText}=forms[reqKey]??NO_FORM;
 const setForm=(part,change)=>setForms(prev=>{const f=prev[reqKey]??NO_FORM;return {...prev,[reqKey]:{...f,[part]:change(f[part])}};}),setSelected=change=>setForm("selected",change),setOther=change=>setForm("other",change);
 const [drafts,setDrafts]=useKept("drafts"),[busyKeys,setBusyKeys]=React.useState(()=>new Set());
 const busyRef=React.useRef(new Set());
 const busy=base!==null&&busyKeys.has(base);
 // A question's reply belongs to that question, any other text to the chat.
 const text=questions?formText:base!==null?drafts[base]??"":"",setText=v=>{if(questions)setForm("text",()=>v);else if(base!==null)setDrafts(prev=>({...prev,[base]:v}));},dropDraft=k=>setDrafts(prev=>without(prev,k));
 // When this request came up, or its card opened: the second half of a double-click must not answer it.
 const shownAt=React.useRef(0);
 React.useLayoutEffect(()=>{shownAt.current=performance.now();},[reqKey,mini]);
 React.useEffect(()=>{if(!focus||pluginView)return;let live=true;const ss=store.getState().sessions[focus.serverId],client=ss?.client;
  const beforeKeys=[];for(const [pk,p] of ss?.pendingPermissions??[])if(p.agentId===focus.agentId)beforeKeys.push(pk);
  if(client&&ss.serverInfo?.features?.providerSubagents)r(2219).refreshProviderSubagents(client,focus.serverId,focus.agentId).catch(()=>{});
  client?.fetchAgent?.({agentId:focus.agentId}).then(res=>{const list=res?.agent?.pendingPermissions;if(!live||!Array.isArray(list))return;mergePending(store,focus.serverId,focus.agentId,beforeKeys,list);},()=>{});
  return()=>{live=false;};},[base,pluginView,agentsLoaded]);
 // Non-passive wheel listener on dock wrapper (hoisted above early return to satisfy React Rules of Hooks).
 const [qrSb,setQrSb]=React.useState(0),qrScrollRef=React.useRef(null),wheelG=React.useRef({acc:0,last:0,locked:false}),dockRef=React.useRef(null),wheelHandlerRef=React.useRef(null);
 const shown=Boolean(focus)&&!blank&&!pluginView;
 React.useEffect(()=>{
  if(!shown)return;
  const el=dockRef.current;
  if(!el||typeof el.addEventListener!=="function")return;
  const onWheel=event=>wheelHandlerRef.current?.(event);
  el.addEventListener("wheel",onWheel,{passive:false});
  return()=>el.removeEventListener("wheel",onWheel);
 },[shown]);
 // Closing (answered, closed, nothing left to ask): the dock leaves in place instead of vanishing.
 // (React Native Web hands the ref back on some renders too: only a dock still gone after the commit leaves.)
 const setDockRef=React.useCallback(node=>{const old=dockRef.current;dockRef.current=node;if(node||!old?.isConnected||reducedMotion())return;
  const spot={parent:old.parentNode,next:old.nextSibling,rect:old.getBoundingClientRect()},copy=stillCopy(old);
  // Once per dock: the ref can be handed back and taken again, which left two copies. Answered just before: the copy as it was then.
  queueMicrotask(()=>{if(old.isConnected||dockRef.current||old.__paseoLeft)return;old.__paseoLeft=true;
   const shot=dockShot?.dock===old&&Date.now()-dockShot.at<1500?dockShot:null;dockShot=null;
   leaveInPlace(shot?.copy??copy,null,shot?{...spot,rect:shot.rect}:spot);});},[]);
 // Collapsing or expanding: height and the opened part fade together, from the height noted just before.
 React.useLayoutEffect(()=>{
  const from=quickFromHeight,el=dockRef.current;quickFromHeight=0;
  const moved=()=>el?.dispatchEvent?.(new Event("scroll")); // the open hover text of a button that has moved: Paseo places it again, or closes it, when the page scrolls
  moved();
  if(!from||!el||reducedMotion())return;
  const to=el.getBoundingClientRect().height;if(Math.abs(to-from)<1)return;
  el.animate([{height:from+"px",overflow:"hidden"},{height:to+"px",overflow:"hidden"}],{duration:QR_MS,easing:QR_EASE}).onfinish=moved;
  const card=el.querySelector('[data-paseo-qr="card"]');
  if(!mini&&card)for(const part of [...card.children].slice(1))part.animate([{opacity:0},{opacity:1}],{duration:QR_MS,easing:"ease-out"});
 },[mini]);
 if(!shown)return null;

 // True once delivered.
 const run=async(targetKey,serverId,job)=>{if(busyRef.current.has(targetKey))return false;busyRef.current.add(targetKey);setBusyKeys(new Set(busyRef.current));try{const client=store.getState().sessions[serverId]?.client;if(!client)throw new Error(t("common.errors.daemonClientUnavailable"));await job(client);return true;}catch(error){toast.error(error instanceof Error?error.message:String(error));return false;}finally{busyRef.current.delete(targetKey);setBusyKeys(new Set(busyRef.current));}};
 const respond=response=>{if(!request||performance.now()-shownAt.current<500)return;const target=focus,reqId=request.id;run(base,target.serverId,client=>client.respondToPermissionAndWait(target.agentId,reqId,response,15e3)).then(ok=>{if(ok)setForms(prev=>without(prev,reqKey));});};
 const actionResponse=a=>a.behavior==="allow"?{behavior:"allow",selectedActionId:a.id}:{behavior:"deny",selectedActionId:a.id,message:"Denied by user"};
 const send=()=>{const body=text.trim();if(!body)return;const target=focus,targetKey=base,sent=text;run(targetKey,target.serverId,async client=>{await client.sendAgentMessage(target.agentId,body,{activeTurnBehavior:sendAs(store.getState().sessions[target.serverId],pending.length>0)});setDrafts(prev=>{if(prev[targetKey]!==sent)return prev;const n={...prev};delete n[targetKey];return n;});});};
 const canSwitch=waiting.length>(isWaiting?1:0),index=waiting.indexOf(key),go=step=>{if(!waiting.length)return;focusQuickReply(splitKey(waiting[index<0?0:(index+step+waiting.length)%waiting.length]),true);};
 wheelHandlerRef.current=waiting.length>1?event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return; // a pinch (Chrome reports it as Ctrl+wheel), zoom or sideways scroll
  const sc=event?.target?.closest?.('textarea,[data-paseo-qr="scroll"]');
  if(sc&&sc.scrollHeight>sc.clientHeight+1)return;
  const dy=event?.deltaY??0,dx=event?.deltaX??0,delta=Math.abs(dy)>=Math.abs(dx)?dy:dx;
  if(!delta)return;
  event?.preventDefault?.();event?.stopPropagation?.();
  const now=Date.now(),g=wheelG.current;if(now-g.last>150){g.acc=0;g.locked=false;}g.last=now;if(g.locked)return;g.acc+=delta;if(Math.abs(g.acc)<80)return;const stepDir=g.acc>0?1:-1;g.acc=0;g.locked=true;go(stepDir);
 }:null;
 const measureSb=()=>{const sv=qrScrollRef.current,n=sv?.getScrollableNode?.()??sv,w=n&&typeof n.offsetWidth==="number"?Math.max(0,n.offsetWidth-n.clientWidth):0;setQrSb(p=>p===w?p:w);};
 const dark=isDarkTheme(theme);
 const bucket=isWaiting?"needs_input":agent?r(d[22]).deriveSidebarStateBucket(agent):"done";
 const chatTitle=agent?.title?.trim()||agent?.provider||qrStr(i18n,"chat"),asker=askerName(subagents,focus.serverId,focus.agentId,request),title=asker?asker+" · "+chatTitle:chatTitle;
 // The workspace as the sidebar names it; the host only where Paseo has several.
 const place=[appSettings().workspaceTitleSource==="branch"&&workspace?.currentBranch||workspace?.name,hosts.length>1&&hosts.find(host=>host.serverId===focus.serverId)?.label].filter(Boolean).join(" · ");
 const small={fontSize:ui(12),lineHeight:ui(16),color:theme.colors.foregroundMuted};
 const bodyText={fontSize:theme.fontSize.sm,lineHeight:ui(18),color:theme.colors.foreground};

 const header=jsx.jsxs(View,{style:{flexDirection:"row",alignItems:"center",gap:4,minWidth:0},children:[
  jsx.jsx(View,{dataSet:{paseoStatus:bucket},style:{width:24,height:24,alignItems:"center",justifyContent:"center",flexShrink:0},children:sweep(bucket,jsx.jsx(ChatProviderIcon,{provider:modelIconProvider(agent?.runtimeInfo?.model,modelIconProvider(agent?.model,agent?.provider)),serverId:focus.serverId,color:statusInk(bucket,theme)}))}),
  jsx.jsxs(View,{style:{flex:1,minWidth:0},children:[jsx.jsx(Text,{numberOfLines:1,style:{...bodyText,fontWeight:"600"},children:title}),
   place&&!mini?jsx.jsx(Text,{testID:"sidebar-quick-reply-place",numberOfLines:1,style:small,children:place}):null]}),
  jsx.jsx(IconAction,{icon:icons.ExternalLink,label:qrStr(i18n,"open"),testID:"sidebar-quick-reply-open",onPress:()=>{r(d[19]).navigateToAgent({serverId:focus.serverId,agentId:focus.agentId});}}),
  jsx.jsx(IconAction,{icon:mini?icons.ChevronUp:icons.ChevronDown,label:qrStr(i18n,mini?"expand":"close"),testID:"sidebar-quick-reply-close",onPress:mini?()=>minimizeQuickReply(false):close})]});
 const hidden=!isWaiting&&pending.length>1,switcher=canSwitch||hidden?jsx.jsxs(View,{testID:"sidebar-quick-reply-switcher",style:{flexDirection:"row",alignItems:"center",gap:4,minWidth:0},children:[
  canSwitch?jsx.jsx(IconAction,{icon:qrRtl()?icons.ChevronRight:icons.ChevronLeft,label:qrStr(i18n,"prev"),onPress:()=>go(-1)}):null,
  canSwitch?jsx.jsx(Text,{numberOfLines:1,style:{...small,flexShrink:1,minWidth:0,fontVariant:["tabular-nums"]},children:qrStr(i18n,"waiting",{i:index<0?"–":index+1,n:waiting.length})}):null,
  canSwitch?jsx.jsx(IconAction,{icon:qrRtl()?icons.ChevronLeft:icons.ChevronRight,label:qrStr(i18n,"next"),onPress:()=>go(1)}):null,
  hidden?jsx.jsx(Text,{testID:"sidebar-quick-reply-requests",numberOfLines:1,style:{...small,marginStart:"auto",flexShrink:0,fontVariant:["tabular-nums"]},children:qrStr(i18n,"requests",{i:1,n:pending.length})}):null]}):null;

 // deny/accept: {label, onPress, disabled} shown as icons. Hide ArrowUp (Send) during question forms.
 const isQuestionForm=Boolean(request&&questions);
 let body=null,choices=null,long=false,together=false,deny=null,accept=null,field=null;
 if(request&&questions){
  const oq=questions.findIndex(q=>Q.questionShowsTextInput(q));
  const answers=()=>({...request.input,answers:Q.buildQuestionFormAnswers(questions,selected,other)});
  // As in Paseo's own form, a question with one answer holds a picked option or typed text, never both (the typed text would go out, whatever was picked last).
  const type=(qi,v)=>{setOther(prev=>({...prev,[qi]:v}));if(v.trim()&&!questions[qi].multiSelect)setSelected(prev=>without(prev,qi));};
  const submitAnswers=()=>{if(Q.areQuestionsAnswered(questions,selected,other))respond({behavior:"allow",updatedInput:answers()});};
  long=together=questions.some(q=>q.options.some(o=>rows([o.label,o.description??""].join(" "))>1));
  body=jsx.jsx(View,{style:{gap:8,minWidth:0},children:questions.map((q,qi)=>jsx.jsxs(View,{style:{gap:6,minWidth:0},children:[
   questions.length>1&&q.header?jsx.jsx(Text,{style:small,children:q.header}):null, // one question: Paseo's form shows no heading either
   jsx.jsx(Text,{style:bodyText,children:q.question}),
   q.options.length?jsx.jsx(View,{style:{flexDirection:"row",flexWrap:"wrap",gap:6,minWidth:0},children:q.options.map((o,oi)=>jsx.jsx(DockButton,{label:o.label,description:[o.description,o.preview].filter(Boolean).join("\n"),selected:!!selected[qi]?.has(oi),disabled:busy,onPress:()=>{setSelected(prev=>{const was=prev[qi]?.has(oi),next=new Set(q.multiSelect?prev[qi]??[]:[]);if(was)next.delete(oi);else next.add(oi);return {...prev,[qi]:next};});if(!q.multiSelect)setOther(prev=>without(prev,qi));}},oi))}):null,
   qi!==oq&&Q.questionShowsTextInput(q)?jsx.jsx(View,{style:{paddingEnd:Math.max(0,64-qrSb)},children:jsx.jsx(DockInput,{disabled:busy,trailing:jsx.jsx(DiscAction,{label:qrStr(i18n,"submit"),disabled:busy||!Q.areQuestionsAnswered(questions,selected,other)||!(other[qi]??"").trim(),onPress:submitAnswers,bg:theme.colors.foreground,children:jsx.jsx(icons.ArrowUp,{size:14,strokeWidth:2.25,color:theme.colors.surface0})}),value:other[qi]??"",placeholder:q.placeholder??qrStr(i18n,"other"),onChangeText:v=>type(qi,v),onSubmit:submitAnswers,onEscape:close})}):null]},qi))});
  deny={label:Q.resolveDismissLabel(questions,qrStr(i18n,"dismiss")),onPress:()=>respond(Q.shouldSubmitEmptyOnDismiss(questions)?{behavior:"allow",updatedInput:answers()}:{behavior:"deny",message:"Dismissed by user"})};
  accept={label:qrStr(i18n,"submit"),disabled:!Q.areQuestionsAnswered(questions,selected,other),onPress:submitAnswers};
  if(oq>=0)field={value:other[oq]??"",placeholder:questions[oq].placeholder??qrStr(i18n,"other"),onChangeText:v=>type(oq,v),submit:submitAnswers};
 }else if(request){
  const plan=request.kind==="plan";
  const actions=request.kind==="question"?NONE:Array.isArray(request.actions)&&request.actions.length?request.actions:[{id:"reject",label:t("agentStream.permission.deny"),behavior:"deny",variant:"danger"},{id:"accept",label:t(plan?"agentStream.permission.implement":"agentStream.permission.accept"),behavior:"allow",variant:"primary"}];
  const denies=actions.filter(a=>a.behavior!=="allow"),allows=actions.filter(a=>a.behavior==="allow"),iconic=denies.length<=1&&allows.length<=1&&(!allows[0]||!request.actions?.length||plainAllow.test(allows[0].label)&&mainAction(allows[0],request));
  if(iconic){deny=denies[0]?{label:denies[0].label,onPress:()=>respond(actionResponse(denies[0]))}:null;accept=allows[0]?{label:allows[0].label,onPress:()=>respond(actionResponse(allows[0]))}:null;}
  // A whole file of 300 KB made each letter typed here wait 50 ms.
  const full=permissionDetail(request),detail=full?.length>2e4?full.slice(0,2e4)+"\n… +"+(full.length-2e4):full;
  // Paseo's code font for commands, files and edits (its interface font goes to all text without data-pmono); a plan is prose.
  body=jsx.jsxs(View,{style:{gap:6,minWidth:0},children:[
   jsx.jsx(Text,{numberOfLines:3,style:bodyText,children:plan?t("agentStream.permission.plan"):request.title??request.name??t("agentStream.permission.required")}),
   detail?jsx.jsx(View,{style:{paddingHorizontal:8,paddingVertical:5,borderRadius:8,backgroundColor:theme.colors.surface1},children:(request.detail?.type==="edit"?diffParts(detail):[{text:detail}]).map(({sign,text},i)=>{
    const ink=sign==="+"?theme.colors.diffAddition:sign==="-"?theme.colors.diffDeletion:null;
    return jsx.jsx(Text,{dir:request.detail?.type==="edit"?"ltr":undefined,dataSet:plan?undefined:{pmono:""},style:{fontSize:ui(11),lineHeight:ui(15),fontFamily:plan?undefined:theme.fontFamily?.mono??"monospace",color:theme.colors.foreground,...(ink&&{backgroundColor:"var(--paseo-none,color-mix(in srgb,"+ink+" 18%,transparent))"})},children:text},i);})}):null,
   request.description&&request.description!==detail?jsx.jsx(Text,{style:small,children:request.description}):null]});
  // Short answers stand below the scrolling text and stay in view. Long ones scroll with it (in an area of their own only the first showed), but not under a long command, which would push them out of view.
  long=!iconic&&actions.some(a=>rows(a.label)>1);together=long&&rows([detail,request.description].filter(Boolean).join("\n"))<=8;
  choices=!iconic?jsx.jsx(View,{style:{flexDirection:"row",flexWrap:"wrap",gap:6,justifyContent:"flex-end"},children:actions.map(a=>jsx.jsx(DockButton,{label:a.label,cut:cutAnswer(a,request),variant:mainAction(a,request)?"primary":a.variant==="danger"?"danger":"secondary",disabled:busy,onPress:()=>respond(actionResponse(a))},a.id))}):null;
 }
 // In an answer field, Enter and Send only submit (nothing happens while another question is open); without one, typed text is feedback and goes with a deny.
 const qText=field?field.value:text,qSend=()=>{const v=qText.trim();if(!v||busy)return;if(field)field.submit();else respond({behavior:"deny",message:v});};const sendBtn=isQuestionForm?jsx.jsx(DiscAction,{label:qrStr(i18n,field?"submit":"send"),testID:"sidebar-quick-reply-send",disabled:busy||!qText.trim()||!!field&&accept.disabled,onPress:qSend,bg:theme.colors.foreground,children:jsx.jsx(icons.ArrowUp,{size:14,strokeWidth:2.25,color:theme.colors.surface0})}):!isQuestionForm?jsx.jsx(DiscAction,{label:qrStr(i18n,"send"),testID:"sidebar-quick-reply-send",disabled:busy||!text.trim(),onPress:send,bg:theme.colors.foreground,children:jsx.jsx(icons.ArrowUp,{size:14,strokeWidth:2.25,color:theme.colors.surface0})}):null;
 const input=jsx.jsxs(View,{style:{flexDirection:"row",alignItems:"flex-end",justifyContent:"flex-end",gap:4,minWidth:0},children:[
  request||!isQuestionForm?jsx.jsx(DockInput,{disabled:busy,trailing:sendBtn,value:field?field.value:text,label:qrStr(i18n,"message"),placeholder:field?field.placeholder:qrStr(i18n,request?"reply":"followUp"),hint:field?undefined:"line",onChangeText:field?field.onChangeText:setText,onSubmit:isQuestionForm?qSend:send,onEscape:close}):null,
  deny?jsx.jsx(IconAction,{icon:icons.X,size:28,label:deny.label,testID:"sidebar-quick-reply-deny",disabled:busy||deny.disabled,onPress:deny.onPress}):null,
  accept?jsx.jsx(DiscAction,{label:accept.label,testID:"sidebar-quick-reply-accept",disabled:busy||accept.disabled,onPress:accept.onPress,bg:theme.colors.foreground,children:jsx.jsx(icons.Check,{size:14,strokeWidth:2.5,color:theme.colors.surface0})}):null]});

 const otherWaiting=waiting.filter(k=>k!==key),peeks=Math.min(2,otherWaiting.length),PEEK_STEP=12,TOP=8+peeks*PEEK_STEP,bottom=compact?68:24;
 const darkBorder=dark?{borderWidth:1,borderColor:theme.colors.border}:{};
 const card=jsx.jsxs(View,{dataSet:{paseoQr:"card",paseoQrMini:mini?"true":undefined},onClick:mini?event=>{if(!event?.target?.closest?.('button,[role="button"]'))minimizeQuickReply(false);}:undefined,style:{position:"relative",flexShrink:1,minHeight:0,minWidth:0,padding:8,gap:8,borderRadius:14,backgroundColor:theme.colors.surface0,...darkBorder,...(mini?{borderBottomLeftRadius:0,borderBottomRightRadius:0,paddingBottom:14,cursor:"pointer"}:null)},
  children:mini?[header,switcher]:[header,switcher,body?jsx.jsxs(r(d[21]).ScrollView,{ref:qrScrollRef,onLayout:measureSb,onContentSizeChange:measureSb,dataSet:{paseoQr:"scroll",paseoQrMore:together?"":undefined},style:{flexShrink:1e3,minHeight:ui(50),minWidth:0},contentContainerStyle:{gap:8},children:[body,together?choices:null]},permission?.key):null,
   // The answers stay in view: the text above them scrolls first, down to its first two lines.
   choices&&!together?jsx.jsx(r(d[21]).ScrollView,{dataSet:{paseoQr:"scroll",paseoQrMore:long?"":undefined},style:{flexShrink:1,minHeight:0,minWidth:0},children:choices},permission?.key+"choices"):null,input]},base);
 const edge=compact?0:1; // the docked sidebar's edge line goes on beside the card
 // Clickable & wheel-scrollable peeking cards of other waiting chats, deepest first, announcing target title.
 const sessionsNow=store.getState().sessions;
 const stack=Array.from({length:peeks},(_,i)=>peeks-i).map(depth=>{
  const peekKey=otherWaiting[depth-1],pk=peekKey?splitKey(peekKey):null;
  const pa=pk?sessionsNow?.[pk.serverId]?.agents?.get?.(pk.agentId)??sessionsNow?.[pk.serverId]?.agentDetails?.get?.(pk.agentId):null;
  const pReq=pk?.requestKey?sessionsNow?.[pk.serverId]?.pendingPermissions?.get?.(pk.requestKey)?.request:null;
  const pTitle=pReq&&askerName(subagents,pk.serverId,pk.agentId,pReq)||pk?.agentId===focus.agentId&&pReq?.title||pa?.title?.trim()||pa?.provider;
  return jsx.jsx(r(d[7]).PressHighlight,{dataSet:{paseoQr:"peek"},accessibilityRole:"button",accessibilityLabel:pTitle?qrStr(i18n,"peekNamed",{title:pTitle}):qrStr(i18n,"peek"),onPress:()=>pk&&focusQuickReply(pk),
   style:{position:"absolute",left:8,right:8-edge,top:TOP,bottom:mini?0:bottom,borderRadius:14,backgroundColor:theme.colors.surface0,...darkBorder,opacity:1-.22*depth,transform:[{translateY:-PEEK_STEP*depth},{scaleX:1-.04*depth}]}},"peek"+depth);
 });
 return jsx.jsxs(View,{ref:setDockRef,testID:"sidebar-quick-reply",accessibilityRole:"region",accessibilityLabel:qrStr(i18n,"region",{title}),onPointerDown:event=>event.stopPropagation(),
  style:{position:"relative",flexShrink:0,minHeight:0,minWidth:0,maxHeight:"max(50%,min(100% - 90px,300px))",paddingLeft:8,paddingRight:8-edge,paddingTop:TOP,paddingBottom:mini&&!compact?0:bottom,backgroundColor:theme.colors[surface.base],borderRightWidth:edge,borderRightColor:theme.colors.border},
  children:[...stack,card,peeks===0?jsx.jsx(FlagMark,{flag:"qr-single"},"qr-single"):null,mini?null:jsx.jsx(FlagMark,{flag:"qr-open"},"qr-open")]});
};

function SubagentIcon({row,data,serverId}){
 const sid=row.kind==="paseo"?row.address.serverId:serverId;
 const resolvedProvider=r(663).useSessionStore(state=>{if(row.kind!=="paseo")return row.provider??"";const a=state.sessions[sid]?.agents?.get?.(row.id)??state.sessions[sid]?.agentDetails?.get?.(row.id);return modelIconProvider(a?.runtimeInfo?.model,modelIconProvider(a?.model,row.provider))??"";});
 const icon=r(d[23]).useProviderIcon(resolvedProvider,sid);
 return jsx.jsx(View,{dataSet:{paseoStatus:data.statusBucket},children:sweep(data.statusBucket,jsx.jsx(r(d[25]).WorkspaceTabIcon,{presentation:{...data,icon},backdrop:"surface1"}))});
}
// A menu that opens on hover too (150 ms in, 250 ms out), drawn as a card like the quick reply. A click keeps open what the hover opened.
const POPUP='[data-menu-surface="true"],[data-testid="combobox-desktop-container"]';
// Paseo takes a closed pop-up off the page at once: a copy of it fades out in its place.
function fadeOutCard(box){
 if(!box||box.hasAttribute("data-paseo-card-wait")||window.matchMedia("(prefers-reduced-motion:reduce)").matches)return; // never shown: nothing to fade
 const at=box.getBoundingClientRect(),copy=stillCopy(box);
 // The copy keeps the card's look (also where it came from the card's testID, e.g. the capsule lists), not its placement: no anchors (a message placed on the card stays put) and no motion of Paseo's own.
 for(const name of ["id","data-testid","data-menu-surface","data-paseo-card-up"])copy.removeAttribute(name);
 copy.setAttribute("data-paseo-card-ghost","");copy.setAttribute("aria-hidden","true");copy.inert=true;
 for(const [name,value] of Object.entries({position:"fixed",left:at.left+"px",top:at.top+"px",right:"auto",bottom:"auto",width:at.width+"px",height:at.height+"px",margin:"0","max-width":"none","max-height":"none","min-width":"0","min-height":"0","z-index":"9999","pointer-events":"none","anchor-name":"none",transition:"none",translate:"none",scale:"none",rotate:"none"}))copy.style.setProperty(name,value,"important");
 document.body.append(copy);copy.__paseoScroll();
 // Paseo may take it off only after more page work (300 ms seen in a busy window): hidden now, never drawn with its copy; back if it stays, or once it opens again.
 clearTimeout(box.__paseoHidden);box.style.setProperty("visibility","hidden","important");box.__paseoHidden=setTimeout(()=>showAgain(box),1500);
 // Fades straight down 6px, gently at first; gone when the fade ends (a fixed timer cut it off half faded when the page was busy).
 playLeaving(copy,[[copy,[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(6px)"}],{duration:160,easing:"cubic-bezier(.4,0,1,1)"}]]);
}
function showAgain(box){if(!box.__paseoHidden)return;clearTimeout(box.__paseoHidden);box.__paseoHidden=0;box.style.removeProperty("visibility");}
const byTestId=id=>'[data-testid="'+CSS.escape(String(id))+'"]'; // workspace keys hold paths: \ and " too
// An open menu becomes a card: under its button or, with a title, above the quick reply. Gives the fade-out for when it closes.
// panel (a selector): the pop-up stays where and as Paseo draws it (no card), it only fades out.
function useCard(open,triggerId,title="",panel=""){
 const compact=r(d[16]).useIsCompactFormFactor(),ref=React.useRef(null);
 React.useLayoutEffect(()=>{
  // Its own pop-up: the newest one no other menu has (another may still be open, or closing). Only that one ever fades.
  const box=open&&(panel||!compact)&&typeof document!=="undefined"?[...document.querySelectorAll(panel||POPUP)].reverse().find(box=>!box.__paseoCard||box.__paseoCard===ref):null;if(!box)return;
  box.__paseoCard=ref;showAgain(box);
  if(panel){ref.current=box;return;}
  box.setAttribute("data-paseo-card",title);box.toggleAttribute("data-paseo-card-workspace",String(triggerId).startsWith("sidebar-workspace-kebab-")); // the workspace menu: the stylesheet lets its card grow
  // Paseo's menu is not laid out yet: hidden until Paseo starts its own opening animation, in whose place ours runs.
  if(ref.current!==box){ref.current=box;if(box.matches('[data-menu-surface="true"]')){box.setAttribute("data-paseo-card-wait","");const show=()=>box.removeAttribute("data-paseo-card-wait");box.animate=()=>{delete box.animate;show();return box.animate([],0);};setTimeout(show,300);}}
  // A message that was there first goes after the card: it can sit on top of the card only then (CSS anchors).
  if(title)for(const message of document.querySelectorAll('#overlay-root>div:has(>div>[role="alert"])'))message.parentElement.append(message);
  const button=title?null:document.querySelector(byTestId(triggerId));if(!button)return;
  button.setAttribute("data-paseo-card-button","");const b=button.getBoundingClientRect(),under=window.innerHeight-b.bottom;box.toggleAttribute("data-paseo-card-up",under<Math.max(220,box.scrollHeight+12)&&b.top>under);
  return()=>button.removeAttribute("data-paseo-card-button");
 },[open,compact,title,panel]);
 return()=>{const box=ref.current;ref.current=null;if(box?.isConnected)fadeOutCard(box);};
}
// For a menu that Paseo opens and closes itself.
e.useMenuCard=function useMenuCard(open,onOpenChange,triggerId){
 const fade=useCard(Boolean(open),triggerId);
 return next=>{if(!next)fade();onOpenChange?.(next);};
};
// The chat box's model, effort and mode menus (Paseo's combobox, picker-motion) fade out like the capsule lists. Called in the combobox's desktop
// box: its layout cleanup runs on any close (a pick, Escape, outside click, shortcut) while the box is still on the page; only while one of
// those menus is open (their flags: model-picker, agent-controls, agent-mode-control; plugin-picker: another plugin's). surface: the ref Paseo keeps on that box, so a list opened in the same moment, here or in another pane, is left alone.
e.usePickerFade=function usePickerFade(surface){
 // The host list of Settings gets the select fields' card and rows (its page is not a piece of ours that could ask for them).
 React.useLayoutEffect(()=>{if(!surface.current?.querySelector?.('[data-testid^="settings-host-picker-item-"]'))return;setFlag("select-menu",1);return()=>setFlag("select-menu",-1);},[]);
 React.useLayoutEffect(()=>()=>{
  if(typeof document==="undefined")return;const html=document.documentElement;
  if(!["model-menu","composer-select","mode-menu","plugin-picker"].some(flag=>html.hasAttribute("data-paseo-on-"+flag)))return;
  const box=surface.current;if(box?.getClientRects?.().length)fadeOutCard(box);
 },[]);
};
// Runs `act` in `ms` unless the user does something first (a key, a press) or leaves the window. Gives the way to call it off.
const USER_ACTS=["keydown","pointerdown","blur"];
function whenIdle(act,ms){
 const stop=event=>{if(event?.type==="blur"&&event.target!==window)return;clearTimeout(timer);for(const type of USER_ACTS)window.removeEventListener(type,stop,true);};
 const timer=setTimeout(()=>{stop();act();},ms);
 for(const type of USER_ACTS)window.addEventListener(type,stop,true);
 return stop;
}
// A list that opens under a resting mouse leaves the focus in the text being written. (Paseo's menus take the focus and the keys, and blur text fields as
// they open: the letters were lost, and Enter, meant to send, pressed the list's first row.) The first key closes the list; Enter and Escape do only
// that. Until 300 ms after it closed (its button gets the focus then) or a press elsewhere, from where the focus goes on as usual. Gives the way to end it.
function keepWriting(field,close){
 const back=()=>{if(live&&field.isConnected&&document.hasFocus())field.focus({preventScroll:true});};
 const on={focus:event=>{if(event.target!==field&&event.target!==window&&event.target!==document){event.stopImmediatePropagation();back();}},blur:event=>{if(event.target===field&&!event.relatedTarget)queueMicrotask(back);},pointerdown:event=>{const b=field.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)end();},
  keydown:event=>{if(["Shift","Control","Alt","Meta","CapsLock"].includes(event.key))return;event.stopImmediatePropagation();if((event.key==="Enter"||event.key==="Escape")&&!composing(event))event.preventDefault();close();}};
 let live=true;const end=()=>{live=false;for(const type in on)window.removeEventListener(type,on[type],true);};
 for(const type in on)window.addEventListener(type,on[type],true);
 return ()=>{window.removeEventListener("keydown",on.keydown,true);setTimeout(end,300);};
}
// panel: see useCard; no hover opening while another pop-up is open or a button is held (drag, text selection).
function useHoverMenu(triggerId,title="",panel=""){
 const compact=r(d[16]).useIsCompactFormFactor(),[open,setOpen]=React.useState(false),[hovered,setHovered]=React.useState(false);
 const ref=React.useRef({}),now=ref.current; // timer (leaving), stopOpening, stopFocus, pressedAt, closedAt, focused
 const fade=useCard(open,triggerId,title,panel);
 const busy=()=>!!panel&&!!document.querySelector(POPUP+',[role="dialog"][aria-modal="true"],[data-testid="composer-autocomplete-popover"]');
 const clear=()=>{clearTimeout(now.timer);now.timer=null;now.stopOpening?.();};
 const shut=()=>{now.left="";fade();setOpen(false);setHovered(false);now.writing?.();now.writing=null;};
 const onOpenChange=React.useCallback(next=>{
  clear();now.stopFocus?.();
  if(!next&&Date.now()-now.pressedAt<1500){now.pressedAt=0;setHovered(false);return;}
  if(!next){now.closedAt=Date.now();shut();return;}
  setOpen(true);setHovered(false);
 },[]);
 React.useEffect(()=>()=>{clear();now.stopFocus?.();now.writing?.();now.writing=null;},[]); // the capsule can go (its work is done) while its list is open
 React.useEffect(()=>{
  if(!open||!hovered||typeof document==="undefined")return;
  const trigger=()=>now.button?.isConnected?now.button:document.querySelector(byTestId(triggerId)); // not the first match: hidden workspaces stay in the page
  const onTrigger=event=>{const b=trigger()?.getBoundingClientRect();return !!b&&event.clientX>=b.left-4&&event.clientX<=b.right+4&&event.clientY>=b.top-4&&event.clientY<=b.bottom+4;};
  const gap=(box,event)=>box?Math.hypot(Math.max(box.left-event.clientX,0,event.clientX-box.right),Math.max(box.top-event.clientY,0,event.clientY-box.bottom)):0;
  let last=[Infinity,Infinity];
  const onMove=event=>{
   const away=[document.querySelector(POPUP),trigger()].map(el=>gap(el?.getBoundingClientRect(),event));
   // The card can be far from its button: each step nearer to one of them starts the wait again.
   if(away.some((x,i)=>x<last[i]))clear();
   last=away;
   if(onTrigger(event)||document.elementFromPoint(event.clientX,event.clientY)?.closest(POPUP)){clear();return;}
   // The focus goes back where it was before the hover only from the pop-up itself: not once the user has moved it, nor after a later key or press.
   now.timer??=setTimeout(()=>{now.timer=null;const at=document.activeElement,focused=now.focused;shut();
    if(!at||at===document.body||at.closest(POPUP))now.stopFocus=whenIdle(()=>{if(focused?.isConnected)focused.focus({preventScroll:true});},50);},400);
  };
  const onDown=event=>{now.pressedAt=event.button===0&&onTrigger(event)?Date.now():0;};
  document.addEventListener("pointermove",onMove,true);document.addEventListener("pointerdown",onDown,true);
  return()=>{document.removeEventListener("pointermove",onMove,true);document.removeEventListener("pointerdown",onDown,true);};
 },[open,hovered,triggerId]);
 // A slow close counts from its end: only then does the button get the resting pointer back.
 React.useLayoutEffect(()=>{if(!open)return;const at=Date.now();return()=>{if(now.closedAt>=at)now.closedAt=Date.now();};},[open]);
 return {open,onOpenChange,close:()=>{clear();now.stopFocus?.();now.pressedAt=0;now.closedAt=Date.now();shut();},hover:compact?null:{
  // Closing by a click puts the pointer back on the button: that is not a hover.
  // With a panel: another pop-up still open (e.g. the next capsule's, closing) is waited for, up to 1.5 s, while the pointer stays.
  // Nor is a resting pointer that a dialog covered and uncovered (it enters where it left; a moving one leaves outside the button).
  onPointerEnter:event=>{clear();const pointer=event?.nativeEvent??event,button=event?.currentTarget;if(!open)now.button=button?.querySelector?.(byTestId(triggerId))??button;let tries=10;if(open||pointer?.pointerType==="touch"||Date.now()-now.closedAt<400||now.left===pointer?.clientX+","+pointer?.clientY||panel&&pointer?.buttons)return;
   const later=()=>{now.stopOpening=whenIdle(()=>{if(busy()){if(--tries)later();return;}if(button?.matches&&!button.matches(":hover"))return;now.pressedAt=0;now.focused=document.activeElement;if(now.focused?.matches?.('textarea,input,[contenteditable="true"]'))now.writing=keepWriting(now.focused,()=>onOpenChange(false));setHovered(true);setOpen(true);},150);};later();},
  onPointerLeave:event=>{const pointer=event?.nativeEvent??event;now.left=pointer?.clientX+","+pointer?.clientY;if(!open)clear();}}};
}
e.useHoverMenu=useHoverMenu;
// The editors of the header's button: the list opens on hover (also with the menu key, a long press, or the keyboard on Paseo's "Choose editor"), and its editor opens the project and becomes the button's.
// A click on the button itself still opens the project, a right click takes the next editor. While one is being opened, all three wait for it. Paseo's menu covers the page while it is open: what is meant for the button is passed on.
e.EditorList=function EditorList({workspace,editors,current,busy,onPick,onOpen,children}){
 const D=r(1557),id="workspace-open-in-editor-caret-"+workspace,box=React.useRef(null),{open,onOpenChange,close,hover}=useHoverMenu(id,"",byTestId("workspace-open-in-editor-menu")),{theme}=r(d[5]).useUnistyles(),{t}=r(637).useTranslation();
 const next=()=>{if(!busy)onPick(editors[(editors.findIndex(one=>one.id===current.id)+1)%editors.length]);},latest=React.useRef(null);latest.current={next,close};
 React.useEffect(()=>{
  if(!open||typeof document==="undefined")return;
  const pass=event=>{const own=box.current,b=own?.getBoundingClientRect();if(!b||!event.target.matches?.(byTestId("workspace-open-in-editor-menu-backdrop"))||event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)return;
   event.preventDefault();event.stopPropagation();if(event.type==="contextmenu"){latest.current.next();return;}latest.current.close();own.querySelector(byTestId("workspace-open-in-editor-primary"))?.click();};
  document.addEventListener("click",pass,true);document.addEventListener("contextmenu",pass,true);
  return()=>{document.removeEventListener("click",pass,true);document.removeEventListener("contextmenu",pass,true);};
 },[open]);
 const onContextMenu=event=>{if(box.current&&!box.current.contains(event.target))return; // from the open list: React passes it on to us
  const native=event?.nativeEvent??event;event.preventDefault();event.stopPropagation();if(e.isMenuKey(event)||native?.pointerType==="touch"||native?.sourceCapabilities?.firesTouchEvents)onOpenChange(true);else next();};
 return jsx.jsx(View,{...hover,ref:box,onContextMenu,children:jsx.jsxs(D.DropdownMenu,{open,onOpenChange,children:[children,
  jsx.jsx(D.DropdownMenuTrigger,{testID:id,accessibilityRole:"button",accessibilityLabel:t("workspace.git.openInEditor.chooseEditor"),style:{position:"absolute",top:0,right:0,bottom:0,left:0,zIndex:-1,borderRadius:14,pointerEvents:"none"}}),
  jsx.jsx(D.DropdownMenuContent,{align:"end",minWidth:176,testID:"workspace-open-in-editor-menu",children:editors.map(one=>jsx.jsx(D.DropdownMenuItem,{testID:"workspace-open-in-editor-item-"+one.id,disabled:busy,leading:one.icon,
   trailing:one.id===current.id?jsx.jsx(icons.Check,{size:16,color:theme.colors.foregroundMuted}):undefined,onSelect:()=>{onPick(one);onOpen(one);},children:one.label},one.id))})]})});
};
// A newer version of this plugin: the card in the left panel that Paseo has for its own update. Paseo itself looks for plugin updates only while its Plugins page is open; this asks for this plugin alone, when Paseo starts, once a day (hourly after a failed check) and when the plugins there change.
// Not for a copy installed from a folder. `show`: Paseo's, for its cards (it draws one at a time); one closed with its x stays away until the version after that. Hosts can be offered different versions: a card for each. From 0.23.0 on (the first with that page).
const PLUGIN_ID="paseo-ui-enhanced",HOUR=36e5,DAY=24*HOUR;
// A card closed by keyboard takes the focus with it: on to what Tab would have reached next.
function focusNext(){
 const at=document.activeElement;if(!at?.matches(":focus-visible"))return;
 const card=at.closest('[role="alert"]'),next=[...document.querySelectorAll('button,a[href],input,textarea,[tabindex="0"]')].find(el=>at.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING&&!card?.contains(el)&&el.tabIndex>=0&&!el.disabled&&el.checkVisibility({visibilityProperty:true}));
 if(next)setTimeout(()=>next.focus());
}
e.usePluginUpdate=function usePluginUpdate(show,icon,color){
 const {t,i18n}=r(637).useTranslation(),Q=r(9960),P=r(9962),ids=r(448).useHosts().map(host=>host.serverId),able=r(9961).useHostFeatureMap(ids,"pluginSourceUpdates");
 const lists=Q.useHostQueries(ids.map(id=>P.pluginListQueryInput(id,able.get(id)===true)));
 const ours=lists.map(({data},n)=>able.get(ids[n])===true&&!!data?.some(one=>one.id===PLUGIN_ID&&one.enabled&&(one.installation?.identity.kind??one.source)!=="directory"));
 const updates=Q.useHostQueries(ids.map((id,n)=>({serverId:id,queryKey:[...P.pluginUpdatesQueryKey(id),PLUGIN_ID],read:client=>client.previewPluginUpdates({pluginId:PLUGIN_ID}),
  enabled:ours[n],dataShape:"list",staleTimeMs:DAY,refetchInterval:({state})=>state.status==="error"||state.data?.some(one=>one.outcome==="error")?HOUR:DAY,refetchIntervalInBackground:true,refetchOnMount:true,retry:false})));
 const versions=[...new Set(updates.map(({data},n)=>ours[n]?data?.find(one=>one.id===PLUGIN_ID&&one.outcome==="update")?.target:null).map(target=>target?.version??target?.commit).filter(Boolean))].join("\n");
 React.useEffect(()=>{
  const closing=versions.split("\n").filter(Boolean).map(version=>show({id:"paseo-refined-update:"+version,dismissalKey:"paseo-refined-update:"+version,priority:150,title:t("desktop.updates.callout.availableTitle"),description:qrStr(i18n,"updateReady"),icon:icon(),testID:"paseo-refined-update-callout", // "callout": the stylesheet draws Paseo's own notices, its update notice too, as cards by that word
   onDismiss:focusNext,
   actions:[{label:t("desktop.updates.callout.whatsNew"),onPress:()=>r(9963).openExternalUrl("https://github.com/moxonbox/PaseoRefined/releases")},{label:qrStr(i18n,"updateView"),variant:"primary",onPress:()=>r(1596).router.push(r(1592).buildPluginsRoute())}]}));
  return()=>{for(const close of closing)close();};
 },[versions,show,t,color]);
};
// The capsules over the chat box (sub-agents, background work, tasks: Paseo's ComposerTrackPill) open their list on hover too.
// 0.23 keeps a capsule for the next chat (targetKey): the list of the one before closes, as Paseo's own does.
e.useTrackHoverMenu=(testID,targetKey)=>{
 const menu=useHoverMenu(testID,"",byTestId(testID+"-panel")),[at,setAt]=React.useState(targetKey);
 React.useLayoutEffect(()=>{if(at===targetKey)return;setAt(targetKey);if(menu.open)menu.close();},[at,targetKey]);
 return at===targetKey?menu:{...menu,open:false};
};
// Sub-agent lists: by status (orange, red, green, blue, idle), then the newest first. Paseo draws a finished, unread one as idle; here it is green.
const SUBAGENT_ORDER=["needs_input","failed","attention","running","waiting","done"];
function useSortedSubagents(rows){
 const waiting=r(663).useSessionStore(state=>{const ids=[];for(const [sid,session] of Object.entries(state.sessions??{}))for(const p of session?.pendingPermissions?.values?.()??[])ids.push(sid+"\n"+p.agentId);return ids.sort().join("\0");});
 return React.useMemo(()=>{
  const ids=new Set(waiting.split("\0"));
  const bucketOf=row=>{const own=r(3853).buildSubagentRowPresentationData(row).statusBucket;return row.kind!=="paseo"?own:ids.has(row.address.serverId+"\n"+row.id)?"needs_input":own==="done"&&row.requiresAttention?"attention":own;};
  return rows.map(row=>({...row,bucket:bucketOf(row)})).sort((x,y)=>SUBAGENT_ORDER.indexOf(x.bucket)-SUBAGENT_ORDER.indexOf(y.bucket)||y.createdAt-x.createdAt);
 },[rows,waiting]);
}
function subagentData(row){return {...r(3853).buildSubagentRowPresentationData(row),statusBucket:row.bucket};}
e.useSortedSubagents=useSortedSubagents;e.subagentData=subagentData;
// The rows of a chat's sub-agents with their status, and the most urgent one.
function useSubagentItems(rows){
 const sorted=useSortedSubagents(rows);
 return {items:sorted.map(row=>({row,data:subagentData(row)})),bucket:["needs_input","failed","running","waiting","attention"].find(b=>sorted.some(row=>row.bucket===b))??"done"};
}
// Icons of the capsules above the chat box: background tasks, sub-agents.
function TrackIcon({icon:Icon,bucket,color}){
 const {theme}=r(d[5]).useUnistyles();
 return jsx.jsx(View,{dataSet:{paseoStatus:bucket},children:sweep(bucket,jsx.jsx(Icon,{size:16,color:theme.colors[color]??statusInk(bucket,theme)}))});
}
// A hover text for an icon button of these capsules' lists.
function Tip({label,children}){
 const {theme}=r(d[5]).useUnistyles(),tooltip=r(d[6]);
 return jsx.jsxs(tooltip.Tooltip,{delayDuration:300,children:[jsx.jsx(tooltip.TooltipTrigger,{asChild:true,children:jsx.jsx(View,{children})}),jsx.jsx(tooltip.TooltipContent,{side:"top",offset:6,children:jsx.jsx(Text,{style:{fontSize:theme.fontSize.sm,color:theme.colors.popoverForeground},children:label})})]});
}
// The task list and its capsule: Paseo's own row icons with the status inks: done green, at work blue with the shimmer, open gray.
const taskDone=task=>task.completed||task.status==="completed",taskStarted=task=>!taskDone(task)&&task.status==="in_progress";
// A chat that stopped can leave a task "in progress": blue, but still.
function useTaskBucket(task){
 const started=!!task&&taskStarted(task);
 const running=r(663).useSessionStore(state=>{if(!started)return false;for(const s of Object.values(state.sessions??{}))for(const [id,tasks] of s?.agentTasks??[])if(tasks?.includes(task))return (s.agents?.get?.(id)??s.agentDetails?.get?.(id))?.status==="running";return false;});
 return !task?undefined:taskDone(task)?"attention":started?running?"running":"waiting":undefined;
}
// A row's box: its status colors and moves the icon inside (paseo-status-icon in the stylesheet).
e.TaskMark=function TaskMark({task,...props}){return jsx.jsx(View,{...props,dataSet:{paseoStatus:useTaskBucket(task)}});};
// The capsule shows the task at work; without one an open task, and the check once all are done.
function TasksIcon({tasks}){
 const task=tasks.find(taskStarted)??tasks.find(x=>!taskDone(x))??tasks[0],bucket=useTaskBucket(task);
 return jsx.jsx(TrackIcon,{icon:taskDone(task)?icons.CircleCheck:taskStarted(task)?icons.CircleDot:icons.Circle,bucket,color:bucket?undefined:"foregroundExtraMuted"});
}
e.tasksIcon=tasks=>jsx.jsx(TasksIcon,{tasks});
e.withTip=(label,children)=>jsx.jsx(Tip,{label,children});
function SubagentsTrackIcon({rows}){return jsx.jsx(TrackIcon,{icon:icons.Workflow,bucket:useSubagentItems(rows).bucket});}
// A sub-agent chat's "‹ parent" capsule: the parent chat's own icon (provider, status ink) as on its sidebar row; the stock dot until the parent is loaded.
function ParentTrackIcon({serverId,agentId,bucket}){
 const {theme}=r(d[5]).useUnistyles();
 const provider=r(663).useSessionStore(state=>{const s=state.sessions[serverId],a=s?.agents?.get?.(agentId)??s?.agentDetails?.get?.(agentId);return a?modelIconProvider(a.runtimeInfo?.model,modelIconProvider(a.model,a.provider))??"":null;});
 if(provider===null)return jsx.jsx(r(3841).ComposerTrackMark,{bucket});
 return jsx.jsx(View,{dataSet:{paseoStatus:bucket},children:sweep(bucket,jsx.jsx(ChatProviderIcon,{provider,serverId,color:statusInk(bucket,theme)}))});
}
e.ParentTrackIcon=ParentTrackIcon;
// A sub-agent page's facts ("general-purpose · Opus 5.6 · 251k tokens"; Paseo: a line on top): the first capsule of the row over its "Open parent" box.
// 9957 puts it before the sub-agent's own sub-agents. An agent's page (3815) has its row in a module of its own: the row reads the text (3841); no row, or 3841 is stock: one of our own.
const RowInfo=React.createContext(null),RowTracks=React.createContext(null);
const infoPill=text=>text?jsx.jsx(FlagItem,{flag:"subagent-info",as:View,testID:"paseo-subagent-info",style:r(9955).pillStyles.body,children:jsx.jsx(Text,{style:r(9955).pillStyles.label,numberOfLines:1,children:text})}):null;
e.infoPill=infoPill;
e.withInfo=(line,tracks)=>line?jsx.jsx(RowTracks.Provider,{value:tracks,children:line}):tracks;
e.InfoBar=function InfoBar({text}){
 const tracks=React.useContext(RowTracks),read=usePiece("composer-track"),own=text?jsx.jsx(r(3841).ComposerTrackBar,{children:infoPill(text)}):null;
 return !tracks?own:read?jsx.jsx(RowInfo.Provider,{value:text,children:tracks}):jsx.jsxs(jsx.Fragment,{children:[own,tracks]});
};
e.useRowInfo=own=>{const text=React.useContext(RowInfo);return React.useMemo(()=>text?React.createElement(React.Fragment,null,infoPill(text),own):own,[text,own]);};
e.backgroundSegments=segments=>segments.map(segment=>({...segment,icon:jsx.jsx(TrackIcon,{icon:icons.SquareTerminal,bucket:segment.bucket})}));
// the sub-agents capsule: our icon in place of every status dot, each in the color of its status; the first in the most urgent one
e.subagentsPill=(pill,rows)=>({...pill,segments:pill.segments.map((segment,i)=>({...segment,icon:i?jsx.jsx(TrackIcon,{icon:icons.Workflow,bucket:segment.bucket}):jsx.jsx(SubagentsTrackIcon,{rows})}))});
// The provider switch notice moves up onto the capsule row, on the right, while the capsules leave room for it (8px apart); otherwise it keeps its own row. Any failure: its own row.
const switchRows=new Map();
e.switchRow=node=>{
 if(!node){queueMicrotask(()=>{for(const [n,stop] of switchRows)if(!n.isConnected){stop();switchRows.delete(n);}});return;}
 if(switchRows.has(node)||typeof ResizeObserver!=="function")return;
 let root=node.parentElement;while(root&&!root.querySelector('[data-testid="agent-chat-scroll"]'))root=root.parentElement;
 if(!root)return;
 let frame=0,lift=0;
 const own=()=>{lift=0;node.style.marginTop="";delete node.dataset.paseoSwitchRow;};
 const check=()=>{frame=0;try{
  const track=root.querySelector('[data-testid="composer-track-scroll"]'),row=track?.firstElementChild;
  const b=node.getBoundingClientRect(),c=row?.getBoundingClientRect();
  if(!c||!c.width||track.scrollWidth>track.clientWidth+1||c.right+8>b.left)return own();
  lift+=b.top-c.top;if(lift<=0)return own();
  node.style.marginTop=-lift+"px";node.dataset.paseoSwitchRow="shared";
 }catch{own();}};
 const later=()=>{if(!frame)frame=requestAnimationFrame(check);};
 const mutations=new MutationObserver(later),sizes=new ResizeObserver(later);
 mutations.observe(root,{childList:true,subtree:true,characterData:true});sizes.observe(node);if(node.parentElement)sizes.observe(node.parentElement);
 switchRows.set(node,()=>{mutations.disconnect();sizes.disconnect();cancelAnimationFrame(frame);own();});
 later();
};
// Deleting sub-agents (both lists). Paseo ones: the daemon's delete_agent_request (stops a running one, then drops its record, history and queue;
// no worktree or file). Built-in helpers live in their parent's chat: their row goes for good (Paseo's hideFromTrack, kept over a refresh by
// hidden-subagents). Paseo's store never hides a running helper, so that button is off. Finished: Paseo's rule (isFinishedSubagent), and neither a request to the user
// is open (`asks`; a list's rows say it by their color) nor the next turn about to start: Paseo only archives those, here they would be gone.
function subagentFinished(row){return row.kind==="paseo"?(row.status==="idle"||row.status==="error"||row.status==="closed")&&!(row.backgroundWork?.count??0)&&!(row.waitingOn??0)&&!row.hasBusyDescendant&&!(row.asks??row.bucket==="needs_input")&&(row.turn?.phase??"idle")==="idle":row.status==="completed"||row.status==="failed"||row.status==="canceled";}
function subagentDeletable(row){return row.kind==="paseo"||row.status!=="running";}
// Paseo's sub-agents of a list as they are now, by row: null once gone (deleted or archived elsewhere). `parent`: whose it is. `hasBusyDescendant`: an agent under it, at any depth, still works;
// Paseo itself says so from 0.23.3 on only. An agent knows just its parent, so all of them are read: on a click, not while a list is drawn. `busy`: those right under it with something going on.
function subagentsNow(rows){
 const {sessions}=r(663).useSessionStore.getState(),under=new Map(),keyOf=(serverId,id)=>serverId+"\n"+id;
 const parentOf=(agent,serverId)=>{const parent=r(9967).getParentAddressFromLabels(agent.labels,serverId);return parent?keyOf(parent.serverId,parent.agentId):"";};
 for(const [serverId,session] of Object.entries(sessions))for(const agent of session?.agents?.values()??[]){
  const parent=agent.archivedAt?"":parentOf(agent,serverId);if(!parent)continue;
  if(!under.has(parent))under.set(parent,[]);under.get(parent).push([keyOf(serverId,agent.id),agent,serverId]);
 }
 const asks=agent=>!!agent.pendingPermissions?.length;
 const busy=(own,agent,seen)=>{if(seen.has(own))return false;seen.add(own);return agent.status==="running"||agent.status==="initializing"||(agent.turn?.phase??"idle")!=="idle"||asks(agent)||(agent.waitingOn??agent.backgroundWork?.runningCount??agent.backgroundWork?.count??0)>0||(under.get(own)??[]).some(([id,one])=>busy(id,one,seen));};
 return new Map(rows.filter(row=>row.kind==="paseo").map(row=>{
  const {serverId,agentId}=row.address,agent=sessions[serverId]?.agents?.get(agentId),key=keyOf(serverId,agentId);
  const below=(under.get(key)??[]).filter(([own,one])=>busy(own,one,new Set([key])));
  return [row,agent&&!agent.archivedAt?{...row,status:agent.status,turn:agent.turn,asks:asks(agent),backgroundWork:agent.backgroundWork,waitingOn:agent.waitingOn,busy:below,hasBusyDescendant:below.length>0,parent:parentOf(agent,serverId)}:null];
 }));
}
function subagentDeleteText(i18n,rows,label){
 const paseo=rows.filter(row=>row.kind==="paseo"),helpers=rows.length-paseo.length,running=paseo.filter(row=>!subagentFinished({...row,hasBusyDescendant:false,asks:false})).length,one=rows.length===1;
 const say=(key,n)=>qrStr(i18n,key+(one?"One":"Many"),{n});
 return {title:one?qrStr(i18n,"delTitleOne",{label:label||rows[0].title||"Subagent"}):qrStr(i18n,"delTitleMany",{n:rows.length}),
  message:[paseo.length?say("delPaseo",paseo.length):"",helpers?say("delHelper",helpers):"",running?say("delRunning",running):""].filter(Boolean).join("\n\n"),
  confirmLabel:qrStr(i18n,"delConfirm"),destructive:true};
}
// One sub-agent (`label`: its name) goes whatever it does, and the question says so; without a name these are "all completed": finished ones only.
// Asked again right before each one goes: one that has started work since, or has another parent, stays.
// Its own sub-agents that still work, or wait for an answer, become chats of their own first (Paseo's detach): with their parent gone no list would show them.
async function deleteSubagents(list,{serverId,label,t,i18n,toast}){
 const asked=subagentsNow(list),rows=list.map(row=>row.kind==="paseo"?asked.get(row):row).filter(row=>row&&subagentDeletable(row)&&(label!==undefined||subagentFinished(row)));
 if(!rows.length){if(label===undefined)toast?.error?.(qrStr(i18n,"delFailed",{n:list.length}));return false;}
 if(!await r(9895).confirmDialog({...subagentDeleteText(i18n,rows,label),cancelLabel:t("common.actions.cancel")}))return false;
 const helpers=new Map();
 for(const row of rows)if(row.kind!=="paseo")helpers.set(row.parentAgentId,[...helpers.get(row.parentAgentId)??[],row.id]);
 const host=r(663).useSessionStore.getState().sessions[serverId];
 for(const [parent,ids] of helpers){r(2219).useProviderSubagentStore.getState().hideFromTrack(serverId,parent,ids);
  // Hidden on this device at once; a host since 0.22 also keeps it, else another window, browser or phone still lists them.
  if(host?.serverInfo?.features?.providerSubagentArchive)host.client?.archiveProviderSubagents(parent,{subagentIds:ids}).catch(error=>console.warn("[paseo-refined] archive subagents",parent,error));}
 let failed=0;
 for(const row of rows)if(row.kind==="paseo"){try{const client=r(663).useSessionStore.getState().sessions[row.address.serverId]?.client;if(!client)throw new Error("no client");
  const now=subagentsNow([row]).get(row);if(!now)continue;
  if(now.parent!==row.parent)throw new Error("another parent");if(subagentFinished(row)&&!subagentFinished(now))throw new Error("running again");
  for(const [,one,at] of now.busy){const host=r(663).useSessionStore.getState().sessions[at];if(host.serverInfo?.features?.agentDetach)await host.client.detachAgent(one.id);}
  await client.deleteAgent(row.id);}catch(error){failed++;console.warn("[paseo-refined] delete subagent",row.id,error);}}
 if(failed)toast?.error?.(qrStr(i18n,"delFailed",{n:failed}));
 return true;
}
function useDeleteSubagents(serverId){
 const {t,i18n}=r(637).useTranslation(),toast=r(d[10]).useToast();
 return (rows,label)=>void deleteSubagents(rows,{serverId,label,t,i18n,toast}).catch(error=>toast?.error?.(error instanceof Error?error.message:String(error)));
}
// The capsule list (subagents-track host): a trash button after the row's own ones (Paseo's ToolbarButton, same size; shown with them).
// All of them also show while the keyboard's focus is on one: they are hidden without the mouse on the row, but Tab reaches them.
function TrackDelete({row,serverId,label,compact,visible:hovered,Button,iconSize,children}){
 const {theme}=r(d[5]).useUnistyles(),{i18n}=r(637).useTranslation(),remove=useDeleteSubagents(serverId),[keys,setKeys]=React.useState(false),visible=hovered||keys;
 return jsx.jsxs(View,{dataSet:{paseoTrackPair:"true"},onFocus:event=>setKeys(!!event.target?.matches?.(":focus-visible")),onBlur:()=>setKeys(false),style:{flexDirection:"row",alignItems:"center",gap:theme.spacing[1]},children:[children&&React.cloneElement(children,{visible}),
  jsx.jsx(View,{style:{opacity:visible?1:0},pointerEvents:visible?"auto":"none",children:jsx.jsx(Button,{label:qrStr(i18n,"delOne",{label}),tooltip:jsx.jsx(Text,{style:{fontSize:theme.fontSize.sm,color:theme.colors.foreground},children:qrStr(i18n,"delTip")}),
   tooltipSide:"top",compact,disabled:!subagentDeletable(row),testID:"subagents-track-delete-"+row.id,onPress:()=>remove([row],label),children:jsx.jsx(icons.Trash2,{size:iconSize,color:theme.colors.foregroundMuted})})})]});
}
// "Delete all completed", under the capsule list's "Archive finished subagents" (same row and icon size).
function TrackDeleteFinished({rows,serverId,Row,labelStyle}){
 const {theme}=r(d[5]).useUnistyles(),{i18n}=r(637).useTranslation(),remove=useDeleteSubagents(serverId);
 const finished=React.useMemo(()=>rows.filter(row=>subagentFinished(row)&&subagentDeletable(row)),[rows]);
 if(!finished.length)return null;
 const text=qrStr(i18n,"delFinished");
 return jsx.jsx(Row,{accessibilityLabel:text,testID:"subagents-track-delete-finished",onPress:()=>remove(finished),
  children:({active})=>jsx.jsxs(React.Fragment,{children:[jsx.jsx(icons.Trash2,{size:14,color:active?theme.colors.foreground:theme.colors.foregroundMuted}),jsx.jsx(Text,{style:labelStyle,numberOfLines:1,children:text})]})});
}
Object.assign(e,{subagentFinished,subagentDeletable,subagentDeleteText,TrackDelete,TrackDeleteFinished});
// Children of a chat (Paseo and provider subagents) behind one button, so the tree and badge counts stay flat.
function SubagentsButton({workspace,agent,tabId}){
 const compact=r(d[16]).useIsCompactFormFactor(),{theme}=r(d[5]).useUnistyles(),{t,i18n}=r(637).useTranslation(),S=r(3844),D=r(1557);
 const args=React.useMemo(()=>({serverId:workspace.serverId,parentAgentId:agent.id}),[workspace.serverId,agent.id]);
 const rows=S.useSubagentsForParent(args)??NONE;
 const finished=S.useArchiveFinishedSubagents(React.useMemo(()=>({...args,rows}),[args,rows]));
 const archive=S.useArchiveSubagent(),detach=S.useDetachSubagent(),archiveHelper=S.useArchiveProviderSubagent?.(workspace.serverId);
 const canDetach=r(663).useSessionStore(state=>state.sessions[workspace.serverId]?.serverInfo?.features?.agentDetach===true);
 const preferences=r(2960).useSettings(settings=>settings.openInSidePane);
 const {open:menuOpen,onOpenChange:setMenuOpen,hover}=useHoverMenu("sidebar-subagents-"+tabId),[confirmKey,setConfirmKey]=React.useState(null);
 React.useEffect(()=>{if(!menuOpen)setConfirmKey(null);},[menuOpen]);
 React.useEffect(()=>{if(!confirmKey)return;const timer=setTimeout(()=>setConfirmKey(null),4e3);return()=>clearTimeout(timer);},[confirmKey]);
 const {items,bucket}=useSubagentItems(rows),remove=useDeleteSubagents(workspace.serverId);
 const finishedRows=items.map(({row})=>row).filter(row=>subagentFinished(row)&&subagentDeletable(row));
 const canArchive=items.some(({row,data})=>row.kind==="paseo"?data.statusBucket==="attention"||data.statusBucket==="done":row.status!=="running"); // Paseo's action also hides its built-in sub-agents (hidden-subagents keeps that over a refresh)
 if(!rows.length)return null;
 const openRow=row=>{
  if(compact)closeDrawer();
  if(row.kind==="paseo"&&row.address.serverId!==workspace.serverId){r(d[19]).navigateToAgent(row.address);return;}
  r(d[18]).navigateToWorkspace({serverId:workspace.serverId,workspaceId:workspace.workspaceId});
  r(3910).openPreferredWorkspaceTarget({workspaceKey:workspace.workspaceKey,target:row.kind==="paseo"?{kind:"agent",agentId:row.id}:{kind:"provider_subagent",parentAgentId:row.parentAgentId??agent.id,subagentId:row.id},source:"subagents",preferences,parentTabId:tabId});
 };
 const label=qrStr(i18n,"subButton",{n:rows.length});
 return jsx.jsx(View,{...hover,onPointerDown:event=>event.stopPropagation(),onClick:event=>event.stopPropagation(),style:{width:28,height:28,flexShrink:0,alignItems:"center",justifyContent:"center"},children:jsx.jsxs(D.DropdownMenu,{open:menuOpen,onOpenChange:setMenuOpen,children:[
  jsx.jsx(D.DropdownMenuTrigger,{testID:"sidebar-subagents-"+tabId,accessibilityRole:"button",accessibilityLabel:label,dataSet:{paseoIconButton:"true"},style:{width:28,height:28,borderRadius:14,alignItems:"center",justifyContent:"center"},
   children:jsx.jsx(View,{dataSet:{paseoStatus:bucket},style:{width:28,height:28,borderRadius:14,alignItems:"center",justifyContent:"center"},children:sweep(bucket,jsx.jsx(icons.Workflow,{size:16,color:statusInk(bucket,theme)}))})}),
  jsx.jsxs(D.DropdownMenuContent,{side:"bottom",align:"end",width:240,maxHeight:200,scrollable:true,testID:"sidebar-subagents-menu-"+tabId,children:[
   jsx.jsx(D.DropdownMenuLabel,{children:label}),
   canArchive?jsx.jsx(D.DropdownMenuItem,{testID:"sidebar-subagents-archive-finished-"+tabId,leading:jsx.jsx(icons.Archive,{size:16,color:theme.colors.foregroundMuted}),disabled:finished.status?.kind==="archiving",onSelect:()=>finished.archiveFinished(),children:t("subagents.archiveFinishedAction")}):null,
   finishedRows.length?jsx.jsx(D.DropdownMenuItem,{testID:"sidebar-subagents-delete-finished-"+tabId,leading:jsx.jsx(icons.Trash2,{size:16,color:theme.colors.foregroundMuted}),onSelect:()=>remove(finishedRows),children:qrStr(i18n,"delFinished")}):null,
   canArchive||finishedRows.length?jsx.jsx(D.DropdownMenuSeparator,{}):null,
   ...items.map(({row,data})=>{const name=data.titleState==="loading"?t("common.states.loading"):data.label||row.title||"Subagent";
    const itemKey=row.kind==="paseo"?row.address.serverId+"\n"+row.id:row.id;
    const activeChild=data.statusBucket==="running"||data.statusBucket==="waiting"||data.statusBucket==="needs_input";
    const armed=confirmKey===itemKey;
    const onArchive=()=>{if(row.kind==="provider")return archiveHelper(row.parentAgentId??agent.id,row.id);if(activeChild&&!armed){setConfirmKey(itemKey);return;}setConfirmKey(null);archive(row.address);};
    const del=jsx.jsx(IconAction,{icon:icons.Trash2,label:qrStr(i18n,"delOne",{label:name}),testID:"sidebar-subagent-delete-"+row.id,disabled:!subagentDeletable(row),onPress:()=>remove([row],name)});
    const item=jsx.jsx(D.DropdownMenuItem,{testID:"sidebar-subagent-"+row.id,leading:jsx.jsx(View,{...(row.kind==="paseo"&&rmbHint(i18n)),children:jsx.jsx(SubagentIcon,{row,data,serverId:workspace.serverId})}),onSelect:()=>openRow(row), // the hint not on the buttons: they have their own
     trailing:row.kind==="paseo"||archiveHelper&&subagentFinished(row)?jsx.jsxs(View,{style:{flexDirection:"row",gap:2},children:[row.kind==="paseo"&&canDetach?jsx.jsx(IconAction,{icon:icons.Unlink,label:t("subagents.detachAction",{label:name}),onPress:()=>detach(row.address)}):null,jsx.jsx(IconAction,{icon:armed?icons.Check:icons.Archive,label:armed?qrStr(i18n,"confirmArchive",{label:name}):t("subagents.archiveAction",{label:name}),testID:"sidebar-subagent-archive-"+row.id,onPress:onArchive,children:armed?jsx.jsx(icons.Check,{size:16,color:theme.colors.destructive}):undefined}),del]}):del,
     children:name},row.kind==="paseo"?undefined:itemKey);
    return row.kind==="paseo"?jsx.jsx(View,{onContextMenu:event=>{event?.preventDefault?.();event?.stopPropagation?.();setMenuOpen(false);focusQuickReply({serverId:row.address.serverId,agentId:row.id});},children:item},itemKey):item;})]})]})});
}
e.SubagentsButton=SubagentsButton;
// A chat's background shells, left of its sub-agents button: the shell icon of the capsule over its chat box (no count: the label says it). It opens that capsule's own list
// (Paseo's BackgroundWorkTrack drawn through `pill`: its rows and stop buttons). Only while the chat has background work, and nothing while that piece is stock.
const ShellTab=React.createContext("");
function ShellIcon({bucket}){
 return jsx.jsx(TrackIcon,{icon:icons.SquareTerminal,bucket});
}
function ShellPill({panelTitle,segments,children}){
 const tabId=React.useContext(ShellTab),{t}=r(637).useTranslation(),D=r(1557),id="sidebar-background-work-"+tabId;
 const {open,onOpenChange,hover}=useHoverMenu(id),{bucket,text:count}=segments[0]??{};
 const label=count==="1"?t("message.backgroundWork.pillOne"):t("message.backgroundWork.pillMany",{count});
 return jsx.jsx(View,{...hover,onPointerDown:event=>event.stopPropagation(),onClick:event=>event.stopPropagation(),style:{height:28,flexShrink:0,justifyContent:"center"},children:jsx.jsxs(D.DropdownMenu,{open,onOpenChange,compactMode:"sheet",children:[
  jsx.jsx(D.DropdownMenuTrigger,{testID:id,accessibilityRole:"button",accessibilityLabel:label,accessibilityState:{expanded:open},style:{width:28,height:28,borderRadius:14,alignItems:"center",justifyContent:"center"},children:jsx.jsx(ShellIcon,{bucket})}),
  jsx.jsx(D.DropdownMenuContent,{side:"bottom",align:"end",width:280,maxHeight:440,scrollable:true,sheetTitle:panelTitle,testID:"background-work-panel",children})]})});
}
function BackgroundWorkButton({workspace,agent,tabId,bucket}){
 const B=r(3854),serverId=workspace.serverId;
 const summary=r(663).useSessionStore(state=>{const s=state.sessions[serverId];return (s?.agents?.get?.(agent.id)??s?.agentDetails?.get?.(agent.id))?.backgroundWork;});
 const model=React.useMemo(()=>B.createHostBackgroundWorkModel(serverId,agent.id),[serverId,agent.id]);
 // Paseo's countedBackgroundWork of the summary: no list is watched while it is 0
 if(!((summary?.runningCount??summary?.count??0)>0)||!globalThis.__paseoRefined?.ports?.().on.includes("background-work-track"))return null;
 return jsx.jsx(ShellTab.Provider,{value:tabId,children:jsx.jsx(B.BackgroundWorkTrack,{model,summary,bucket:bucket==="running"?"running":"waiting",pill:ShellPill})});
}
// The workspace row shows the shell icon (no count: its hover text says it) only while its chats are folded (or not loaded) and Paseo has waiting work; open, the chat rows carry it.
// It stands among the row's buttons (WorkspaceRowActions); a phone keeps it beside the name, where Paseo has it.
// Paseo's count also holds the agents a chat waits for: with no shell among them, the sub-agents icon.
function useFolded(workspaceKey){const open=useExpanded(workspaceKey),loaded=r(d[15]).useWorkspaceLayoutStore(state=>!!state.layoutByWorkspace[workspaceKey]);return !(open&&loaded);}
e.WorkspaceShellCount=function WorkspaceShellCount({workspaceKey,count,style,testID,button=false}){
 const compact=r(d[16]).useIsCompactFormFactor(),shown=useFolded(workspaceKey)&&compact!==button;
 const {t,i18n}=r(637).useTranslation(),{theme}=r(d[5]).useUnistyles(),tooltip=r(d[6]),at=workspaceKey.indexOf(":");
 const shells=r(663).useSessionStore(state=>{const s=shown&&state.sessions?.[workspaceKey.slice(0,at)];if(!s?.hasHydratedAgents)return count;let n=0;
  for(const a of s.agents.values())if(a.workspaceId===workspaceKey.slice(at+1)&&!a.archivedAt&&!a.background)n+=a.backgroundWork?.runningCount??a.backgroundWork?.count??0;return Math.min(n,count);});
 if(!shown)return null;
 const label=[shells>0&&t("message.backgroundWork.pill"+(shells===1?"One":"Many"),{count:shells}),count>shells&&qrStr(i18n,"subButton",{n:count-shells})].filter(Boolean).join(", ");
 return jsx.jsxs(tooltip.Tooltip,{delayDuration:300,children:[
  jsx.jsx(tooltip.TooltipTrigger,{asChild:true,children:jsx.jsx(View,{testID,style,accessibilityLabel:label,children:jsx.jsx(TrackIcon,{icon:shells>0?icons.SquareTerminal:icons.Workflow,bucket:"waiting"})})}),
  jsx.jsx(tooltip.TooltipContent,{side:"top",offset:6,children:jsx.jsx(Text,{style:{fontSize:theme.fontSize.sm,color:theme.colors.popoverForeground},children:label})})]});
};

}
