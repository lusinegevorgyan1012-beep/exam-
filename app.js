"use strict";
const CATEGORIES = [
 {id:"food",name:"Food",label:"Гастрономия",icon:[69,70,43,621]},
 {id:"mystery",name:"Mystery",label:"Загадки",icon:[68,70,147,621]},
 {id:"social",name:"Social",label:"Компания",icon:[68,70,252,621]},
 {id:"explore",name:"Explore",label:"Новые места",icon:[68,70,357,621]},
 {id:"experience",name:"Experience",label:"Впечатления",icon:[68,70,462,621]}
];
const ART = {
 food:[96,143,637,821],mystery:[285,239,155,775],social:[307,215,986,286],
 explore:[594,248,942,266],experience:[235,170,1300,344],photo:[604,257,0,767]
};
const QUESTS = [
 {id:"taste",category:"food",title:"Вкус незнакомых улиц",description:"Гастрономическая прогулка для тех, кто хочет открыть новые вкусы и необычные заведения.",duration:60,people:"1–4",budget:1000,xp:150,tasks:["Выбери доступную кофейню или пекарню в своём районе. Проверь часы работы и цены на месте.","Найди в меню вкус, который ещё не пробовал(а). Можно просто описать его, не покупая ничего.","Отыщи необычную деталь интерьера или витрины и запиши, чем она тебя удивила.","Выбери своё гастрономическое открытие дня и сохрани его в заметках."]},
 {id:"secret",category:"mystery",title:"Тайна старого города",description:"Следуй за деталями архитектуры и собери собственную городскую легенду.",duration:90,people:"1–4",budget:0,xp:200,tasks:["Отыщи старинное здание на безопасной общедоступной улице.","Найди три интересные детали на фасаде: символ, дату или узор.","Разгадай мини-загадку: что видит город, но никогда не говорит? Найди свою версию среди окружающих предметов.","Сопоставь наблюдения и придумай короткую легенду об этом месте."]},
 {id:"friends",category:"social",title:"Команда искателей",description:"Объединитесь с друзьями, разделите задания и проверьте, кто замечает больше.",duration:60,people:"2–6",budget:0,xp:150,tasks:["Выберите общую публичную точку встречи и придумайте название команды.","Каждый участник находит по одной необычной детали в пределах видимости.","Сделайте совместный снимок с предметом, похожим на компас или звезду.","По очереди расскажите о своих находках и выберите открытие дня."]},
 {id:"new",category:"explore",title:"Город глазами туриста",description:"Поверни на незнакомую улицу, замечай скрытые детали и составь мини-карту открытий.",duration:90,people:"1–4",budget:0,xp:200,tasks:["Выбери знакомый безопасный район и наметь три публичные точки рядом.","Отыщи архитектурную деталь, мимо которой обычно проходишь.","Найди необычную вывеску или публичное произведение искусства.","Отметь три открытия на своей схеме района."]},
 {id:"experience",category:"experience",title:"Первый раз — сегодня",description:"Небольшой эксперимент: новые впечатления без необходимости далеко ехать.",duration:60,people:"1–4",budget:500,xp:150,tasks:["Выбери непривычное, но безопасное занятие поблизости: скетчинг, прогулка или наблюдение.","Потрать 15 минут на новое занятие. Материалы можно использовать свои.","Найди небольшую деталь, которая передаёт настроение дня.","Запиши, что понравилось и что захотелось попробовать снова."]},
 {id:"photo",category:"explore",art:"photo",title:"Охота за кадрами",description:"Собери необычную коллекцию фотографий: цвета, отражения и городские мелочи.",duration:30,people:"1–6",budget:0,xp:100,tasks:["Найди три предмета одного выбранного цвета.","Сними интересное отражение или тень на общедоступной улице, не мешая другим.","Создай мини-коллекцию из трёх кадров и выбери лучший."]}
];
const STORAGE_KEY="quest-city-mvp-v1";
const categoryInfo=id=>CATEGORIES.find(c=>c.id===id)||CATEGORIES[3];
const formatTime=n=>n===30?"30 мин":n===60?"1 ч":n===90?"1,5 ч":"2 ч";
const formatBudget=n=>n===0?"Бесплатно":"До "+n.toLocaleString("ru-RU")+" ₽/чел.";
const calcXp=duration=>duration===30?100:duration===60?150:duration===90?200:250;
function filterQuests(category){return category==="all"?QUESTS:QUESTS.filter(q=>q.category===category)}
function emptyState(){return {entries:{}}}
function normalizeState(raw){
 const s=emptyState();
 if(!raw||typeof raw.entries!=="object"||!raw.entries)return s;
 for(const [id,e] of Object.entries(raw.entries)){
  if(!e||!e.quest||e.quest.id!==id||typeof e.quest.title!=="string"||!Array.isArray(e.quest.tasks)||!e.quest.tasks.length||!e.quest.tasks.every(t=>typeof t==="string")||!Number.isFinite(e.quest.xp))continue;
  const checks=Array.isArray(e.checks)?[...new Set(e.checks.filter(n=>Number.isInteger(n)&&n>=0&&n<e.quest.tasks.length))]:[];
  s.entries[id]={quest:e.quest,checks,completed:Boolean(e.completed)&&checks.length===e.quest.tasks.length};
 }
 return s;
}
function startQuest(state,quest){if(!state.entries[quest.id])state.entries[quest.id]={quest,checks:[],completed:false};return state.entries[quest.id]}
function toggleStep(entry,index,checked){
 if(entry.completed||!Number.isInteger(index)||index<0||index>=entry.quest.tasks.length)return false;
 entry.checks=checked?[...new Set([...entry.checks,index])]:entry.checks.filter(i=>i!==index);
 return true;
}
function finishQuest(entry){if(entry.completed||entry.checks.length!==entry.quest.tasks.length)return false;entry.completed=true;return true}
function stats(state){const entries=Object.values(state.entries);const complete=entries.filter(e=>e.completed);const xp=complete.reduce((n,e)=>n+e.quest.xp,0);return {xp,level:Math.floor(xp/300)+1,complete:complete.length,active:entries.length-complete.length}}
function generateQuest(input,id=Date.now().toString(36)){
 const location=String(input.location||"").trim().slice(0,60);if(!location)throw new Error("Укажи город или район.");
 const category=categoryInfo(input.category).id;const duration=[30,60,90,120].includes(Number(input.duration))?Number(input.duration):60;
 const budget=[0,500,1000,2000].includes(Number(input.budget))?Number(input.budget):0;const people=[1,2,4,6].includes(Number(input.people))?Number(input.people):1;
 const peopleLabel=people===1?"1":people===2?"2":people===4?"3–4":"5–6";
 const interestTasks={new:"Выбери самое неожиданное открытие и опиши, почему оно тебя удивило.",photo:"Сделай 2–3 фотографии своих находок, не фотографируя людей без разрешения.",history:"Отыщи общедоступную информационную табличку или надпись и запиши один интересный факт.",fun:"Придумай весёлое название одной из находок и сделай памятную заметку."};
 const plans={
 food:{title:"Секреты вкуса",task:budget===0?"Рассмотри меню или витрину доступного заведения снаружи и найди необычный вкус. Покупка не нужна.":"Найди доступное кафе или магазин, проверь актуальные цены и выбери необычный вкус в пределах своего лимита. Покупка необязательна.",extra:"Сравни две витрины или меню и выбери самое интересное предложение."},
 mystery:{title:"Улики на улицах",task:"Отыщи на доступном фасаде символ, число или узор и придумай загадку о нём.",extra:"Найди ещё две архитектурные детали и придумай, как связать их в одну историю."},
 social:{title:"Союз искателей",task:people===1?"Устрой соревнование с самим собой: за пять минут собери три необычных наблюдения.":"Разделитесь на пары или роли и соберите три необычные находки в зоне видимости друг друга.",extra:"Составь короткую подборку лучших находок и выбери победителя или личный рекорд."},
 explore:{title:"Тропы открытий",task:"Найди общедоступную точку, где раньше не останавливался(ась), и рассмотри её детали.",extra:"Выбери ещё одну близкую общедоступную точку и сравни атмосферу двух мест."},
 experience:{title:"Шаг в неизвестное",task:budget===0?"Попробуй бесплатную активность: нарисуй городской объект, создай фотоэтюд или сделай новую прогулку.":"Выбери непривычное занятие поблизости: бесплатный скетчинг или доступную активность с проверенной ценой в пределах бюджета.",extra:"Выдели время на новую активность и отметь, что оказалось сложнее или приятнее, чем ожидалось."}
 };
 const p=plans[category];
 const tasks=["Выбери безопасную публичную отправную точку в районе «"+location+"». "+(people===1?"Сообщи близкому, куда отправляешься.":"Договоритесь о точке встречи и темпе прогулки."),p.task];
 if(duration>=60)tasks.push(p.extra);
 if(duration>=90)tasks.push(interestTasks[input.interest]||interestTasks.new);
 else tasks[tasks.length-1]+=" "+(interestTasks[input.interest]||interestTasks.new);
 if(duration>=120)tasks.push("Собери мини-карту маршрута с тремя открытиями и вернись к удобной публичной точке.");
 tasks.push("Подведи итог путешествия: назови любимую находку и отметь этапы как выполненные.");
 return {id:"custom-"+id,category,title:p.title,description:"Персональный квест для района «"+location+"». Маршрут выбираешь на месте; конкретные адреса и стоимость не проверены.",location,duration,budget,people:peopleLabel,xp:calcXp(duration),tasks,custom:true};
}
if(typeof module!=="undefined"&&module.exports){module.exports={CATEGORIES,QUESTS,filterQuests,emptyState,normalizeState,startQuest,toggleStep,finishQuest,stats,generateQuest}}
if(typeof document!=="undefined") {
 const $=id=>document.getElementById(id);
 const escapeText=s=>String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
 let state=emptyState(),selected="all",customQuest=null,toastTimer,dialogMode=null;
 try{state=normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY)||"null"))}catch(e){state=emptyState()}
 function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch(e){notify("Прогресс доступен только в этой вкладке.")}refreshStats()}
 function notify(message){$("toast").textContent=message;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),3300)}
 function sprite(a,cls="",alt=""){const [w,h,x,y]=a;return '<div class="sprite '+cls+'" style="--sw:'+w+';--sh:'+h+';--sx:'+x+';--sy:'+y+'"><img src="assets/brand-board.png" alt="'+escapeText(alt)+'"></div>'}
 function meta(q){return '<span>◷ '+formatTime(q.duration)+'</span><span>♙ '+escapeText(q.people)+' чел.</span><span>'+formatBudget(q.budget)+'</span>'}
 function refreshStats(){const s=stats(state);$("xpTotal").textContent=s.xp+" XP";$("levelLabel").textContent="Уровень "+s.level}
 function renderCategories(){$("categories").innerHTML=[{id:"all",name:"Все квесты",label:"Все категории"},...CATEGORIES].map(c=>'<button class="category '+(selected===c.id?"active":"")+'" type="button" data-category="'+c.id+'" aria-pressed="'+(selected===c.id)+'">'+(c.icon?sprite(c.icon,"cat-art"):'<span class="all-icon">✥</span>')+'<span>'+c.name+'<small>'+c.label+'</small></span></button>').join("")}
 function renderCatalog(){const qs=filterQuests(selected);$("resultCount").textContent=qs.length+" "+(qs.length===1?"приключение":qs.length<5?"приключения":"приключений");$("questGrid").innerHTML=qs.map(q=>{const e=state.entries[q.id];return '<article class="quest-card"><div class="card-visual">'+sprite(ART[q.art||q.category])+'<span class="tag">'+categoryInfo(q.category).name+' Quest</span></div><div class="card-content"><h3>'+escapeText(q.title)+'</h3><p>'+escapeText(q.description)+'</p><div class="meta">'+meta(q)+'</div><div class="card-bottom"><span class="xp">✦ +'+q.xp+' XP'+(e?.completed?" · Получено":"")+'</span><button type="button" class="button small-button" data-quest="'+q.id+'">'+(e?.completed?"Результат":e?"Продолжить":"Подробнее")+'</button></div></div></article>'}).join("")}
 function show(html,mode){$("dialogContent").innerHTML=html;dialogMode=mode;if(!$("questDialog").open)$("questDialog").showModal()}
 function questById(id){return state.entries[id]?.quest||QUESTS.find(q=>q.id===id)||(customQuest?.id===id?customQuest:null)}
 function questDetail(q){if(!q)return;const e=state.entries[q.id];if(e){showProgress(q.id);return}
 show('<div class="dialog-art">'+sprite(ART[q.art||q.category])+'</div><p class="kicker">'+categoryInfo(q.category).name+' Quest</p><h2 class="dialog-title" id="dialogTitle">'+escapeText(q.title)+'</h2><p class="dialog-desc">'+escapeText(q.description)+'</p><div class="meta">'+meta(q)+'<span>✦ '+q.xp+' XP</span></div><h3>Твой маршрут</h3><div class="task-list">'+q.tasks.map((t,i)=>'<div class="task"><b>'+(i+1)+'.</b><span>'+escapeText(t)+'</span></div>').join("")+'</div><p class="notice">Демо-маршрут: выбирай безопасные общедоступные места, проверяй часы работы и цены самостоятельно. Необязательные покупки — только в пределах бюджета.</p><button class="button primary" data-start="'+q.id+'">Начать приключение</button>',"detail")}
 function showProgress(id){const e=state.entries[id];if(!e)return;const q=e.quest,n=e.checks.length,total=q.tasks.length;
 show('<p class="kicker">'+(e.completed?"СОКРОВИЩЕ НАЙДЕНО":"ТВОЁ ПРИКЛЮЧЕНИЕ")+'</p><h2 class="dialog-title" id="dialogTitle">'+escapeText(q.title)+'</h2><div class="progress-label"><span>'+n+' из '+total+' заданий</span><span>'+Math.round(n/total*100)+'%</span></div><div class="progress-track"><div class="progress-fill" style="width:'+n/total*100+'%"></div></div>'+(e.completed?'<div class="reward"><h3>★ Квест завершён!</h3><p>Ты получил(а) +'+q.xp+' XP. Твоё сокровище — новый опыт.</p></div>':'<p class="dialog-desc">Отмечай задания после выполнения. Прогресс сохранится в этом браузере.</p>')+'<div class="task-list">'+q.tasks.map((t,i)=>'<div class="task '+(e.checks.includes(i)?"done":"")+'"><input type="checkbox" id="step-'+i+'" data-step="'+i+'" data-entry="'+q.id+'" '+(e.checks.includes(i)?"checked":"")+' '+(e.completed?"disabled":"")+'><label for="step-'+i+'">'+escapeText(t)+'</label></div>').join("")+'</div><div class="dialog-actions">'+(!e.completed?'<button class="button primary" data-finish="'+q.id+'" '+(n!==total?'disabled style="opacity:.45;cursor:not-allowed"':'')+'>Получить '+q.xp+' XP</button>':'')+'<button class="button outlined" data-my="true">Мои приключения</button></div>',"progress")}
 function showMy(){const entries=Object.values(state.entries).sort((a,b)=>Number(a.completed)-Number(b.completed));show('<h2 class="dialog-title" id="dialogTitle">Мои приключения</h2><p class="dialog-desc">Продолжай начатое или возвращайся к пройденным маршрутам.</p>'+(entries.length?'<div class="my-list">'+entries.map(e=>'<div class="my-item"><div><b>'+escapeText(e.quest.title)+'</b><small>'+(e.completed?"Завершён · +"+e.quest.xp+" XP":e.checks.length+" из "+e.quest.tasks.length+" заданий")+'</small></div><button class="button small-button" data-open="'+e.quest.id+'">'+(e.completed?"Результат":"Продолжить")+'</button></div>').join("")+'</div>':'<div class="no-quests"><p>У тебя ещё нет начатых приключений.</p><button class="button primary" style="margin-top:12px" data-catalog="true">Выбрать квест</button></div>'),"my")}
 function showProfile(){const s=stats(state);show('<h2 class="dialog-title" id="dialogTitle">Твои достижения</h2><div class="profile-stats"><div><b>'+s.xp+'</b><small>XP</small></div><div><b>'+s.level+'</b><small>Уровень</small></div><div><b>'+s.complete+'</b><small>Квестов пройдено</small></div></div><p class="notice">Следующий уровень — каждые 300 XP. '+(300-s.xp%300)+' XP до нового уровня.</p><div class="progress-track"><div class="progress-fill" style="width:'+s.xp%300/300*100+'%"></div></div><h3 style="margin:18px 0 12px">Коллекция достижений</h3><div class="badge-card"><span class="coin">★</span><div><b>Первое сокровище</b><p class="notice" style="margin:0">'+(s.complete?"Получено за первый завершённый квест!":"Пройди любой квест, чтобы открыть достижение.")+'</p></div></div><button class="button outlined" style="margin-top:18px" data-my="true">Мои приключения</button>',"profile")}
 $("categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(b){selected=b.dataset.category;renderCategories();renderCatalog()}});
 $("questGrid").addEventListener("click",e=>{const b=e.target.closest("[data-quest]");if(b)questDetail(questById(b.dataset.quest))});
 $("myQuests").addEventListener("click",showMy);$("profileButton").addEventListener("click",showProfile);$("closeDialog").addEventListener("click",()=>$("questDialog").close());
 $("questDialog").addEventListener("click",e=>{if(e.target===$("questDialog")){$("questDialog").close();return}const b=e.target.closest("button");if(!b)return;
 if(b.dataset.start){const q=questById(b.dataset.start);if(q){startQuest(state,q);save();renderCatalog();showProgress(q.id)}}
 if(b.dataset.finish){const entry=state.entries[b.dataset.finish];if(entry&&finishQuest(entry)){save();renderCatalog();showProgress(entry.quest.id);notify("Сокровище найдено! +"+entry.quest.xp+" XP")}}
 if(b.dataset.open)showProgress(b.dataset.open);
 if(b.dataset.my)showMy();
 if(b.dataset.catalog){$("questDialog").close();document.getElementById("quests").scrollIntoView()}
 });
 $("questDialog").addEventListener("change",e=>{const t=e.target;if(t.matches("input[data-step]")){const id=t.dataset.entry,entry=state.entries[id];if(entry&&toggleStep(entry,Number(t.dataset.step),t.checked)){save();showProgress(id);$("step-"+t.dataset.step)?.focus()}}});
 $("generatorForm").addEventListener("submit",e=>{e.preventDefault();const inputs=Object.fromEntries(new FormData(e.target));try{customQuest=generateQuest(inputs,Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7))}catch(error){notify(error.message);return}
 const q=customQuest;$("generated").hidden=false;$("generated").innerHTML='<div class="generated-panel"><p class="kicker">ТВОЙ ПЕРСОНАЛЬНЫЙ МАРШРУТ · '+categoryInfo(q.category).name+'</p><h3>'+escapeText(q.title)+'</h3><p>'+escapeText(q.description)+'</p><div class="meta" style="margin-top:12px">'+meta(q)+'<span>✦ '+q.xp+' XP</span></div><div class="task-list">'+q.tasks.map((t,i)=>'<div class="task"><b>'+(i+1)+'.</b><span>'+escapeText(t)+'</span></div>').join("")+'</div><button class="button primary" id="openGenerated">Начать приключение</button></div>';
 $("openGenerated").addEventListener("click",()=>{startQuest(state,q);save();showProgress(q.id)});$("generated").scrollIntoView({behavior:"smooth",block:"start"});});
 refreshStats();renderCategories();renderCatalog();
}
