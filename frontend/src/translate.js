// English to Tamil translation (Chrome's built-in Translator API) with read aloud.
(function(){
const box=document.createElement('section');box.className='stack';
box.innerHTML='<h2>English → தமிழ்</h2><textarea id="en" rows="4" aria-label="English text" placeholder="Type or paste English text"></textarea><button id="tr">Translate / மொழிபெயர்</button><p id="ta" lang="ta" role="status"></p><button id="ra">Read aloud / வாசி</button><button id="st">Stop</button>';
document.querySelector('main').append(box);
const q=s=>box.querySelector(s),input=q('#en'),out=q('#ta');let translator,result='';
input.oninput=()=>{result='';out.textContent='';};
q('#tr').onclick=async()=>{const text=input.value.trim();result='';
 if(!text){out.textContent='Type some English text first.';return;}
 if(!('Translator' in self)){out.textContent='Translation is not available in this browser. Use desktop Chrome 138 or newer.';return;}
 out.textContent='Translating… the first time can take a while.';
 try{translator=translator||await Translator.create({sourceLanguage:'en',targetLanguage:'ta'});
  result=await translator.translate(text);out.textContent=result;}
 catch(e){out.textContent='Could not translate: '+e.message;}};
q('#ra').onclick=()=>{if(!result){out.textContent='Translate something first.';return;}
 speechSynthesis.cancel();window.vzSpeakAsIs(result);};
q('#st').onclick=()=>speechSynthesis.cancel();
})();
