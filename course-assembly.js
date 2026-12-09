// Assemble complete course candidates, but never activate unfinished vocabulary.
function assembleVerbaKing(manifest, legacy, audioIndex, sources) {
 const result={courses:{},report:{}};
 for(const lang of ['no','en']){
  const course=prepareCourseDraft(manifest,legacy,lang),sets=sources[lang]||[];
  const merged=mergeWordDraft(course,legacy,...sets);
  course.w=merged.w;
  const list=Array.isArray(audioIndex[lang])?audioIndex[lang]:audioIndex[lang]?.a;
  if(!Array.isArray(list))throw Error('Missing audio index '+lang);
  const added=list.map(({f,from,segs})=>({f,from,segs}));
  course.a=[...course.a,...added];
  const errors=merged.errors.slice();
  const audioIds=new Set();
  for(const entry of course.a){
   let last=-1;
   if(!entry.f||!Number.isInteger(entry.from)||!Array.isArray(entry.segs)){errors.push({reason:'Invalid audio record'});continue;}
   entry.segs.forEach((s,j)=>{const id=entry.from+j;if(!Array.isArray(s)||!Number.isFinite(s[0])||!Number.isFinite(s[1])||s[0]<last||s[0]<0||s[1]<=s[0]||id<1||id>course.d.length||audioIds.has(id))errors.push({id,reason:'Audio boundary or duplicate'});else{audioIds.add(id);last=s[1];}});
  }
  const missingAudio=course.d.flatMap((_,i)=>audioIds.has(i+1)?[]:[i+1]);
  if(lang==='no'){
   for(let i=0;i<350;i++)if(JSON.stringify(course.d[i])!==JSON.stringify(legacy.d[i])||JSON.stringify(course.w[i])!==JSON.stringify(legacy.w[i]))errors.push({id:i+1,reason:'Protected data changed'});
  }
  result.report[lang]={total:course.d.length,prepared:course.d.length-merged.missing.length,missingWords:merged.missing,missingAudio,errors,ready:merged.ready&&missingAudio.length===0&&errors.length===0};
  // Deliberately keep draft status. Human linguistic/audio QA and explicit release approval are separate.
  result.courses[lang]=course;
 }
 return result;
}
