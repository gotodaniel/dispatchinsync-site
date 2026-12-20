(()=>{
 const selector='.dispatch .di-opening .di-route';
 if(!('IntersectionObserver'in window)||!Element.prototype.animate)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let binding,frame=0;
 const attach=()=>{
  frame=0;const route=document.querySelector(selector);if(route===binding?.route){binding?.restore();return;}
  binding?.release();binding=null;if(!route)return;
  let timer=0,tick=0,inView=false,played=false,animations=[],previous=[];
  const track=document.createElement('span'),marker=document.createElement('span');track.className='di-route-motion-track';marker.className='di-route-motion-marker';track.setAttribute('aria-hidden','true');marker.setAttribute('aria-hidden','true');
  const cleanup=()=>{for(const a of animations)a.cancel();animations=[];track.remove();marker.remove();route.removeAttribute('data-route-motion');};
  const read=()=>{
   const r=route.getBoundingClientRect(),sx=r.width/(route.offsetWidth||r.width),sy=r.height/(route.offsetHeight||r.height);
   return [...route.querySelectorAll(':scope > div > i')].filter(i=>i.getClientRects().length).map(i=>{const b=i.getBoundingClientRect();return {i,x:(b.x+b.width/2-r.x)/sx-route.clientLeft,y:(b.y+b.height/2-r.y)/sy-route.clientTop};});
  };
  const play=()=>{
   if(!inView||played||reduced.matches||!route.isConnected)return;
   const nodes=read();if(nodes.length<2)return;const {x,y}=nodes[0],d=nodes.at(-1).y-y;if(d<8)return;
   played=true;previous=nodes;
   route.append(track,marker);route.style.setProperty('--route-x',`${x}px`);route.style.setProperty('--route-y',`${y}px`);route.style.setProperty('--route-h',`${d}px`);
   route.setAttribute('data-route-motion','moving');
   const hold=2000,travel=720,reset=260,last=nodes.length-1,total=(last+1)*hold+last*travel+reset;
   const norm=t=>t/total, ease='cubic-bezier(.35,.02,.23,.98)';
   const amber={backgroundColor:'#ffc04b',borderColor:'#ffebbb',boxShadow:'0 0 0 2px #ffb52f75, 0 0 8px 3px #ffad1be6, 0 0 17px 5px #ff9e183d'};
   const green={backgroundColor:'#91edaa',borderColor:'#e0ffe6',boxShadow:'0 0 0 2px #84ffab75, 0 0 8px 3px #63ff93e6, 0 0 17px 5px #46f57c48'};
   const off='0 0 0 2px #0000, 0 0 8px 3px #0000, 0 0 17px 5px #0000';
   const key=(node,offset,opacity,easing='linear')=>({offset: norm(offset),opacity,easing,transform:`translate(${node.x-x}px,${node.y-y}px) translate(-50%,-50%)`});
   const move=[key(nodes[0],0,0)],line=[{offset:0,transform:'scaleY(0)',opacity:.85}];
   for(let j=0;j<nodes.length;j++){
    const node=nodes[j],arrive=j*(hold+travel),depart=arrive+hold,color=j===last?green:amber;
    const cs=getComputedStyle(node.i),base={backgroundColor:cs.backgroundColor,borderColor:cs.borderTopColor,boxShadow:off};
    const f=[];
    if(j){f.push({...base,offset:0},{...base,offset:norm(arrive-20)});}
    f.push({...color,offset:norm(arrive)},{...color,offset:norm(depart)});
    f.push({...base,offset:norm(depart+(j===last?reset:34))});
    if(j!==last)f.push({...base,offset:1});
    animations.push(node.i.animate(f,{duration:total,iterations:Infinity}));
    if(j===last)break;
    const next=nodes[j+1],nextAt=depart+travel;
    move.push(key(node,depart-1,0),key(node,depart,1,ease),key(next,nextAt-1,1),key(next,nextAt,0));
    line.push({offset:norm(depart),transform:`scaleY(${(node.y-y)/d})`,easing:ease},{offset:norm(nextAt),transform:`scaleY(${(next.y-y)/d})`});
   }
   move.push(key(nodes[last],total,0));
   line.push({offset:norm(total-reset),transform:'scaleY(1)',opacity:.85},{offset:1,transform:'scaleY(1)',opacity:0});
   animations.push(marker.animate(move,{duration:total,iterations:Infinity}),track.animate(line,{duration:total,iterations:Infinity}));
  };
  const inter=new IntersectionObserver(([entry])=>{if(!entry)return;const now=entry.isIntersecting&&entry.intersectionRatio>=.60;if(now===inView)return;inView=now;clearTimeout(timer);if(now){timer=setTimeout(play,175);}else{played=false;cleanup();}},{threshold:[0,.6],rootMargin:'-80px 0px 0px'});inter.observe(route);
  const resize=new ResizeObserver(()=>{if(tick)cancelAnimationFrame(tick);tick=requestAnimationFrame(()=>{tick=0;if(!played)return;const n=read();if(n.length!==previous.length||n.some((v,j)=>v.i!==previous[j].i||Math.abs(v.x-previous[j].x)>.25||Math.abs(v.y-previous[j].y)>.25)){played=false;cleanup();play();}});});resize.observe(route);
  const preference=()=>{played=false;cleanup();if(!reduced.matches)play();};reduced.addEventListener('change',preference);
  binding={route,restore(){if(!played||marker.isConnected)return;played=false;cleanup();play();},release(){clearTimeout(timer);cancelAnimationFrame(tick);inter.disconnect();resize.disconnect();reduced.removeEventListener('change',preference);cleanup();}};
 };
 const observer=new MutationObserver(records=>{if(!binding?.route.isConnected || (binding?.route.hasAttribute('data-route-motion')&&!binding?.route.querySelector('.di-route-motion-marker')) || records.some(m=>[...m.addedNodes].some(n=>n instanceof Element&&(n.matches(selector)||n.querySelector('.di-route'))))){if(!frame)frame=requestAnimationFrame(attach);}});observer.observe(document.body,{childList:true,subtree:true});attach();
})();
