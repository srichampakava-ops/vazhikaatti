// Own accessibility panel, shared by the website and the extension.
function listen(lang,done,fail){const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R){fail('Voice input is not supported in this browser. Please type.');return;}
 const r=new R();r.lang=lang+'-IN';r.onresult=e=>done(e.results[0][0].transcript);r.onerror=()=>fail('Could not hear you. Please type.');r.start();}
(function(){
const H=document.documentElement,KEY='vz-a11y',POS_KEY='vz-pos';
const filters={'Monochrome':'grayscale(1)','High saturation':'saturate(2)','Low saturation':'saturate(.5)','Invert colors':'invert(1)','Dark mode':'invert(.9) hue-rotate(180deg)'};
const css={'Bigger text':'body{zoom:1.25}','Line height':'body *{line-height:2!important}','Text spacing':'body *{letter-spacing:.1em!important;word-spacing:.2em!important}',
'Highlight links':'a{background:#ff0!important;color:#000!important;text-decoration:underline!important}','Dyslexia friendly':'body *{font-family:OpenDyslexic,"Comic Sans MS",Verdana,sans-serif!important}',
'Hide images':'img,picture,video{visibility:hidden!important}','Cursor size':'*{cursor:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'48\' height=\'48\'%3E%3Cpath d=\'M4 4l14 40 6-16 16-6z\' fill=\'black\' stroke=\'white\' stroke-width=\'3\'/%3E%3C/svg%3E") 4 4,auto!important}'};
const other=['Text magnify','Speak what I click','Translate page','Reading guide'];
const NAMES={'Monochrome':'கருப்பு வெள்ளை','High saturation':'அடர் நிறம்','Low saturation':'மங்கிய நிறம்','Invert colors':'நிற மாற்றம்','Dark mode':'இருள் பயன்முறை','Bigger text':'பெரிய எழுத்து','Line height':'வரி இடைவெளி','Text spacing':'எழுத்து இடைவெளி','Highlight links':'இணைப்புகளைக் காட்டு','Dyslexia friendly':'எளிதாகப் படிக்கும் எழுத்து','Hide images':'படங்களை மறை','Cursor size':'பெரிய சுட்டி','Text magnify':'எழுத்தைப் பெரிதாக்கு','Speak what I click':'கிளிக் செய்வதை வாசி','Translate page':'பக்கத்தை மொழிபெயர்','Reading guide':'படிக்கும் கோடு','Accessibility':'அணுகல் வசதிகள்','Reset':'மீட்டமை'};
let lang='en';try{lang=localStorage.getItem('vz-lang')||'en';}catch(e){}
const engines={},cache=new Map(),originals=new Map();let busy=false,timer;
const LANGS=[['en','English'],['ta','தமிழ்'],['hi','हिन्दी'],['te','తెలుగు'],['kn','ಕನ್ನಡ'],['mr','मराठी'],['bn','বাংলা']];
const scriptOf=t=>/[\u0B80-\u0BFF]/.test(t)?'ta':/[\u0900-\u097F]/.test(t)?'hi':/[\u0980-\u09FF]/.test(t)?'bn':/[\u0C00-\u0C7F]/.test(t)?'te':/[\u0C80-\u0CFF]/.test(t)?'kn':/[A-Za-z]{2}/.test(t)?'en':null;
const needs=t=>{const s=scriptOf(t);return !!s&&s!==(lang==='mr'?'hi':lang);};
function engine(from,to){const k=from+'-'+to;if(!('Translator' in self))return Promise.reject(new Error('Use desktop Chrome 138 or newer.'));
 if(!engines[k])engines[k]=Translator.create({sourceLanguage:from,targetLanguage:to}).catch(e=>{delete engines[k];throw e;});return engines[k];}
async function convert(t,to){const from=scriptOf(t);if(!from||from===to)return t;const k=to+'|'+t;
 if(!cache.has(k)){let x=t;if(from!=='en'&&to!=='en'){x=await(await engine(from,'en')).translate(x);x=await(await engine('en',to)).translate(x);}else x=await(await engine(from,to)).translate(x);cache.set(k,x);}
 return cache.get(k);}
const tr=t=>convert(t,lang);
window.vzToEnglish=t=>convert(t,'en').catch(()=>t);
function restore(){originals.forEach((v,n)=>{if(n.nodeValue===v.shown)n.nodeValue=v.orig;});originals.clear();}
async function translatePage(){if(busy||!on.has('Translate page'))return;busy=true;const to=lang;
 try{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nodes=[];let n;
  while((n=w.nextNode())){const p=n.parentElement;if(p&&!p.closest('script,style,noscript,textarea,[data-vz],[translate=no]')&&needs(n.nodeValue.trim()))nodes.push(n);}
  for(const n of nodes){const orig=n.nodeValue,done=await tr(orig.trim());if(to!==lang||!on.has('Translate page'))break;
   if(n.nodeValue===orig){n.nodeValue=done;originals.set(n,{orig,shown:done});}}}
 catch(e){showStatus('Translation failed: '+e.message);}
 busy=false;if(to!==lang)translatePage();}
window.vzOriginal=el=>[...originals].filter(([n])=>el.contains(n)).map(([,v])=>v.orig).join(' ');
// Voices load late in Chrome, so wait for them once.
function voiceList(){const v=speechSynthesis.getVoices();if(v.length)return Promise.resolve(v);
 return new Promise(done=>{const end=()=>done(speechSynthesis.getVoices());speechSynthesis.addEventListener('voiceschanged',end,{once:true});setTimeout(end,1500);});}
// Prefer the Indian voice, and the natural/online one over the basic one.
function bestVoice(voices,code){const id=v=>v.lang.toLowerCase().replace('_','-');
 const score=v=>(id(v)===code+'-in'?4:0)+(/natural|neural/i.test(v.name)?2:0)+(/google|online/i.test(v.name)?1:0);
 return voices.filter(v=>id(v).split('-')[0]===code).sort((a,b)=>score(b)-score(a))[0];}
// Long text stops midway in some voices, so speak it in short pieces.
function pieces(t){const out=[];let cur='';for(const w of t.split(/\s+/)){cur+=(cur?' ':'')+w;if(cur.length>160||/[.?!।]$/.test(w)){out.push(cur);cur='';}}
 if(cur)out.push(cur);return out;}
let turn=0;const stopSpeech=speechSynthesis.cancel.bind(speechSynthesis);speechSynthesis.cancel=()=>{turn++;stopAudio();stopSpeech();};
// Online speech through server.py (edge-tts, no API key needed). Device voice is the fallback.
let audio,order=Promise.resolve(),playing=[],endsAt=0;const sounds=new Map();
function base64ToBuffer(b64){const raw=atob(b64),out=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out.buffer;}
function fetchSound(t,code){const k=code+'|'+t;if(!sounds.has(k)){const p=(async()=>{let r;
 if(window.chrome&&chrome.runtime&&chrome.runtime.id){
  try{r=await chrome.runtime.sendMessage({speak:t,lang:code});}
  catch(e){r={error:/invalidated|context/i.test(e.message)?'Extension was reloaded. Refresh this page (F5).':'Could not reach extension background. Refresh this page.'};}
 }else if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
  let res;try{res=await fetch('/speak',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t,lang:code})});}
  catch(e){throw new Error('Start server.py first.');}
  const ctype=(res.headers.get('Content-Type')||'').toLowerCase();
  if(ctype.includes('audio/mpeg')&&res.ok)return res.arrayBuffer();
  r=await res.json().catch(()=>({error:'Speech server returned HTTP '+res.status+'.'}));
 }else r={error:'Open the site through server.py for online speech.'};
 if(!r||!r.audio)throw new Error(r&&r.error||'Online speech failed.');
 return base64ToBuffer(r.audio);})();
 sounds.set(k,p);p.catch(()=>sounds.delete(k));}return sounds.get(k);}
