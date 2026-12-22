// User management: every worker is also a user. Workers whose login was not opened yet are listed as prepared users.
// Deleting a user deletes the worker too. Drawn next to the screens of app.js, which stay as they are.
(function(){'use strict';
const T=s=>window.ymaTr?window.ymaTr(s):s,E=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const adm=()=>{try{return profile?.role==='admin'}catch(e){return false}};
const call=async(n,a)=>{const {data,error}=await db.rpc(n,a);if(error)throw error;return data};
const KEEP='דיווחי השעות שלו יישמרו בדוחות.';
// Opening a user, or a new first password for one that was opened here. The password is shown to the admin once.
const SITE=location.origin,MSG={
he:r=>`שלום ${r.name},\nנפתח לך משתמש במערכת YMARAZ.\n\nכניסה: ${SITE}\nשם משתמש: ${r.login}\nסיסמה: ${r.password}\n\nאחרי הכניסה כדאי להחליף סיסמה: הגדרות, הפרטים שלי, שינוי סיסמה.`,
en:r=>`Hello ${r.name},\nYour YMARAZ user is ready.\n\nSign in: ${SITE}\nUsername: ${r.login}\nPassword: ${r.password}\n\nAfter signing in, please change the password: Settings, My details, Change password.`,
th:r=>`สวัสดี ${r.name}\nบัญชีผู้ใช้ YMARAZ ของคุณพร้อมแล้ว\n\nเข้าสู่ระบบ: ${SITE}\nชื่อผู้ใช้: ${r.login}\nรหัสผ่าน: ${r.password}\n\nหลังเข้าสู่ระบบแล้ว ควรเปลี่ยนรหัสผ่านในการตั้งค่า`};
async function open(worker,action){const {data:{session}}=await db.auth.getSession();if(!session)throw new Error('יש להתחבר מחדש');const r=await fetch('/api/open-user',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},body:JSON.stringify({worker,action})}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'server_error');show(j)}
function show(r){const d=E('dialog'),h=E('h3'),p=E('p','הסיסמה מוצגת פעם אחת בלבד. העתק את ההודעה ושלח אותה לעובד לפני שסוגרים.','muted'),t=E('textarea'),row=E('div'),c=E('button','העתקת ההודעה'),x=E('button','סגירה','secondary'),o=E('p',null,'muted');d.id='wuDlg';h.append(T('המשתמש מוכן')+': ',name(r.name));t.readOnly=true;t.rows=9;t.dir=r.lang==='he'||!MSG[r.lang]?'rtl':'ltr';t.value=(MSG[r.lang]||MSG.he)(r);t.setAttribute('aria-label',T('ההודעה לעובד'));c.type=x.type='button';o.setAttribute('role','status');row.className='wu-row';row.append(c);
 c.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){t.select();try{ok=document.execCommand('copy')}catch(e){}}o.textContent=ok?'ההודעה הועתקה':'ההעתקה נכשלה. סמן את הטקסט והעתק ידנית'};
 // The chat opens empty, so the password does not travel inside a link
 const n=String(r.phone||'').replace(/\D/g,'').replace(/^0(?=\d{8,9}$)/,'972');if(n.length>9){const a=E('a','פתיחת צ׳אט בוואטסאפ');a.href='https://wa.me/'+n;a.target='_blank';a.rel='noopener noreferrer';a.className='wu-link';row.append(a)}
 row.append(x);x.onclick=()=>d.close();d.onclose=()=>{t.value='';d.remove()};d.append(h,p,t,row,o);document.body.append(d);d.showModal()}
