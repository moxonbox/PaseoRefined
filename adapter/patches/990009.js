function(g,r,i,a,m,e,d){
"use strict";
// Schedules page: New schedule as an icon button beside the title; the top row's right end holds the host filter (several hosts)
// and two icon buttons that swap on a click: Active/Ended and List/Gantt. The list and the Gantt chart blur and fade their content
// where it scrolls under an edge. Gantt: row 2 is the timeline, one day, as tall as the chat's tab row (1 h steps at first, 1 min to 6 h);
// scrolling or dragging pans it (left-right too, it zoomed); its corner button picks 1 h, 10 min or 1 min steps.
// Row 3: the days (7 back to 30 ahead, opening at today) in the first column; they only scroll up and down. A box at each planned
// run, holding the list's row (past days: the last run only); runs too close to show apart join into one box with a tick per run.
// dragging a planned box moves the whole schedule (every run by the same offset; snaps to the time step; up or down: another
// day); a box that joins the day's first or last run has borders that set them (the repeat window). Saved on drop through the
// daemon, then a toast with the new timing and Undo. Esc cancels; touch keeps scrolling. The ticks inside a box: gray, none on its ends.
// the corner's menu also has Fit (the whole day across, today and the next 6 days down, one-line boxes; any zoom leaves it); a step
// picked with today's row in view zooms around the now line; Ctrl with up-down scrolling (a trackpad pinch too) zooms.
// the grid's lines stay whole under the top and left edges' blur; the corner's button in the middle of the day column; Fit holds
// only today and the next 6 days, sharing the chart's height; scrolling over the timeline's labels moves the chart left-right.
// Ctrl with scrolling zooms what is under the pointer: over the timeline the time, over the days the days (their rows' height, down to
// Fit's one-line boxes), over the chart both; the right end of the timeline and the bottom of the days blur too.
// a next run the chart doesn't show (a later day than it draws, or scrolled away) is named in its lower edge; a click there goes to it.
Object.defineProperty(e,"__esModule",{value:!0});
const React=r(d[0]),jsx=r(d[1]),View=r(d[2]).View,Text=r(d[3]).Text,icons=r(d[4]);

// the page's texts in Paseo's language (its 9, as 990007's QR_T), one place per text; its dates and times in that language too.
const SCH_T={
 en:{active:"Active",ended:"Ended",list:"List",gantt:"Gantt",swap:"{{now}}, switch to {{next}}",newSchedule:"New schedule",fit:"Fit",min:"{{n}} min",hours:"{{n}} h",step:"Time step {{step}}, change",empty:"No runs from {{from}} to {{to}}",nextRun:"Next run · {{when}}",jump:"Jump",newTiming:"New timing: {{timing}}",undo:"Undo",unread:"This cron expression can't be read",runTimes:"Its run times can't all move that far in one cron",days:"Its runs would land on different days",months:"A schedule kept to some months can't move to another day",monthEnd:"Days of the month can't move past a month's end",weekdays:"These weekdays can't move to another day",noRun:"This schedule has no planned run to move",same:"It already runs at these times",uneven:"{{cadence}} can't move: it doesn't fit evenly in a day",seconds:"{{cadence}} can't become a cron: its runs aren't on whole minutes",hourStep:"Its hours have no even step, so the window can't change",title:"Schedules",everyMinute:"Every minute",everyHour:"Every hour",hourAt:"Every hour at :{{minute}}",dayAt:"{{day}} at {{time}} {{timezone}}",daily:"Daily",workdays:"Weekdays",weekends:"Weekends",sunday:"Sundays",monday:"Mondays",tuesday:"Tuesdays",wednesday:"Wednesdays",thursday:"Thursdays",friday:"Fridays",saturday:"Saturdays",everyMinutes:"Every {{n}} minutes",everyHours:"Every {{n}} hours",everyDays:"Every {{n}} days"},
 ko:{active:"활성",ended:"종료됨",list:"목록",gantt:"간트",swap:"{{now}}, {{next}}(으)로 전환",newSchedule:"새 예약",fit:"맞춤",min:"{{n}}분",hours:"{{n}}시간",step:"시간 단위 {{step}}, 변경",empty:"{{from}}부터 {{to}}까지 실행 없음",nextRun:"다음 실행 · {{when}}",jump:"이동",newTiming:"새 시간: {{timing}}",undo:"실행 취소",unread:"이 cron 식을 읽을 수 없습니다",runTimes:"한 cron 식으로는 모든 실행 시각을 그만큼 옮길 수 없습니다",days:"실행이 서로 다른 날로 나뉩니다",months:"일부 달에만 실행되는 예약은 다른 날로 옮길 수 없습니다",monthEnd:"날짜는 월말을 넘어 옮길 수 없습니다",weekdays:"이 요일은 다른 날로 옮길 수 없습니다",noRun:"이 예약에는 옮길 다음 실행이 없습니다",same:"이미 이 시간에 실행됩니다",uneven:"{{cadence}}은(는) 옮길 수 없습니다: 하루에 고르게 나뉘지 않습니다",seconds:"{{cadence}}은(는) cron이 될 수 없습니다: 실행이 정확한 분 단위가 아닙니다",hourStep:"시간 간격이 일정하지 않아 범위를 바꿀 수 없습니다",title:"예약 작업",everyMinute:"매분",everyHour:"매시간",hourAt:"매시간 {{minute}}분",dayAt:"{{day}} {{time}} ({{timezone}})",daily:"매일",workdays:"평일",weekends:"주말",sunday:"매주 일요일",monday:"매주 월요일",tuesday:"매주 화요일",wednesday:"매주 수요일",thursday:"매주 목요일",friday:"매주 금요일",saturday:"매주 토요일",everyMinutes:"{{n}}분마다",everyHours:"{{n}}시간마다",everyDays:"{{n}}일마다"},
 ja:{active:"有効",ended:"終了",list:"リスト",gantt:"ガント",swap:"{{now}}、{{next}} に切替",newSchedule:"新規スケジュール",fit:"全体表示",min:"{{n}} 分",hours:"{{n}} 時間",step:"時間の刻み {{step}}、変更",empty:"{{from}}〜{{to}} の実行なし",nextRun:"次回の実行 · {{when}}",jump:"移動",newTiming:"新しいタイミング: {{timing}}",undo:"元に戻す",unread:"この cron 式を読み取れません",runTimes:"1 つの cron ではすべての実行時刻をそこまで移動できません",days:"実行が別々の日に分かれてしまいます",months:"一部の月だけのスケジュールは別の日に移動できません",monthEnd:"日付は月末を越えて移動できません",weekdays:"この曜日は別の日に移動できません",noRun:"このスケジュールには移動する予定の実行がありません",same:"すでにこの時刻に実行されます",uneven:"{{cadence}} は移動できません: 1 日に均等に収まりません",seconds:"{{cadence}} は cron にできません: 実行が分単位ちょうどではありません",hourStep:"時間の間隔が一定でないため、範囲を変更できません",title:"スケジュール",everyMinute:"毎分",everyHour:"毎時",hourAt:"毎時{{minute}}分",dayAt:"{{day}} {{time}}（{{timezone}}）",daily:"毎日",workdays:"平日",weekends:"週末",sunday:"毎週日曜",monday:"毎週月曜",tuesday:"毎週火曜",wednesday:"毎週水曜",thursday:"毎週木曜",friday:"毎週金曜",saturday:"毎週土曜",everyMinutes:"{{n}}分ごと",everyHours:"{{n}}時間ごと",everyDays:"{{n}}日ごと"},
 "zh-CN":{active:"生效中",ended:"已结束",list:"列表",gantt:"甘特图",swap:"{{now}}，切换到{{next}}",newSchedule:"新建计划任务",fit:"全览",min:"{{n}} 分钟",hours:"{{n}} 小时",step:"时间刻度 {{step}}，更改",empty:"{{from}} 至 {{to}} 无运行",nextRun:"下次运行 · {{when}}",jump:"跳转",newTiming:"新时间：{{timing}}",undo:"撤销",unread:"无法读取此 cron 表达式",runTimes:"一个 cron 无法把所有运行时间移动这么远",days:"运行会落在不同的日期",months:"仅限部分月份的计划任务无法移到另一天",monthEnd:"日期无法移过月末",weekdays:"这些星期的运行无法移到另一天",noRun:"此计划任务没有可移动的计划运行",same:"已经在这些时间运行",uneven:"{{cadence}} 无法移动：无法均匀排入一天",seconds:"{{cadence}} 无法转为 cron：运行不在整分钟上",hourStep:"其小时间隔不均匀，无法更改时间范围",title:"计划任务",everyMinute:"每分钟",everyHour:"每小时",hourAt:"每小时第 {{minute}} 分钟",dayAt:"{{day}} {{time}}（{{timezone}}）",daily:"每天",workdays:"周一至周五",weekends:"周末",sunday:"每周日",monday:"每周一",tuesday:"每周二",wednesday:"每周三",thursday:"每周四",friday:"每周五",saturday:"每周六",everyMinutes:"每 {{n}} 分钟",everyHours:"每 {{n}} 小时",everyDays:"每 {{n}} 天"},
 es:{active:"Activas",ended:"Finalizadas",list:"Lista",gantt:"Gantt",swap:"{{now}}, cambiar a {{next}}",newSchedule:"Nueva programación",fit:"Ajustar",min:"{{n}} min",hours:"{{n}} h",step:"Paso de tiempo {{step}}, cambiar",empty:"Sin ejecuciones del {{from}} al {{to}}",nextRun:"Próxima ejecución · {{when}}",jump:"Ir",newTiming:"Nuevo horario: {{timing}}",undo:"Deshacer",unread:"No se puede leer esta expresión cron",runTimes:"Sus horas de ejecución no pueden moverse tanto en un solo cron",days:"Sus ejecuciones caerían en días distintos",months:"Una programación limitada a algunos meses no puede pasar a otro día",monthEnd:"Los días del mes no pueden pasar del fin de mes",weekdays:"Estos días de la semana no pueden pasar a otro día",noRun:"Esta programación no tiene ninguna ejecución planificada que mover",same:"Ya se ejecuta a estas horas",uneven:"{{cadence}} no se puede mover: no cabe de forma uniforme en un día",seconds:"{{cadence}} no puede ser un cron: sus ejecuciones no caen en minutos exactos",hourStep:"Sus horas no tienen un paso uniforme, así que la ventana no puede cambiar",title:"Programaciones",everyMinute:"Cada minuto",everyHour:"Cada hora",hourAt:"Cada hora a los {{minute}} minutos",dayAt:"{{day}} a las {{time}} ({{timezone}})",daily:"Cada día",workdays:"De lunes a viernes",weekends:"Los fines de semana",sunday:"Los domingos",monday:"Los lunes",tuesday:"Los martes",wednesday:"Los miércoles",thursday:"Los jueves",friday:"Los viernes",saturday:"Los sábados",everyMinutes:"Cada {{n}} minutos",everyHours:"Cada {{n}} horas",everyDays:"Cada {{n}} días"},
 fr:{active:"Actives",ended:"Terminées",list:"Liste",gantt:"Gantt",swap:"{{now}}, passer à {{next}}",newSchedule:"Nouvelle planification",fit:"Ajuster",min:"{{n}} min",hours:"{{n}} h",step:"Pas de temps {{step}}, changer",empty:"Aucune exécution du {{from}} au {{to}}",nextRun:"Prochaine exécution · {{when}}",jump:"Y aller",newTiming:"Nouvel horaire : {{timing}}",undo:"Annuler",unread:"Impossible de lire cette expression cron",runTimes:"Ses heures d’exécution ne peuvent pas toutes se décaler autant dans un seul cron",days:"Ses exécutions tomberaient sur des jours différents",months:"Une planification limitée à certains mois ne peut pas passer à un autre jour",monthEnd:"Les jours du mois ne peuvent pas dépasser la fin du mois",weekdays:"Ces jours de la semaine ne peuvent pas passer à un autre jour",noRun:"Cette planification n’a aucune exécution prévue à déplacer",same:"S’exécute déjà à ces heures",uneven:"Impossible de déplacer {{cadence}} : ne tient pas de façon régulière dans une journée",seconds:"{{cadence}} ne peut pas devenir un cron : ses exécutions ne tombent pas sur des minutes entières",hourStep:"Ses heures n’ont pas de pas régulier, la plage ne peut donc pas changer",title:"Planifications",everyMinute:"Toutes les minutes",everyHour:"Toutes les heures",hourAt:"Toutes les heures à la minute {{minute}}",dayAt:"{{day}} à {{time}} ({{timezone}})",daily:"Tous les jours",workdays:"Du lundi au vendredi",weekends:"Le week-end",sunday:"Le dimanche",monday:"Le lundi",tuesday:"Le mardi",wednesday:"Le mercredi",thursday:"Le jeudi",friday:"Le vendredi",saturday:"Le samedi",everyMinutes:"Toutes les {{n}} minutes",everyHours:"Toutes les {{n}} heures",everyDays:"Tous les {{n}} jours"},
 "pt-BR":{active:"Ativos",ended:"Encerrados",list:"Lista",gantt:"Gantt",swap:"{{now}}, mudar para {{next}}",newSchedule:"Novo agendamento",fit:"Ajustar",min:"{{n}} min",hours:"{{n}} h",step:"Passo de tempo {{step}}, alterar",empty:"Nenhuma execução de {{from}} a {{to}}",nextRun:"Próxima execução · {{when}}",jump:"Ir",newTiming:"Novo horário: {{timing}}",undo:"Desfazer",unread:"Não é possível ler esta expressão cron",runTimes:"Os horários de execução não podem todos se mover tanto em um só cron",days:"As execuções cairiam em dias diferentes",months:"Um agendamento restrito a alguns meses não pode ir para outro dia",monthEnd:"Os dias do mês não podem passar do fim do mês",weekdays:"Estes dias da semana não podem ir para outro dia",noRun:"Este agendamento não tem execução planejada para mover",same:"Já é executado nesses horários",uneven:"Não é possível mover {{cadence}}: não cabe de forma uniforme em um dia",seconds:"{{cadence}} não pode virar um cron: as execuções não caem em minutos exatos",hourStep:"As horas não têm um passo uniforme, então a janela não pode mudar",title:"Agendamentos",everyMinute:"A cada minuto",everyHour:"A cada hora",hourAt:"A cada hora aos {{minute}} minutos",dayAt:"{{day}} às {{time}} ({{timezone}})",daily:"Diariamente",workdays:"De segunda a sexta",weekends:"Nos fins de semana",sunday:"Aos domingos",monday:"Às segundas",tuesday:"Às terças",wednesday:"Às quartas",thursday:"Às quintas",friday:"Às sextas",saturday:"Aos sábados",everyMinutes:"A cada {{n}} minutos",everyHours:"A cada {{n}} horas",everyDays:"A cada {{n}} dias"},
 ru:{active:"Активные",ended:"Завершённые",list:"Список",gantt:"Гант",swap:"{{now}}, переключить на «{{next}}»",newSchedule:"Новое расписание",fit:"Вместить",min:"{{n}} мин",hours:"{{n}} ч",step:"Шаг времени {{step}}, изменить",empty:"Нет запусков с {{from}} по {{to}}",nextRun:"Следующий запуск · {{when}}",jump:"Перейти",newTiming:"Новое время: {{timing}}",undo:"Отменить",unread:"Не удалось прочитать это выражение cron",runTimes:"Одно выражение cron не может сдвинуть все времена запусков так далеко",days:"Запуски пришлись бы на разные дни",months:"Расписание только на некоторые месяцы нельзя перенести на другой день",monthEnd:"Дни месяца нельзя сдвинуть за конец месяца",weekdays:"Эти дни недели нельзя перенести на другой день",noRun:"У этого расписания нет запланированного запуска для переноса",same:"Уже запускается в это время",uneven:"{{cadence}} нельзя перенести: не делит сутки поровну",seconds:"{{cadence}} нельзя превратить в cron: запуски не попадают на целые минуты",hourStep:"У часов нет равного шага, поэтому окно нельзя изменить",title:"Расписания",everyMinute:"Каждую минуту",everyHour:"Каждый час",hourAt:"Каждый час в {{minute}} мин.",dayAt:"{{day}} в {{time}} ({{timezone}})",daily:"Ежедневно",workdays:"По будням",weekends:"По выходным",sunday:"По воскресеньям",monday:"По понедельникам",tuesday:"По вторникам",wednesday:"По средам",thursday:"По четвергам",friday:"По пятницам",saturday:"По субботам",everyMinutes:"Каждые {{n}} мин.",everyHours:"Каждые {{n}} ч",everyDays:"Каждые {{n}} дн."},
 ar:{active:"النشطة",ended:"المنتهية",list:"قائمة",gantt:"مخطط جانت",swap:"{{now}}، التبديل إلى {{next}}",newSchedule:"جدول جديد",fit:"ملاءمة",min:"{{n}} د",hours:"{{n}} س",step:"خطوة الوقت {{step}}، تغيير",empty:"لا تشغيلات من {{from}} إلى {{to}}",nextRun:"التشغيل التالي · {{when}}",jump:"انتقال",newTiming:"التوقيت الجديد: {{timing}}",undo:"تراجع",unread:"تعذّرت قراءة تعبير cron هذا",runTimes:"لا يمكن نقل كل أوقات تشغيله إلى هذا الحد في cron واحد",days:"ستقع تشغيلاته في أيام مختلفة",months:"لا يمكن نقل جدول زمني مقصور على بعض الأشهر إلى يوم آخر",monthEnd:"لا يمكن نقل أيام الشهر إلى ما بعد نهاية الشهر",weekdays:"لا يمكن نقل أيام الأسبوع هذه إلى يوم آخر",noRun:"لا يوجد لهذا الجدول الزمني تشغيل مخطط لنقله",same:"يعمل بالفعل في هذه الأوقات",uneven:"لا يمكن نقل {{cadence}}: لا يتوزع بالتساوي على اليوم",seconds:"لا يمكن تحويل {{cadence}} إلى cron: تشغيلاته ليست على دقائق كاملة",hourStep:"ساعاته بلا خطوة متساوية، لذا لا يمكن تغيير النافذة",title:"الجداول",everyMinute:"كل دقيقة",everyHour:"كل ساعة",hourAt:"كل ساعة عند الدقيقة {{minute}}",dayAt:"{{day}} الساعة {{time}} ({{timezone}})",daily:"يوميًا",workdays:"من الاثنين إلى الجمعة",weekends:"السبت والأحد",sunday:"كل أحد",monday:"كل اثنين",tuesday:"كل ثلاثاء",wednesday:"كل أربعاء",thursday:"كل خميس",friday:"كل جمعة",saturday:"كل سبت",everyMinutes:"كل {{n}} د",everyHours:"كل {{n}} س",everyDays:"كل {{n}} يوم"},
};
/** Paseo's i18next: the one the page last drew with (useLang), else react-i18next's own; none (a test): English. */
let i18nNow=null;
const i18nOf=()=>{if(i18nNow)return i18nNow;try{return r(637).getI18n?.()??null;}catch{return null;}};
const langOf=i18n=>i18n?.resolvedLanguage??i18n?.language??"en";
/** A text of SCH_T in Paseo's language ({{x}}: from `v`), as 990007's qrStr. */
const bagOf=lang=>SCH_T[lang]??SCH_T[lang.split("-")[0]]??SCH_T.en;
function say(k,v,i18n=i18nOf()){const bag=bagOf(langOf(i18n)),raw=bag[k]??SCH_T.en[k]??k;return v?raw.replace(/\{\{(\w+)\}\}/g,(_,x)=>String(v[x]??"")):raw;}
/** Draws a component again when Paseo's language changes (say() and the dates follow it). */
function useLang(){const {i18n}=r(637).useTranslation();if(i18n)i18nNow=i18n;return langOf(i18n);}
/** the page's title (0.22.0's page has Paseo's own, translated). */
function useSchedulesTitle(){useLang();return say("title");}
// a cadence in Paseo's language, from its fields read as Paseo's formatCadence reads them (4043: 0.21 has English only, 0.22 leaves
// intervals English). English, and what it doesn't name (a cron it shows as typed), stay its own text: never a wrong translation.
const WEEK=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"],two=n=>(n<10?"0":"")+n;
function cadenceText(c,i18n=i18nOf()){
  const stock=r(d[13]).formatCadence(c);
  if(bagOf(langOf(i18n))===SCH_T.en)return stock;
  const t=(k,v)=>say(k,v,i18n);
  if(c.type==="every"){
    const ms=c.everyMs,[n,unit]=!Number.isFinite(ms)||ms<=0?[1,"Hour"]:ms%DAY===0?[ms/DAY,"Day"]:ms%HOUR===0?[ms/HOUR,"Hour"]:[Math.max(1,Math.round(ms/60000)),"Minute"];
    return n===1?t(unit==="Day"?"daily":"every"+unit):t("every"+unit+"s",{n});
  }
  if(c.type!=="cron"||r(d[13]).describeCron(c)==null)return stock;
  // Named: * * * * *, M * * * *, or M H * * D with D one of *, 1-5, 0,6 (6,0) or a single weekday.
  const [m,h,,,dow]=c.expression.trim().split(/\s+/),minute=Number.parseInt(m,10);
  if(m==="*")return t("everyMinute");
  if(h==="*")return minute===0?t("everyHour"):t("hourAt",{minute:two(minute)});
  const day=dow==="*"?"daily":dow==="1-5"?"workdays":dow==="0,6"||dow==="6,0"?"weekends":WEEK[+dow];
  return day?t("dayAt",{day:t(day),time:two(Number.parseInt(h,10))+":"+two(minute),timezone:c.timezone??"UTC"}):stock;
}
/** (4376): the schedule as its stock row gets it, the cadence already in Paseo's language. Only the row's line reads the cadence, through
 * formatCadence, which gives a cron it can't name back as typed: hence a cron of our text. Edit, pause and the rest keep the real one.
 * A new one per language: the row keeps its line while the schedule stays the same (Paseo 0.22's translated crons stay as first drawn).
 * English and a cron shown as typed: the schedule itself. */
function useShownSchedule(s){
  const lang=useLang(),text=cadenceText(s.cadence),own=bagOf(lang)===SCH_T.en||text===s.cadence.expression;
  return React.useMemo(()=>own?s:{...s,cadence:{type:"cron",expression:text}},[s,own,text]);
}

const VIEW_KEY="paseo-refined:schedules-view",viewSubs=new Set();
let view;
function getView(){if(view===undefined){try{view=localStorage.getItem(VIEW_KEY)==="list"?"list":"gantt";}catch{view="gantt";}}return view;} // the chart until the user picks the list
function setView(next){view=next;try{localStorage.setItem(VIEW_KEY,next);}catch{}viewSubs.forEach(f=>f());}
function useView(){return React.useSyncExternalStore(f=>(viewSubs.add(f),()=>viewSubs.delete(f)),getView,getView);}
const STATUS=[{value:"runnable",label:"active",icon:icons.CalendarClock},{value:"ended",label:"ended",icon:icons.CalendarCheck}];
const VIEWS=[{value:"list",label:"list",icon:icons.List},{value:"gantt",label:"gantt",icon:icons.ChartGantt}];

/** A round icon button showing the current one of two options; a click swaps to the other. */
function Swap({value,options,onChange,testID}){
  useLang();
  const now=value===options[1].value?options[1]:options[0],next=now===options[0]?options[1]:options[0];
  return jsx.jsx(r(d[7]).IconAction,{icon:now.icon,label:say("swap",{now:say(now.label),next:say(next.label)}),onPress:()=>onChange(next.value),testID,size:28,side:"bottom"});
}
/** New schedule. `fallback`: the copy in the right end, shown only while menu-header (which puts the first beside the title) is stock. */
function NewScheduleButton({onPress,fallback}){
  useLang();
  const button=jsx.jsx(r(d[7]).IconAction,{icon:icons.Plus,label:say("newSchedule"),onPress,testID:fallback?"schedules-new-fallback":"schedules-new",size:28,side:"bottom"});
  return fallback?jsx.jsx(View,{dataSet:{paseoSchedulesNewFallback:""},children:button}):button;
}
/** Paseo loads the schedules only on opening the page or a change made there. Also when a run's agent starts or ends
 *  (again 3 and 12 s later: a busy daemon saves the run late), and every minute while the window is visible.
 *  ["schedules"]: the start of Paseo's key: one list for all hosts up to 0.22, one per host from 0.23.0.
 *  from 4376's shared selector (the running runs, "server:schedule" to their start; a new Map only when they change). */
function Refresh(){
  const busy=r(d[9]).useSessionStore(r(d[5]).paseoRunning),client=r(d[14]).useQueryClient(),was=React.useRef(busy);
  const load=React.useCallback(()=>client.invalidateQueries({queryKey:["schedules"]}),[client]);
  React.useEffect(()=>{
    if(was.current===busy)return;
    was.current=busy;
    load();
    const ids=[3000,12000].map(ms=>setTimeout(load,ms));
    return()=>ids.forEach(clearTimeout);
  },[busy,load]);
  React.useEffect(()=>{const id=setInterval(()=>globalThis.document?.visibilityState!=="hidden"&&load(),60000);return()=>clearInterval(id);},[load]);
  return null;
}
/** The top row's right end: the page's own controls, then Active/Ended and List/Gantt. */
function SchedulesTools({status,onStatus,children}){
  return jsx.jsxs(View,{dataSet:{paseoSchedulesTools:""},style:{flexDirection:"row",alignItems:"center",gap:4},children:[jsx.jsx(Refresh,{},"refresh"),children,
    jsx.jsx(Swap,{value:status,options:STATUS,onChange:onStatus,testID:"schedules-status-toggle"},"status"),
    jsx.jsx(Swap,{value:useView(),options:VIEWS,onChange:setView,testID:"schedules-view-toggle"},"view")]});
}
/** The list (Paseo's scroll view) or, with schedules to show, the Gantt chart; each in a frame that draws the edges. */
function SchedulesBody({list,warnings,rows,onEditSchedule}){
  useLang();
  const s=r(d[7]).useUiScale();
  sizeFor(s);
  const frame=(edges,child)=>jsx.jsx(View,{dataSet:edges,style:{flex:1,minHeight:0},children:child});
  if(useView()!=="gantt"||!rows.length)return frame({paseoScheduleEdges:""},list);
  return jsx.jsxs(View,{style:{flex:1,minHeight:0},children:[warnings,frame({paseoGanttEdges:"y"},frame({paseoGanttEdges:"x"},jsx.jsx(Gantt,{rows,onEditSchedule},s)))]});
}

// HEAD: the timeline row's height; with its 1px line, the chat's tab row (40px). MAX_PXH: 1 min steps TICK apart.
// INSET: where the day column's dates start, clear of the refined sidebar grip (its strip 9-19px inside the chat edge).
// DAY_CAP: at most that many runs a day of an interval (a cron has at most 1440): a shorter interval keeps every k-th run (closer than
// a box's width at any zoom, they join into one box anyway).
const ui=px=>r(d[7]).ui(px); // our fixed text sizes follow Paseo's interface font
const HOUR=3600000,DAY=86400000,BACK=7,AHEAD=30,BOX_W=320,GAP=8,TICK=56,HEAD=39,MAX_PXH=TICK*60,DAY_CAP=1500,INSET=28;
// Fit: the whole day across (and a box's width more, so a box just before midnight shows whole), today and the next 6 days down; boxes
// one line, FIT_W wide, lanes FIT_LANE to 8px tall, FIT_GAP apart.
const FIT_DAYS=7,FIT_LANE=32,FIT_GAP=4,EDGE=40;
const fitPxh=width=>Math.max(1,(width-DAY_W-FIT_W)/24);
/** Fit: a day's row `rowH` tall (its 1px line last) holding `lanes` lanes: each lane's height (FIT_LANE, less when they don't fit)
 *  and the first box's top, the boxes in the row's middle. */
const fitLanes=(lanes,rowH)=>{const lane=Math.max(8,Math.min(FIT_LANE,Math.floor((rowH-1-FIT_GAP)/lanes)));return{lane,top:Math.floor((rowH-1+FIT_GAP-lanes*lane)/2)};};
/** Fit: the days' rows, sharing `h` px: {h, lane, top} for each day's number of lanes. A day whose lanes don't fit its share takes what they
 *  need, the others share the rest (its boxes ran onto the days beside it); all together taller than `h`: the chart scrolls. */
function fitRows(lanes,h){
  const rows=[],need=n=>n*8+FIT_GAP+1;
  lanes.map((n,k)=>[n,k]).sort((x,y)=>y[0]-x[0]).forEach(([n,k],done)=>{const tall=Math.max(need(n),Math.floor(h/(lanes.length-done)));h-=tall;rows[k]={h:tall,...fitLanes(n,tall)};});
  return rows;
}
// the day zoom: lanes from LANE (full boxes) down to FIT_LANE; lanes under COMPACT tall hold Fit's one-line box (FIT_W wide):
// the full box's lines need 54px, and its border and 4px above and below (the box: a lane less GAP).
// Fit's lanes under BAR tall hold a plain bar (the box's face and border, no text; its name as tooltip and label): text there was cut through.
// The sizes that hold our text, grown for a larger interface font (its factor `s`, 990007 useUiScale; SchedulesBody draws the chart anew when it
// changes): the day column, the full boxes' lane, the shortest lane for them, Fit's box and bar, and the strip for NextRun. DATE_LINE: a date's line.
let DAY_W,LANE,COMPACT,FIT_W,BAR,STRIP,DATE_LINE;
function sizeFor(s){const big=Math.max(1,s);DAY_W=INSET+72*big;COMPACT=18+Math.ceil(54*big);LANE=COMPACT+24;FIT_W=66+Math.ceil(94*big);BAR=Math.ceil(18*big);STRIP=32+Math.ceil(16*big);DATE_LINE=16*s;}
sizeFor(1);
// the rows drawn stay as they were while the days zoom, until FREEZE_MS after its last step.
const FREEZE_MS=250;
/** The lane height after a Ctrl+wheel step `deltaY` over the days (up: taller), within FIT_LANE..LANE, like the time zoom's step. */
const dayZoom=(lane,deltaY)=>Math.min(LANE,Math.max(FIT_LANE,lane*Math.exp(-Math.max(-100,Math.min(100,deltaY))*0.004)));
/** Whether lanes `lane` tall (drawn rounded) hold the one-line box: too short for the full one. */
const compactAt=lane=>Math.round(lane)<COMPACT;
/** Rows of other heights (`was`: their tops before): the scroll position that keeps the first row starting in view where it is. */
const keepTop=(was,tops,top)=>{const k=was.findIndex(y=>y>=top+HEAD+1);return k<0?top:top+tops[k]-was[k];};
/** Where content y falls among the day rows (`tops`: each row's top, then the last one's bottom): {k: the row, f: how far down it, 0..1}. */
const rowAt=(tops,y)=>{let k=0;while(k<tops.length-2&&y>=tops[k+1])k++;const h=tops[k+1]-tops[k];return{k,f:h>0?Math.max(0,Math.min(1,(y-tops[k])/h)):0};};
const STEPS=[1,2,5,10,15,30,60,120,180,360],UNITS=[60,10,1];
/** The time step (minutes) between labels at `pxh` px an hour: the shortest that keeps them TICK apart. */
const stepOf=pxh=>STEPS.find(s=>s/60*pxh>=TICK)??STEPS[STEPS.length-1];
/** The zoom (px an hour) that puts labels `unit` minutes and exactly TICK apart. */
const pxhFor=unit=>TICK*60/unit;
const stepLabel=step=>step<60?say("min",{n:step}):say("hours",{n:step/60});
/** how many time steps apart the timeline's labels go: the fewest that keep the widest label `gap` px clear of the next one,
 *  on round times (minutes that divide the hour, or whole hours that divide the day). */
const labelEvery=(step,stepPx,widest,gap=8)=>{let last=1;for(let n=1;n*step<=1440;n++){const m=n*step;if(m<60?60%m:m%60||1440%m)continue;last=n;if(n*stepPx>=widest+gap)break;}return last;};
const dayStart=t=>new Date(t).setHours(0,0,0,0);
const addDays=(t,n)=>{const x=new Date(t);x.setDate(x.getDate()+n);return x.setHours(0,0,0,0);};
const hoursOf=t=>{const x=new Date(t);return x.getHours()+x.getMinutes()/60+x.getSeconds()/3600;};

const zones=new Map();
/** Minutes east of UTC in time zone `tz` at instant `t`. */
function zoneOffset(tz,t){
  let f=zones.get(tz);
  if(!f)zones.set(tz,f=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}));
  const p={};
  for(const x of f.formatToParts(t))p[x.type]=+x.value;
  return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour%24,p.minute)-Math.floor(t/60000)*60000)/60000);
}
/** Instants in [from, to) that a 5-field cron expression matches on the wall clock of `tz` (day of month or week: either, when both are set).
 *  Around a clock change, like the daemon: a wall time the change skips has no run, one it repeats has two. */
