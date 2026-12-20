(()=>{
 const root=document.querySelector('.dispatch'); if(!root)return;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const paths=['m3.2 8.1 3.2 3.3L13 4.8','M4 12.5v-3l2-2.7h4l2 2.7v3M3 10h10M6.4 3.7h3.2','M8 12.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-2.5V7.4l1.2-1','M5 2.8h4l2.2 2.3v7.8H4.8V3Z M6.5 7.5h3 M6.5 9.9h3'];
 const ns='http://www.w3.org/2000/svg';
 let sawProduct=false, transition=-1, lastDd=null, taken=null, timer=0;
 function animatePrices(){
  if(reduced.matches)return;
  root.querySelectorAll('.di-bid-price').forEach((item,j)=>{
   if(item.querySelector('.di-micro-price'))return;const value=item.textContent.trim();if(!/^[\$¥]\d[\d,.]*$/.test(value))return;
   const number=document.createElement('span');number.className='di-micro-price';number.setAttribute('aria-hidden','true');let k=0;
   for(const digit of value){
    if(!/\d/.test(digit)){number.append(digit);continue;}
    const cell=document.createElement('span'), ink=document.createElement('span');cell.className='di-micro-digit';ink.textContent=digit;ink.style.setProperty('--wait',`${j*55+k++*28}ms`);cell.append(ink);number.append(cell);
   }
   const text=document.createElement('span');text.className='di-bid-sr';text.textContent=value;item.replaceChildren(text,number);
  });
 }
 function state(){return root.querySelector('#dispatch-state')}
 function active(){return [...root.querySelectorAll('.di-steps button')].findIndex(b=>b.getAttribute('aria-pressed')==='true')}
 function glyph(){
  const panel=state(), index=active(), all=panel?.querySelectorAll('dd');
  if(index<0 || !all?.length)return;
  const dd=all[all.length-1];if(lastDd===dd&&transition===index&&dd.querySelector('.di-micro-glyph'))return;
  panel.querySelector('.di-micro-glyph')?.remove();lastDd=dd;transition=index;
  const icon=document.createElementNS(ns,'svg');icon.setAttribute('class','di-micro-glyph'+(index===0?' di-micro-confirm':''));icon.setAttribute('aria-hidden','true');icon.setAttribute('viewBox','0 0 16 16');
  const path=document.createElementNS(ns,'path');path.setAttribute('d',paths[index]||paths[3]);icon.append(path);dd.prepend(icon);
 }
 function finish(){if(!taken)return;const panel=taken;taken=null;clearTimeout(timer);panel.removeAttribute('data-di-micro-loading');panel.removeAttribute('aria-busy');panel.querySelector('.di-micro-skeleton')?.remove();lastDd=null;glyph();}
 function load(){
  if(reduced.matches)return;
  finish();const panel=state();if(!panel)return;taken=panel;panel.setAttribute('aria-busy','true');panel.setAttribute('data-di-micro-loading','');
  const skeleton=document.createElement('span');skeleton.className='di-micro-skeleton';skeleton.setAttribute('aria-hidden','true');
  for(let i=0;i<4;i++)skeleton.append(document.createElement('span'));const row=document.createElement('div');row.append(document.createElement('b'),document.createElement('b'));skeleton.append(row);panel.append(skeleton);
  timer=setTimeout(finish,465);
 }
 const desktop=root.querySelector('.di-opening'), bids=root.querySelector('.di-bid-showcase');
 if(!('IntersectionObserver'in window)){glyph();return;}
 let observedBids=bids;const prices=new IntersectionObserver((es)=>{if(es.some(e=>e.isIntersecting&&e.target===observedBids))animatePrices();},{threshold:.22});if(bids)prices.observe(bids);
 new MutationObserver(records=>{if(!observedBids?.isConnected){if(observedBids)prices.unobserve(observedBids);observedBids=root.querySelector('.di-bid-showcase');if(observedBids)prices.observe(observedBids);}else if(records.some(m=>[...m.addedNodes].some(n=>n instanceof Element&&(n.matches('.di-bid-card,.di-bid-price')||n.querySelector('.di-bid-price'))))){const r=observedBids.getBoundingClientRect();if(r.top<innerHeight*.78&&r.bottom>0)animatePrices();}}).observe(root,{childList:true,subtree:true});
 const states=new IntersectionObserver((es)=>{if(es.some(e=>e.isIntersecting)){sawProduct=true;glyph();states.disconnect();}},{threshold:.2});if(desktop)states.observe(desktop);
 if(desktop)new MutationObserver(ms=>{if(sawProduct && !taken && ms.some(m=>m.type==='attributes'||[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===3||n.classList?.contains('di-state')||['DD','DL','DIV'].includes(n.nodeName))))glyph();}).observe(desktop.parentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-pressed']});
 root.addEventListener('click',e=>{
  const button=e.target instanceof Element && e.target.closest('.di-steps button');if(!button)return;
  const idx=[...root.querySelectorAll('.di-steps button')].indexOf(button);if(idx!==0 && taken)finish();if(idx===0 && active()!==0){load();}
  requestAnimationFrame(()=>{if(!taken)glyph();});
 },true);
 reduced.addEventListener('change',()=>{if(reduced.matches)finish();});
})();