let box,q='',data=null,ver=0;
function say(t,bad){const o=document.getElementById('wuMsg');if(o){o.textContent=t;o.className=bad?'error':'muted'}}
function act(b,ask,fn,done){b.onclick=async()=>{if(b.disabled||(ask&&!confirm(ask())))return;b.disabled=true;try{await fn();await loadUsers();say(done)}catch(e){say(T('הפעולה נכשלה')+': '+T(e.message),true)}finally{b.disabled=false}}}
const cell=(tr,...x)=>{const d=E('td');d.append(...x);tr.append(d);return d};
// Names are typed by people, so the translator must not touch them
const name=s=>{const e=E('bdi',s);e.setAttribute('data-keep','');return e};
function del(){const b=E('button','מחיקה','danger');b.type='button';return b}
function head(cols){const t=E('table'),h=E('thead'),r=E('tr');cols.forEach(c=>r.append(E('th',c)));h.append(r);const b=E('tbody');t.append(h,b);const w=E('div');w.style.overflow='auto';w.append(t);return [w,b]}
function draw(){const s=q.trim().toLowerCase(),list=data.waiting.filter(w=>!s||w.name.toLowerCase().includes(s)||String(w.no||'').includes(s)),B=box.querySelector('#wuList');B.replaceChildren();
 const [w,b]=head(['שם מלא','מספר עובד','שם משתמש מוכן','מצב','פעולה']);
 for(const p of list){const tr=E('tr');cell(tr,name(p.name));cell(tr,p.no??'');const u=E('span',p.login||'ייקבע בפתיחה');if(p.login)u.dir='ltr';cell(tr,u);cell(tr,E('span','טרם נפתח','wu-chip'));const d=del(),o=E('button','פתיחה');o.type='button';o.style.marginInlineEnd='6px';o.disabled=!p.login;if(!p.login)o.title=T('יש להגדיר לעובד מספר עובד לפני הפתיחה');act(o,()=>T('לפתוח משתמש לעובד')+' '+p.name+'?\n'+T('הוא יוכל להיכנס למערכת בהרשאת עובד.'),()=>open(p.id,'open'),'המשתמש נפתח');cell(tr,o,d).style.whiteSpace='nowrap';
  act(d,()=>T('למחוק את')+' '+p.name+'?\n'+T('המשתמש והעובד יימחקו מכל היישומים.')+' '+T(KEEP)+' '+T('אפשר לשחזר אותו כאן.'),()=>call('yma_delete_worker',{p_worker:p.id}),'המשתמש והעובד נמחקו');b.append(tr)}
 if(!list.length){const tr=E('tr'),d=cell(tr,s?'לא נמצאו עובדים':'לכל העובדים כבר נפתח משתמש');d.colSpan=5;b.append(tr)}B.append(w)}
function panel(){const P=document.getElementById('adminUsersPanel');if(!P)return;if(!box){const st=E('style','.wu-chip{display:inline-block;padding:3px 10px;border-radius:99px;background:#fef3c7;color:#7c4a03;font-size:.9em;white-space:nowrap}#wuBox{margin-top:28px}#wuDlg{border:0;border-radius:16px;padding:20px;width:min(520px,94vw);box-sizing:border-box;background:var(--surface,#fff);color:var(--ink,#193324)}#wuDlg::backdrop{background:#0006}#wuDlg h3{margin:0}#wuDlg textarea{width:100%;box-sizing:border-box;font:inherit;padding:12px;border-radius:10px}.wu-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}.wu-link{display:inline-block;padding:9px 14px;border-radius:10px;border:1px solid var(--line,#c5d3ca);color:inherit;text-decoration:none}#wuBox h3{margin:0 0 4px}#wuBox label{display:flex;flex-direction:column;align-items:stretch;gap:6px;max-width:340px;margin:12px 0}#wuBox details{margin-top:18px}#wuBox summary{cursor:pointer;font-weight:700;padding:8px 0}');document.head.append(st);
  box=E('div');box.id='wuBox';const h=E('h3','עובדים שהמשתמש שלהם טרם נפתח'),n=E('p',null,'muted'),l=E('label','חיפוש'),i=E('input'),m=E('p',null,'muted'),L=E('div'),D=E('details');n.id='wuCount';i.type='search';i.placeholder='שם או מספר עובד';i.oninput=()=>{q=i.value;draw()};l.append(i);m.id='wuMsg';m.setAttribute('role','status');L.id='wuList';D.id='wuGone';box.append(h,n,m,l,L,D);P.append(box)}
 box.querySelector('#wuCount').textContent=T('המשתמשים מוכנים, אבל אי אפשר להיכנס איתם עד שפותחים אותם.')+' '+T('סך הכול')+': '+data.waiting.length;draw();
 const D=box.querySelector('#wuGone'),open=D.open;D.replaceChildren();D.hidden=!data.deleted.length;D.open=open;D.append(E('summary',T('עובדים שנמחקו')+' ('+data.deleted.length+')'));const [w,b]=head(['שם מלא','מספר עובד','נמחק בתאריך','פעולה']);
 for(const p of data.deleted){const tr=E('tr'),r=E('button','שחזור','secondary');r.type='button';cell(tr,name(p.name));cell(tr,p.no??'');cell(tr,new Date(p.at).toLocaleDateString('he-IL'));cell(tr,r);act(r,null,()=>call('yma_restore_worker',{p_worker:p.id}),'העובד שוחזר, והמשתמש שלו חזר למצב טרם נפתח');b.append(tr)}D.append(w)}