// Browsers allow sound only after a tap or key press. Never block the queue waiting for resume().
function ensureAudio(){audio=audio||new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});return audio;}
addEventListener('pointerdown',()=>{if(audio&&audio.state==='suspended')audio.resume().catch(()=>{});},true);
addEventListener('keydown',()=>{if(audio&&audio.state==='suspended')audio.resume().catch(()=>{});},true);
function stopAudio(){for(const p of playing){try{p.onended=null;p.stop();}catch(e){}}playing=[];endsAt=0;order=Promise.resolve();}
// Messages play one after another, in the order they were asked for.
function playOnline(t,code,mine){const sound=fetchSound(t,code);const job=order.then(async()=>{
 const data=await sound;if(mine!==turn)return;
 const ctx=ensureAudio();
 if(ctx.state!=='running')showStatus('Tap anywhere on the page once so Chrome allows sound.');
 let buf;try{buf=await ctx.decodeAudioData(data.slice(0));}catch(e){throw new Error('Could not decode speech audio. Try again.');}
 if(mine!==turn)return;
 const src=ctx.createBufferSource();src.buffer=buf;src.connect(ctx.destination);
 const at=Math.max(ctx.currentTime,endsAt);src.start(at);endsAt=at+buf.duration;playing.push(src);
 src.onended=()=>{const idx=playing.indexOf(src);if(idx>-1)playing.splice(idx,1);};});
 order=job.catch(()=>{});return job;}
