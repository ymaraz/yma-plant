// YmaReport: where the numbers come from. Every report reads the tables of its own app, so nothing is typed twice, and the calculations are those of that app.
// ymareport.js calls it once with what it shares (X). To add a report: one more row in REPORTS, and its texts in ymareport-i18n.js.
// A heading may begin with a mark:  # a number that is summed   = a number that is not   : minutes   ~ minutes with a sign   % a percentage   * text that a user typed
window.yrData=function(X){'use strict';
const {db,run,can,num,sum,cmp,today,add}=X;
const all=async(t,f)=>{const out=[];for(let i=0;;i+=1000){let q=db.from(t).select('*');if(f)q=f(q);const r=await run(q.order('id').range(i,i+999));out.push(...r);if(r.length<1000)return out}};
const group=(L,k)=>{const m=new Map();for(const x of L){const g=k(x);m.has(g)?m.get(g).push(x):m.set(g,[x])}return [...m.values()]};
const season=async a=>(await run(db.from('yma_seasons').select('season').eq('app',a).maybeSingle()))?.season,bySeason=s=>q=>q.eq('season',s);
const month=m=>{const [y,x]=m.split('-').map(Number);return [m+'-01',m+'-'+String(new Date(Date.UTC(y,x,0)).getUTCDate()).padStart(2,'0')]};
const inR=(d,P)=>(!P.from||(d||'')>=P.from)&&(!P.to||(d||'')<=P.to&&!!d),pct=(a,b)=>b?a/b*100:0;

// ---- The tables of each app, read once and kept until something changes there. t: the live topics that make them old
const SRC={
melon:{t:['fields','melon'],async get(){const [f,p,t,a,w]=await Promise.all(['fields','plantings','tasks','field_activities','irrigations'].map(x=>all(x))),pl=new Map(p.map(x=>[x.id,x.field_id]));
 f.sort((x,y)=>cmp(x.name,y.name));return {f,w,L:t.map(x=>({...x,f:pl.get(x.planting_id)})).concat(a.map(x=>({...x,f:x.field_id}))).filter(x=>x.f)}}},
time:{t:['time','people'],month:true,async get(P){const [a,b]=month(P.m),A={p_from:a,p_to:b},[d,y,w,pl,f]=await Promise.all([run(db.rpc('yt_data',A)),run(db.rpc('yt_days',A)),run(db.rpc('yt_people')),run(db.from('yt_places').select('key,name')),run(db.from('fields').select('id,name'))]);
 return {S:d.shifts,Y:y,name:i=>w.find(x=>x.id===i)?.name||'עובד שנמחק',place:s=>s.f?f.find(x=>x.id===s.f)?.name||'חלקה שנמחקה':s.p?pl.find(x=>x.key===s.p)?.name||'משימה אחרת':'ללא משימה'}}},
grape:{t:['grape'],async get(){const s=await season('ymagrape'),[p,t,g,w]=await Promise.all([all('yg_plots'),all('yg_tasks',bySeason(s)),all('yg_sprays',bySeason(s)),all('yg_irrigations',bySeason(s))]);return {p:p.filter(x=>x.active).sort((a,b)=>a.sort-b.sort),t,g,w}}},
date:{t:['dates'],async get(){const s=await season('ymadate'),[f,p,j,t,w]=await Promise.all([all('yd_farms'),all('yd_plots'),all('yd_jobs'),all('yd_tasks',bySeason(s)),all('yd_irrigations',bySeason(s))]);return {f:f.sort((a,b)=>a.sort-b.sort),p:p.filter(x=>x.active).sort((a,b)=>a.sort-b.sort),j,t,w}}},
ds:{t:['dseason','pack','grape'],async get(){const s=await season('dateseason'),[ty,st,pr,pv,dy,pk]=await Promise.all([run(db.from('ds_types').select('*').order('sort')),...['ds_stock','ds_proc','ds_private','ds_days'].map(t=>all(t,bySeason(s))),['ds_sort','ds_day','ds_home'].some(k=>can('dateseason',k))?run(db.rpc('ds_pack')):{growers:[]}]);return {ty,st,pr,pv,dy,pk:pk.growers||[]}}},
pack:{t:['pack','grape','dates','fields'],async get(){const [mp,mn,gp,gn,mf,gf,df,dp,cr,so,cf]=await Promise.all([...['packing_pallets','delivery_notes','yg_pallets','yg_notes','fields','yg_plots','yd_farms','yd_plots','pk_crates','pk_sort_notes'].map(t=>all(t)),run(db.from('pk_settings').select('crops').eq('id',1).maybeSingle())]);
 const on=c=>(cf?.crops||{})[c]!==false,farm=new Map(df.map(x=>[x.id,x.name])),plot=new Map([...mf,...gf,...dp.map(x=>({id:x.id,name:[farm.get(x.farm_id),x.name].filter(Boolean).join(' · ')}))].map(x=>[x.id,x.name])),day=t=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date(t));
 const m=new Map(mn.map(x=>[x.id,x.note_no])),g=new Map(gn.map(x=>[x.id,x.note_no])),notes=new Map();for(const x of mn)notes.set(x.note_no,{no:x.note_no,d:day(x.issued_at),cu:x.customer_name});for(const x of gn)if(!notes.has(x.note_no))notes.set(x.note_no,{no:x.note_no,d:x.note_date,cu:x.customer_name});
 // The lines of a pallet, with the part of each in its weight (LN in ymapack.js)
 const L=mp.map(p=>({...p,c:'m',n:notes.get(m.get(p.delivery_note_id))})).concat(gp.map(p=>({...p,c:p.crop||'g',n:notes.get(g.get(p.note_id))}))).filter(p=>on(p.c)).flatMap(p=>{const l=p.lines?.length?p.lines:[{size:p.size,boxes:p.box_count}],t=sum(l,x=>x.boxes)||1;
  return l.map(x=>({id:p.private?'':p.id,d:p.entry_date,c:CROP[p.c],n:p.n,g:x.grower||p.grower||'',plot:plot.get(x.plot)||'',s:x.size||'ללא',p:x.pack||p.packaging||'ללא',b:num(x.boxes),w:x.kg!=null?num(x.kg):num(p.weight_kg)*(num(x.boxes)||(l.length>1?0:1))/t}))});
 return {L,cr:cr.filter(x=>on(x.crop)),so:on('d')?so:[]}}},
frz:{t:['freeze','dseason'],async get(){const s=await season('ymafreeze'),[r,c,z]=await Promise.all([run(db.from('ds_rooms').select('*').order('sort')),all('ds_cells'),all('ds_freezer',bySeason(s))]);return {r,c,z}}}};
const CROP={m:'אבטיח',g:'ענבים',d:'תמר',o:'מנגו'},np=a=>new Set(a.map(x=>x.id).filter(Boolean)).size,NOG='ללא מגדל';
const cache=new Map();
function source(k,P){const id=SRC[k].month?k+P.m:k;if(!cache.has(id))cache.set(id,SRC[k].get(P).catch(e=>{cache.delete(id);throw e}));return cache.get(id)}
// The topics that changed make their tables old. Returns whether anything here reads them
function old(T){let hit=false;for(const [k,s] of Object.entries(SRC))if(s.t.some(x=>T.has(x))){hit=true;for(const id of [...cache.keys()])if(id.startsWith(k))cache.delete(id)}return hit}

