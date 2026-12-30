// YmaReport: the reports of all the apps in one place, and a combined report made of several of them. The reports themselves are in ymareport-data.js.
// Open to main admins and to farm managers. A report shows only when the user may see that data in its own app; the database checks the same.
(function(){'use strict';
const URL_='https://gpwrehoxxpachupxjlba.supabase.co',KEY='sb_publishable_iqwwoVIyRKXMpodxjN01ng_-eAJ4I86',APP='ymareport';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Same session storage rule as the main app, so one sign-in serves all apps
const remember=()=>{try{return localStorage.getItem('ymaplan_remember')!=='0'}catch{return true}};
const storage={getItem(k){try{return localStorage.getItem(k)??sessionStorage.getItem(k)}catch{return null}},setItem(k,v){try{(remember()?localStorage:sessionStorage).setItem(k,v);(remember()?sessionStorage:localStorage).removeItem(k)}catch{}},removeItem(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}};
const db=window.supabase.createClient(URL_,KEY,{auth:{storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const main=$('#main'),dlg=$('#dlg');let me=null,R=null,saved=[];
let toastT;function toast(m,err){const t=$('#toast');t.textContent=m;t.className='on'+(err?' err':'');clearTimeout(toastT);toastT=setTimeout(()=>t.className='',err?7000:2500)}
async function run(q){const {data,error}=await q;if(error)throw new Error(/Failed to fetch/.test(error.message)?'אין חיבור לאינטרנט. נסו שוב.':/permission denied|row-level security/.test(error.message)?'אין לך הרשאה לפעולה הזאת':error.message);return data}
function busy(b,fn){return async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(x){toast(x.message,true)}finally{b.disabled=false}}}
const num=v=>Number(v)||0,nf=v=>num(v).toLocaleString('he-IL',{maximumFractionDigits:2}),sum=(a,f)=>a.reduce((n,x)=>n+num(f(x)),0),hm=m=>(m<0?'-':'')+Math.floor(Math.round(Math.abs(m))/60)+':'+String(Math.round(Math.abs(m))%60).padStart(2,'0');
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date()),add=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)},fmt=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'';
const K=v=>`<bdi data-keep>${esc(v??'')}</bdi>`,cmp=(a,b)=>String(a).localeCompare(String(b),'he',{numeric:true}),tr=s=>window.ymaTr?window.ymaTr(s):s;

// ---- The apps, with the color and the name that they have on the start page
const APPS=()=>window.ymaPerms.APPS.filter(a=>a.key!==APP).map(a=>({key:a.key,name:a.name,ink:a.tile?.ink||'#8c1616',bg:a.tile?.bg||'#fde3e3',line:a.tile?.line||'#e5a3a3'}));
const ALL={key:'all',name:'כל היישומים יחד',ink:'#4c3a8f'},app=k=>k==='all'?ALL:APPS().find(a=>a.key===k),dot=a=>`<i class="yd" style="background:${a.ink}"></i>`,dir=n=>/[א-ת]/.test(n)?'':' dir="ltr"';
const HREF={mField:'/',mNext:'/',mWater:'/',tMonth:'/ymatime.html#reports',tTask:'/ymatime.html#reports',tMiss:'/ymatime.html#month',tOver:'/ymatime.html#standard',gField:'/ymagrape.html#data',gSpray:'/ymagrape.html',dField:'/ymadate.html#data',dPollen:'/ymadate.html',sSort:'/dateseason.html#sort',sDay:'/dateseason.html#day',sStock:'/dateseason.html#stock',sPriv:'/dateseason.html#priv',pSize:'/ymapack.html#data',pPlot:'/ymapack.html#data',pCust:'/ymapack.html#data',pSort:'/ymapack.html#data',pCrate:'/ymapack.html#crates',fRoom:'/ymafreeze.html#cool',fFrz:'/ymafreeze.html#frz'};

// ---- What is chosen: dates, month, text, and the reports in the combined one
const P={from:ymaDate.month()[0],to:ymaDate.month()[1],m:today().slice(0,7)};let q='',rq='',mix=[],mixName='',seq=0;
try{mix=JSON.parse(sessionStorage.getItem('yrMix'))||[]}catch{}
const keepMix=()=>{try{sessionStorage.setItem('yrMix',JSON.stringify(mix))}catch{}},rep=id=>R.REPORTS.find(r=>r.id===id);

// ---- A report as a table. The first sign of a heading says what the column holds (ymareport-data.js)
const mark=c=>'#=:~%*'.includes(c[0])?c[0]:'',title=c=>mark(c)?c.slice(1):c,iso=v=>/^\d{4}-\d\d-\d\d$/.test(v);
const cell=(c,v)=>{const m=mark(c);if(v==null||v==='')return m===':'||m==='~'?'<span class="mut">לא הוגדר</span>':'';return m==='#'||m==='='?`<bdi dir="ltr">${nf(v)}</bdi>`:m===':'?hm(v):m==='~'?`<bdi dir="ltr">${v>0?'+':''}${hm(v)}</bdi>`:m==='%'?`<bdi dir="ltr">${nf(Math.round(v*10)/10)}%</bdi>`:m==='*'?K(v):iso(v)?fmt(v):esc(v)};
const plain=(c,v)=>{const m=mark(c);return v==null?'':m===':'||m==='~'?Math.round(v/60*100)/100:m==='%'?Math.round(v*10)/1000:m==='#'||m==='='?Math.round(v*100)/100:m==='*'?v:iso(v)?fmt(v):tr(String(v))};
function totals(d,rows){const s=d.cols.map((c,i)=>'#:~'.includes(mark(c)||'x')?sum(rows,r=>r[i]):null);return d.cols.map((c,i)=>i===0?'סה״כ':d.foot?.[i]?d.foot[i](s):s[i])}
const match=(d,t)=>{t=t.trim().toLowerCase();return t?d.rows.filter(r=>r.some((v,i)=>typeof v==='string'&&((iso(v)?fmt(v):v)+' '+(mark(d.cols[i])?'':tr(v))).toLowerCase().includes(t))):d.rows};
function table(d,rows=d.rows){if(!rows.length)return `<div class="empty">${d.rows.length?'אין נתונים שמתאימים לסינון':'אין עדיין נתונים'}</div>`;const T=totals(d,rows);
 return `<div class="scroll"><table class="gt big"><thead><tr>${d.cols.map(c=>`<th>${title(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>`<td${typeof v==='string'&&v.length>40?' class="lg"':''}>${i?cell(d.cols[i],v):`<b>${cell(d.cols[i],v)}</b>`}</td>`).join('')}</tr>`).join('')}</tbody>${T.some((v,i)=>i&&v!=null)?`<tfoot><tr>${T.map((v,i)=>`<td>${i?v==null?'':cell(d.cols[i],v):v}</td>`).join('')}</tr></tfoot>`:''}</table></div>${d.note?`<p class="mut ht">${d.note}</p>`:''}`}
const when=r=>r.month?`<span>חודש</span> <span dir="ltr">${P.m.slice(5)}.${P.m.slice(0,4)}</span>`:r.date&&(P.from||P.to)?`<span>${[P.from&&'מתאריך '+fmt(P.from),P.to&&'עד תאריך '+fmt(P.to)].filter(Boolean).join(', ')}</span>`:'';

// ---- Excel: every report on a sheet of its own
let sheets=[];
async function xlsx(){if(!sheets.length)throw new Error('אין נתונים לייצוא');if(!window.XLSX)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.mini.min.js';s.onload=ok;s.onerror=()=>no(new Error('אין חיבור לאינטרנט. נסו שוב.'));document.head.append(s)});
 const wb=XLSX.utils.book_new(),used=new Set();wb.Workbook={Views:[{RTL:document.documentElement.dir==='rtl'}]};
 for(const [r,d,rows] of sheets){const T=totals(d,rows),ws=XLSX.utils.aoa_to_sheet([d.cols.map(c=>tr(title(c))),...rows.map(x=>x.map((v,i)=>plain(d.cols[i],v))),T.map((v,i)=>i?plain(d.cols[i],v):tr(v))]);
  d.cols.forEach((c,i)=>{if(mark(c)==='%')for(let y=1;y<=rows.length+1;y++){const x=ws[XLSX.utils.encode_cell({r:y,c:i})];if(x&&x.t==='n')x.z='0.0%'}});ws['!cols']=d.cols.map(()=>({wch:18}));
  const base=tr(r.n).replace(/[\[\]:*?/\\]/g,' ').slice(0,28);let n=base,i=2;while(used.has(n))n=base+' '+i++;used.add(n);XLSX.utils.book_append_sheet(wb,ws,n)}
 XLSX.writeFile(wb,'YmaReport-'+today()+'.xlsx')}

// ---- Pieces of a screen
const btn=(a,id,t,c='sec sm')=>`<button type="button" class="${c}" data-a="${a}" data-id="${esc(id)}"${a==='print'?' data-pdf':''}>${t}</button>`,out=()=>btn('xlsx','','ייצוא לאקסל','sm')+btn('print','','הדפסה');
const head=(t,s='',b='')=>`<div class="head"><div><h1>${t}</h1>${s?`<div class="mut">${s}</div>`:''}</div><div class="row noprint">${b}</div></div>`;
const name=r=>`<span${dir(r.n)}>${r.n}</span>`,inMix=id=>mix.includes(id),mixB=id=>`<button type="button" class="sec sm" data-a="mix" data-id="${id}" aria-pressed="${inMix(id)}">${inMix(id)?'נמצא בדוח המרוכז':'הוספה לדוח המרוכז'}</button>`;
const dates=L=>`${L.some(r=>r.month)?`<label>חודש<input type="month" data-p="m" value="${P.m}"></label>`:''}${L.some(r=>r.date)?`<label>מתאריך<input type="date" data-p="from" value="${P.from}"></label><label>עד תאריך<input type="date" data-p="to" value="${P.to}"></label>`:''}`;
const wait='<div class="empty">טוען…</div>',bad=e=>`<div class="empty">${esc(e.message)}</div>`;
const A={xlsx,print:()=>window.print(),
 mix:id=>{mix=inMix(id)?mix.filter(x=>x!==id):[...mix,id];keepMix();const b=$$(`[data-a=mix][data-id="${id}"]`);b.forEach(x=>{x.outerHTML=mixB(id)})},
 clear:()=>{rq='';[P.from,P.to]=ymaDate.month();route()},mixNone:()=>{mix=[];mixName='';keepMix();if(/^#mix\//.test(location.hash))location.hash='#mix';else route()},
 async save(){const n=$('#mixN').value.trim();if(!n)throw new Error('צריך לכתוב שם לדוח');if(!mix.length)throw new Error('צריך לסמן לפחות דוח אחד');const old=saved.find(x=>x.name===n),r=await run((old?db.from('yr_reports').update({def:{ids:mix}}).eq('id',old.id):db.from('yr_reports').insert({name:n,def:{ids:mix}})).select().single());
  mixName=n;await loadSaved();toast('הדוח נשמר');if(location.hash==='#mix/'+r.id)route();else location.hash='#mix/'+r.id},
 async del(id,b){if(!b.dataset.sure){const t=b.innerHTML;b.dataset.sure=1;b.textContent='למחוק? לחצו שוב';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.innerHTML=t}},5000);return}await run(db.from('yr_reports').delete().eq('id',id));await loadSaved();mixName='';toast('נמחק');location.hash='#mix'}};
