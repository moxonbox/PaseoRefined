// Paseo's 9 languages. Same keys and {{placeholders}} in each, or Paseo refuses to load the plugin.

const en = {
  section: "Tokens",
  title: "Token saver",
  hint: "New Claude and Codex chats get none of Paseo's tools and no agent tools of other plugins. That saves about 350 tokens (2 %) in a Claude chat's first request and almost none in Codex, so most people can leave it off. While it is on, Paseo's tools for schedules, change requests and the browser are off for all chats.",
  working: "Working…",
  owner: "Only an owner of this host can see and change this.",
  none: "No Claude, Codex or Antigravity was found here, so nothing was changed.",
  remove: "If you remove the plugin",
  removeHint: "Removing or disabling this plugin turns Token saver off too and puts Paseo's settings back.",
  paused: "Paused for now. It turns back on when Paseo starts again.",
  kept: "Paseo {{version}} keeps its settings in a way Token saver does not know yet, so Token saver was turned off. Turn it on again after this plugin is updated.",
  stuck: "Paseo {{version}} keeps its settings in a way Token saver does not know yet, and its changes could not be undone there. They may still be in Paseo's settings. Token saver is paused, keeps the list of them and tries again when Paseo starts.",
  unpaused: "Paseo is updating, but Token saver could not undo its changes first. It keeps the list of them and checks again when Paseo starts.",
  unknownHost: "Paseo is updating, but Token saver could not tell whether this host is updated too, so it was not paused. Check it after the update.",
  conflict: "Paseo's settings changed while Token saver was switching on, so nothing was changed. Try again.",
};

type Messages = Record<keyof typeof en, string>;

const ar: Messages = {
  section: "الرموز (Tokens)",
  title: "توفير الرموز",
  hint: "لا تحصل محادثات Claude وCodex الجديدة على أدوات Paseo ولا على أدوات الوكلاء من الإضافات الأخرى. يوفّر هذا نحو 350 رمزًا (2 %) في الطلب الأول لمحادثة Claude ولا يوفّر شيئًا يُذكر في Codex، لذلك يمكن لمعظم المستخدمين تركه متوقفًا. أثناء تشغيله تكون أدوات Paseo للجداول وطلبات السحب والمتصفح متوقفة لجميع المحادثات.",
  working: "جارٍ العمل…",
  owner: "لا يمكن رؤية هذا وتغييره إلا لمالك هذا المضيف.",
  none: "لم يُعثر هنا على Claude أو Codex أو Antigravity، لذلك لم يتغيّر شيء.",
  remove: "عند إزالة الإضافة",
  removeHint: "إزالة هذه الإضافة أو تعطيلها توقف «توفير الرموز» أيضًا وتعيد إعدادات Paseo كما كانت.",
  paused: "متوقف مؤقتًا. يعود للعمل عند تشغيل Paseo من جديد.",
  kept: "يحفظ Paseo {{version}} إعداداته بطريقة لا يعرفها «توفير الرموز» بعد، لذلك أُوقف. شغّله من جديد بعد تحديث هذه الإضافة.",
  stuck: "يحفظ Paseo {{version}} إعداداته بطريقة لا يعرفها «توفير الرموز» بعد، وتعذّر التراجع عن تغييراته هناك. قد تكون ما زالت في إعدادات Paseo. «توفير الرموز» متوقف مؤقتًا ويحتفظ بقائمتها ويحاول مجددًا عند تشغيل Paseo.",
  unpaused: "يجري تحديث Paseo، لكن تعذّر على «توفير الرموز» التراجع عن تغييراته أولًا. يحتفظ بقائمتها ويتحقق مجددًا عند تشغيل Paseo.",
  unknownHost: "يجري تحديث Paseo، لكن تعذّر على «توفير الرموز» معرفة ما إذا كان هذا المضيف يُحدَّث أيضًا، لذلك لم يتوقف مؤقتًا. تحقّق منه بعد التحديث.",
  conflict: "تغيّرت إعدادات Paseo أثناء تشغيل «توفير الرموز»، لذلك لم يتغيّر شيء. حاول مرة أخرى.",
};

