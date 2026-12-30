// Packing house: summaries by code of pallets, shipments and incoming produce, and the table of their summaries (טבלת סיכומים, pk_sums).
// Each screen (scr: pal, ship, in) has its own codes. Code 1 of the shipments is fixed and is not in the table: it is the shipments list, with its checks and mail.
// A summary is a code and an ordered list of what to sum by. The table is shared by all users; its permissions are those of the small tables (pk_lists).
window.ymaPackSum=function(X){'use strict';
const {A,V,D,NAME,on,$,$$,main,dlg,busy,toast,esc,num,nf,sum,fmt,K,uniq,head,btn,act,table,none,flt,range,inR,screen,any,put,run,db,load,route,LN,plotN}=X;
const N={grower:'מגדל',crop:'תוצרת',v:'זן',s:'גודל',q:'איכות',p:'אריזה',date:'תאריך',month:'חודש',cu:'יעד',note:'תעודה',ptype:'סוג משטח',no:'משטח',mk:'משווק',kind:'סוג תעודה',driver:'נהג',transit:'טרנזיט',st:'מצב',ext:'מספר חיצוני',fr:'מקרר',plot:'חלקה'},STOCK='עוד במלאי',DASH='לא נרשם',NOFR='בלי מקרר',FIXED=[STOCK,DASH,NOFR,'ללא',...Object.values(NAME),...Object.values(X.KNA),'לא מוין','מוין חלקית','מוין','הסתיים'];
// The parts of a name are translated one by one
const tr=s=>(window.ymaTr||(x=>x))(s),nameH=d=>d.map(k=>`<span>${N[k]}</span>`).join(' / '),nameT=d=>d.map(k=>tr(N[k])).join(' / ');
X.sumName=d=>nameT(d);
const LIST={id:'',scr:'ship',code:1,dims:['date','note','cu','crop']};
const code={pal:11,ship:1,in:1};let scr='pal';const L_=(s=scr)=>[...(s==='ship'?[LIST]:[]),...D.sums.filter(x=>x.scr===s)],cur=()=>L_().find(x=>x.code===code[scr])||L_()[0];
const FN={v:'כל הזנים',s:'כל הגדלים',q:'כל האיכויות',grower:'כל המגדלים',cu:'כל היעדים',p:'כל האריזות',fr:'כל המקררים',mk:'כל המשווקים',driver:'כל הנהגים',ptype:'כל סוגי המשטח'};
// One line for every size, quality and package on a pallet. A grower's private order is counted by its boxes, not as a pallet
const rows=()=>{const M=new Map(D.notes.map(n=>[n.no,n])),FR=new Map(D.lists.fridge.map(f=>[f.id,f.name]));return D.pallets.filter(p=>on(p.c)).flatMap(p=>{const n=p.note==null?null:M.get(p.note);
 return LN(p).map(l=>({id:p.private?'':p.id,c:p.c,out:p.note!=null,date:p.entry_date,month:p.entry_date.slice(0,7),grower:l.g||DASH,crop:NAME[p.c],v:l.v||DASH,s:l.s||DASH,q:l.q||'ללא',p:l.p||'ללא',cu:n?n.customer_name||DASH:STOCK,note:n?String(n.no):STOCK,ptype:p.pallet_type||DASH,no:p.private?DASH:p.pallet_no,mk:n?n.marketer||DASH:STOCK,ext:p.external_no||DASH,fr:FR.get(p.fridge_id)||NOFR,plot:plotN(l.plot)||DASH,b:l.b,w:l.w}))})};
// The same lines by their delivery note, on the date of the note
const sent=()=>{const M=new Map(D.notes.map(n=>[String(n.no),n]));return rows().filter(x=>x.out).map(x=>{const n=M.get(x.note);return n&&{...x,N:n,date:n.date,month:n.date.slice(0,7),kind:X.KNA[n.kind],driver:n.driver||DASH,transit:n.transit||DASH}}).filter(Boolean)};
const came=()=>D.intake.filter(x=>x.c==='d').flatMap(x=>{const L=x.lines?.length?x.lines:[{boxes:0,kg:num(x.weight_kg),pallets:num(x.bins)}],st=x.done?'הסתיים':X.sortOf(x)?'מוין':L.some(l=>D.sorted.has(l.id))?'מוין חלקית':'לא מוין';
 return L.map(l=>({c:'d',date:x.entry_date,month:x.entry_date.slice(0,7),grower:x.grower||DASH,note:String(x.no),v:l.variety||DASH,p:l.pack||'ללא',ptype:l.ptype||DASH,ext:l.ext||DASH,st,pl:num(l.pallets),b:num(l.boxes),w:num(l.kg)}))});
const ALL=t=>[['',t]],same=L=>L.map(x=>[x,x]);
const SCR={
 pal:{hash:'sum',n:'סיכום משטחים',rows,k:['grower','crop','v','s','q','p','date','month','cu','note','ptype','no','mk','ext','fr','plot'],f:['v','s','q','grower','cu','p','fr','mk'],crop:1,ok:()=>any('data')},
 ship:{hash:'ships',n:'סיכום משלוחים',rows:sent,k:['date','month','cu','note','kind','crop','v','s','q','p','grower','mk','driver','transit','ptype'],f:['cu','mk','grower','v','s','q','p','driver'],crop:1,notes:1,st:['kind','סוג תעודה',()=>[...ALL('כל הסוגים'),...same(Object.values(X.KNA))]],ok:()=>any('note')},
 in:{hash:'sumin',n:'סיכום קבלת תוצרת',rows:came,k:['grower','date','month','note','v','p','ptype','ext','st'],f:['grower','v','p','ptype'],notes:1,st:['st','מצב',()=>[...ALL('הכול'),...same(['לא מוין','מוין חלקית','מוין','הסתיים'])]],ok:()=>X.iq('v')}};
const show=(k,v)=>k==='date'?fmt(v):k==='month'?v.split('-').reverse().join('/'):v,cell=(k,v)=>FIXED.includes(v)?esc(v):k==='date'||k==='month'?show(k,v):K(v);
V.sum=()=>page('pal');V.ships=()=>page('ship');V.sumin=()=>page('in');
function page(s){scr=s;const P=SCR[s];if(!L_().length)return screen('sum'+s,()=>head(P.n)+`<section class="card">${none(any('sums','a')?'קודם מוסיפים סיכום ב<a href="#t/sums">טבלת סיכומים</a>.':'אין עדיין סיכומים')}</section>`);
 const R=P.rows();
 screen('sum'+s,()=>{const F=X.F(),S=cur();return head(P.n,'כותבים קוד או בוחרים מהרשימה, והטבלה מתעדכנת מיד')
  +`<section class="card noprint smf"><div class="flt"><div class="smc"><span>סיכום לפי</span><div><input id="smCode" type="text" inputmode="numeric" autocomplete="off" maxlength="5" aria-label="קוד הסיכום" value="${S.code}"><button type="button" id="smPick" aria-haspopup="dialog">${nameH(S.dims)}</button></div><b role="alert"></b></div>${range(!P.crop||!F.c||F.c==='d')}${P.st?flt(P.st[0],P.st[1],'select',P.st[2]()):flt('out','משטחים','select',[['','כל המשטחים'],['in','במלאי'],['out','נשלחו']])}</div>
   <div class="smg">${P.crop?flt('c','סוג תוצרת','select',[['','כל סוגי התוצרת'],...X.CR.filter(on).map(c=>[c,NAME[c]])]):''}${P.f.map(k=>flt(k,N[k],'select',[['',FN[k]],...uniq([...R.map(x=>x[k]),F[k]]).filter(v=>v&&v!==STOCK).sort((a,b)=>a.localeCompare(b,'he',{numeric:true})).map(v=>[v,v])])).join('')}${s==='ship'?`<div class="smsp">${flt('sp','תעודות לאותו יעד באותו יום','select',[['','בשורה אחת'],['1','להפריד']])}</div>`:''}</div>
   <div class="acts">${btn('clear','','נקה סינון')}${btn('xlsx','','ייצוא לאקסל')}${btn('print','','הדפסה')}</div></section><section class="card smo" id="out"></section>`},()=>out(R));
 $$('.smg select').forEach(s=>[...s.options].forEach(o=>{if(o.value&&!['c','sp'].includes(s.dataset.f)&&!FIXED.includes(o.value))o.dataset.keep=''}));
 // The season button belongs to dates only, so the filters are drawn again when the produce changes
 const c=$('[data-f=c]',main),was=c?.oninput;if(c)c.oninput=()=>{was();route();$('[data-f=c]',main)?.focus()};
 const i=$('#smCode'),bad=$('.smc [role=alert]');i.onfocus=()=>i.select();
 i.oninput=()=>{const v=i.value.replace(/\D/g,'');if(v!==i.value)i.value=v;const s=L_().find(x=>x.code===Number(v));bad.textContent=!v||s?'':'אין קוד כזה. מוצג עדיין הסיכום הקודם.';if(s){code[scr]=s.code;$('#smPick').innerHTML=nameH(s.dims);$('#out').innerHTML=out(R)}};
 i.onblur=()=>{if(i.isConnected){i.value=cur().code;bad.textContent=''}};$('#smPick').onclick=pick};
function out(R){const P=SCR[scr],F=X.F(),S=cur(),g=S.dims,FK=[...(P.st?[P.st[0]]:[]),...P.f],L=R.filter(x=>inR(x.date)&&(!F.c||x.c===F.c)&&(!F.out||(F.out==='out')===x.out)&&FK.every(k=>!F[k]||x[k]===F[k])),m=new Map(),sp=$('.smsp');if(sp)sp.hidden=S!==LIST;
 for(const x of L){const k=JSON.stringify(g.map(d=>x[d]));m.has(k)?m.get(k).push(x):m.set(k,[x])}
 const G=[...m.values()].sort((a,b)=>g.reduce((o,k)=>o||(k==='date'||k==='month'?b[0][k].localeCompare(a[0][k]):a[0][k].localeCompare(b[0][k],'he',{numeric:true})),0)),n=a=>scr==='in'?sum(a,x=>x.pl):new Set(a.map(x=>x.id).filter(Boolean)).size,t=a=>new Set(a.map(x=>x.note)).size,T=P.notes&&!g.includes('note'),b=a=>sum(a,x=>x.b),w=a=>sum(a,x=>x.w),all=w(L),pc=a=>all?w(a)/all*100:0,C=[...g.map(k=>N[k]),...(T?['תעודות']:[]),'משטחים','אריזות','משקל (ק״ג)','% מהמשקל'];
 X.sheet(['summary-'+P.hash+'-'+S.code,C,G.map(a=>[...g.map(k=>show(k,a[0][k])),...(T?[t(a)]:[]),n(a),Math.round(b(a)*100)/100,Math.round(w(a)*100)/100,Math.round(pc(a)*10)/10])]);
 const on_=[['c',NAME[F.c]],['out',{in:'במלאי',out:'נשלחו'}[F.out]],...FK.map(k=>[k,F[k]])].filter(x=>x[1]);
 return `<h2><span>סיכום לפי</span> ${nameH(g)}</h2><p class="mut">${F.from?`<span>מתאריך</span> ${fmt(F.from)} `:''}${F.to?`<span>עד תאריך</span> ${fmt(F.to)}`:''}${on_.map(([,v])=>' · '+(FIXED.includes(v)||v==='במלאי'||v==='נשלחו'?`<span>${esc(v)}</span>`:K(v))).join('')}</p>`
  +(G.length?S===LIST?list(L,n,b,w):table(C,G.map(a=>[...g.map((k,i)=>i?cell(k,a[0][k]):`<b>${cell(k,a[0][k])}</b>`),...(T?[nf(t(a))]:[]),nf(n(a)),nf(b(a)),`<b>${nf(w(a))}</b>`,nf(Math.round(pc(a)*10)/10)+'%'])):none('אין נתונים שמתאימים לסינון'))
  +`<div class="smt">${[['סה״כ שורות',S===LIST?groups(L).length:G.length],...(P.notes?[['סה״כ תעודות',t(L)]]:[]),['סה״כ משטחים',n(L)],['סה״כ אריזות',b(L)],['סה״כ משקל (ק״ג)',all]].map(([l,v])=>`<div><small>${l}</small><b>${nf(v)}</b></div>`).join('')}</div>`}

// The shipments list. The notes of one customer on one day are one line, unless the user asks for a line for every note
function groups(L){const m=new Map(),sp=X.F().sp;for(const x of L){const k=sp?x.note:x.date+'|'+x.cu;m.has(k)?m.get(k).push(x):m.set(k,[x])}return [...m.values()].map(a=>({a,n:[...new Set(a.map(x=>x.N))].sort((x,y)=>x.no-y.no)})).sort((x,y)=>y.n[0].date.localeCompare(x.n[0].date)||y.n[0].no-x.n[0].no)}
function list(L,n,b,w){const G=groups(L).map(o=>({...o,no:o.n.map(x=>x.no),cs:X.CR.filter(c=>o.a.some(x=>x.c===c)),q:o.n.filter(x=>X.full(x).some(p=>p.c!=='d'))})),W=[['נבדק ביופי של ירקות',X.EXT],...(any('price')?[['בדיקת מחירים',X.PRI]]:[])].filter(()=>G.some(o=>o.q.length)),C=[...LIST.dims.map(k=>N[k]),'משטחים','אריזות','משקל (ק״ג)',...W.map(x=>x[0])];
 X.sheet(['shipments',C,G.map(o=>[fmt(o.n[0].date),o.no.join(', '),o.a[0].cu,o.cs.map(c=>NAME[c]).join(' + '),n(o.a),b(o.a),Math.round(w(o.a)*100)/100,...W.map(x=>o.q.length?X.yes(o.q,x[1]):'')])]);
 return table([...C,'מייל',''],G.map(o=>{const g=X.growersOf(o.n);return [`<b>${fmt(o.n[0].date)}</b>`,o.no.join(', '),K(o.a[0].cu),o.cs.map(X.cr).join(' '),nf(n(o.a)),nf(b(o.a)),`<b>${nf(w(o.a))}</b>`,...W.map(x=>o.q.length?X.chk(o.q,x[1]):''),ymaMail.chip('ship',o.no,g),act(o.n.every(x=>X.noteCan(x,'e'))&&g.length&&btn('shipMail',o.no.join(','),X.MAIL))]}))}

// ---- The list to choose from. Enter takes the first one
function pick(){dlg.innerHTML=`<h2>לפי מה לסכם</h2><div class="smq"><label>חיפוש<input type="search" id="smQ" placeholder="קוד או מילה"></label>${any('sums')?'<a class="btn2" href="#t/sums">טבלת סיכומים</a>':''}<button type="button" class="sec" data-z>סגירה</button></div><div class="sml"></div>`;
 const q=$('#smQ',dlg),l=$('.sml',dlg),hit=()=>find(q.value),draw=()=>{const L=hit(),c=cur();l.innerHTML=L.length?L.map(x=>`<button type="button" data-k="${x.code}"${x===c?' aria-current="true"':''}><b>${x.code}</b><span>${nameH(x.dims)}</span></button>`).join(''):none('לא נמצא סיכום כזה')},take=k=>{code[scr]=k;dlg.close();route();$('#smPick')?.focus()};
 q.oninput=draw;q.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const x=hit()[0];if(x)take(x.code)};l.onclick=e=>{const b=e.target.closest('[data-k]');if(b)take(Number(b.dataset.k))};$('[data-z]',dlg).onclick=()=>dlg.close();$$('a',dlg).forEach(a=>a.onclick=()=>{tab=scr;dlg.close()});draw();if(!dlg.open)dlg.showModal();q.focus()}