document.addEventListener('click',e=>{const b=e.target.closest('main [data-a]');if(b)busy(b,()=>A[b.dataset.a](b.dataset.id,b))()});
async function loadSaved(){saved=await run(db.from('yr_reports').select('id,name,def').order('name'));$('#mine').innerHTML=saved.map(s=>`<a href="#mix/${s.id}">${K(s.name)}</a>`).join('');$('#mineG').hidden=!saved.length}

const V={};let CK=null;
// ---- What needs checking (ymareport-check.js)
V.check=my=>{sheets=[];return CK.show(my,main,head,x=>x===seq,APPS)};
// ---- Home
V.home=async my=>{const L=APPS().filter(a=>R.REPORTS.some(r=>r.app===a.key)),pr=rep('progress');sheets=[];
 if(!main.querySelector('[data-home]'))main.innerHTML=head('כל הדוחות במקום אחד')+`<div data-home class="stk">${pr?`<section class="card"><div class="sp hdr"><h2>התקדמות העבודות העונה</h2><a class="btn2" href="#r/progress">לדוח המלא</a></div><div id="pg">${wait}</div></section>`:''}<div class="yt">${L.map(a=>`<section class="yc" style="--c:${a.line};--b:${a.bg};--i:${a.ink}"><h2${dir(a.name)}>${a.name}</h2><div class="yf" data-f="${a.key}">${wait}</div><a class="btn2" href="#all/${a.key}"><span>לדוחות</span> (${R.REPORTS.filter(r=>r.app===a.key).length})</a></section>`).join('')}</div></div>`;
 const now={...P,m:today().slice(0,7)},C={0:'#b3261e',1:'#8a1f4d',2:'#8a4b14'};
 if(pr)R.make(pr,now).then(d=>{if(my!==seq)return;$('#pg').innerHTML=d.rows.map((r,i)=>`<div class="yb"><b>${r[0]}</b><i><s style="width:${r[5]}%;background:${C[i]}"></s></i><span><span>${r[3]} מתוך ${r[2]}</span> <bdi dir="ltr">(${nf(Math.round(r[5]*10)/10)}%)</bdi></span><span class="${r[4]?'r':'mut'}">${r[4]?`<span>באיחור:</span> ${r[4]}`:'אין איחורים'}</span></div>`).join('')}).catch(e=>{if(my===seq)$('#pg').innerHTML=bad(e)});
 for(const a of L)R.facts(a.key,now).then(f=>{if(my!==seq)return;$(`[data-f=${a.key}]`).innerHTML=(f||[]).map(([l,v])=>`<div class="sp"><span>${l}</span><b>${v&&v.m!=null?hm(v.m):nf(v)}</b></div>`).join('')}).catch(e=>{if(my===seq)$(`[data-f=${a.key}]`).innerHTML=bad(e)})};

