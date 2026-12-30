// YmaDate: irrigation, field data and settings.
window.ydPack=function(X){'use strict';
const {$,$$,esc,run,db,can,head,chip,toast,busy,form,main,route,season}=X;
const num=v=>Number(v)||0,nf=v=>num(v).toLocaleString('he-IL',{maximumFractionDigits:2}),sum=(a,f)=>a.reduce((n,x)=>n+num(f(x)),0);
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date()),fmt=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'';
const K=v=>`<bdi data-keep>${esc(v??'')}</bdi>`,uniq=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>x.localeCompare(y,'he',{numeric:true}));
const D={irr:[],plan:[]};
async function all(t,...order){const out=[];for(let i=0;;i+=1000){let q=db.from(t).select('*');for(const o of order)q=q.order(o.replace('-',''),{ascending:o[0]!=='-'});const r=await run(q.order('id').range(i,i+999));out.push(...r);if(r.length<1000)return out}}
async function load(){[D.irr,D.plan]=await Promise.all([all('yd_irrigations','-created_at'),all('yd_irr_plan','sort')]);D.irr=D.irr.filter(x=>x.season===season());D.plan=D.plan.filter(x=>x.season===season())}
const plot=id=>X.plots().find(p=>p.id===id)?.name||'';
// ---- Pieces of a screen
const PDF={print:''},btn=(a,id,t,c='sec sm')=>`<button type="button" class="${c}" data-a="${a}" data-id="${esc(id)}"${a in PDF?` data-pdf="${PDF[a]}"`:''}>${t}</button>`;
const act=(...b)=>`<div class="acts">${b.filter(Boolean).join('')}</div>`;
const table=(cols,rows,foot)=>`<div class="scroll"><table class="gt"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c??''}</td>`).join('')}</tr>`).join('')}</tbody>${foot?`<tfoot><tr>${foot.map(c=>`<td>${c??''}</td>`).join('')}</tr></tfoot>`:''}</table></div>`;
const none=t=>`<div class="empty">${t}</div>`,hint=t=>`<p class="mut ht">${t}</p>`;
const out=()=>`${btn('xlsx','','ייצוא לאקסל')}${btn('print','','הדפסה')}`;
let F={},key='',sheet=null; // filters of the open screen, and what the Excel button writes
const flt=(n,l,type,o)=>`<label>${l}${type==='select'?`<select data-f="${n}">${o.map(([k,t])=>`<option value="${esc(k)}"${k===(F[n]||'')?' selected':''}>${esc(t)}</option>`).join('')}</select>`:`<input data-f="${n}" type="${type}" value="${esc(F[n]||'')}">`}</label>`;
const range=()=>{if(F.from==null&&F.to==null)[F.from,F.to]=ymaDate.month();return flt('from','מתאריך','date')+flt('to','עד תאריך','date')},inR=d=>(!F.from||(d||'')>=F.from)&&(!F.to||(d||'')<=F.to);
const bar=h=>`<section class="card flt noprint">${h}<div class="acts">${btn('clear','','נקה סינון')}${out()}</div></section>`;
function screen(k,html,after){if(key!==k){key=k;F={}}main.innerHTML=typeof html==='function'?html():html;const o=$('#out');const up=()=>{const o=$('#out');o.innerHTML=after();ymaDate.hint(o,F)};if(o)up();
 $$('[data-f]').forEach(e=>e.oninput=()=>{F[e.dataset.f]=e.value;up()});}