// ---- Calculations that more than one report uses
const late=x=>x.status!=='done'&&x.due_date&&x.due_date<today();
const prog={melon:d=>({n:d.f.length,t:d.L.length,d:d.L.filter(x=>x.status==='done').length,l:d.L.filter(late).length}),
 grape:s=>{const t=s.t.filter(x=>s.p.some(p=>p.id===x.plot_id));return {n:s.p.length,t:t.length,d:t.filter(x=>x.done).length,l:t.filter(x=>!x.done&&x.due_on&&x.due_on<today()).length}},
 date:s=>{const t=s.t.filter(x=>s.p.some(p=>p.id===x.plot_id));return {n:s.p.length,t:t.length,d:t.filter(x=>x.done).length,l:t.filter(x=>!x.done&&!x.later&&x.due_on&&x.due_on<today()).length}}};
// Growers' sorting, as in DateSeason
function sorting(s){const m=new Map(),g=n=>{n=(n||'').trim();if(!m.has(n))m.set(n,{g:n,i:0,s:0,c:0,a:0,p:0,k:0});return m.get(n)};
 for(const x of s.pk){const o=g(x.g);o.i+=num(x.i);o.s+=num(x.s);o.c+=num(x.c);o.a+=num(x.a)}for(const x of s.pr)if(!x.back)g(x.grower).p+=num(x.kg);for(const x of s.st)if(!x.packed)g(x.grower).k+=num(x.kg);
 return [...m.values()].map(o=>({...o,d:o.s-o.p-o.c-o.k-o.a,wait:Math.max(0,o.i-o.s)})).sort((a,b)=>cmp(a.g,b.g))}
