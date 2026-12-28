// YmaDate home screen: the dashboard and the month calendar. On the calendar, the same job of several plots on one day is one item.
window.ydHome=function(X){'use strict';
const {$,$$,esc,K,can,toast,busy,main,route,saveAll,setDates,ST,rows,shown:day,farm,fname}=X;
const WD=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'],MN=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date()),utc=d=>new Date(d+'T12:00:00Z');
const plus=(d,n)=>{const x=utc(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},dm=s=>Number(s.slice(8))+'.'+Number(s.slice(5,7)),fmt=s=>dm(s)+'.'+s.slice(0,4);
const lang=()=>{try{return {en:'en-GB',th:'th-TH-u-ca-gregory'}[localStorage.getItem('ymaLang')]||'he-IL'}catch{return 'he-IL'}};
const month=k=>`<span>${MN[+k.slice(5,7)-1]}</span> ${k.slice(0,4)}`,E=()=>can('yd_tasks','e');
const all=()=>X.plots().flatMap(p=>rows(p).map(x=>({...x,p})));
let ym='',job='',pick=new Set(),open='',off=new Set(),drag='';
const tabs=c=>`<div class="htabs noprint"><a href="#home"${c?'':' aria-current="page"'}>לוח בקרה</a><a href="#home/cal"${c?' aria-current="page"':''}>לוח שנה</a></div>`;
const tag=d=>{const n=Math.round((utc(d)-utc(today()))/864e5);return n<0?`<span class="chip hl">${n===-1?'באיחור יום אחד':`באיחור ${-n} ימים`}</span>`:`<span class="chip y">${n===0?'היום':n===1?'מחר':`בעוד ${n} ימים`}</span>`};
const card=(n,l,c='')=>`<div class="card"><b${c}>${n}</b>${l}</div>`;
// The same job, on the same day, in the same state
const keyOf=x=>[x.j.id,day(x.t)||'',x.t.done?1:0].join('|');
function groups(l){const m=new Map();l.forEach(x=>{const k=keyOf(x);if(!m.has(k))m.set(k,{k,j:x.j,name:x.name,d:day(x.t),done:x.t.done,l:[]});m.get(k).l.push(x)});return [...m.values()].sort((a,b)=>(a.d||'').localeCompare(b.d||'')||a.j.sort-b.j.sort)}
const nos=g=>`<span>${g.l.length===1?'חלקה':'חלקות'}</span> ${g.l.map(x=>x.p.no).join(', ')}`,label=g=>`<span>${esc(g.name)}</span>: ${nos(g)}`,plain=g=>esc(g.name+', '+g.l.map(x=>x.p.no).join(', '));

function dash(){const T=all(),t0=today(),op=T.filter(x=>!x.t.done&&!x.t.later),dn=T.filter(x=>x.t.done),later=T.length-op.length-dn.length,late=op.filter(x=>x.t.due_on&&x.t.due_on<t0).length,h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Jerusalem'}).format(new Date());
 const near=groups(op.filter(x=>x.t.due_on&&x.t.due_on<=plus(t0,7))),due=op.some(x=>x.t.due_on),dun=X.plots().reduce((n,p)=>n+(+p.dunam||0),0);
 // Pollination rounds by week, from the first week to the last
 const wk={},sun=d=>plus(d,-utc(d).getUTCDay());dn.forEach(x=>{if(x.j.pollen&&x.t.done_on){const k=sun(x.t.done_on);wk[k]=(wk[k]||0)+1}});const ks=Object.keys(wk).sort(),W=[];if(ks.length)for(let d=ks[0];d<=ks[ks.length-1]&&W.length<20;d=plus(d,7))W.push(d);const top=Math.max(1,...Object.values(wk));
 main.innerHTML=tabs(0)+`<div><h1><span>${h<5?'לילה טוב':h<12?'בוקר טוב':h<17?'צהריים טובים':h<21?'ערב טוב':'לילה טוב'}</span>, ${K(X.me().full_name||'')}</h1><div class="mut"><span data-keep>${esc(utc(t0).toLocaleDateString(lang(),{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}))}</span> · <span>${late?late===1?'עבודה אחת באיחור':`${late} עבודות באיחור`:'אין עבודות באיחור'}</span></div></div>
 <section class="stats">${card(X.plots().length,'חלקות')}${card(dun.toLocaleString('he-IL'),'דונם')}${card(dn.length,'עבודות שבוצעו')}${card(op.length,'עבודות פתוחות')}${card(later,'נדחו לשנה הבאה')}</section>
 <div class="h2c"><section class="card"><div class="sp"><h2>צריך לטפל</h2><span class="mut">באיחור ובשבוע הקרוב</span></div>${near.slice(0,6).map(g=>`<div class="hrow">${E()?`<button class="tick" data-h="done" data-id="${g.k}" aria-pressed="false" aria-label="סימון שבוצע: ${plain(g)}"><i></i></button>`:''}<div><b>${esc(g.name)}</b><div class="mut">${nos(g)} · ${fmt(g.d)}</div></div>${tag(g.d)}</div>`).join('')||`<p class="mut">${due?'אין עבודות באיחור או בשבוע הקרוב':'עוד לא נקבעו תאריכים לעבודות הפתוחות, ולכן אין מה להציג כאן.'}</p>${E()&&!due&&op.length?'<a class="btn" href="#home/cal">קביעת תאריכים בלוח השנה</a>':''}`}${near.length>6?`<p><a href="#home/cal">לכל העבודות בלוח השנה</a></p>`:''}</section>
 <section class="card"><h2>השבוע הקרוב</h2><div class="hwk">${[0,1,2,3,4,5,6].map(i=>{const d=plus(t0,i),L=op.filter(x=>x.t.due_on===d);return `<button data-h="week" data-id="${d}" class="${i?'':'on'}" aria-label="${fmt(d)}, ${L.length} עבודות"><small>${WD[utc(d).getUTCDay()]}</small><b>${+d.slice(8)}</b><span class="cntd">${L.length||''}</span></button>`}).join('')}</div></section></div>
 <div class="h2c eq"><section class="card"><h2>איפה עומד כל מטע</h2>${X.farms().map(f=>{const l=T.filter(x=>x.p.farm_id===f.id),n=l.filter(x=>x.t.done).length;return l.length?`<button class="pl" data-plot="${X.plots().findIndex(p=>p.farm_id===f.id)}"${can('yd_tasks')?'':' disabled'}><span class="n"><i class="hd" style="--c:${esc(f.color)}"></i>${K(f.name)}</span><span class="hpr"><i style="width:${n/l.length*100}%"></i></span><span class="c">${n} מתוך ${l.length}</span></button>`:''}).join('')}</section>
 <section class="card"><div class="sp"><h2>התקדמות לפי עבודה</h2><span class="mut">חלקות שבוצעו</span></div>${X.jobs().map(j=>{const l=T.filter(x=>x.j===j),n=l.filter(x=>x.t.done).length;return l.length?`<div class="pl jb"><span class="n">${esc(j.name)}</span><span class="hpr"><i style="width:${n/l.length*100}%"></i></span><span class="c">${n} מתוך ${l.length}</span></div>`:''}).join('')}</section></div>
 ${W.length?`<section class="card"><div class="sp"><h2>הפריות לפי שבוע</h2><span class="mut">מספר ההפריות שבוצעו בכל החלקות</span></div><div class="wks">${W.map(d=>`<div><b>${wk[d]||0}</b><i style="height:${Math.round((wk[d]||0)/top*120)}px"></i><small>${dm(d)} <span>עד</span> ${dm(plus(d,6))}</small></div>`).join('')}</div></section>`:''}`}

function cal(){const T=all().filter(x=>!x.t.later),t0=today(),e=E();
 if(!ym)ym=t0.slice(0,7);
 const [y,m]=ym.split('-').map(Number),un=T.filter(x=>!x.t.done&&!x.t.due_on),J=X.jobs().filter(j=>un.some(x=>x.j===j)),cj=J.find(j=>j.id===job)||J[0],mine=un.filter(x=>x.j===cj);
 pick=new Set([...pick].filter(id=>mine.some(x=>x.t.id===id)));const G=groups(T.filter(x=>day(x.t))),s=e&&G.find(g=>g.k===open),n=new Date(Date.UTC(y,m,0)).getUTCDate();let c=0,g='<div></div>'.repeat(new Date(Date.UTC(y,m-1,1)).getUTCDay());
 for(let i=1;i<=n;i++){const d=ym+'-'+String(i).padStart(2,'0'),L=G.filter(x=>x.d===d);c+=L.reduce((a,x)=>a+x.l.length,0);g+=`<div class="hday${d===t0?' now':''}" data-day="${d}">${pick.size?`<button class="hput noprint" data-h="put" data-id="${d}" aria-label="${fmt(d)}">${i} +</button>`:`<strong>${i}</strong>`}${L.map(x=>`<${e?`button data-h="open" draggable="true" aria-pressed="${x===s}"`:'div'} class="hev${x.done?' ok':''}" data-id="${x.k}">${x.done?'✓ ':''}${label(x)}</${e?'button':'div'}>`).join('')}</div>`}
 main.innerHTML=tabs(1)+`<section class="card hcal"><div class="sp"><h1>${month(ym)}</h1><div class="row noprint"><button class="sec" data-h="mv" data-id="-1">חודש קודם</button><button class="sec" data-h="mv" data-id="0">החודש הנוכחי</button><button class="sec" data-h="mv" data-id="1">חודש הבא</button><button data-h="print" data-pdf>הדפסת לוח שנה</button></div></div>
 ${e&&un.length?`<div class="hund noprint"><div class="row"><b>עבודות בלי תאריך</b><b>(${un.length})</b><label>עבודה <select id="hj">${J.map(j=>`<option value="${j.id}"${j===cj?' selected':''}>${esc(j.name)}</option>`).join('')}</select></label><button type="button" class="sec sm" data-h="every">${pick.size===mine.length?'ניקוי הבחירה':'בחירת כל החלקות'}</button></div><div class="row">${mine.map(x=>`<button class="pt" data-h="pick" data-id="${x.t.id}" aria-pressed="${pick.has(x.t.id)}">${esc(x.p.name)}</button>`).join('')}</div><div role="status">${pick.size?'עכשיו לוחצים על היום המתאים':'בוחרים חלקות ואז לוחצים על יום. עבודה שכבר בלוח אפשר לגרור ליום אחר.'}</div></div>`:''}
 ${s?`<div class="hsel noprint" id="hsel"><div class="wd"><b>${esc(s.name)}</b><div class="mut">${s.done?'בוצע':'ממתין'} · ${fmt(s.d)}</div></div><div class="row wd">${s.l.map(x=>`<button class="pt" data-h="one" data-id="${x.t.id}" aria-pressed="${!off.has(x.t.id)}">${esc(x.p.name)}</button>`).join('')}</div><label>תאריך<input type="date" id="hd" min="2020-01-01" max="2099-12-31" value="${s.d}"></label><button data-h="date">שמירת התאריך</button><button class="sec" data-h="tog">${s.done?'ביטול הסימון':'סימון שבוצע'}</button><button class="sec" data-h="clear">הסרת התאריך</button><button class="sec" data-h="close">סגירה</button></div>`:''}
 <div class="hsc"><div class="hgr">${WD.map(x=>`<div class="hh">${x}</div>`).join('')}${g}</div></div><div class="mut">${c===1?'עבודה אחת בחודש':`${c} עבודות בחודש`}</div></section>`;
 const q=$('#hj');if(q)q.onchange=()=>{job=q.value;pick=new Set();cal()}}

const group=k=>{const g=groups(all().filter(x=>!x.t.later)).find(x=>x.k===k);if(!g)throw new Error('העבודה כבר לא קיימת. רעננו את המסך.');return g};
// The plots of the open item that are still chosen
const chosen=()=>{const g=group(open),l=g.l.map(x=>x.t).filter(t=>!off.has(t.id));if(!l.length)throw new Error('צריך לבחור לפחות חלקה אחת');return {g,l}};
// Redraw without losing the place on the page
const redraw=f=>{const y=scrollY;route();scrollTo(0,y);if(f)$(f)?.focus({preventScroll:true})};
const shut=()=>{open='';off=new Set()};
const A={async done(k){const g=group(k);await saveAll(g.l.map(x=>x.t),ST.done);toast('סומן שבוצע');redraw()},week(d){ym=d.slice(0,7);pick=new Set();shut();location.hash='#home/cal'},
 mv(n){if(n==='0')ym=today().slice(0,7);else{const [y,m]=ym.split('-').map(Number);ym=new Date(Date.UTC(y,m-1+ +n,1)).toISOString().slice(0,7)}shut();redraw(`[data-h=mv][data-id="${n}"]`)},
 print(){window.print()},pick(id){pick.has(id)?pick.delete(id):pick.add(id);shut();redraw(`[data-h=pick][data-id="${id}"]`)},
 every(){const l=$$('[data-h=pick]').map(b=>b.dataset.id);pick=pick.size===l.length?new Set():new Set(l);shut();redraw('[data-h=every]')},
 async put(d){if(!await setDates(X.tasks().filter(t=>pick.has(t.id)),false,d))return;pick=new Set();toast('התאריך נשמר');redraw()},
 open(k){shut();open=k;pick=new Set();redraw('#hd');$('#hsel')?.scrollIntoView({block:'center'})},close(){shut();redraw()},one(id){off.has(id)?off.delete(id):off.add(id);redraw(`[data-h=one][data-id="${id}"]`)},
 async date(){const i=$('#hd'),v=i.value;if(!v||!i.validity.valid)throw new Error('צריך לבחור תאריך');const {g,l}=chosen();if(v!==g.d&&!await setDates(l,g.done,v))return;ym=v.slice(0,7);shut();toast('התאריך נשמר');redraw()},
 async clear(){const {g,l}=chosen();if(!await setDates(l,g.done,null))return;shut();toast('התאריך הוסר');redraw()},
 async tog(){const {g,l}=chosen();await saveAll(l,g.done?{...ST.wait}:ST.done);shut();toast(g.done?'הסימון בוטל':'סומן שבוצע');redraw()}};
main.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b&&!b.disabled)busy(b,()=>A[b.dataset.h](b.dataset.id))()});
main.addEventListener('dragstart',e=>{const b=e.target.closest?.('button.hev');if(!b)return;drag=b.dataset.id;e.dataTransfer.setData('text/plain',drag);e.dataTransfer.effectAllowed='move'});
main.addEventListener('dragend',()=>{drag='';$$('.hday.over').forEach(x=>x.classList.remove('over'))});
main.addEventListener('dragover',e=>{const d=drag&&e.target.closest('.hday');$$('.hday.over').forEach(x=>x!==d&&x.classList.remove('over'));if(d){e.preventDefault();d.classList.add('over')}});
main.addEventListener('drop',async e=>{const d=drag&&e.target.closest('.hday'),k=drag;if(!d)return;e.preventDefault();drag='';d.classList.remove('over');try{const g=group(k);if(g.d!==d.dataset.day){if(!await setDates(g.l.map(x=>x.t),g.done,d.dataset.day))return;toast('התאריך נשמר')}shut();redraw()}catch(x){toast(x.message,true)}});
return a=>a==='cal'?cal():dash()};
