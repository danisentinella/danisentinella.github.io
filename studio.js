(() => {
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = (key, value) => { try { localStorage.setItem('sentinella-' + key, value); } catch {} };
  const read = key => { try { return localStorage.getItem('sentinella-' + key); } catch { return null; } };
  if (read('revision') !== '4') {
    store('mark','3');store('split','70');store('revision','4');
  }
  const controls = [
    { key:'mark', attr:'markChoice', allowed:['1','2','3','4'] },
    { key:'surface', attr:'surfaceChoice', allowed:['framed','plain'] },
    { key:'split', attr:'splitChoice', allowed:['60','70'] }
  ];
  const apply = (control, value, persist = true) => {
    body.dataset[control.key] = value;
    for (const button of document.querySelectorAll(`[data-${control.key === 'mark' ? 'mark' : control.key}-choice]`)) {
      button.setAttribute('aria-pressed', String(button.dataset[control.attr] === value));
    }
    if (persist) store(control.key,value);
  };
  for (const control of controls) {
    const saved = body.dataset.approved === 'true' ? body.dataset[control.key] : read(control.key);
    const explicitWhite = location.pathname.endsWith('/option-b.html') && control.key === 'surface';
    apply(control, explicitWhite ? 'plain' : control.allowed.includes(saved) ? saved : body.dataset[control.key], false);
    for (const button of document.querySelectorAll(`[data-${control.key}-choice]`)) {
      button.addEventListener('click', () => apply(control,button.dataset[control.attr]));
    }
  }
  const targets = [];
  const add = (selector, delay = 0) => {
    document.querySelectorAll(selector).forEach((el,i) => {
      el.classList.add('reveal-target');el.style.setProperty('--reveal-delay',`${delay + (selector === '.work-card' ? i % 2 * 80 : i * 90)}ms`);targets.push(el);
    });
  };
  add('.hero-line');add('.intro-copy',260);add('.intro-message>.text-link',340);add('.intro-bottom',410);
  add('.work>.section-heading',150);add('.work-card',100);add('.about-title');add('.about-copy',100);add('.about-row');
  const showAll = () => targets.forEach(el => el.classList.add('is-visible'));
  let observer;
  function reveal() {
    if (reduced || !('IntersectionObserver' in window)) { showAll(); return; }
    observer?.disconnect();
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');observer.unobserve(entry.target);
      }
    },{threshold:0.06,rootMargin:'0px 0px -20px 0px'});
    targets.forEach(el => observer.observe(el));
  }
  const loader = document.querySelector('.entry-loader');
  let running = false;
  async function entry() {
    if (running) return;
    if (!loader || reduced) { reveal();return; }
    running = true;
    const word = loader.querySelector('.entry-wordmark');
    loader.hidden = false;loader.classList.remove('is-leaving');word.style.opacity='1';
    targets.forEach(el=>el.classList.remove('is-visible'));
    const animations = [];
    try {
      // The lettering assembles, then travels to its real header position.
      const box=word.getBoundingClientRect();
      word.style.left=`${(innerWidth-box.width)/2}px`;word.style.top=`${(innerHeight-box.height)/2}px`;
      for (const [i,letter] of [...word.children].entries()) {
        animations.push(letter.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}],{duration:360,delay:i*28,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}));
      }
      await Promise.all(animations.map(a=>a.finished));
      const from=word.getBoundingClientRect(),to=document.querySelector('.wordmark').getBoundingClientRect();
      loader.classList.add('is-leaving');
      const move=word.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${to.left-from.left}px,${to.top-from.top}px) scale(${to.width/from.width})`,opacity:0}],{duration:520,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'});
      await move.finished;
      move.cancel();animations.forEach(a=>a.cancel());
    } catch {} finally { loader.hidden=true;running=false;reveal(); }
  }
  if (!reduced) body.classList.add('motion-ready');
  // A safety exit keeps all content readable even if animation support fails.
  setTimeout(()=>{if(running){loader.hidden=true;running=false;showAll();}},2800);
  if (document.querySelector('.bsod-intro')) {
    showAll();
    window.addEventListener('portfolio:intro-closed',()=>{
      targets.forEach(el=>el.classList.remove('is-visible'));
      requestAnimationFrame(reveal);
    });
  } else if (document.fonts) Promise.race([document.fonts.load('italic 60px "Instrument Serif"'),new Promise(resolve=>setTimeout(resolve,600))]).finally(entry);
  else entry();
  document.querySelector('.replay-entry')?.addEventListener('click',()=>{
    if (document.querySelector('.bsod-intro')) return;
    if (loader) { window.scrollTo({top:0,behavior:'instant'});entry(); }
    else { targets.forEach(el=>el.classList.remove('is-visible'));requestAnimationFrame(reveal); }
  });
})();