let on=new Set();try{on=new Set(JSON.parse(localStorage.getItem(KEY))||[]);}catch(e){}
const style=document.createElement('style'),line=document.createElement('div'),lens=document.createElement('div'),box=document.createElement('details');
const pickLang=document.createElement('select'),msg=document.createElement('p');
function guideOpen(){const g=document.getElementById('vz-guide');return !!(g&&g.open);}
function showStatus(text,openIfClosed){msg.textContent=text||'';dispatchEvent(new CustomEvent('vz-speech-status',{detail:text||''}));
 if(openIfClosed&&text&&!guideOpen())box.open=true;}
async function speakText(t,local){t=String(t||'').trim();if(!t)return;const mine=turn,s=scriptOf(t),code=s===(lang==='mr'?'hi':lang)?lang:s||lang;let why='';
 if(local!==true){showStatus('Loading voice…');try{await playOnline(t,code,mine);if(mine===turn)showStatus('');return;}catch(e){if(mine!==turn)return;why=e.message;showStatus(why,true);}}
 const voices=await voiceList();if(mine!==turn)return;const v=bestVoice(voices,code);
 if(!v&&voices.length&&code!=='en'){
  const note=local===true?'Read back stays on your device for privacy, and this browser has no "'+code+'" voice. Add a voice in system speech settings or try Microsoft Edge.':(why?why+' ':'')+'No "'+code+'" voice in this browser either.';
  showStatus(note,true);return;}
 if(why)showStatus(why+' (using browser voice)');else showStatus('');
 for(const p of pieces(t)){const u=new SpeechSynthesisUtterance(p);u.lang=code+'-IN';u.rate=.9;if(v)u.voice=v;speechSynthesis.speak(u);}}
speechSynthesis.getVoices();
// Translate into the chosen language first, then read.
function sayIn(t){const mine=turn;if(!needs(t))return speakText(t);return tr(t).catch(()=>t).then(x=>{if(mine===turn)return speakText(x);});}
window.vzSpeak=sayIn;window.vzSpeakAsIs=speakText;window.vzSpeakLocal=t=>speakText(t,true);
window.vzTranslate=t=>needs(t)?tr(t).catch(()=>t):Promise.resolve(t);
function onClick(e){if(!on.has('Speak what I click')||e.target.closest('[data-vz-quiet]'))return;
 const el=e.target.closest('a,button,summary,label,select,input,textarea,[role=button],li,p,h1,h2,h3,td')||e.target;
 const field=el.matches('input,textarea,select'),button=el.matches('input[type=button],input[type=submit]');
 // never read what someone typed
 let t=field?(button?el.value:el.getAttribute('aria-label')||el.labels?.[0]?.innerText||el.placeholder):el.innerText||el.getAttribute('aria-label')||el.title||el.querySelector('img')?.alt;
 t=(t||'').trim().slice(0,200);if(!t)return;speechSynthesis.cancel();window.vzSpoke=Date.now();
 sayIn(t);}
