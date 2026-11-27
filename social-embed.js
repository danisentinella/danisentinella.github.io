(() => {
 const frame=document.querySelector('.social-case-embed');if(!frame)return;
 let observer,raf;
 function connect(){
  observer?.disconnect();
  const doc=frame.contentDocument;if(!doc)return;
  // Measure content rather than viewport height, so the frame can shrink too.
  const fit=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
   const body=doc.body;
   const last=body.lastElementChild;
   const children=[...body.children].filter(e=>!['SCRIPT','STYLE'].includes(e.tagName));
   const bottom=Math.max(0,...children.map(e=>e.offsetTop+e.offsetHeight));
   frame.style.height=Math.ceil(Math.max(bottom,body.scrollHeight))+'px';
  });};
  observer=new ResizeObserver(fit);observer.observe(doc.body);
  doc.querySelectorAll('img,video').forEach(e=>{e.addEventListener('load',fit);e.addEventListener('loadedmetadata',fit);});
  doc.fonts?.ready.then(fit);fit();
 }
 frame.addEventListener('load',connect);if(frame.contentDocument?.readyState==='complete')connect();
})();
