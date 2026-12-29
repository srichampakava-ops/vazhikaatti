const TEXT={
en:{title:'What do you need?',go:'Find',hint:'Example: I need an income certificate',confirm:'Did you mean',yes:'Yes, show me',no:'No',none:'That service is not available here.',
apply:'Apply for income certificate',status:'Check application status',fix:'Fix rejected application',start:'Start application',next:'Next',back:'Back',repeat:'Repeat',
press:'Press the highlighted button.',fill:'Fill this, then press Next.',review:'Check your details',read:'Read my details',submit:'Submit application',
demo:'Demo: choose the sample rejection',rejected:'Your application was rejected.',fixnow:'Fix this now',accepted:'Sample application accepted.',noapp:'No application yet.',required:'This is needed.',short:'Enter the full address.',number:'Enter a number above zero.',filetype:'Choose a JPG, PNG or PDF file.',change:'Change this before continuing.'},
ta:{title:'உங்களுக்கு என்ன வேண்டும்?',go:'தேடு',hint:'உதாரணம்: வருமான சான்றிதழ் வேண்டும்',confirm:'நீங்கள் கேட்பது',yes:'ஆம், வழி காட்டு',no:'இல்லை',none:'இந்த சேவை இங்கு இல்லை.',
apply:'வருமான சான்றிதழுக்கு விண்ணப்பி',status:'விண்ணப்ப நிலையைப் பார்',fix:'நிராகரிக்கப்பட்ட விண்ணப்பத்தைத் திருத்து',start:'விண்ணப்பத்தைத் தொடங்கு',next:'அடுத்து',back:'பின்செல்',repeat:'மீண்டும் சொல்',
press:'மஞ்சள் கோடு உள்ள பொத்தானை அழுத்துங்கள்.',fill:'இதை நிரப்பி, அடுத்து என்பதை அழுத்துங்கள்.',review:'உங்கள் விவரங்களைச் சரிபாருங்கள்',read:'என் விவரங்களை வாசி',submit:'விண்ணப்பத்தைச் சமர்ப்பி',
demo:'டெமோ: நிராகரிப்புக் காரணத்தைத் தேர்வு செய்',rejected:'உங்கள் விண்ணப்பம் நிராகரிக்கப்பட்டது.',fixnow:'இப்போதே திருத்து',accepted:'மாதிரி விண்ணப்பம் ஏற்கப்பட்டது.',noapp:'இன்னும் விண்ணப்பம் இல்லை.',required:'இது அவசியம்.',short:'முழு முகவரியை எழுதுங்கள்.',number:'பூஜ்ஜியத்தை விட பெரிய எண் எழுதுங்கள்.',filetype:'JPG, PNG அல்லது PDF கோப்பைத் தேர்வு செய்யுங்கள்.',change:'தொடரும் முன் இதை மாற்றுங்கள்.'}};
const FIELDS=[
{id:'name',type:'text',en:'Name as on your ID',ta:'அடையாள அட்டையில் உள்ள பெயர்'},
{id:'address',type:'text',en:'Full address',ta:'முழு முகவரி'},
{id:'income',type:'number',en:'Yearly income (sample)',ta:'ஆண்டு வருமானம் (மாதிரி)'},
{id:'addrProof',type:'file',en:'Address proof',ta:'முகவரிச் சான்று'},
{id:'incomeProof',type:'file',en:'Income proof',ta:'வருமானச் சான்று'},
{id:'photo',type:'file',en:'Photo',ta:'புகைப்படம்'}];
const REASONS=[
{field:'addrProof',en:'Address proof is missing. Upload it again.',ta:'முகவரிச் சான்று இல்லை. மீண்டும் பதிவேற்றுங்கள்.'},
{field:'name',en:'Your name does not match your ID. Type it exactly as on the ID.',ta:'பெயர் அடையாள அட்டையுடன் பொருந்தவில்லை. அதில் உள்ளபடியே எழுதுங்கள்.'},
{field:'photo',en:'The photo is unclear. Upload a clear photo.',ta:'புகைப்படம் தெளிவாக இல்லை. தெளிவான படத்தைப் பதிவேற்றுங்கள்.'},
{field:'incomeProof',en:'Income proof is missing. Upload it again.',ta:'வருமானச் சான்று இல்லை. மீண்டும் பதிவேற்றுங்கள்.'},
{field:'address',en:'The address is wrong or incomplete. Enter the full address.',ta:'முகவரி தவறு அல்லது முழுமையில்லை. முழு முகவரியை எழுதுங்கள்.'}];
