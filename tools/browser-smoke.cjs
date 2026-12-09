const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.VK_CHROME?{executablePath:process.env.VK_CHROME}: {})});try{
const ctx=await browser.newContext({serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];
p.on('pageerror',e=>errors.push(String(e)));
for(const lang of ['no','en']){
await p.goto('http://127.0.0.1:8765/index.html?lang='+lang);
await p.waitForFunction(()=>document.querySelector('#nav')?.textContent.includes('Nauka'));
assert.equal(await p.evaluate(()=>window.APPDATA.course),lang);
assert.equal(await p.evaluate(()=>window.APPDATA.d.length),lang==='no'?1435:1730);
assert.equal((await p.locator('#top .brand').textContent()).replace(/\s+/g,''),'VerbaKing');
await p.evaluate(()=>{document.querySelector('#overlay').innerHTML=''});
await p.locator('[data-act="go:settings"]').click();
await p.waitForFunction(()=>document.querySelector('#main')?.textContent.includes('Język nauki'));
assert((await p.locator('#main').innerText()).includes('Synchronizacja online'));
const audio=await p.evaluate(async()=>{const a=window.APPDATA.a.find(x=>x.f.endsWith('.wav'));const b=await fetch(a.f);if(!b.ok)throw Error('audio HTTP '+b.status);const c=new AudioContext(),d=await c.decodeAudioData(await b.arrayBuffer());await c.close();return {duration:d.duration,end:a.segs.at(-1)[1]};});
assert(audio.duration+.01>=audio.end);
const snapshot=()=>p.evaluate(()=>JSON.stringify([S.s,S.u,S.wk,S.day,S.norsk20.logs]));
const before=await snapshot();
await p.locator('[data-act="auditopen"]').click();
await p.waitForFunction(()=>document.querySelector('#main')?.textContent.includes('Kontrola audio'));
const target=lang==='no'?351:1730;
await p.locator('#audit-number').fill(String(target));
await p.locator('[data-act="auditjump"]').click();
assert((await p.locator('#main').innerText()).includes('Zdanie '+target+' /'));
await p.locator('[data-act="auditplay"]').click();
await p.waitForFunction(()=>document.querySelector('#main')?.textContent.includes('Odsłuch zakończony'),{},{timeout:25000});
assert.equal(await snapshot(),before,'Audit changed learning progress');
await p.locator('[data-act="go:settings"]').last().click();
await p.waitForFunction(()=>document.querySelector('#main')?.textContent.includes('Język nauki'));
console.log(lang+' browser startup/settings/audio decode and non-credit audit PASS');
}
assert.deepEqual(errors,[]);
await ctx.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
