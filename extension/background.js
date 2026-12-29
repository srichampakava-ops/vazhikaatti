// Web pages cannot reach the local server directly, so the extension asks for them.
function bytesToBase64(buffer){
 const bytes=new Uint8Array(buffer),chunk=8192;let s='';
 for(let i=0;i<bytes.length;i+=chunk)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+chunk));
 return btoa(s);
}
chrome.runtime.onMessage.addListener((m,sender,done)=>{
 if(!m||!m.speak)return;
 fetch('http://127.0.0.1:8000/speak',{
  method:'POST',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({text:m.speak,lang:m.lang||''})
 }).then(async r=>{
  const ctype=(r.headers.get('Content-Type')||'').toLowerCase();
  if(ctype.includes('audio/mpeg')&&r.ok){
   return {audio:bytesToBase64(await r.arrayBuffer())};
  }
  const data=await r.json().catch(()=>({error:'Speech server returned HTTP '+r.status+'.'}));
  return data&&data.error?data:{error:'Speech server returned HTTP '+r.status+'.'};
 }).then(done,()=>done({error:'Start server.py from the vazhikaatti_part1e folder first.'}));
 return true;
});
