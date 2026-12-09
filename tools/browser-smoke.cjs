const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.VK_CHROME?{executablePath:process.env.VK_CHROME}: {})});try{
const ctx=await browser.newContext({serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[],cloudRequests=[];
p.on('pageerror',e=>errors.push(String(e)));
p.on('request',r=>{if(r.url().includes('.supabase.co/'))cloudRequests.push(r.url())});
p.on('dialog',d=>d.accept());
const ready=()=>p.waitForFunction(()=>document.querySelector('#nav')?.textContent.includes('Nauka'));
const clear=()=>p.evaluate(()=>{document.querySelector('#overlay').innerHTML='';modalQueue=[]});
const settings=async()=>{await clear();await p.locator('[data-act="go:settings"]').click();await p.waitForFunction(()=>document.querySelector('#main')?.textContent.includes('Tryb deweloperski'))};
const persisted=()=>p.evaluate(()=>JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
for(const lang of ['no','en']){
await p.goto('http://127.0.0.1:8765/index.html?lang='+lang);
await ready();assert.equal(await p.evaluate(()=>DEV_MODE),false);
assert.equal(await p.evaluate(()=>window.APPDATA.d.length),lang==='no'?1435:1730);
assert.equal((await p.locator('#top .brand').textContent()).replace(/\s+/g,''),'VerbaKing');
await settings();
const before=await persisted();
await p.locator('[data-act="devtoggle"]').click();
await p.waitForURL(/dev=1/);await ready();
assert.equal(await p.evaluate(()=>DEV_MODE),true);
assert.equal(await p.locator('#dev-banner').isVisible(),true);
assert.equal(await p.evaluate(()=>mixPoolIds().length),lang==='no'?1435:1730);
await clear();
await p.locator('[data-act="go:learn"]').click();
assert.equal(await p.locator('#main [data-act^="group:"]').count(),lang==='no'?15:18);
assert.equal(await p.locator('#main [data-act="section:0"]').count(),0);
const last=await p.evaluate(()=>PACK_COUNT-1),group=await p.evaluate(()=>groupOfPack(PACK_COUNT-1));
await p.locator('[data-act="group:'+group+'"]').click();
await p.locator('[data-act="unit:'+last+'"]').click();
await p.waitForFunction(()=>view==='unit'&&unit===PACK_COUNT-1);
await clear();
const i=await p.evaluate(()=>D.length-1);
await p.locator('button[data-act="audio:'+i+'"]').click();
await p.waitForFunction(()=>playingId===D.length-1&&!A.paused,{},{timeout:20000});
await p.waitForFunction(()=>playingId===-1,{},{timeout:20000});
await clear();
await p.locator('[data-act="step:rec"]').click();
await p.locator('[data-act="test:unit"]').click();
await clear();
await p.locator('[data-act="reveal"]').click();
await p.locator('[data-act="grade:5"]').click();
await p.waitForFunction(()=>Object.values(S.s).some(s=>s.r===5));
// The dictionary searches all contextual glosses, not only the first.
await clear();
await p.locator('[data-act="go:dict"]').click();
const targetWord=lang==='no'?'ta':'take';
const targetGloss=lang==='no'?'podjąć (decyzję)':'przyjmować (płatność)';
await p.locator('#query').fill(targetGloss);
await p.locator('[data-act="word:'+targetWord+'"]').click();
assert((await p.locator('#main').textContent()).includes(targetGloss));
assert.equal(await p.evaluate(w=>wordMap.get(w).meanings.size,targetWord),lang==='no'?6:20);
// Voluntary reviews are oldest-first. Scheduled FSRS dates remain untouched.
const reviewCheck=await p.evaluate(()=>{
 const backup={s:S.s,logs:S.norsk20.logs,started,scores};try{
 const today=dateNum();S.s={};scores={};started=new Set([0,1,2,3,4]);S.norsk20.logs=[];
 for(let i=0;i<50;i++){scores[i]=5;S.s[i]={r:5,mem:{st:10,df:5,last:today-1,due:today+10}};S.norsk20.logs.push({i,at:Date.now()-(50-i)*86400000});}
 S.s[49].mem.due=today;const before=JSON.stringify(S.s);const rotation=reinforcementIds(),due=dueIds();const early=scheduleReview(S.s[0].mem,5,5,false,false,'mastered',today);
 return {rotation:rotation.length===40&&rotation[0]===0&&rotation[39]===39,due:due.length===1&&due[0]===49,noMutation:JSON.stringify(S.s)===before,earlyUnchanged:early.m.due===S.s[0].mem.due};
 }finally{S.s=backup.s;S.norsk20.logs=backup.logs;started=backup.started;scores=backup.scores;}
});assert.deepEqual(reviewCheck,{rotation:true,due:true,noMutation:true,earlyUnchanged:true});
assert.equal(await persisted(),before,'Developer mode modified persistent data');
assert.equal(cloudRequests.length,0,'Unexpected cloud request in test');
await settings();
await p.locator('#main [data-act="devtoggle"]').click();
await p.waitForURL(u=>!u.searchParams.has('dev'));await ready();
assert.equal(await p.evaluate(()=>DEV_MODE),false);
assert.equal(await p.evaluate(()=>Object.keys(S.s).length),0);
console.log(lang+' developer mode last pack, playback, recall, dictionary, review rotation, storage isolation and exit PASS');
}
assert.deepEqual(errors,[]);
await ctx.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
