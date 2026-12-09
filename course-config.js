// Shared course definitions. Keep Norwegian ranks and thresholds unchanged.
// The new course payloads are staged separately and must pass validation before activation.
const COURSE_DEFINITIONS=Object.freeze({
 no:Object.freeze({id:'no',label:'Norweski',locale:'nb-NO',inLanguage:'po norwesku',planTitle:'Dagens plan',congrats:'Godt jobbet! · Dobra robota!',defaultProfile:'Profil wikinga',ranks:['Nykommer','Lærling','Utforsker','Kriger','Høvding','Konge'],rankPics:Array.from({length:6},(_,i)=>'ranks/'+i+'.png'),limits:[0,500,1500,3000,6000,10000],newLength:1435,legacyLength:1201,protectedPrefix:350}),
 en:Object.freeze({id:'en',label:'American English',locale:'en-US',inLanguage:'po angielsku',planTitle:'Today’s plan',congrats:'Well done! · Dobra robota!',defaultProfile:'Profil ucznia',ranks:['Rookie','Beginner','Intermediate','Master','Grandmaster','King'],rankPics:Array.from({length:6},(_,i)=>'ranks-en/'+i+'.png'),limits:[0,500,1500,3000,6000,10000],newLength:1730,protectedPrefix:0})
});
const COURSE=COURSE_DEFINITIONS[window.APPDATA.course||'no'];
if(!COURSE)throw Error('Nieznany kurs');
const COURSE_REVISION=window.APPDATA.revision||'norsk-legacy-1201';
const COURSE_LAYOUT=createCourseLayout(window.APPDATA.d.length,COURSE_REVISION==='norsk-legacy-1201',window.APPDATA.sections);
const PACK_COUNT=COURSE_LAYOUT.packCount,GROUP_COUNT=COURSE_LAYOUT.groupCount,packOf=COURSE_LAYOUT.packOf,packEnd=COURSE_LAYOUT.packEnd,groupEnd=COURSE_LAYOUT.groupEnd,packStart=COURSE_LAYOUT.packStart,groupOfPack=COURSE_LAYOUT.groupOfPack,groupStart=COURSE_LAYOUT.groupStart,groupFirstPack=COURSE_LAYOUT.groupFirstPack,groupLastPack=COURSE_LAYOUT.groupLastPack,sectionOfGroup=COURSE_LAYOUT.sectionOfGroup,SECTIONS=COURSE_LAYOUT.sections,FOUNDATION_LENGTH=SECTIONS[0].count,FOUNDATION_GROUP_COUNT=SECTIONS[0].lastGroup;
const DEV_MODE=new URL(location.href).searchParams.get('dev')==='1'; // Ephemeral local testing; never sync.
const STORAGE_PREFIX=(DEV_MODE?'verbaking3.test.':'verbaking3.')+COURSE.id+'.'+COURSE_REVISION;
