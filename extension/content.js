// Highlights only. Never fills, clicks or submits anything on the page.
(function(){
const MSG={en:['Press the highlighted item: ','I could not find that on this page. Try other words, or open the menu and try again.','Say or type what you want.'],
ta:['மஞ்சள் கோடு உள்ளதை அழுத்துங்கள்: ','இந்தப் பக்கத்தில் அது கிடைக்கவில்லை. வேறு சொற்களில் கேளுங்கள் அல்லது மெனுவைத் திறந்து முயலுங்கள்.','உங்களுக்கு என்ன வேண்டும் என்று சொல்லுங்கள்.']};
const LABELS={
 en:{title:'Vazhikaatti',go:'Show me the way',stop:'Stop',rec:'Teach route',save:'Save route',hint:'What do you need?','Check form':'Check form','Read back':'Read back','Fix rejection':'Fix rejection'},
 ta:{title:'வழிகாட்டி',go:'வழி காட்டு',stop:'நிறுத்து',rec:'வழி கற்றுக்கொடு',save:'வழியைச் சேமி',hint:'என்ன வேண்டும்?','Check form':'படிவத்தைச் சரிபார்','Read back':'மீண்டும் வாசி','Fix rejection':'நிராகரிப்பைத் திருத்து'}
};
// Each group: words that mean the same thing. Add more as you test.
const GROUPS=[['login','log in','sign in','உள்நுழை'],['register','sign up','signup','new user','பதிவு'],['apply','application','விண்ணப்ப'],['certificate','சான்றிதழ்'],['income','வருமான'],['status','track','நிலை'],['fee','fees','payment','pay','கட்டணம்'],['contact','தொடர்பு'],['admission','admissions','சேர்க்கை'],['result','results','முடிவு'],['home','முகப்பு'],['download','பதிவிறக்க']];
const SKIP=new Set('i want need to the a an go page show me where is for of my please how can'.split(' '));
const make=(tag,props)=>Object.assign(document.createElement(tag),props);
const POS_KEY='vz-guide-pos';

const skin=document.createElement('style');skin.textContent=`
#vz-guide{position:fixed;right:16px;bottom:24px;z-index:2147483647;margin:0;padding:0;border:0;background:transparent;font:14px/1.35 system-ui,'Noto Sans Tamil',sans-serif;color:#141c2e;text-align:left;letter-spacing:normal;word-spacing:normal;text-transform:none;font-style:normal}
#vz-guide *{box-sizing:border-box;letter-spacing:normal;word-spacing:normal;text-transform:none;font-style:normal;min-width:0}
#vz-guide>summary{list-style:none;cursor:grab;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#1f3a68,#2f5597);box-shadow:0 6px 18px rgba(0,0,0,.32);border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:0;margin:0;padding:0;line-height:1;touch-action:none;user-select:none}
#vz-guide>summary:active{cursor:grabbing}
#vz-guide>summary::-webkit-details-marker{display:none}
#vz-guide>summary::before{content:attr(data-pill);font:700 16px/1 system-ui,'Noto Sans Tamil',sans-serif;color:#fff}
#vz-guide[open]{width:min(360px,calc(100vw - 24px));max-height:84vh;overflow:auto;background:#f7f8fb;border-radius:18px;box-shadow:0 16px 48px rgba(0,0,0,.36);display:block}
#vz-guide[open]>summary{position:sticky;top:0;z-index:2;width:100%;height:auto;border:0;border-radius:18px 18px 0 0;box-shadow:none;justify-content:flex-start;gap:10px;padding:14px 16px;font:700 16px/1.3 system-ui,'Noto Sans Tamil',sans-serif;color:#fff}
#vz-guide[open]>summary::before{content:none}
#vz-guide[open]>summary::after{content:'✕';margin-left:auto;font:700 18px/1 system-ui,sans-serif;color:#fff}
#vz-guide .vz-body{padding:12px}
#vz-guide select{display:block;width:100%;height:auto;min-height:42px;margin:0 0 10px;padding:8px 10px;border:2px solid #2f5597;border-radius:10px;background:#fff;color:#141c2e;font:500 14px/1.35 system-ui,'Noto Sans Tamil',sans-serif;box-shadow:none}
#vz-guide .vz-ask{display:flex;gap:8px;align-items:stretch;margin:0 0 10px}
#vz-guide input{flex:1;width:100%;height:auto;min-height:44px;margin:0;padding:9px 12px;border:2px solid #2f5597;border-radius:10px;background:#fff;color:#141c2e;font:500 14px/1.35 system-ui,'Noto Sans Tamil',sans-serif;box-shadow:none}
#vz-guide input::placeholder{color:#667085;opacity:1}
#vz-guide p{margin:0 0 10px;padding:10px 12px;border-radius:10px;background:#fff3cd;border-left:4px solid #f2b705;color:#5c4400;font:500 13px/1.4 system-ui,'Noto Sans Tamil',sans-serif;overflow-wrap:anywhere}
#vz-guide p.vz-voice-msg{background:#e8eef8;border-left-color:#2f5597;color:#141c2e;font-size:12.5px}
#vz-guide p:empty{display:none}
#vz-guide .vz-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#vz-guide button{display:flex;align-items:center;justify-content:center;width:100%;height:auto;min-height:46px;margin:0;padding:9px 8px;background:#fff;color:#141c2e;border:2px solid #dde1ea;border-radius:12px;font:600 13px/1.35 system-ui,'Noto Sans Tamil',sans-serif;text-align:center;white-space:normal;overflow-wrap:anywhere;word-break:break-word;cursor:pointer;box-shadow:none;float:none}
#vz-guide button:hover{border-color:#2f5597;background:#f0f4fa}
#vz-guide button:focus-visible,#vz-guide>summary:focus-visible,#vz-guide select:focus-visible,#vz-guide input:focus-visible{outline:3px solid #f2b705;outline-offset:2px}
#vz-guide button.vz-mic{flex:0 0 48px;width:48px;min-height:44px;padding:0;font-size:18px;background:#fff;border-color:#2f5597}
#vz-guide button.vz-primary{background:#1f3a68;border-color:#1f3a68;color:#fff}
#vz-guide button.vz-primary:hover{background:#2a4d89;border-color:#2a4d89}
#vz-guide button.vz-stop{background:#e4572e;border-color:#e4572e;color:#fff}
#vz-guide button.vz-stop:hover{background:#c9451f;border-color:#c9451f}`;

const box=make('details',{id:'vz-guide'});box.dataset.vz=1;
const sum=make('summary',{textContent:'Vazhikaatti',title:'Vazhikaatti'});sum.dataset.pill='Vz';sum.dataset.vzQuiet=1;sum.setAttribute('aria-label','Open Vazhikaatti guide');
const body=make('div',{className:'vz-body'});
const sel=make('select');sel.setAttribute('aria-label','Language');
[['en','English'],['ta','தமிழ்'],['hi','हिन्दी'],['te','తెలుగు'],['kn','ಕನ್ನಡ'],['mr','मराठी'],['bn','বাংলা']].forEach(([value,textContent])=>sel.append(make('option',{value,textContent})));
const askRow=make('div',{className:'vz-ask'});
const input=make('input',{type:'text',placeholder:'What do you need?'});input.setAttribute('aria-label','What do you need?');
const mic=make('button',{type:'button',textContent:'🎤',className:'vz-mic',title:'Speak'});mic.setAttribute('aria-label','Speak');
askRow.append(input,mic);
const out=make('p',{className:'vz-out'});out.setAttribute('role','status');out.setAttribute('aria-live','polite');
const voiceMsg=make('p',{className:'vz-voice-msg'});
const grid=make('div',{className:'vz-grid'});
const go=make('button',{type:'button',textContent:'Show me the way',className:'vz-primary'});
const stop=make('button',{type:'button',textContent:'Stop',className:'vz-stop'});stop.dataset.vzQuiet=1;
const rec=make('button',{type:'button',textContent:'Teach route'});
grid.append(go,stop,rec);
body.append(sel,askRow,out,voiceMsg,grid);
box.append(sum,body);
document.head.append(skin);
document.documentElement.append(box);

const extraBtns=[];
function addButton(key,fn){const b=make('button',{type:'button',textContent:key,onclick:fn});b.dataset.vzKey=key;grid.append(b);extraBtns.push(b);applyLabels(sel.value);return b;}
function open(){if(!box.open)box.open=true;dispatchEvent(new CustomEvent('vz-panel-open',{detail:'guide'}));settle();}

const get=k=>sessionStorage.getItem(k)||'',set=(k,v)=>sessionStorage.setItem(k,v);
let marked,old='',last='',isRecording=false;
function L(l){return l==='ta'?LABELS.ta:LABELS.en;}
function applyLabels(l){const t=L(l);sum.textContent=t.title;sum.dataset.pill=l==='ta'?'வழி':'Vz';
 go.textContent=t.go;stop.textContent=t.stop;rec.textContent=isRecording?t.save:t.rec;input.placeholder=t.hint;
 extraBtns.forEach(b=>{b.textContent=t[b.dataset.vzKey]||b.dataset.vzKey;});}
function ui(l){sel.value=l;applyLabels(l);}
try{ui(localStorage.getItem('vz-lang')||'en');}catch(e){ui('en');}
sel.onchange=()=>{window.vzSetLang(sel.value);ui(sel.value);};
addEventListener('vz-lang',e=>ui(e.detail));
addEventListener('vz-speech-status',e=>{if(box.open)voiceMsg.textContent=e.detail||'';});
input.value=get('vz-q');

// Drag the round button, or the navy header when open, to move the panel.
let from=null,moved=false;
function place(x,y){box.style.right='auto';box.style.bottom='auto';box.style.transform='none';
 const maxX=Math.max(8,innerWidth-box.offsetWidth-8),maxY=Math.max(8,innerHeight-box.offsetHeight-8);
 box.style.left=Math.max(8,Math.min(x,maxX))+'px';box.style.top=Math.max(8,Math.min(y,maxY))+'px';}
sum.addEventListener('pointerdown',e=>{if(e.button&&e.button!==0)return;const r=box.getBoundingClientRect();from={x:e.clientX,y:e.clientY,l:r.left,t:r.top};moved=false;sum.setPointerCapture(e.pointerId);});
sum.addEventListener('pointermove',e=>{if(!from)return;const dx=e.clientX-from.x,dy=e.clientY-from.y;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;if(moved)place(from.l+dx,from.t+dy);});
const drop=()=>{if(from&&moved)try{localStorage.setItem(POS_KEY,JSON.stringify([parseInt(box.style.left,10),parseInt(box.style.top,10)]));}catch(e){}from=null;};
sum.addEventListener('pointerup',drop);sum.addEventListener('pointercancel',drop);
sum.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation();}moved=false;},true);
let home=null;try{home=JSON.parse(localStorage.getItem(POS_KEY));}catch(e){}
const settle=()=>{if(box.style.left)place(parseInt(box.style.left,10),parseInt(box.style.top,10));};
// Only one expanded panel open at a time so they never overlap.
box.addEventListener('toggle',()=>{if(box.open){dispatchEvent(new CustomEvent('vz-panel-open',{detail:'guide'}));}else{voiceMsg.textContent='';}settle();});
addEventListener('vz-panel-open',e=>{if(e.detail!=='guide'&&box.open)box.open=false;});
addEventListener('resize',settle);
if(Array.isArray(home)&&home.length===2&&Number.isFinite(home[0])&&Number.isFinite(home[1]))place(home[0],home[1]);