line.style.cssText='position:fixed;left:0;right:0;height:4px;background:#e4572e;pointer-events:none;z-index:2147483645;display:none';
lens.style.cssText='position:fixed;left:8px;right:8px;top:8px;background:#000;color:#fff;font:700 28px/1.3 system-ui,\'Noto Sans Tamil\',sans-serif;padding:12px 16px;border-radius:10px;pointer-events:none;z-index:2147483645;display:none';
const skin=document.createElement('style');skin.textContent=`
#vz-a11y{position:fixed;right:16px;bottom:92px;z-index:2147483647;margin:0;padding:0;border:0;background:transparent;font:14px/1.35 system-ui,'Noto Sans Tamil',sans-serif;color:#141c2e;text-align:left;letter-spacing:normal;word-spacing:normal;text-transform:none;font-style:normal}
#vz-a11y *{box-sizing:border-box;letter-spacing:normal;word-spacing:normal;text-transform:none;font-style:normal;min-width:0}
#vz-a11y>summary{list-style:none;cursor:grab;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#1f3a68,#2f5597);box-shadow:0 6px 18px rgba(0,0,0,.32);border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:0;margin:0;padding:0;line-height:1;touch-action:none;user-select:none}
#vz-a11y>summary:active{cursor:grabbing}
#vz-a11y>summary::-webkit-details-marker{display:none}
#vz-a11y>summary::before{content:'Aa';font:700 19px/1 system-ui,sans-serif;color:#fff}
#vz-a11y[open]{width:min(360px,calc(100vw - 24px));max-height:84vh;overflow:auto;background:#f7f8fb;border-radius:18px;box-shadow:0 16px 48px rgba(0,0,0,.36);display:block}
#vz-a11y[open]>summary{position:sticky;top:0;z-index:2;width:100%;height:auto;border:0;border-radius:18px 18px 0 0;box-shadow:none;justify-content:flex-start;gap:10px;padding:14px 16px;font:700 16px/1.3 system-ui,'Noto Sans Tamil',sans-serif;color:#fff}
#vz-a11y[open]>summary::before{content:none}
#vz-a11y[open]>summary::after{content:'✕';margin-left:auto;font:700 18px/1 system-ui,sans-serif;color:#fff}
#vz-a11y select{display:block;width:calc(100% - 24px);height:auto;min-height:42px;margin:12px;padding:8px 10px;border:2px solid #2f5597;border-radius:10px;background:#fff;color:#141c2e;font:500 14px/1.35 system-ui,'Noto Sans Tamil',sans-serif;box-shadow:none}
#vz-a11y p{margin:0 12px 10px;padding:10px 12px;border-radius:10px;background:#fff3cd;border-left:4px solid #f2b705;color:#5c4400;font:500 13px/1.4 system-ui,'Noto Sans Tamil',sans-serif}
#vz-a11y p:empty{display:none}
#vz-a11y .vz-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 12px 14px}
#vz-a11y button{display:flex;align-items:center;justify-content:center;width:100%;height:auto;min-height:48px;margin:0;padding:9px 8px;background:#fff;color:#141c2e;border:2px solid #dde1ea;border-radius:12px;font:600 13px/1.35 system-ui,'Noto Sans Tamil',sans-serif;text-align:center;white-space:normal;overflow-wrap:anywhere;word-break:break-word;cursor:pointer;box-shadow:none;float:none}
#vz-a11y button:hover{border-color:#2f5597;background:#f0f4fa}
#vz-a11y button:focus-visible,#vz-a11y>summary:focus-visible,#vz-a11y select:focus-visible{outline:3px solid #f2b705;outline-offset:2px}
#vz-a11y button[aria-pressed=true]{background:#1f3a68;border-color:#1f3a68;color:#fff}
#vz-a11y button.vz-reset{grid-column:1/-1;min-height:44px;background:#e4572e;border-color:#e4572e;color:#fff}
#vz-a11y button.vz-reset:hover{background:#c9451f;border-color:#c9451f}`;
box.id='vz-a11y';box.dataset.vz=1;const grid=document.createElement('div');grid.className='vz-grid';
const sum=document.createElement('summary');sum.textContent='Accessibility';sum.setAttribute('aria-label','Accessibility settings');sum.title='Accessibility';sum.dataset.vzQuiet=1;box.append(sum);
pickLang.setAttribute('aria-label','Language');
LANGS.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;pickLang.append(o);});
pickLang.value=lang;box.append(pickLang,msg);
function apply(){H.style.filter=Object.keys(filters).filter(k=>on.has(k)).map(k=>filters[k]).join(' ');
 style.textContent=Object.keys(css).filter(k=>on.has(k)).map(k=>css[k]).join('');
 if(!on.has('Reading guide'))line.style.display='none';if(!on.has('Text magnify'))lens.style.display='none';
 box.querySelectorAll('button[data-k]').forEach(b=>{const a=on.has(b.dataset.k);b.setAttribute('aria-pressed',a);b.textContent=lang==='ta'?NAMES[b.dataset.k]:b.dataset.k;});
 sum.textContent=lang==='ta'?NAMES.Accessibility:'Accessibility';
 reset.textContent=lang==='ta'?NAMES.Reset:'Reset';
 if(on.has('Translate page'))translatePage();else restore();
 try{localStorage.setItem(KEY,JSON.stringify([...on]));}catch(e){}}