const find=q=>{q=String(q||'').trim().toLowerCase();return L_().filter(x=>!q||String(x.code)===q||nameT(x.dims).toLowerCase().includes(q)||x.dims.map(k=>N[k]).join(' / ').includes(q))};

// ---- The table of summaries
let tab='pal';const tabs=()=>{const L=Object.keys(SCR).filter(k=>SCR[k].ok());return L.length?L:Object.keys(SCR)},tabNow=()=>{const L=tabs();return scr=L.includes(tab)?tab:L[0]};
V.sums=()=>{screen('tsums',()=>{const F=X.F();F.w=tabNow();return head('טבלת סיכומים','לכל מסך יש רשימת סיכומים וקודים משלו. הטבלה משותפת לכל המשתמשים.',any('sums','a')?btn('sumEdit','','+ הוספת סיכום',''):'')+`<section class="card flt noprint">${flt('w','של איזה מסך','select',tabs().map(k=>[k,SCR[k].n]))}${flt('q','חיפוש','search')}</section><section class="card" id="out"></section>`},()=>{tab=X.F().w;tabNow();const L=find(X.F().q);
 return L.length?`<p class="mut">${L.length} שורות</p>`+table(['קוד','לפי מה מסכמים',''],L.map(x=>[`<b>${x.code}</b>`,nameH(x.dims)+(x===LIST?' <span class="mut">רשימת המשלוחים, קבוע</span>':''),act(SCR[scr].ok()&&btn('sumShow',x.code,'הצגה'),x!==LIST&&any('sums','e')&&btn('sumEdit',x.id,'עריכה'),x!==LIST&&any('sums','d')&&btn('sumDel',x.id,'מחיקה'))])):none(L_().length?'לא נמצאו שורות':'אין עדיין סיכומים')})};