const es: Messages = {
  section: "Tokens",
  title: "Ahorro de tokens",
  hint: "Los chats nuevos de Claude y Codex no reciben las herramientas de Paseo ni las herramientas de agente de otros plugins. Ahorra unos 350 tokens (2 %) en la primera solicitud de un chat de Claude y casi nada en Codex, así que la mayoría puede dejarlo desactivado. Mientras está activado, las herramientas de Paseo para horarios, pull requests y el navegador están desactivadas en todos los chats.",
  working: "En curso…",
  owner: "Solo un propietario de este host puede ver y cambiar esto.",
  none: "No se encontró Claude, Codex ni Antigravity, así que no se cambió nada.",
  remove: "Si quitas el plugin",
  removeHint: "Al quitar o desactivar este plugin también se desactiva Ahorro de tokens y se restauran los ajustes de Paseo.",
  paused: "En pausa por ahora. Se vuelve a activar cuando Paseo se inicia de nuevo.",
  kept: "Paseo {{version}} guarda sus ajustes de una forma que Ahorro de tokens aún no conoce, así que se desactivó. Vuelve a activarlo cuando se actualice este plugin.",
  stuck: "Paseo {{version}} guarda sus ajustes de una forma que Ahorro de tokens aún no conoce, y allí no se pudieron deshacer sus cambios. Puede que sigan en los ajustes de Paseo. Ahorro de tokens está en pausa, conserva la lista y lo intenta de nuevo cuando Paseo se inicia.",
  unpaused: "Paseo se está actualizando, pero Ahorro de tokens no pudo deshacer antes sus cambios. Conserva la lista y lo comprueba de nuevo cuando Paseo se inicia.",
  unknownHost: "Paseo se está actualizando, pero Ahorro de tokens no pudo saber si este host también se actualiza, así que no se puso en pausa. Compruébalo después de la actualización.",
  conflict: "Los ajustes de Paseo cambiaron mientras se activaba Ahorro de tokens, así que no se cambió nada. Inténtalo de nuevo.",
};

const fr: Messages = {
  section: "Tokens",
  title: "Économie de tokens",
  hint: "Les nouveaux chats Claude et Codex ne reçoivent ni les outils Paseo ni les outils d'agent des autres plugins. Cela économise environ 350 tokens (2 %) dans la première requête d'un chat Claude et presque rien dans Codex : la plupart des gens peuvent s'en passer. Tant qu'elle est activée, les outils Paseo pour les planifications, les pull requests et le navigateur sont désactivés pour tous les chats.",
  working: "En cours…",
  owner: "Seul un propriétaire de cet hôte peut voir et modifier ce réglage.",
  none: "Ni Claude, ni Codex, ni Antigravity n'a été trouvé ici : rien n'a été modifié.",
  remove: "Si vous supprimez le plugin",
  removeHint: "Supprimer ou désactiver ce plugin désactive aussi l'Économie de tokens et rétablit les réglages de Paseo.",
  paused: "En pause pour l'instant. Se réactive au prochain démarrage de Paseo.",
  kept: "Paseo {{version}} enregistre ses réglages d'une façon qu'Économie de tokens ne connaît pas encore : elle a donc été désactivée. Réactivez-la après la mise à jour de ce plugin.",
  stuck: "Paseo {{version}} enregistre ses réglages d'une façon qu'Économie de tokens ne connaît pas encore, et ses changements n'ont pas pu y être annulés. Ils sont peut-être encore dans les réglages de Paseo. Économie de tokens est en pause, en garde la liste et réessaie au démarrage de Paseo.",
  unpaused: "Paseo se met à jour, mais Économie de tokens n'a pas pu d'abord annuler ses changements. Elle en garde la liste et vérifie à nouveau au démarrage de Paseo.",
  unknownHost: "Paseo se met à jour, mais Économie de tokens n'a pas pu savoir si cet hôte est aussi mis à jour : elle n'a donc pas été mise en pause. Vérifiez-la après la mise à jour.",
  conflict: "Les réglages de Paseo ont changé pendant l'activation d'Économie de tokens : rien n'a donc été modifié. Réessayez.",
};