function cronRuns(expression,tz,from,to,out){
  const c=r(d[6]).parseCronExpression(expression),hours=[],minutes=[];
  for(let h=0;h<24;h++)if(c.hour.matches(h))hours.push(h);
  for(let x=0;x<60;x++)if(c.minute.matches(x))minutes.push(x);
  for(let day=Math.floor(from/DAY)*DAY-DAY;day<to+DAY;day+=DAY){
    const x=new Date(day),y=x.getUTCFullYear(),mo=x.getUTCMonth(),da=x.getUTCDate(),dom=c.dayOfMonth.matches(da),dow=c.dayOfWeek.matches(x.getUTCDay());
    if(!c.month.matches(mo+1)||!(c.dayOfMonth.isWildcard||c.dayOfWeek.isWildcard?dom&&dow:dom||dow))continue;
    // The offsets a day before and two after: equal, no change near; else each wall time is tried with both and kept where it holds.
    const before=zoneOffset(tz,day-DAY),after=zoneOffset(tz,day+2*DAY),offsets=before===after?[before]:[before,after];
    for(const h of hours)for(const mi of minutes)for(const o of offsets){
      const t=day+h*HOUR+mi*60000-o*60000;
      if(t>=from&&t<to&&(offsets.length<2||zoneOffset(tz,t)===o))out.push(t);
    }
  }
}
/** The first `n` runs of a cron cadence in [from, to), in order: 40 days at a time, up to the block that has them. */
function firstRuns(c,from,to,n){
  const out=[];
  for(let t=from;t<to&&out.length<n;t+=40*DAY){const part=[];cronRuns(c.expression,c.timezone||"UTC",t,Math.min(to,t+40*DAY),part);out.push(...part.sort((x,y)=>x-y));}
  return out.slice(0,n);
}
/** A run at `t`; with its day (`d`, local midnight) and hour of the day (`h`), so a zoom only multiplies (layout). */
const runAt=(t,past)=>({t,past,d:dayStart(t),h:hoursOf(t)});
/** A row's runs in [from, to): its last run, and while active or paused each planned one from its next run on (until it expires). */
function runsOf(row,from,to,now=Date.now()){
  const s=row.schedule,out=[],last=s.lastRunAt?Date.parse(s.lastRunAt):NaN,c=s.cadence;
  let next=s.nextRunAt?Date.parse(s.nextRunAt):NaN;
  if(last>=from&&last<to)out.push(runAt(last,true));
  // Paused: the runs it would make, drawn in the paused (gray) look; without a next run they start now (an interval keeps its last run's beat).
  if(row.state==="paused"&&!(next>=0))next=c?.type==="every"&&c.everyMs>0&&last>=0?last+Math.max(1,Math.ceil((now-last)/c.everyMs))*c.everyMs:now;
  if(!(row.state==="active"||row.state==="paused")||!(next>=0))return out;
  let end=Math.min(to,s.expiresAt?Date.parse(s.expiresAt)||to:to);
  const planned=[];
  // A run limit: at most that many still to come (the list has no count of runs done, so with a last run this is an upper bound).
  try{
    if(c?.type==="every"&&c.everyMs>0){
      // at most DAY_CAP a day (was 50,000 in all: a dense cadence lost its last days); the limit as a time, kept runs being k apart.
      const k=Math.ceil(DAY/c.everyMs/DAY_CAP),first=next<from?next+Math.ceil((from-next)/c.everyMs)*c.everyMs:next;
      if(s.maxRuns>0)end=Math.min(end,next+s.maxRuns*c.everyMs);
      for(let t=first;t<end;t+=k*c.everyMs)planned.push(t);
    }
    // the limit counts from the next run on, not from the range's first day (after a jump it drew runs that never come).
    else if(c?.type==="cron"&&s.maxRuns>0)planned.push(...firstRuns(c,next,end,s.maxRuns).filter(t=>t>=from));
    else if(c?.type==="cron"){cronRuns(c.expression,c.timezone||"UTC",Math.max(next,from),end,planned);planned.sort((x,y)=>x-y);}
  }catch{if(row.state==="active"&&next>=from&&next<end)planned.push(next);} // a cron we can't read (Paseo runs it): its next run at least
  for(const t of planned)if(t!==last)out.push(runAt(t,false));
  return out;
}
/** Per day: boxes ({row, t0, t1, at: its first planned run, run: holds the run in progress, left, last, ticks, past, lane, width})
 *  in lanes that do not overlap. `runsFor`: runsOf, or a cache of it (the runs don't change with the zoom); `boxW`: a box's width (Fit: narrower).
 *  Runs from runsOf carry their day and hour, so a zoom only multiplies. */