// ---- The list of reports, of one app or of all
V.all=(my,k)=>{const a=k&&app(k);if(k&&!a){location.replace('#all');return}
 main.innerHTML=head(a?`<span>הדוחות של</span> <span${dir(a.name)}>${a.name}</span>`:'כל הדוחות','',`<label>חיפוש דוח<input type="search" id="q" value="${esc(q)}"></label>`)+'<div id="ls" class="stk"></div>';
 const draw=()=>{const t=q.trim().toLowerCase(),L=R.REPORTS.filter(r=>(!k||r.app===k)&&(!t||[r.n,r.w,tr(r.n),tr(r.w)].join(' ').toLowerCase().includes(t)));$('#ls').innerHTML=[ALL,...APPS()].map(g=>[g,L.filter(r=>r.app===g.key)]).filter(x=>x[1].length).map(([g,l])=>`<section class="card"><h2>${dot(g)}<span${dir(g.name)}>${g.name}</span></h2>${l.map(r=>`<div class="yr"><div><b>${name(r)}</b><div class="mut">${r.w}</div></div>${mixB(r.id)}<a class="btn" href="#r/${r.id}">הצגה</a></div>`).join('')}</section>`).join('')||'<div class="card empty">אין דוח שמתאים לחיפוש</div>'};
 draw();$('#q').oninput=e=>{q=e.target.value;draw()}};