const ja: Messages = {
  section: "トークン",
  title: "トークン節約",
  hint: "新しい Claude と Codex のチャットには、Paseo のツールと他のプラグインのエージェントツールを渡しません。節約は Claude のチャットの最初のリクエストで約 350 トークン (2 %)、Codex ではほぼゼロなので、ほとんどの場合はオフのままで問題ありません。オンの間は、すべてのチャットで Paseo のスケジュール、プルリクエスト、ブラウザのツールがオフになります。",
  working: "処理中…",
  owner: "これを表示および変更できるのは、このホストのオーナーだけです。",
  none: "Claude、Codex、Antigravity が見つからないため、何も変更していません。",
  remove: "プラグインを削除する場合",
  removeHint: "このプラグインを削除または無効にすると、トークン節約もオフになり、Paseo の設定が元に戻ります。",
  paused: "現在は一時停止中です。Paseo の次回起動時に再びオンになります。",
  kept: "Paseo {{version}} の設定形式をトークン節約はまだ知らないため、オフにしました。このプラグインが更新されたら、もう一度オンにしてください。",
  stuck: "Paseo {{version}} の設定形式をトークン節約はまだ知らないため、変更を元に戻せませんでした。変更が Paseo の設定に残っている可能性があります。トークン節約は一時停止中です。変更の一覧を保持し、Paseo の起動時に再試行します。",
  unpaused: "Paseo を更新中ですが、トークン節約は先に変更を元に戻せませんでした。変更の一覧を保持し、Paseo の起動時にもう一度確認します。",
  unknownHost: "Paseo を更新中ですが、このホストも更新されるかどうか確認できないため、トークン節約を一時停止しませんでした。更新後に確認してください。",
  conflict: "トークン節約をオンにしている間に Paseo の設定が変わったため、何も変更していません。もう一度お試しください。",
};

const ko: Messages = {
  section: "토큰",
  title: "토큰 절약",
  hint: "새 Claude와 Codex 채팅에는 Paseo 도구와 다른 플러그인의 에이전트 도구를 주지 않습니다. Claude 채팅의 첫 요청에서 약 350토큰(2%)을 아끼고 Codex에서는 거의 차이가 없으므로 대부분은 꺼 두어도 됩니다. 켜져 있는 동안에는 모든 채팅에서 Paseo의 예약, 풀 리퀘스트, 브라우저 도구가 꺼집니다.",
  working: "처리 중…",
  owner: "이 호스트의 소유자만 이 항목을 보고 변경할 수 있습니다.",
  none: "Claude, Codex, Antigravity를 찾지 못해 아무것도 바꾸지 않았습니다.",
  remove: "플러그인을 제거하면",
  removeHint: "이 플러그인을 제거하거나 끄면 토큰 절약도 꺼지고 Paseo 설정이 원래대로 돌아갑니다.",
  paused: "지금은 잠시 멈춰 있습니다. Paseo가 다시 시작되면 다시 켜집니다.",
  kept: "Paseo {{version}}의 설정 방식을 토큰 절약이 아직 몰라서 토큰 절약을 껐습니다. 이 플러그인이 업데이트되면 다시 켜세요.",
  stuck: "Paseo {{version}}의 설정 방식을 토큰 절약이 아직 몰라서 변경 내용을 되돌리지 못했습니다. 변경 내용이 Paseo 설정에 남아 있을 수 있습니다. 토큰 절약은 일시 중지되었고, 변경 목록을 보관하며 Paseo가 시작될 때 다시 시도합니다.",
  unpaused: "Paseo를 업데이트하는 중이지만 토큰 절약이 변경 내용을 먼저 되돌리지 못했습니다. 변경 목록을 보관하고 Paseo가 시작될 때 다시 확인합니다.",
  unknownHost: "Paseo를 업데이트하는 중이지만 이 호스트도 업데이트되는지 알 수 없어 토큰 절약을 일시 중지하지 않았습니다. 업데이트 후 확인하세요.",
  conflict: "토큰 절약을 켜는 동안 Paseo 설정이 바뀌어 아무것도 바꾸지 않았습니다. 다시 시도하세요.",
};

const ptBR: Messages = {
  section: "Tokens",
  title: "Economia de tokens",
  hint: "Os novos chats do Claude e do Codex não recebem as ferramentas do Paseo nem as ferramentas de agente de outros plugins. Economiza cerca de 350 tokens (2 %) na primeira solicitação de um chat do Claude e quase nada no Codex, então a maioria pode deixar desligado. Enquanto está ligada, as ferramentas do Paseo para agendamentos, pull requests e o navegador ficam desligadas em todos os chats.",
  working: "Em andamento…",
  owner: "Só um proprietário deste host pode ver e alterar isto.",
  none: "Nem Claude, nem Codex, nem Antigravity foi encontrado aqui, então nada mudou.",
  remove: "Se você remover o plugin",
  removeHint: "Remover ou desativar este plugin também desliga a Economia de tokens e restaura as configurações do Paseo.",
  paused: "Pausado por enquanto. Volta a ligar quando o Paseo iniciar de novo.",
  kept: "O Paseo {{version}} guarda as configurações de um jeito que a Economia de tokens ainda não conhece, então ela foi desligada. Ligue de novo depois que este plugin for atualizado.",
  stuck: "O Paseo {{version}} guarda as configurações de um jeito que a Economia de tokens ainda não conhece, e não foi possível desfazer as mudanças dela ali. Elas ainda podem estar nas configurações do Paseo. A Economia de tokens está em pausa, guarda a lista e tenta de novo quando o Paseo iniciar.",
  unpaused: "O Paseo está sendo atualizado, mas a Economia de tokens não conseguiu desfazer antes as mudanças dela. Ela guarda a lista e verifica de novo quando o Paseo iniciar.",
  unknownHost: "O Paseo está sendo atualizado, mas a Economia de tokens não conseguiu saber se este host também é atualizado, então não foi pausada. Verifique depois da atualização.",
  conflict: "As configurações do Paseo mudaram enquanto a Economia de tokens era ligada, então nada mudou. Tente de novo.",
};

