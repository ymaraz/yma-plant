// YmaVehicles: the working vehicles, their tests and services, and their filters. Tables: yv_vehicles, yv_events (every test and service stays as history), yv_filters.
// Open to main admins and farm managers only, in the database too (yv_ok). Nothing is erased: a delete marks deleted_at, and the recycle bin takes it back.
(function(){'use strict';
const URL_='https://gpwrehoxxpachupxjlba.supabase.co',KEY='sb_publishable_iqwwoVIyRKXMpodxjN01ng_-eAJ4I86',APP='ymavehicles';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Same session storage rule as the main app, so one sign-in serves all apps
const remember=()=>{try{return localStorage.getItem('ymaplan_remember')!=='0'}catch{return true}};
const storage={getItem(k){try{return localStorage.getItem(k)??sessionStorage.getItem(k)}catch{return null}},setItem(k,v){try{(remember()?localStorage:sessionStorage).setItem(k,v);(remember()?sessionStorage:localStorage).removeItem(k)}catch{}},removeItem(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}};
const db=window.supabase.createClient(URL_,KEY,{auth:{storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const main=$('#main'),dlg=$('#dlg');let me=null;
const E=()=>me.role==='admin'||me.perms?.[APP]?.ro!==true;
let toastT;const TO=$('#toast'); // shown inside the open window, or it would be hidden behind it
function toast(m,err){const t=TO;(dlg.open?dlg:document.body).append(t);t.textContent=m;t.className='on'+(err?' err':'');clearTimeout(toastT);toastT=setTimeout(()=>t.className='',err?7000:2500)}
async function run(q){const {data,error}=await q;if(error)throw new Error(/Failed to fetch/.test(error.message)?'אין חיבור לאינטרנט. נסו שוב.':/permission denied|row-level security/.test(error.message)?'אין לך הרשאה לפעולה הזאת':error.code==='23505'?'כבר יש כלי עם מספר הרישוי הזה':error.code==='23514'?'אחד הערכים לא תקין':error.message);return data}
// An update that reached no row is a failure, not a success
async function put(t,id,v){const r=await run(db.from(t).update(v).eq('id',id).select('id'));if(!r.length)throw new Error('השמירה נכשלה. רעננו את המסך')}
function busy(b,fn){return async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(x){toast(x.message,true)}finally{b.disabled=false}}}
const cmp=(a,b)=>String(a).localeCompare(String(b),'he',{numeric:true}),K=v=>`<bdi data-keep>${esc(v)}</bdi>`,tr=s=>window.ymaTr?window.ymaTr(s):s;
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date()),fmt=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'',gap=d=>Math.round((Date.parse(d)-Date.parse(today()))/864e5);
const year=(s,n=1)=>{const [y,m,d]=s.split('-');return (+y+n)+'-'+m+'-'+(m==='02'&&d==='29'&&n%4?'28':d)};

const CAT={loader:'יעה',tractor:'טרקטורים',forklift:'מלגזות',lift:'כלי גובה',trailer:'נגררים',car:'רכבים'},KIND={test:'טסט',service:'טיפול'},KINDS=['test','service'];
const FT=['שמן מנוע','אוויר חיצוני','אוויר פנימי','הידראולי החזרה','הידראולי לחץ','דלק','דלק מקדים'];
const COL=[['name','שם'],['license',"מס' רישוי"],['tool_no',"מס' כלי"],['owner','אחראי'],['company','חברה'],['model','דגם'],['chassis',"מס' שילדה"],['engine',"מס' מנוע"],['engine_model','דגם מנוע'],['vehicle_no',"מס' רכב"]],TXT=['name','owner'];
const show=(k,v)=>!v?'-':TXT.includes(k)?esc(v):K(v);

// ---- Reading
let R={v:[],e:[],f:[]},V=[];
const all=async t=>{const out=[];for(let i=0;;i+=1000){const r=await run(db.from(t).select('*').order('id').range(i,i+999));out.push(...r);if(r.length<1000)return out}};
async function load(){const [v,e,f]=await Promise.all(['yv_vehicles','yv_events','yv_filters'].map(all));R={v,e,f};
 V=v.filter(x=>!x.deleted_at).sort((a,b)=>a.sort-b.sort||cmp(a.name,b.name)).map(x=>({...x,
  ev:e.filter(y=>y.vehicle_id===x.id&&!y.deleted_at).sort((a,b)=>cmp(b.done_on||'',a.done_on||'')||cmp(b.created_at,a.created_at)),
  fil:f.filter(y=>y.vehicle_id===x.id&&!y.deleted_at).sort((a,b)=>a.sort-b.sort||cmp(a.created_at,b.created_at))}))}
// The day to act on: a date written ahead that was not done yet, or else the next date
const due=r=>r&&(!r.done&&r.done_on>today()?r.done_on:r.next_on);
const last=(v,k)=>v.ev.find(x=>x.kind===k),get=id=>V.find(v=>v.id===id);
// Two vehicles of the same name are told apart by the license number
const full=v=>esc(v.name)+(V.some(x=>x!==v&&x.name===v.name)?' '+K(v.license):'');
const state=d=>!d?'none':gap(d)<0?'late':gap(d)<=30?'near':'ok';
const dist=d=>{const n=gap(d);return n<0?n===-1?'באיחור יום':`באיחור ${-n} ימים`:n===0?'היום':n===1?'מחר':`בעוד ${n} ימים`};
const pill=d=>{const s=state(d);return s==='none'?'<span class="vp">לא נקבע</span>':`<span class="vp ${s}">${fmt(d)}</span>${s==='ok'?'':`<small class="vd">${dist(d)}</small>`}`};

// ---- Pieces of a screen
let cat='',q='';try{cat=sessionStorage.getItem('yvCat')||''}catch{}
const list=()=>V.filter(v=>!cat||v.cat===cat);
const hit=v=>{const s=q.trim().toLowerCase();return !s||[...COL.map(c=>v[c[0]]),tr(v.name),...v.fil.map(f=>f.part_no)].join(' ').toLowerCase().includes(s)};
const btn=(a,id,t,c='sec',x='')=>`<button type="button" class="${c}" data-a="${a}" data-id="${esc(id)}"${x}>${t}</button>`;
const out=btn('xlsx','','ייצוא לאקסל')+btn('print','','הדפסה','sec',' data-pdf');
const head=(t,s,b='')=>`<div class="head"><div><h1>${t}${cat?` · <span>${CAT[cat]}</span>`:''}</h1><div class="mut">${s}</div></div><div class="row noprint">${b}${E()?btn('new','','כלי חדש',''):''}</div></div>`;
const table=(cols,rows,c='')=>`<div class="scroll"><table class="gt big ${c}"><thead><tr>${cols.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const none=t=>`<div class="empty">${t}</div>`,find='<section class="card noprint"><label>חיפוש<input type="search" id="q"></label></section><section class="card" id="ls"></section>';
function search(draw){const i=$('#q');i.value=q;i.oninput=()=>{q=i.value;draw()};draw()}

const VIEW={
home(){const L=list(),ev=L.flatMap(v=>KINDS.map(k=>({v,k,r:last(v,k)}))),by=s=>ev.filter(x=>state(due(x.r))===s).sort((a,b)=>cmp(due(a.r),due(b.r)));
 const late=by('late'),near=by('near'),open=ev.filter(x=>x.r&&!x.r.done&&x.r.done_on&&x.r.done_on<=today()),bare=L.filter(v=>!v.ev.length),miss=L.reduce((n,v)=>n+v.fil.filter(f=>!f.part_no).length,0);
 const row=(v,what,b)=>`<div class="vr"><div><b>${esc(v.name)}</b><div class="mut">${CAT[v.cat]} · ${K(v.license)}${v.owner?` · <span>אחראי</span> ${esc(v.owner)}`:''}</div></div><div>${what}</div><div class="row noprint">${btn('card',v.id,'כרטיס כלי')}${E()?b:''}</div></div>`;
 const sect=(t,l,red)=>l.length?`<section class="card vs"><h2${red?' class="r"':''}>${t}</h2> <span class="mut">${l.length}</span>${l.join('')}</section>`:'';
 const day=new Date(today()+'T12:00:00Z').toLocaleDateString('he-IL',{weekday:'long',timeZone:'UTC'});
 main.innerHTML=head('כלי רכב תפעוליים',`${K(day)}, ${fmt(today())}`,btn('print','','הדפסה','sec',' data-pdf'))
 +`<div class="vt"><div><b>${L.length}</b><b>כלים</b><span>${cat?CAT[cat]:'בכל הסוגים'}</span></div><div class="l"><b>${late.length}</b><b>באיחור</b><span>טסט או טיפול</span></div><div class="n"><b>${near.length}</b><b>30 הימים הקרובים</b><span>טסט או טיפול</span></div><div class="w"><b>${miss}</b><b>פילטרים בלי מק״ט</b><span>להשלמה בכרטיסי הכלים</span></div></div>`
 +sect('באיחור',late.map(x=>row(x.v,`<b>${KIND[x.k]}</b> ${pill(due(x.r))}`,btn('up',x.v.id+'|'+x.k,'עדכון '+KIND[x.k]))),true)
 +sect('30 הימים הקרובים',near.map(x=>row(x.v,`<b>${KIND[x.k]}</b> ${pill(due(x.r))}`,btn('up',x.v.id+'|'+x.k,'עדכון '+KIND[x.k]))))
 +sect('התאריך עבר ולא סומן בוצע',open.map(x=>row(x.v,`<b>${KIND[x.k]}</b> ${fmt(x.r.done_on)}`,btn('done',x.r.id,'סימון בוצע'))))
 +sect('בלי תאריך טסט או טיפול',bare.map(v=>row(v,'<span class="mut">אין עדיין תאריכים</span>',btn('up',v.id+'|test','עדכון טסט')+btn('up',v.id+'|service','עדכון טיפול'))))},
cars(){main.innerHTML=head('כל הכלים','לחיצה על שורה פותחת את כרטיס הכלי',out)+find;
 search(()=>{const L=list().filter(hit);$('#ls').innerHTML=L.length?table(['שם','סוג',"מס' רישוי","מס' כלי",'חברה','דגם','אחראי','פעולות'],L.map(v=>[`<b>${esc(v.name)}</b>`,CAT[v.cat],K(v.license),show('tool_no',v.tool_no),show('company',v.company),show('model',v.model),show('owner',v.owner),`<div class="acts">${btn('card',v.id,'הצגה','sec sm')}${E()?btn('edit',v.id,'עריכה','sec sm')+btn('del',v.id,'מחיקה','sec sm'):''}</div>`])):none('לא נמצאו כלים')})},
svc(){main.innerHTML=head('טסטים וטיפולים','המועד האחרון והבא של כל כלי',out)+find;
 search(()=>{const L=list().filter(hit);$('#ls').innerHTML=L.length?table(['כלי',"מס' רישוי",'טסט אחרון','טסט הבא','טיפול אחרון','טיפול הבא',...(E()?['עדכון']:[])],L.map(v=>{const [t,s]=KINDS.map(k=>last(v,k));return [`<b>${esc(v.name)}</b>`,K(v.license),fmt(t?.done_on)||'-',pill(due(t)),fmt(s?.done_on)||'-',pill(due(s)),...(E()?[`<div class="vb" data-nomenu>${btn('up',v.id+'|test','טסט','sec sm')}${btn('up',v.id+'|service','טיפול','sec sm')}</div>`]:[])]})):none('לא נמצאו כלים')})},
fil(){main.innerHTML=head('פילטרים','מק״טים, ולאילו כלים כל אחד מתאים',out)+find+'<div id="ms"></div>';
 search(()=>{const m=new Map();for(const v of list())for(const f of v.fil)if(f.part_no){const k=f.part_no+'|'+f.kind;m.has(k)?m.get(k).v.push(v):m.set(k,{f,v:[v]})}
  const s=q.trim().toLowerCase(),at=k=>{const i=FT.indexOf(k);return i<0?99:i},L=[...m.values()].filter(x=>!s||[x.f.part_no,x.f.kind,tr(x.f.kind),...x.v.flatMap(v=>[v.name,tr(v.name),v.license])].join(' ').toLowerCase().includes(s)).sort((a,b)=>at(a.f.kind)-at(b.f.kind)||cmp(a.f.part_no,b.f.part_no));
  $('#ls').innerHTML=L.length?table(['מק״ט','סוג פילטר','מתאים לכלים'],L.map(x=>[`<b>${K(x.f.part_no)}</b>`,esc(x.f.kind),x.v.map(v=>`<span>${full(v)}</span>`).join(', ')])):none('לא נמצאו פילטרים');
  const M=list().filter(v=>hit(v)&&v.fil.some(f=>!f.part_no));$('#ms').innerHTML=M.length?`<section class="card vs"><h2>חסר מק״ט</h2>${M.map(v=>`<div class="vr"><b>${full(v)}</b><div>${v.fil.filter(f=>!f.part_no).map(f=>`<span>${esc(f.kind)}</span>`).join(', ')}</div><div class="row noprint">${btn('card',v.id,E()?'השלמה בכרטיס':'כרטיס כלי')}</div></div>`).join('')}</section>`:''})},
trash(){const name=i=>{const v=R.v.find(x=>x.id===i);return v?`<b>${esc(v.name)}</b> ${K(v.license)}`:''},gone=i=>R.v.find(x=>x.id===i)?.deleted_at;
 const L=[...R.v.filter(x=>x.deleted_at).map(x=>['yv_vehicles',x,'כלי',name(x.id)]),...R.e.filter(x=>x.deleted_at&&!gone(x.vehicle_id)).map(x=>['yv_events',x,KIND[x.kind],`${name(x.vehicle_id)} · ${fmt(x.done_on||x.next_on)}`]),...R.f.filter(x=>x.deleted_at&&!gone(x.vehicle_id)).map(x=>['yv_filters',x,'פילטר',`${name(x.vehicle_id)} · <span>${esc(x.kind)}</span> ${K(x.part_no)}`])].sort((a,b)=>cmp(b[1].deleted_at,a[1].deleted_at));
 main.innerHTML=`<div class="head"><div><h1>סל מחזור</h1><div class="mut">מה שנמחק נשמר כאן ואפשר לשחזר אותו</div></div></div><section class="card">${L.length?table(['סוג','פרטים','נמחק',...(E()?['שחזור']:[])],L.map(([t,x,k,h])=>[k,h,fmt(x.deleted_at),...(E()?[`<div data-nomenu>${btn('back',t+'|'+x.id,'שחזור','sec sm')}</div>`]:[])])):none('סל המחזור ריק')}</section>`}};

// ---- The windows
let at=null; // the vehicle whose card is open
const win=(t,sub,h,big)=>{document.body.append(TO);dlg.className=big?'big':'';dlg.innerHTML=`<div class="sp"><div><h2>${t}</h2><div class="mut">${sub}</div></div><button type="button" class="sec" data-a="close">סגירה</button></div><div class="bd">${h}</div>`;if(!dlg.open)dlg.showModal()};
dlg.addEventListener('close',()=>{at=null;document.body.append(TO)});
function card(id){const v=get(id);if(!v)return dlg.close();const y=at===id?dlg.scrollTop:0;at=id;
 const rec=k=>{const L=v.ev.filter(x=>x.kind===k),r=L[0];return `<section><h3>${KIND[k]}</h3><div><span>אחרון</span>: <b>${fmt(r?.done_on)||'אין תאריך'}</b>${r&&!r.done&&r.done_on?' <span class="vp near">לא סומן בוצע</span>':''}</div><div><span>הבא</span>: ${pill(due(r))}</div><div class="row">${E()?btn('up',v.id+'|'+k,'עדכון '+KIND[k],''):''}${E()&&r&&!r.done&&r.done_on&&r.done_on<=today()?btn('done',r.id,'סימון בוצע'):''}</div>${L.length?`<ul>${L.map(x=>`<li><div><b>${fmt(x.done_on)||'<span>בלי תאריך ביצוע</span>'}</b>${x.next_on?` · <span>הבא</span> ${fmt(x.next_on)}`:''}${x.note?`<p>${esc(x.note)}</p>`:''}</div>${E()?btn('delE',x.id,'מחיקה','sec sm'):''}</li>`).join('')}</ul>`:''}</section>`};
 win(esc(v.name),`${CAT[v.cat]} · ${K(v.license)}`,`<div class="vi">${COL.slice(1).map(([k,l])=>`<div><span>${l}</span><b>${show(k,v[k])}</b></div>`).join('')}</div>${E()?`<div class="row">${btn('edit',v.id,'עריכת פרטים')}</div>`:''}<div class="ve">${KINDS.map(rec).join('')}</div>
 <div><h3>פילטרים</h3>${v.fil.length?`<div class="fl" data-nosort>${table(['סוג','מק״ט','הוחלף',...(E()?['עדכון']:[])],v.fil.map(f=>[esc(f.kind),E()?`<input dir="ltr" data-part="${f.id}" maxlength="60" value="${esc(f.part_no)}" placeholder="חסר" aria-label="מק״ט ${esc(f.kind)}">`:show('part',f.part_no),E()?`<input type="date" data-date data-rep="${f.id}" value="${f.replaced_on||''}" min="2000-01-01" max="2099-12-31" aria-label="הוחלף ${esc(f.kind)}">`:fmt(f.replaced_on)||'-',...(E()?[`<div class="vb" data-nomenu>${btn('now',f.id,'הוחלף היום','sec sm')}${btn('delF',f.id,'מחיקה','sec sm')}</div>`]:[])]))}</div>`:'<p class="mut" style="margin:0 0 8px">לא רשומים פילטרים</p>'}${E()?`<div class="row">${btn('addF',v.id,'הוספת פילטר')}</div>`:''}</div>`,true);
 dlg.scrollTop=y}
const foot='<div class="row"><button>שמירה</button><button type="button" class="sec" data-a="cancel">ביטול</button></div>';
function form(save){const F=$('form',dlg),b=$('.row button',F);F.onsubmit=e=>{e.preventDefault();busy(b,()=>save(F.elements))()};return F}
const bad=i=>i.validity.badInput;
// The next date is a year after the done date by itself, until it is changed by hand. Any day may be chosen. Without a done date only the next one is written
function update(id,k){const v=get(id),r=last(v,k),from=at;win(`<span>עדכון ${KIND[k]}</span> · <span>${esc(v.name)}</span>`,`${CAT[v.cat]} · ${K(v.license)}`,`<form><div class="fg2"><label>תאריך ביצוע<input type="date" name="d" min="2000-01-01" max="2099-12-31" value="${today()}"></label><label data-n hidden>המועד הבא<input type="date" name="n" min="2000-01-01" max="2099-12-31" value="${year(today())}"></label></div><div class="vy"><span data-auto><span>המועד הבא, שנה מראש</span>: <b></b></span><button type="button" class="sec sm" data-hand></button></div><label>הערה<input name="note" maxlength="500" autocomplete="off"></label>${foot}</form>`);
 dlg.dataset.back=from||'';const F=form(async f=>{const d=f.d.value||null,n=f.n.value||null,note=f.note.value.trim();if(bad(f.d)||bad(f.n))throw new Error('התאריך לא תקין');if(!d&&!n)throw new Error('צריך למלא לפחות תאריך אחד');if(d&&n&&n<=d)throw new Error('המועד הבא צריך להיות אחרי תאריך הביצוע');
  const what={sub:v.license,name:v.name+' · '+KIND[k]};if(!await window.ymaDate.ask(d?{...what,from:r?.done_on||null,to:d,moves:[['המועד הבא',r?.next_on,n]]}:{...what,name:what.name+' · המועד הבא',from:r?.next_on||null,to:n}))return window.ymaDate.say();
  if(!d&&r){if(r.done_on&&n<=r.done_on)throw new Error('המועד הבא צריך להיות אחרי תאריך הביצוע');await put('yv_events',r.id,{next_on:n,...(note?{note}:{})})}
  else await run(db.from('yv_events').insert({vehicle_id:id,kind:k,done_on:d,next_on:n,done:!!d&&d<=today(),note}));await fresh();card(id);toast('נשמר')});
 const f=F.elements,N=$('[data-n]',F),H=$('[data-hand]',F);let hand=false;
 const draw=()=>{if(!hand&&f.d.value)f.n.value=year(f.d.value);N.hidden=!hand;$('[data-auto]',F).hidden=hand;$('[data-auto] b',F).textContent=fmt(f.n.value);H.textContent=hand?'חזרה לשנה מראש':'שינוי ידני';H.hidden=hand&&!f.d.value};
 H.onclick=()=>{hand=!hand;draw();if(hand)f.n.focus()};f.d.onchange=()=>{if(!f.d.value)hand=true;draw()};draw()}
function edit(id){const v=id?get(id):{cat:cat||'tractor'},from=at;win(id?'עריכת פרטים':'כלי חדש',id?`${esc(v.name)} · ${K(v.license)}`:'',`<form><div class="fg2"><label>סוג כלי<select name="cat">${Object.entries(CAT).map(([k,t])=>`<option value="${k}"${k===v.cat?' selected':''}>${t}</option>`).join('')}</select></label>${COL.map(([k,l])=>`<label>${l}<input name="${k}" maxlength="${/^(license|tool_no)$/.test(k)?30:80}" autocomplete="off"${/^(name|license)$/.test(k)?' required':''} value="${esc(v[k]||'')}"></label>`).join('')}</div>${foot}</form>`,true);dlg.dataset.back=from||'';
 form(async f=>{const o={cat:f.cat.value};COL.forEach(([k])=>o[k]=f[k].value.trim());if(!o.name||!o.license)throw new Error('צריך למלא שם ומספר רישוי');
  if(id)await put('yv_vehicles',id,o);else id=(await run(db.from('yv_vehicles').insert({...o,sort:Math.max(0,...V.map(x=>x.sort))+10}).select('id').single())).id;await fresh();card(id);toast('נשמר')})}
function addF(id){const v=get(id),have=v.fil.map(f=>f.kind);win('הוספת פילטר',`${esc(v.name)} · ${K(v.license)}`,`<form><div class="fg2"><label>סוג פילטר<select name="k">${FT.map(t=>`<option${have.includes(t)?'':' data-free'}>${t}</option>`).join('')}<option value="*">סוג אחר</option></select></label><label data-o hidden>שם הסוג<input name="o" maxlength="60" autocomplete="off"></label><label>מק״ט<input name="p" dir="ltr" maxlength="60" autocomplete="off"></label></div>${foot}</form>`);dlg.dataset.back=id;
 const F=form(async f=>{const kind=f.k.value==='*'?f.o.value.trim():f.k.value;if(!kind)throw new Error('צריך לרשום את סוג הפילטר');const i=FT.indexOf(kind);await run(db.from('yv_filters').insert({vehicle_id:id,kind,part_no:f.p.value.trim(),sort:i<0?100:i+1}));await fresh();card(id);toast('נשמר')});
 const s=F.elements.k,x=$('[data-free]',s);if(x)x.selected=true;s.onchange=()=>$('[data-o]',F).hidden=s.value!=='*'}
// A second press confirms a delete
const sure=b=>{if(b.dataset.sure)return true;b.dataset.sure=1;b.textContent='למחוק? לחצו שוב';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='מחיקה'}},5000);return false};
const gone=()=>({deleted_at:new Date().toISOString()});
const fresh=async()=>{await load();again()};
const again=()=>{const y=scrollY,o=at;route();scrollTo(0,y);if(o&&dlg.open&&$('.ve',dlg))card(o)};

const A={card:id=>card(id),new:()=>edit(),edit:id=>edit(id),up:id=>update(...id.split('|')),addF,close:()=>dlg.close(),cancel:()=>dlg.dataset.back?card(dlg.dataset.back):dlg.close(),print:()=>window.print(),
 async done(id){await put('yv_events',id,{done:true});await fresh();toast('סומן שבוצע')},
 async del(id,b){if(!sure(b))return;await put('yv_vehicles',id,gone());await fresh();toast('הועבר לסל המחזור')},
 async delE(id,b){if(!sure(b))return;await put('yv_events',id,gone());await fresh();toast('הועבר לסל המחזור')},
 async delF(id,b){if(!sure(b))return;await put('yv_filters',id,gone());await fresh();toast('הועבר לסל המחזור')},
 async back(id){const [t,i]=id.split('|');await put(t,i,{deleted_at:null});await fresh();toast('שוחזר')},
 async now(id){if(R.f.find(x=>x.id===id).replaced_on===today())return toast('כבר רשום שהוחלף היום');await replaced(id,today())},
 async xlsx(){if(!window.XLSX)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.mini.min.js';s.onload=ok;s.onerror=()=>no(new Error('אין חיבור לאינטרנט. נסו שוב.'));document.head.append(s)});
  const T=$('#ls table');if(!T)return toast('אין מה לייצא',true);const X=window.XLSX,H=$$('thead th',T).map(c=>c.textContent.trim()),drop=/^(פעולות|עדכון)$/,keep=H.map((h,i)=>i).filter(i=>!(i===H.length-1&&location.hash!=='#fil'&&(E()||location.hash==='#cars')||drop.test(H[i])));
  const cell=c=>[...c.childNodes].map(n=>n.textContent.trim()).filter(Boolean).join(' '),ws=X.utils.aoa_to_sheet([keep.map(i=>H[i]),...$$('tbody tr',T).map(r=>keep.map(i=>cell(r.cells[i])))]),wb=X.utils.book_new();ws['!cols']=keep.map(()=>({wch:20}));wb.Workbook={Views:[{RTL:document.documentElement.dir==='rtl'}]};X.utils.book_append_sheet(wb,ws,'YmaVehicles');X.writeFile(wb,'YmaVehicles-'+today()+'.xlsx')}};
document.addEventListener('click',e=>{const b=e.target.closest('main [data-a],#dlg [data-a]');if(b&&!b.disabled)busy(b,async()=>A[b.dataset.a](b.dataset.id,b))();
 const c=e.target.closest('[data-cat]');if(c){cat=c.dataset.cat;try{sessionStorage.setItem('yvCat',cat)}catch{}again()}});
// A change to a date that is already written is confirmed first
async function replaced(id,d){const f=R.f.find(x=>x.id===id);if((f.replaced_on||'')===(d||''))return;if(f.replaced_on&&!await window.ymaDate.ask({name:'פילטר '+f.kind,from:f.replaced_on,to:d||null}))return window.ymaDate.say();await put('yv_filters',id,{replaced_on:d||null});await fresh();toast('נשמר')}
document.addEventListener('change',async e=>{const i=e.target.closest?.('[data-rep]');if(!i)return;const f=R.f.find(x=>x.id===i.dataset.rep);try{if(!i.checkValidity())throw new Error('התאריך לא תקין');await replaced(f.id,i.value)}catch(x){toast(x.message,true)}if(i.isConnected)i.value=R.f.find(x=>x.id===f.id).replaced_on||''});
// A part number is saved on leaving its field
document.addEventListener('change',async e=>{const i=e.target.closest?.('[data-part]');if(!i)return;const v=i.value.trim();try{await put('yv_filters',i.dataset.part,{part_no:v});R.f.find(x=>x.id===i.dataset.part).part_no=v;V.forEach(x=>x.fil.forEach(f=>{if(f.id===i.dataset.part)f.part_no=v}));route();toast('נשמר')}catch(x){toast(x.message,true)}});

// ---- Addresses: #home, #cars, #svc, #fil, #trash
function route(){const h=location.hash.slice(1),k=VIEW[h]?h:'home';if(cat&&!CAT[cat])cat='';
 $('#views').innerHTML=[['home','מסך הבית'],['cars','כל הכלים',list().length],['svc','טסטים וטיפולים'],['fil','פילטרים'],['trash','סל מחזור']].map(([a,t,n])=>`<a href="#${a}"${a===k?' aria-current="page"':''}><span>${t}</span>${n===undefined?'':`<small>${n}</small>`}</a>`).join('');
 $('#cats').innerHTML='<small>סוג כלי</small>'+[['','כל הסוגים'],...Object.entries(CAT)].map(([a,t])=>`<button type="button" data-cat="${a}" aria-pressed="${a===cat}"><span>${t}</span><small>${a?V.filter(v=>v.cat===a).length:V.length}</small></button>`).join('');
 VIEW[k]()}
addEventListener('hashchange',()=>{q='';route();scrollTo(0,0)});
const getMe=id=>run(db.from('profiles').select('full_name,role,packing_only,perms').eq('id',id).maybeSingle());
// A change by another user reaches this screen without a reload
function live(id){const S=window.ymaCore,b=S.bell(db,id,$('#bell'));S.theme(db).catch(()=>{});
 S.sync(db,async t=>{if(t.has('notif'))b.load();if(t.has('design'))S.theme(db).catch(()=>{});
  if(t.has('perms')){const n=await getMe(id).catch(()=>null);if(n&&JSON.stringify(n)!==JSON.stringify(me))return location.reload()}
  if(t.has('vehicles'))S.whenIdle('screen',fresh)})}
(async()=>{const g=$('#gate');try{const {data:{session}}=await db.auth.getSession();if(!session){g.innerHTML='<h2>צריך להיכנס ל-YMARAZ</h2><p>הכניסה ל-YmaVehicles היא דרך המערכת הראשית.</p><a class="btn" href="/">לכניסה</a>';return}
 me=await getMe(session.user.id);if(!window.ymaPerms.visible(me,APP))throw new Error('YmaVehicles פתוח למנהלים בלבד.');await load();$('#who').textContent=me.full_name||'';live(session.user.id);g.hidden=true;$('#shell').hidden=false;route()}catch(e){g.innerHTML=`<h2>לא ניתן לפתוח את YmaVehicles</h2><p>${esc(e.message)}</p><a class="btn" href="/">חזרה ל-YMARAZ</a>`}})();
})();