function layout(rows,days,pxh,running,runsFor=runsOf,boxW=BOX_W){
  const from=days[0],to=addDays(days[days.length-1],1),index=new Map(days.map((t,k)=>[t,k])),perDay=days.map(()=>[]);
  rows.forEach((row,order)=>{
    let box=null;
    const runs=[...runsFor(row,from,to)],start=running?.get(row.schedule.serverId+":"+row.schedule.id);
    // A run in progress (Paseo has no last or next run for it yet): a box at its start.
    if(start>=from&&start<to&&!runs.some(x=>Math.abs(x.t-start)<60000))runs.push(runAt(start,true));
    for(const run of runs.sort((x,y)=>x.t-y.t)){
      const day=index.get(run.d??dayStart(run.t)),x=(run.h??hoursOf(run.t))*pxh,now=Math.abs(run.t-start)<60000;
      if(day===undefined)continue;
      if(box&&box.day===day&&x-box.last<boxW+GAP){box.last=Math.max(box.last,x);box.t1=run.t;box.ticks.push(x);box.past=box.past&&run.past;box.at??=run.past?undefined:run.t;box.run||=now;continue;}
      perDay[day].push(box={row,order,day,t0:run.t,t1:run.t,at:run.past?undefined:run.t,run:now,left:x,last:x,ticks:[x],past:run.past});
    }
  });
  return perDay.map(boxes=>{
    const ends=[];
    boxes.sort((x,y)=>x.left-y.left||x.order-y.order);
    for(const box of boxes){
      let lane=ends.findIndex(end=>end+GAP<=box.left);
      if(lane<0)lane=ends.length;
      box.lane=lane;
      box.width=box.last-box.left+boxW;
      ends[lane]=box.left+box.width;
    }
    return{boxes,lanes:Math.max(1,ends.length)};
  });
}

