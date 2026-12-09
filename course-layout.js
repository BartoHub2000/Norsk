// Append-only sections: each section owns its final partial pack and its groups.
// Global sentence, pack and group IDs of earlier sections never move.
function createCourseLayout(length,legacyMergedTail=false,sections=null){
 if(!Number.isSafeInteger(length)||length<1)throw Error('Nieprawidłowa liczba zdań');
 const defs=sections??[{id:'foundation',title:'Fundament',count:length}];
 if(!Array.isArray(defs)||!defs.length||defs[0]?.id!=='foundation')throw Error('Brak fundamentu');
 let offset=0,ps=[],pe=[],pg=[],gs=[],ge=[],gp=[],gq=[],si=[],ids=new Set(),ranges=[];
 for(const d of defs){
  if(!d||typeof d.id!=='string'||!/^[-a-z0-9]+$/.test(d.id)||ids.has(d.id)||typeof d.title!=='string'||!d.title.trim()||!Number.isSafeInteger(d.count)||d.count<1)throw Error('Nieprawidłowa sekcja');
  ids.add(d.id);const start=offset,firstPack=ps.length,firstGroup=gs.length;
  const n=legacyMergedTail&&defs.length===1&&d.count%10===1&&d.count>10?Math.floor(d.count/10):Math.ceil(d.count/10);
  for(let j=0;j<n;j++){let p=ps.length;if(j%10===0){gs.push(start+j*10);gp.push(p);si.push(ranges.length)}ps.push(start+j*10);pe.push(j===n-1?start+d.count:Math.min(start+d.count,start+(j+1)*10));pg.push(gs.length-1);if(j%10===9||j===n-1){ge.push(pe[p]);gq.push(p+1)}}
  offset+=d.count;ranges.push(Object.freeze({id:d.id,title:d.title,count:d.count,start,end:offset,firstPack,lastPack:ps.length,firstGroup,lastGroup:gs.length}));
 }
 if(offset!==length)throw Error('Sekcje nie obejmują całej bazy');
 const access=(a,i)=>{if(!Number.isSafeInteger(i)||i<0||i>=a.length)throw Error('Nieprawidłowy indeks materiału');return a[i]};
 const packOf=i=>{if(!Number.isSafeInteger(i)||i<0||i>=length)throw Error('Nieprawidłowe zdanie');let lo=0,hi=pe.length-1;while(lo<hi){let m=(lo+hi)>>1;if(i<pe[m])hi=m;else lo=m+1}return lo};
 return Object.freeze({length,packCount:ps.length,groupCount:gs.length,sections:Object.freeze(ranges),packStart:u=>access(ps,u),packEnd:u=>access(pe,u),packOf,groupOfPack:u=>access(pg,u),groupStart:g=>access(gs,g),groupEnd:g=>access(ge,g),groupFirstPack:g=>access(gp,g),groupLastPack:g=>access(gq,g),sectionOfGroup:g=>access(si,g)});
}
