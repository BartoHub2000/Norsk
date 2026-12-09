// Run in a local checkout: node tools/assemble-courses.cjs /path/course-manifests.json /path/audio-index.json
// Writes an audit and draft course payloads OUTSIDE courses/no and courses/en, never activates them.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),args=process.argv.slice(2);
if(args.length!==2){console.error('Usage: node tools/assemble-courses.cjs course-manifests.json audio-index.json');process.exit(2);}
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const legacyWindow={};vm.runInNewContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),{window:legacyWindow},{timeout:20000});
const code=['course-import.js','word-draft.js','course-assembly.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
const list={"no":["staging/words-no-0351-0450-curated.json","staging/words-no-0451-0550-curated.json","staging/words-no-legacy.json","staging/words-no-mapped-tail.json","staging/words-no-reviewed-bulk.json"],"en":["staging/words-en-0001-0100.json","staging/words-en-0101-0200.json","staging/words-en-0201-0300.json","staging/words-en-0302-0400-reviewed.json","staging/words-en-reviewed-bulk.json"]};
const sourceSets=Object.fromEntries(Object.entries(list).map(([lang,files])=>[lang,files.map(p=>read(path.join(root,p)))]));
const audioRaw=read(args[1]), audio=audioRaw.courses||audioRaw;
const result=new Function(code+'\nreturn assembleVerbaKing(arguments[0],arguments[1],arguments[2],arguments[3]);')(read(args[0]),legacyWindow.APPDATA,audio,sourceSets);
const out=path.join(root,'staging','assembled');fs.mkdirSync(out,{recursive:true});
for(const lang of ['no','en'])fs.writeFileSync(path.join(out,lang+'.draft.json'),JSON.stringify(result.courses[lang]));
fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify(result.report,null,2));
for(const [lang,r] of Object.entries(result.report))console.log(lang+': '+r.prepared+'/'+r.total+' vocabulary; '+r.missingAudio.length+' missing audio; '+r.errors.length+' errors; ready='+r.ready);
if(Object.values(result.report).some(x=>!x.ready))process.exitCode=1;
