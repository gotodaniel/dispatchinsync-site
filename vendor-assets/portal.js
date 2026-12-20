'use strict';
const form=document.querySelector('form');
const response=document.querySelector('.result');
const error=document.querySelector('#vehicle-error');
const general=document.querySelector('.form-error');
const first=form.querySelector('[name=vehicle]');
const submit=form.querySelector('button[type=submit]');
const valid=()=>Boolean(form.querySelector('[name=vehicle]:checked'));
const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
let previous='',requestKey='';
function clear(){error.hidden=true;first.removeAttribute('aria-invalid');first.removeAttribute('aria-describedby');}
form.addEventListener('change',()=>{if(valid())clear();});
form.addEventListener('submit',async event=>{
 event.preventDefault(); if(submit.disabled)return;
 if(!valid()){error.textContent=form.dataset.error;error.hidden=false;first.setAttribute('aria-invalid','true');first.setAttribute('aria-describedby',error.id);first.focus();return;}
 clear();general.hidden=true;
 const data=new FormData(form);
 const row={lang:document.documentElement.lang,vehicle:data.getAll('vehicle')};
 for(const name of ['company','contact','email','region','coverage','website'])row[name]=data.get(name);
 const snapshot=JSON.stringify(row); if(snapshot!==previous){requestKey=key();previous=snapshot;}
 row.request_key=requestKey; submit.disabled=true;form.setAttribute('aria-busy','true');
 const abort=new AbortController();const timer=setTimeout(()=>abort.abort(),12000);
 try{
  const reply=await fetch(form.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(row),credentials:'omit',redirect:'error',cache:'no-store',signal:abort.signal});
  const outcome=await reply.json();
  if(reply.ok&&/^V-[0-9A-F]{16}$/.test(outcome.registration)){
   form.reset();form.hidden=true;const code=document.createElement('bdi');code.className='receipt-code';code.textContent=outcome.registration;response.replaceChildren(document.createTextNode(form.dataset.saved),code);response.hidden=false;response.focus();return;
  }
  general.textContent=outcome.error==='recent_application'?form.dataset.duplicate:(reply.status===429?form.dataset.limit:form.dataset.unavailable);
 }catch{general.textContent=form.dataset.unavailable;}
 finally{clearTimeout(timer);submit.disabled=false;form.removeAttribute('aria-busy');}
 general.hidden=false;general.focus();
});
