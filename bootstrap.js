// Load a fully validated course, then the common engine.
// Development never activates provisional audio or dictionary data.
(async()=>{
 const legacy=window.APPDATA;window.LEGACY_APPDATA=legacy;
 const url=new URL(location.href);let requested=url.searchParams.get('lang');if(!requested)try{requested=localStorage.getItem('verbaking3.language')}catch(e){}
 const lang=requested==='en'?'en':'no';
 try{
  const res=await fetch('courses/'+lang+'/data.json',{cache:'default'});
  if(!res.ok)throw Error('Brak zatwierdzonych danych kursu');
  const course=await res.json();if(course.course!==lang)throw Error('Nieprawidłowy język danych');
  validateReleaseCourse(course);
  const expected=lang==='no'?1435:1730;const sectionLayout=createCourseLayout(course.d.length,false,course.sections);if(sectionLayout.sections[0].count!==expected||course.revision!==(lang==='no'?'verbaking-no-1435':'verbaking-en-1730'))throw Error('Nieprawidłowy fundament lub identyfikator zapisu');
  if(lang==='no'&&(legacy.d.slice(0,350).some((r,i)=>JSON.stringify(r)!==JSON.stringify(course.d[i])||JSON.stringify(legacy.w[i])!==JSON.stringify(course.w[i]))))throw Error('Chronione zdania różnią się od Norsk');
  
  window.APPDATA=course;
 }catch(e){
  const main=document.querySelector('#main');main.textContent='Nie można wczytać zweryfikowanego kursu. Sprawdź połączenie z internetem i odśwież aplikację. Twój postęp jest bezpieczny.';const back=document.createElement('a');back.href='?lang='+ (lang==='en'?'no':'en');back.textContent='Otwórz drugi kurs';back.className='btn secondary';main.append(back);console.error(e);return;
 }
 try{if(url.searchParams.get('dev')!=='1')localStorage.setItem('verbaking3.language',lang)}catch(e){}
 const load=src=>new Promise((resolve,reject)=>{let script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.body.appendChild(script)});
 try{await load('course-config.js');await load('app.js')}catch(e){document.querySelector('#main').textContent='Nie udało się uruchomić aplikacji.';console.error(e)}
})();
