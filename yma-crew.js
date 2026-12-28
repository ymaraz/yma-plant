// Crews, shared by the apps: under every leader whether he can sign in and mark jobs, and below the crews what was marked today.
(function(){'use strict';
const T=s=>window.ymaTr?window.ymaTr(s):s,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=document.createElement('style');css.textContent='.ymcrL{font-size:14px;font-weight:700;margin-top:4px}.ymcrL.y{color:#17803f}.ymcrL.n{color:#8a4200}.dark .ymcrL.y{color:#8fe0ad}.dark .ymcrL.n{color:#ffc58a}.ymcrL button{display:block;margin:6px 0 0;min-height:40px;padding:6px 14px;font-size:14px}.ymcrD{margin-top:16px}.ymcrD h2{margin:0}.ymcrH{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 14px;align-items:baseline;margin-bottom:6px}.ymcrR{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;padding:10px 0;border-top:1px solid var(--line,#dfe9dc)}.ymcrR>div:first-child{flex:1 1 160px;min-width:0}.ymcrR b{display:block}.ymcrS{flex:0 0 110px;text-align:center;border-radius:99px;padding:4px 8px;font-size:14px;font-weight:700;background:#eef3ec;color:#48604e}.ymcrS.y{background:#dff3e6;color:#14582f}.ymcrS.n{background:#fdeedd;color:#8a4200}.ymcrB{flex:0 1 210px;font-size:14px;opacity:.85}@media(max-width:600px){.ymcrB:empty{display:none}}#ymcrA{border:0;border-radius:16px;padding:24px;width:min(460px,94vw);box-sizing:border-box;background:var(--surface,var(--sur,#fff));color:var(--ink,#193324)}#ymcrA::backdrop{background:#0006}#ymcrA h2{margin:0 0 10px;font-size:21px}#ymcrA p{margin:0 0 10px}#ymcrA>div{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}#ymcrA button{min-height:46px;margin:0;padding:0 20px}#ymcrA .yes{background:#a01c1c!important;color:#fff!important;border:1px solid #a01c1c!important;border-radius:10px}';document.head.append(css);
// The login is opened in the users screen of the main admin
function openUser(id){try{sessionStorage.setItem('ymaUser',id)}catch(e){}if(typeof window.tab==='function'&&document.getElementById('users'))return window.tab('users');try{sessionStorage.setItem('ymaOpen','users')}catch(e){}location.href='/'}
let turn=0;
async function show(db,app,box){const my=++turn,{data:d,error}=await db.rpc('crew_day',{p_app:app});if(my!==turn||error||!d||!box.isConnected)return;
 const {data:{session}}=await db.auth.getSession(),{data:me}=await db.from('profiles').select('role').eq('id',session?.user?.id).maybeSingle();if(my!==turn)return;const adm=me?.role==='admin';
 box.querySelectorAll('[data-lead]').forEach(e=>{const id=e.dataset.lead;if(!id)return;const ok=d.users.includes(id);e.className='ymcrL '+(ok?'y':'n');e.innerHTML=ok?'יכול לסמן משימות בנייד':'אין לו כניסה לאתר'+(adm?'<button type="button" class="sec secondary">פתיחת כניסה</button>':'');const b=e.querySelector('button');if(b)b.onclick=x=>{x.stopPropagation();openUser(id)}});
 let s=box.querySelector('.ymcrD');if(!s){s=document.createElement('section');s.className='card ymcrD';box.append(s)}
 s.innerHTML=`<div class="ymcrH"><h2>ביצוע היום</h2><span class="mut muted">${d.day.split('-').reverse().join('/')}</span></div>`+(d.rows.length?d.rows.map(r=>`<div class="ymcrR"><div><b data-keep>${esc(r.plot)}</b><span>${esc(r.job)}</span></div><span class="ymcrS ${r.done?'y':r.no?'n':''}">${r.done?'בוצע':r.no?'לא בוצע':'עוד לא סומן'}</span><span class="ymcrB">${r.by?`<span>סימן</span> <bdi data-keep>${esc(r.by)}</bdi>, <bdi>${r.at}</bdi>`:''}</span></div>`).join(''):'<p class="mut muted">אין משימות שמתוכננות להיום</p>')}
// The question before a crew is deleted. n: how many workers are in it, jobs: whether jobs are given to crews in this app
function ask(name,n,jobs){return new Promise(done=>{const d=document.createElement('dialog');d.id='ymcrA';d.setAttribute('aria-labelledby','ymcrAt');
 d.innerHTML=`<h2 id="ymcrAt"><span>למחוק את הצוות של</span> <bdi data-keep>${esc(name)}</bdi>?</h2><p>העובדים עצמם לא נמחקים.${n?' הם יישארו במערכת בלי צוות, ואפשר לשייך אותם לצוות אחר.':''}</p>${jobs?'<p>משימות שניתנו לצוות הזה יישארו, אבל בלי צוות.</p>':''}<div><button type="button" class="yes danger">מחיקת הצוות</button><button type="button" class="sec secondary">ביטול</button></div>`;
 let ok=false;d.querySelector('.yes').onclick=()=>{ok=true;d.close()};d.querySelector('.sec').onclick=()=>d.close();d.onclose=()=>{d.remove();done(ok)};document.body.append(d);d.showModal();d.querySelector('.sec').focus()})}
window.ymaCrew={show,ask};
const D=window.YMA_DICT||(window.YMA_DICT={});`יכול לסמן משימות בנייד|Can mark jobs on the phone|ทำเครื่องหมายงานในมือถือได้
אין לו כניסה לאתר|Has no login|ยังไม่มีบัญชีเข้าระบบ
פתיחת כניסה|Open a login|เปิดบัญชี
ביצוע היום|Done today|ผลงานวันนี้
בוצע|Done|เสร็จแล้ว
לא בוצע|Not done|ยังไม่เสร็จ
עוד לא סומן|Not marked yet|ยังไม่ได้ทำเครื่องหมาย
סימן|Marked by|ทำเครื่องหมายโดย
אין משימות שמתוכננות להיום|No jobs planned for today|วันนี้ไม่มีงานที่วางแผนไว้
צוותים באבטיח|Watermelon teams|ทีมงานแตงโม
ראש צוות|Team leader|หัวหน้าทีม
עובדים בצוות|Workers in the team|คนงานในทีม
עובד אחד|1 worker|คนงาน 1 คน
עובדים|workers|คนงาน
כולל ראש הצוות|including the leader|รวมหัวหน้าทีม
צוות חדש|New crew|ทีมใหม่
הוספת צוות|Add a team|เพิ่มทีม
עריכת צוות|Edit team|แก้ไขทีม
בחירת עובד|Choose a worker|เลือกคนงาน
לא נמצא עובד בשם הזה|No worker with this name|ไม่พบคนงานชื่อนี้
אין עדיין צוותים|No teams yet|ยังไม่มีทีม
לא נבחר ראש צוות|No leader chosen|ยังไม่ได้เลือกหัวหน้าทีม
למחוק? לחצו שוב|Delete? Press again|ลบ? กดอีกครั้ง
הצוות נשמר|The team was saved|บันทึกทีมแล้ว
הצוות נמחק|The crew was deleted|ลบทีมแล้ว
מחיקת צוות|Delete team|ลบทีม
מחיקת הצוות|Delete the team|ลบทีมนี้
למחוק את הצוות של|Delete the team of|ลบทีมของ
העובדים עצמם לא נמחקים.|The workers themselves are not deleted.|คนงานจะไม่ถูกลบ
הם יישארו במערכת בלי צוות, ואפשר לשייך אותם לצוות אחר.|They stay in the system without a team, and can be put in another team.|คนงานยังอยู่ในระบบโดยไม่มีทีม และย้ายไปทีมอื่นได้
משימות שניתנו לצוות הזה יישארו, אבל בלי צוות.|Jobs given to this team stay, but without a team.|งานที่มอบให้ทีมนี้ยังอยู่ แต่ไม่มีทีม`.split('\n').forEach(l=>{const [h,e,t]=l.split('|');D[h]||(D[h]=[e,t])});
})();