A.sumShow=k=>{code[scr]=Number(k);location.hash='#'+SCR[scr].hash};
A.sumEdit=id=>{const old=id?L_().find(x=>x.id===id):null;let d=old?[...old.dims]:[];
 dlg.innerHTML=`<h2>${old?'עריכת סיכום':'סיכום חדש'}</h2><form class="fg"><label>קוד<input name="code" type="number" min="1" max="99999" step="1" required value="${old?old.code:Math.max(0,...L_().map(x=>x.code))+1}"></label><div class="full"><b>לפי מה לסכם</b><p class="mut">לוחצים לפי הסדר שרוצים. לחיצה נוספת מורידה.</p><div class="row tabs smk"></div></div><div class="full note smn"></div><p class="full smx" role="alert"></p><div class="row full"><button>שמירה</button><button type="button" class="sec" data-x>ביטול</button></div></form>`;
 const f=$('form',dlg),k=$('.smk',dlg),bad=$('.smx',dlg),draw=()=>{k.innerHTML=SCR[scr].k.map(x=>{const i=d.indexOf(x);return `<button type="button" class="tb" data-k="${x}" aria-pressed="${i>=0}">${i<0?'':`<span>${i+1}.</span>&nbsp;`}<span>${N[x]}</span></button>`}).join('');$('.smn',dlg).innerHTML=`<span>כך ייראה השם:</span> <b>${d.length?nameH(d):'עוד לא נבחר'}</b>`};
 k.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const x=b.dataset.k;d=d.includes(x)?d.filter(y=>y!==x):[...d,x];bad.textContent='';draw();$(`[data-k="${x}"]`,k).focus()};$('[data-x]',dlg).onclick=()=>dlg.close();
 f.onsubmit=busy($('button:not([type])',f),async()=>{const c=Number(f.elements.code.value),O=L_().filter(x=>x!==old),same=O.find(x=>x.dims.join()===d.join()),no=!d.length?'צריך לבחור לפחות דבר אחד':O.some(x=>x.code===c)?'הקוד כבר תפוס':same?'כבר יש סיכום כזה, בקוד '+same.code:'';
  bad.textContent=no;if(no)return;const mine=old&&cur()===old;await put('pk_sums',old?.id,{code:c,dims:d,...(old?{}:{scr})});if(mine)code[scr]=c;await load();dlg.close();toast('נשמר');route()});
 draw();if(!dlg.open)dlg.showModal()};
A.sumDel=id=>{const x=id&&L_().find(y=>y.id===id);if(!x)return;
 dlg.innerHTML=`<h2>למחוק את הסיכום?</h2><p><b>${x.code} · ${nameH(x.dims)}</b></p><p>המשטחים והתעודות לא נמחקים, רק האפשרות לסכם כך.</p><div class="row"><button type="button" class="smdel" data-y>מחיקה</button><button type="button" class="sec" data-x>ביטול</button></div>`;
 $('[data-x]',dlg).onclick=()=>dlg.close();const y=$('[data-y]',dlg);y.onclick=busy(y,async()=>{const r=await run(db.from('pk_sums').delete().eq('id',id).select('id'));if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת');await load();dlg.close();toast('נמחק');route()});if(!dlg.open)dlg.showModal()};
};
