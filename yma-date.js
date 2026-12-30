// "Confirm date update": every change to a date that is already on record opens this window first. Shared by all the apps.
// ymaDate.ask({sub,name,from,to,moves,note}) -> true or false. Forms: <form data-ed> (an existing record) is asked about by itself on saving.
// Date fields that save on their own carry data-date or data-late: typing waits for Enter or for leaving the field, a pick from the calendar counts at once.
// Loaded before i18n.js, so its texts join the translator.
(function(){'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),NONE='ללא תאריך',NO='בוטל. התאריך לא השתנה';
const fmt=d=>d?String(d).slice(0,10).split('-').reverse().join('.'):NONE,gap=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const st=document.createElement('style');st.textContent=`dialog.ydt{box-sizing:border-box;width:460px;max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);overflow:auto;border:0;border-radius:18px;padding:22px;margin:auto;background:#fff;color:#193324;box-shadow:0 18px 50px #10221850;font-size:15px;line-height:1.45}dialog.ydt::backdrop{background:#10221873}.ydt h2{margin:0;font-size:22px;font-weight:800;color:inherit}.ydt p{margin:0;color:#55695d}.ydt .y1{display:flex;flex-direction:column;gap:16px}.ydt .y2{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;background:#f4f9f1;border-radius:14px;padding:14px 16px}.ydt .y2 small{display:block;font-size:13px;color:#55695d}.ydt .y2 b{font-size:19px;white-space:nowrap}.ydt .y2 .n{color:#17683f}.ydt .y2 i{font-style:normal;font-size:22px;color:#55695d}.ydt .y2 em{font-style:normal;background:#193324;color:#fff;border-radius:20px;padding:4px 12px;font-weight:700;font-size:14px;white-space:nowrap}.ydt .y3{border:1px solid #e1e9e4;border-radius:12px;margin-top:6px;max-height:230px;overflow:auto}.ydt .y3 div{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:8px;padding:7px 14px}.ydt .y3 div+div{border-top:1px solid #edf2ee}.ydt .y3 span+span{color:#55695d}.ydt .y4{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ydt .y4 button{font:inherit;font-size:16px;font-weight:700;min-height:48px;margin:0;padding:8px;border-radius:12px;cursor:pointer;border:1px solid #cfdcd3!important;background:#fff!important;color:#193324!important}.ydt .y4 .g{background:#17683f!important;border-color:#17683f!important;color:#fff!important}
.ydtT{position:fixed;inset-block-end:24px;inset-inline-start:24px;z-index:9999;background:#193324;color:#fff;border-radius:12px;padding:12px 18px;font-weight:700;margin:0;border:0}
.ydh{margin:6px 0 0}.frs{display:flex;flex-direction:column;gap:6px;flex:0 1 180px}.frs label{flex:none!important}.frs button{min-height:40px;padding:4px 10px;margin:0;border:2px solid #0d5f56;border-radius:10px;background:transparent;color:#0d5f56;font-weight:700}.frs button[aria-pressed=true]{background:#0d5f56;color:#fff}.dark .frs button{border-color:#7cc4b6;color:#a9e0d5}.dark .frs button[aria-pressed=true]{background:#0d5f56;color:#fff}.flt:has(>.frs){align-items:start}.flt:has(>.frs)>.acts,.flt:has(>.frs)>button{margin-top:26px}
@media(max-width:820px){.frs{flex:1 1 140px}.flt:has(>.frs)>.acts,.flt:has(>.frs)>button{margin-top:0}}
@media(max-width:560px){dialog.ydt{width:100vw;max-width:100vw;margin:auto 0 0;border-radius:22px 22px 0 0;padding:20px 18px 26px}.ydt .y4{grid-template-columns:1fr}}`;document.head.append(st);
let open=null;
function ask({sub='',name='',from,to,moves=[],note='',head='גם התאריכים האלה יתעדכנו'}){if(open)return Promise.resolve(false);return new Promise(ok=>{const d=open=document.createElement('dialog');d.className='ydt';d.dir=document.documentElement.dir||'rtl';d.setAttribute('aria-labelledby','ydtT');
 const n=from&&to?gap(from,to):0,rows=moves.filter(m=>(m[1]||'')!==(m[2]||''));
 d.innerHTML=`<div class="y1"><div><h2 id="ydtT">אישור עדכון תאריך</h2><p>${sub?`<span data-keep>${esc(sub)}</span>`:''}${sub&&name?' · ':''}${name?`<span>${esc(name)}</span>`:''}</p></div><div class="y2"><div><small>היום רשום</small><b>${esc(from===undefined?'תאריכים שונים':fmt(from))}</b></div><i aria-hidden="true">←</i><div><small>תאריך חדש</small><b class="n">${esc(to===undefined?'חישוב מחדש':fmt(to))}</b></div>${n?`<em dir="auto"><span>${n>0?'+':'−'}${Math.abs(n)} ${Math.abs(n)===1?'יום':'ימים'}</span></em>`:''}</div>${rows.length?`<div><b>${head}</b><div class="y3">${rows.map(m=>`<div><span${m[3]?' data-keep':''}>${esc(m[0])}</span><span>${fmt(m[1])}</span><b>${fmt(m[2])}</b></div>`).join('')}</div></div>`:`<p>${esc(note||'רק התאריך הזה משתנה.')}</p>`}<div class="y4"><button type="button" class="g">אישור עדכון</button><button type="button">ביטול</button></div></div>`;
 let r=false;const [y,x]=d.querySelectorAll('.y4 button');y.onclick=()=>{r=true;d.close()};x.onclick=()=>d.close();d.addEventListener('keydown',e=>e.stopPropagation());d.onclose=()=>{open=null;d.remove();ok(r)};document.body.append(d);d.showModal();y.focus()})}
// A short message that also shows above an open window
let tt=0;function say(t=NO){document.querySelector('.ydtT')?.remove();const e=document.createElement('div');e.className='ydtT';e.setAttribute('role','status');e.textContent=t;([...document.querySelectorAll('dialog[open]')].at(-1)||document.body).append(e);clearTimeout(tt);tt=setTimeout(()=>e.remove(),3500)}
// ---- Fields that save on their own
const LATE='input[type=date][data-date],input[type=date][data-late]',late=t=>t?.matches?.(LATE),fire=t=>t.dispatchEvent(new Event('change',{bubbles:true}));
document.addEventListener('keydown',e=>{const t=e.target;if(!late(t))return;if(e.key==='Enter'){if(t._p){e.preventDefault();e.stopImmediatePropagation();t._p=t._k=0;fire(t)}}else if(!/^(Tab|Shift|Escape)$/.test(e.key))t._k=1},true);
document.addEventListener('change',e=>{const t=e.target;if(late(t)&&t._k){e.stopImmediatePropagation();t._p=1}},true);
document.addEventListener('focusout',e=>{const t=e.target;if(!late(t))return;t._k=0;if(t._p){t._p=0;if(t.isConnected)fire(t)}},true);
// ---- Forms of an existing record: asked on saving, only about dates that changed
const label=i=>[...(i.closest('label')?.childNodes||[])].filter(n=>n!==i&&!n.contains?.(i)).map(n=>n.textContent).join(' ').replace(/\s*\(.*\)\s*$/,'').trim()||i.getAttribute('aria-label')||'';
document.addEventListener('submit',async e=>{const f=e.target;if(!f.matches?.('form[data-ed]'))return;const L=[...f.elements].filter(i=>i.type==='date'&&i.value!==i.defaultValue),key=L.map(i=>i.name+i.value).join();if(!L.length||f._yd===key)return;
 e.preventDefault();e.stopImmediatePropagation();const b=e.submitter,box=f.closest('dialog,main,section')||f,[a,...o]=L,ok=await ask({name:[box.querySelector('h1,h2')?.textContent.trim(),label(a)].filter(Boolean).join(' · '),from:a.defaultValue,to:a.value,moves:o.map(i=>[label(i),i.defaultValue,i.value])});
 if(ok){f._yd=key;b&&b.form===f&&!b.disabled?f.requestSubmit(b):f.requestSubmit()}else{for(const i of L){i.value=i.defaultValue;fire(i)}say()}},true);
// ---- An empty date field takes this year by itself: the first digit fills in today, and it is typed over the day. Not in YmaWatermelon (the main page)
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date()),home=/^\/(index\.html)?$/.test(location.pathname);
if(!home){document.addEventListener('keydown',e=>{const t=e.target;if(!t.matches?.('input[type=date]')||!/^\d$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||t.readOnly||t.disabled||t.value||t.validity.badInput)return;t.value=today();t._y=1},true);
 document.addEventListener('input',e=>{e.target._y=0},true);
 // The day typed is today's: nothing changed for the browser, so it is told here
 document.addEventListener('keyup',e=>{const t=e.target;if(t._y){t._y=0;t.dispatchEvent(new Event('input',{bubbles:true}));fire(t)}},true)}
// ---- Filters by dates open on the current month. hint: says so under an empty list
const month=()=>{const t=today(),[y,m]=t.split('-').map(Number);return [t.slice(0,8)+'01',t.slice(0,8)+new Date(Date.UTC(y,m,0)).getUTCDate()]};
const hint=(o,F)=>{const e=(F.from||F.to)&&o&&!o.querySelector('tbody tr')&&o.querySelector('.empty');if(e){const p=document.createElement('p');p.className='ydh';p.textContent='מוצגים רק התאריכים שבסינון.';e.append(p)}};
window.ymaDate={ask,say,fmt,NO,month,hint};
// ---- Texts: Hebrew|English|Thai
const D=window.YMA_DICT||(window.YMA_DICT={});`אישור עדכון תאריך|Confirm date update|ยืนยันการเปลี่ยนวันที่
אישור עדכון|Confirm update|ยืนยัน
מתחילת העונה|From the season’s start|ตั้งแต่เริ่มฤดูกาล
מוצגים רק התאריכים שבסינון.|Only the dates in the filter are shown.|แสดงเฉพาะวันที่ในตัวกรอง
ביטול|Cancel|ยกเลิก
היום רשום|Currently|วันที่เดิม
תאריך חדש|New date|วันที่ใหม่
ללא תאריך|No date|ไม่มีวันที่
תאריכים שונים|Different dates|หลายวันที่
חישוב מחדש|Recalculated|คำนวณใหม่
גם התאריכים האלה יתעדכנו|These dates change too|วันที่เหล่านี้จะเปลี่ยนด้วย
התאריכים שיתעדכנו|The dates that will change|วันที่ที่จะเปลี่ยน
רק התאריך הזה משתנה.|Only this date changes.|เปลี่ยนเฉพาะวันที่นี้
התאריך עודכן|The date was updated|เปลี่ยนวันที่แล้ว
שינוי תאריך|Change date|เปลี่ยนวันที่
תאריך סיום|End date|วันที่สิ้นสุด
בוטל. התאריך לא השתנה|Cancelled. The date did not change|ยกเลิกแล้ว วันที่ไม่เปลี่ยน`.split('\n').forEach(x=>{const [h,e,t]=x.split('|');D[h]=D[h]||[e,t]});
window.YMA_PAT=[[/^([+−]\d+) ימים$/g,['$1 days','$1 วัน']],[/^([+−]1) יום$/g,['$1 day','$1 วัน']]].concat(window.YMA_PAT||[])})();
