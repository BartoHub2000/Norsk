function prepareCourseDraft(manifest,legacy,language){
 const info=manifest[language],isNo=language==='no';if(!['no','en'].includes(language)||!info||!Array.isArray(info.sentences)||info.sentences.length!==(isNo?1435:1730))throw Error('Niekompletna baza');
 if(info.sentences.some(r=>!Array.isArray(r)||r.length!==4||typeof r[1]!=='string'||!r[1].trim()||typeof r[3]!=='string'||!r[3].trim()))throw Error('Nieprawidłowe zdania');
 if(isNo&&legacy.d.slice(0,350).some((r,i)=>r[1].trim()!==info.sentences[i][1].trim()))throw Error('Chronione zdania różnią się od Norsk');
 const source=new Map();if(isNo)legacy.d.forEach((r,i)=>{if(!source.has(r[1]))source.set(r[1],legacy.w[i])});
 const d=info.sentences.map((r,i)=>isNo&&i<350?legacy.d[i].slice():r.slice());
 const w=d.map((r,i)=>isNo&&i<350?legacy.w[i]:isNo?source.get(r[1])||null:null);
 const a=isNo?legacy.a.filter(x=>x.from<=350).map(x=>({...x,segs:x.segs.slice(0,351-x.from)})):[];
 return {course:language,revision:isNo?'verbaking-no-1435':'verbaking-en-1730',status:'draft',d,w,a,protectedPrefix:isNo?350:0,candidateAudio:info.audio};
}
function validateReleaseCourse(course){
 if(!course||course.status!=='verified')throw Error('Materiał niezatwierdzony');
 if(!Array.isArray(course.d)||!Array.isArray(course.w)||course.w.length!==course.d.length||course.w.some(row=>!Array.isArray(row)||!row.length||row.some(w=>!Array.isArray(w)||w.length!==4||typeof w[1]!=='string'||!w[1].trim()||typeof w[2]!=='string'||!w[2].trim())))throw Error('Brak zweryfikowanego rozbioru słów');
 const audio=new Set();for(const x of course.a||[]){if(!x.f||!Number.isInteger(x.from)||!Array.isArray(x.segs))throw Error('Nieprawidłowe audio');let last=-1;for(let k=0;k<x.segs.length;k++){const [s,e]=x.segs[k],i=x.from-1+k;if(!Number.isFinite(s)||!Number.isFinite(e)||s<last||s<0||e<=s||i<0||i>=course.d.length||audio.has(i))throw Error('Nieprawidłowe granice nagrania');last=e;audio.add(i)}}if(audio.size!==course.d.length)throw Error('Brak nagrań');return true;
}
function migrateProtectedNorwegian(source,oldRows,newRows){
 if(!source||source.v!==2||!source.s||!source.u)throw Error('Nieprawidłowy zapis');
 if(oldRows.length<350||newRows.length<350||oldRows.slice(0,350).some((r,i)=>JSON.stringify(r)!==JSON.stringify(newRows[i])))throw Error('Pierwsze 350 zdań nie są identyczne');
 if(source.course&&source.course!=='no')throw Error('Nieprawidłowy język');
 if(Object.keys(source.s).some(i=>!/^\d+$/.test(i)||+i>=350)||Object.keys(source.u).some(u=>!/^\d+$/.test(u)||+u>=35))throw Error('Zapis obejmuje materiał od 351. zdania; wymagana osobna migracja');
 const out=JSON.parse(JSON.stringify(source)),ext=out.norsk20||{};
 if((ext.logs||[]).some(l=>l.i>=350)||Object.keys(ext.heard||{}).some(i=>+i>=350)||Object.keys(ext.positions||{}).some(u=>+u>=35)||Object.keys(ext.doneSteps||{}).some(u=>+u>=35))throw Error('Historia obejmuje zmieniony materiał');
 if(ext.session&&ext.session.ids.some(i=>i>=350))throw Error('Sesja obejmuje zmieniony materiał');
 if(ext.dailyPlans)for(const p of Object.values(ext.dailyPlans))if(p.units.some(u=>u>=35)||p.queue.some(i=>i>=350)||p.checked.some(i=>i>=350))throw Error('Plan obejmuje zmieniony materiał');
 delete ext.mixPosition;
 if(Array.isArray(ext.mixPacks))ext.mixPacks=ext.mixPacks.filter(u=>Number.isInteger(u)&&u>=0&&u<35);
 if(ext.mixPack>=35)delete ext.mixPack;
 if(ext.rangeStart>350||ext.rangeEnd>350){delete ext.rangeStart;delete ext.rangeEnd;if(out.set?.lpool==='range')out.set.lpool='all'}
 if(out.set?.lpool==='packs'&&!ext.mixPacks?.length)out.set.lpool='all';
 out.course='no';out.dataset='verbaking-no-1435';out.norsk20=ext;return out;
}
