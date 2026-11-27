(() => {
  const screen=document.querySelector('.bsod-intro');
  if(!screen)return;
  const body=document.body,skip=screen.querySelector('.bsod-skip'),actions=screen.querySelector('.bsod-actions'),signature=screen.querySelector('.bsod-signature');
  const spans=[...screen.querySelectorAll('.bsod-type')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active=false,generation=0,oldOverflow='',oldFocus,background=[],startTimer,fallback;
  const finish=()=>{
    if(!active)return;
    for(const s of spans){s.textContent=s.dataset.copy;s.classList.remove('is-typing');}
    screen.dataset.state='ready';body.dataset.introState='ready';
    actions.hidden=false;skip.hidden=false;signature.hidden=false;
    screen.querySelectorAll('.bsod-contacts a').forEach(a=>a.removeAttribute('tabindex'));
    clearTimeout(fallback);
  };
  function close(destination){
    if(!active)return;
    active=false;generation++;clearTimeout(fallback);
    body.dataset.introState='closed';screen.dataset.state='closed';screen.classList.add('is-closing');
    body.classList.remove('bsod-active');body.style.overflow=oldOverflow;
    background.forEach(([el,wasInert])=>{el.inert=wasInert;});background=[];
    window.dispatchEvent(new CustomEvent('portfolio:intro-closed'));
    setTimeout(()=>{
      screen.hidden=true;screen.classList.remove('is-closing');
      if(destination==='work')document.getElementById('work')?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
      else oldFocus?.focus?.({preventScroll:true});
    },reduced?0:240);
  }
  function begin(){
    clearTimeout(startTimer);
    if(active)return;
    active=true;generation++;
    screen.hidden=false;screen.classList.remove('is-closing');screen.dataset.state='ready';body.dataset.introState='ready';body.classList.add('bsod-active');
    oldFocus=document.activeElement;oldOverflow=body.style.overflow;body.style.overflow='hidden';
    background=[...body.children].filter(el=>el!==screen&&el.tagName!=='SCRIPT').map(el=>[el,el.inert]);
    background.forEach(([el])=>{el.inert=true;});
    spans.forEach(s=>{s.textContent='';s.classList.remove('is-typing');});
    skip.hidden=true;actions.hidden=true;signature.hidden=true;
    screen.querySelectorAll('.bsod-contacts a').forEach(a=>a.setAttribute('tabindex','-1'));
    screen.scrollTop=0;screen.focus({preventScroll:true});
    finish();
    const stop=screen.querySelector('.bsod-stop');
    if(reduced||!stop)return;
    const token=generation,text=stop.dataset.copy;
    let started;
    stop.textContent='';stop.classList.add('is-typing');
    screen.dataset.state='typing';body.dataset.introState='typing';
    const typeStop=now=>{
      if(!active||token!==generation)return;
      started??=now;
      const count=Math.min(text.length,Math.floor((now-started)*.035));
      stop.textContent=text.slice(0,count);
      if(count<text.length)requestAnimationFrame(typeStop);
      else{stop.classList.remove('is-typing');screen.dataset.state='ready';body.dataset.introState='ready';}
    };
    requestAnimationFrame(typeStop);
  }
  skip.addEventListener('click',()=>close());
  screen.querySelector('.bsod-inspect').addEventListener('click',e=>{e.preventDefault();close('work');});
  screen.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();close();return;}
    if(e.key!=='Tab')return;
    const focusable=[...screen.querySelectorAll('button:not([hidden]),a:not([tabindex="-1"])')].filter(el=>!el.closest('[hidden]'));
    if(!focusable.length){e.preventDefault();return;}
    const first=focusable[0],last=focusable[focusable.length-1];
    if(e.shiftKey&&(document.activeElement===first||document.activeElement===screen)){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===screen)){e.preventDefault();first.focus();}
  });
  document.querySelector('.replay-entry')?.addEventListener('click',()=>{window.scrollTo({top:0,behavior:'instant'});begin();});
  // Only a browser refresh starts the intro; links and history return directly.
  const navigation=performance.getEntriesByType('navigation')[0];
  if(navigation?.type==='reload'){
    body.dataset.introState='glimpse';
    requestAnimationFrame(()=>requestAnimationFrame(()=>{startTimer=setTimeout(begin,450);}));
  }else{
    screen.hidden=true;
    body.dataset.introState='closed';
    window.dispatchEvent(new CustomEvent('portfolio:intro-closed'));
  }
  addEventListener('pagehide',()=>{clearTimeout(startTimer);});
  addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    clearTimeout(startTimer);
    if(active)close();
    screen.hidden=true;
    body.dataset.introState='closed';
  });
})();