// ---- One report
V.r=async(my,id)=>{const r=rep(id);if(!r){location.replace('#all');return}const a=app(r.app),first=main.dataset.r!==id;if(first)rq='';main.dataset.r=id;
 main.innerHTML=`<div class="noprint"><a class="btn2" href="#all${r.app==='all'?'':'/'+r.app}">→ חזרה לדוחות</a></div>`+head(name(r),`${dot(a)}<span${dir(a.name)}>${a.name}</span> · <span>נכון לתאריך</span> ${fmt(today())}<span id="wh"></span>`,out())
 +`<section class="card flt noprint">${dates([r])}<label>סינון בטבלה<input type="search" id="rq" value="${esc(rq)}"></label><div class="acts" data-nomenu>${btn('clear','','נקה סינון')}${mixB(id)}${HREF[id]?`<a class="btn2" href="${HREF[id]}">פתיחה ביישום</a>`:''}</div></section><section class="card" id="out">${wait}</section>`;
 const w=when(r);if(w)$('#wh').innerHTML=' · '+w;sheets=[];pick();
 try{const d=await R.make(r,P);if(my!==seq)return;const draw=()=>{const L=match(d,rq);sheets=L.length?[[r,d,L]]:[];$('#out').innerHTML=table(d,L)};draw();$('#rq').oninput=e=>{rq=e.target.value;draw()}}catch(e){if(my===seq)$('#out').innerHTML=bad(e)}};

