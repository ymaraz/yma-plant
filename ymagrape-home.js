// YmaGrape home screen: the dashboard and the month calendar. Planned dates (due_on) are only ever set by a person.
window.ygHome=function(X){'use strict';
const {$,$$,esc,can,toast,busy,main,route,save,rows,shown:day,setDate,D}=X;
const WD=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'],MN=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date()),utc=d=>new Date(d+'T12:00:00Z');
const plus=(d,n)=>{const x=utc(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},fmt=s=>Number(s.slice(8))+'.'+Number(s.slice(5,7))+'.'+s.slice(0,4);
const lang=()=>{try{return {en:'en-GB',th:'th-TH-u-ca-gregory'}[localStorage.getItem('ymaLang')]||'he-IL'}catch{return 'he-IL'}};
const nf=v=>v.toLocaleString('he-IL',{maximumFractionDigits:1}),month=k=>`<span>${MN[+k.slice(5,7)-1]}</span> ${k.slice(0,4)}`;
const all=()=>X.plots().flatMap(p=>rows(p).map(x=>({...x,p})));
const col=p=>`--c:${esc(p.color)}`,dot=p=>`<i class="hd" style="${col(p)}"></i>`,full=x=>`<span>${esc(x.p.name)}</span> · <span>${esc(x.name)}</span>`,label=x=>esc(x.p.name+', '+x.name);
let ym='',plot='',pick='',open='',drag='';
const E=()=>can('yg_tasks','e'),tabs=c=>`<div class="htabs noprint"><a href="#home"${c?'':' aria-current="page"'}>לוח בקרה</a><a href="#home/cal"${c?' aria-current="page"':''}>לוח שנה</a></div>`;
const tag=d=>{const n=Math.round((utc(d)-utc(today()))/864e5);return n<0?`<span class="chip hl">${n===-1?'באיחור יום אחד':`באיחור ${-n} ימים`}</span>`:`<span class="chip y">${n===0?'היום':n===1?'מחר':`בעוד ${n} ימים`}</span>`};
const card=(n,l,c='')=>`<div class="card"><b${c}>${n}</b>${l}</div>`;

function dash(){const T=all(),t0=today(),op=T.filter(x=>!x.t.done),dn=T.length-op.length,late=op.filter(x=>x.t.due_on&&x.t.due_on<t0).length,h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Jerusalem'}).format(new Date());
 const near=op.filter(x=>x.t.due_on&&x.t.due_on<=plus(t0,7)).sort((a,b)=>a.t.due_on.localeCompare(b.t.due_on)),pct=T.length?Math.round(dn/T.length*100):0;
 const by={},water={};op.forEach(x=>{if(x.t.due_on){const k=x.t.due_on.slice(0,7);by[k]=(by[k]||0)+1}});D.irr.forEach(r=>{if(r.irr_date){const k=r.irr_date.slice(0,7);water[k]=(water[k]||0)+(+r.water_m3||0)}});
 const bars=(o,none)=>{const k=Object.keys(o).sort(),m=Math.max(...Object.values(o));return k.map(x=>`<div class="hbar"><span>${month(x)}</span><i><i style="width:${o[x]/m*100}%"></i></i><b>${nf(o[x])}</b></div>`).join('')||`<p class="mut">${none}</p>`};
 const small=[can('yg_crew')&&card(X.works().length,'צוותים'),can('yg_irr')&&card(nf(D.irr.reduce((n,r)=>n+(+r.water_m3||0),0)),'מים מדווחים (מ״ק)')].filter(Boolean).join('');
 main.innerHTML=tabs(0)+`<div><h1><span>${h<5?'לילה טוב':h<12?'בוקר טוב':h<17?'צהריים טובים':h<21?'ערב טוב':'לילה טוב'}</span>, <bdi data-keep>${esc(X.me().full_name||'')}</bdi></h1><div class="mut"><span data-keep>${esc(utc(t0).toLocaleDateString(lang(),{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}))}</span> · <span>${late?late===1?'עבודה אחת באיחור':`${late} עבודות באיחור`:'אין עבודות באיחור'}</span></div></div>
 <section class="stats">${card(X.plots().length,'חלקות')}${card(op.length,'עבודות פתוחות')}${card(dn,'עבודות שבוצעו')}${card(late,'עבודות באיחור',late?' class="hr"':'')}</section>${small?`<section class="stats hs">${small}</section>`:''}
 <div class="h2c"><section class="card"><div class="sp"><h2>צריך לטפל</h2><span class="mut">באיחור ובשבוע הקרוב</span></div>${near.slice(0,6).map(x=>`<div class="hrow">${E()?`<button class="tick" data-h="done" data-id="${x.t.id}" aria-pressed="false" aria-label="${label(x)}"><i></i></button>`:''}<div><b>${full(x)}</b><div class="mut">${fmt(x.t.due_on)}</div></div>${tag(x.t.due_on)}</div>`).join('')||`<p class="mut">${op.some(x=>x.t.due_on)?'אין עבודות באיחור או בשבוע הקרוב':'עוד לא נקבעו תאריכים לעבודות, ולכן אין מה להציג כאן.'}</p>${E()&&!op.some(x=>x.t.due_on)?'<a class="btn" href="#home/cal">קביעת תאריכים בלוח השנה</a>':''}`}${near.length>6?`<p><a href="#home/cal">לכל העבודות בלוח השנה</a> (${near.length})</p>`:''}</section>
 <section class="card"><h2>השבוע הקרוב</h2><div class="hwk">${[0,1,2,3,4,5,6].map(i=>{const d=plus(t0,i),L=op.filter(x=>x.t.due_on===d);return `<button data-h="week" data-id="${d}" class="${i?'':'on'}" aria-label="${fmt(d)}, ${L.length} עבודות"><small>${WD[utc(d).getUTCDay()]}</small><b>${+d.slice(8)}</b><span>${L.slice(0,4).map(x=>dot(x.p)).join('')}</span></button>`}).join('')}</div></section></div>
 <div class="h2c"><section class="card"><h2>איפה עומדת כל חלקה</h2>${X.plots().map((p,i)=>{const r=rows(p),n=r.filter(x=>x.t.done).length;return `<button class="pl" data-plot="${i}"${can('yg_tasks')?'':' disabled'}><span class="n">${dot(p)}${esc(p.name)}</span><span class="hpr"><i style="width:${r.length?n/r.length*100:0}%"></i></span><span class="c">${n} מתוך ${r.length}</span></button>`}).join('')}</section>
 <section class="card"><div class="sp"><h2>התקדמות העונה</h2><span class="mut">${dn} מתוך ${T.length}</span></div><svg class="hg" viewBox="0 0 240 132" role="img" aria-label="${pct}%"><path d="M20 120A100 100 0 0 1 220 120" pathLength="100"/>${pct?`<path class="on" d="M20 120A100 100 0 0 1 220 120" pathLength="100" stroke-dasharray="${pct} 200"/>`:''}<text x="120" y="112">${pct}%</text></svg></section></div>
 <div class="h2c"><section class="card"><h2>עבודות מתוכננות לפי חודשים</h2>${bars(by,'יופיע אחרי שתקבעו תאריכים.')}</section>${can('yg_irr')?`<section class="card"><h2>צריכת מים לפי חודש (מ״ק)</h2>${bars(water,'אין עדיין דיווחי השקיה עם תאריך')}</section>`:''}</div>`}

function cal(){const T=all(),t0=today(),e=E();if(!ym)ym=t0.slice(0,7);const P=X.plots(),[y,m]=ym.split('-').map(Number),p=P.find(x=>x.id===plot)||P[0],un=T.filter(x=>!x.t.done&&!x.t.due_on);
 if(!T.some(x=>x.t.id===pick&&!x.t.done&&!x.t.due_on))pick='';const pk=T.find(x=>x.t.id===pick),s=e&&T.find(x=>x.t.id===open),n=new Date(Date.UTC(y,m,0)).getUTCDate(),mine=un.filter(x=>x.p===p);let c=0,g='<div></div>'.repeat(new Date(Date.UTC(y,m-1,1)).getUTCDay());
 for(let i=1;i<=n;i++){const d=ym+'-'+String(i).padStart(2,'0'),L=T.filter(x=>day(x.t)===d);c+=L.length;g+=`<div class="hday${d===t0?' now':''}" data-day="${d}">${pk?`<button class="hput noprint" data-h="put" data-id="${d}" aria-label="${fmt(d)}">${i} +</button>`:`<strong>${i}</strong>`}${L.map(x=>`<${e?'button data-h="open" draggable="true"':'div'} class="hev" data-id="${x.t.id}" style="${col(x.p)}">${x.t.done?'✓ ':''}${full(x)}</${e?'button':'div'}>`).join('')}</div>`}
 main.innerHTML=tabs(1)+`<section class="card hcal"><div class="sp"><h1>${month(ym)}</h1><div class="row noprint"><button class="sec" data-h="mv" data-id="-1">חודש קודם</button><button class="sec" data-h="mv" data-id="0">החודש הנוכחי</button><button class="sec" data-h="mv" data-id="1">חודש הבא</button><button data-h="print" data-pdf>הדפסת לוח שנה</button></div></div>
 <div class="hleg">${P.map(x=>`<span>${dot(x)}${esc(x.name)}</span>`).join('')}<span>✓ <span>בוצע</span></span></div>
 ${e?`<div class="hund noprint"><div class="row"><b>עבודות בלי תאריך</b><b>(${un.length})</b><label>חלקה <select id="hp">${P.map(x=>`<option value="${x.id}"${x===p?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label></div><div class="row">${mine.map(x=>`<button class="hj" draggable="true" data-h="pick" data-id="${x.t.id}" aria-pressed="${x.t.id===pick}" style="${col(x.p)}">${esc(x.name)}</button>`).join('')||'<span class="mut">לכל העבודות הפתוחות בחלקה הזאת יש תאריך</span>'}</div><div role="status">${pk?`<span>עכשיו לחצו על היום המתאים</span>: ${full(pk)}`:'בוחרים עבודה ואז לוחצים על יום, או גוררים אותה ליום.'}</div></div>`:''}
 ${s?`<div class="hsel noprint" id="hsel"><div><b>${full(s)}</b><div class="mut">${s.t.done?'בוצע':'ממתין'}</div></div><label>תאריך<input type="date" id="hd" value="${day(s.t)||''}"></label><button data-h="date">שמירת התאריך</button><button class="sec" data-h="tog">${s.t.done?'ביטול הסימון':'סימון שבוצע'}</button>${day(s.t)?'<button class="sec" data-h="clear">הסרת התאריך</button>':''}<button class="sec" data-h="close">סגירה</button></div>`:''}
 <div class="hsc"><div class="hgr">${WD.map(x=>`<div class="hh">${x}</div>`).join('')}${g}</div></div><div class="mut">${c===1?'עבודה אחת בחודש':`${c} עבודות בחודש`}</div></section>`;
 const q=$('#hp');if(q)q.onchange=()=>{plot=q.value;pick='';cal()}}

const get=id=>{const t=X.tasks().find(x=>x.id===id);if(!t)throw new Error('העבודה כבר לא קיימת. רעננו את המסך.');return t};
// Redraw without losing the place on the page
const redraw=f=>{const y=scrollY;route();scrollTo(0,y);if(f)$(f)?.focus({preventScroll:true})};
const put=async(id,d)=>{const t=get(id);if(day(t)===d)return;if(!await setDate(t,d))return false;pick='';toast(d?'התאריך נשמר':'התאריך הוסר')};
const flip=async id=>{const t=get(id);await save(t,t.done?{done:false,done_on:null}:{done:true});toast(t.done?'סומן שבוצע':'הסימון בוטל')};
const A={async done(id){await flip(id);redraw()},week(d){ym=d.slice(0,7);pick=open='';location.hash='#home/cal'},
 mv(n){if(n==='0')ym=today().slice(0,7);else{const [y,m]=ym.split('-').map(Number);ym=new Date(Date.UTC(y,m-1+ +n,1)).toISOString().slice(0,7)}open='';redraw(`[data-h=mv][data-id="${n}"]`)},
 print(){window.print()},pick(id){pick=pick===id?'':id;open='';redraw(`[data-h=pick][data-id="${id}"]`)},async put(d){if(await put(pick,d)!==false)redraw()},
 open(id){open=id;pick='';redraw('#hd');$('#hsel')?.scrollIntoView({block:'center'})},close(){open='';redraw()},
 async date(){const v=$('#hd').value;if(!v)throw new Error('צריך לבחור תאריך');if(await put(open,v)===false)return;ym=v.slice(0,7);open='';redraw()},async clear(){if(await put(open,null)===false)return;open='';redraw()},async tog(){await flip(open);redraw('[data-h=tog]')}};
main.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b&&!b.disabled)busy(b,()=>A[b.dataset.h](b.dataset.id))()});
main.addEventListener('dragstart',e=>{const b=e.target.closest?.('.hev,.hj');if(!b)return;drag=b.dataset.id;e.dataTransfer.setData('text/plain',drag);e.dataTransfer.effectAllowed='move'});
main.addEventListener('dragend',()=>{drag='';$$('.hday.over').forEach(x=>x.classList.remove('over'))});
main.addEventListener('dragover',e=>{const d=drag&&e.target.closest('.hday');$$('.hday.over').forEach(x=>x!==d&&x.classList.remove('over'));if(d){e.preventDefault();d.classList.add('over')}});
main.addEventListener('drop',async e=>{const d=drag&&e.target.closest('.hday'),id=drag;if(!d)return;e.preventDefault();drag='';d.classList.remove('over');try{await put(id,d.dataset.day);open='';redraw()}catch(x){toast(x.message,true)}});
return a=>a==='cal'?cal():dash()};
