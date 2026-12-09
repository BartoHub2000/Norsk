// Load a fully validated course, then the common engine.
// Development never activates provisional audio or dictionary data.
(async()=>{
 const legacy=window.APPDATA;window.LEGACY_APPDATA=legacy;
 const url=new URL(location.href);let requested=url.searchParams.get('lang');if(!requested)try{requested=localStorage.getItem('verbaking3.dev.language')}catch(e){}
 const lang=requested==='en'?'en':'no';
 try{
  const res=await fetch('courses/'+lang+'/data.json',{cache:'no-store'});
  if(!res.ok)throw Error('Brak zatwierdzonych danych kursu');
  const course=await res.json();if(course.course!==lang)throw Error('Nieprawidłowy język danych');
  validateReleaseCourse(course);
  if(lang==='no'&&(course.d.length!==1435||legacy.d.slice(0,350).some((r,i)=>JSON.stringify(r)!==JSON.stringify(course.d[i]))))throw Error('Chronione zdania różnią się od Norsk');
  if(lang==='en'&&course.d.length!==1730)throw Error('Niepełny kurs angielski');
  window.APPDATA=course;
 }catch(e){
  if(lang==='en'){const main=document.querySelector('#main');main.textContent='Kurs angielski nie jest jeszcze gotowy do testu. Nagrania i rozbiór słów wymagają zatwierdzenia.';const back=document.createElement('a');back.href='?lang=no';back.textContent='Wróć do norweskiego';back.className='btn secondary';main.append(back);return}
  window.APPDATA=legacy;
 }
 try{localStorage.setItem('verbaking3.dev.language',lang)}catch(e){}
 const load=src=>new Promise((resolve,reject)=>{let script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.body.appendChild(script)});
 try{await load('course-config.js');await load('app.js')}catch(e){document.querySelector('#main').textContent='Nie udało się uruchomić wersji rozwojowej.';console.error(e)}
})();