// Open users: whose worker it is, and deletion
async function rows(v){const {data:us,error}=await db.from('profiles').select('id,email,full_name');if(error)throw error;if(v!==ver)return;
 for(const tr of document.querySelectorAll('#userRows tr')){const c=tr.cells[1],em=(c?.firstChild?.nodeValue||'').trim(),u=us.find(x=>x.email&&x.email===em);if(!u||tr.dataset.wu)continue;tr.dataset.wu='1';const w=data.open.filter(x=>x.user===u.id);
  if(w.length){const s=E('small');s.append(T('עובד')+': ',name(w.map(x=>x.name+(x.no?' #'+x.no:'')).join(', ')));c.append(E('br'),s)}
  if(u.id===profile.id)continue;if(w.length===1&&w[0].byname){const n=E('button','סיסמה חדשה','secondary');n.type='button';n.style.marginInlineStart='6px';tr.cells[3].append(n);act(n,()=>T('ליצור סיסמה חדשה לעובד')+' '+w[0].name+'?\n'+T('הסיסמה הקודמת תפסיק לעבוד.'),()=>open(w[0].id,'reset'),'נוצרה סיסמה חדשה')}const d=del();d.style.marginInlineStart='6px';tr.cells[3].append(d);
  act(d,()=>T('למחוק את')+' '+(u.full_name||u.email)+'?\n'+T('החשבון יימחק לצמיתות, ולא תהיה איתו כניסה למערכת.')+(w.length?'\n'+T('גם העובד יימחק מכל היישומים.')+' '+T(KEEP):''),()=>call('yma_delete_user',{p_user:u.id}),w.length?'המשתמש והעובד נמחקו':'המשתמש נמחק')}}
async function fill(){const v=++ver;if(!adm())return;try{const d=await call('yma_worker_users');if(v!==ver||!adm())return;data=d;panel();await rows(v)}catch(e){const o=document.getElementById('usersStatus');if(o)o.textContent=T('טעינת המשתמשים נכשלה')+': '+T(e.message)}}
addEventListener('load',()=>{const lu=loadUsers;loadUsers=async function(){await lu.apply(this,arguments);await fill()};const r=document.getElementById('reloadUsers');if(r)r.onclick=()=>loadUsers();
 // The worker list in YmaWatermelon: a worker is a prepared user too, so both go together
 const ls=loadStaff;loadStaff=async function(){const x=await ls.apply(this,arguments);document.querySelectorAll('#staffRows [data-delete-staff]').forEach(b=>{b.onclick=async()=>{const id=b.dataset.deleteStaff,w=workers.find(x=>x.id===id);if(!w||b.disabled)return;
  if(!confirm(T('למחוק את')+' '+w.full_name+'?\n'+(w.user_id?T('העובד יימחק מכל היישומים. חשבון הכניסה שלו יישאר, ואפשר למחוק אותו בניהול משתמשים.'):T('המשתמש והעובד יימחקו מכל היישומים.')+' '+T('אפשר לשחזר אותו בניהול משתמשים.'))+' '+T(KEEP)))return;
  const out=document.getElementById('staffError');b.disabled=true;try{await call('yma_delete_worker',{p_worker:id});await loadStaff();await loadDashboardStaff();out.textContent='העובד נמחק'}catch(e){out.textContent=T('הפעולה נכשלה')+': '+T(e.message)}finally{b.disabled=false}}});return x}});
window.ymaUsers={reload(){const u=document.getElementById('users');if(adm()&&u&&!u.classList.contains('hidden'))fill()}};
})();