const loss=(d,c,i,s)=>pct(d+c,i||s),inside=z=>z.filter(x=>!x.date_out),days=x=>Math.max(0,Math.round((Date.parse(today())-Date.parse(x.date_in))/864e5));
const miss=s=>s.S.filter(x=>x.k==='work'&&x.miss&&!(x.d===today()&&x.i));
// Saturday and holiday hours with a percentage of their own leave the ordinary columns (hours in ymatime.js)
const split=x=>x.r&&x.net?{a:0,b:0,c:0,e:0,h:x.net}:{a:x.a,b:x.b,c:x.c,e:x.e,h:0};

// ---- The reports. src: whose tables. need: [app, screen] that the user must be allowed to see. date: can be limited to dates. month: belongs to one month.
// go gets the tables and the chosen dates, and returns the headings and the rows. foot: for a total that is not a plain sum, by the number of the column.
const W=['ymawatermelon','reports'],T=['ymatime','yt_reports'],G=['ymagrape','yg_data'],DD=['ymadate','yd_data'],PK=['ymapack','pk_data'];
const REPORTS=[
{id:'progress',app:'all',n:'התקדמות העונה בכל הגידולים',w:'אבטיח, ענבים ותמרים בטבלה אחת',src:['melon','grape','date'],need:[W,G,DD],go:s=>({cols:['גידול','#חלקות','#פעולות','#בוצעו','#באיחור','%התקדמות'],rows:[['אבטיח',prog.melon(s.melon)],['ענבים',prog.grape(s.grape)],['תמרים',prog.date(s.date)]].map(([n,o])=>[n,o.n,o.t,o.d,o.l,pct(o.d,o.t)]),foot:{5:t=>pct(t[3],t[2])}})},
{id:'grower',app:'all',n:'מגדל אחד בכל היישומים',w:'תמרים: מה נכנס, מוין, נשלח ונמצא בהקפאה לכל מגדל',src:['ds','pack','frz'],need:[['dateseason','ds_sort'],['dateseason','ds_priv'],PK,['ymafreeze','fz_frz']],go:s=>{const m=new Map(),g=n=>{n=(n||'').trim();if(!m.has(n))m.set(n,{g:n,i:0,s:0,o:0,z:0,p:0});return m.get(n)};
 for(const x of sorting(s.ds)){const o=g(x.g);o.i+=x.i;o.s+=x.s}for(const x of s.pack.L)if(x.c===CROP.d&&x.n)g(x.g).o+=x.w;for(const x of inside(s.frz.z))g(x.grower).z++;for(const x of s.ds.pv)if(!x.taken)g(x.grower).p++;
 return {cols:['*מגדל','#נכנס (ק״ג)','#מוין (ק״ג)','#נשלח (ק״ג)','#משטחים בהקפאה','#הזמנות פרטיות פתוחות'],rows:[...m.values()].sort((a,b)=>cmp(a.g,b.g)).map(o=>[o.g||NOG,o.i,o.s,o.o,o.z,o.p])}}},

{id:'mField',app:'ymawatermelon',n:'ריכוז חלקות',w:'כמה פעולות יש בכל חלקה, מה בוצע ומה באיחור',src:['melon'],need:[W],go:s=>({cols:['*חלקה','#דונם','#פעולות','#בוצעו','#באיחור','%התקדמות'],rows:s.melon.f.map(f=>{const L=s.melon.L.filter(x=>x.f===f.id),d=L.filter(x=>x.status==='done').length;return [f.name,num(f.area_dunam),L.length,d,L.filter(late).length,pct(d,L.length)]}),foot:{5:t=>pct(t[3],t[2])}})},
{id:'mNext',app:'ymawatermelon',n:'הורמונים בשבועיים הקרובים',w:'לפי תאריך, מהמשימות הפתוחות',src:['melon'],need:[W],go:s=>{const a=today(),b=add(a,14),nm=i=>s.melon.f.find(f=>f.id===i)?.name.trim()||'';return {cols:['תאריך','משימה','#חלקות','*אילו חלקות'],rows:group(s.melon.L.filter(x=>x.status!=='done'&&/^הורמון/.test(x.title||'')&&x.due_date>=a&&x.due_date<=b),x=>x.due_date+x.title).sort((x,y)=>cmp(x[0].due_date+x[0].title,y[0].due_date+y[0].title)).map(l=>[l[0].due_date,l[0].title,l.length,l.map(x=>nm(x.f)).sort(cmp).join(', ')])}}},
{id:'mWater',app:'ymawatermelon',n:'השקיות ומים',w:'מ״ק לכל חלקה',src:['melon'],need:[W],date:1,go:(s,P)=>({cols:['*חלקה','#דיווחי השקיה','#מים (מ״ק)','=מ״ק לדונם'],rows:s.melon.f.map(f=>{const L=s.melon.w.filter(x=>x.field_id===f.id&&inR(x.irrigation_date,P)),w=sum(L,x=>x.water_m3);return [f.name,L.length,w,num(f.area_dunam)?w/num(f.area_dunam):0]}).filter(r=>r[1])})},

{id:'tMonth',app:'ymatime',n:'סיכום שעות חודשי',w:'ימים ושעות לכל עובד',src:['time'],need:[T],month:1,go:({time:s})=>({cols:['*עובד','#ימי עבודה',':100%',':125%',':150%',':175%',':שבת וחג',':סה״כ שעות'],rows:group(s.S.filter(x=>x.k==='work'),x=>x.w).map(l=>{const q=l.map(split),z=k=>sum(q,x=>x[k]);return [s.name(l[0].w),new Set(l.filter(x=>x.net).map(x=>x.d)).size,z('a'),z('b'),z('c'),z('e'),z('h'),sum(l,x=>x.net)]}).sort((a,b)=>cmp(a[0],b[0]))})},
{id:'tTask',app:'ymatime',n:'שעות לפי משימה',w:'כמה דיווחים וכמה שעות בכל משימה',src:['time'],need:[T],month:1,go:({time:s})=>({cols:['*משימה','#דיווחים',':סה״כ שעות'],rows:group(s.S.filter(x=>x.k==='work'),s.place).map(l=>[s.place(l[0]),l.length,sum(l,x=>x.net)]).sort((a,b)=>b[2]-a[2])})},
{id:'tMiss',app:'ymatime',n:'מי לא מילא',w:'דיווחים חסרים לפי עובד ויום',src:['time'],need:[T],month:1,go:({time:s})=>({cols:['*עובד','#לא דיווח','#חסרה כניסה','#חסרה יציאה','באילו ימים'],rows:group(s.Y.filter(x=>['none','in','out'].includes(x.t)),x=>x.w).map(l=>{const n=t=>l.filter(x=>x.t===t).length;return [s.name(l[0].w),n('none'),n('in'),n('out'),l.map(x=>x.d).sort().map(d=>d.slice(8)+'.'+d.slice(5,7)).join(' ')]}).sort((a,b)=>(b[1]+b[2]+b[3])-(a[1]+a[2]+a[3])||cmp(a[0],b[0]))})},
{id:'tOver',app:'ymatime',n:'תקן מול ביצוע',w:'כמה עבד כל עובד לעומת מה שנקבע לו',src:['time'],need:[T],month:1,go:({time:s})=>({cols:['*עובד',':תקן',':בפועל','~הפרש'],rows:group(s.Y,x=>x.w).map(l=>{const no=l.some(x=>x.s==null),a=sum(l,x=>x.s),n=sum(l,x=>x.n);return [s.name(l[0].w),no?null:a,n,no?null:n-a]}).sort((a,b)=>cmp(a[0],b[0]))})},

{id:'gField',app:'ymagrape',n:'נתוני שדה',w:'עבודות והשקיות בכל חלקה',src:['grape'],need:[G],go:({grape:s})=>({cols:['*חלקה','#עבודות','#בוצעו','%התקדמות','#דיווחי השקיה','#מים (מ״ק)'],rows:s.p.map(p=>{const t=s.t.filter(x=>x.plot_id===p.id),d=t.filter(x=>x.done).length,w=s.w.filter(x=>x.plot_id===p.id);return [p.name,t.length,d,pct(d,t.length),w.length,sum(w,x=>x.water_m3)]}),foot:{3:t=>pct(t[2],t[1])}})},
{id:'gSpray',app:'ymagrape',n:'ריסוסים',w:'חומר, מינון ותאריך',src:['grape'],need:[G],date:1,go:({grape:s},P)=>({cols:['תאריך','*חומר','*חלקות','*מינון','מצב'],rows:s.g.filter(x=>inR(x.spray_on,P)).sort((a,b)=>cmp(a.spray_on||'9',b.spray_on||'9')).map(x=>[x.spray_on||'',x.material||'',x.plots||'',x.dose||'',x.done?'בוצע':'ממתין'])})},

{id:'dField',app:'ymadate',n:'נתוני שדה לפי מטע',w:'עבודות והשקיות בכל מטע',src:['date'],need:[DD],go:({date:s})=>({cols:['*מטע','#חלקות','#דונם','#עבודות','#בוצעו','%התקדמות','#מים (מ״ק)'],rows:s.f.map(f=>{const p=s.p.filter(x=>x.farm_id===f.id),I=new Set(p.map(x=>x.id)),t=s.t.filter(x=>I.has(x.plot_id)),d=t.filter(x=>x.done).length;return [f.name,p.length,sum(p,x=>x.dunam),t.length,d,pct(d,t.length),sum(s.w.filter(x=>I.has(x.plot_id)),x=>x.water_m3)]}).filter(r=>r[1]),foot:{5:t=>pct(t[4],t[3])}})},
{id:'dPollen',app:'ymadate',n:'הפריות',w:'תאריך וכמות אבקה בכל הפריה',src:['date'],need:[DD],date:1,go:({date:s},P)=>({cols:['תאריך','*מטע','*חלקה','*הפריה','=גרם לעץ','=עובדים'],rows:s.t.filter(x=>x.done&&inR(x.done_on,P)).map(x=>[x,s.j.find(j=>j.id===x.job_id),s.p.find(p=>p.id===x.plot_id)]).filter(([,j,p])=>j?.pollen&&p).sort((a,b)=>cmp(a[0].done_on||'9',b[0].done_on||'9')||cmp(a[2].name,b[2].name)).map(([x,j,p])=>[x.done_on||'',s.f.find(f=>f.id===p.farm_id)?.name||'',p.name,j.name,x.grams==null?null:num(x.grams),x.workers])})},

{id:'sSort',app:'dateseason',n:'מיון מגדלים',w:'מה נכנס, מוין, נארז ונשאר באגירה לכל מגדל',src:['ds'],need:[['dateseason','ds_sort']],go:({ds:s})=>({cols:['*מגדל','#נכנס','#מוין','#לא מוין','#בתהליך','#בררה','#אגירה','#ארוז','#הפרש','%פחת'],rows:sorting(s).map(o=>[o.g||NOG,o.i,o.s,o.wait,o.p,o.c,o.k,o.a,o.d,loss(o.d,o.c,o.i,o.s)]),foot:{9:t=>loss(t[8],t[5],t[1],t[2])},note:'כל המשקלים בק״ג'})},
{id:'sDay',app:'dateseason',n:'סיכום יומי',w:'עובדים, משקל שעבר במכונה ושעות מכונה',src:['ds'],need:[['dateseason','ds_day']],date:1,go:({ds:s},P)=>({cols:['תאריך','=עובדים','#משקל שעבר במכונה (ק״ג)','#שעות מכונה','*הערה'],rows:s.dy.filter(x=>inR(x.day,P)).sort((a,b)=>cmp(a.day,b.day)).map(x=>[x.day,num(x.il)+num(x.wh)+num(x.ph),num(x.kg),num(x.hours),x.note||''])})},
{id:'sStock',app:'dateseason',n:'אגירה לפי סוג',w:'משטחים, ארגזים וק״ג לכל סוג',src:['ds'],need:[['dateseason','ds_stock']],go:({ds:s})=>{const L=s.st.filter(x=>!x.packed);return {cols:['*סוג','#משטחים','#ארגזים','#ק״ג'],rows:[...s.ty.map(t=>[t.name,L.filter(x=>x.type===t.code)]),['אחר',L.filter(x=>!s.ty.some(t=>t.code===x.type))]].filter(([n,l])=>n!=='אחר'||l.length).map(([n,l])=>[n,l.length,sum(l,x=>x.boxes),sum(l,x=>x.kg)])}}},
{id:'sPriv',app:'dateseason',n:'הזמנות פרטיות',w:'מה הוזמן ומה כבר נלקח',src:['ds'],need:[['dateseason','ds_priv']],go:({ds:s})=>({cols:['תעודה','*מגדל','*גודל ואיכות','*אריזה','#כמות','מצב'],rows:s.pv.sort((a,b)=>cmp(a.grower,b.grower)||cmp(a.created_at,b.created_at)).map(x=>[x.note_no==null?'':String(x.note_no),x.grower,[x.size,x.quality].filter(Boolean).join(' · '),x.pack||'',num(x.qty),x.taken?'נלקח':x.ready?'הוכן':'לא הוכן'])})},

{id:'pSize',app:'ymapack',n:'גודל ואריזה',w:'משטחים, ארגזים וק״ג לפי גידול, גודל ואריזה',src:['pack'],need:[PK],date:1,go:({pack:s},P)=>({cols:['גידול','*גודל','*אריזה','#משטחים','#ארגזים','#ק״ג'],rows:group(s.L.filter(x=>inR(x.d,P)),x=>[x.c,x.s,x.p].join('|')).sort((a,b)=>cmp(a[0].c,b[0].c)||cmp(a[0].s,b[0].s)||cmp(a[0].p,b[0].p)).map(l=>[l[0].c,l[0].s,l[0].p,np(l),sum(l,x=>x.b),sum(l,x=>x.w)])})},
{id:'pPlot',app:'ymapack',n:'יבול לפי חלקה',w:'ארגזים וק״ג מכל חלקה',src:['pack'],need:[PK],date:1,go:({pack:s},P)=>{const L=s.L.filter(x=>inR(x.d,P)),t=sum(L,x=>x.w);return {cols:['גידול','*חלקה','#ארגזים','#ק״ג','%מהמשקל'],rows:group(L,x=>x.c+'|'+x.plot).sort((a,b)=>cmp(a[0].c,b[0].c)||cmp(a[0].plot||'ת',b[0].plot||'ת')).map(l=>[l[0].c,l[0].plot||'לא נרשם',sum(l,x=>x.b),sum(l,x=>x.w),pct(sum(l,x=>x.w),t)]),foot:{4:x=>pct(x[3],t)}}}},
{id:'pCust',app:'ymapack',n:'מה נשלח ללקוח',w:'תעודות, משטחים וק״ג לכל לקוח',src:['pack'],need:[PK],date:1,go:({pack:s},P)=>({cols:['*לקוח','#תעודות','#משטחים','#ארגזים','#ק״ג'],rows:group(s.L.filter(x=>x.n&&inR(x.n.d,P)),x=>x.n.cu||'').map(l=>[l[0].n.cu||'ללא לקוח',new Set(l.map(x=>x.n.no)).size,np(l),sum(l,x=>x.b),sum(l,x=>x.w)]).sort((a,b)=>b[4]-a[4])})},
{id:'pSort',app:'ymapack',n:'מיון לפי מגדל ואיכות',w:'מתעודות המיון הראשוני',src:['pack'],need:[PK],date:1,go:({pack:s},P)=>({cols:['*מגדל','*איכות','#ארגזים','#ק״ג'],rows:group(s.so.filter(x=>inR(x.sort_date,P)).flatMap(x=>(x.lines||[]).map(l=>({g:x.grower||NOG,q:l.quality||'ללא',b:num(l.boxes),w:num(l.kg)}))),x=>x.g+'|'+x.q).sort((a,b)=>cmp(a[0].g,b[0].g)||cmp(a[0].q,b[0].q)).map(l=>[l[0].g,l[0].q,sum(l,x=>x.b),sum(l,x=>x.w)])})},
{id:'pCrate',app:'ymapack',n:'ארגזים אצל מגדלים',w:'מה נמסר, מה חזר ומה נשאר',src:['pack'],need:[PK,['ymapack','pk_crates']],go:({pack:s})=>({cols:['*מגדל','גידול','*סוג ארגז','#נמסר','#חזר','#נשאר אצל המגדל'],rows:group(s.cr,x=>[x.grower,x.crop,x.kind].join('|')).sort((a,b)=>cmp(a[0].grower,b[0].grower)).map(l=>{const o=sum(l.filter(x=>!x.back),x=>x.qty),b=sum(l.filter(x=>x.back),x=>x.qty);return [l[0].grower||NOG,CROP[l[0].crop],l[0].kind,o,b,o-b]})})},

{id:'fRoom',app:'ymafreeze',n:'תפוסת המקררים',w:'כמה מקומות תפוסים בכל מקרר',src:['frz'],need:[['ymafreeze','fz_cool']],go:({frz:s})=>({cols:['*מקרר','#תפוס','#מקומות','%תפוסה'],rows:s.r.map(r=>{const u=s.c.filter(x=>x.room===r.id).length,n=r.nr*r.nc;return [r.name,u,n,pct(u,n)]}),foot:{3:t=>pct(t[1],t[2])}})},
{id:'fFrz',app:'ymafreeze',n:'Freezer room 29',w:'משטחים, ימים ומחזורים לפי מגדל',src:['frz'],need:[['ymafreeze','fz_frz']],go:({frz:s})=>({cols:['*מגדל','#משטחים בחדר','=הכי הרבה ימים','=מחזורים'],rows:group(inside(s.z),x=>x.grower||'').sort((a,b)=>cmp(a[0].grower||'',b[0].grower||'')).map(l=>{const d=Math.max(...l.map(days));return [l[0].grower||NOG,l.length,d,Math.ceil(d/14)]}),note:'מחזור הוא 14 יום.'})}];
const ok=r=>r.need.every(([a,s])=>can(a,s));
async function make(r,P){const s={};await Promise.all(r.src.map(async k=>{s[k]=await source(k,P)}));return r.go(s,P)}