const keyOf=s=>s.serverId+":"+s.id,boxKey=box=>keyOf(box.row.schedule)+":"+box.t0;
/** the active schedules' next runs still to come, soonest first: {key: keyOf, t, box: its box in `plan`, out: its day isn't among `days`}.
 *  None for a schedule without one (Paseo 0.22.2: after its last run). */
function nextRuns(rows,now,plan,days){
  const boxes=plan.flatMap(day=>day.boxes),end=addDays(days[days.length-1],1);
  return rows.filter(row=>row.state==="active").map(({schedule:s})=>({key:keyOf(s),t:Date.parse(s.nextRunAt),until:Date.parse(s.expiresAt)})).filter(x=>x.t>=now&&!(x.t>=x.until)).sort((x,y)=>x.t-y.t)
    .map(({key,t})=>({key,t,out:t<days[0]||t>=end,box:boxes.find(b=>keyOf(b.row.schedule)===key&&Math.abs(b.at-t)<60000)})).filter(x=>x.out||x.box);
}
/** a range a jump took has lost its reason: nothing is to come, and no planned box is there (one paused after the jump still is). */
const adrift=(runs,plan)=>!runs.length&&!plan.some(day=>day.boxes.some(box=>!box.past));
/** the one of nextRuns the chart doesn't show: the soonest, else (that one's card `shows`) the soonest on a day not drawn; undefined: none. */
const hiddenRun=(runs,shows)=>runs[0]&&!runs[0].out&&!shows(runs[0].box)?runs[0]:runs.find(x=>x.out);
/** the scroll position nearest `at` that shows a0..a1 (px in the content; a longer stretch: its start) whole in a view `size` long under its
 *  first `head` px and clear of the edges' fade: `edge` px at each side with more to scroll to (0 to `max`). `at` itself when it shows. */
function showAt(a0,a1,at,size,head,max,edge){
  const end=Math.min(a1,a0+size-head-2*edge),low=a0<at+head+(at>0?edge:0)-1;
  if(!low&&end<=at+size-(at<max-1?edge:0)+1)return at;
  return Math.max(0,Math.min(max,low?a0-head-edge:end-size+edge));
}

// ---- moving a schedule, and its repeat window (pure)
const values=(field,min,max)=>{const out=[];for(let x=min;x<=max;x++)if(field.matches(x))out.push(x);return out;};
const sorted=list=>[...new Set(list)].sort((x,y)=>x-y);
/** A cron field for these sorted values: the old text when they are the old values, else *, a-b, a-b/s (5 or more), or a list. */
function cronField(list,min,max,old,was){
  if(was&&String(list)===String(was))return old;
  if(list.length===max-min+1)return"*";
  const s=list[1]-list[0],even=list.length>2&&list.every((x,k)=>x===list[0]+k*s),ends=list[0]+"-"+list[list.length-1];
  return even&&s===1?ends:even&&list.length>4?ends+"/"+s:list.join(",");
}
/** Minute of the day on the wall clock of `tz` at instant `t`. */
const wallMinute=(tz,t)=>((Math.floor(t/60000)+zoneOffset(tz,t))%1440+1440)%1440;
const localZone=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";}catch{return"UTC";}};
const parseCron=expression=>{try{return r(d[6]).parseCronExpression(expression);}catch{return null;}};
/** A 5-field cron expression with every run moved by `minutes` on its own wall clock: {expression} or {error}. Past midnight the
 *  weekdays and days of the month move too; refused where one expression can't say it (runs landing on different days, a day of
 *  the month past the 28th, months kept to some, a minute pattern that splits). */
function shiftCron(expression,minutes){
  const f=expression.trim().split(/\s+/),c=parseCron(expression);
  if(!c)return{error:say("unread")};
  const M=values(c.minute,0,59),H=values(c.hour,0,23),times=new Set(),carry=new Set();
  for(const h of H)for(const m of M){const t=h*60+m+minutes;times.add((t%1440+1440)%1440);carry.add(Math.floor(t/1440));}
  const M2=sorted([...times].map(t=>t%60)),H2=sorted([...times].map(t=>Math.floor(t/60)));
  if(M2.length*H2.length!==times.size)return{error:say("runTimes")};
  const D=values(c.dayOfMonth,1,31),W=values(c.dayOfWeek,0,6),allD=D.length===31,allW=W.length===7,allMonths=values(c.month,1,12).length===12,shift=carry.size===1?[...carry][0]:NaN;
  let dom=f[2],dow=f[4];
  if(!(allD&&allW&&allMonths)&&shift!==0){
    if(Number.isNaN(shift))return{error:say("days")};
    if(!allMonths&&!(allW&&!allD))return{error:say("months")};
    if(!allD){if(f[2][0]==="*"||D.some(x=>x>28||x+shift<1||x+shift>28))return{error:say("monthEnd")};dom=cronField(D.map(x=>x+shift),1,31);}
    if(!allW){if(f[4][0]==="*")return{error:say("weekdays")};dow=cronField(sorted(W.map(x=>((x+shift)%7+7)%7)),0,6,f[4],W);}
  }
  return{expression:[cronField(M2,0,59,f[0],M),cronField(H2,0,23,f[1],H),dom,f[3],dow].join(" ")};
}
/** The cadence with every run moved by `minutes`: {cadence} or {error}. A cron keeps its time zone; an interval becomes the cron of
 *  its moved runs on the wall clock of `tz` (from `anchor`, one of its runs), when it fits a day evenly (every 6 h: M H1,H2,H3,H4 * * *). */
function shiftCadence(cadence,minutes,{anchor,tz="UTC"}={}){
  if(cadence?.type==="cron"){const out=shiftCron(cadence.expression,minutes);return out.error?out:{cadence:{...cadence,expression:out.expression}};}
  const step=cadence?.type==="every"?cadence.everyMs/60000:0,list=[];
  if(!(anchor>=0)||!(step>0))return{error:say("noRun")};
  // only whole minutes (a 90 s interval has no cron)
  if(!Number.isInteger(step))return{error:say("seconds",{cadence:cadenceText(cadence)})};
  const w=wallMinute(tz,anchor+minutes*60000);
  if(step<60&&60%step===0){for(let m=w%60%step;m<60;m+=step)list.push(m);return{cadence:{type:"cron",expression:cronField(list,0,59)+" * * * *",timezone:tz}};}
  if(step%60===0&&1440%step===0){for(let h=Math.floor(w/60)%(step/60);h<24;h+=step/60)list.push(h);return{cadence:{type:"cron",expression:w%60+" "+cronField(list,0,23)+" * * *",timezone:tz}};}
  return{error:say("uneven",{cadence:cadenceText(cadence)})};
}
/** A cadence as a cron whose hours have an even step (an interval: as shiftCadence makes it): {cadence, fields, M, H, step} or {error}. */
function dailyCron(cadence,options){
  const c=cadence?.type==="every"?shiftCadence(cadence,0,options):{cadence},p=!c.error&&c.cadence?.type==="cron"&&parseCron(c.cadence.expression);
  if(!p)return{error:c.error||say("unread")};
  const H=values(p.hour,0,23),step=H.length>1?H[1]-H[0]:1;
  if(!H.every((h,k)=>h===H[0]+k*step))return{error:say("hourStep")};
  return{cadence:c.cadence,fields:c.cadence.expression.trim().split(/\s+/),M:values(p.minute,0,59),H,step};
}
/** The repeat window: the cadence with the day's first (`edge` "start") or last ("end") run moved by about `minutes`, in steps of its
 *  hours and within the day, by rewriting the hour range (*\/15 9-17 * * *): {cadence, minutes: the move made} or {error}. */
function windowCadence(cadence,edge,minutes,options){
  const x=dailyCron(cadence,options);
  if(x.error)return x;
  const {H,step}=x,a=H[0],b=H[H.length-1],k=Math.round(minutes/60/step)*step,list=[];
  const a2=edge==="start"?Math.min(b,Math.max(a%step,a+k)):a,b2=edge==="start"?b:Math.max(a,Math.min(a+Math.floor((23-a)/step)*step,b+k));
  for(let h=a2;h<=b2;h+=step)list.push(h);
  return{cadence:{...x.cadence,expression:[x.fields[0],cronField(list,0,23,x.fields[1],H),...x.fields.slice(2)].join(" ")},minutes:(a2-a+b2-b)*60};
}
/** Which ends of a box (first run t0, last t1) are the day's first and last run: those get a border to drag. */
function windowEdges(cadence,t0,t1,options){
  const x=dailyCron(cadence,options),tz=x.cadence?.timezone||"UTC";
  return x.error?{start:false,end:false}:{start:wallMinute(tz,t0)===x.H[0]*60+x.M[0],end:wallMinute(tz,t1)===x.H[x.H.length-1]*60+x.M[x.M.length-1]};
}
/** the box an arrow key goes to from the box `key` (`plan`: layout's days): "left"/"right" the one before or after it in time (on into
 *  the day before or after), "up"/"down" the nearest in time in the next lane up or down that has a box (on into the day above or below). */
function nextBox(plan,key,dir){
  const all=plan.flatMap(day=>day.boxes),b=all.find(x=>boxKey(x)===key);
  if(!b)return null;
  if(dir==="left"||dir==="right"){
    const list=all.sort((x,y)=>x.day-y.day||x.left-y.left||x.lane-y.lane),k=list.indexOf(b)+(dir==="right"?1:-1);
    return list[k]?boxKey(list[k]):null;
  }
  const far=x=>Math.max(0,x.left-b.left-b.width,b.left-x.left-x.width)*1e6+Math.abs(x.left-b.left),by=dir==="down"?1:-1;
  for(let day=b.day,lane=b.lane+by;day>=0&&day<plan.length;){
    if(lane<0||lane>=plan[day].lanes){day+=by;lane=by>0?0:(plan[day]?.lanes??1)-1;continue;}
    const here=plan[day].boxes.filter(x=>x.lane===lane);
    if(here.length)return boxKey(here.reduce((x,y)=>far(y)<far(x)?y:x));
    lane+=by;
  }
  return null;
}
const sameCadence=(x,y)=>x.type===y.type&&x.expression===y.expression&&x.everyMs===y.everyMs&&x.timezone===y.timezone;
/** What Undo saves for schedule `s` after a move. The daemon starts an interval saved again from now, so its next run would not come back:
 *  the cron of its own runs instead. (A paused one has no next run to bring back.) */
