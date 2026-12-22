// Joins the apps on the start page and in the settings screen. The page itself is drawn by app.js.
(function(){
const TXT={he:'נוכחות, שעות, דוחות לשכר',en:'Attendance, hours, payroll reports',th:'ลงเวลา ชั่วโมงงาน รายงานเงินเดือน'};
const me=()=>{try{return profile}catch(e){return null}},ready=()=>window.ymaPerms&&me();
const s=document.createElement('script');s.src='/yma-perms.js';s.onload=()=>portal();document.head.appendChild(s);
const s2=document.createElement('script');s2.src='/yma-core.js';s2.onload=()=>{const iv=setInterval(()=>{if(!me())return;clearInterval(iv);live()},300)};document.head.appendChild(s2);
// Changes made in another app reach this one without a reload
function live(){const C=window.ymaCore;C.sync(db,async t=>{const u=me();if(!u)return;if(t.has('notif'))loadNotifications();if(t.has('people')||t.has('fields'))C.whenIdle('data',()=>me()&&refresh());
 if(t.has('perms')){const {data:n}=await db.from('profiles').select('role,full_name,packing_only,perms').eq('id',u.id).maybeSingle();if(!n||!me())return;if(n.role!==u.role||n.packing_only!==u.packing_only)return C.whenIdle('role',()=>location.reload());if(JSON.stringify(n.perms||{})!==JSON.stringify(u.perms||{})){u.perms=n.perms;const a=document.getElementById('ptTime');if(a&&!ymaPerms.access(u,'ymatime')){const d=document.createElement('div');d.className='pt-soon';a.replaceWith(d)}portal();const v=document.querySelector('#app>.tab:not(.hidden)');if(v)C.whenIdle('tab',()=>tab(v.id))}}})}
function portal(){if(!ready())return;const P=document.getElementById('portal');if(!P)return;const m=P.querySelector('#ptMelon');if(m)m.hidden=!ymaPerms.access(me(),'ymawatermelon'),m.style.display=m.hidden?'none':'';
 const slot=P.querySelector('.pt-soon');if(!slot||P.querySelector('#ptTime')||!ymaPerms.access(me(),'ymatime'))return;
 const a=document.createElement('a');a.className='pt-app';a.id='ptTime';a.href='/ymatime.html';a.style.cssText='background:#eef4ff!important;border-color:#a9c4fb!important;color:#1e3a8a!important;text-decoration:none;box-sizing:border-box';
 a.innerHTML='<span class="pt-ico" style="width:92px;height:92px;border-radius:50%;background:#d6e4ff;display:flex;align-items:center;justify-content:center"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round" aria-hidden="true"><circle cx="24" cy="24" r="19"/><path d="M24 13v12l8 5"/></svg></span><b dir="ltr" style="color:#1e3a8a!important">YmaTime</b><small style="color:#1e3a8a!important"></small>';
 a.querySelector('small').textContent=TXT[document.documentElement.lang]||TXT.he;slot.replaceWith(a)}
let q=0;new MutationObserver(()=>{if(!q)q=requestAnimationFrame(()=>{q=0;portal()})}).observe(document.documentElement,{childList:true,subtree:true});
const COMMON=['portal','settings','me','users','notifSettings'];
function settings(){const g=document.querySelector('#settings .settings-grid');if(!g||g.dataset.apps)return;g.dataset.apps='1';
 const h=(t)=>{const e=document.createElement('h3');e.textContent=t;e.style.margin='18px 0 0';return e};g.before(h('לכל היישומים'));
 const own=document.getElementById('setPackUsers');if(own){const t=h('רק ל-YmaWatermelon'),g2=document.createElement('div');g2.className='settings-grid';g.after(t);t.after(g2);g2.appendChild(own);setInterval(()=>{t.hidden=own.hidden},1000)}
 const p=document.getElementById('setPerms');if(p){p.onclick=()=>window.ymaPerms?ymaPerms.open(db,'ymawatermelon'):null;const d=p.querySelector('small');if(d)d.textContent='מה כל משתמש רואה ועורך, לפי יישום'}}
function back(){let from;try{from=sessionStorage.getItem('ymaFrom')}catch(e){}if(from!=='ymatime')return;const b=document.createElement('a');b.href='/ymatime.html#settings';b.textContent='→ חזרה ל-YmaTime';b.id='ymaBack';b.style.cssText='display:inline-block;margin:12px 20px 0;padding:10px 18px;border-radius:10px;background:#1d4ed8;color:#fff;font-weight:700;text-decoration:none';b.onclick=()=>{try{sessionStorage.removeItem('ymaFrom');sessionStorage.setItem('ymaLastTab','portal')}catch(e){}};document.querySelector('header').after(b)}
addEventListener('load',()=>{settings();back();
 const prev=tab;tab=function(t){const u=me();if(ready()&&!COMMON.includes(t)&&!ymaPerms.access(u,'ymawatermelon'))t='portal';if(t==='portal'){const b=document.getElementById('ymaBack');if(b)b.remove();try{sessionStorage.removeItem('ymaFrom')}catch(e){}}return prev.apply(this,[t].concat([].slice.call(arguments,1)))};
 // A screen asked for by another app
 const iv=setInterval(()=>{if(!ready()||document.getElementById('app').classList.contains('hidden'))return;clearInterval(iv);let go;try{go=sessionStorage.getItem('ymaOpen');sessionStorage.removeItem('ymaOpen')}catch(e){}
  const v=document.querySelector('#app>.tab:not(.hidden)');if(v&&!COMMON.includes(v.id)&&!ymaPerms.access(me(),'ymawatermelon'))tab('portal');
  if(go){tab('settings');const b=document.querySelector('[data-settings-go="'+go+'"]');if(b&&!b.hidden)b.click()}},150)});
})();
