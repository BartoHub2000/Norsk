// Dictionary staging utilities. Never turn heuristic guesses into learned-word credits.
function mergeWordDraft(course, legacy, ...recordSets) {
 const result=course.w.slice(), provenance=Array(course.d.length).fill(null), errors=[];
 const norm=s=>s.normalize('NFC').trim();
 const exact=new Map();
 if(course.course==='no'&&legacy)legacy.d.forEach((r,i)=>{const key=norm(r[1]);if(!exact.has(key))exact.set(key,i)});
 for(let i=0;i<course.d.length;i++){
   const k=course.course==='no'&&i<350?i:exact.get(norm(course.d[i][1]));
   if(k!==undefined&&norm(legacy.d[k][1])===norm(course.d[i][1])&&legacy.w[k]?.length){result[i]=legacy.w[k];provenance[i]=i<350?'protected-legacy':'exact-legacy-match';}
 }
 for(const records of recordSets)for(const [id,rec] of Object.entries(records)){
   const i=Number(id)-1;if(!Number.isInteger(i)||i<0||i>=course.d.length||norm(rec.sentence)!==norm(course.d[i][1])){errors.push({id,reason:'sentence mismatch'});continue;}
   if(course.course==='no'&&i<350)continue;
   // Candidate records are not release vocabulary even if every field is populated.
   if(!['curated-v1','curated-reviewed','curated-context-review-v2','protected-legacy','exact-legacy-match','mapped-legacy-hash-match'].includes(rec.source)||rec.flags?.length){errors.push({id,reason:'unreviewed vocabulary candidates'});continue;}
   const surface=s=>s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
   if(!Array.isArray(rec.words)||surface(rec.sentence)!==surface(rec.words.map(w=>String(w?.[0]??'')).join(' '))){errors.push({id,reason:'surface coverage mismatch'});continue;}
   if(!Array.isArray(rec.words)||!rec.words.length||rec.words.some(w=>!Array.isArray(w)||w.length!==4||w.slice(0,3).some(s=>typeof s!=='string'||!s.trim())||typeof w[3]!=='string')){errors.push({id,reason:'invalid word data'});continue;}
   result[i]=rec.words;provenance[i]=rec.source||'curated';
 }
 const missing=provenance.flatMap((p,i)=>p?[]:[i+1]);
 return {w:result,provenance,missing,errors,ready:missing.length===0&&errors.length===0};
}
