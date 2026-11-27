const directionPicker = document.getElementById('direction');
if (directionPicker) {
  let direction = document.body.dataset.direction;
  if (!direction) { try { direction = localStorage.getItem('sentinella-direction'); } catch {} }
  if (!['a','b','c'].includes(direction)) direction = 'a';
  directionPicker.value = direction;
  document.body.dataset.direction = direction;
  try { localStorage.setItem('sentinella-direction', direction); } catch {}
  const home = direction === 'a' ? 'index.html' : `option-${direction}.html`;
  const about = direction === 'a' ? 'about.html' : `about-${direction}.html`;
  for (const link of document.querySelectorAll('a[href="index.html"], a[href="index.html#work"], a[href="about.html"]')) {
    const href = link.getAttribute('href');
    link.setAttribute('href', href === 'about.html' ? about : home + (href.includes('#work') ? '#work' : ''));
  }
  directionPicker.addEventListener('change', () => {
    const chosen = directionPicker.value;
    const onAbout = document.body.classList.contains('about-page');
    location.href = onAbout ? (chosen === 'a' ? 'about.html' : `about-${chosen}.html`) : (chosen === 'a' ? 'index.html' : `option-${chosen}.html`);
  });
}
for (const hand of document.querySelectorAll('.wave-hand')) {
  let timer;
  hand.addEventListener('click', () => {
    const reply = hand.parentElement.querySelector('.wave-reply');
    hand.classList.remove('is-waving');
    void hand.offsetWidth;
    hand.classList.add('is-waving');
    if (reply) reply.textContent = 'Right back at you.';
    clearTimeout(timer);
    timer = setTimeout(() => {
      hand.classList.remove('is-waving');
      if (reply) reply.textContent = '';
    }, 2000);
  });
}
const preferences = ['typeface', 'palette'];
for (const name of preferences) {
  const input = document.getElementById(name);
  if (!input) continue;
  let saved;
  try { saved = localStorage.getItem('sentinella-' + name); } catch {}
  if (saved && [...input.options].some(o => o.value === saved)) {
    input.value = saved;
    document.body.dataset[name] = saved;
  }
  input.addEventListener('change', () => {
    document.body.dataset[name] = input.value;
    try { localStorage.setItem('sentinella-' + name, input.value); } catch {}
  });
}
const table = document.querySelector('.card-table');
if (table) {
  const cards = [...table.querySelectorAll('.play-card')];
  let topLayer = cards.length;
  const bound = (n, max) => Math.min(Math.max(n, 0), Math.max(0, max));
  function place(card, x, y) {
    card.style.left = bound(x, table.clientWidth - card.offsetWidth) + 'px';
    card.style.top = bound(y, table.clientHeight - card.offsetHeight) + 'px';
  }
  function reset() {
    const cols = table.clientWidth < 600 ? 4 : 8;
    const pad=18,gap=12,top=70;
    const width=(table.clientWidth-pad*2-gap*(cols-1))/cols;
    const ratio=Math.max(...cards.map(c=>{const i=c.querySelector('img');return i.naturalWidth?i.naturalHeight/i.naturalWidth:1.5;}));
    const height=width*ratio,rows=Math.ceil(cards.length/cols);
    const rowGap=table.clientWidth<600?100:190;
    table.style.height=(top+rows*height+(rows-1)*rowGap+pad)+'px';
    cards.forEach((card,n)=>{
      card.style.width=width+'px';card.style.transform='none';card.style.zIndex=n+1;
      place(card,pad+(n%cols)*(width+gap),top+Math.floor(n/cols)*(height+rowGap));
    });
  }
  for (const card of cards) {
    let start;
    card.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      start = {x:event.clientX, y:event.clientY, left:parseFloat(card.style.left)||0, top:parseFloat(card.style.top)||0};
      card.style.zIndex = ++topLayer;
      card.setPointerCapture(event.pointerId);
      card.focus({preventScroll:true});
      event.preventDefault();
    });
    card.addEventListener('pointermove', event => {
      if (start) place(card, start.left + event.clientX - start.x, start.top + event.clientY - start.y);
    });
    for (const kind of ['pointerup','pointercancel','lostpointercapture']) card.addEventListener(kind, () => { start = null; });
    card.addEventListener('keydown', event => {
      const moves = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      if (!moves[event.key]) return;
      event.preventDefault();
      const [x,y] = moves[event.key], step = event.shiftKey ? 40 : 12;
      card.style.zIndex = ++topLayer;
      place(card,(parseFloat(card.style.left)||0)+x*step,(parseFloat(card.style.top)||0)+y*step);
    });
  }
  document.querySelector('.reset-cards').addEventListener('click', reset);
  cards.forEach(card=>card.querySelector("img").addEventListener("load",reset));
  let lastWidth=0;
  new ResizeObserver(()=>{if(table.clientWidth!==lastWidth){lastWidth=table.clientWidth;reset();}}).observe(table);
  reset();
}