const undoOf=(s,tz)=>{const at=Date.parse(s.nextRunAt);return s.cadence.type==="every"&&at>=0?shiftCadence(s.cadence,0,{anchor:at,tz}).cadence??s.cadence:s.cadence;};
const timing=c=>{const text=cadenceText(c);return c.type==="cron"&&text===c.expression?text+" ("+(c.timezone||"UTC")+")":text;};
/** The first run of a cadence from now, as the daemon sets it, shown while a saved change is on its way back. */
function firstRun(c){
  const now=Date.now();
  if(c.type==="every")return new Date(now+c.everyMs).toISOString();
  try{const [t]=firstRuns(c,now,now+4*366*DAY,1);return t?new Date(t).toISOString():null;}catch{return null;} // up to a leap day's four years (40 days: a yearly one left the chart while saving)
}
// Korean text may break between any two letters: a word joiner keeps "오후" (PM) whole.
const whenText=t=>label(t,{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).replace(/오(?=[전후])/,"오\u2060");
/** After a move: the new timing; one that has no words (Paseo shows its cron, in the schedule's time zone): the next run, in this computer's time. */
function moveText(c){const next=c.type==="cron"&&cadenceText(c)===c.expression&&firstRun(c);return next?say("nextRun",{when:whenText(Date.parse(next))}):say("newTiming",{timing:timing(c)});}
/** Paseo's toast row with an Undo button: ActionUndoToast (undo...) up to 0.22, ActionToast (action...) from 0.23.0. */
const undoToast=()=>{const row=r(d[12]);return row.ActionToast??row.ActionUndoToast;};
/** Keeps Paseo's updateSchedule for one host (its hook needs the host); drawn again only when that changes, not on every zoom. */
const Saver=React.memo(function Saver({serverId,savers}){
  savers.current.set(serverId,r(d[11]).useScheduleMutations({serverId}).updateSchedule);
  React.useEffect(()=>()=>{savers.current.delete(serverId);},[serverId,savers]); // a host gone, its entry too
  return null;});
/** windowEdges by box (its runs, its schedule's cadence, its first planned run): every render asked again, the cron read once. */
const edgeCache=new Map();
function edgesOf(box,tz){
  const s=box.row.schedule,c=s.cadence,key=boxKey(box)+":"+box.t1+":"+c?.type+":"+c?.expression+":"+c?.everyMs+":"+c?.timezone+":"+box.at+":"+tz;
  let w=edgeCache.get(key);
  if(!w){
    if(edgeCache.size>2000)edgeCache.clear();
    // a time zone Intl doesn't know (a cron's own) throws: no borders, and the page stays drawn.
    try{w=windowEdges(c,box.t0,box.t1,{anchor:box.at,tz});}catch{w={start:false,end:false};}
    edgeCache.set(key,w);
  }
  return w;
}

function useNow(){
  const [now,setNow]=React.useState(Date.now);
  React.useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),60000);return()=>clearInterval(id);},[]);
  return now;
}
// in Paseo's language, not the system's.
const formats=new Map(),label=(t,options)=>{const lang=langOf(i18nOf()),key=lang+JSON.stringify(options);let f=formats.get(key);if(!f){try{f=new Intl.DateTimeFormat(lang,options);}catch{f=new Intl.DateTimeFormat(undefined,options);}formats.set(key,f);}return f.format(t);};
/** A day's date cell, unchanged by zooming; Fit (`top`: its padding): one line, beside the first lane's boxes; the month as a number
 *  where its name does not fit there. Left, also for Arabic, whose words go to the lane's boxes otherwise. */
const LONG_DATES=["zh-CN","fr","pt-BR","ar"];
const DateCell=React.memo(function DateCell({day,top}){
  useLang();
  if(top>=0)return jsx.jsx(View,{dataSet:{paseoGanttDate:""},style:{width:DAY_W,paddingLeft:INSET,paddingTop:top,overflow:"hidden"},children:jsx.jsx(Text,{numberOfLines:1,style:{fontSize:ui(12),lineHeight:ui(16),textAlign:"left"},children:label(day,{weekday:"short"})+" "+label(day,{month:LONG_DATES.includes(langOf(i18nOf()))?"numeric":"short",day:"numeric"})})});
  return jsx.jsxs(View,{dataSet:{paseoGanttDate:""},style:{width:DAY_W,paddingLeft:INSET,paddingTop:GAP+4,overflow:"hidden"},children:[
  jsx.jsx(Text,{numberOfLines:1,style:{fontSize:ui(12),textAlign:"left"},children:label(day,{weekday:"short"})}),
  jsx.jsx(Text,{numberOfLines:1,style:{fontSize:ui(14),textAlign:"left"},children:label(day,{month:"short",day:"numeric"})})]});});
