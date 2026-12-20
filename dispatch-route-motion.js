(()=>{
 const selector='.dispatch .di-opening .di-route';
 if(!('IntersectionObserver'in window)||!Element.prototype.animate)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let binding,frame=0;
 const attach=()=>{
  frame=0;const route=document.querySelector(selector);if(route===binding?.route){binding?.restore();return;}
  binding?.release();binding=null;if(!route)return;
  let timer=0,tick=0,previous=-1,inView=false,played=false,animations=[];
  const track=document.createElement('span'),marker=document.createElement('span');track.className='di-route-motion-track';marker.className='di-route-motion-marker';track.setAttribute('aria-hidden','true');marker.setAttribute('aria-hidden','true');
  const cleanup=()=>{for(const a of animations)a.cancel();animations=[];route.removeAttribute('data-route-motion');};
  const read=()=>{
   const r=route.getBoundingClientRect();return [...route.querySelectorAll(':scope > div > i')].filter(i=>i.getClientRects().length).map(i=>{const b=i.getBoundingClientRect();return [b.x+b.width/2-r.x,b.y+b.height/2-r.y];});
  };
  const play=()=>{
   if(!inView||played||reduced.matches||!route.isConnected)return;
   const nodes=read();if(nodes.length<2)return;const [x,y]=nodes[0],d=nodes[nodes.length-1][1]-y;if(d<8)return;
   played=true;const stop=nodes.length>2?nodes[1][1]-y:0, three=nodes.length>2;
   route.append(track,marker);route.style.setProperty('--route-x',`${x}px`);route.style.setProperty('--route-y',`${y}px`);route.style.setProperty('--route-h',`${d}px`);
   route.setAttribute('data-route-motion','moving');previous=d;
   const pos=(z,s=1)=>`translate(-50%,calc(${z}px - 50%)) scale(${s})`;
   const amber={background:'#ffc04b',borderColor:'#ffe2a1',boxShadow:'0 0 7px 2px #ffb7328a'},green={background:'#91edaa',borderColor:'#d0ffde',boxShadow:'0 0 7px 2px #74f59978'};
   const p=(offset,height,scale=1,extra={})=>({offset,transform:pos(height,scale),opacity:1,...extra});
   const sourceHold=2100, travel=720, finalHold=2000, fade=280;
   const first=sourceHold, middle=first+travel, leave=three?middle+2000:first, final=three?leave+travel:middle, total=final+finalHold+fade;
   const tm=t=>t/total, ease='cubic-bezier(.35,.02,.23,.98)';
   const frames=[{...p(0,0,.8,amber),opacity:0},p(tm(110),0,1,amber),p(tm(first),0,1, {...amber,easing:ease})];
   if(three)frames.push(p(tm(middle),stop,1.12,amber),p(tm(leave),stop,1.12,{...amber,easing:ease}));
   frames.push(p(tm(final-15),d-.7,1,amber),p(tm(final),d,1,green),p(tm(final+180),d,1.16,green),p(tm(final+finalHold),d,1,green),{...p(1,d,.9,green),opacity:0});
   const lineFrames=[{transform:'scaleY(0)',offset:0},{transform:'scaleY(0)',offset:tm(first),easing:ease}];
   if(three)lineFrames.push({transform:`scaleY(${stop/d})`,offset:tm(middle)},{transform:`scaleY(${stop/d})`,offset:tm(leave),easing:ease});
   lineFrames.push({transform:'scaleY(1)',offset:tm(final)},{transform:'scaleY(1)',offset:tm(final+finalHold)},{transform:'scaleY(1)',opacity:0,offset:1});
   animations=[marker.animate(frames,{duration:total,iterations:Infinity}),track.animate(lineFrames,{duration:total,iterations:Infinity})];
  };
  const inter=new IntersectionObserver(([entry])=>{if(!entry)return;const now=entry.isIntersecting&&entry.intersectionRatio>=.60;if(now===inView)return;inView=now;clearTimeout(timer);if(now){timer=setTimeout(play,175);}else{played=false;cleanup();}},{threshold:[0,.6],rootMargin:'-80px 0px 0px'});inter.observe(route);
  const resize=new ResizeObserver(()=>{if(tick)cancelAnimationFrame(tick);tick=requestAnimationFrame(()=>{tick=0;if(!played)return;const n=read();const current=n.length>1?n[n.length-1][1]-n[0][1]:0;if(Math.abs(current-previous)>2){played=false;cleanup();play();}});});resize.observe(route);
  const preference=()=>{played=false;cleanup();if(!reduced.matches)play();};reduced.addEventListener('change',preference);
  binding={route,restore(){if(!played||marker.isConnected)return;played=false;cleanup();play();},release(){clearTimeout(timer);cancelAnimationFrame(tick);inter.disconnect();resize.disconnect();reduced.removeEventListener('change',preference);cleanup();track.remove();marker.remove();}};
 };
 const observer=new MutationObserver(records=>{if(!binding?.route.isConnected || (binding?.route.hasAttribute('data-route-motion')&&!binding?.route.querySelector('.di-route-motion-marker')) || records.some(m=>[...m.addedNodes].some(n=>n instanceof Element&&(n.matches(selector)||n.querySelector('.di-route'))))){if(!frame)frame=requestAnimationFrame(attach);}});observer.observe(document.body,{childList:true,subtree:true});attach();
})();
