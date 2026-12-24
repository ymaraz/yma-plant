// YmaGrape: the season's work in the vineyard, plot by plot. Dates are never filled in by the app, only by a person.
(function(){'use strict';
const URL_='https://gpwrehoxxpachupxjlba.supabase.co',KEY='sb_publishable_iqwwoVIyRKXMpodxjN01ng_-eAJ4I86',APP='ymagrape',SEASON=2026;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Same session storage rule as the main app, so one sign-in serves all apps
const remember=()=>{try{return localStorage.getItem('ymaplan_remember')!=='0'}catch{return true}};
const storage={getItem(k){try{return localStorage.getItem(k)??sessionStorage.getItem(k)}catch{return null}},setItem(k,v){try{(remember()?localStorage:sessionStorage).setItem(k,v);(remember()?sessionStorage:localStorage).removeItem(k)}catch{}},removeItem(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}};
const db=window.supabase.createClient(URL_,KEY,{auth:{storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const main=$('#main'),dlg=$('#dlg');
let me=null,plots=[],jobs=[],tasks=[],sprays=[],works=[],staff=[],rep={p:0,j:null,c:0,msg:''};
const can=(s,a='v')=>window.ymaPerms.can(me,APP,s,a);
let toastT;function toast(m,err){const t=$('#toast');t.textContent=m;t.className='on'+(err?' err':'');clearTimeout(toastT);toastT=setTimeout(()=>t.className='',err?7000:2500)}
async function run(q){const {data,error}=await q;if(error)throw new Error(/Failed to fetch/.test(error.message)?'אין חיבור לאינטרנט. נסו שוב.':/permission denied|row-level security/.test(error.message)?'אין לך הרשאה לפעולה הזאת':error.code==='23505'?'המספר, השם או התאריך כבר קיים':error.code==='23514'?'אחד הערכים לא תקין':error.message);return data}
async function load(){await Promise.all([pack.load(),loadField()])}
async function loadField(){const T=can('yg_home')||can('yg_tasks'),n=Promise.resolve([]),P=T||['yg_irr','yg_work','yg_data'].some(x=>can(x));[plots,jobs,tasks,sprays,works,staff]=await Promise.all([P?run(db.from('yg_plots').select('*').eq('active',true).order('sort')):n,T?run(db.from('yg_jobs').select('*').eq('active',true).order('sort')):n,T?run(db.from('yg_tasks').select('*').eq('season',SEASON)):n,can('yg_spray')?run(db.from('yg_sprays').select('*').eq('season',SEASON).order('created_at').order('id')):n,can('yg_crew')?run(db.from('yg_works').select('*').eq('season',SEASON).order('created_at').order('id')):n,can('yg_crew')?run(db.from('workers').select('id,full_name').eq('active',true).order('full_name')):n])}
const task=(p,j)=>tasks.find(t=>t.plot_id===p.id&&t.job_id===j.id);
const rows=p=>jobs.map(j=>({j,t:task(p,j)})).filter(x=>x.t).map(x=>({...x,name:x.t.title||x.j.name}));
const next=p=>{const r=rows(p);let l=-1;r.forEach((x,i)=>{if(x.t.done)l=i});return l<0?null:r.slice(l+1).find(x=>!x.t.done)||false};
const dm=s=>s?Number(s.slice(8))+'.'+Number(s.slice(5,7)):'';
const chip=(t,c)=>`<span class="chip ${c}">${t}</span>`;
const head=(t,s='',b='')=>`<div class="head"><div><h1>${t}</h1>${s?`<div class="mut">${s}</div>`:''}</div><div class="row">${b}</div></div>`;
const extra=t=>[t.duration&&esc(t.duration),t.workers!=null&&t.workers+' עובדים',t.note&&esc(t.note)].filter(Boolean).join(' · ');
function busy(b,fn){return async e=>{e?.preventDefault?.();if(b.disabled)return;b.disabled=true;try{await fn(e)}catch(x){toast(x.message,true)}finally{b.disabled=false}}}
async function save(t,v){const r=await run(db.from('yg_tasks').update(v).eq('id',t.id).select());if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת');Object.assign(t,r[0])}
// Marking keeps the date empty. Clearing the mark clears a date that was typed in.
const toggle=id=>{const t=tasks.find(x=>x.id===id);return save(t,t.done?{done:false,done_on:null}:{done:true})};

// One date per job: the planned date while it waits, the date it was done once it is done
const shown=t=>t.done?t.done_on||t.due_on:t.due_on,setDate=(t,d)=>save(t,t.done?d?{done_on:d}:{done_on:null,due_on:null}:{due_on:d});

const V={
home(a){home(a)},
plots(a){const i=plots[a]?+a:0,p=plots[i],r=rows(p),E=can('yg_tasks','e'),loose=sprays.filter(x=>x.dose&&!x.plots);
 main.innerHTML=head('חלקות')+`<div class="row tabs">${plots.map((x,k)=>`<button data-plot="${k}" aria-pressed="${k===i}">${esc(x.name)}</button>`).join('')}</div><section class="card" style="border-top:6px solid ${esc(p.color)}"><div class="sp"><h2>${esc(p.name)}</h2><span class="mut">${r.filter(x=>x.t.done).length} מתוך ${r.length}</span></div>${r.map(x=>{const d=shown(x.t),id=x.t.id,n=esc(x.name);return `<div class="job"><button class="tick" data-t="${id}" aria-pressed="${x.t.done}" aria-label="${n}"${E?'':' disabled'}><i>${x.t.done?'✓':''}</i></button><div class="t">${n}${extra(x.t)?`<div class="e">${extra(x.t)}</div>`:''}</div>${/ריסוס|הורמון/.test(x.name)?E?`<label class="jd">מינון<input dir="auto" data-dose="${id}" maxlength="120" value="${esc(x.t.dose||'')}" aria-label="מינון: ${n}"></label>`:x.t.dose?`<span class="jd">מינון <bdi data-keep>${esc(x.t.dose)}</bdi></span>`:'':''}${E?`<label class="jd">תאריך<input type="date" min="2020-01-01" max="2099-12-31" data-date="${id}" value="${d||''}" aria-label="תאריך: ${n}"></label><select class="js" data-st="${id}" data-on="${x.t.done}" aria-label="מצב: ${n}"><option value="0">ממתין</option><option value="1"${x.t.done?' selected':''}>בוצע</option></select>`:`<span>${dm(d)}</span>${x.t.done?chip('בוצע','g'):chip('ממתין','y')}`}</div>`}).join('')}</section>${loose.length?`<section class="card"><h2>מינונים שנרשמו בלי חלקה</h2>${loose.map(x=>`<div><bdi data-keep>${esc(x.material)}</bdi>: <bdi data-keep>${esc(x.dose)}</bdi></div>`).join('')}</section>`:''}`},
board(){const E=can('yg_tasks','e');main.innerHTML=head('לוח עבודות העונה',E?'לחיצה על משבצת מסמנת שבוצע, ולחיצה נוספת מבטלת.':'')+`<section class="card scroll"><table id="bd"><thead><tr><th scope="row">עבודה</th>${plots.map(p=>`<th>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${jobs.map(j=>`<tr><th scope="row">${esc(j.name)}</th>${plots.map(p=>{const t=task(p,j);return t?`<td><button data-t="${t.id}" aria-pressed="${t.done}" aria-label="${esc(p.name)}, ${esc(t.title||j.name)}"${E?'':' disabled'}>${t.done?'✓ '+dm(t.done_on):'–'}</button></td>`:'<td class="mut">עם הרשת</td>'}).join('')}</tr>`).join('')}</tbody></table></section>`},
report(){const p=plots[rep.p]||plots[0],r=rows(p).filter(x=>!x.t.done),n=next(p),l=n?[n,...r.filter(x=>x!==n&&x.t.id!==n.t.id)]:r;if(!l.some(x=>x.t.id===rep.j))rep.j=l[0]?.t.id||null;
 main.innerHTML=`<div id="rp"><h1>דיווח עבודה</h1><div><h2>באיזו חלקה?</h2><div class="six">${plots.map((x,i)=>`<button class="o" data-rp="${i}" aria-pressed="${i===rep.p}" aria-label="${esc(x.name)}">${esc(x.name.replace(/^חלקה /,''))}</button>`).join('')}</div></div><div><h2>מה עשיתם?</h2><div class="js">${l.map(x=>`<button class="o" data-rj="${x.t.id}" aria-pressed="${x.t.id===rep.j}">${esc(x.name)}</button>`).join('')||'<p class="mut">העונה הושלמה</p>'}</div></div><div class="sp" style="align-items:center"><h2 style="margin:0">כמה עובדים?</h2><div class="cnt"><button class="o" data-c="-1" aria-label="פחות עובדים">−</button><b>${rep.c||'–'}</b><button class="o" data-c="1" aria-label="עוד עובדים">+</button></div></div><button id="rs2"${rep.j?'':' disabled'}>העבודה בוצעה</button><div role="status" class="g" style="min-height:24px;text-align:center">${esc(rep.msg)}</div></div>`;
 $('#rs2').onclick=busy($('#rs2'),async()=>{const t=tasks.find(x=>x.id===rep.j),x=rows(p).find(y=>y.t===t);await save(t,rep.c?{done:true,workers:rep.c}:{done:true});rep={...rep,j:null,c:0,msg:`נרשם: ${x.name}, ${p.name}`};V.report()})},
sprays(){list('yg_spray','ריסוסים והורמונים',sprays,['חומר','חלקות','תאריך','מינון שנרשם','עובדים','מצב'],s=>`<th scope="row">${esc(s.material)}</th><td dir="auto">${esc(s.plots||'לא נרשם')}</td><td>${dm(s.spray_on)}</td><td><bdi>${esc(s.dose)}</bdi></td><td>${s.workers??''}</td><td>${s.done?chip('בוצע','g'):chip('טרם בוצע','y')}</td>`,'ריסוס חדש')},
crews(){const S={done:['בוצע','g'],work:['בעבודה','y'],open:['מתוכנן','b']};list('yg_crew','צוותים בענבים',works,['ראש צוות','עבודה','עובדים','תאריכים','מצב'],w=>`<th scope="row"><bdi data-keep>${esc(named(w.lead_id,w.crew))}</bdi></th><td><bdi>${esc(w.job)}</bdi></td><td>${w.workers==null?'':`<b>${w.workers===1?'עובד אחד':w.workers+' עובדים'}</b>`}${w.team?.length?`<div class="mut">${[{id:w.lead_id,name:w.crew},...w.team].map(x=>`<bdi data-keep>${esc(named(x.id,x.name))}</bdi>`).join(', ')}</div>`:''}</td><td>${[dm(w.date_from),dm(w.date_to)].filter(Boolean).join(' עד ')}</td><td>${chip(...S[w.status])}</td>`,'עבודה חדשה')}};
function list(k,t,data,cols,row,add){const E=can(k,'e'),X=can(k,'d');main.innerHTML=head(t,'',can(k,'a')?`<button data-new="${k}">+ ${add}</button>`:'')+`<section class="card scroll">${data.length?`<table class="wr" style="min-width:640px"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}${E||X?'<th></th>':''}</tr></thead><tbody>${data.map(x=>`<tr>${row(x)}${E||X?`<td>${E?`<button class="sec sm" data-row="${x.id}" data-k="${k}">עריכה</button> `:''}${X?`<button class="sec sm" data-rm="${x.id}" data-k="${k}">מחיקה</button>`:''}</td>`:''}</tr>`).join('')}</tbody></table>`:'<div class="empty">אין עדיין רשומות</div>'}</section>`}

// ---- Forms: [name, label, type, required, options]
const FORM={yg_spray:{table:'yg_sprays',name:'ריסוס',f:[['material','חומר','text',1],['plots','חלקות','text'],['dose','מינון','text'],['spray_on','תאריך (לא חובה)','date'],['workers','מספר עובדים','number'],['done','מצב','select',0,[['false','טרם בוצע'],['true','בוצע']]],['note','הערה','text']]},
 yg_crew:{table:'yg_works',name:'עבודה',f:[['lead_id','ראש צוות','select',1,[['','בחירת עובד']]],['job','עבודה','text',1],['status','מצב','select',0,[['open','מתוכנן'],['work','בעבודה'],['done','בוצע']]],['date_from','מתאריך (לא חובה)','date'],['date_to','עד תאריך (לא חובה)','date'],['note','הערה','text']]}};
const NUM={number:' min="0" max="999"',int:' min="1" step="1"',dec:' min="0" step="any"'};
function form(title,f,v,onSave,onDel,m={}){dlg.innerHTML=`<h2>${title}</h2><form${m.grid?' class="fg"':''}>${m.html||''}${f.map(([n,l,t,q,o,mx])=>`<label>${l}${t==='select'?`<select name="${n}"${q?' required':''}>${o.map(([k,x])=>`<option value="${k}"${String(v[n]??o[0][0])===k?' selected':''}>${x}</option>`).join('')}</select>`:`<input name="${n}" type="${NUM[t]?'number':t==='list'?'text':t}"${q?' required':''}${NUM[t]||(t==='date'?'':` maxlength="${mx||(n==='note'?500:n==='duration'?60:n==='crew'?80:120)}"`)}${t==='list'?` list="dl_${n}" autocomplete="off"`:''} value="${esc(v[n]??'')}">${t==='list'?`<datalist id="dl_${n}">${o.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`:''}`}</label>`).join('')}${m.after||''}<div class="row full"><button>שמירה</button><button type="button" class="sec" data-x>ביטול</button>${onDel?'<button type="button" class="sec" data-del>מחיקה</button>':''}</div></form>`;
 const F=$('form',dlg),b=$('button:not([type])',F);$('[data-x]',dlg).onclick=()=>dlg.close();
 F.onsubmit=busy(b,async()=>{const o={};f.forEach(([n,,t])=>{const x=F.elements[n].value.trim();o[n]=n==='done'?x==='true':NUM[t]?(x===''?null:Number(x)):x||null});if(o.date_from&&o.date_to&&o.date_to<o.date_from)throw new Error('תאריך הסיום לפני תאריך ההתחלה');await onSave(o);dlg.close();toast('נשמר');route()});
 const d=$('[data-del]',dlg);if(d)d.onclick=busy(d,async()=>{if(!d.dataset.sure){d.dataset.sure=1;d.textContent='למחוק? לחצו שוב';return}await onDel();dlg.close();toast('נמחק');route()});if(m.init)m.init(F);dlg.showModal()}
async function remove(k,id){const data=k==='yg_spray'?sprays:works,r=await run(db.from(FORM[k].table).delete().eq('id',id).select());if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת');const i=data.findIndex(x=>x.id===id);if(i>=0)data.splice(i,1)}
// Crews are picked from the workers of YMARAZ. A removed worker stays on the records that already name him.
const named=(id,name)=>staff.find(x=>x.id===id)?.full_name||name;
function crewForm(v){const P=staff.map(x=>({id:x.id,name:x.full_name}));[{id:v.lead_id,name:v.crew},...(v.team||[])].forEach(x=>{if(x.id&&!P.some(y=>y.id===x.id))P.push({id:x.id,name:x.name})});P.sort((a,b)=>a.name.localeCompare(b.name,'he'));
 const on=new Set((v.team||[]).map(x=>x.id)),f=FORM.yg_crew.f.map(x=>x[0]==='lead_id'?[...x.slice(0,4),[['','בחירת עובד'],...P.map(p=>[p.id,esc(p.name)])]]:x),L=()=>$('[name=lead_id]',dlg).value,crew=()=>P.filter(p=>p.id===L()).concat(P.filter(p=>on.has(p.id)&&p.id!==L()));
 return {f,out:o=>{const c=crew();return {...o,crew:c[0].name.slice(0,80),team:c.slice(1),workers:c.length}},
  m:{grid:1,after:`<div class="full cw"><div class="sp"><b><span>עובדים בצוות</span>: <span id="cwN"></span></b><input id="cwQ" type="search" placeholder="חיפוש" aria-label="חיפוש"></div><div class="row" id="cwC"></div><div class="pick" id="cwL"></div></div>`,
  init:F=>{const q=$('#cwQ'),box=$('.cw',F),lst=$('#cwL'),draw=()=>{const s=q.value.trim().toLowerCase(),r=P.filter(p=>p.id!==L()&&p.name.toLowerCase().includes(s));lst.innerHTML=r.map(p=>`<label class="ck"><input type="checkbox" value="${p.id}"${on.has(p.id)?' checked':''}><bdi data-keep>${esc(p.name)}</bdi></label>`).join('')||'<span class="mut">לא נמצא עובד בשם הזה</span>'},
   top=()=>{const c=crew();$('#cwN').textContent=c.length;$('#cwC').innerHTML=c.map(p=>p.id===L()?`<span class="cwp ld"><bdi data-keep>${esc(p.name)}</bdi> · <span>ראש צוות</span></span>`:`<button type="button" class="cwp" data-cw="${p.id}" aria-label="הסרה: ${esc(p.name)}"><bdi data-keep>${esc(p.name)}</bdi> ✕</button>`).join('')};
   F.elements.date_from.closest('label').before(box);q.oninput=draw;q.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};F.elements.lead_id.onchange=()=>{draw();top()};
   lst.onchange=e=>{e.target.checked?on.add(e.target.value):on.delete(e.target.value);top()};$('#cwC').onclick=e=>{const b=e.target.closest('[data-cw]');if(b){on.delete(b.dataset.cw);draw();top();q.focus()}};draw();top()}}}}
function edit(k,id){const c=FORM[k],data=k==='yg_spray'?sprays:works,v=data.find(x=>x.id===id)||{},x=k==='yg_crew'?crewForm(v):null;
 form((id?'עריכת ':'הוספת ')+c.name,x?x.f:c.f,v,async o=>{if(x)o=x.out(o);const q=id?db.from(c.table).update(o).eq('id',id):db.from(c.table).insert({...o,season:SEASON}),r=await run(q.select());if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת');if(id)Object.assign(v,r[0]);else data.push(r[0])},id&&can(k,'d')?()=>remove(k,id):null,x?.m)}
main.onclick=async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.plot!==undefined)location.hash='#plots/'+d.plot;
 else if(d.t){await busy(b,()=>toggle(d.t))();const y=scrollY;route();scrollTo(0,y);$(`[data-t="${d.t}"]`)?.focus({preventScroll:true})}
 else if(d.new)edit(d.new);else if(d.row)edit(d.k,d.row);
 else if(d.rm){if(!d.sure){d.sure=1;b.textContent='למחוק? לחצו שוב';setTimeout(()=>{if(b.isConnected&&!b.disabled){delete d.sure;b.textContent='מחיקה'}},5000);return}await busy(b,async()=>{await remove(d.k,d.rm);toast('נמחק');route()})()}
 else if(d.rp){rep={...rep,p:+d.rp,j:null,msg:''};V.report()}else if(d.rj){rep={...rep,j:d.rj,msg:''};V.report()}else if(d.c){rep.c=Math.max(0,Math.min(999,rep.c+ +d.c));V.report()}};

main.addEventListener('change',async e=>{const c=e.target,d=c.dataset,id=d.st||d.date||d.dose,t=id&&tasks.find(x=>x.id===id);if(!t)return;
 if(d.date&&c.validity.badInput||d.date&&c.value&&!c.validity.valid)return; // a year still being typed
 try{if(d.st){if(t.done!==(c.value==='1'))await toggle(id);const y=scrollY;route();scrollTo(0,y);$(`[data-st="${id}"]`)?.focus({preventScroll:true})}else if(d.date){if((shown(t)||'')===c.value)return;await setDate(t,c.value||null)}else{const v=c.value.trim();if(v===(t.dose||''))return;await save(t,{dose:v||null})}toast('נשמר')}
 catch(x){toast(x.message,true);if(d.st)c.value=t.done?'1':'0';else c.value=d.date?shown(t)||'':t.dose||''}});

const pack=window.ygPack({$,$$,esc,run,db,can,head,chip,toast,busy,form,main,dlg,route:()=>route(),SEASON,plots:()=>plots,tasks:()=>tasks,me:()=>me});Object.assign(V,pack.V);
const home=window.ygHome({$,$$,esc,can,toast,busy,main,save,rows,shown,setDate,D:pack.D,route:()=>route(),plots:()=>plots,tasks:()=>tasks,sprays:()=>sprays,works:()=>works,me:()=>me});
const NEED={home:['yg_home','v'],plots:['yg_tasks','v'],board:['yg_tasks','v'],report:['yg_tasks','e'],sprays:['yg_spray','v'],crews:['yg_crew','v'],...pack.NEED};
// The field report is shown only in the installed app, never in a browser
const installed=['standalone','fullscreen','minimal-ui'].some(m=>matchMedia(`(display-mode: ${m})`).matches)||navigator.standalone===true;
const ok=v=>!!NEED[v]&&(v!=='report'||installed)&&can(...NEED[v]);
function route(){const [v,a]=location.hash.slice(1).split('/'),k=ok(v)?v:(me.role==='worker'?['report','home']:['home','report']).concat(Object.keys(NEED)).find(ok);$$('nav a,#top a').forEach(x=>{const [n,s]=x.hash.slice(1).split('/');x.hidden=!ok(n);n===k&&(!s||s===a)?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current')});$$('nav .gp').forEach(g=>g.hidden=!$('a:not([hidden])',g));$$('#top .dd').forEach(d=>{d.hidden=!$('a:not([hidden])',d);d.classList.toggle('cur',!!$('[aria-current]',d))});
 if(!k){main.innerHTML='<div class="card empty">אין מסכים פתוחים עבורך ב-YmaGrape. פנה למנהל.</div>';return}if(['home','plots','board','report'].includes(k)&&!plots.length){main.innerHTML='<div class="card empty">אין עדיין חלקות</div>';return}V[k](a)}
// The stock and tables menus open and close the same way
const shut=x=>$$('#top .dd').forEach(d=>{if(d===x)return;$('.ddm',d).hidden=true;$('button',d).setAttribute('aria-expanded','false')});
document.addEventListener('click',e=>{const b=e.target.closest('#top .dd>button');if(!b)return shut();const d=b.parentNode,m=$('.ddm',d);shut(d);m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden))});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
addEventListener('hashchange',()=>{rep.msg='';route();scrollTo(0,0)});
const getMe=id=>run(db.from('profiles').select('full_name,role,packing_only,perms').eq('id',id).maybeSingle());
// Changes made in any app, or by another user, reach this screen without a reload
function live(id){const C=window.ymaCore,b=C.bell(db,id,$('#bell'));C.theme(db).catch(()=>{});
 C.sync(db,async t=>{if(t.has('notif'))b.load();if(t.has('design'))C.theme(db).catch(()=>{});
  if(t.has('perms')){const n=await getMe(id).catch(()=>null);if(n&&JSON.stringify(n)!==JSON.stringify(me))return location.reload()}
  if(t.has('grape')||t.has('customers')||t.has('people'))C.whenIdle('screen',async()=>{await load();if(!dlg.open)route()})})}
(async()=>{const g=$('#gate');try{const {data:{session}}=await db.auth.getSession();if(!session){g.innerHTML='<h2>צריך להיכנס ל-YMARAZ</h2><p>הכניסה ל-YmaGrape היא דרך המערכת הראשית.</p><a class="btn" href="/">לכניסה</a>';return}
 me=await getMe(session.user.id);if(!window.ymaPerms.visible(me,APP))throw new Error('אין לך גישה ל-YmaGrape. מנהל ראשי יכול לפתוח אותה בניהול הרשאות.');await load();$('#who').textContent=me.full_name||'';live(session.user.id);g.hidden=true;$('#shell').hidden=false;route()}catch(e){g.innerHTML=`<h2>לא ניתן לפתוח את YmaGrape</h2><p>${esc(e.message)}</p><a class="btn" href="/">חזרה ל-YMARAZ</a>`}})();
})();