const ru: Messages = {
  section: "Токены",
  title: "Экономия токенов",
  hint: "Новые чаты Claude и Codex не получают инструменты Paseo и инструменты агентов других плагинов. Это экономит около 350 токенов (2 %) в первом запросе чата Claude и почти ничего в Codex, поэтому большинству можно не включать. Пока она включена, инструменты Paseo для расписаний, pull request и браузера выключены во всех чатах.",
  working: "Выполняется…",
  owner: "Видеть и менять это может только владелец этого хоста.",
  none: "Claude, Codex и Antigravity здесь не найдены, поэтому ничего не изменено.",
  remove: "Если вы удалите плагин",
  removeHint: "При удалении или отключении плагина «Экономия токенов» тоже выключается, а настройки Paseo возвращаются.",
  paused: "Пока приостановлено. Снова включится при следующем запуске Paseo.",
  kept: "Paseo {{version}} хранит настройки так, как «Экономия токенов» ещё не умеет, поэтому она выключена. Включите её снова после обновления этого плагина.",
  stuck: "Paseo {{version}} хранит настройки так, как «Экономия токенов» ещё не умеет, и отменить там её изменения не удалось. Они могли остаться в настройках Paseo. «Экономия токенов» приостановлена, хранит их список и попробует снова при запуске Paseo.",
  unpaused: "Paseo обновляется, но «Экономия токенов» не смогла сначала отменить свои изменения. Она хранит их список и проверит снова при запуске Paseo.",
  unknownHost: "Paseo обновляется, но «Экономия токенов» не смогла узнать, обновляется ли и этот хост, поэтому не была приостановлена. Проверьте её после обновления.",
  conflict: "Настройки Paseo изменились, пока включалась «Экономия токенов», поэтому ничего не изменено. Попробуйте ещё раз.",
};

const zhCN: Messages = {
  section: "Token",
  title: "节省 Token",
  hint: "新建的 Claude 和 Codex 聊天不再有 Paseo 工具和其他插件的智能体工具。在 Claude 聊天的首个请求中约节省 350 个 token (2 %)，在 Codex 中几乎没有节省，因此大多数人可以不开启。开启期间，Paseo 的计划、拉取请求和浏览器工具对所有聊天都会关闭。",
  working: "正在处理…",
  owner: "只有此主机的所有者才能查看和更改此项。",
  none: "此处未找到 Claude、Codex 或 Antigravity，因此未作任何更改。",
  remove: "如果移除插件",
  removeHint: "移除或停用此插件时，“节省 Token”也会关闭，并恢复 Paseo 的设置。",
  paused: "目前已暂停。Paseo 重新启动后会再次开启。",
  kept: "“节省 Token”尚不了解 Paseo {{version}} 的设置方式，因此已将其关闭。此插件更新后请重新开启。",
  stuck: "“节省 Token”尚不了解 Paseo {{version}} 的设置方式，无法在其中撤销自己的更改。这些更改可能仍在 Paseo 的设置中。“节省 Token”已暂停，会保留更改列表，并在 Paseo 启动时重试。",
  unpaused: "Paseo 正在更新，但“节省 Token”未能先撤销自己的更改。它会保留更改列表，并在 Paseo 启动时再次检查。",
  unknownHost: "Paseo 正在更新，但“节省 Token”无法确定此主机是否也会更新，因此未暂停。请在更新后检查。",
  conflict: "开启“节省 Token”时 Paseo 的设置发生了变化，因此未作任何更改。请重试。",
};

export const RESOURCES = { en, ar, es, fr, ja, ko, "pt-BR": ptBR, ru, "zh-CN": zhCN };
