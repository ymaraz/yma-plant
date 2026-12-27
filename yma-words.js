// What users typed themselves, in the chosen language. i18n.js does the replacing; here the words are loaded,
// new texts are sent to be translated, and "המילים שלי" lets a manager correct them.
(function(){'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
let db,edit=ls.get('ymaWordsEdit')==='1',why='',timer=0,asking=false;
const shows=()=>document.querySelectorAll('[data-words-static]').forEach(b=>b.hidden=!edit);
async function load(){let old=null;try{old=JSON.parse(ls.get('ymaWords'))}catch{}
 const {data,error}=await db.rpc('yma_words_get',{p_v:old?.v??null});if(error||!data)return;
 edit=!!data.edit;ls.set('ymaWordsEdit',edit?'1':null);shows();if(!data.w)return;ls.set('ymaWords',JSON.stringify({v:data.v,w:data.w}));window.ymaI18n?.words(data.w);hints()}
// New texts: the server finds them itself and translates up to 40 at a time
async function ask(){if(asking||document.hidden)return;asking=true;try{for(let i=0;i<8;i++){const {data,error}=await db.rpc('yma_words_pending');if(error||!data)return;const {data:{session}}=await db.auth.getSession();if(!session)return;
  const r=await fetch('/api/translate',{method:'POST',headers:{Authorization:'Bearer '+session.access_token}}),j=await r.json().catch(()=>({}));why=r.ok?'':j.error||'busy';if(!r.ok||!j.n)return;await load()}}catch{}finally{asking=false}}
const soon=()=>{clearTimeout(timer);timer=setTimeout(ask,6000)};
function start(d){if(db)return;db=d;load().catch(e=>console.warn(e));soon();db.auth.onAuthStateChange?.(e=>{if(e==='SIGNED_OUT'){ls.set('ymaWords',null);ls.set('ymaWordsEdit',null)}})}
const changed=s=>{if(!db)return;if(s.has('words'))load();if([...s].some(k=>k!=='words'&&k!=='notif'))soon()};
// ---- Under a field that holds the original text: its translation
function hint(i){let h=i.nextElementSibling;if(!h?.classList.contains('ywT'))h=null;const v=i.value.trim(),t=v&&window.ymaI18n?.word(v);if(t&&t!==v){if(!h){h=document.createElement('small');h.className='ywT';h.setAttribute('data-keep','');i.after(h)}if(h.textContent!==t)h.textContent=t}else h?.remove()}
const SEL='form label>input:not([type]),form label>input[type=text],form label>textarea',hints=()=>{if(window.YMA_LANG!=='he')document.querySelectorAll(SEL).forEach(hint)};
if(window.YMA_LANG!=='he'){let q=0;new MutationObserver(m=>{if(!q&&m.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&!n.classList.contains('ywT'))))q=setTimeout(()=>{q=0;hints()},150)}).observe(document.body,{childList:true,subtree:true});document.addEventListener('input',e=>{if(e.target.matches?.(SEL))hint(e.target)})}
// ---- The screen of all the words
const css=document.createElement('style');css.textContent='.ywT{display:block;font-weight:500;opacity:.8;margin-top:4px}#ywD{border:0;border-radius:16px;padding:22px;width:min(960px,96vw);height:min(820px,94vh);max-height:none;box-sizing:border-box;background:var(--surface,var(--sur,#fff));color:var(--ink,#193324);overflow:hidden}#ywD[open]{display:flex;flex-direction:column;gap:12px}#ywD::backdrop{background:#0006}#ywD h2,#ywD p{margin:0}#ywD .t{display:flex;justify-content:space-between;align-items:center;gap:10px}#ywD .f{display:flex;flex-wrap:wrap;gap:8px}#ywD .f input{flex:1 1 220px}#ywD input{font:inherit;min-height:44px;box-sizing:border-box;width:100%;margin:0;min-width:0}#ywD button{margin:0}#ywD .l{flex:1;overflow:auto;min-height:0}#ywD .yr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:center;padding:8px 3px;border-top:1px solid var(--line,#dfe9dc)}#ywD .yh{position:sticky;top:0;background:var(--surface,var(--sur,#fff));border:0;font-weight:700;z-index:1}#ywD .yr>b{overflow-wrap:anywhere}#ywD .w{color:#8a4200;font-weight:700}.dark #ywD .w{color:#ffc58a}#ywD [aria-pressed=true]{outline:3px solid currentColor}@media(max-width:640px){#ywD{padding:14px}#ywD .yr{grid-template-columns:1fr;gap:6px}#ywD .yh{display:none}}';document.head.append(css);
const tile=()=>edit?'<button type="button" class="tile" data-words><b>המילים שלי</b><span>מה שרשמת, בשלוש שפות</span></button>':'';
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-words],[data-words-static]');if(b){e.preventDefault();e.stopPropagation();open()}},true);
async function open(){if(!db||document.getElementById('ywD'))return;const d=document.createElement('dialog');d.id='ywD';
 d.innerHTML='<div class="t"><h2>המילים שלי</h2><button type="button" class="sec secondary" data-x>סגירה</button></div><p>כל מה שרשמת באתר, בשלוש שפות. אם תרגום לא נכון, מתקנים כאן והוא משתנה בכל היישומים.</p><p class="w" role="status" hidden></p><div class="f"><input type="search" aria-label="חיפוש מילה" placeholder="חיפוש מילה"><button type="button" class="sec secondary" data-o aria-pressed="false">רק מה שעוד לא תורגם</button></div><div class="l"><p>טוען…</p></div><div><button type="button" data-s disabled>שמירה</button></div>';
 document.body.append(d);d.onclose=()=>d.remove();d.showModal();const q=s=>d.querySelector(s),note=t=>{q('.w').hidden=!t;q('.w').textContent=t||''};
 const {data,error}=await db.rpc('yma_words_list');if(error){q('.l').innerHTML='';note(error.message);return}
 const L=data.map(([s,he,en,th])=>({s,he,en,th,own:/[\u0E00-\u0E7F]/.test(s)&&!/[\u0590-\u05FF]/.test(s)})),ch=new Map();let only=false,max=60;
 // A text typed in Thai is shown with its Hebrew, all the others with their Thai
 const third=x=>x.own?'he':'th',val=(x,k)=>ch.get(x.s)?.[k]??x[k]??'',miss=x=>!x.en||!x[third(x)];
 const warn=()=>{const n=L.filter(miss).length;note(n&&why==='card'?'התרגום האוטומטי עוד לא פעיל. צריך להוסיף כרטיס אשראי בחשבון Vercel, ועד אז ממלאים כאן ידנית.':'');q('[data-o]').textContent='רק מה שעוד לא תורגם'+(n?' ('+n+')':'')};
 const draw=()=>{const s=q('[type=search]').value.trim().toLowerCase(),R=L.filter(x=>(!only||miss(x))&&(!s||[x.s,x.he,x.en,x.th].some(v=>v&&v.toLowerCase().includes(s))));
  q('.l').innerHTML='<div class="yr yh"><div>מה שרשמת</div><div>English</div><div data-keep>ไทย</div></div>'+R.slice(0,max).map(x=>{const i=L.indexOf(x),k=third(x);return `<div class="yr"><b data-src>${esc(x.s)}</b><input data-k="en" data-i="${i}" dir="ltr" maxlength="900" aria-label="English" value="${esc(val(x,'en'))}"><input data-k="${k}" data-i="${i}" dir="auto" maxlength="900" aria-label="${x.own?'עברית':'ไทย'}" value="${esc(val(x,k))}"></div>`}).join('')+(R.length>max?'<p><button type="button" class="sec secondary" data-m>להציג עוד</button></p>':'')+(R.length?'':'<p>לא נמצאו מילים</p>')};
 warn();draw();q('[type=search]').oninput=()=>{max=60;draw()};q('[data-x]').onclick=()=>{if(!ch.size||confirm('יש תיקונים שלא נשמרו. לסגור בלי לשמור?'))d.close()};q('[data-o]').onclick=e=>{only=!only;max=60;e.currentTarget.setAttribute('aria-pressed',only);draw()};
 d.addEventListener('cancel',e=>{if(ch.size&&!confirm('יש תיקונים שלא נשמרו. לסגור בלי לשמור?'))e.preventDefault()});
 q('.l').onclick=e=>{if(e.target.closest('[data-m]')){max+=100;draw()}};q('.l').oninput=e=>{const {k,i}=e.target.dataset;if(!k)return;const x=L[i];ch.set(x.s,{...ch.get(x.s),[k]:e.target.value});q('[data-s]').disabled=false};
 q('[data-s]').onclick=async e=>{const b=e.currentTarget;b.disabled=true;const rows=[...ch].map(([s,c])=>{const o={...L.find(y=>y.s===s),...c};return [s,o.he||null,o.en||null,o.th||null]});const {error}=await db.rpc('yma_words_save',{p_rows:rows});if(error){note(error.message);b.disabled=false;return}rows.forEach(r=>{const x=L.find(y=>y.s===r[0]);[,x.he,x.en,x.th]=r});ch.clear();await load();warn();draw();note('נשמר')};
}
window.ymaWords={start,changed,tile,open};shows();
const D=window.YMA_DICT||(window.YMA_DICT={});`המילים שלי|My words|คำของฉัน
מה שרשמת, בשלוש שפות|What you typed, in three languages|สิ่งที่คุณพิมพ์ ในสามภาษา
כל מה שרשמת באתר, בשלוש שפות. אם תרגום לא נכון, מתקנים כאן והוא משתנה בכל היישומים.|Everything you typed on the site, in three languages. If a translation is wrong, correct it here and it changes in all the apps.|ทุกอย่างที่คุณพิมพ์ในเว็บ ในสามภาษา ถ้าคำแปลไม่ถูกต้อง แก้ไขที่นี่แล้วจะเปลี่ยนในทุกแอป
חיפוש מילה|Search a word|ค้นหาคำ
רק מה שעוד לא תורגם|Only what is not translated yet|เฉพาะที่ยังไม่ได้แปล
מה שרשמת|What you typed|สิ่งที่คุณพิมพ์
להציג עוד|Show more|แสดงเพิ่มเติม
לא נמצאו מילים|No words found|ไม่พบคำ
יש תיקונים שלא נשמרו. לסגור בלי לשמור?|Some corrections were not saved. Close without saving?|มีการแก้ไขที่ยังไม่ได้บันทึก ปิดโดยไม่บันทึกหรือไม่
התרגום האוטומטי עוד לא פעיל. צריך להוסיף כרטיס אשראי בחשבון Vercel, ועד אז ממלאים כאן ידנית.|Automatic translation is not active yet. A credit card must be added to the Vercel account. Until then, fill in the translations here.|การแปลอัตโนมัติยังไม่เปิดใช้งาน ต้องเพิ่มบัตรเครดิตในบัญชี Vercel ระหว่างนี้ให้กรอกคำแปลที่นี่`.split('\n').forEach(l=>{const [h,e,t]=l.split('|');D[h]=[e,t]});Object.entries({שלום:['Hello','สวัสดี'],גיזום:['Pruning','ตัดแต่งกิ่ง'],ריסוס:['Spraying','พ่นยา'],דילול:['Thinning','ซอยผล'],זוגות:['Pairs','คู่'],לכבוד:['To','เรียน'],משקל:['Weight','น้ำหนัก'],'סה״כ משקל נטו:':['Total net weight:','น้ำหนักสุทธิรวม:'],'יוצר בבית אריזה':['Packed at the packing house','บรรจุที่โรงคัดบรรจุ']}).forEach(([k,v])=>D[k]||(D[k]=v));
})();
