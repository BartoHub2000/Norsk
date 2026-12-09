// Append a reviewed Language Island to a COPY of a course. Never changes the input.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(p,'utf8');
const makeLayout=new Function(read(path.join(root,'course-layout.js'))+'\nreturn createCourseLayout;')();
const validate=new Function(read(path.join(root,'course-import.js'))+'\nreturn validateReleaseCourse;')();
function appendIsland(base,island){
 validate(base);assert(['no','en'].includes(base.course));assert.equal(base.revision,base.course==='no'?'verbaking-no-1435':'verbaking-en-1730');
 const old=makeLayout(base.d.length,false,base.sections);
 assert.equal(old.sections[0].count,base.course==='no'?1435:1730);
 assert(island&&typeof island.id==='string'&&island.id!=='foundation'&&!old.sections.some(s=>s.id===island.id));
 assert(Array.isArray(island.d)&&island.d.length>0&&island.d.every(r=>Array.isArray(r)&&r.length===4&&r.every(x=>typeof x==='string')&&r[1].trim()&&r[3].trim()));
 validate({status:'verified',d:island.d,w:island.w,a:island.a});
 const names=new Set(base.a.map(a=>a.f));
 for(const a of island.a){assert(new RegExp('^courses/'+base.course+'/audio/a[0-9]+[.]wav$').test(a.f),'Use a unique course WAV path');assert(!names.has(a.f),'Duplicate audio path');names.add(a.f)}
 const out={...base,sections:[...old.sections.map(({id,title,count})=>({id,title,count})),{id:island.id,title:island.title,count:island.d.length}],d:[...base.d,...island.d],w:[...base.w,...island.w],a:[...base.a,...island.a.map(a=>({...a,from:a.from+base.d.length}))]};
 validate(out);const next=makeLayout(out.d.length,false,out.sections);
 for(let u=0;u<old.packCount;u++){assert.equal(next.packStart(u),old.packStart(u));assert.equal(next.packEnd(u),old.packEnd(u));assert.equal(next.groupOfPack(u),old.groupOfPack(u));}
 for(let i=0;i<base.d.length;i++)assert.equal(next.packOf(i),old.packOf(i));
 for(const key of ['d','w','a'])assert.equal(JSON.stringify(out[key].slice(0,base[key].length)),JSON.stringify(base[key]));
 return out;
}
module.exports=appendIsland;
if(require.main===module){
 const [courseFile,islandFile,outFile]=process.argv.slice(2);
 if(!courseFile||!islandFile||!outFile)throw Error('Usage: node tools/append-island.cjs course.json island.json output.json');
 const result=appendIsland(JSON.parse(read(courseFile)),JSON.parse(read(islandFile)));
 fs.writeFileSync(outFile,JSON.stringify(result)+'\n',{flag:'wx'});
 console.log('Prepared draft only. Add audio assets, run release checks and bump SW cache before deployment.');
}