/** a time at a minute step without its AM/PM, which the hour's own label carries: "10 PM", "10:10", "10:20". */
const clocks=new Map(),clock=t=>{const lang=langOf(i18nOf());let f=clocks.get(lang);if(!f){try{f=new Intl.DateTimeFormat(lang,{hour:"numeric",minute:"2-digit"});}catch{f=new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit"});}clocks.set(lang,f);}return f.formatToParts(t).filter(p=>p.type!=="dayPeriod").map(p=>p.value).join("").trim();};
/** The timeline's label for step `k` of `step` minutes from midnight: at minute steps the hour's label is the hour alone. */
const tickText=(k,step)=>{const t=new Date(2000,0,1,0,k*step);return step<60&&k*step%60?clock(t):label(t,{hour:"numeric"});};
let ink=null;const inked=new Map();
/** The widest of the labels at `step` (a day's) in `font` (canvas: no layout); cached. */
function widestTick(step,font){
  const texts=[];for(let k=0;k<24;k++)texts.push(tickText(k*60/Math.min(60,step),Math.min(60,step)),step<60?tickText(k*60/step+1,step):"");
  const key=font+"|"+texts.join("|");let w=inked.get(key);
  if(w==null){try{ink??=document.createElement("canvas").getContext("2d");ink.font=font;w=Math.max(...texts.map(x=>ink.measureText(x).width));}catch{w=0;}if(inked.size>64)inked.clear();inked.set(key,w);}
  return w;
}
/** what takes the focus in a box: a bar itself, else the list's row (Paseo's button). */
const focusTarget=box=>box.hasAttribute("data-paseo-gantt-bar")?box:box.querySelector('[data-testid^="schedule-row-"]');
/** A box's content: the list's row, drawn again only when its schedule changes (zooming moves the box, not this). */
const BoxBody=React.memo(function BoxBody({row,onEditSchedule}){return jsx.jsx(r(d[5]).PaseoScheduleItem,{row,isFirst:!0,onEditSchedule});});
/** A tick per run inside a box; none on its ends (its first and last run), where the borders are. Drawn again only when its runs change.
 *  one SVG path (a view per tick, up to 94 a box, were most of the chart's elements: each restyled at every change of form). */
const Ticks=React.memo(function Ticks({box}){
  if(!(box.ticks.length>2&&box.ticks.length<=96))return null;
  let path="";
  for(let n=1;n<box.ticks.length-1;n++)path+="M"+(box.ticks[n]-box.left+0.5).toFixed(2)+" 0v6";
  return jsx.jsx("svg",{"data-paseo-gantt-ticks":"","aria-hidden":"true",width:box.width,height:6,style:{position:"absolute",left:0,bottom:0,pointerEvents:"none"},children:jsx.jsx("path",{d:path})});
});
/** A box joining several runs: a border where it holds the day's first or last run. */
const Edges=React.memo(function Edges({box,zone}){
  if(box.past||box.ticks.length<2)return null;
  const w=edgesOf(box,zone);
  return["start","end"].filter(x=>w[x]).map(x=>jsx.jsx(View,{dataSet:{paseoGanttEdge:x},style:{position:"absolute",[x==="start"?"left":"right"]:-4,top:0,bottom:0,width:8}},x));
});
/** Opens a box's ⋮ menu beside the ⋮, or where a right click was (`at`): Paseo measures its button for that, so the ⋮ says once that it stands
 *  there, as wide as the menu, whose far edge is put at the button's. The next press takes that back, or the focus: closed, the menu gives it to
 *  its button (the chart then scrolls to where that is); unseen in a bar, so to the bar. */
const openMenu=(kebab,at)=>{
  if(!kebab)return;
  kebab.focus=how=>{delete kebab.getBoundingClientRect;delete kebab.focus;(kebab.closest("[data-paseo-gantt-bar]")??kebab).focus(how);};
  delete kebab.getBoundingClientRect;
  if(at){
    const x=document.documentElement.dir==="rtl"?at.x-220:at.x;
    kebab.getBoundingClientRect=()=>new DOMRect(x,at.y,220,0);
    addEventListener("pointerdown",()=>{delete kebab.getBoundingClientRect;},{once:true,capture:true});
  }
  kebab.click();
};
const kebabOf=box=>box?.querySelector('[data-testid^="schedule-kebab-"]');
/** a box at its place, drawn again when it moves (a zoom of the days changes only its top and height); its content (the list's row,
 *  its ticks, its borders) only when its runs change. `bar` (B1): a plain bar, the box's face and border without text, its name as the
 *  tooltip and label; a click opens it like the row (the chart's click). `long` (B2): wider than two boxes: its row's label stays in view (CSS, sticky). */
const GanttBox=React.memo(function GanttBox({box,top,height,bar,long,moving,zone,onEditSchedule}){
  const s=box.row.schedule,name=bar?r(d[13]).resolveScheduleTitle(s):"";
  // A right click (touch: no) opens the ⋮ menu. A bar has no ⋮: its row is drawn unseen for that, at the first one (also with the menu key).
  const own=React.useRef(null),[asked,ask]=React.useState(null);
  const onContextMenu=event=>{
    const ne=event.nativeEvent??event,byKey=r(d[7]).isMenuKey(event);
    if(/touch/.test(ne.pointerType)||ne.sourceCapabilities?.firesTouchEvents)return;
    if(!own.current.contains(event.target))return; // from the open menu: React passes it on to us
    event.preventDefault();event.stopPropagation();
    if(moving||byKey&&ne.isTrusted)return; // the browser's own event for the menu key: the chart's keys have opened the menu by then
    const kebab=kebabOf(own.current),b=own.current.getBoundingClientRect(),at=byKey?{x:b.left,y:b.bottom}:{x:ne.clientX,y:ne.clientY};
    if(kebab)openMenu(kebab,at);else ask(at);
  };
  React.useEffect(()=>{if(asked)openMenu(kebabOf(own.current),asked);},[asked]);
  const tip=React.useCallback(el=>{own.current=el;if(!el||!bar)return;el.title=name;if(!el.hasAttribute("tabindex"))el.setAttribute("tabindex","-1");},[name,bar]); // a bar is a <button>: out of the Tab order until the roving stop
  return jsx.jsxs(View,{ref:tip,onContextMenu,accessibilityRole:bar?"button":void 0,accessibilityLabel:bar?name:void 0,
    dataSet:{paseoGanttBox:box.past?"past":"planned",paseoGanttKey:boxKey(box),paseoGanttRun:box.run?"now":void 0,paseoGanttMoving:moving?"":void 0,paseoGanttLong:long&&!bar?"":void 0,
      paseoGanttBar:bar?box.run?"running":box.row.state==="paused"?"paused":box.row.state==="active"?"active":"ended":void 0},
    style:{position:"absolute",left:box.left,top,width:box.width,height},
    children:[!bar?jsx.jsx(BoxBody,{row:box.row,onEditSchedule},"body"):asked?jsx.jsx(View,{style:{position:"absolute",left:0,bottom:0,width:0,height:0,overflow:"hidden",visibility:"hidden"},children:jsx.jsx(BoxBody,{row:box.row,onEditSchedule})},"menu"):null,bar?null:jsx.jsx(Ticks,{box},"ticks"),jsx.jsx(Edges,{box,zone},"edges")]});
});
/** The corner: the current time step (or Fit); a click opens a menu of Fit, 1 h, 10 min and 1 min (Paseo's dropdown menu, the refined menu card). */
function StepMenu({step,fitted,onPick}){
  useLang();
  const D=r(d[8]),[open,setOpen]=React.useState(false),text=fitted?say("fit"):stepLabel(step);
  return jsx.jsxs(D.DropdownMenu,{open,onOpenChange:setOpen,children:[
    jsx.jsxs(D.DropdownMenuTrigger,{testID:"schedules-gantt-step",accessibilityRole:"button",accessibilityLabel:say("step",{step:text}),accessibilityState:{expanded:open},dataSet:{paseoGanttStep:""},style:{flexDirection:"row",alignItems:"center",gap:2,height:32,paddingLeft:8,paddingRight:4,borderRadius:16},children:[
      jsx.jsx(Text,{numberOfLines:1,style:{fontSize:ui(12)},children:text}),
      jsx.jsx(icons.ChevronDown,{size:14,color:"currentColor"})]}),
    jsx.jsx(D.DropdownMenuContent,{side:"bottom",align:"start",width:140,testID:"schedules-gantt-step-menu",children:[jsx.jsx(D.DropdownMenuItem,{testID:"schedules-gantt-step-fit",selected:fitted,onSelect:()=>onPick("fit"),children:say("fit")},"fit"),
      ...UNITS.map(unit=>jsx.jsx(D.DropdownMenuItem,{testID:"schedules-gantt-step-"+unit,selected:!fitted&&unit===step,onSelect:()=>onPick(unit),children:stepLabel(unit)},unit))]})]});
}

/** "Next run · … · Jump" in the chart's lower edge while a next run isn't shown (live.current.hidden). It looks again at each scroll and each
 *  drawing of the chart, and draws only itself. */
function NextRun({node,live}){
  useLang();
  const [run,setRun]=React.useState(null),look=React.useCallback(()=>{const x=live.current.hidden();setRun(was=>was&&x&&was.key===x.key&&was.t===x.t?was:x);},[live]);
  React.useLayoutEffect(look);
  React.useEffect(()=>{node.addEventListener("scroll",look,{passive:true});return()=>node.removeEventListener("scroll",look);},[node,look]);
  if(!run)return null;
  const text=say("nextRun",{when:whenText(run.t)});
  return jsx.jsx(View,{dataSet:{paseoGanttNext:""},pointerEvents:"box-none",style:{position:"absolute",left:DAY_W,right:8,bottom:14,zIndex:4,alignItems:"center"},children:
    jsx.jsxs(View,{accessibilityRole:"button",accessibilityLabel:text+" · "+say("jump"),testID:"schedules-gantt-next",onClick:()=>live.current.jump(),style:{flexDirection:"row",maxWidth:"100%"},children:[
      jsx.jsx(Text,{numberOfLines:1,style:{fontSize:ui(13),flexShrink:1},children:text},"text"),jsx.jsx(Text,{style:{fontSize:ui(13)},children:" · "},"dot"),
      jsx.jsx(Text,{dataSet:{paseoGanttJump:""},numberOfLines:1,style:{fontSize:ui(13)},children:say("jump")},"jump")]})});
}
/** The chart's wheel and pointer input on `node` (`live`: the chart as last drawn); returns what takes it all off again (out of the chart, for
 *  the tests; no left-right zoom, and a drag ends without saving when it is interrupted). */
function chartInput(node,live,{zoomAt,setAim,openBox}){
  // Scrolling is the browser's own, left-right too (a trackpad's swipe). Ctrl with up-down (up: in; a trackpad pinch too, never the page's
  // zoom), by what is under the pointer: the timeline zooms the time around the pointer's time, the days their rows' height around the
  // pointer's day, the chart both; the corner nothing.
  const wheel=event=>{
    const b=node.getBoundingClientRect(),x=event.clientX-b.left,y=event.clientY-b.top,overTime=y<HEAD+1,overDays=x<DAY_W;
    if(event.ctrlKey){
      event.preventDefault();
      if(!event.deltaY||overTime&&overDays||held?.box)return; // a held box's way is measured at one zoom
      zoomAt(overDays?null:live.current.pxh*Math.exp(-Math.max(-100,Math.min(100,event.deltaY))*0.004),Math.max(0,x-DAY_W),undefined,overTime?null:event.deltaY,y);
    }
    // over the timeline's labels, scrolling either way moves the chart left-right (Fit: the whole day shows, nothing moves).
    else if(overTime&&!overDays){event.preventDefault();if(!live.current.fitted)node.scrollLeft+=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY;}
  };
  // Dragging the chart (not a box, not the corner's menu button) pans it; touch keeps its own scrolling.
  // A planned box (not its menu button), past 4px: moves the schedule, from a border its window; a click still opens it.
  // `held`: what is held, a box (`box`; `on`: past those 4px) or the chart; the window's listeners are there only meanwhile.
  let held=null,quiet=false;
  const hold=x=>{held=x;addEventListener("keydown",escape,true);addEventListener("blur",end);};
  const drags=mode=>{node.setPointerCapture?.(held.id);node.setAttribute("data-paseo-dragging",mode);};
  // Lets go of what is held, saving nothing (`up` saves); the click that may follow opens nothing.
  const end=()=>{
    const was=held;
    if(!was)return null;
    held=null;quiet=true;
    removeEventListener("keydown",escape,true);removeEventListener("blur",end);
    node.removeAttribute("data-paseo-dragging");
    if(node.hasPointerCapture?.(was.id))node.releasePointerCapture(was.id);
    if(was.aim)setAim(null);
    return was;
  };
  const down=event=>{
    end(); // another pointer, or a release that never came
    quiet=false; // before any return (a press on the corner after a cancelled drag lost its click)
    const box=node.getBoundingClientRect(),hit=event.target.closest?.("[data-paseo-gantt-box]");
    if(event.button!==0||event.pointerType==="touch"||event.target.closest?.("[data-paseo-gantt-corner]")||event.clientX-box.left>=node.clientWidth||event.clientY-box.top>=node.clientHeight)return;
    const at={id:event.pointerId,x:event.clientX,y:event.clientY};
    if(hit){
      const key=hit.getAttribute("data-paseo-gantt-key"),found=hit.getAttribute("data-paseo-gantt-box")==="planned"&&!event.target.closest('[data-testid^="schedule-kebab-"]')&&live.current.plan.flatMap(day=>day.boxes).find(b=>boxKey(b)===key);
      if(found)hold({...at,left:node.scrollLeft,box:found,edge:event.target.closest("[data-paseo-gantt-edge]")?.getAttribute("data-paseo-gantt-edge")||null,on:false});
      return;
    }
    hold({...at,left:node.scrollLeft,top:node.scrollTop});
    drags("");
    event.preventDefault();
  };
  // Where a held box would go: snapped to the time step (a border: to its hours' step), up or down to another day.
  const target=(g,event)=>{
    // An interval's runs keep the beat of the box's own first planned run (a paused one has no next run).
    const {pxh,step,tops,days:list}=live.current,b=g.box,s=b.row.schedule,options={anchor:b.at,tz:localZone()},minutes=(event.clientX-g.x+node.scrollLeft-g.left)/pxh*60; // with what the chart scrolled meanwhile
    if(g.edge){const out=windowCadence(s.cadence,g.edge,minutes,options);return{box:b,edge:g.edge,day:b.day,minutes:out.minutes||0,out:out.minutes===0?null:out};}
    const y=event.clientY-node.getBoundingClientRect().top+node.scrollTop;
    let day=b.day;
    while(day>0&&y<tops[day])day--;
    while(day<list.length-1&&y>=tops[day+1])day++;
    const total=Math.round(minutes/step)*step+(day-b.day)*1440;
    let out=total?shiftCadence(s.cadence,total,options):null;
    // the same runs again (a daily one on another day): said, not saved.
    if(out?.cadence&&sameCadence(out.cadence,s.cadence))out={error:say("same")};
    return{box:b,edge:null,day,minutes:total,out};
  };
  const outside=event=>event.clientX<0||event.clientY<0||event.clientX>=innerWidth||event.clientY>=innerHeight;
  const move=event=>{
    if(held?.id!==event.pointerId)return;
    // The button came up where the page didn't see it, or a box was taken out of the window: no drop to save.
    if(!(event.buttons&1)||held.box&&outside(event)){end();return;}
    const dx=event.clientX-held.x,dy=event.clientY-held.y;
    if(!held.box){node.scrollLeft=held.left-dx;node.scrollTop=held.top-dy;return;}
    if(!held.on){
      if(dx*dx+dy*dy<16)return;
      held.on=true;
      drags(held.edge?"resize":"move");
      globalThis.getSelection?.()?.removeAllRanges();
    }
    const next=target(held,event);
    if(next.minutes!==held.aim?.minutes||next.day!==held.aim?.day)setAim(held.aim=next);
  };
  const up=event=>{
    if(held?.id!==event.pointerId)return;
    const was=end();
    if(was.box&&!was.on)quiet=false; // a click
    else if(was.aim&&!outside(event))live.current.drop(was.aim);
  };
  // The browser took the pointer away (`node`'s capture: a pen's own on what it pressed goes when the chart takes it).
  const lost=event=>{if(held?.id===event.pointerId&&(event.type==="pointercancel"||event.target===node))end();};
  const escape=event=>{if(event.key!=="Escape")return;end();event.preventDefault();event.stopPropagation();};
  // The click that ends a drag opens nothing; only a pointer's click (a key's, detail 0, is never eaten).
  const click=event=>{
    if(quiet&&event.detail){quiet=false;event.preventDefault();event.stopPropagation();return;}
    const bar=event.target.closest?.("[data-paseo-gantt-bar]");if(bar&&!kebabOf(bar)?.contains(event.target))openBox(bar); // a bar opens its schedule, as a row does; not by its unseen ⋮
  };
  const on=[["wheel",wheel,{passive:false}],["pointerdown",down],["pointermove",move],["pointerup",up],["pointercancel",lost],["lostpointercapture",lost],["click",click,true]];
  for(const [type,f,o] of on)node.addEventListener(type,f,o);
  return()=>{end();for(const [type,f,o] of on)node.removeEventListener(type,f,o);};
}

function Gantt({rows,onEditSchedule}){
  const now=useNow(),today=dayStart(now),toast=r(d[10]).useToast(),zone=React.useMemo(localZone,[today]);
  const [node,setNode]=React.useState(null),[size,setSize]=React.useState({w:0,h:0}),[zoom,setZoom]=React.useState(0),[cx,setCx]=React.useState(0),[cy,setCy]=React.useState(0),[fitted,setFitted]=React.useState(false),[dz,setDz]=React.useState(LANE),[origin,setOrigin]=React.useState(null),width=size.w;
  const [moved,setMoved]=React.useState(()=>new Map()),[aim,setAim]=React.useState(null),savers=React.useRef(new Map());
  // `origin`: the day a jump took the range to, in today's place (null: today).
  const days=React.useMemo(()=>{const day=origin??today;return fitted?Array.from({length:FIT_DAYS},(_,k)=>addDays(day,k)):Array.from({length:BACK+AHEAD+1},(_,k)=>addDays(day,k-BACK));},[today,fitted,origin]);
  // `dz`: the day zoom (lane height); short lanes hold Fit's one-line box (`compact`), as Fit does. as wide as the full box (the
  // same layout: switching the form neither places the boxes again nor draws them anew); only Fit's boxes are narrower.
  const fit=fitPxh(width),pxh=fitted?fit:Math.min(MAX_PXH,Math.max(fit,zoom||64)),step=stepOf(pxh),compact=!fitted&&compactAt(dz),boxW=fitted?FIT_W:BOX_W;
  // Runs in progress: agents a schedule started (labelled with its id) that are working, by "server:schedule" to their start (4376's shared selector).
  const running=r(d[9]).useSessionStore(r(d[5]).paseoRunning);
  // A saved change shows at once, until the daemon's copy of that schedule (a new object) comes back; and while its save is on its way
  // (a copy back meanwhile is an older one). An entry goes once saved and the copy is back (it stayed).
  const shown=React.useMemo(()=>moved.size?rows.map(row=>{const o=moved.get(keyOf(row.schedule));return o&&(o.pending||o.base===row.schedule)?{...row,schedule:{...row.schedule,cadence:o.cadence,nextRunAt:o.next}}:row;}):rows,[rows,moved]);
  React.useEffect(()=>{
    if(!moved.size)return;
    const now=new Map(rows.map(row=>[keyOf(row.schedule),row.schedule])),keep=([k,o])=>o.pending||now.get(k)===o.base;
    if(![...moved].every(keep))setMoved(m=>new Map([...m].filter(keep)));
  },[rows,moved]);
  // Each row's runs, kept while its row (and the days) stay: a zoom only places them again. a paused row without a next run plans
  // from now: its runs are planned again each minute (they froze and slid into the past).
  const drifts=row=>row.state==="paused"&&!(Date.parse(row.schedule.nextRunAt)>=0),drift=shown.some(drifts)?now:0;
  const cache=React.useMemo(()=>new WeakMap(),[days]);
  const runsFor=React.useCallback((row,from,to)=>{let x=cache.get(row);if(!x||drift&&x.at!==drift&&drifts(row))cache.set(row,x={at:drift,runs:runsOf(row,from,to,drift||undefined)});return x.runs;},[cache,drift]);
  const plan=React.useMemo(()=>layout(shown,days,pxh,running,runsFor,boxW),[shown,days,pxh,running,runsFor,boxW]);
  const nexts=React.useMemo(()=>nextRuns(shown,now,plan,days),[shown,now,plan,days]);
  // Each day's row: its height, its lanes' height, its first box's top. Fit: the days share the chart's height; less the strip under
  // them for a next run on a later day (NextRun, which elsewhere covers only the bottom edge's fade).
  const gap=fitted||compact?FIT_GAP:GAP,dl=Math.round(dz),spare=fitted&&nexts.some(x=>x.out)?STRIP:0;
  const geo=fitted?fitRows(plan.map(day=>day.lanes),size.h-HEAD-1-spare):plan.map(day=>({h:day.lanes*dl+gap,lane:dl,top:gap}));
  // Saves a new cadence; with `old`, a toast offers Undo (which saves `old` the same way).
  // Undo passes on `update`: the toast outlives the chart (the list, another page), and with it the savers.
  const save=(s,cadence,old,update=savers.current.get(s.serverId))=>{
    const k=keyOf(s),base=rows.find(row=>keyOf(row.schedule)===k)?.schedule;
    if(!base||!update)return;
    // each save its own entry: done or failed, it changes only itself (a failed save dropped a newer move still on its way).
    const entry={base,cadence,next:firstRun(cadence),pending:true},settle=done=>setMoved(m=>{if(m.get(k)!==entry)return m;const n=new Map(m);if(done)n.set(k,{...entry,pending:false});else n.delete(k);return n;});
    setMoved(m=>new Map(m).set(k,entry));
    update({id:s.id,cadence}).then(()=>{
      settle(true);
      if(!old)return;
      const undo=()=>{dismiss();live.current.save({...s,cadence},old,null,update);},dismiss=toast.show(jsx.jsx(undoToast(),{message:moveText(cadence),undoLabel:say("undo"),actionLabel:say("undo"),undoTestID:"schedule-move-undo",actionTestID:"schedule-move-undo",onUndo:undo,onAction:undo}),{layout:"action",durationMs:6000,testID:"schedule-move-toast"});
    },error=>{settle(false);toast.error(error instanceof Error?error.message:String(error));});
  };
  const drop=({box,edge,out})=>{
    if(!out)return;
    if(out.error)toast.show(out.error,{variant:"warning",testID:"schedule-move-refused"});
    else if(!sameCadence(out.cadence,box.row.schedule.cadence))save(box.row.schedule,out.cadence,undoOf(box.row.schedule,zone));
  };
  const live=React.useRef({}),anchor=React.useRef(null),placed=React.useRef(false),fitPlace=React.useRef(false),[ready,setReady]=React.useState(false);
  // `view`: the scroll position last seen; `focus` (B3): the box that holds the chart's one Tab stop (its key), `reach`: one to focus once drawn.
  const view=React.useRef({left:0,top:0}),focus=React.useRef(null),reach=React.useRef(null),seek=React.useRef(null),thaw=React.useRef(0),[freeze,setFreeze]=React.useState(null),[font,setFont]=React.useState("12px sans-serif"),[,nudge]=React.useState(0);
  React.useEffect(()=>()=>clearTimeout(thaw.current),[]);
  // B3: the one Tab stop on the focused box's row if drawn, else on the first box in view (`stop`, from the last drawing); returns it.
  const rove=()=>{
    if(!node)return null;
    const find=k=>k?node.querySelector('[data-paseo-gantt-key="'+CSS.escape(k)+'"]'):null,box=find(focus.current)||find(live.current.stop),t=box&&focusTarget(box);
    for(const x of node.querySelectorAll('[data-paseo-gantt-box] [tabindex="0"],[data-paseo-gantt-bar][tabindex="0"]'))if(x!==t)x.setAttribute("tabindex","-1");
    if(t&&t.getAttribute("tabindex")!=="0")t.setAttribute("tabindex","0");
    return t;
  };
  // Focuses a box's row, scrolling the chart (only it) the least that shows it clear of the timeline, the days and the edges' blur.
  // `clear`: the scroll alone (also for the browser's own keyboard focus, as Tab into the chart: a CSS scroll-padding did that, but made the
  // browser scroll the chart each time the focus went back to the sticky corner's step after its menu).
  const clear=t=>{
    const b=t.getBoundingClientRect(),g=node.getBoundingClientRect(),near=(a0,a1,v0,v1)=>a0<v0&&a1>v1?0:a0<v0&&a1-a0<=v1-v0||a1>v1&&a1-a0>v1-v0?a0-v0:a0<v0||a1>v1?a1-v1:0;
    node.scrollLeft+=near(b.left,b.right,g.left+DAY_W+EDGE,g.left+node.clientWidth-EDGE);
    node.scrollTop+=near(b.top,b.bottom,g.top+HEAD+1+EDGE,g.top+node.clientHeight-EDGE);
  };
  const reveal=t=>{
    clear(t);
    rove();
    t.focus({preventScroll:true});
  };
  // Moves the focus to the box `key`: one not drawn (far off the view) is drawn first (the focused box always is), then focused.
  const goTo=key=>{
    focus.current=key;
    const box=node.querySelector('[data-paseo-gantt-key="'+CSS.escape(key)+'"]');
    if(box)return reveal(focusTarget(box));
    reach.current=key;
    nudge(n=>n+1);
  };
  Object.assign(live.current,{pxh,fit,fitted,dz,open:onEditSchedule,rove,goTo,clear});
  // back to today's range after a jump, as first shown (Fit or steps); also once nothing is to come (Ended, another host).
  const home=fit=>{if(fit)fitPlace.current=true;else placed.current=false;setFitted(fit);setOrigin(null);};
  React.useEffect(()=>{if(origin!=null&&adrift(nexts,plan))home(fitted);},[origin,nexts,fitted,plan]);
  // A step picked in the corner: zooms around the now line where it shows (or today's row does: it comes to the middle), else the middle.
  const pick=unit=>{
    if(!node)return;
    if(unit==="fit"){if(!fitted||origin!=null)home(true);return;}
    if(origin!=null){setZoom(Math.min(MAX_PXH,Math.max(fit,pxhFor(unit))));return home(false);}
    const {tops,days:list}=live.current,k=list.indexOf(today),w=node.clientWidth-DAY_W,at=hoursOf(now)*pxh-node.scrollLeft,top=node.scrollTop+HEAD,bottom=node.scrollTop+node.clientHeight;
    if(!(k>=0&&tops[k]<bottom&&tops[k+1]>top))return zoomAt(pxhFor(unit),w/2);
    zoomAt(pxhFor(unit),at>=0&&at<=w?at:w/2,hoursOf(now));
  };
  // Only boxes near the view are drawn. The view moves in half-screen steps; a new step draws again.
  const chunk=(left=node.scrollLeft,top=node.scrollTop)=>{view.current={left,top};setCx(Math.floor(left/Math.max(1,(node.clientWidth-DAY_W)/2)));setCy(Math.floor(top/Math.max(1,node.clientHeight/2)));};
  // while the days zoom (Ctrl+wheel), the day rows drawn stay those drawn before (`freeze`: their days): shorter rows bring
  // more of them into the range, and drawing their boxes (Paseo's rows) cost most of a step; FREEZE_MS after the last step they draw.
  const hold=()=>{if(!live.current.drawn?.length)return;if(!live.current.frozen)setFreeze(live.current.frozen=new Set(live.current.drawn));clearTimeout(thaw.current);thaw.current=setTimeout(()=>{live.current.frozen=null;setFreeze(null);},FREEZE_MS);};
  // Zooms the time to `want` px an hour (null: kept) keeping the time `at` px right of the days in place (or putting the time `hours` there);
  // with `dy` (a wheel step) the days too, keeping the day `py` px below the chart's top in place (the same point of it).
  // From Fit: the whole range back (the days zoom from the pointer's row's height in Fit: its lanes sharing it); the time alone brings
  // today to the top.
  const zoomAt=(want,at,hours,dy,py)=>{
    const {pxh:was,fit:least,fitted:wasFit,dz:wasDz,tops,days:list,plan:dayPlan}=live.current,next=want==null?was:Math.min(MAX_PXH,Math.max(least,want));
    const {k,f}=dy==null?{k:0,f:0}:rowAt(tops,node.scrollTop+py);
    const lane=dy==null?wasDz:dayZoom(wasFit?Math.min(LANE,Math.max(FIT_LANE,(tops[k+1]-tops[k]-1-FIT_GAP)/dayPlan[k].lanes)):wasDz,dy);
    if(next===was&&lane===wasDz&&!wasFit)return;
    let day=null,v=null,top;
    if(dy!=null){
      v={t:list[k],f,py};
      // The new scroll position before drawing (for the boxes near the view): the rows keep their lanes (also at the switch of box form).
      if(!wasFit){const l=Math.round(lane),g=compactAt(lane)?FIT_GAP:GAP;let y=HEAD+1,end=HEAD+1;dayPlan.forEach((x,j)=>{if(j<k)y+=x.lanes*l+g;end+=x.lanes*l+g;});top=Math.max(0,Math.min(end-node.clientHeight,y+f*(dayPlan[k].lanes*l+g)-py));hold();}
    }else if(wasFit)day=BACK;
    // a time zoom holds the day at the top of the days (the same point of it): boxes spreading out or closing up change rows' lanes,
    // and the rows above it moved it, by the time of day: where runs fell.
    else{const r=rowAt(tops,node.scrollTop+HEAD+1);v={t:list[r.k],f:r.f,py:HEAD+1};}
    if(wasFit)setFitted(false);
    anchor.current={hours:hours??(node.scrollLeft+at)/was,at,day,v};
    setZoom(next);
    setDz(lane);
    chunk(Math.max(0,Math.min(DAY_W+24*next+BOX_W-node.clientWidth,anchor.current.hours*next-at)),top);
  };
  React.useEffect(()=>{
    if(!node)return;
    const measure=()=>{setSize({w:node.clientWidth,h:node.clientHeight});chunk();},resize=new ResizeObserver(measure);
    resize.observe(node);
    measure();
    // the timeline labels' font, to measure them (canvas).
    const label0=node.querySelector('[data-paseo-gantt-timeline] [dir="auto"]');
    if(label0){const c=getComputedStyle(label0);setFont(c.fontWeight+" "+c.fontSize+" "+c.fontFamily);}
    const openBox=hit=>{const key=hit.getAttribute("data-paseo-gantt-key"),b=live.current.plan.flatMap(day=>day.boxes).find(x=>boxKey(x)===key);if(b)live.current.open(b.row.schedule);};
    let back=null; // the row whose ⋮ the keyboard opened: it takes the focus back when the menu gives it to the ⋮
    // the chart is one Tab stop (roving tabindex: the focused box's row, else the first box in view; every other row and ⋮ -1).
    // Arrow keys go from box to box (left/right in time, up/down across lanes and days; it comes into view, clear of the timeline, the
    // days and the edges), Enter or Space opens it, Shift+F10 or the menu key opens its ⋮ (a bar has it unseen: GanttBox).
    const keys=event=>{
      const hit=event.target.closest?.("[data-paseo-gantt-box]");
      if(!hit||event.altKey||event.ctrlKey||event.metaKey)return;
      const key=hit.getAttribute("data-paseo-gantt-key"),dir={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"}[event.key],stop=()=>{event.preventDefault();event.stopPropagation();};
      if(dir&&!event.shiftKey){stop();const next=nextBox(live.current.plan,key,dir);if(next)live.current.goTo(next);return;}
      if(event.key==="ContextMenu"||event.key==="F10"&&event.shiftKey){stop();back=focusTarget(hit);if(back===hit)hit.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true}));else openMenu(kebabOf(hit));return;}
      if((event.key==="Enter"||event.key===" ")&&!event.shiftKey&&event.target===focusTarget(hit)){stop();if(!event.repeat)openBox(hit);}
    };
    const focused=event=>{
      const hit=event.target.closest?.("[data-paseo-gantt-box]");
      if(!hit)return;
      if(back&&event.target.matches?.('[data-testid^="schedule-kebab-"]')){const t=back;back=null;if(t.isConnected&&hit.contains(t))return t.focus({preventScroll:true});}
      focus.current=hit.getAttribute("data-paseo-gantt-key");
      live.current.rove();
      if(event.target.matches?.(":focus-visible"))live.current.clear(event.target); // from the keyboard (a click's focus moves nothing)
    };
    const on=[["scroll",()=>chunk(),{passive:true}],["keydown",keys],["focusin",focused]],off=chartInput(node,live,{zoomAt,setAim,openBox});
    for(const [type,f,o] of on)node.addEventListener(type,f,o);
    return()=>{resize.disconnect();off();for(const [type,f,o] of on)node.removeEventListener(type,f,o);};
  },[node]);
  React.useLayoutEffect(()=>{
    if(!node)return;
    // The lines at each time step, on the lanes themselves: a custom property on the chart would restyle everything inside it (~45 ms).
    for(const lane of node.parentNode.querySelectorAll("[data-paseo-gantt-lane],[data-paseo-gantt-hours]"))lane.style.backgroundSize=step/60*pxh+"px 100%";
    // The edges' hour lines move one step's width per step scrolled, again and again (each pan layer one step wide: a small layer).
    for(const pan of node.parentNode.querySelectorAll('[data-paseo-gantt-pan="x"]'))pan.style.animationIterationCount=String(Math.max(0,DAY_W+24*pxh+boxW-width)/(step/60*pxh));
    // Fit can't scroll, and an edge then keeps the look it had (shown): the frame's flag hides the edges.
    node.parentNode.parentNode?.toggleAttribute("data-paseo-gantt-fit",fitted);
    const at=anchor.current;
    if(at){
      anchor.current=null;node.scrollLeft=at.hours*pxh-at.at;
      const {tops,days:list}=live.current,k=at.v?list.indexOf(at.v.t):-1;
      if(k>=0)node.scrollTop=tops[k]+at.v.f*(tops[k+1]-tops[k])-at.v.py;
      else if(at.day!=null)node.scrollTop=tops[at.day]-HEAD-1-EDGE;
    }
    else if(fitPlace.current){fitPlace.current=false;node.scrollLeft=0;node.scrollTop=0;}
    else if(width&&!placed.current){
      // Boxes are drawn only once the chart is placed (not first at its top left corner, then again at today).
      placed.current=true;
      setReady(true);
      const row=node.querySelector('[data-paseo-gantt-day="today"]'),head=node.querySelector("[data-paseo-gantt-timeline]");
      // Today's row a top edge's height (paseo-schedule-edges: 40px) below the timeline: its date clear of the edge's blur.
      if(row)node.scrollTop=row.offsetTop-(head?head.offsetHeight:0)-EDGE;
      node.scrollLeft=Math.max(0,hoursOf(Date.now())*pxh-(width-DAY_W)/3);
    }
    chunk();
  },[node,width,size.h,pxh,step,days,fitted,dz,boxW]);
  const grid=24*pxh+boxW,ticks=[],half=Math.max(1,(width-DAY_W)/2),x0=(cx-1)*half,x1=(cx+4)*half,y0=(cy-1)*size.h/2,y1=(cy+4)*size.h/2,tops=[HEAD+1];
  geo.forEach(g=>tops.push(tops[tops.length-1]+g.h));
  // Other schedules (asked for every minute) can give the days other lanes: the days in view stay where they are.
  // From the last scroll, not node.scrollTop: where the focused box goes, the browser may have moved that already, halfway through the change.
  const laid=React.useRef(null),shape=[width,size.h,pxh,days,dz,boxW];
  React.useLayoutEffect(()=>{
    const was=laid.current;laid.current={tops,shape};
    if(node&&was&&!fitted&&shape.every((x,k)=>x===was.shape[k])&&tops.some((y,k)=>y!==was.tops[k])){node.scrollTop=keepTop(was.tops,tops,view.current.top);chunk();}
  });
  // where to scroll for a next run's card: its whole box, or from that run on where the box is wider than the view.
  const goal=box=>{
    const {lane,top}=geo[box.day],edge=fitted?0:EDGE,wide=box.width>width-DAY_W-2*edge,x=DAY_W+(wide?hoursOf(box.at)*pxh:box.left),y=tops[box.day]+top+box.lane*lane;
    return{left:showAt(x,x+(wide?boxW:box.width),node.scrollLeft,width,DAY_W,DAY_W+grid-width,edge),top:showAt(y,y+lane-gap,node.scrollTop,size.h,HEAD+1,tops[tops.length-1]+spare-size.h,edge)};
  };
  const hidden=()=>ready&&hiddenRun(nexts,box=>{const to=goal(box);return to.left===node.scrollLeft&&to.top===node.scrollTop;})||null;
  const show=box=>{const to=goal(box);node.scrollLeft=to.left;node.scrollTop=to.top;goTo(boxKey(box));};
  // A run on a day not drawn: first the range that has it, today's when it is in there; `seek`: the schedule to show once drawn.
  const jump=()=>{
    const x=hidden();
    if(!x)return;
    if(!x.out)return show(x.box);
    const day=dayStart(x.t);
    seek.current=x.key;
    setOrigin(day>=addDays(today,fitted?0:-BACK)&&day<addDays(today,fitted?FIT_DAYS:AHEAD+1)?null:day);
  };
  Object.assign(live.current,{step,plan,days,tops,save,drop,hidden,jump});
  // While a box is held: a ghost where it would go, with the new time (or why it can't).
  let ghost=null;
  if(aim){
    const b=aim.box,hm={hour:"numeric",minute:"2-digit"},why=aim.out?.error;
    if(aim.edge){const dx=aim.minutes/60*pxh,start=aim.edge==="start";ghost={day:b.day,lane:b.lane,left:b.left+(start?dx:0),width:b.width+(start?-dx:dx),text:why||label(b.t0+(start?aim.minutes*60000:0),hm)+" – "+label(b.t1+(start?0:aim.minutes*60000),hm)};}
    else{const t=b.t0+aim.minutes*60000,day=days.indexOf(dayStart(t));if(day>=0)ghost={day,lane:Math.min(b.lane,plan[day].lanes-1),left:hoursOf(t)*pxh,width:b.width,text:why||label(t,{weekday:"short",...hm})};}
    if(ghost)ghost.refused=!!why;
  }
  // Labels near the view only (1 min steps: 1441 a day). at minute steps the hour's label alone has AM/PM ("10 PM", "10:10"); a
  // label every `every` steps (20 min at 10 min steps...) where the widest would come within 8px of the next (they touched at 150%).
  const widest=React.useMemo(()=>widestTick(step,font),[step,font]),every=labelEvery(step,step/60*pxh,widest);
  for(let k=Math.ceil(Math.max(0,Math.floor((x0-TICK)/(step/60*pxh)))/every)*every;k*step<=24*60&&k*step/60*pxh<x1;k+=every)ticks.push(jsx.jsx(Text,{numberOfLines:1,style:{position:"absolute",left:k*step/60*pxh+4,top:0,fontSize:ui(12),lineHeight:HEAD},children:tickText(k,step)},k));
  // no box in the whole range (Ended: last runs of the past week only): a note in the middle of the chart, over the grid.
  const md={month:"short",day:"numeric"},empty=plan.every(day=>!day.boxes.length)&&jsx.jsx(View,{dataSet:{paseoGanttEmpty:""},pointerEvents:"none",style:{position:"absolute",left:DAY_W,right:0,top:HEAD+1,bottom:0,alignItems:"center",justifyContent:"center"},children:jsx.jsx(Text,{testID:"schedules-gantt-empty",numberOfLines:1,style:{fontSize:ui(14)},children:say("empty",{from:label(days[0],md),to:label(days[days.length-1],md)})})},"empty");
  // the grid's lines again over the top and left edges' blur (the strips under the timeline and beside the days; paseo-gantt-lines),
  // and the timeline's and the days' borders where those edges cover them. The lines follow the scroll (CSS: the row lines' pan layer as
  // tall as the scroll range; the hour lines' one step wide, repeated).
  // The day lines near the view only, like the boxes (a view per line, all 38 twice, cost ~10 ms more to open the chart).
  const rowLines=jsx.jsx(View,{dataSet:{paseoGanttRows:""},children:tops.slice(1).map((y,k)=>y>=y0&&y-1<=y1?jsx.jsx(View,{style:{position:"absolute",left:0,width:"100%",top:y-1,height:1}},k):null)});
  const pan=(axis,style,children)=>jsx.jsx(View,{dataSet:{paseoGanttPan:axis},style:{position:"absolute",left:0,top:0,...style},children});
  const strip=(name,w,style)=>jsx.jsxs(View,{dataSet:{paseoGanttStrip:name},style:{position:"absolute",left:DAY_W,top:HEAD+1,width:w,overflow:"hidden",...style},children:[
    pan("x",{width:step/60*pxh,height:"100%"},jsx.jsx(View,{dataSet:{paseoGanttHours:""},style:{position:"absolute",left:0,top:0,bottom:0,width:w+step/60*pxh}})),
    pan("y",{top:-HEAD-1,width:"100%",height:Math.max(0,tops[tops.length-1]+spare-size.h)},rowLines)]},name);
  const lines=jsx.jsxs(View,{dataSet:{paseoGanttLines:""},pointerEvents:"none",style:{position:"absolute",left:0,top:0,right:0,bottom:0,zIndex:3},children:[
    // the top strip out to the chart's right side, as the edges (8px short in there the right edge, now from the top, blurred them).
    strip("top",Math.max(0,width-DAY_W),{height:EDGE}),strip("left",EDGE,{bottom:spare||8}),
    // The borders as borders of boxes like theirs (the timeline row, a date cell). The timeline's whole: at a fractional zoom (150%) the
    // top edge, from its next pixel, covers it.
    jsx.jsx(View,{dataSet:{paseoGanttRule:"timeline"},style:{position:"absolute",left:0,right:8,top:0,height:HEAD+1}},"timeline"),
    jsx.jsx(View,{dataSet:{paseoGanttRule:"days"},style:{position:"absolute",left:0,top:HEAD+1,width:DAY_W,height:EDGE}},"days"),
    // the days' border again under the bottom edge (now over the days too), at most down to the last day's end.
    jsx.jsx(View,{dataSet:{paseoGanttRule:"days"},style:{position:"absolute",left:0,top:Math.max(HEAD+1,Math.min(size.h,tops[tops.length-1])-EDGE),width:DAY_W,height:EDGE}},"days-end")]},"lines");
  // The boxes drawn in day row `k`: in rows near the view (while the days zoom, only rows drawn before) those near it left-right, and
  // the focused box wherever it is (B3: kept, and one far off drawn to take the focus). `stop`: the first box in view, the Tab stop's default.
  const fk=focus.current,fd=fk?days.indexOf(dayStart(+fk.slice(fk.lastIndexOf(":")+1))):-1,{left:vl,top:vt}=view.current,drawn=[];
  let stop=null;
  const boxesOf=k=>{
    const near=ready&&tops[k]<y1&&tops[k+1]>y0&&(!freeze||freeze.has(days[k]));
    if(near)drawn.push(days[k]);
    if(!near&&k!==fd)return[];
    const list=plan[k].boxes.filter(box=>near&&box.left<x1&&box.left+box.width>x0||k===fd&&boxKey(box)===fk);
    if(!stop&&tops[k+1]>vt+HEAD+1+EDGE){const b=list.find(box=>box.left+box.width>vl);if(b)stop=boxKey(b);}
    return list;
  };
  React.useLayoutEffect(()=>{
    if(!node)return;
    Object.assign(live.current,{stop,drawn});
    const t=rove();
    if(reach.current&&reach.current===focus.current&&t){reach.current=null;reveal(t);}
    if(seek.current){const x=nexts.find(x=>x.key===seek.current);seek.current=null;if(x?.box)show(x.box);}
  });
  return jsx.jsxs(React.Fragment,{children:[jsx.jsx(View,{ref:setNode,dataSet:{paseoGantt:"",paseoGanttFit:fitted?"":void 0,paseoGanttCompact:compact?"":void 0},testID:"schedules-gantt",style:{flex:1,minHeight:0},children:jsx.jsxs(View,{style:{width:DAY_W+grid,paddingBottom:spare},children:[
    jsx.jsxs(View,{dataSet:{paseoGanttTimeline:""},style:{flexDirection:"row"},children:[
      jsx.jsx(View,{dataSet:{paseoGanttCorner:""},style:{width:DAY_W,height:HEAD,justifyContent:"center",alignItems:"center"},children:jsx.jsx(StepMenu,{step,fitted,onPick:pick})}),
      jsx.jsx(View,{style:{width:grid,height:HEAD},children:ticks})]}),
    ...days.map((day,k)=>jsx.jsxs(View,{dataSet:{paseoGanttDay:day===today?"today":day<today?"past":"next"},style:{flexDirection:"row",height:geo[k].h},children:[
      jsx.jsx(DateCell,{day,top:fitted||compact?geo[k].top+Math.max(0,(geo[k].lane-gap-DATE_LINE)/2):-1}),
      jsx.jsxs(View,{dataSet:{paseoGanttLane:""},style:{width:grid,height:geo[k].h},children:[
        ...boxesOf(k).map(box=>{const key=boxKey(box);return jsx.jsx(GanttBox,{box,top:geo[k].top+box.lane*geo[k].lane,height:geo[k].lane-gap,bar:fitted&&geo[k].lane<BAR,long:box.width>2*boxW,moving:!!aim&&boxKey(aim.box)===key,zone,onEditSchedule},key);}),
        ghost&&ghost.day===k?jsx.jsx(View,{dataSet:{paseoGanttGhost:ghost.refused?"refused":"",paseoGanttGhostBar:fitted&&geo[k].lane<BAR?"":void 0},pointerEvents:"none",style:{position:"absolute",left:ghost.left,top:geo[k].top+ghost.lane*geo[k].lane,width:ghost.width,height:geo[k].lane-gap},children:jsx.jsx(Text,{numberOfLines:1,style:{fontSize:ui(12)},children:ghost.text})},"ghost"):null,
        day===today?jsx.jsx(View,{dataSet:{paseoGanttNow:""},pointerEvents:"none",style:{position:"absolute",left:hoursOf(now)*pxh,top:0,bottom:0,width:2}},"now"):null]})]},day)),
    ...[...new Set(rows.map(row=>row.schedule.serverId))].map(serverId=>jsx.jsx(Saver,{serverId,savers},"save:"+serverId))]})},"chart"),lines,empty||null,node?jsx.jsx(NextRun,{node,live},"next"):null]});
}

e.SchedulesTools=SchedulesTools;
e.NewScheduleButton=NewScheduleButton;
e.SchedulesBody=SchedulesBody;
e.runsOf=runsOf;
e.layout=layout;
e.stepOf=stepOf;
e.pxhFor=pxhFor;
e.fitPxh=fitPxh;
e.fitLanes=fitLanes;
e.fitRows=fitRows;
e.dayZoom=dayZoom;
e.compactAt=compactAt;
e.rowAt=rowAt;
e.keepTop=keepTop;
e.shiftCadence=shiftCadence;
e.windowCadence=windowCadence;
e.windowEdges=windowEdges;
e.edgesOf=edgesOf;
e.chartInput=chartInput;
e.say=say;
e.cadenceText=cadenceText;
e.useShownSchedule=useShownSchedule;
e.useSchedulesTitle=useSchedulesTitle;
e.i18nOf=i18nOf;
e.nextBox=nextBox;
e.nextRuns=nextRuns;
e.firstRun=firstRun;
e.moveText=moveText;
e.undoOf=undoOf;
e.hiddenRun=hiddenRun;
e.adrift=adrift;
e.showAt=showAt;
e.labelEvery=labelEvery;
e.sizeFor=sizeFor;
}