const A={}; // actions of buttons, by data-a
document.addEventListener('click',async e=>{const b=e.target.closest('main [data-a]');if(!b||b.disabled)return;await busy(b,()=>A[b.dataset.a](b.dataset.id,b))()});
const sure=b=>{if(b.dataset.sure)return true;const t=b.innerHTML;b.dataset.sure=1;b.textContent='למחוק? לחצו שוב';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.innerHTML=t}},5000);return false};
A.clear=()=>{F={};route()};
A.print=()=>window.print();
const lib=(src,test,w=window)=>test()?Promise.resolve():new Promise((ok,no)=>{const s=w.document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/'+src;s.onload=ok;s.onerror=()=>no(new Error('אין חיבור לאינטרנט. נסו שוב.'));w.document.head.append(s)});
A.xlsx=async()=>{await lib('xlsx@0.18.5/dist/xlsx.mini.min.js',()=>window.XLSX);const tr=window.ymaTr||(s=>s),[name,cols,rows]=sheet,ws=XLSX.utils.aoa_to_sheet([cols.map(tr),...rows.map(r=>r.map(c=>typeof c==='string'?tr(c):c))]),wb=XLSX.utils.book_new();ws['!cols']=cols.map(()=>({wch:16}));wb.Workbook={Views:[{RTL:document.documentElement.dir==='rtl'}]};XLSX.utils.book_append_sheet(wb,ws,'YmaDate');XLSX.writeFile(wb,'YmaDate-'+name+'.xlsx')};
// One way to add, change and delete a row
async function put(t,id,o,arr){const r=await run((id?db.from(t).update(o).eq('id',id):db.from(t).insert(o)).select());if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת');await load()}
async function del(t,id,b){if(!sure(b))return;const r=await run(db.from(t).delete().eq('id',id).select('id'));if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת');await load();toast('נמחק');route()}
const V={};

// ---- Irrigation
V.irr=sub=>{const plan=sub==='plan',tabs=`<div class="row tabs noprint"><a class="tb" href="#irr" aria-pressed="${!plan}">דיווח השקיות</a><a class="tb" href="#irr/plan" aria-pressed="${plan}">תוכנית השקיה</a></div>`,E=can('yd_irr','e'),X_=can('yd_irr','d');
 if(plan)return screen('plan',head('השקיות','כמות לכל שלב בעונה',can('yd_irr','a')?btn('stage','','+ שלב חדש',''):'')+tabs+`<section class="card">${D.plan.length?table(['שלב','תדירות','כמות לדונם','דשן',''],D.plan.map(x=>[esc(x.stage),K(x.freq),K(x.amount),K(x.fert),act(E&&btn('stage',x.id,'עריכה'),X_&&btn('stageDel',x.id,'מחיקה'))])):none('אין עדיין רשומות')}</section>`);
 screen('irr',()=>head('השקיות','',can('yd_irr','a')?btn('irr','','+ דיווח השקיה',''):'')+tabs+bar(range()+flt('p','חלקה','select',[['','הכל'],...X.plots().map(p=>[p.id,p.name])]))+'<section class="card" id="out"></section>',()=>{const L=D.irr.filter(r=>inR(r.irr_date)&&(!F.p||r.plot_id===F.p));sheet=['irrigation',['חלקה','תאריך','כמות מים (מ״ק)','הערה'],L.map(r=>[plot(r.plot_id),fmt(r.irr_date),num(r.water_m3),r.note||''])];
  return L.length?table(['חלקה','תאריך','כמות מים (מ״ק)','הערה',''],L.map(r=>[esc(plot(r.plot_id)),fmt(r.irr_date),nf(r.water_m3),K(r.note),act(E&&btn('irr',r.id,'עריכה'),X_&&btn('irrDel',r.id,'מחיקה'))]),['סה״כ','',nf(sum(L,r=>r.water_m3)),'','']):none('אין עדיין דיווחי השקיה')})};
A.irr=id=>{const v=D.irr.find(x=>x.id===id)||{};form('דיווח השקיה',[['plot_id','חלקה','select',1,X.plots().map(p=>[p.id,p.name])],['irr_date','תאריך (לא חובה)','date'],['water_m3','כמות מים (מ״ק)','dec',1],['note','הערה','text']],v,o=>put('yd_irrigations',id,id?o:{...o,season:season()}))};
A.irrDel=(id,b)=>del('yd_irrigations',id,b);
A.stage=id=>form('שלב בתוכנית ההשקיה',[['stage','שלב','text',1],['freq','תדירות','text'],['amount','כמות לדונם','text'],['fert','דשן','text']],D.plan.find(x=>x.id===id)||{},o=>put('yd_irr_plan',id,id?o:{...o,season:season(),sort:Math.max(0,...D.plan.map(x=>x.sort))+1}));
A.stageDel=(id,b)=>del('yd_irr_plan',id,b);

// ---- Data: the same look as in YmaWatermelon (yma-data.css)
const cards=a=>`<div class="rv-cards">${a.map(([l,v])=>`<div class="rv-card"><span class="muted">${l}</span><b>${v}</b></div>`).join('')}</div>`;
A.reload=async()=>{await load();route()};
V.data=()=>screen('data',()=>`<section class="card rv"><h1>נתוני שדה</h1><div class="rv-flt noprint">${range()+flt('p','חלקה','select',[['','הכל'],...X.plots().map(p=>[p.id,p.name])])}</div><div class="rv-actions noprint">${btn('clear','','נקה סינון','sec')}${btn('reload','','רענן נתונים','')}${btn('xlsx','','ייצוא לאקסל','')}${btn('print','','הדפסה','')}</div><div id="out"></div></section>`,()=>FIELD());
function FIELD(){const L=X.plots().filter(p=>!F.p||p.id===F.p).map(p=>{const t=X.tasks().filter(x=>x.plot_id===p.id),i=D.irr.filter(x=>x.plot_id===p.id&&inR(x.irr_date)),g=t.filter(x=>x.done&&x.grams!=null&&(!F.from&&!F.to||inR(x.done_on)));return {f:X.farm(p).name,n:p.name,a:num(p.dunam),d:t.filter(x=>x.done).length,t:t.length,h:g.length,g:sum(g,x=>x.grams),i:i.length,w:sum(i,x=>x.water_m3)}}),
  C=['מטע','חלקה','דונם','עבודות שבוצעו','סך הכול עבודות','הפריות','גרם לעץ','דיווחי השקיה','מים (מ״ק)'];sheet=['field',C,L.map(x=>[x.f,x.n,x.a,x.d,x.t,x.h,Math.round(x.g*100)/100,x.i,x.w])];
  return cards([['חלקות',L.length],['דונם',nf(sum(L,x=>x.a))],['עבודות שבוצעו',sum(L,x=>x.d)+'/'+sum(L,x=>x.t)],['הפריות',sum(L,x=>x.h)],['מים (מ״ק)',nf(sum(L,x=>x.w))]])+table(C,L.map(x=>[K(x.f),esc(x.n),nf(x.a),x.d,x.t,x.h,nf(x.g),x.i,nf(x.w)]),['סה״כ','',nf(sum(L,x=>x.a)),sum(L,x=>x.d),sum(L,x=>x.t),sum(L,x=>x.h),'',sum(L,x=>x.i),nf(sum(L,x=>x.w))])}

// ---- Season change, archive and recycle bin (yma-season.js)
const crewT=d=>'צוות של '+(d.workers||0)+' עובדים'+(d.crew?', '+K(d.crew):''),past=(t,s,...o)=>{let q=db.from(t).select('*').eq('season',s);for(const c of o)q=q.order(c);return run(q.limit(5000))};
const each=(P,j,t)=>P.flatMap(p=>j.map(o=>[p,o,t.find(x=>x.plot_id===p.id&&x.job_id===o.id)]).filter(x=>x[2]));
const S=window.ymaSeason({app:'ymadate',name:'YmaDate',file:'YmaDate',ink:'var(--blue)',db,run,toast,back:'#set',el:()=>main,on:s=>location.hash==='#set/'+s,admin:()=>X.me().role==='admin',can:(s,a)=>can('yd_'+s,a),reload:load,after:async()=>location.reload(),
 plan(){const t=X.tasks(),done=t.filter(x=>x.done).length,later=t.filter(x=>x.later).length,open=t.length-done-later;return {counts:[[X.plots().length,'חלקות'],[done,'עבודות שבוצעו'],[open,'עבודות פתוחות'],[D.irr.length,'דיווחי השקיה']],out:['כל העבודות והתאריכים','ההפריות והגרם לעץ','דיווחי ההשקיה, תוכנית ההשקיה והצוותים'],stay:['המטעים, החלקות והדונמים','רשימת העבודות, ריקה ומוכנה לסימון',...(later?[later+' עבודות שסומנו "שנה הבאה", כעבודות פתוחות']:[])],warn:open?'יש '+open+' עבודות שלא סומנו כבוצעו. הן יעברו לארכיון כפתוחות.':''}},
 async archive(s){const [P,j,t,i,g,w,fa]=await Promise.all([run(db.from('yd_plots').select('*').order('sort')),run(db.from('yd_jobs').select('*').order('sort')),past('yd_tasks',s),past('yd_irrigations',s,'irr_date'),past('yd_irr_plan',s,'sort'),past('yd_works',s,'created_at'),run(db.from('yd_farms').select('*').order('sort'))]),farm=p=>fa.find(x=>x.id===p.farm_id)?.name||'',pol=x=>!!j.find(o=>o.id===x.job_id)?.pollen;
  return {group:'מטע',views:[{k:'sum',n:'סיכום',g:1,cols:['חלקה','מטע','דונם','בוצעו','הפריות','גרם לעץ'],rows:P.map(p=>{const l=t.filter(x=>x.plot_id===p.id),h=l.filter(x=>pol(x)&&x.done);return [{k:p.name},{k:farm(p)},num(p.dunam),l.filter(x=>x.done).length+' מתוך '+l.length,h.length,sum(l.filter(pol),x=>x.grams)]})},
  {k:'jobs',n:'עבודות',g:1,cols:['חלקה','מטע','עבודה','מצב','תאריך','גרם לעץ','מינון','עובדים','הערה'],rows:each(P,j,t).map(([p,o,x])=>[{k:p.name},{k:farm(p)},o.name,x.done?'בוצע':x.later?'שנה הבאה':'ממתין',fmt(x.done?x.done_on||x.due_on:x.due_on),x.grams==null?'':num(x.grams),{k:x.dose},x.workers??'',{k:x.note}])},
  {k:'irr',n:'דיווחי השקיה',g:0,cols:['חלקה','תאריך','כמות מים (מ״ק)','הערה'],rows:i.map(r=>{const p=P.find(x=>x.id===r.plot_id)||{};return [{k:p.name},fmt(r.irr_date),num(r.water_m3),{k:r.note}]})},
  {k:'plan',n:'תוכנית השקיה',cols:['שלב','תדירות','כמות לדונם','דשן'],rows:g.map(r=>[{k:r.stage},{k:r.freq},{k:r.amount},{k:r.fert}])},
  {k:'crews',n:'צוותים',cols:['ראש צוות','עובדים בצוות'],rows:w.map(r=>[{k:r.crew},r.workers||0])}]}},
 item:(t,d)=>/works$/.test(t)?{kind:'צוות',text:crewT(d)}:/plan$/.test(t)?{kind:'שלב בתוכנית השקיה',text:K(d.stage)}:{kind:'דיווח השקיה',text:K(plot(d.plot_id))+', '+nf(d.water_m3)+' מ״ק'+(d.irr_date?', '+fmt(d.irr_date):'')}});

// ---- Settings
V.set=sub=>{if(S.sub(sub)&&S.can(sub))return S.open(sub);const adm=X.me().role==='admin',tile=(a,t,s,id='')=>`<button type="button" class="tile" data-a="${a}" data-id="${id}"><b>${t}</b><span>${s}</span></button>`;
 screen('set',head('הגדרות','רק ההגדרות של YmaDate')+`<div class="tiles">${S.tiles(season()).map(([k,t,x])=>tile('go',t,x,k)).join('')}${adm?tile('perms','ניהול הרשאות','מה כל עובד רואה ועורך'):''}${window.ymaWords?.tile()||''}${tile('allset','מעבר לכל ההגדרות','ההגדרות של כל היישומים')}</div>`)};
A.go=id=>{location.hash='#set/'+id};A.perms=()=>window.ymaPerms.open(db);A.allset=()=>{try{sessionStorage.setItem('ymaOpen','all')}catch{}location.href='/'};
return {V,load,NEED:{irr:['yd_irr','v'],data:['yd_data','v'],set:['yd_home','v']},D}};
