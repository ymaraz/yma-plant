// Season change, archive and recycle bin, one set of screens for every app. Each app gives its own texts and rows and sees only its own data.
// An app calls ymaSeason({...}) and gets {tiles(), can(sub), open(sub)}; the database functions are app_season, app_season_change, app_season_undo, app_trash, app_restore.
// Loaded before i18n.js, so its texts join the translator.
(function(){'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),K=v=>`<bdi data-keep>${esc(v??'')}</bdi>`,WORD='חילוף עונה';
const T=[['season',WORD],['arc','ארכיון'],['trash','סל מחזור']];
const l=document.createElement('link');l.rel='stylesheet';l.href='/yma-season.css';document.head.append(l);
const lib=()=>window.XLSX?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.mini.min.js';s.onload=ok;s.onerror=()=>no(new Error('אין חיבור לאינטרנט. נסו שוב.'));document.head.append(s)});
// A cell: text of the app itself is translated; what a person typed is given as {k:text} and stays as it is
const cell=v=>v&&typeof v==='object'?K(v.k):typeof v==='number'?v.toLocaleString('he-IL',{maximumFractionDigits:2}):esc(v??''),plain=v=>v&&typeof v==='object'?v.k??'':typeof v==='string'&&window.ymaTr?window.ymaTr(v):v??'';
const date=t=>new Intl.DateTimeFormat('he-IL',{timeZone:'Asia/Jerusalem',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(t));
window.ymaSeason=C=>{const IN=/^[A-Z]/.test(C.name)?'ב-'+C.name:'ב'+C.name,rpc=(f,a)=>C.run(C.db.rpc(f,{p_app:C.app,...a})),S={info:()=>rpc('app_season'),change:(w,s)=>rpc('app_season_change',{p_confirm:w,p_from:s}),undo:()=>rpc('app_season_undo'),
  trash:async()=>(await rpc('app_trash')).map(r=>({id:r.id,at:r.at,who:r.who,...C.item(r.tbl,r.data)})),restore:id=>rpc('app_restore',{p_id:id}),...C.source};
 let now='',kind='',seq=0,F={};
 const can=s=>s==='season'?C.admin():s==='arc'?C.can('arch','v'):s==='trash'&&C.can('trash','v'),go=s=>C.go?C.go(s):location.hash='#set/'+s;
 const busy=(b,fn)=>async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(x){C.toast(x.message,true)}finally{if(b.isConnected)b.disabled=false}};
 const sure=(b,t)=>{if(b.dataset.sure)return true;const o=b.textContent;b.dataset.sure=1;b.textContent=t;setTimeout(()=>{if(b.isConnected&&!b.disabled){delete b.dataset.sure;b.textContent=o}},5000);return false};
 function frame(sub,title,mut,body,btns=''){const el=C.el(sub);el.innerHTML=`<div class="sn" style="--sn:${C.ink}"><div class="snr snx">${C.back?`<a class="snb" href="${C.back}">→ חזרה להגדרות</a>`:''}${T.filter(t=>can(t[0])).map(([k,n])=>`<button type="button" class="snp" data-go="${k}" aria-pressed="${k===sub}">${n}</button>`).join('')}</div><div class="snh"><div><h1>${title}</h1>${mut?`<div class="snm">${mut}</div>`:''}</div><div class="snr snx">${btns}</div></div>${body}</div>`;el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>b.dataset.go===sub?open(sub):go(b.dataset.go));return el}
 async function open(sub){const n=++seq,el=C.el(sub);if(now!==sub||!el.querySelector('.sn')){F={};kind='';frame(sub,T.find(t=>t[0]===sub)[1],'','<div class="snc sne">טוען…</div>')}now=sub;
  const live=()=>n===seq&&(!C.on||C.on(sub));
  try{await ({season,arc,trash})[sub](sub,live)}catch(x){if(live())frame(sub,T.find(t=>t[0]===sub)[1],'',`<div class="snc sne">${esc(x.message)}</div>`)}}
 // ---- Season change
 async function season(sub,live){const i=await S.info(),s=C.years?F.year||i.season:i.season,d=s&&await C.plan(s);if(!live())return;
  if(i.undo){const el=frame(sub,WORD,'רק '+IN,`<div class="snc sno"><h2>עונת ${s} פתוחה</h2><p>כל נתוני ${s-1} נמצאים בארכיון של ${C.name}. אפשר לבטל את החילוף כל עוד לא נרשם דיווח בעונה החדשה.</p><div class="snr"><button type="button" id="snA">לארכיון ${s-1}</button><button type="button" id="snU">ביטול החילוף</button></div></div>`);
   el.querySelector('#snA').onclick=()=>go('arc');const u=el.querySelector('#snU');u.onclick=busy(u,async()=>{if(!sure(u,'לבטל את החילוף? לחצו שוב'))return;await S.undo();C.toast('החילוף בוטל');await C.after()});return}
  const pick=C.years?`<div class="snc snf"><label>איזו עונה לסגור<select id="snY"><option value="">בחירה</option>${i.years.map(y=>`<option${y===s?' selected':''}>${y}</option>`).join('')}</select></label></div>`:'';
  const el=frame(sub,WORD,'רק '+IN+'. בשאר היישומים לא משתנה כלום',pick+(!s?'':`<div class="sny"><span>עונת ${s}</span><i aria-hidden="true">←</i><span>${C.years?'ארכיון':'עונת '+(s+1)}</span></div><div class="snn">${d.counts.map(([v,t])=>`<div><b>${cell(v)}</b>${t}</div>`).join('')}</div><div class="sn2"><div class="snc"><h2>עובר לארכיון</h2><ul>${d.out.map(x=>`<li>${x}</li>`).join('')}</ul></div><div class="snc"><h2>נשאר לעונה החדשה</h2><ul>${d.stay.map(x=>`<li>${x}</li>`).join('')}</ul></div></div>${d.warn?`<div class="snw">${d.warn}</div>`:''}<div class="snc snf"><label>לאישור כותבים: ${K(WORD)}<input id="snI" autocomplete="off"></label><button type="button" class="sng" id="snG" disabled>${C.years?'העברת '+s+' לארכיון':'מעבר לעונת '+(s+1)}</button></div>`));
  const y=el.querySelector('#snY');if(y)y.onchange=()=>{F.year=Number(y.value)||null;open(sub)};if(!s)return;
  const inp=el.querySelector('#snI'),g=el.querySelector('#snG');inp.oninput=()=>g.disabled=inp.value.trim()!==WORD;g.onclick=busy(g,async()=>{if(inp.value.trim()!==WORD)return;await S.change(WORD,s);C.toast('העונה הוחלפה');F={};await C.after()})}
 // ---- Archive, to look at only
 async function arc(sub,live){const i=await S.info();if(!i.past.length){if(live())frame(sub,'ארכיון','רק העונות של '+C.name+'. צפייה בלבד',`<div class="snc sne">הארכיון ריק. אחרי חילוף העונה הראשון תופיע כאן עונת ${i.season}.</div>`);return}
  if(!i.past.includes(F.s))F.s=i.past[0];if(!F.d||F.ds!==F.s){F.d=await C.archive(F.s);F.ds=F.s}if(!live())return;
  const D=F.d,v=D.views.find(x=>x.k===F.v)||D.views[0],gs=v.g==null?[]:[...new Set(v.rows.map(r=>String(r[v.g]?.k??r[v.g]??'')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'he',{numeric:true}));if(!gs.includes(F.g))F.g='';
  const L=F.g?v.rows.filter(r=>String(r[v.g]?.k??r[v.g])===F.g):v.rows,isK=v.g!=null&&v.rows.some(r=>r[v.g]?.k!=null);
  const el=frame(sub,'ארכיון','רק העונות של '+C.name+'. צפייה בלבד',`<div class="snc snf snx"><label>עונה<select id="snS">${i.past.map(x=>`<option${x===F.s?' selected':''}>${x}</option>`).join('')}</select></label>${D.views.length>1?`<label>מה להציג<select id="snV">${D.views.map(x=>`<option value="${x.k}"${x===v?' selected':''}>${x.n}</option>`).join('')}</select></label>`:''}${gs.length>1?`<label>${D.group}<select id="snQ"><option value="">הכול</option>${gs.map(x=>`<option value="${esc(x)}"${x===F.g?' selected':''}${isK?' data-keep':''}>${esc(x)}</option>`).join('')}</select></label>`:''}</div><div class="snc snt">${L.length?`<table><thead><tr>${v.cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${L.map(r=>`<tr>${r.map(c=>`<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<div class="sne">אין רשומות</div>'}</div>`,'<button type="button" id="snE">ייצוא לאקסל</button><button type="button" id="snP" data-pdf>הדפסה</button>');
  for(const [id,k] of [['snS','s'],['snV','v'],['snQ','g']]){const e=el.querySelector('#'+id);if(e)e.onchange=()=>{F[k]=k==='s'?Number(e.value):e.value;if(k!=='g')F.g='';open(sub)}}
  el.querySelector('#snP').onclick=()=>window.print();const x=el.querySelector('#snE');x.onclick=busy(x,async()=>{await lib();const ws=XLSX.utils.aoa_to_sheet([v.cols.map(plain),...L.map(r=>r.map(plain))]),wb=XLSX.utils.book_new();ws['!cols']=v.cols.map(()=>({wch:16}));wb.Workbook={Views:[{RTL:document.documentElement.dir==='rtl'}]};XLSX.utils.book_append_sheet(wb,ws,String(F.s));XLSX.writeFile(wb,C.file+'-archive-'+F.s+'-'+v.k+'.xlsx')})}
 // ---- Recycle bin
 async function trash(sub,live){const L=await S.trash();if(!live())return;const ks=[...new Set(L.map(r=>r.kind))],E=C.can('trash','e');if(!ks.includes(kind))kind='';
  const draw=()=>{const R=kind?L.filter(r=>r.kind===kind):L,el=frame(sub,'סל מחזור','רק מה שנמחק '+IN+'. אפשר לשחזר במשך 30 יום',(ks.length>1?`<div class="snr">${['',...ks].map((k,i)=>`<button type="button" class="snp snk" data-k="${i}" aria-pressed="${k===kind}">${k||'הכול'}</button>`).join('')}</div>`:'')+`<div class="snc snt">${R.length?`<table><thead><tr><th>סוג</th><th>מה נמחק</th><th>נמחק</th><th>מי מחק</th><th>נשארו</th>${E?'<th></th>':''}</tr></thead><tbody>${R.map(r=>`<tr><td>${r.kind}</td><td>${r.text}</td><td>${date(r.at)}</td><td>${K(r.who)}</td><td>${Math.max(0,30-Math.floor((Date.now()-Date.parse(r.at))/864e5))} ימים</td>${E?`<td><button type="button" data-r="${esc(r.id)}">שחזור</button></td>`:''}</tr>`).join('')}</tbody></table>`:'<div class="sne">סל המחזור ריק</div>'}</div>`);
   el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{kind=['',...ks][b.dataset.k];draw()});
   el.querySelectorAll('[data-r]').forEach(b=>b.onclick=busy(b,async()=>{await S.restore(L.find(r=>String(r.id)===b.dataset.r).id);C.toast('שוחזר');await C.reload();if(live())await open(sub)}))};draw()}
 return {open,can,K,sub:s=>T.some(t=>t[0]===s),tiles:s=>[['season',WORD,`סגירת ${s} ופתיחת ${s+1}`],['arc','ארכיון','העונות הקודמות, לצפייה בלבד'],['trash','סל מחזור','שחזור של מה שנמחק, עד 30 יום']].filter(t=>can(t[0]))}};
// ---- Texts: Hebrew|English|Thai
const D=window.YMA_DICT||(window.YMA_DICT={});`חילוף עונה|Season change|เปลี่ยนฤดูกาล
בית האריזה|the packing house|โรงคัดบรรจุ
ארכיון|Archive|คลังเก็บ
סל מחזור|Recycle bin|ถังขยะ
הכול|All|ทั้งหมด
העונות הקודמות, לצפייה בלבד|Past seasons, view only|ฤดูกาลก่อน ดูได้อย่างเดียว
שחזור של מה שנמחק, עד 30 יום|Restore what was deleted, up to 30 days|กู้คืนรายการที่ลบ ภายใน 30 วัน
סגירת העונה ופתיחת עונה חדשה|Close the season and open a new one|ปิดฤดูกาลและเปิดฤดูกาลใหม่
עובר לארכיון|Goes to the archive|ย้ายไปคลังเก็บ
נשאר לעונה החדשה|Stays for the new season|อยู่ต่อในฤดูกาลใหม่
לאישור כותבים:|To confirm, type:|พิมพ์เพื่อยืนยัน:
איזו עונה לסגור|Season to close|ฤดูกาลที่จะปิด
בחירה|Choose|เลือก
ביטול החילוף|Undo the change|ยกเลิกการเปลี่ยน
לבטל את החילוף? לחצו שוב|Undo the change? Press again|ยกเลิกการเปลี่ยนหรือไม่ กดอีกครั้ง
החילוף בוטל|The change was undone|ยกเลิกการเปลี่ยนแล้ว
העונה הוחלפה|The season was changed|เปลี่ยนฤดูกาลแล้ว
אין רשומות|No records|ไม่มีรายการ
מה להציג|Show|แสดง
מה נמחק|What was deleted|สิ่งที่ลบ
נמחק|Deleted|ลบเมื่อ
מי מחק|Deleted by|ผู้ลบ
נשארו|Left|เหลือ
שחזור|Restore|กู้คืน
שוחזר|Restored|กู้คืนแล้ว
סל המחזור ריק|The recycle bin is empty|ถังขยะว่าง
הדפסה|Print|พิมพ์
ייצוא לאקסל|Export to Excel|ส่งออกเป็น Excel
סוג|Type|ประเภท
עונה|Season|ฤดูกาล
טוען…|Loading…|กำลังโหลด…
→ חזרה להגדרות|→ Back to settings|→ กลับไปการตั้งค่า
סיכום|Summary|สรุป
עבודות|Jobs|งาน
עבודות שבוצעו|Jobs done|งานที่ทำแล้ว
עבודות פתוחות|Open jobs|งานที่ค้าง
דיווחי השקיה|Irrigation reports|รายงานการให้น้ำ
דיווח השקיה|Irrigation report|รายงานการให้น้ำ
תוכנית השקיה|Irrigation plan|แผนการให้น้ำ
שלב בתוכנית השקיה|Irrigation plan stage|ขั้นในแผนการให้น้ำ
צוות|Crew|ทีมงาน
בוצעו|Done|ทำแล้ว
לצפות בארכיון|View the archive|ดูคลังเก็บ
לראות עונות קודמות|View past seasons|ดูฤดูกาลก่อน
לראות מה נמחק|View deleted records|ดูรายการที่ลบ
לשחזר רשומה שנמחקה|Restore a deleted record|กู้คืนรายการที่ลบ
כל העבודות, התאריכים והמינונים|All jobs, dates and doses|งาน วันที่ และขนาดยาทั้งหมด
כל העבודות והתאריכים|All jobs and dates|งานและวันที่ทั้งหมด
ההפריות והגרם לעץ|Pollination and grams per tree|การผสมเกสรและกรัมต่อต้น
דיווחי ההשקיה, תוכנית ההשקיה והצוותים|Irrigation reports, irrigation plan and crews|รายงานการให้น้ำ แผนการให้น้ำ และทีมงาน
החלקות|The plots|แปลง
המטעים, החלקות והדונמים|The orchards, plots and dunams|สวน แปลง และพื้นที่
רשימת העבודות, ריקה ומוכנה לסימון|The job list, empty and ready to mark|รายการงาน ว่างและพร้อมทำเครื่องหมาย
משטחים, גם אלה שלא יצאו|Pallets, also those not shipped|พาเลท รวมที่ยังไม่ส่ง
תעודות ומשלוחים|Notes and shipments|ใบส่งของและการจัดส่ง
קבלת תוצרת ומיון|Incoming produce and sorting|รับผลผลิตและการคัด
מעקב עבודה|Work tracking|ติดตามงาน
תנועות וספירות מלאי|Stock movements and counts|การเคลื่อนไหวและการนับสต็อก
כל הטבלאות: לקוחות, מגדלים, אריזות, גדלים|All tables: customers, growers, packaging, sizes|ทุกตาราง: ลูกค้า ผู้ปลูก บรรจุภัณฑ์ ขนาด
מלאי האריזות והפריטים שנשאר, כיתרת פתיחה|The packaging and items left in stock, as an opening balance|สต็อกบรรจุภัณฑ์และรายการที่เหลือ เป็นยอดยกมา
מספור התעודות ממשיך מהמספר האחרון|Note numbers go on from the last one|เลขใบส่งของต่อจากเลขล่าสุด
ארגזים אצל מגדלים|Boxes at growers|ลังที่ผู้ปลูก
משטח|Pallet|พาเลท
משטחים|Pallets|พาเลท
תעודת משלוח|Delivery note|ใบส่งของ
תעודות משלוח|Delivery notes|ใบส่งของ
קבלה|Receipt|ใบรับ
קבלת תוצרת|Incoming produce|รับผลผลิต
מיון|Sorting|การคัด
תנועת מלאי|Stock movement|การเคลื่อนไหวสต็อก
תנועות מלאי|Stock movements|การเคลื่อนไหวสต็อก
ספירת מלאי|Stock count|นับสต็อก
שורה בטבלה|Table row|แถวในตาราง
ערכת ברירת מחדל|Default set|ชุดค่าเริ่มต้น
ימי עבודה|Work days|วันทำงาน
יום עבודה|Work day|วันทำงาน
יתרת פתיחה|Opening balance|ยอดยกมา
העונה כבר הוחלפה. רעננו את המסך|The season was already changed. Refresh the screen|เปลี่ยนฤดูกาลไปแล้ว รีเฟรชหน้าจอ
כבר נרשם דיווח בעונה החדשה, ולכן אי אפשר לבטל|A report was already recorded in the new season, so it can’t be undone|มีรายงานในฤดูกาลใหม่แล้ว จึงยกเลิกไม่ได้
הרשומה כבר שוחזרה או שעברו 30 יום|The record was already restored, or 30 days have passed|กู้คืนแล้วหรือเกิน 30 วัน
המספר, השם או התאריך כבר קיים, ולכן אי אפשר לשחזר|The number, name or date already exists, so it can’t be restored|เลข ชื่อ หรือวันที่มีอยู่แล้ว จึงกู้คืนไม่ได้
הרשומה שייכת למשהו שנמחק. צריך לשחזר אותו קודם|The record belongs to something deleted. Restore that first|รายการนี้เป็นของสิ่งที่ถูกลบ กู้คืนสิ่งนั้นก่อน
חלק מהמשטחים של התעודה נמחקו או נמצאים בתעודה אחרת, ולכן אי אפשר לשחזר אותה|Some of the note’s pallets were deleted or are on another note, so it can’t be restored|พาเลทบางส่วนของใบนี้ถูกลบหรืออยู่ในใบอื่น จึงกู้คืนไม่ได้
שתילות|Plantings|การปลูก
שתילה|Planting|การปลูก
השקיות|Irrigations|การให้น้ำ
השקיה|Irrigation|การให้น้ำ
חיסולים|Clean-ups|การกำจัด
טיפולים|Treatments|การดูแล
משימה|Task|งาน
משימות|Tasks|งาน
מצב|Status|สถานะ
דונם|Dunam|ดูนัม
שעות עבודה|Work hours|ชั่วโมงงาน
מים (מ״ק)|Water (m³)|น้ำ (ลบ.ม.)
השתילות והמשימות של העונה|The season’s plantings and tasks|การปลูกและงานของฤดูกาล
ההשקיות של העונה|The season’s irrigations|การให้น้ำของฤดูกาล
החיסולים והטיפולים של העונה|The season’s clean-ups and treatments|การกำจัดและการดูแลของฤดูกาล
כל החלקות|All the fields|ทุกแปลง
הנתונים של שאר העונות|The data of the other seasons|ข้อมูลของฤดูกาลอื่น
אחרי ההעברה אי אפשר לבטל. הנתונים נשארים בארכיון לצפייה בלבד.|This can’t be undone. The data stays in the archive, view only.|ย้ายแล้วยกเลิกไม่ได้ ข้อมูลอยู่ในคลังเก็บ ดูได้อย่างเดียว
אין נתונים בעונה הזאת|No data in this season|ไม่มีข้อมูลในฤดูกาลนี้
נספר|Counted|นับได้
מחושב|Computed|คำนวณ
הפרש|Difference|ผลต่าง
יצוא (ק״ג)|Export (kg)|ส่งออก (กก.)
שוק מקומי (ק״ג)|Local market (kg)|ตลาดในประเทศ (กก.)
פריט|Item|รายการ
מספר|Number|เลขที่
עבודה|Job|งาน
רק מנהל ראשי יכול להחליף עונה|Only the main admin can change the season|เฉพาะผู้ดูแลหลักที่เปลี่ยนฤดูกาลได้`.split('\n').forEach(x=>{const [h,e,t]=x.split('|');D[h]=D[h]||[e,t]});
window.YMA_PAT=[[/^רק ב-?(.+)\. בשאר היישומים לא משתנה כלום$/g,['Only in $1. Nothing changes in the other apps','เฉพาะใน $1 แอปอื่นไม่เปลี่ยน']],[/^רק מה שנמחק ב-?(.+)\. אפשר לשחזר במשך 30 יום$/g,['Only what was deleted in $1. Can be restored for 30 days','เฉพาะที่ลบใน $1 กู้คืนได้ภายใน 30 วัน']],[/^רק העונות של (.+)\. צפייה בלבד$/g,['Only the seasons of $1. View only','เฉพาะฤดูกาลของ $1 ดูได้อย่างเดียว']],[/^רק ב-?(Yma\w+|בית האריזה)$/g,['Only in $1','เฉพาะใน $1']],[/סגירת (\d+) ופתיחת (\d+)/g,['Close $1 and open $2','ปิด $1 และเปิด $2']],[/מעבר לעונת (\d+)/g,['Move to season $1','ไปฤดูกาล $1']],[/העברת (\d+) לארכיון/g,['Move $1 to the archive','ย้าย $1 ไปคลังเก็บ']],[/לארכיון (\d+)/g,['To the $1 archive','ไปคลังเก็บ $1']],[/^עונת (\d+) פתוחה$/g,['Season $1 is open','เปิดฤดูกาล $1 แล้ว']],[/^כל נתוני (\d+) נמצאים בארכיון של (.+)\. אפשר לבטל את החילוף כל עוד לא נרשם דיווח בעונה החדשה\.$/g,['All the data of $1 is in the archive of $2. The change can be undone until something is recorded in the new season.','ข้อมูลทั้งหมดของ $1 อยู่ในคลังเก็บของ $2 ยกเลิกได้จนกว่าจะมีการบันทึกในฤดูกาลใหม่']],[/^הארכיון ריק\. אחרי חילוף העונה הראשון תופיע כאן עונת (\d+)\.$/g,['The archive is empty. Season $1 will appear here after the first season change.','คลังเก็บว่าง ฤดูกาล $1 จะแสดงที่นี่หลังเปลี่ยนฤดูกาลครั้งแรก']],[/^עונת (\d+)$/g,['Season $1','ฤดูกาล $1']],[/^יש (\d+) עבודות שלא סומנו כבוצעו\. הן יעברו לארכיון כפתוחות\.$/g,['$1 jobs are not marked as done. They go to the archive as open.','มี $1 งานที่ยังไม่ทำเครื่องหมายว่าเสร็จ จะย้ายไปคลังเก็บแบบค้าง']],[/^(\d+) עבודות שסומנו "שנה הבאה", כעבודות פתוחות$/g,['$1 jobs marked “next year”, as open jobs','$1 งานที่ทำเครื่องหมาย "ปีหน้า" เป็นงานค้าง']],[/^יש (\d+) משטחים שעוד לא יצאו בתעודה\. גם הם יעברו לארכיון\.$/g,['$1 pallets are not on a note yet. They go to the archive too.','มี $1 พาเลทที่ยังไม่อยู่ในใบส่งของ จะย้ายไปคลังเก็บด้วย']],[/^(\d+) מתוך (\d+)$/g,['$1 of $2','$1 จาก $2']],[/^(\d+) ימים$/g,['$1 days','$1 วัน']],[/צוות של (\d+) עובדים/g,['A crew of $1 workers','ทีมงาน $1 คน']]].concat(window.YMA_PAT||[])})();