box.append(grid);[...Object.keys(filters),...Object.keys(css),...other].forEach(k=>{const b=document.createElement('button');b.type='button';b.textContent=b.dataset.k=k;b.onclick=()=>{on.has(k)?on.delete(k):on.add(k);apply();};grid.append(b);});
const reset=document.createElement('button');reset.type='button';reset.textContent='Reset';reset.className='vz-reset';reset.onclick=()=>{on.clear();apply();};grid.append(reset);
addEventListener('mousemove',e=>{if(on.has('Reading guide')){line.style.display='block';line.style.top=e.clientY+12+'px';}});
addEventListener('mouseover',e=>{if(on.has('Text magnify')&&!e.target.closest('[data-vz]')){const t=(e.target.innerText||'').trim();lens.style.display=t&&t.length<200?'block':'none';lens.textContent=t;}});
window.vzSetLang=l=>{if(l===lang)return;lang=l;pickLang.value=l;try{localStorage.setItem('vz-lang',l);}catch(e){}
 restore();showStatus('');if(l!=='en'&&l!=='ta')on.add('Translate page');apply();dispatchEvent(new CustomEvent('vz-lang',{detail:l}));};
pickLang.onchange=()=>{if(on.has('Translate page'))if(pickLang.value!=='en')engine('en',pickLang.value).catch(()=>{});window.vzSetLang(pickLang.value);};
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
box.addEventListener('toggle',()=>{if(box.open)dispatchEvent(new CustomEvent('vz-panel-open',{detail:'a11y'}));settle();});
addEventListener('vz-panel-open',e=>{if(e.detail!=='a11y'&&box.open)box.open=false;});
addEventListener('resize',settle);
addEventListener('click',onClick,true);
new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(translatePage,700);}).observe(document.body,{childList:true,subtree:true});
document.head.append(skin,style);H.append(line,lens,box);
if(Array.isArray(home)&&home.length===2&&Number.isFinite(home[0])&&Number.isFinite(home[1]))place(home[0],home[1]);
apply();
})();