// ---- The combined report: what is ticked is shown, printed and written to Excel together
V.mix=async(my,id)=>{const s=id&&saved.find(x=>x.id===id);if(id&&!s){location.replace('#mix');return}if(s&&main.dataset.mix!==id){mix=(s.def.ids||[]).filter(rep);mixName=s.name;keepMix()}main.dataset.mix=id||'';mix=mix.filter(rep);const L=mix.map(rep);
 main.innerHTML=`<div class="noprint">${head('דוח מרוכז','מסמנים דוחות מכל היישומים, והם יוצאים יחד בקובץ אחד.',out())}</div>
 <section class="card flt noprint"><label>שם הדוח<input id="mixN" maxlength="80" value="${esc(mixName)}"></label>${dates(L)}<div class="acts" data-nomenu>${btn('save','','שמירה בדוחות שלי','sm')}${btn('mixNone','','ניקוי הבחירה')}${s?btn('del',s.id,'מחיקת הדוח'):''}</div></section>
 <div class="ym"><section class="card noprint yp"><h2>מה נכנס לדוח</h2>${[ALL,...APPS()].map(g=>[g,R.REPORTS.filter(r=>r.app===g.key)]).filter(x=>x[1].length).map(([g,l])=>`<h3>${dot(g)}<span${dir(g.name)}>${g.name}</span></h3>${l.map(r=>`<label class="ck"><input type="checkbox" data-mx="${r.id}"${inMix(r.id)?' checked':''}>${name(r)}</label>`).join('')}`).join('')}</section>
 <section class="card yo"><div class="yh"><h2 id="mt"></h2><div class="mut"><span>נכון לתאריך</span> ${fmt(today())} · <span>דוחות:</span> ${L.length}</div></div>${L.length?L.map(r=>`<div class="ys"><h3>${dot(app(r.app))}${name(r)} <small class="mut"><span${dir(app(r.app).name)}>${app(r.app).name}</span>${when(r)?' · '+when(r):''}</small></h3><div data-o="${r.id}">${wait}</div></div>`).join(''):'<div class="empty">עוד לא סומנו דוחות</div>'}</section></div>`;
 const tt=()=>{$('#mt').innerHTML=mixName.trim()?K(mixName):'דוח מרוכז'};tt();$('#mixN').oninput=e=>{mixName=e.target.value;tt()};pick();
 $$('[data-mx]').forEach(e=>e.onchange=()=>{mix=e.checked?[...mix,e.dataset.mx]:mix.filter(x=>x!==e.dataset.mx);keepMix();const i=e.dataset.mx;again();$(`[data-mx=${i}]`)?.focus({preventScroll:true})});
 sheets=[];const got=new Map();await Promise.all(L.map(async r=>{let h;try{const d=await R.make(r,P);got.set(r.id,d);h=table(d)}catch(e){h=bad(e)}const o=my===seq&&$(`[data-o=${r.id}]`);if(o)o.innerHTML=h}));
 if(my===seq)sheets=L.filter(r=>got.get(r.id)?.rows.length).map(r=>[r,got.get(r.id),got.get(r.id).rows])};