function say(t){open();out.textContent=t;if(t===last)return;last=t;if(Date.now()-(window.vzSpoke||0)>1500)speechSynthesis.cancel();window.vzSpeak(t);}
function unmark(){if(marked)marked.style.outline=old;marked=null;}
function terms(q){q=q.toLowerCase();const found=GROUPS.filter(g=>g.some(w=>q.includes(w)));
 const rest=q.split(/[\s,.?!]+/).filter(w=>w.length>1&&!SKIP.has(w)&&!found.some(g=>g.some(x=>x.includes(w))));
 return [...found,...rest.map(w=>[w])];}
const label=n=>(n.innerText||n.value||n.getAttribute('aria-label')||n.title||'').trim().replace(/\s+/g,' ');
const has=(text,w)=>/^[a-z ]+$/.test(w)?new RegExp('\\b'+w).test(text):text.includes(w);
// Routes: a helper clicks through once; only button and link names are saved, never typed text.
const CLICKABLE='a,button,summary,input[type=submit],input[type=button],[onclick],[role=button],[role=link],[role=menuitem],[role=tab]';
const store=chrome.storage.local,norm=n=>(window.vzOriginal(n)||label(n)).trim().replace(/\s+/g,' ').toLowerCase();
const visible=()=>[...document.querySelectorAll(CLICKABLE)].filter(n=>!box.contains(n)&&!n.closest('[data-vz]')&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');
function mark(n){unmark();marked=n;old=n.style.outline;n.style.outline='6px solid #f2b705';n.scrollIntoView({block:'center'});say((MSG[sel.value]||MSG.en)[0]+label(n));}
async function follow(){const {active}=await store.get('active');if(!active||active.host!==location.hostname)return false;
 const nodes=visible(),find=i=>nodes.find(n=>norm(n)===active.steps[i]);
 for(let i=active.i;i<active.steps.length;i++){const n=find(i);if(n){active.i=i;await store.set({active});mark(n);return true;}}
 unmark();say(document.querySelector('input[type=password]')?'Log in yourself. I will continue after that.':'I cannot see the next step. Open the menu, or teach the route again.');return true;}
async function ui_rec(){const {recording}=await store.get('recording');isRecording=!!recording;applyLabels(sel.value);}
rec.onclick=async()=>{const {recording,routes=[]}=await store.get(['recording','routes']);
 if(recording){if(recording.steps.length){routes.unshift(recording);await store.set({routes});}await store.remove('recording');say('Saved '+recording.steps.length+' steps.');}
 else{const name=input.value.trim().toLowerCase();if(!name)return say('Type a name for the route first, for example: my marks');await store.remove('active');await store.set({recording:{name,host:location.hostname,steps:[]}});open();out.textContent='Recording. Click through to the page, then press Save route.';}
 ui_rec();};
document.addEventListener('click',async e=>{if(box.contains(e.target)||e.target.closest('[data-vz]'))return;const n=e.target.closest(CLICKABLE);if(!n)return;const t=norm(n);if(!t||t.length>80)return;
 const {recording,active}=await store.get(['recording','active']);
 if(recording){recording.steps.push(t);await store.set({recording});}
 else if(active&&t===active.steps[active.i]){active.i++;if(active.i>=active.steps.length){await store.remove('active');unmark();say('You have arrived.');}else{await store.set({active});setTimeout(follow,900);}}},true);
async function aiPick(){try{if(!('LanguageModel' in self)||await LanguageModel.availability()!=='available')return null;
 const nodes=visible().filter(n=>label(n)&&label(n).length<80).slice(0,80),s=await LanguageModel.create();
 const answer=await s.prompt('A user wants: "'+get('vz-q')+'". Which item should they click next? Reply with the number only, or -1.\n'+nodes.map((n,i)=>i+': '+norm(n)).join('\n'));s.destroy();
 return nodes[parseInt(answer,10)]||null;}catch(e){return null;}}
async function show(){if(await follow())return;const want=terms(get('vz-q'));unmark();let best,top=0;
 for(const n of document.querySelectorAll(CLICKABLE)){
  if(box.contains(n)||n.closest('[data-vz]')||!n.getClientRects().length||getComputedStyle(n).visibility==='hidden')continue;
  const t=(label(n)+' '+window.vzOriginal(n)).trim().toLowerCase();if(!t||t.length>160)continue;
  const score=want.filter(g=>g.some(w=>has(t,w))).length;
  if(score>top||(score&&score===top&&t.length<label(best).length)){best=n;top=score;}}
 if(!best)best=await aiPick();if(!best)return say((MSG[sel.value]||MSG.en)[1]);
 marked=best;old=best.style.outline;best.style.outline='6px solid #f2b705';best.scrollIntoView({block:'center'});say((MSG[sel.value]||MSG.en)[0]+label(best));}
async function start(){const q=input.value.trim();if(!q)return say((MSG[sel.value]||MSG.en)[2]);set('vz-q',q+' '+await window.vzToEnglish(q));
 const {routes=[]}=await store.get('routes'),asked=get('vz-q').toLowerCase(),r=routes.find(x=>x.host===location.hostname&&asked.includes(x.name));
 if(r)await store.set({active:{...r,i:0}});else await store.remove('active');last='';show();}
go.onclick=start;
input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')start();};
input.onkeyup=e=>e.stopPropagation();
mic.onclick=()=>listen(sel.value,t=>{input.value=t;start();},say);
stop.onclick=()=>{store.remove('active');set('vz-q','');input.value='';unmark();speechSynthesis.cancel();out.textContent='';voiceMsg.textContent='';};
document.addEventListener('click',e=>{if(get('vz-q')&&!box.contains(e.target)&&!e.target.closest('[data-vz]'))store.get(['active','recording']).then(s=>{if(!s.active&&!s.recording)setTimeout(show,800);});},true);
window.vz={box,out,input,mark,open,addButton};
ui_rec();
setTimeout(async()=>{if(!await follow()&&get('vz-q'))show();},900);
})();
