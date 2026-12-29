let lang='en',data={},step=0,app=null,fixing=null,lastSaid='';
const $=s=>document.querySelector(s),T=k=>TEXT[lang][k];
function speak(t){lastSaid=t;if(!window.speechSynthesis)return;if(Date.now()-(window.vzSpoke||0)>300)speechSynthesis.cancel();window.vzSpeak(t);}
function el(tag,text,fn){const e=document.createElement(tag);if(text)e.textContent=text;if(fn)e.onclick=fn;return e;}
function say(t,extra=[]){const b=$('#say');b.replaceChildren(el('p',t));const r=el('div');r.className='row';r.append(...extra,el('button',T('repeat'),()=>speak(lastSaid)));b.append(r);speak(t);}
function guide(node,msg){document.querySelectorAll('.guide').forEach(n=>n.classList.remove('guide'));node.classList.add('guide');node.scrollIntoView({block:'center'});say(msg||T('press'));}
function screen(title,...nodes){const v=$('#view');v.className='stack';v.replaceChildren(el('h2',title),...nodes);}
function home(goal){const b={apply:el('button',T('apply'),()=>start(!!goal)),status:el('button',T('status'),status),fix:el('button',T('fix'),status)};
 screen('',...Object.values(b));if(goal)guide(b[goal]);}
function start(guided){const b=el('button',T('start'),()=>{data={};app=null;fixing=null;step=0;question();});screen(T('apply'),b,el('button',T('back'),()=>home()));if(guided)guide(b);}
function question(){const f=FIELDS[step],i=el('input');i.type=f.type;i.id=f.id;if(f.type==='file')i.accept='.jpg,.jpeg,.png,.pdf';else i.value=data[f.id]||'';
 const err=el('p');err.className='error';err.setAttribute('role','alert');
 const next=el('button',T('next'),()=>{const val=f.type==='file'?(i.files[0]?.name||(fixing?'':data[f.id])):i.value;
  let e=validate(f.type,f.id,val);
  if(!e&&fixing&&f.type!=='file'&&val.trim()===data[f.id])e='change';
  if(e){err.textContent=T(e);speak(T(e));return;}
  data[f.id]=val.trim();if(fixing||++step===FIELDS.length)review();else question();});
 const back=el('button',T('back'),()=>{if(fixing)status();else if(step){step--;question();}else home();});
 screen(f[lang],i,err,next,back);guide(i,f[lang]+'. '+(fixing?fixing[lang]:T('fill')));}
function review(){const list=el('ul');list.translate=false;FIELDS.forEach(f=>list.append(el('li',f[lang]+': '+data[f.id])));
 const pick=el('select');REASONS.forEach((r,n)=>{const o=el('option',r[lang]);o.value=n;pick.append(o);});
 const label=el('label',T('demo'));label.append(pick);pick.style.maxWidth='100%';
 const send=el('button',T('submit'),()=>{app={state:fixing?'ok':'rejected',reason:REASONS[pick.value]};fixing=null;status();});
 screen(T('review'),list,el('button',T('read'),()=>speak(list.innerText)),...(fixing?[]:[label]),send,el('button',T('back'),()=>{step=fixing?FIELDS.findIndex(f=>f.id===fixing.field):FIELDS.length-1;question();}));
 guide(send,T('review'));}
function status(){if(!app){screen(T('noapp'),el('button',T('back'),()=>home()));say(T('noapp'));return;}
 if(app.state==='ok'){screen(T('accepted'),el('button',T('back'),()=>home()));say(T('accepted'));return;}
 const b=el('button',T('fixnow'),()=>{fixing=app.reason;step=FIELDS.findIndex(f=>f.id===fixing.field);question();});
 screen(T('rejected'),el('p',app.reason[lang]),b);guide(b,T('rejected')+' '+app.reason[lang]);}
async function find(){const g=matchIntent($('#q').value)||matchIntent(await window.vzToEnglish($('#q').value));if(!g){say(T('none'));return;}
 say(T('confirm')+': '+T(g)+'?',[el('button',T('yes'),()=>home(g)),el('button',T('no'),()=>{$('#q').value='';say(T('title'));})]);}
function setLang(l,fromPanel){lang=l;document.documentElement.lang=l;$('#title').textContent=T('title');$('#go').textContent=T('go');$('#q').placeholder=T('hint');$('#lang').textContent=l==='en'?'தமிழ்':'English';$('#say').replaceChildren();home();if(!fromPanel)window.vzSetLang?.(l);}
$('#lang').onclick=()=>setLang(lang==='en'?'ta':'en');$('#go').onclick=find;$('#q').onkeydown=e=>{if(e.key==='Enter')find();};
$('#mic').onclick=()=>listen(localStorage.getItem('vz-lang')||lang,t=>{$('#q').value=t;find();},say);
addEventListener('vz-lang',e=>{setLang(e.detail==='ta'?'ta':'en',true);});
let saved='en';try{saved=localStorage.getItem('vz-lang')||'en';}catch(e){}
setLang(saved==='ta'?'ta':'en',true);