function pick(){$$('[data-p]').forEach(e=>e.onchange=()=>{if(e.dataset.p==='m'&&!e.value)return;P[e.dataset.p]=e.value;again()})}

// ---- Addresses: #home, #check, #all, #all/<app>, #r/<report>, #mix, #mix/<saved report>
const again=()=>{const y=scrollY;route();scrollTo(0,y)};
function route(){const my=++seq,[v,a]=location.hash.slice(1).split('/'),k=V[v]?v:'home';if(k!=='r')delete main.dataset.r;if(k!=='mix')delete main.dataset.mix;const at=k==='r'&&rep(a)?'#all/'+rep(a).app:location.hash||'#home';
 $$('nav a').forEach(x=>{const h=x.getAttribute('href');h===at||k==='home'&&h==='#home'?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current')});
 if(!R.REPORTS.length){main.innerHTML='<div class="card empty">אין דוחות פתוחים עבורך ב-YmaReport. פנה למנהל.</div>';return}Promise.resolve(V[k](my,a)).catch(e=>toast(e.message,true))}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});
const getMe=id=>run(db.from('profiles').select('full_name,role,packing_only,perms').eq('id',id).maybeSingle());
// A change in any app reaches the open report without a reload
function live(id){const C=window.ymaCore,b=C.bell(db,id,$('#bell'));C.theme(db).catch(()=>{});
 C.sync(db,async t=>{if(t.has('notif'))b.load();if(t.has('design'))C.theme(db).catch(()=>{});
  if(t.has('perms')){const n=await getMe(id).catch(()=>null);if(n&&JSON.stringify(n)!==JSON.stringify(me))return location.reload()}
  if(R.old(t)|location.hash==='#check')C.whenIdle('screen',again)})}
(async()=>{const g=$('#gate');try{const {data:{session}}=await db.auth.getSession();if(!session){g.innerHTML='<h2>צריך להיכנס ל-YMARAZ</h2><p>הכניסה ל-YmaReport היא דרך המערכת הראשית.</p><a class="btn" href="/">לכניסה</a>';return}
 me=await getMe(session.user.id);if(!window.ymaPerms.visible(me,APP))throw new Error('YmaReport פתוח למנהלים בלבד.');
 R=window.yrData({db,run,can:(a,s)=>window.ymaPerms.visible(me,a)&&window.ymaPerms.can(me,a,s,'v'),num,sum,cmp,today,add});
 CK=window.yrCheck({$,$$,esc,db,run,can:(a,s)=>window.ymaPerms.visible(me,a)&&window.ymaPerms.can(me,a,s,'v'),see:a=>window.ymaPerms.visible(me,a),source:R.source,sorting:R.sorting,num,cmp,today,add,K,dlg,busy,toast,again,edit:()=>(me.role==='admin'||me.perms?.[APP]?.ro!==true)&&window.ymaPerms.visible(me,'ymawatermelon')&&window.ymaPerms.can(me,'ymawatermelon','fields','e')});Object.assign(A,CK.A);
 $('#apps').innerHTML=APPS().filter(a=>R.REPORTS.some(r=>r.app===a.key)).map(a=>`<a href="#all/${a.key}">${dot(a)}<span${dir(a.name)}>${a.name}</span><small>${R.REPORTS.filter(r=>r.app===a.key).length}</small></a>`).join('');
 await loadSaved();$('#who').textContent=me.full_name||'';live(session.user.id);g.hidden=true;$('#shell').hidden=false;route()}catch(e){g.innerHTML=`<h2>לא ניתן לפתוח את YmaReport</h2><p>${esc(e.message)}</p><a class="btn" href="/">חזרה ל-YMARAZ</a>`}})();
})();
