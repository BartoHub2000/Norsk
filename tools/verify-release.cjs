// Run from the repository root: node tools/verify-release.cjs
// No writes to production or personal data.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const box={window:{}};vm.runInNewContext(read('data.js'),box);
const legacy=box.window.APPDATA;
const validate=new Function(read('course-import.js')+'\nreturn {validateReleaseCourse,migrateProtectedNorwegian};')();
const makeLayout=new Function(read('course-layout.js')+'\nreturn createCourseLayout;')();
const norm=s=>s.normalize('NFC').trim(),surface=s=>s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function wav(p){
 const b=fs.readFileSync(p);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WAVE');let fmt,bytes;
 for(let i=12;i+8<=b.length;){const n=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4);assert(i+8+n<=b.length);if(tag==='fmt ')fmt=b.subarray(i+8,i+8+n);if(tag==='data')bytes=n;i+=8+n+(n%2);}
 assert(fmt&&Number.isInteger(bytes));assert.equal(fmt.readUInt16LE(0),1);assert.equal(fmt.readUInt16LE(2),1);assert.equal(fmt.readUInt32LE(4),44100);assert.equal(fmt.readUInt16LE(14),16);return bytes/88200;
}
for(const [lang,n] of [['no',1435],['en',1730]]){
 const c=json('courses/'+lang+'/data.json'),source=json('staging/source-sentences-'+lang+'.json');
 assert.equal(c.course,lang);const layout=makeLayout(c.d.length,false,c.sections);assert.equal(layout.sections[0].count,n);assert.equal(source.length,n);assert.equal(c.revision,lang==='no'?'verbaking-no-1435':'verbaking-en-1730');assert(validate.validateReleaseCourse(c));
 for(let i=0;i<c.d.length;i++){if(i<n){assert.equal(source[i][0],i+1);assert.equal(norm(source[i][1]),norm(c.d[i][1]));}assert(c.d[i][3].trim());if(lang==='no'&&i<350){assert.equal(JSON.stringify(c.d[i]),JSON.stringify(legacy.d[i]));assert.equal(JSON.stringify(c.w[i]),JSON.stringify(legacy.w[i]));}else assert.equal(surface(c.d[i][1]),surface(c.w[i].map(x=>x[0]).join(' ')));}
 let files=new Set();for(const a of c.a){assert(!files.has(a.f));files.add(a.f);const p=path.resolve(root,a.f);assert(p.startsWith(root+path.sep));assert(fs.existsSync(p),a.f);if(a.f.endsWith('.wav'))assert(a.segs.at(-1)[1]<=wav(p)+.00002,a.f);}
 if(lang==='no'){const old={v:2,s:{349:{r:5}},u:{34:1},m:{word:'note'},wk:{word:9},day:{},norsk20:{logs:[{i:349}],mixPosition:{pos:99}}};const m=validate.migrateProtectedNorwegian(old,legacy.d,c.d);assert.equal(JSON.stringify(m.s),JSON.stringify(old.s));assert.equal(JSON.stringify(m.m),JSON.stringify(old.m));assert.equal(JSON.stringify(m.wk),JSON.stringify(old.wk));assert(!m.norsk20.mixPosition);}
 console.log(lang+': '+c.d.length+' sentences; '+c.w.reduce((s,x)=>s+x.length,0)+' word rows; '+files.size+' audio files; PASS');
}
for(const n of [1435,1730]){
 const a=makeLayout(n),b=makeLayout(n+17,false,[{id:'foundation',title:'Fundament',count:n},{id:'test-island',title:'Test',count:17}]);
 assert.equal(b.sections[1].firstPack,a.packCount);
 for(let u=0;u<a.packCount;u++){assert.equal(a.packStart(u),b.packStart(u));assert.equal(a.packEnd(u),b.packEnd(u));assert.equal(a.groupOfPack(u),b.groupOfPack(u));}
 for(let i=0;i<n;i++)assert.equal(a.packOf(i),b.packOf(i));
 for(let g=0;g<a.groupCount;g++){assert.equal(a.groupStart(g),b.groupStart(g));assert.equal(a.groupEnd(g),b.groupEnd(g));}
 assert.equal(b.packStart(a.packCount),n);assert.equal(b.packEnd(a.packCount+1),n+17);assert.equal(b.packOf(n),a.packCount);
}
const appendIsland=require('./append-island.cjs');
for(const lang of ['no','en']){
 const base=json('courses/'+lang+'/data.json');
 const island={id:'synthetic-island',title:'Test',d:[['','Example.','','Przykład.']],w:[[['Example.','example','przykład','']]],a:[{f:'courses/'+lang+'/audio/a999999.wav',from:1,segs:[[0,1]]}]};
 const result=appendIsland(base,island);assert.equal(result.d.length,base.d.length+1);assert.equal(result.a.at(-1).from,base.d.length+1);assert.equal(result.revision,base.revision);
 assert.equal(JSON.stringify(result.d.slice(0,base.d.length)),JSON.stringify(base.d));assert.equal(JSON.stringify(result.w.slice(0,base.w.length)),JSON.stringify(base.w));assert.equal(JSON.stringify(result.a.slice(0,base.a.length)),JSON.stringify(base.a));
 assert.throws(()=>appendIsland(result,island));
}
console.log('Append-only section layout and island assembly PASS');
for(const p of ['icon-192.png','icon-512.png','apple-touch-icon.png','verbaking-logo.png',...Array.from({length:6},(_,i)=>'ranks-en/'+i+'.png')])assert(fs.existsSync(path.join(root,p)),p);
console.log('Structural release preflight PASS. Browser, audio listening and live sync tests remain.');