// ---- The start screen: a few numbers of each app. [what the user must see, whose tables, numbers]
const FACTS={
 ymawatermelon:[W,'melon',s=>[['חלקות',s.f.length],['דונם',sum(s.f,x=>x.area_dunam)],['פעולות באיחור',prog.melon(s).l]]],
 ymatime:[T,'time',s=>{const w=s.S.filter(x=>x.k==='work');return [['עובדים שדיווחו החודש',new Set(w.map(x=>x.w)).size],['שעות החודש',{m:sum(w,x=>x.net)}],['דיווחים חסרים',miss(s).length]]}],
 ymagrape:[G,'grape',s=>{const o=prog.grape(s);return [['חלקות',o.n],['עבודות שבוצעו',o.d],['פעולות באיחור',o.l]]}],
 ymadate:[DD,'date',s=>{const o=prog.date(s);return [['חלקות',o.n],['עבודות שבוצעו',o.d],['פעולות באיחור',o.l]]}],
 dateseason:[['dateseason','ds_stock'],'ds',s=>{const L=s.st.filter(x=>!x.packed);return [['משטחים באגירה',L.length],['אגירה (ק״ג)',sum(L,x=>x.kg)],['הזמנות פרטיות פתוחות',s.pv.filter(x=>!x.taken).length]]}],
 ymafreeze:[['ymafreeze','fz_home'],'frz',s=>[['משטחים במקררים',s.c.length],['משטחים בהקפאה',inside(s.z).length]]],
 ymapack:[PK,'pack',s=>[['משטחים שנארזו',np(s.L)],['ארוז (ק״ג)',sum(s.L,x=>x.w)],['נשלח ללקוחות (ק״ג)',sum(s.L.filter(x=>x.n),x=>x.w)]]]};
async function facts(app,P){const [n,k,f]=FACTS[app];if(!can(...n))return null;return f(await source(k,P))}
return {REPORTS:REPORTS.filter(ok),every:REPORTS,make,facts,old,source,sorting}};
