// Course-independent pack and group layout. Legacy Norsk v2 kept 120 packs for 1201 sentences.
function createCourseLayout(length,legacyMergedTail=false){
 if(!Number.isSafeInteger(length)||length<1)throw Error('Nieprawidłowa liczba zdań');
 const packCount=legacyMergedTail&&length%10===1&&length>10?Math.floor(length/10):Math.ceil(length/10);
 const groupCount=Math.ceil(packCount/10);
 const packEnd=u=>{if(!Number.isSafeInteger(u)||u<0||u>=packCount)throw Error('Nieprawidłowa paczka');return u===packCount-1?length:Math.min(length,(u+1)*10)};
 const packOf=i=>{if(!Number.isSafeInteger(i)||i<0||i>=length)throw Error('Nieprawidłowe zdanie');return Math.min(packCount-1,Math.floor(i/10))};
 const groupEnd=g=>packEnd(Math.min(packCount-1,g*10+9));
 return Object.freeze({length,packCount,groupCount,packEnd,packOf,groupEnd});
}
