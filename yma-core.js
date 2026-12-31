// Shared by every app on this site: live sync, notification bell, common design.
// A new app loads this file and calls ymaCore.theme(db), ymaCore.bell(db,userId,slot) and ymaCore.sync(db,topics=>...).
// Topics: people, fields, design, perms, time, notif. A new table joins with a yma_signal trigger in the database.
(function(){'use strict';
// Yami, the personal assistant, in every app but YmaTime. yami.js asks the server whether this user may have him
if(!/^\/(ymatime|clock)(\.html)?$/.test(location.pathname)){const s=document.createElement('script');s.src='/yami.js';s.async=true;document.head.append(s)}
if(!window.ymaLoad){const s=document.createElement('script');s.src='/yma-load.js';document.head.append(s)} // the name of the app while it loads; best placed right after the <title> of the page
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ---- Live sync: a push channel, with a check every 30 seconds in case it drops
function sync(db,on){window.ymaCore.db=db;window.ymaWords?.start(db);let last=null,set=new Set(),t=0,busy=false;
 const add=k=>{set.add(k);if(!t)t=setTimeout(()=>{t=0;const s=set;set=new Set();window.ymaWords?.changed(s);try{on(s)}catch(e){console.warn(e)}},500)};
 const poll=async()=>{if(busy||document.hidden)return;busy=true;try{if(last===null){const {data,error}=await db.from('yma_changes').select('id').order('id',{ascending:false}).limit(1);if(!error)last=data[0]?.id??0}else{const {data,error}=await db.from('yma_changes').select('id,topic').gt('id',last).order('id').limit(500);if(!error)data.forEach(r=>{last=Math.max(last,r.id);add(r.topic)})}}catch{}finally{busy=false}};
 poll();setInterval(poll,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
 try{db.channel('yma-sync').on('postgres_changes',{event:'INSERT',schema:'public',table:'yma_changes'},m=>{if(last!==null&&m.new.id>last)last=m.new.id;add(m.new.topic)}).subscribe()}catch{}}
// ---- Runs a screen refresh only when the person is not in the middle of something
let touched=0,jobs=new Map(),tick=0,ran=0;['pointerdown','keydown','input'].forEach(e=>document.addEventListener(e,()=>touched=Date.now(),true));
const free=()=>!document.hidden&&!document.querySelector('dialog[open]')&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName||'')&&Date.now()-touched>4000&&Date.now()-ran>3000;
function whenIdle(key,fn){jobs.set(key,fn);if(!tick)tick=setInterval(()=>{if(!jobs.size){clearInterval(tick);tick=0;return}if(!free())return;ran=Date.now();const j=[...jobs.values()];jobs.clear();j.forEach(f=>Promise.resolve().then(f).catch(e=>console.warn(e)))},700)}
// ---- Common design: colours, background, text size, font, logo
const hex=/^#[0-9a-f]{6}$/i,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lum=h=>{const [r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b},con=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)},mix=(a,b,k)=>'#'+rgb(a).map((v,i)=>Math.round(v*(1-k)+rgb(b)[i]*k).toString(16).padStart(2,'0')).join('');
// An app with its own colours (data-yma-theme="own") takes only the text size and the dark mode
function paint(d){const s=document.documentElement.style,dark=d.theme==='dark',p=hex.test(d.primary)?d.primary:'#16a34a',sur=dark?'#203329':'#ffffff';let acc=p;for(let i=0;i<12&&con(acc,sur)<4.6;i++)acc=mix(acc,dark?'#ffffff':'#000000',.12);
 document.documentElement.classList.toggle('dark',dark);const n=Number(d.size);s.setProperty('--base',(n>=12&&n<=22?n+1:15)+'px');if(document.documentElement.dataset.ymaTheme==='own')return;
 s.setProperty('--blue',p);s.setProperty('--on',con('#ffffff',p)>=3.5?'#ffffff':'#193324');s.setProperty('--acc',acc);s.setProperty('--soft',mix(p,sur,dark?.72:.86));s.setProperty('--page',dark?'#14241b':hex.test(d.bg)?d.bg:'#f4f7f2');s.setProperty('--font',{Tahoma:'Tahoma',ArialClassic:'Arial','system-ui':'system-ui'}[d.font]||'Heebo')}
async function theme(db){const {data,error}=await db.from('app_design').select('primary:settings->>primary_color,bg:settings->>background_color,size:settings->>font_size,theme:settings->>theme,font:settings->>font_family,logo:settings->>logo').eq('id',1).maybeSingle();if(error||!data)return;const {logo,...d}=data;paint(d);try{localStorage.setItem('ymaTheme',JSON.stringify(d))}catch{}
 const i=document.querySelector('[data-yma-logo]');if(i){const ok=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(logo||'');i.hidden=!ok;if(ok)i.src=logo}}
if(document.documentElement.dataset.ymaTheme!==undefined)try{const d=JSON.parse(localStorage.getItem('ymaTheme'));if(d)paint(d)}catch{}
// ---- Notification bell, the same list in every app
function bell(db,user,slot){window.ymaWords?.start(db);slot.innerHTML='<button type="button" class="ycB" aria-label="מרכז התראות"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg> <b></b></button>';
 const d=document.createElement('dialog');d.innerHTML='<div class="sp"><h2>מרכז התראות</h2><button type="button" class="sec" data-c>סגור</button></div><p><button type="button" class="sec" data-all>סמן הכל כנקרא</button></p><div data-l></div>';document.body.appendChild(d);const n=slot.querySelector('b'),l=d.querySelector('[data-l]');
 async function load(){const [a,c]=await Promise.all([db.from('notifications').select('id,title,message,is_read,created_at').eq('user_id',user).order('created_at',{ascending:false}).limit(50),db.from('notifications').select('id',{count:'exact',head:true}).eq('user_id',user).eq('is_read',false)]);if(a.error||c.error)return;n.textContent=c.count||0;n.className=c.count?'on':'';d.querySelector('[data-all]').disabled=!c.count;l.innerHTML=a.data.map(x=>`<div class="ycN${x.is_read?'':' new'}"><b>${esc(x.title)}</b><p>${esc(x.message)}</p><small class="mut">${esc(new Date(x.created_at).toLocaleString('he-IL',{timeZone:'Asia/Jerusalem'}))}</small>${x.is_read?'':` <button type="button" class="sec sm" data-id="${x.id}">סמן כנקרא</button>`}</div>`).join('')||'<p class="mut">אין התראות</p>'}
 async function read(id){let q=db.from('notifications').update({is_read:true,read_at:new Date().toISOString()}).eq('user_id',user).eq('is_read',false);if(id)q=q.eq('id',id);await q;await load()}
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('c' in b.dataset)d.close();else read(b.dataset.id)};slot.querySelector('button').onclick=()=>{d.showModal();load()};load();return {load}}
window.ymaCore={sync,whenIdle,theme,bell};
})();
