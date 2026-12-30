// YmaTask: the field work of the watermelon, the grapes and the dates in one place. Nothing but the spray log is kept here: every job is read from the tables of its own app and saved back to them,
// so whatever is added or changed there shows here, and the other way round. Open to main admins and to farm managers; each crop also needs the permission of its own app.
(function(){'use strict';
const URL_='https://gpwrehoxxpachupxjlba.supabase.co',KEY='sb_publishable_iqwwoVIyRKXMpodxjN01ng_-eAJ4I86',APP='ymatask';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Same session storage rule as the main app, so one sign-in serves all apps
const remember=()=>{try{return localStorage.getItem('ymaplan_remember')!=='0'}catch{return true}};
const storage={getItem(k){try{return localStorage.getItem(k)??sessionStorage.getItem(k)}catch{return null}},setItem(k,v){try{(remember()?localStorage:sessionStorage).setItem(k,v);(remember()?sessionStorage:localStorage).removeItem(k)}catch{}},removeItem(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}};
const db=window.supabase.createClient(URL_,KEY,{auth:{storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const main=$('#main'),dlg=$('#dlg');let me=null;
let toastT;function toast(m,err,undo){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${undo?'<button type="button">ביטול</button>':''}`;t.className='on'+(err?' err':'');if(undo)$('button',t).onclick=()=>{t.className='';undo()};clearTimeout(toastT);toastT=setTimeout(()=>t.className='',err||undo?7000:2500)}
async function run(q){const {data,error}=await q;if(error)throw new Error(/Failed to fetch/.test(error.message)?'אין חיבור לאינטרנט. נסו שוב.':/permission denied|row-level security/.test(error.message)?'אין לך הרשאה לפעולה הזאת':error.message);return data}
const all=async(t,f)=>{const out=[];for(let i=0;;i+=1000){let q=db.from(t).select('*');if(f)q=f(q);const r=await run(q.order('id').range(i,i+999));out.push(...r);if(r.length<1000)return out}};
function busy(b,fn){return async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(x){toast(x.message,true)}finally{b.disabled=false}}}
const cmp=(a,b)=>String(a).localeCompare(String(b),'he',{numeric:true}),K=v=>`<bdi data-keep>${esc(v)}</bdi>`,tr=s=>window.ymaTr?window.ymaTr(s):s;
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date()),utc=d=>new Date(d+'T12:00:00Z'),add=(d,n)=>{const x=utc(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const dm=s=>Number(s.slice(8))+'.'+Number(s.slice(5,7)),fmt=s=>dm(s)+'.'+s.slice(0,4),wday=(d,w='long')=>K(utc(d).toLocaleDateString('he-IL',{weekday:w,timeZone:'UTC'})),jobsN=n=>n===1?'משימה אחת':n+' משימות';

// ---- The crops. app, screen, act: what the user needs in the crop's own app in order to change its jobs
const C={
melon:{name:'אבטיח',app:'ymawatermelon',label:'YmaWatermelon',screen:'tasks',act:'m',t:['melon','fields','people'],c:'#b3261e',b:'#fde3e3',l:'#e5a3a3',i:'#7f1717'},
grape:{name:'ענבים',app:'ymagrape',label:'YmaGrape',screen:'yg_tasks',act:'e',t:['grape','people'],c:'#8a1f4d',b:'#fdf0f5',l:'#e3a9c1',i:'#8a1f4d'},
date:{name:'תמרים',app:'ymadate',label:'YmaDate',screen:'yd_tasks',act:'e',t:['dates','people'],c:'#8a4b14',b:'#f8efe5',l:'#cfa57f',i:'#6b3a16'}};
const col=k=>`--c:${C[k].c};--b:${C[k].b};--l:${C[k].l};--i:${C[k].i}`,ro=()=>me.role!=='admin'&&me.perms?.[APP]?.ro===true;
const sees=k=>window.ymaPerms.visible(me,C[k].app)&&window.ymaPerms.can(me,C[k].app,C[k].screen,'v'),edits=k=>!ro()&&window.ymaPerms.can(me,C[k].app,C[k].screen,C[k].act),mine=()=>Object.keys(C).filter(sees);

// ---- Reading. A job: {id, k (which table), crop, job, plot, sub (farm), due, done, on (when it was done), lead (worker id), extra, r (the row itself)}
// link: the database holds a crew leader for every job, and lets a new job be added
const D={};
const season=async a=>(await run(db.from('yma_seasons').select('season').eq('app',a).maybeSingle()))?.season;
const crews=async(k,t,s)=>window.ymaPerms.can(me,C[k].app,{grape:'yg_crew',date:'yd_crew'}[k],'v')?(await all(t,q=>q.eq('season',s))).map(x=>x.lead_id):[];
const GET={
async melon(){const [f,p,t,a,g]=await Promise.all(['fields','plantings','tasks','field_activities','teams'].map(x=>all(x))),fn=new Map(f.map(x=>[x.id,(x.name||'').trim()])),pl=new Map(p.map(x=>[x.id,x]));
 return {plots:f.map(x=>({id:x.id,name:(x.name||'').trim(),dunam:x.area_dunam})).sort((x,y)=>cmp(x.name,y.name)),teams:g,leads:g.filter(x=>x.active!==false).map(x=>x.lead_id),link:!a.length||'lead_id' in a[0],
 L:[...t.map(x=>{const q=pl.get(x.planting_id);return q&&{id:x.id,k:'task',job:x.title,pid:q.field_id,due:x.due_date,done:x.status==='done',on:x.completed_at,lead:g.find(y=>y.id===x.team_id)?.lead_id||null,r:x,p:q,ord:x.task_type==='hormone'?1:2}}),
  ...a.map(x=>({id:x.id,k:'act',job:x.title,pid:x.field_id,due:x.due_date,done:x.status==='done',on:x.completed_at,lead:x.lead_id||null,extra:x.extra,r:x,ord:x.category==='treatment'?3:4+x.sort_order/1000}))].filter(x=>x&&fn.has(x.pid)).map(x=>({...x,plot:fn.get(x.pid),sub:''}))}},
async grape(){const s=await season('ymagrape'),by=q=>q.eq('season',s),[p,j,t,l]=await Promise.all([all('yg_plots'),all('yg_jobs'),all('yg_tasks',by),crews('grape','yg_works',s)]),link=!t.length||'lead_id' in t[0],P=p.filter(x=>x.active).sort((a,b)=>a.sort-b.sort);
 return {plots:P.map(x=>({id:x.id,name:x.name,dunam:x.dunam})),leads:l,link,L:t.map(x=>{const q=P.find(y=>y.id===x.plot_id),b=j.find(y=>y.id===x.job_id);return q&&b&&{id:x.id,k:'yg',job:x.title||b.name,pid:q.id,plot:q.name,sub:'',due:x.due_on,done:x.done,on:x.done_on,lead:x.lead_id||null,extra:b.extra,r:x,ord:b.sort}}).filter(Boolean)}},
async date(){const s=await season('ymadate'),by=q=>q.eq('season',s),[f,p,j,t,l]=await Promise.all([all('yd_farms'),all('yd_plots'),all('yd_jobs'),all('yd_tasks',by),crews('date','yd_works',s)]),P=p.filter(x=>x.active).sort((a,b)=>a.sort-b.sort),farm=i=>f.find(x=>x.id===i)?.name||'';
 return {plots:P.map(x=>({id:x.id,name:x.name,sub:farm(x.farm_id),dunam:x.dunam})),leads:l,link:!t.length||'lead_id' in t[0],L:t.filter(x=>!x.later).map(x=>{const q=P.find(y=>y.id===x.plot_id),b=j.find(y=>y.id===x.job_id);return q&&b&&{id:x.id,k:'yd',job:b.name,pid:q.id,plot:q.name,sub:farm(q.farm_id),due:x.due_on,done:x.done,on:x.done_on,lead:x.lead_id||null,extra:b.extra,r:x,ord:b.sort}}).filter(Boolean)}}};
let staff=[];
async function load(ks=mine()){const [w]=await Promise.all([db.from('workers').select('id,full_name,active').order('full_name').then(r=>r.data||staff),SP.load(),...ks.map(async k=>{const d=await GET[k](),at=new Map(d.plots.map((p,i)=>[p.id,i]));d.leads=[...new Set(d.leads.filter(Boolean))];d.L.forEach(x=>x.crop=k);d.L.sort((a,b)=>a.ord-b.ord||(at.get(a.pid)??999)-(at.get(b.pid)??999));D[k]=d})]);staff=w}
const name=i=>staff.find(w=>w.id===i)?.full_name||'';
// A spray is changed only in the spray log
const canMark=x=>edits(x.crop)&&x.k!=='spray',canLead=x=>x.k==='task'||x.k!=='spray'&&D[x.crop].link;

// ---- Saving, each job by the rules of its own app
const TB={act:'field_activities',yg:'yg_tasks',yd:'yd_tasks'},kinds=L=>[...new Set(L.map(x=>x.k))];
const put=async(t,L,v)=>{const r=await run(db.from(t).update(v).in('id',L.map(x=>x.id)).select('id'));if(r.length!==L.length)throw new Error('חלק מהמשימות לא נשמרו. רעננו את המסך ובדקו')};
async function write(L,v){for(const k of kinds(L)){const l=L.filter(x=>x.k===k);
 if(k==='task')for(const x of l)await run(db.rpc(v?'complete_task':'reopen_task',{p_task_id:x.id}));
 else await put(TB[k],l,k==='act'?{status:v?'done':'pending',completed_at:v?new Date().toISOString():null}:k==='yg'?v?{done:true}:{done:false,done_on:null}:v?{done:true,later:false}:{done:false,later:false,done_on:null})}}
// Taking back a cleared mark brings back the day that was written
async function restore(L){await write(L,L[0].done);if(L[0].done)for(const x of L)if(x.r.done_on)await put(TB[x.k],[x],{done_on:x.r.done_on})}
const fresh=async k=>{await load([k]);again()};
async function mark(L,v){const k=L[0].crop,n=L.length===1?L[0].plot:L.length+' חלקות';try{await write(L,v)}finally{await fresh(k)}toast((v?'סומן שבוצע: ':'הוחזר לפתוח: ')+n,false,()=>restore(L).then(()=>fresh(k)).then(()=>toast('הסימון בוטל')).catch(e=>toast(e.message,true)))}

// A hormone moves what depends on it, as the database does (calculate_planting_dates)
const DEP=[['hormone_2','hormone_1',7],['hormone_3','hormone_2',8],['harvest_1','hormone_1',60],['harvest_2','hormone_2',60],['harvest_3','hormone_3',60]],TT={hormone:'הורמון ',harvest:'קטיף '};
const fld=x=>x.r.task_type+'_'+x.r.task_number;
const chain=(p,f,v)=>{const n={[f]:v};for(const [a,b,d] of DEP)if(n[b])n[a]=add(n[b],d);return DEP.filter(([a])=>a!==f&&n[a]).map(([a])=>[TT[a.slice(0,-2)]+a.slice(-1),p[a+'_date'],n[a]])};
function wrong(x,v){if(x.k!=='task')return '';if(!x.r.task_number||!TT[x.r.task_type])return 'את המשימה הזאת מעדכנים ב-YmaWatermelon';if(!v)return 'להורמון ולקטיף חייב להיות תאריך';
 if(x.r.task_type==='hormone')return v<x.p.planting_date?'הורמון לא יכול להיות לפני השתילה':'';const h=x.p['hormone_'+x.r.task_number+'_date'];return !h||v<h?'קטיף לא יכול להיות לפני ההורמון המתאים':''}
async function setDates(L,v){v=v||null;const l=L.filter(x=>(x.due||null)!==v);if(!l.length)return true;if(v&&(v<'2000-01-01'||v>'2099-12-31'))throw new Error('התאריך לא תקין');
 for(const x of l){const e=wrong(x,v);if(e)throw new Error(l.length>1?x.plot+': '+e:e)}
 const one=l.length===1,same=l.every(x=>x.due===l[0].due),moves=l.flatMap(x=>[...(one?[]:[[x.plot,x.due,v,1]]),...(x.k==='task'?chain(x.p,fld(x),v).map(m=>[one?m[0]:x.plot+' · '+m[0],m[1],m[2]]):[])]);
 if(!await window.ymaDate.ask({sub:one?l[0].plot:'',name:l[0].job+(one?'':' · '+l.length+' חלקות'),from:same?l[0].due:undefined,to:v,moves,head:one?undefined:'התאריכים שיתעדכנו'})){window.ymaDate.say();return false}
 for(const k of kinds(l)){const g=l.filter(x=>x.k===k);if(k==='task')for(const x of g){const f=fld(x),r=await run(db.from('plantings').update({[f+'_date']:v,[f+'_manual']:true}).eq('id',x.p.id).eq(f+'_date',x.due).select('id'));if(!r.length)throw new Error('התאריך השתנה בינתיים. רעננו את המסך')}
  else await put(TB[k],g,{[k==='act'?'due_date':'due_on']:v})}
 return true}
async function setLead(L,w){const l=L.filter(x=>canLead(x)&&(x.lead||'')!==w);for(const k of kinds(l)){const g=l.filter(x=>x.k===k);await put(k==='task'?'tasks':TB[k],g,k==='task'?{team_id:w?D.melon.teams.find(t=>t.lead_id===w).id:null}:{lead_id:w||null})}}

// ---- What is shown
let crop='',when='near',by='date',crewF='',q='',wk='',mon='',day='',G=[];
try{crop=sessionStorage.getItem('ykCrop')||''}catch{}
const list=()=>mine().filter(k=>!crop||k===crop).flatMap(k=>D[k].L),late=x=>x.due&&x.due<today(),near=x=>x.due&&x.due>=today()&&x.due<=add(today(),7);
const sortD=(a,b)=>cmp(a.due||'9',b.due||'9');
// Jobs of the same kind on the same day are one row. merge: also from different days
function groups(L,merge){const m=new Map();for(const x of L){const k=[x.crop,x.job,merge?'':x.done?'':x.due,x.lead,x.done,x.k].join('|');m.has(k)?m.get(k).push(x):m.set(k,[x])}return [...m.values()]}
const reg=l=>G.push(l)-1;
const chip=(x,date)=>{const t=`${K(x.plot)}${date?` <span>· ${dm(date)}</span>`:''}`;return canMark(x)?`<button type="button" data-a="one" data-id="${x.id}" aria-pressed="${x.done}"${x.sub?` title="${esc(x.sub)}"`:''}><i aria-hidden="true"></i><span>${t}</span></button>`:`<span>${t}</span>`};
const info=l=>{const a=l[0],same=l.every(x=>x.due===a.due),d=a.done?'<span>בוצע</span>':!same?`<span>מתאריך</span> ${dm(l.map(x=>x.due).sort()[0])}`:a.due?`${wday(a.due)}, ${dm(a.due)}`:'<span>ללא תאריך</span>';return d+(canLead(a)?` · ${a.lead&&name(a.lead)?K(name(a.lead)):'<span>לא נבחר ראש צוות</span>'}`:'')};
function row(l){const a=l[0],i=reg(l),same=l.every(x=>x.due===a.due),E=canMark(a);return `<div class="kr"><div><span class="kt" style="${col(a.crop)}">${C[a.crop].name}</span><b>${esc(a.job)}</b><span class="mut">${info(l)}</span></div><div class="kp">${l.map(x=>chip(x,a.done?(x.on||'').slice(0,10):same?'':x.due)).join('')}</div>${E?`<div class="ka noprint">${a.done?'':`<button type="button" class="sec" data-a="edit" data-i="${i}">תאריך וצוות</button>`}<button type="button" class="sec" data-a="many" data-i="${i}">${a.done?'החזרה לפתוח':l.length===1?'בוצע':'הכול בוצע'}</button></div>`:''}</div>`}
const sect=(t,L,merge,red)=>L.length?`<section class="card ks"><h2${red?' class="r"':''}>${t}</h2> <span class="mut">${jobsN(L.length)}</span>${groups(L,merge).map(row).join('')}</section>`:'';
const head=(t,s='',b='')=>`<div class="head"><div><h1>${t}${crop?` · <span>${C[crop].name}</span>`:''}</h1>${s?`<div class="mut">${s}</div>`:''}</div><div class="row noprint">${b}${adds().length?'<button type="button" data-a="new">משימה חדשה</button>':''}</div></div>`,print='<button type="button" class="sec" data-a="print" data-pdf>הדפסה</button>';
const adds=()=>mine().filter(k=>edits(k)&&D[k].link),none=t=>`<section class="card empty">${t}</section>`;

const V={
home(){const L=list().filter(x=>!x.done),t=today(),t1=add(t,1);main.innerHTML=head('משימות השדה',`${wday(t)}, ${fmt(t)}`,print)
 +`<div class="kc">${mine().filter(k=>!crop||k===crop).map(k=>{const A=D[k].L,o=A.filter(x=>!x.done),n=A.length-o.length;return `<section style="${col(k)}"><div class="sp"><h2>${C[k].name}</h2><span dir="ltr">${C[k].label}</span></div><div class="n"><div><b>${o.filter(late).length}</b><span>באיחור</span></div><div><b>${o.filter(near).length}</b><span>7 ימים קרובים</span></div><div><b>${o.filter(x=>!x.due).length}</b><span>ללא תאריך</span></div></div><i><s style="width:${A.length?n/A.length*100:0}%"></s></i><p>בוצעו ${n} מתוך ${A.length} העונה</p></section>`}).join('')}</div>`
 +(sect('באיחור',L.filter(late).sort(sortD),true,true)+sect('היום',L.filter(x=>x.due===t))+sect('מחר',L.filter(x=>x.due===t1))+sect('בהמשך השבוע הקרוב',L.filter(x=>near(x)&&x.due>t1).sort(sortD))||none('אין משימות באיחור או בשבוע הקרוב'))},
week(){if(!wk)wk=add(today(),-utc(today()).getUTCDay());const L=list().concat(SP.jobs()),t=today();main.innerHTML=head('לוח שבועי','לחיצה על משימה פותחת אותה לשינוי תאריך וצוות',print)
 +`<div class="km"><span class="row noprint">${mv('wk',-7,'שבוע קודם')}${mv('wk',0,'השבוע')}${mv('wk',7,'שבוע הבא')}</span><h2><bdi dir="ltr">${dm(wk)} – ${fmt(add(wk,6))}</bdi></h2></div><div class="kw"><div>${[0,1,2,3,4,5,6].map(i=>{const d=add(wk,i);return `<section class="${d===t?'now':''}"><h2>${wday(d)}</h2><span class="mut">${dm(d)}${d===t?' · <span>היום</span>':''}</span>${groups(L.filter(x=>x.due===d)).map(l=>{const a=l[0];return `<button type="button" class="ke${a.done?' d':''}" style="${col(a.crop)}" data-a="edit" data-i="${reg(l)}"${canMark(a)&&!a.done?'':' disabled'}><small>${C[a.crop].name}</small><b>${a.done?'✓ ':''}${esc(a.job)}</b><span>${l.map(x=>K(x.plot)).join(', ')}</span></button>`}).join('')}</section>`}).join('')}</div></div>`},
cal(){const t=today();if(!mon)mon=t.slice(0,7);if(!day)day=t;const L=list().concat(SP.jobs()),[y,m]=mon.split('-').map(Number),f=mon+'-01',s=add(f,-utc(f).getUTCDay()),n=new Date(Date.UTC(y,m,0)).getUTCDate(),w=Math.ceil((utc(f).getUTCDay()+n)/7)*7,here=L.filter(x=>x.due&&x.due.slice(0,7)===mon);
 main.innerHTML=head('לוח שנה','לחיצה על יום מציגה מתחת ללוח את המשימות שלו',print)+`<div class="kz"><div class="km" style="margin-bottom:12px"><span class="row noprint">${mv('mon',-1,'חודש קודם')}${mv('mon',0,'החודש')}${mv('mon',1,'חודש הבא')}</span><h2>${K(utc(f).toLocaleDateString('he-IL',{month:'long',year:'numeric',timeZone:'UTC'}))}</h2><span class="mut">${jobsN(here.length)}</span></div>
 <section class="card" style="padding:14px;overflow-x:auto"><div class="kg">${[0,1,2,3,4,5,6].map(i=>`<b>${wday(add(s,i))}</b>`).join('')}${Array.from({length:w},(_,i)=>{const d=add(s,i),g=groups(L.filter(x=>x.due===d));return `<button type="button" data-a="day" data-id="${d}" class="${d.slice(0,7)===mon?'':'o'}${d===t?' now':''}" aria-pressed="${d===day}"><strong>${d.slice(0,7)===mon?+d.slice(8):dm(d)}</strong>${g.slice(0,3).map(l=>`<em style="${col(l[0].crop)}">${l[0].done?'✓ ':''}<span>${esc(l[0].job)}</span> · ${l.length>1?`<span>${l.length} חלקות</span>`:K(l[0].plot)}</em>`).join('')}${g.length>3?`<small>+${g.length-3}</small>`:''}</button>`}).join('')}</div></section></div>`
 +(sect(`${wday(day)}, ${fmt(day)}`,L.filter(x=>x.due===day))||none(`<span>אין משימות ביום הזה</span> (${fmt(day)})`))},
all(){main.innerHTML=head('כל המשימות','לחיצה על חלקה מסמנת אותה כבוצעה',print)+`<section class="card flt noprint">${sel('when','מתי',when,[['near','באיחור ו-7 ימים'],['month','באיחור ו-30 יום'],['late','רק באיחור'],['dated','כל מה שיש לו תאריך'],['none','ללא תאריך'],['open','כל הפתוחות'],['done','מה שבוצע']])}${sel('by','סידור לפי',by,[['date','תאריך'],['crop','גידול'],['job','סוג עבודה']])}${sel('crewF','ראש צוות',crewF,[['','כולם'],['-','לא נבחר'],...[...new Set(mine().flatMap(k=>D[k].leads))].filter(name).map(i=>[i,name(i),1])])}<label style="flex:1 1 220px">חיפוש<input type="search" id="q" value="${esc(q)}"></label></section><div id="ls" style="display:flex;flex-direction:column;gap:16px"></div>`;
 const draw=()=>{G=[];const s=q.trim().toLowerCase(),t=today(),m30=add(t,30),W={near:x=>late(x)||near(x),month:x=>x.due&&x.due<=m30,late,dated:x=>x.due,none:x=>!x.due,open:()=>true,done:()=>true}[when];
  const L=list().filter(x=>x.done===(when==='done')&&W(x)&&(!crewF||(crewF==='-'?!x.lead:x.lead===crewF))&&(!s||[x.job,x.plot,x.sub,tr(x.job)].join(' ').toLowerCase().includes(s)));if(when!=='done')L.sort(sortD);
  const key=x=>by==='crop'?C[x.crop].name:by==='job'?esc(x.job):x.done?'בוצע':!x.due?'ללא תאריך':late(x)?'באיחור':x.due===t?'היום':`${wday(x.due)}, ${fmt(x.due)}`,m=new Map();for(const x of L){const k=key(x);m.has(k)?m.get(k).push(x):m.set(k,[x])}
  $('#ls').innerHTML=[...m].map(([k,l])=>sect(k,l,k==='באיחור',k==='באיחור')).join('')||none('אין משימות שמתאימות לבחירה')};
 draw();$('#q').oninput=e=>{q=e.target.value;draw()};$$('[data-s]').forEach(e=>e.onchange=()=>{({when:v=>when=v,by:v=>by=v,crewF:v=>crewF=v})[e.dataset.s](e.value);draw()})},
none(){const L=list().filter(x=>!x.done&&!x.due);main.innerHTML=head('ללא תאריך','משימות פתוחות שעוד לא נקבע להן יום. "תאריך וצוות" קובע לכמה חלקות יחד.')+(mine().map(k=>sect(C[k].name,L.filter(x=>x.crop===k))).join('')||none('לכל המשימות הפתוחות יש תאריך'))}};
const sel=(k,l,v,O)=>`<label>${l}<select data-s="${k}">${O.map(([a,b,p])=>`<option value="${a}"${a===v?' selected':''}${p?' data-keep':''}>${esc(b)}</option>`).join('')}</select></label>`,mv=(k,n,t)=>`<button type="button" class="sec" data-a="${k}" data-id="${n}">${t}</button>`;

// ---- The windows
const leadSel=(k,v,mixed)=>`<label>ראש צוות<select name="lead">${mixed?'<option value="*" selected>בלי שינוי</option>':''}<option value="">לא נבחר</option>${[...new Set([...D[k].leads,...(v?[v]:[])])].filter(name).map(i=>`<option value="${i}" data-keep${!mixed&&i===v?' selected':''}>${esc(name(i))}</option>`).join('')}</select>${D[k].leads.length?'':`<span>עוד לא הוגדרו צוותים ב-${C[k].label}</span>`}</label>`;
// Plots to tick, with one button for all of them. Returns what is ticked
function picker(box,P,on){const set=new Set(on),draw=()=>{const a=P.length&&set.size===P.length;box.innerHTML=`<div class="sp"><b><span>חלקות שנבחרו</span>: ${set.size}</b><button type="button" class="sec sm" data-x>${a?'ניקוי':'בחירת הכול'}</button></div><div class="kp" style="margin-top:8px">${P.map(p=>`<button type="button" data-p="${p.id}" aria-pressed="${set.has(p.id)}"${p.sub?` title="${esc(p.sub)}"`:''}><i aria-hidden="true"></i>${K(p.name)}</button>`).join('')}</div>`;$('[data-x]',box).onclick=()=>{a?set.clear():P.forEach(p=>set.add(p.id));draw()};$$('[data-p]',box).forEach(b=>b.onclick=()=>{const i=b.dataset.p,y=$('.kp',box).scrollTop;set.has(i)?set.delete(i):set.add(i);draw();$('.kp',box).scrollTop=y;$(`[data-p="${i}"]`,box).focus({preventScroll:true})})};draw();return set}
const foot='<div class="row"><button>שמירה</button><button type="button" class="sec" data-c>ביטול</button><span data-m></span></div>';
function edit(l){const a=l[0],k=a.crop,same=l.every(x=>x.due===a.due),L=canLead(a),must=a.k==='task';
 dlg.innerHTML=`<h2><span>${C[k].name}</span> · <span>${esc(a.job)}</span></h2><form><div data-pk></div><div class="two2"><label>תאריך<input type="date" name="due" min="2000-01-01" max="2099-12-31" value="${same?a.due||'':''}"${must&&same?' required':''}></label>${L?leadSel(k,a.lead):''}</div>${must?'<p class="mut" style="margin:0">שינוי של הורמון מזיז גם את ההורמונים והקטיפים שאחריו.</p>':''}${foot}</form>`;
 const F=$('form',dlg),set=picker($('[data-pk]',dlg),l.map(x=>({id:x.id,name:x.plot,sub:x.sub})),l.map(x=>x.id)),b=$('.row button',F);$('[data-c]',dlg).onclick=()=>dlg.close();
 if(l.every(x=>x.extra)&&D[k].link){$('[data-m]',dlg).innerHTML='<button type="button" class="sec">מחיקת המשימה</button>';const d=$('[data-m] button',dlg);d.onclick=busy(d,async()=>{if(!set.size)throw new Error('צריך לבחור לפחות חלקה אחת');if(!d.dataset.sure){d.dataset.sure=1;d.textContent='למחוק? לחצו שוב';return}await run(db.rpc('yk_del',{p_crop:k,p_ids:[...set]}));dlg.close();await fresh(k);toast('נמחק')})}
 F.onsubmit=e=>{e.preventDefault();busy(b,async()=>{const s=l.filter(x=>set.has(x.id)),v=F.elements.due.value;if(!s.length)throw new Error('צריך לבחור לפחות חלקה אחת');if(F.elements.due.validity.badInput)throw new Error('התאריך לא תקין');
  let wrote=false;try{if(same||v){if(!await setDates(s,v))return;wrote=true}if(L)await setLead(s,F.elements.lead.value)}catch(x){if(wrote||!/^(הורמון|קטיף|להורמון|התאריך לא|את המשימה)|: (הורמון|קטיף)/.test(x.message))await load([k]);throw x}dlg.close();await fresh(k);toast('נשמר')})()};dlg.showModal()}
function create(){let k=crop&&adds().includes(crop)?crop:adds()[0],set,keep={title:'',due:'',cat:'treatment'};
 const draw=()=>{dlg.innerHTML=`<h2>משימה חדשה</h2><form><div class="two2"><label>גידול<select name="crop">${adds().map(x=>`<option value="${x}"${x===k?' selected':''}>${C[x].name}</option>`).join('')}</select></label>${k==='melon'?`<label>סוג<select name="cat"><option value="treatment">טיפולים</option><option value="cleanup"${keep.cat==='cleanup'?' selected':''}>חיסולים</option></select></label>`:''}</div><label>שם העבודה<input name="title" required minlength="2" maxlength="80" autocomplete="off" value="${esc(keep.title)}"></label><div data-pk></div><div class="two2"><label>תאריך (לא חובה)<input type="date" name="due" min="2000-01-01" max="2099-12-31" value="${keep.due}"></label>${leadSel(k,'')}</div>${foot}</form>`;
  const F=$('form',dlg),b=$('.row button',F);set=picker($('[data-pk]',dlg),D[k].plots,[]);$('[data-c]',dlg).onclick=()=>dlg.close();F.elements.crop.onchange=()=>{keep={title:F.elements.title.value,due:F.elements.due.value,cat:F.elements.cat?.value||keep.cat};k=F.elements.crop.value;draw()};
  F.onsubmit=e=>{e.preventDefault();busy(b,async()=>{if(!set.size)throw new Error('צריך לבחור לפחות חלקה אחת');await run(db.rpc('yk_add',{p_crop:k,p_title:F.elements.title.value,p_plots:[...set],p_due:F.elements.due.value||null,p_lead:F.elements.lead.value||null,p_cat:F.elements.cat?.value||'treatment'}));dlg.close();await fresh(k);toast('המשימה נוספה גם ב-'+C[k].label)})()}};draw();dlg.showModal()}

const find=i=>mine().flatMap(k=>D[k].L).find(x=>x.id===i);
const A={print:()=>window.print(),new:create,edit:b=>edit(G[b.dataset.i]),many:b=>mark(G[b.dataset.i],!G[b.dataset.i][0].done),one:b=>{const x=find(b.dataset.id);return mark([x],!x.done)},
 day:b=>{day=b.dataset.id;mon=day.slice(0,7);again();$(`[data-id="${day}"]`)?.focus({preventScroll:true})},wk:b=>{const n=+b.dataset.id;wk=n?add(wk,n):'';again()},
 mon:b=>{const n=+b.dataset.id,[y,m]=mon.split('-').map(Number);mon=n?new Date(Date.UTC(y,m-1+n,1)).toISOString().slice(0,7):'';day=!mon||mon===today().slice(0,7)?today():list().filter(x=>x.due?.startsWith(mon)).map(x=>x.due).sort()[0]||mon+'-01';again()}};
document.addEventListener('click',e=>{const b=e.target.closest('main [data-a]');if(b&&!b.disabled)busy(b,async()=>A[b.dataset.a](b))();const c=e.target.closest('[data-crop]');if(c){crop=c.dataset.crop;try{sessionStorage.setItem('ykCrop',crop)}catch{}again()}});

// The spray log (ymatask-spray.js)
const SP=window.ykSpray({$,$$,esc,db,run,all,K,cmp,fmt,dm,today,add,toast,busy,mine,edits,C,D,col,V,A,main,dlg,head,again:()=>again(),name,staff:()=>staff,crop:()=>crop});

// ---- Addresses: #home, #week, #cal, #all, #none, #spray
const again=()=>{const y=scrollY;route();scrollTo(0,y)};
function route(){const M=mine();if(!M.length){main.innerHTML='<div class="card empty">אין משימות פתוחות עבורך ב-YmaTask. פנה למנהל.</div>';return}if(crop&&!M.includes(crop))crop='';
 const [v,sub]=location.hash.slice(1).split('/'),k=V[v]?v:'home',o=list().filter(x=>!x.done);G=[];
 $('#views').innerHTML=[['home','היום והשבוע',o.filter(x=>late(x)||near(x)).length],['week','לוח שבועי'],['cal','לוח שנה'],['all','כל המשימות',o.length],['none','ללא תאריך',o.filter(x=>!x.due).length],['spray','יומן ריסוסים',SP.count()||undefined]].map(([a,t,n])=>`<a href="#${a}"${a===k?' aria-current="page"':''}><span>${t}</span>${n===undefined?'':`<small>${n}</small>`}</a>`).join('');
 $('#crops').innerHTML='<small>גידול</small>'+(M.length>1?[['','כל הגידולים','#4a6510']]:[]).concat(M.map(x=>[x,C[x].name,C[x].c])).map(([a,t,c])=>`<button type="button" data-crop="${a}" aria-pressed="${a===crop||M.length===1}"><i class="yd" style="--c:${c}"></i><span>${t}</span><small>${M.filter(x=>!a||x===a).reduce((n,x)=>n+D[x].L.filter(y=>!y.done).length,0)}</small></button>`).join('');
 V[k](sub)}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});
const getMe=id=>run(db.from('profiles').select('full_name,role,packing_only,perms').eq('id',id).maybeSingle());
// A change in any of the three apps, or by another user, reaches this screen without a reload
function live(id){const S=window.ymaCore,b=S.bell(db,id,$('#bell')),old=new Set();S.theme(db).catch(()=>{});
 S.sync(db,async t=>{if(t.has('notif'))b.load();if(t.has('design'))S.theme(db).catch(()=>{});
  if(t.has('perms')){const n=await getMe(id).catch(()=>null);if(n&&JSON.stringify(n)!==JSON.stringify(me))return location.reload()}
  mine().filter(k=>C[k].t.some(x=>t.has(x))||t.has('spray')).forEach(k=>old.add(k));if(old.size)S.whenIdle('screen',async()=>{const l=[...old];old.clear();await load(l);again()})})}
(async()=>{const g=$('#gate');try{const {data:{session}}=await db.auth.getSession();if(!session){g.innerHTML='<h2>צריך להיכנס ל-YMARAZ</h2><p>הכניסה ל-YmaTask היא דרך המערכת הראשית.</p><a class="btn" href="/">לכניסה</a>';return}
 me=await getMe(session.user.id);if(!window.ymaPerms.visible(me,APP))throw new Error('YmaTask פתוח למנהלים בלבד.');await load();$('#who').textContent=me.full_name||'';live(session.user.id);g.hidden=true;$('#shell').hidden=false;route()}catch(e){g.innerHTML=`<h2>לא ניתן לפתוח את YmaTask</h2><p>${esc(e.message)}</p><a class="btn" href="/">חזרה ל-YMARAZ</a>`}})();
})();
