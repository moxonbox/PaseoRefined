function(g,r,i,a,m,e,d){
"use strict";
const React=r(d[0]),UI=r(d[1]),Text=r(d[2]).Text,jsx=r(d[3]).jsx,jsxs=r(d[3]).jsxs;
const tipSide=()=>typeof document!=="undefined"&&document.documentElement.dir==="rtl"?"left":"right";
e.IconButton=IconButton;
function IconButton({icon:Icon,label,accessibilityLabel,onPress,isActive=false,testID,nativeID,rowRef,buttonRef,children,hint,action=null,size=36}){
  const {theme}=r(d[4]).useUnistyles(),Tooltip=r(d[5]),useKeys=r(d[27]).useShortcutKeys,ownKeys=useKeys(action),newKeys=useKeys(action?.replace("paseo/","paseo.")??null),keys=ownKeys??newKeys; // 0.23.0 names actions paseo.x
  const headerAction=testID==="sidebar-global-new-workspace"||testID==="sidebar-search";if(headerAction)size=28;
  const button=jsx(r(d[6]).PressHighlight,{
    ref:rowRef??buttonRef,onPress,testID,nativeID,dataSet:{paseoIconButton:"true"},accessible:true,accessibilityRole:"button",
    accessibilityLabel:accessibilityLabel??label,"aria-selected":isActive,"aria-current":isActive?"page":undefined,accessibilityState:{selected:isActive},
    style:({hovered,pressed})=>({width:size,height:size,borderRadius:size/2,alignItems:"center",justifyContent:"center",
      backgroundColor:isActive?theme.colors.surface4:pressed||hovered?theme.colors.surface3:"transparent"}),
    children:children??(Icon?jsx(Icon,{size:headerAction?16:18,strokeWidth:1.75,color:isActive?theme.colors.foreground:theme.colors.foregroundMuted}):null)
  });
  return jsxs(Tooltip.Tooltip,{delayDuration:300,children:[
    jsx(Tooltip.TooltipTrigger,{asChild:true,children:button}),
    jsx(Tooltip.TooltipContent,{side:tipSide(),offset:8,children:jsxs(UI.View,{style:{flexDirection:"row",alignItems:"center",gap:8},children:[
      jsx(Text,{style:{color:theme.colors.popoverForeground,fontSize:theme.fontSize.sm},children:label}),keys?jsx(r(d[28]).Shortcut,{chord:keys}):null,hint]})})
  ]});
}
// True inside our desktop panel only: the stock sidebar (phone, overlay drawer) has these two buttons in its own top bar.
const PanelContext=React.createContext(false);
e.PanelContext=PanelContext;
// Paseo 0.23 names these icons ("plus"); its icon module turns the name into the component. optional(): older ones have no such module (see 990007).
const optional=load=>{try{return load();}catch{return undefined;}};
const navIcon=id=>{const icon=r(d[9]).builtinSidebarNavIcon(id);return typeof icon==="string"?optional(()=>r(990201).lucideIcon(icon)):icon;};
const useNavLabel=()=>{const {t}=r(637).useTranslation();return id=>t(r(d[9]).builtinSidebarNavLabelKey(id));};
e.SidebarTools=function SidebarTools({fallback=false}={}){
  const inPanel=React.useContext(PanelContext),label=useNavLabel(),nav=r(d[9]);
  const close=r(d[14]).usePanelStore(state=>state.showMobileAgent),newWorkspace=r(d[8]).useOpenNewWorkspace(close);
  const openSearch=r(d[22]).useKeyboardShortcutsStore(state=>state.setCommandCenterOpen);
  if(!inPanel)return null;
  return jsxs(UI.View,{style:{width:58,minWidth:58,flexShrink:0,flexDirection:"row",gap:2,alignItems:"center"},testID:"sidebar-workspace-tools",children:[
    jsx(IconButton,{icon:navIcon("new-workspace"),label:label("new-workspace"),action:nav.builtinSidebarNavShortcutAction("new-workspace"),testID:"sidebar-global-new-workspace",nativeID:fallback?undefined:"sidebar-global-new-workspace",onPress:newWorkspace}),
    jsx(IconButton,{icon:navIcon("search"),label:label("search"),action:nav.builtinSidebarNavShortcutAction("search"),testID:"sidebar-search",nativeID:fallback?undefined:"sidebar-search",onPress:()=>openSearch(true)})
  ]});
};
// The filter button beside them is Paseo's, here with what a right click does (990007) in its hover text. Elsewhere Paseo's own one (`stock`).
e.FilterTip=function FilterTip({stock,children}){
  const {t,i18n}=r(637).useTranslation(),Tip=optional(()=>r(990004))?.ButtonTip;
  return Tip&&React.useContext(PanelContext)?jsx(Tip,{label:t("sidebar.display.trigger")+"\n"+r(990007).qrStr(i18n,"rmbGroup"),children}):stock;
};
// The "Workspaces" heading with these buttons is drawn by the list, but stands in a row of its own above it: in view however far the list is scrolled, and over pinned rows.
// With pins, a line keeps its old place in the list: without groups nothing else would part them from the other workspaces.
let topRow=null;const topRowListeners=new Set(),setTopRow=node=>{topRow=node;for(const notify of topRowListeners)notify();};
e.TopRow=function TopRow(){return jsx(UI.View,{ref:setTopRow,testID:"sidebar-top-row",style:{flexShrink:0,paddingHorizontal:12}});};
e.WorkspacesHeading=function WorkspacesHeading({children}){
  const {theme}=r(d[4]).useUnistyles(),row=React.useSyncExternalStore(notify=>{topRowListeners.add(notify);return()=>topRowListeners.delete(notify);},()=>topRow,()=>null);
  const heading=jsx(UI.View,{testID:"sidebar-workspaces-heading",children});
  if(!React.useContext(PanelContext)||!row)return heading;
  return jsxs(UI.View,{children:[r(100).createPortal(heading,row),children.props.ruled?jsx(UI.View,{testID:"sidebar-pinned-end",style:{height:1,marginVertical:8,backgroundColor:theme.colors.border}}):null]});
};
// Other plugins' sidebar entries. What opens a page is a button under Schedules, the rest a row in the rail's menu.
// Paseo gives each entry one component. It may draw several rows (or none) and work without being seen, so it stays mounted in a box of its
// own, parked unseen on the menu button; each row it draws (Paseo's SidebarHeaderRow, see sidebar-header-row) only reports itself to its entry.
const PluginEntryContext=React.createContext(null);
e.PluginEntryContext=PluginEntryContext;
const entries=new Set(),entryListeners=new Set();
let shownEntries=[],parking=null,closeMenu=null;
// Paseo reads this when an entry opens a pop-up: an entry that draws itself does so from inside the open menu, which then closes as after a row.
const popupAnchor={get current(){closeMenu?.();return parking;}};
const showEntries=()=>{shownEntries=[...entries].sort((a,b)=>a.order-b.order).map(entry=>({entry,drawn:entry.drawn,
  rows:[...entry.rows].sort((a,b)=>a.at.compareDocumentPosition(b.at)&2?1:-1)}));for(const notify of entryListeners)notify();};
const useEntries=()=>React.useSyncExternalStore(notify=>{entryListeners.add(notify);return()=>entryListeners.delete(notify);},()=>shownEntries,()=>shownEntries);
// Paseo has no mark for "opens a page". Old-style entries always do. Else, in a plugin with pages, the entry tells: a page has its id, or its code names currentScreen
// (a row marks itself while its page is open; `active` alone may be a switch), or openScreen and no pop-up. Of several rows, those with `active`.
// Anything else is found out by the first click and kept (row -> page id).
// A wrong guess only changes the place: the click is the plugin's own in both.
const PAGES="paseo-refined-plugin-pages";
let pages,clicked=null;
const knownPages=()=>{if(!pages){try{pages=JSON.parse(localStorage.getItem(PAGES));}catch{}if(!pages||typeof pages!=="object")pages={};}return pages;};
const keepPage=(id,page)=>{if(knownPages()[id]===page)return;pages[id]=page;try{localStorage.setItem(PAGES,JSON.stringify(pages));}catch{}showEntries();};
let opened=null; // the entry whose click opens a page now: the page's id is read from the address that follows (SidebarRail)
const opens=(id,about)=>{opened={id,plugin:about.plugin,at:Date.now()};if(!knownPages()[id])keepPage(id,true);};
function describe(group){
  const {plugin,item}=group.target??group.targets?.[0]??{};
  let part=item?.Component;while(part&&typeof part==="object")part=part.type??part.render;
  const code=typeof part==="function"?Function.prototype.toString.call(part):"";
  return{old:group.kind==="legacy",plugin:encodeURIComponent(group.pluginId),item:encodeURIComponent(group.contributionId),screens:!!plugin?.surfaces?.length,marks:/\bcurrentScreen\b/.test(code)||!!plugin?.surfaces?.some(page=>page.id===group.contributionId),opens:/\bopenScreen\b/.test(code),pops:/\bopenPopover\b/.test(code)};
}
const opensPage=(about,id,alone,active)=>about.old||!!knownPages()[id]||about.screens&&(about.marks&&(alone||active!==undefined)||about.opens&&!about.pops&&alone);
const openPage=pathname=>/\/plugin\/([^/]+)\/(?:surface|sidebar)\/([^/?]+)/.exec(pathname)?.slice(1)??[]; // as they stand in the address
// Without a mark of the plugin's own: the page the row opened last time, else the page with the entry's name.
const isOpen=(about,id,[plugin,page])=>plugin===about.plugin&&page===(typeof knownPages()[id]==="string"?pages[id]:about.item);
// A box as Paseo's View is one: text in it is laid out as in a row of Paseo's.
const plainBox=()=>{const box=document.createElement("div");box.style.cssText="display:flex;flex-direction:column";return box;};
// Paseo gives a row no status. The color of the count or mark the plugin draws stands for it (at the row's end, or in an entry that draws itself): the first
// that is no gray, its ground before its ink, as the one of our statuses with the nearest color. The theme's own text colors (tinted in some themes) do not count.
// shortcut: a count in the row's own name or icon has no color here, ask the plugin API for a status if Paseo ever has one.
let paper=null,texts="";const kinds=new Map();
const paint=color=>{
  paper??=Object.assign(document.createElement("canvas"),{width:1,height:1}).getContext("2d",{willReadFrequently:true});
  if(!paper)return[0,0,0,0];
  paper.clearRect(0,0,1,1);paper.fillStyle="#000";paper.fillStyle=color;paper.fillRect(0,0,1,1);
  return[...paper.getImageData(0,0,1,1).data];
};
const readTexts=()=>{const look=getComputedStyle(document.documentElement),now=["","-muted","-extra-muted"].map(name=>look.getPropertyValue("--colors-foreground"+name).trim()).filter(Boolean).map(paint).join(" ");if(now!==texts||kinds.size>500){texts=now;kinds.clear();}};
const kindOf=color=>{
  if(!color||color==="none")return null;
  if(!kinds.has(color)){
    const own=paint(color),[red,green,blue,alpha]=own,top=Math.max(red,green,blue),spread=top-Math.min(red,green,blue);
    const hue=(top===red?360+60*(green-blue)/spread:top===green?120+60*(blue-red)/spread:240+60*(red-green)/spread)%360;
    kinds.set(color,alpha<97||spread<41||texts.split(" ").includes(String(own))?null:hue<15||hue>=320?"failed":hue<70?"needs_input":hue<175?"attention":"waiting");
  }
  return kinds.get(color);
};
function markOf(el,top=true){
  const look=getComputedStyle(el);
  if(!top&&(look.display==="none"||look.opacity==="0"))return null;
  const words=[...el.childNodes].some(node=>node.nodeType===3&&node.data.trim());
  for(const color of [look.backgroundColor,words&&look.color,look.stroke,look.fill]){const kind=kindOf(color);if(kind)return kind;}
  for(const child of el.children){const kind=markOf(child,false);if(kind)return kind;}
  return null;
}
// The number when one number is all that is there, "" for one dot (up to 16px); null: two numbers, a bar, words, an icon. The sizes as written (not as laid out): the same whether the box is shown or parked.
const holdsText=el=>[...el.childNodes].some(node=>node.nodeType===3&&node.data.trim());
const written=(el,side)=>String(el.computedStyleMap?.().get(side)??"");
function countOf(box){
  if(box.querySelector(OWN_DRAWING))return null;
  const text=box.textContent.trim(),parts=[box,...box.querySelectorAll("*")];
  if(text)return /^\d{1,4}\+?$/.test(text)&&parts.filter(holdsText).length===1?text:null;
  const ends=parts.filter(el=>!el.children.length),size=written(ends[0],"width");
  return ends.length===1&&size.endsWith("px")&&size===written(ends[0],"height")&&!parts.some(el=>parseFloat(written(el,"width"))>16)?"":null;
}
// Read together, a moment after the last change (a count may run), and kept on the box: a row is made anew with each new name. `label`: the plugin's own words for a screen reader.
let reading=0;
const readMarks=()=>{reading||=setTimeout(()=>{
  reading=0;let changed=false;readTexts();
  for(const entry of entries)for(const box of [entry.box,...[...entry.rows].map(row=>row.tail)]){
    if(!box?.isConnected)continue;
    const kind=markOf(box),count=kind&&countOf(box),label=box.querySelector("[aria-label]")?.getAttribute("aria-label"),was=box.paseoMark;
    if(kind!==(was?.kind??null)||count!==(was?.count??null)||label!==was?.label){box.paseoMark={kind,count,label};changed=true;}
  }
  if(changed)showEntries();
},200);};
const watchMark=box=>{const observer=new MutationObserver(readMarks);observer.observe(box,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["style","class","stroke","fill","aria-label"]});readMarks();return observer;};
const parkTail=tail=>{tail.style.display="none";parking?.append(tail);};
e.PluginRow=function PluginRow({icon,label,onPress,isActive,trailing,testID}){
  const entry=React.useContext(PluginEntryContext),at=React.useRef(null),press=React.useRef(onPress),[tail]=React.useState(plainBox),tailed=trailing!=null,title=String(label); // whatever the plugin gave: it is drawn outside its error guard
  React.useLayoutEffect(()=>{press.current=onPress;});
  React.useLayoutEffect(()=>{
    const row={id:testID+"/"+title,at:at.current,icon,label:title,isActive,testID,tail:tailed?tail:null,press:()=>{clicked=row.id;try{press.current();}finally{clicked=null;}}};
    entry.rows.add(row);showEntries();return()=>{entry.rows.delete(row);showEntries();};
  },[entry,icon,title,isActive,testID,tailed]);
  React.useLayoutEffect(()=>{if(!tailed)return;parkTail(tail);const observer=watchMark(tail);return()=>{observer.disconnect();tail.remove();};},[tail,tailed]);
  return jsx("span",{ref:at,hidden:true,children:tailed?r(100).createPortal(trailing,tail):null});
};
// A plugin's own piece of page (tail of a row, box of an entry) at the place it is shown; taken back from there when that goes.
function Held({node,home}){
  const ref=React.useRef(null);
  React.useLayoutEffect(()=>{if(home)node.style.position="static";else node.style.display="flex";ref.current?.append(node);return()=>{if(home)node.style.position="absolute";if(home&&parking)parking.append(node);else if(parking&&node.isConnected)parkTail(node);else node.remove();};},[node]);
  return jsx(UI.View,{ref,collapsable:false});
}
// The end of a plugin's row: a colored count looks like the circle of a folded workspace, a colored dot has its color; anything else is the plugin's own drawing.
function Tail({node}){
  const {theme}=r(d[4]).useUnistyles(),{kind,count,label}=node.paseoMark??{},look=r(990007);
  return count==null?jsx(Held,{node}):count?jsx(look.BucketBadge,{bucket:kind,mark:count,label}):jsx(UI.View,{accessibilityLabel:label,style:{width:8,height:8,borderRadius:4,backgroundColor:look.statusInk(kind,theme)}});
}
const OWN_DRAWING='svg,img,canvas,video,iframe,input,button,[tabindex],[role]:not([role="separator"])';
function PluginEntry({item,section,order,onBeforeNavigate}){
  const [box]=React.useState(plainBox);
  const entry=React.useMemo(()=>({key:section+"/"+item.key,about:describe(item.group),box,rows:new Set(),order,drawn:false}),[item.group,section,box]);
  React.useLayoutEffect(()=>{entry.order=order;showEntries();},[entry,order]);
  React.useLayoutEffect(()=>{
    // Where the entry's pop-up opens: a header entry's (to the side) from the menu button's upper edge, a footer entry's (upward) from its lower one, not over the buttons above it.
    box.style.cssText+=";position:absolute;"+(section==="footer"?"inset-inline-start:calc(100% + 8px);top:calc(100% + 8px)":"inset:0");
    const look=()=>{const drawn=!!box.textContent.trim()||!!box.querySelector(OWN_DRAWING);if(drawn!==entry.drawn){entry.drawn=drawn;showEntries();}};
    const observer=new MutationObserver(look),mark=watchMark(box);observer.observe(box,{childList:true,subtree:true});
    entries.add(entry);parking?.append(box);look();showEntries();
    return()=>{observer.disconnect();mark.disconnect();entries.delete(entry);box.remove();showEntries();};
  },[entry]);
  return r(100).createPortal(jsx(PluginEntryContext.Provider,{value:entry,children:jsx(r(d[10]).PluginSidebarItem,{group:item.group,section,fallbackAnchorRef:popupAnchor,
    onBeforeNavigate:()=>{if(clicked)opens(clicked,entry.about);onBeforeNavigate?.();}})}),box);
}
e.PluginItems=function PluginItems({onBeforeNavigate}){
  const header=r(d[9]).useSidebarNavItems("header").items,footer=r(d[9]).useSidebarNavItems("footer").items;
  const shown=[["header",header],["footer",footer]].flatMap(([section,items])=>items.filter(item=>item.visible&&item.kind==="plugin"&&!footerIcon(item)).map(item=>({section,item})));
  return shown.map(({section,item},order)=>jsx(PluginEntry,{section,item,order,onBeforeNavigate},section+"/"+item.key));
};
// Without an icon, or with one of the plugin's own that fails: the first letter.
class EntryIcon extends React.Component{
  constructor(props){super(props);this.state={failed:false};}
  static getDerivedStateFromError(){return{failed:true};}
  render(){const {icon,label,size,color}=this.props;return icon&&!this.state.failed?jsx(icon,{size,strokeWidth:1.75,color})
    :jsx(Text,{"aria-hidden":true,style:{width:size,textAlign:"center",fontSize:size*.8,lineHeight:size,fontWeight:"500",color},children:[...label.trim()][0]?.toUpperCase()});}
}
function PluginMenuRows({shown}){
  const {theme}=r(d[4]).useUnistyles(),menu=r(1557),close=menu.useDropdownMenuClose();
  React.useEffect(()=>{closeMenu=close;return()=>{closeMenu=null;};},[close]);
  return shown.flatMap(({entry,rows,drawn})=>[...rows.map((row,i)=>jsx(menu.DropdownMenuItem,{testID:row.testID,leading:jsx(EntryIcon,{icon:row.icon,label:row.label,size:14,color:theme.colors.foregroundMuted}),
    selected:row.isActive||undefined,trailing:row.tail?jsx(Tail,{node:row.tail}):undefined,onSelect:row.press,children:row.label},entry.key+i)),drawn?jsx(Held,{node:entry.box,home:true},entry.key):null]);
}
const isPage=({entry,rows},row)=>opensPage(entry.about,row.id,rows.length===1,row.isActive);
const menuRowsOf=shown=>shown.map(one=>({...one,rows:one.rows.filter(row=>!isPage(one,row))})).filter(one=>one.rows.length||one.drawn);
// The rail's menu button has the color of the most urgent count or mark in its menu, as the circle of a folded workspace has.
e.MenuIcon=function MenuIcon(props){
  const {theme}=r(d[4]).useUnistyles(),shown=menuRowsOf(useEntries()).flatMap(({entry,rows,drawn})=>[...rows.map(row=>row.tail?.paseoMark?.kind),drawn&&entry.box.paseoMark?.kind]);
  const kind=["needs_input","failed","waiting","attention"].find(kind=>shown.includes(kind));
  React.useEffect(readMarks,[theme]);
  return jsx(r(990008).Menu,kind?{...props,color:r(990007).statusInk(kind,theme)}:props);
};
// Draws again alone when an entry changes: a label that counts seconds would else redraw the whole bar with the gauges each time.
const Entries=({draw})=>draw(useEntries());
e.SidebarRail=function SidebarRail({hosts,menu,onSettings,onBeforeNavigate,labels,topInset=0}){
  const {theme}=r(d[4]).useUnistyles(),icons=r(d[11]),{t,i18n}=r(637).useTranslation();
  const room=r(990006).useRailRoom();
  r(990007).useFlag("rail"); // html[data-paseo-on-rail]: the stylesheet drops what the rail replaces
  const selected=r(d[12]).useActiveWorkspaceSelection(),pathname=r(d[13]).usePathname();
  const openWorkspaces=r(d[14]).usePanelStore(state=>state.openDesktopAgentList);
  // Settings > Sidebar > Footer "Usage" switch (same test as Paseo's useUsageInSidebar). Schedules/settings: Paseo always shows them.
  const footer=r(d[9]).useSidebarNavItems("footer").items,usageShown=usageInFooter(footer);
  const iconAnchor=React.useRef(null),pageAnchor=React.useRef(null),here=openPage(pathname);
  const plugins=React.useMemo(()=>footer.filter(item=>item.visible&&footerIcon(item)).map(item=>({item,about:describe(item.group)})),[footer]);
  const iconsOf=page=>plugins.filter(({item,about})=>!!opensPage(about,item.key,true)===page);
  const drawIcon=anchor=>({item,about})=>jsx(r(d[10]).PluginSidebarItem,{group:item.group,section:"footer",presentation:"icon",fallbackAnchorRef:anchor,
    onBeforeNavigate:()=>{if(!about.pops)opens(item.key,about);onBeforeNavigate?.();}},item.key);
  const pageRowsOf=shown=>shown.flatMap(one=>one.rows.filter(row=>isPage(one,row)).map((row,i)=>({row,isActive:row.isActive??isOpen(one.entry.about,row.id,here),key:one.entry.key+i})));
  React.useEffect(()=>{if(opened&&here[0]===opened.plugin&&Date.now()-opened.at<2000)keepPage(opened.id,here[1]);opened=null;},[pathname]);
  const park=React.useCallback(node=>{parking=node;if(node)for(const entry of entries){if(!entry.box.isConnected)node.append(entry.box);for(const {tail} of entry.rows)if(tail&&!tail.isConnected)parkTail(tail);}readMarks();},[]);
  const navigate=()=>{openWorkspaces();r(d[13]).router.push(selected?.serverId&&selected?.workspaceId
    ?r(d[15]).buildHostWorkspaceRoute(selected.serverId,selected.workspaceId):"/");};
  return jsxs(r(d[20]).ScrollView,{testID:"sidebar-icon-rail",showsVerticalScrollIndicator:false,
    style:{width:room.width,flexGrow:0,flexShrink:0,minHeight:0,backgroundColor:theme.colors.surface0,borderEndWidth:1,borderEndColor:theme.colors.border},
    contentContainerStyle:{flexGrow:1,maxHeight:"100%",paddingTop:topInset+room.top+10,paddingBottom:10,alignItems:"center",gap:6},children:[
    jsx(IconButton,{label:"Paseo: "+t("common.actions.reload"),testID:"sidebar-paseo-brand",onPress:()=>location.reload(),size:36,children:jsx(r(d[16]).PaseoLogo,{size:23})}),
    jsx(IconButton,{label:r(990007).qrStr(i18n,"railWorkspaces"),testID:"sidebar-workspaces",icon:icons.PanelsTopLeft,size:36,
      isActive:!pathname.includes("/sessions")&&!pathname.includes("/schedules")&&!pathname.includes("/settings")&&!pathname.includes("/plugin/")&&!/^\/plugins(\/|$)/.test(pathname),onPress:navigate}),
    jsx(IconButton,{label:labels.schedules,testID:"sidebar-schedules",nativeID:"sidebar-schedules",icon:navIcon("schedules"),size:36,
      isActive:pathname.includes("/schedules"),onPress:()=>{onBeforeNavigate?.();r(d[13]).router.push(r(d[15]).buildSchedulesRoute());}}),
    // Too many for the height: this part scrolls, the buttons below it stay in view.
    jsx(Entries,{draw:shown=>{const pageRows=pageRowsOf(shown),pageIcons=iconsOf(true);return pageRows.length||pageIcons.length?jsx(r(d[20]).ScrollView,{testID:"sidebar-plugin-pages",showsVerticalScrollIndicator:false,style:{alignSelf:"stretch",flexGrow:0,flexShrink:1,minHeight:Math.min(2,pageRows.length+pageIcons.length)*42-6},
      contentContainerStyle:{alignItems:"center",gap:6},children:[
      ...pageRows.map(({row,isActive,key})=>jsx(IconButton,{label:row.label,testID:row.testID,size:36,isActive,onPress:row.press,hint:row.tail?jsx(Tail,{node:row.tail}):null,
        children:jsx(EntryIcon,{icon:row.icon,label:row.label,size:18,color:isActive?theme.colors.foreground:theme.colors.foregroundMuted})},key)),
      pageIcons.length?jsx(UI.View,{ref:pageAnchor,collapsable:false,style:{alignItems:"center",gap:6},children:pageIcons.map(drawIcon(pageAnchor))},"icons"):null]}):null;}}),
    jsx(UI.View,{style:{flex:1,minHeight:20}}),
    jsx(Entries,{draw:()=>{const pluginIcons=iconsOf(false);return pluginIcons.length?jsx(UI.View,{ref:iconAnchor,collapsable:false,testID:"sidebar-plugin-icons",style:{alignItems:"center",gap:6},children:pluginIcons.map(drawIcon(iconAnchor))}):null;}}),
    usageShown?jsx(UsageBoundary,{children:jsx(UsageRail,{})}):null,jsx(UI.View,{testID:"sidebar-host-selection",style:{width:36,height:36,borderRadius:18,
      backgroundColor:!/^\/plugins(?:\/|$)/.test(pathname)&&/\/(?:device-)?hosts(?:\/|$)/.test(pathname)?theme.colors.surface4:"transparent"},children:hosts}),
    jsxs(UI.View,{style:{position:"relative"},children:[jsx(Entries,{draw:shown=>{const menuRows=menuRowsOf(shown);return menuRows.length?React.cloneElement(menu,{extraContent:jsx(PluginMenuRows,{shown:menuRows})}):menu;}}),
      jsx(UI.View,{ref:park,pointerEvents:"none",style:{position:"absolute",top:0,bottom:0,start:0,end:-12,visibility:"hidden"}})]}),
    jsx(IconButton,{label:labels.settings,action:"paseo/settings.toggle",testID:"sidebar-settings",icon:icons.Settings,size:36,isActive:pathname.includes("/settings")&&!/\/(?:device-)?hosts(?:\/|$)/.test(pathname),onPress:onSettings})
  ]});
};
// Paseo 0.22.2: a plugin's footer icon (addSidebarFooterIcon). Stock draws it in the footer bar, which the rail replaces.
const footerIcon=item=>item.kind==="plugin"&&item.group?.presentation==="icon";
const usageInFooter=items=>items.some(item=>item.key==="usage"&&item.visible);
e.usageInFooter=usageInFooter;
e.footerIcon=footerIcon;
// --colors-gauge-*: only in a plugin's theme (readableInks in the adapter), where these could not be read.
const FIVE_HOUR="var(--colors-gauge-five,#95c2e0)",WEEKLY="var(--colors-gauge-weekly,#92979f)";
// The info box's bars: the rings' colors, a darker gray for the limits that have no ring.
const BARS={"5h":FIVE_HOUR,weekly:WEEKLY,other:"var(--colors-gauge-other,#6b7078)"};
const PERIOD=/^(weekly|\d+-(day|hour|minute|second))$/i;
function periodOf(window){
  const labels=[window.windowId,window.shortLabel,window.compactLabel].filter(Boolean).map(value=>String(value).trim().toLowerCase());
  if(labels.some(value=>/^(5\s*h|5\s*hours?|five[_ -]?hours?)$/.test(value)))return "5h";
  if(labels.some(value=>/^(wk|week|weekly|seven[_ -]?days?|7\s*d|7\s*days?)$/.test(value)))return "weekly";
  return null;
}
// Draws nothing instead of taking the whole sidebar down when Paseo's usage code changes. With `reports`: tries again when new ones come, and writes down a fault that stays only once.
class UsageBoundary extends React.Component{
  constructor(props){super(props);this.state={failed:false};}
  static getDerivedStateFromError(){return{failed:true};}
  static getDerivedStateFromProps({reports},{tried}){return reports===tried?null:{failed:false,tried:reports};}
  componentDidCatch(error){const fault=String(error);if(fault!==this.fault)globalThis.__paseoRefined?.errors.push("usage rail: "+(error?.stack??error));this.fault=fault;} // the stack of one fault differs from try to try
  render(){return this.state.failed?null:this.props.children;}
}
// What stands for an account without a 5h or weekly limit: the first value Paseo's own panel would show of it (its pins). A limit is a ring and a number, a balance only its amount. The rail is narrow: a limit without a short name shows only its number, a balance with a cap ("US$12.50/US$50") takes two lines.
function standIn({periods,others=[],values=[]}){
  if(periods["5h"]||periods.weekly||!values.length)return {};
  const limit=others.find(window=>window.key===values[0].key);
  return limit?{limit}:values[0].meter?{}:{balance:values[0]};
}
// One entry per CLI: the numbers of its first account that has a 5h or weekly limit (else another one), and `accounts` with every account's own, in Paseo's order (the Usage page's cards; it stays the same between refreshes).
// `silent`: accounts Paseo has no numbers of; they only join a CLI that has a gauge.
function cliSources(sources,silent=[]){
  const groups=new Map(),keyOf=source=>source.sourceId??source.key;
  for(const source of sources){
    if(!source.allWindows)continue; // stock usage-layout: no per-period numbers to draw
    const periods={},others=[];
    for(const window of source.allWindows){
      const period=periodOf(window),percent=window.remainingPercent??(source.displayAs==="remaining"?window.percent:100-window.percent),left={...window,percent,percentText:r(d[21]).formatPct(percent)};
      if(period&&!periods[period])periods[period]=left;else others.push(left);
    }
    const key=keyOf(source),account={...source,periods,others};
    if(groups.has(key))groups.get(key).push(account);else groups.set(key,[account]);
  }
  for(const account of silent)groups.get(keyOf(account))?.push({...account,periods:{},others:[]});
  return [...groups.values()].map(accounts=>({...accounts.find(({periods})=>periods["5h"]||periods.weekly)??accounts.find(account=>standIn(account).limit)??accounts[0],accounts:nameAccounts(accounts)}));
}
// "Claude (me@home)" is "me@home" under the CLI's icon, "Claude (Work) (me@home)" (0.23.0: a provider of its own name) "Work (me@home)". Accounts of one name (one email in two organizations) get a mark: their plan, or a number where that does not tell them apart.
function nameAccounts(accounts){
  const names=accounts.map(({key,sourceName,accountName})=>accountName?.startsWith(sourceName+" (")?accountName.slice(sourceName.length).replace(/^ \((.*?)\)(?=$| \()/,"$1"):accountName??sourceName??key);
  return accounts.map((account,index)=>{
    const same=accounts.filter((_,at)=>names[at]===names[index]),plans=new Set(same.map(other=>other.planLabel).filter(Boolean));
    return{...account,name:names[index],mark:same.length<2?null:plans.size===same.length?account.planLabel:String(same.indexOf(account)+1)};
  });
}
const fullName=account=>[account.name,account.mark].filter(Boolean).join(" \u00b7 ");
e.periodOf=periodOf;e.cliSources=cliSources;e.standIn=standIn;
e.UsageRail=UsageRail;
// What a refresh that brought nothing new says, in Paseo's own words. A provider that refuses keeps its old numbers and names its next try, so without this nothing seemed to happen.
function refreshNote({sourceLabel,report,refreshDeferred},failed,t){
  const f=r(d[21]),now=Date.now(),say=(variant,...parts)=>({variant,sourceLabel,text:parts.filter(Boolean).join(" \u00b7 ")});
  const refused=!failed&&refreshDeferred&&f.formatDeferredRetryLabel(refreshDeferred.retryAt,now,t);
  if(refused)return say("warning",refused);
  if(failed||refreshDeferred||report.status!=="available")return say("error",t("providerUsage.refreshFailed"),!failed&&report.retryAt&&f.formatRetryLabel(report.retryAt,now,t));
  return {sourceLabel}; // new numbers
}
// A line for each CLI that brought nothing new; for each of its accounts only where their answers differ. `notes`: report id -> refreshNote.
function refreshLines(notes,accounts){
  const all=[...notes];
  return [...new Set(all.filter(([,note])=>note.text).map(([id,{sourceLabel,text}])=>{
    const account=all.some(([,other])=>other.sourceLabel===sourceLabel&&other.text!==text)&&accounts.find(account=>account.key===id);
    return sourceLabel+" \u00b7 "+(account?fullName(account)+": ":"")+text;
  }))].join("\n");
}
const UNANSWERED=65e3; // Paseo gives a request up after 60 s, which counts as an answer (failed); offline it waits without an end
function UsageRail(){
  // Two hooks, both on every draw: with && the second was skipped once Settings hid the panel, and the rail was gone until a reload.
  const onScreen=r(d[23]).useRetainedPanelActive(),inFront=r(d[24]).useAppVisible(),shouldPoll=onScreen&&inFront,serverId=r(3619).useSidebarUsageHost().serverId;
  const query=React.useMemo(()=>({serverId,shouldPoll}),[serverId,shouldPoll]),reports=r(3595).useUsageHostReports(query).reports;
  return jsx(UsageBoundary,{reports,children:serverId?jsx(UsageGauges,{serverId,reports},serverId):null}); // the reports are read outside it: they go on coming while the gauges are down
}
function UsageGauges({serverId,reports}){
  const onPress=r(d[17]).useOpenSidebarUsage(),{t:translate}=r(637).useTranslation();
  const {preferences}=r(d[25]).useUsageDisplay(reports);
  const sources=React.useMemo(()=>r(d[26]).resolvePinnedUsage(reports,preferences,translate),[reports,preferences,translate]);
  // RMB on any gauge asks for everything anew, as the refresh button of Paseo's Usage page does: who is signed in, then the numbers. A refresh of each known report asked for the old account after a change of login, and failed.
  const {view:{isRefreshing,refreshFailed},refresh:askPaseo}=r(3595).useHostUsage(serverId);
  const asked=React.useRef(null),done=React.useRef(null),end=React.useRef(null);
  const toast=r(2583).useToast(),{i18n:usageI18n}=r(637).useTranslation();
  const say=(text,more)=>{
    // A message that still stands from before the info box opened would lie under it: put it last (see refresh).
    const box=document.querySelector("#overlay-root>[data-paseo-toast-box]"),tip=document.querySelector('[data-testid="sidebar-cli-usage-tip"]');
    if(box&&tip&&box.compareDocumentPosition(tip)&4)box.parentNode.append(box);
    toast.show(text,{testID:"paseo-usage-toast",...more});
  };
  // Accounts Paseo's sidebar leaves out, as it never got a number of them (login expired, first try failed); not those switched off on the Usage page.
  const silent=(Array.isArray(reports)?reports:[]).filter(({id,report,lastSuccessful,defaultEnabled})=>report&&report.status!=="available"&&!lastSuccessful&&!sources.some(source=>source.key===id)&&(preferences?.cardVisibility?.[id]??defaultEnabled!==false))
    .map(entry=>({key:entry.id,sourceId:entry.sourceId,sourceName:entry.sourceLabel,accountName:r(d[21]).formatUsageAccountName(entry),icon:entry.icon,silent:entry.report.status}));
  const gauges=cliSources(sources,silent),accounts=gauges.flatMap(gauge=>gauge.accounts),refresh=()=>{
    asked.current??={reports,clis:gauges.map(gauge=>gauge.sourceId),again:isRefreshing}; // `again`: Paseo's own timed request is under way; it may answer with the accounts of a minute ago, and ours would only join it
    askPaseo();
    const tell=()=>{if(asked.current)say(r(990007).qrStr(usageI18n,"usageRefreshing"),{durationMs:UNANSWERED});}; // Paseo's server took up to 18 s; the answer replaces it.
    clearTimeout(end.current);end.current=setTimeout(()=>done.current(true),UNANSWERED);
    if(document.querySelector('[data-testid="sidebar-cli-usage-tip"]'))tell();else setTimeout(tell,350); // CSS keeps the message off the info box only if that stands first; it opens 300 ms after the pointer came
  };
  const late=({id,fetchedAt})=>asked.current.reports.some(old=>old.id===id&&old.fetchedAt===fetchedAt); // has not answered since the click
  // One message when Paseo has answered: who refused or failed, else that all are new.
  done.current=failed=>{
    if(!asked.current)return; // nobody asked
    // Who has a gauge, and a new account without numbers of a CLI that had one. After a failure only those that brought nothing.
    const told=new Set([...accounts,...silent.filter(({sourceId})=>asked.current.clis.includes(sourceId))].map(({key})=>key));
    const notes=new Map(reports.filter(({id})=>told.has(id)).map(report=>[report.id,refreshNote(report,failed&&late(report),translate)]));
    asked.current=null;
    const text=refreshLines(notes,accounts),failure=[...notes.values()].some(note=>note.variant==="error");
    if(text)say(text,{variant:failure?"error":"warning"});
    else if(!accounts.length)say(translate("providerUsage.empty"),{variant:"warning"}); // the last account with a gauge is gone
    else say(r(990007).qrStr(usageI18n,"usageUpdated"),{variant:"success"});
  };
  // All with a gauge have answered: a CLI without one (8 s seen) is not waited for. After a change of login the old account stays until the end.
  React.useEffect(()=>{if(asked.current&&!asked.current.again&&!reports.some(report=>late(report)&&accounts.some(({key})=>key===report.id)))done.current();},[reports]);
  React.useEffect(()=>{
    if(isRefreshing)return;
    if(asked.current?.again){asked.current={...asked.current,reports,again:false};askPaseo();}else done.current(refreshFailed);
  },[isRefreshing,refreshFailed]);
  React.useEffect(()=>()=>{asked.current=null;},[]); // gone, or another host's: nothing is said later
  return jsxs(UI.View,{testID:"sidebar-cli-usage",style:{alignItems:"center",gap:10},children:[
    ...gauges.map(source=>jsx(CliUsage,{source,onPress,onRefresh:refresh},source.sourceId??source.key))]});
}
// React Native for web only lets colors through that it knows or that start with var(: the unused --paseo-none carries the color-mix.
// One limit as a bar, as full as what is left. The percentage stands at its end: white over the filled part, in the bar's color over the empty one (the filled part is a second copy, cut to size).
function UsageBar({percent,percentText,color}){
  const width=Number.isFinite(percent)?Math.max(0,Math.min(100,percent)):0,cut=100-width+"%",rtl=tipSide()==="left",text=color=>jsx(Text,{numberOfLines:1,style:{fontSize:r(990007).ui(12),lineHeight:r(990007).ui(16),fontWeight:"600",textAlign:"right",fontVariant:["tabular-nums"],color,writingDirection:rtl?"rtl":"ltr",...(rtl&&{textAlign:"left"})},children:percentText});
  return jsxs(UI.View,{testID:"sidebar-cli-usage-bar",style:{borderRadius:99,overflow:"hidden",paddingHorizontal:6,backgroundColor:"var(--paseo-none,color-mix(in srgb,"+color+" 16.08%,transparent))"},children:[text(color),
    jsx(UI.View,{testID:"sidebar-cli-usage-bar-left",style:{position:"absolute",top:0,right:0,bottom:0,left:0,paddingHorizontal:6,backgroundColor:color,clipPath:rtl?"inset(0 0 0 "+cut+")":"inset(0 "+cut+" 0 0)"},children:text("var(--colors-gauge-words,#ffffff)")})]});
}
// What a gauge says: every limit in the order of the info box (5h, weekly, then the rest as Paseo reports them), and the notes below.
function usageFacts(source,i18n,t){
  const Q=r(990007).qrStr,format=r(d[21]),{"5h":five,weekly:week}=source.periods,weekly=Q(i18n,"periodWeek");
  // "Weekly · Fable" is "Fable", "Code review · Weekly" is "Code review"; two periods of one name keep them, in front, where a long name does not cut them off.
  const others=(source.others??[]).map(window=>{
    const name=window.name??window.shortLabel??"",raw=name.split(" · "),at=raw.length>1?raw.findIndex(part=>PERIOD.test(part)):-1;
    return{...window,kind:"other",type:format.formatProviderUsageLabel(window.windowId,name,t).split(" · ").filter((_,index)=>index!==at).join(" · "),period:/^weekly$/i.test(raw[at])?weekly:raw[at]==="5-hour"?Q(i18n,"period5h"):raw[at]};
  });
  const bars=[five&&{...five,kind:"5h",type:Q(i18n,"period5h")},week&&{...week,kind:"weekly",type:weekly},
    ...others.map(bar=>bar.period&&others.some(other=>other!==bar&&other.type===bar.type)?{...bar,type:bar.period+" · "+bar.type}:bar)].filter(Boolean);
  const balances=five||week?[]:(source.values??[]).filter(value=>!value.meter);
  const notes=[source.silent==="unavailable"?t("providerUsage.status.unavailable"):bars.length||balances.length||source.silent==="error"?null:Q(i18n,"usage5hNone")+"; "+Q(i18n,"usageWeekNone"),source.hasError||source.silent==="error"?Q(i18n,"usageFailed"):null].filter(Boolean);
  const resetOf=window=>window.resetsAt?format.formatResetLabel(window.resetsAt):null,next=bars.find(resetOf);
  // The reset time of the first limit; if it has none, the next one's, which then says whose. `left`: only the time in it ("3h 12m"), where Paseo's text has one ("resetting now" has not).
  const reset=next&&resetOf(next),[before,after]=t("providerUsage.timing.resetsIn",{duration:"\0"}).split("\0"),left=after!==undefined&&reset?.startsWith(before)&&reset.endsWith(after)?reset.slice(before.length,reset.length-after.length):null;
  return{bars,balances,notes,next,reset,left,whose:next&&next!==bars[0]?" · "+next.type:""};
}
// One account in the info box, in two columns: icon, name and "resets in" (ends where the percentages end) over a bar per limit, the time over the limits' names. The bars have a fixed length, so they are equal in every CLI's box.
// With several accounts the name has the line above for itself: it takes the box's width and does not widen it, and its mark is never cut off.
function AccountUsage({source,named}){
  const {theme}=r(d[4]).useUnistyles(),{i18n,t}=r(637).useTranslation(),{bars,balances,notes,reset,left,whose}=usageFacts(source,i18n,t),start=tipSide()==="left"?"right":"left"; // the page's side, not the text's (an Arabic text turns its own)
  const line=(children,style,key)=>jsx(Text,{numberOfLines:1,style:{fontSize:r(990007).ui(12),lineHeight:r(990007).ui(16),color:theme.colors.popoverForeground,...style},children},key);
  const icon=jsx(UI.View,{style:{flexShrink:0},children:jsx(r(d[19]).UsageSourceIcon,{svg:source.icon,size:14})}),name=(text,more)=>line(text,{flexGrow:1,flexShrink:1,textAlign:start,fontWeight:"600",...more}),row={flexDirection:"row",alignItems:"center",gap:5,height:r(990007).ui(16)};
  return jsxs(UI.View,{testID:"sidebar-cli-usage-info",style:{gap:6},children:[
    named?jsxs(UI.View,{testID:"sidebar-cli-usage-account",style:{...row,width:0,minWidth:"100%"},children:[icon,name(source.name,{flexGrow:0}),source.mark?line("\u00b7 "+source.mark,{flexShrink:0,color:theme.colors.foregroundMuted}):null]}):null,
    named&&!bars.length&&!balances.length?null:jsxs(UI.View,{style:{flexDirection:"row",gap:8},children:[
      jsxs(UI.View,{style:{width:r(990007).ui(138,138),gap:6},children:[
        named&&!reset?null:jsxs(UI.View,{style:{...row,[start==="left"?"paddingRight":"paddingLeft"]:6},children:[named?null:icon,name(named?"":source.sourceName??source.accountName??source.key),left?line(r(990007).qrStr(i18n,"usageResetsIn"),{flexShrink:0,color:theme.colors.foregroundMuted}):null]}),
        ...bars.map((bar,index)=>jsx(UsageBar,{percent:bar.percent,percentText:bar.percentText,color:BARS[bar.kind]},index)),
        ...balances.map(value=>line(value.valueText,{textAlign:start==="left"?"right":"left",paddingHorizontal:6,fontWeight:"600",fontVariant:["tabular-nums"]},value.key))]}),
      jsxs(UI.View,{style:{minWidth:72,maxWidth:r(990007).ui(240),gap:6},children:[named&&!reset?null:line(reset?(left??reset)+whose:"\u00a0",{textAlign:start,color:theme.colors.foregroundMuted}),...bars.map((bar,index)=>line(bar.type,{textAlign:start},index)),...balances.map(value=>line(value.shortLabel,{textAlign:start},value.key))]})]}),
    ...notes.map((note,index)=>jsx(Text,{style:{fontSize:r(990007).ui(12),lineHeight:r(990007).ui(16),color:theme.colors.foregroundMuted},children:note},"note"+index))]});
}
// The info box: every account of the CLI, a thin line between two. More than fit the window scroll inside it (room for the refresh message stays): the box takes no pointer, so the wheel and the arrow keys on its gauge move it.
const GAUGE='[data-testid="sidebar-cli-usage-circle"]';
function UsageInfo({source}){
  const {theme}=r(d[4]).useUnistyles(),box=React.useRef(null),{accounts}=source,several=accounts.length>1;
  React.useEffect(()=>{
    if(!several)return;
    const scroll=event=>{
      const el=box.current,by=event.type==="wheel"?event.deltaY:{ArrowDown:48,ArrowUp:-48}[event.key];
      if(!by||!el||el.scrollHeight<=el.clientHeight||!event.target?.closest?.(GAUGE))return;
      event.preventDefault();el.scrollTop+=by;
    };
    window.addEventListener("wheel",scroll,{passive:false});window.addEventListener("keydown",scroll);
    return()=>{window.removeEventListener("wheel",scroll);window.removeEventListener("keydown",scroll);};
  },[several]);
  if(!several)return jsx(AccountUsage,{source});
  return jsx(UI.View,{ref:box,testID:"sidebar-cli-usage-accounts",style:{gap:8,maxHeight:"calc(100vh - 54px - 104px*var(--paseo-ui,1))",overflowY:"auto",scrollbarWidth:"none"},children:accounts.map((account,index)=>
    jsx(UI.View,{style:index?{flexShrink:0,borderTopWidth:1,borderTopColor:theme.colors.border,paddingTop:8}:{flexShrink:0},children:jsx(AccountUsage,{source:account,named:true})},account.key))});
}
e.UsageInfo=UsageInfo;
e.CliUsage=CliUsage;
const INNER=[12.4,1.5]; // the second ring: radius, stroke; clear of the outer ring (from 14.75) and of a square logo's corners (11.7)
function CliUsage({source,onPress,onRefresh}){
  const {theme}=r(d[4]).useUnistyles(),svg=r(d[18]),tooltip=r(d[5]),five=source.periods["5h"],week=source.periods.weekly,{limit,balance}=standIn(source),{accounts}=source,hasError=accounts.some(account=>account.hasError);
  const Q=r(990007).qrStr,{i18n,t}=r(637).useTranslation();
  const facts=account=>{
    const {bars,balances,notes,next,reset}=usageFacts(account,i18n,t),say=bar=>Q(i18n,"usagePeriod",{period:bar.type,pct:bar.percentText})+(bar===next?" ("+reset+")":"");
    return[...bars.map(say),...balances.map(value=>value.shortLabel+" "+value.valueText),...notes];
  };
  const title=(accounts.length>1?[source.sourceName??source.key,Q(i18n,"usageAccounts",{n:accounts.length}),...accounts.map(account=>fullName(account)+": "+facts(account).join(", "))]
    :[source.accountName??source.key,Q(i18n,"usageRemaining"),...facts(source)]).join("; ");
  // A ring per account, the second inside the first, clear of the logo. Of three or more, the first two in Paseo's order: that never changes by itself, and the user sets it by dragging the Usage page's cards. All are in the info box.
  const rings=accounts.filter(account=>!account.silent&&!standIn(account).balance).slice(0,2).map((account,index)=>({week:account.periods.weekly,five:account.periods["5h"],limit:standIn(account).limit,...(index?{radius:INNER[0],stroke:INNER[1]}:{radius:16,stroke:2.5})}));
  const arc=(window,color,radius,stroke,opacity=1)=>{
    const length=2*Math.PI*radius,progress=Number.isFinite(window?.percent)?Math.max(0,Math.min(100,window.percent)):0;
    const circle={cx:18,cy:18,r:radius,fill:"none",strokeWidth:stroke};
    return window&&progress>0?jsx(svg.Circle,{
      ...circle,stroke:color,strokeOpacity:opacity,strokeLinecap:"round",strokeDasharray:length,strokeDashoffset:length*(1-progress/100),transform:"rotate(-90 18 18)"
    }):null;
  };
  const button=jsx(r(d[6]).PressHighlight,{testID:"sidebar-cli-usage-circle",onPress,accessible:true,
    accessibilityRole:"button",accessibilityLabel:title,style:{width:58,alignItems:"center",paddingVertical:3,backgroundColor:"transparent"},
    children:({hovered})=>jsxs(UI.View,{style:{alignItems:"center",gap:2},children:[
      jsxs(UI.View,{style:{width:36,height:36,position:"relative",borderRadius:18,backgroundColor:hovered?theme.colors.surface3:"transparent"},pointerEvents:"none","aria-hidden":true,children:[
        jsxs(svg.default,{width:36,height:36,viewBox:"0 0 36 36",children:rings.flatMap(({week,five,limit,radius,stroke},index)=>[
          jsx(svg.Circle,{dataSet:{paseoGauge:"track"},cx:18,cy:18,r:radius,fill:"none",strokeWidth:stroke,stroke:theme.colors.border},"track"+index),arc(limit,BARS.other,radius,stroke),arc(week,WEEKLY,radius,stroke),arc(five,FIVE_HOUR,radius,stroke,.7)])}),
        jsx(UI.View,{dataSet:hasError?{paseoStatus:"failed"}:undefined,style:{position:"absolute",left:9,top:9},children:jsx(r(d[19]).UsageSourceIcon,{svg:source.icon,size:18})})
      ]}),
      jsxs(Text,{testID:"sidebar-cli-usage-percentages",numberOfLines:balance?2:1,style:{fontSize:r(990007).ui(9),lineHeight:r(990007).ui(12,12),fontVariant:["tabular-nums"],maxWidth:58,textAlign:"center"},children:limit||balance?jsx(Text,{style:{color:theme.colors.foregroundMuted},children:limit?[limit.percentText,limit.compactLabel].filter(Boolean).join(" "):balance.valueText.replace("/","/\n")}):[
        jsx(Text,{testID:"sidebar-cli-usage-5h",style:{color:FIVE_HOUR},children:five?.percentText??"—"}),
        jsx(Text,{style:{color:theme.colors.foregroundMuted},children:" / "}),
        jsx(Text,{testID:"sidebar-cli-usage-weekly",style:{color:WEEKLY},children:week?.percentText??"—"})]})
    ]})});
  return jsx(UI.View,{onContextMenu:event=>{const touch=event?.nativeEvent??event;if(touch?.pointerType==="touch"||touch?.sourceCapabilities?.firesTouchEvents)return;event?.preventDefault?.();event?.stopPropagation?.();onRefresh?.();},children:jsxs(tooltip.Tooltip,{delayDuration:300,children:[jsx(tooltip.TooltipTrigger,{asChild:true,children:button}),
    jsx(tooltip.TooltipContent,{side:tipSide(),offset:8,testID:"sidebar-cli-usage-tip",children:jsxs(UI.View,{style:{gap:6},children:[jsx(UsageInfo,{source}),jsx(Text,{testID:"sidebar-cli-usage-hint",style:{fontSize:r(990007).ui(12),lineHeight:r(990007).ui(16),color:theme.colors.foregroundMuted},children:Q(i18n,"rmbRefresh")})]})})]})});
}
}
