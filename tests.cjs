const assert=require("node:assert/strict");
const {CATEGORIES,QUESTS,filterQuests,emptyState,normalizeState,startQuest,toggleStep,finishQuest,stats,generateQuest}=require("./dist/app.js");
assert.equal(filterQuests("all").length,6);
for(const c of CATEGORIES)assert.ok(filterQuests(c.id).every(q=>q.category===c.id));
for(const c of CATEGORIES)for(const duration of [30,60,90,120])for(const budget of [0,500,1000,2000]){
 const q=generateQuest({location:"Москва, центр",category:c.id,duration,budget,people:1,interest:"photo"},"test");
 assert.equal(q.category,c.id);assert.equal(q.duration,duration);assert.equal(q.budget,budget);assert.ok(q.tasks[0].includes("Москва, центр"));assert.ok(q.tasks.length>=3);
 if(c.id==="food"&&budget===0)assert.ok(q.tasks[1].includes("Покупка не нужна"));
}
assert.throws(()=>generateQuest({location:"  "}));
let s=emptyState(),q=QUESTS[0],entry=startQuest(s,q);
assert.equal(finishQuest(entry),false);assert.equal(stats(s).xp,0);
for(let i=0;i<q.tasks.length;i++)assert.equal(toggleStep(entry,i,true),true);
assert.equal(toggleStep(entry,0,true),true);assert.equal(entry.checks.length,q.tasks.length);
assert.equal(finishQuest(entry),true);assert.equal(finishQuest(entry),false);assert.equal(toggleStep(entry,0,false),false);
assert.equal(stats(s).xp,q.xp);assert.equal(stats(s).complete,1);
assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(s))),s);
assert.equal(startQuest(s,q),entry);assert.equal(stats(s).xp,q.xp);
const malformed=normalizeState({entries:{broken:{},abc:{quest:{id:"abc",title:"x",xp:100,tasks:["x"]},checks:[99,0,0,"0"],completed:true}}});
assert.deepEqual(malformed.entries.abc.checks,[0]);assert.equal(stats(malformed).xp,100);
console.log("PASS: каталог, 80 комбинаций генератора, валидация, прогресс, XP, защита от повторной награды, сохранение.");
