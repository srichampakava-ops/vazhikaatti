// Form check, read-back and rejection recovery. Never fills in or changes any value.
(function(){
const {box,out,input,mark,open,addButton}=window.vz;
const PRIVATE=/password|otp|aadh?aar|\bpan\b|account|card|cvv|\bpin\b|ஆதார்/i;
const WORDS=[['address','முகவரி'],['name','பெயர்'],['income','salary','வருமான'],['photo','picture','image'],['signature'],['mobile','phone'],['email','e-mail'],['birth','dob'],['certificate'],['proof','document'],['date'],['pincode','pin code'],['district'],['father'],['mother']];
const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
const fields=()=>[...document.querySelectorAll('input,select,textarea')].filter(e=>!box.contains(e)&&!e.closest('[data-vz]')&&!['hidden','submit','button','reset','image','search'].includes(e.type)&&!e.disabled&&visible(e));
const name=e=>((window.vzOriginal(e.labels?.[0]||e)||e.labels?.[0]?.innerText||e.getAttribute('aria-label')||e.placeholder||e.name||e.id||'this field')).replace(/\*/g,'').trim().slice(0,60);
const required=e=>e.required||e.getAttribute('aria-required')==='true'||/\*/.test(e.labels?.[0]?.innerText||'');
const empty=e=>e.type==='checkbox'||e.type==='radio'?!(e.name?[...document.getElementsByName(e.name)].some(x=>x.checked):e.checked):!e.value.trim();
function problem(e){if(required(e)&&empty(e))return 'is missing';if(e.value&&!e.checkValidity())return 'is not correct. '+e.validationMessage;return null;}
async function tell(t,local){open();const shown=await window.vzTranslate(t);out.textContent=shown;speechSynthesis.cancel();local?window.vzSpeakLocal(shown):window.vzSpeak(t);}
function check(){const all=fields();if(!all.length){tell('I cannot find a form on this page.');return false;}
 const bad=all.map(e=>[e,problem(e)]).filter(x=>x[1]);
 if(bad.length){mark(bad[0][0]);bad[0][0].focus();tell(bad.length+' to fix. First: '+name(bad[0][0])+' '+bad[0][1]);return false;}
 const blank=all.filter(empty).length;tell('No required details are missing.'+(blank?' '+blank+' optional fields are empty.':''));return true;}
function readBack(){const seen=new Set(),lines=[];
 for(const e of fields()){if(e.type==='radio'&&!e.checked||e.type==='checkbox'&&!e.checked||!e.value.trim())continue;const n=name(e);if(seen.has(n+e.value))continue;seen.add(n+e.value);
  let v=e.tagName==='SELECT'?e.selectedOptions[0].text:e.type==='file'?e.files[0]?.name:e.type==='checkbox'?'ticked':e.value;
  if(e.type==='password'||PRIVATE.test(n+' '+e.name)||/\d{10,}/.test(v.replace(/\s/g,'')))v='filled, not read aloud';
  lines.push(n+': '+v);}
 tell(lines.length?'Please confirm. '+lines.join('. ')+'. Is this correct? If not, change it before you submit.':'Nothing is filled in yet.',true);}
const BAD=/reject|invalid|incorrect|mismatch|does not match|missing|required|unclear|not valid|wrong|நிராகரி|தவறு/i;
function findMessage(){const nodes=[...document.querySelectorAll('[role=alert],.error,.invalid-feedback,.alert-danger,.text-danger,[class*=error],p,span,li,td,div')].filter(n=>!box.contains(n)&&!n.closest('[data-vz]')&&visible(n));
 const texts=nodes.map(n=>(window.vzOriginal(n)||n.innerText||'').trim()).filter(t=>t.length>5&&t.length<200&&BAD.test(t));
 return texts.find(t=>/reject|நிராகரி/i.test(t))||texts[0];}
async function recover(){const {reason:saved}=await chrome.storage.local.get('reason');
 const typed=input.value.trim(),raw=typed||findMessage()||saved;
 if(!raw)return tell('I cannot find a rejection message. Paste it in the box and press Fix rejection.');
 const reason=(await window.vzToEnglish(raw)).toLowerCase();await chrome.storage.local.set({reason:raw});
 const wanted=WORDS.filter(g=>g.some(w=>reason.includes(w)));let best,top=0;
 for(const e of fields()){const n=(name(e)+' '+e.name+' '+e.id).toLowerCase();
  let score=wanted.filter(g=>g.some(w=>n.includes(w))).length;if(e.getAttribute('aria-invalid')==='true')score+=3;
  if(score>top){best=e;top=score;}}
 if(!best)return tell('Reason: '+raw+'. The field is not on this page. Open the form, then press Fix rejection again.');
 mark(best);best.focus();tell('Reason: '+raw+'. Correct this field: '+name(best));}
const button=(text,fn)=>addButton(text,fn);
button('Check form',check);button('Read back',readBack);button('Fix rejection',recover);
// Stop the first submit if details are missing; a second press within 15 seconds goes through.
let warned=0;document.addEventListener('click',e=>{const s=e.target.closest('button,input[type=submit]');
 if(!s||box.contains(s)||s.closest('[data-vz]')||!s.form||s.type!=='submit')return;
 if(Date.now()-warned>15000&&fields().some(problem)){e.preventDefault();e.stopImmediatePropagation();warned=Date.now();check();}},true);
})();
