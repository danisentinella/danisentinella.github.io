(() => {
  const body=document.body;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small=matchMedia('(max-width: 700px)');
  const cta=document.querySelector('.floating-cta');
  let shape='pill';
  try { shape=localStorage.getItem('sentinella-cta-shape') || shape; } catch {}
  const setShape=value=>{
    body.dataset.ctaShape=value;
    document.querySelectorAll('[data-cta-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ctaChoice===value)));
    try {localStorage.setItem('sentinella-cta-shape',value);} catch {}
  };
  setShape(body.dataset.approved==='true'?'pill':shape==='circle'?'circle':'pill');
  document.querySelectorAll('[data-cta-choice]').forEach(b=>b.addEventListener('click',()=>setShape(b.dataset.ctaChoice)));
  if(cta){
    const slot=document.querySelector('.mobile-cta-slot');
    let x=innerWidth*.65,y=innerHeight*.72,vx=120,vy=-90,last=0,hovered=false,focused=false,frame;
    const onLayout=()=>{if(small.matches&&slot)slot.append(cta);else body.append(cta);};
    onLayout();small.addEventListener('change',onLayout);
    cta.addEventListener('pointerenter',()=>{hovered=true;});
    cta.addEventListener('pointerleave',()=>{hovered=false;});
    cta.addEventListener('focus',()=>{focused=true;});
    cta.addEventListener('blur',()=>{focused=false;});
    function tick(time){
      const dt=Math.min((time-(last||time))/1000,.04);last=time;
      if(!small.matches){
        const top=(document.querySelector('.review-bar')?.getBoundingClientRect().bottom||0)+12;
        const maxX=Math.max(12,innerWidth-cta.offsetWidth-12),maxY=Math.max(top,innerHeight-cta.offsetHeight-12);
        if(!hovered&&!focused&&!reduced&&!document.hidden){x+=vx*dt;y+=vy*dt;}
        if(x<12){x=12;vx=Math.abs(vx);}if(x>maxX){x=maxX;vx=-Math.abs(vx);}
        if(y<top){y=top;vy=Math.abs(vy);}if(y>maxY){y=maxY;vy=-Math.abs(vy);}
        cta.style.transform=`translate3d(${x}px,${y}px,0)`;
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});
  }
  const experience=document.querySelector('.experience-list');
  if(experience){
    const items=[...experience.querySelectorAll('.experience-item')];
    items.forEach((item,i)=>item.style.setProperty('--experience-delay',`${i*160}ms`));
    const show=()=>items.forEach(i=>i.classList.add('is-visible'));
    if(reduced||!('IntersectionObserver'in window))show();
    else{
      const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){show();observer.disconnect();}},{threshold:.1});
      observer.observe(experience);
    }
  }
  const preview=document.querySelector('.hover-preview');
  if(preview){
    const words=[...document.querySelectorAll('.peek-word')];let active;
    const hide=()=>{preview.hidden=true;words.forEach(w=>w.setAttribute('aria-expanded','false'));active=null;};
    const show=word=>{
      active=word;preview.querySelector('img').src=word.dataset.previewSrc;preview.querySelector('p').textContent=word.dataset.previewCaption;
      preview.hidden=false;words.forEach(w=>w.setAttribute('aria-expanded',String(w===word)));
      const r=word.getBoundingClientRect(),width=preview.offsetWidth,height=preview.offsetHeight;
      const left=Math.max(12,Math.min(innerWidth-width-12,r.left+r.width/2-width/2));
      const top=r.top-height-12>12?r.top-height-12:Math.min(innerHeight-height-12,r.bottom+12);
      preview.style.left=`${left}px`;preview.style.top=`${Math.max(12,top)}px`;
    };
    words.forEach(word=>{
      word.addEventListener('pointerenter',()=>show(word));
      word.addEventListener('pointerleave',()=>{if(document.activeElement!==word)hide();});
      word.addEventListener('focus',()=>show(word));
      word.addEventListener('blur',hide);
      word.addEventListener('click',()=>show(word));
    });
    addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
    addEventListener('click',e=>{if(!e.target.closest('.peek-word'))hide();});
    const reposition=()=>{if(active&&document.activeElement===active)show(active);else hide();};
    addEventListener('scroll',reposition,{passive:true});addEventListener('resize',reposition);
  }
})();
