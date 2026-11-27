for(const button of document.querySelectorAll('.dani-portrait-trigger')){
 const portrait=button.querySelector('.dani-portrait');
 let pinned=false;
 const show=open=>{portrait.hidden=!open;button.setAttribute('aria-expanded',String(open));};
 button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show(true);});
 button.addEventListener('pointerleave',()=>{if(!pinned&&document.activeElement!==button)show(false);});
 button.addEventListener('focus',()=>show(true));
 button.addEventListener('blur',()=>{pinned=false;show(false);});
 button.addEventListener('click',()=>{pinned=!pinned;show(pinned);});
 button.addEventListener('keydown',e=>{if(e.key==='Escape'){pinned=false;show(false);}});
 document.addEventListener('pointerdown',e=>{if(!button.contains(e.target)){pinned=false;show(false);}});
}
