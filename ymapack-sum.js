// Packing house: pallet summary by code (סיכום משטחים) and the table of its summaries (טבלת סיכומים, pk_sums).
// A summary is a code and an ordered list of what to sum by. The table is shared by all users; its permissions are those of the small tables (pk_lists).
window.ymaPackSum=function(X){'use strict';
const {A,V,D,NAME,on,$,$$,main,dlg,busy,toast,esc,num,nf,sum,fmt,K,uniq,head,btn,act,table,none,flt,range,inR,screen,any,put,run,db,load,route,LN,plotN}=X;
const N={grower:'מגדל',crop:'תוצרת',v:'זן',s:'גודל',q:'איכות',p:'אריזה',date:'תאריך',month:'חודש',cu:'יעד',note:'תעודה',ptype:'סוג משטח',no:'משטח',mk:'משווק',ext:'מספר חיצוני',fr:'מקרר',plot:'חלקה'},STOCK='עוד במלאי',DASH='לא נרשם',NOFR='בלי מקרר',FIXED=[STOCK,DASH,NOFR,'ללא',...Object.values(NAME)];
// The parts of a name are translated one by one
const tr=s=>(window.ymaTr||(x=>x))(s),nameH=d=>d.map(k=>`<span>${N[k]}</span>`).join(' / '),nameT=d=>d.map(k=>tr(N[k])).join(' / '),L_=()=>D.sums;
X.sumName=d=>nameT(d);
let code=null;const cur=()=>L_().find(x=>x.code===code)||L_().find(x=>x.code===11)||L_()[0];
const FL=[['v','זן','כל הזנים'],['s','גודל','כל הגדלים'],['q','איכות','כל האיכויות'],['grower','מגדל','כל המגדלים'],['cu','יעד','כל היעדים'],['p','אריזה','כל האריזות'],['fr','מקרר','כל המקררים'],['mk','משווק','כל המשווקים']];
// One line for every size, quality and package on a pallet. A grower's private order is counted by its boxes, not as a pallet
const rows=()=>{const M=new Map(D.notes.map(n=>[n.no,n])),FR=new Map(D.lists.fridge.map(f=>[f.id,f.name]));return D.pallets.filter(p=>on(p.c)).flatMap(p=>{const n=p.note==null?null:M.get(p.note);
 return LN(p).map(l=>({id:p.private?'':p.id,c:p.c,out:p.note!=null,date:p.entry_date,month:p.entry_date.slice(0,7),grower:l.g||DASH,crop:NAME[p.c],v:l.v||DASH,s:l.s||DASH,q:l.q||'ללא',p:l.p||'ללא',cu:n?n.customer_name||DASH:STOCK,note:n?String(n.no):STOCK,ptype:p.pallet_type||DASH,no:p.private?DASH:p.pallet_no,mk:n?n.marketer||DASH:STOCK,ext:p.external_no||DASH,fr:FR.get(p.fridge_id)||NOFR,plot:plotN(l.plot)||DASH,b:l.b,w:l.w}))})};
const show=(k,v)=>k==='date'?fmt(v):k==='month'?v.split('-').reverse().join('/'):v,cell=(k,v)=>FIXED.includes(v)?esc(v):k==='date'||k==='month'?show(k,v):K(v);
V.sum=()=>{if(!L_().length)return screen('sum',()=>head('סיכום משטחים')+`<section class="card">${none(any('sums','a')?'קודם מוסיפים סיכום ב<a href="#t/sums">טבלת סיכומים</a>.':'אין עדיין סיכומים')}</section>`);
 const R=rows();
 screen('sum',()=>{const F=X.F(),S=cur();return head('סיכום משטחים','כותבים קוד או בוחרים מהרשימה, והטבלה מתעדכנת מיד')
  +`<section class="card noprint smf"><div class="flt"><div class="smc"><span>סיכום לפי</span><div><input id="smCode" type="text" inputmode="numeric" autocomplete="off" maxlength="5" aria-label="קוד הסיכום" value="${S.code}"><button type="button" id="smPick" aria-haspopup="dialog">${nameH(S.dims)}</button></div><b role="alert"></b></div>${range(!F.c||F.c==='d')}${flt('st','משטחים','select',[['','כל המשטחים'],['in','במלאי'],['out','נשלחו']])}</div>
   <div class="smg">${flt('c','סוג תוצרת','select',[['','כל סוגי התוצרת'],...X.CR.filter(on).map(c=>[c,NAME[c]])])}${FL.map(([k,l,a])=>flt(k,l,'select',[['',a],...uniq([...R.map(x=>x[k]),F[k]]).filter(v=>v&&v!==STOCK).sort((a,b)=>a.localeCompare(b,'he',{numeric:true})).map(v=>[v,v])])).join('')}</div>
   <div class="acts">${btn('clear','','נקה סינון')}${btn('xlsx','','ייצוא לאקסל')}${btn('print','','הדפסה')}</div></section><section class="card smo" id="out"></section>`},()=>out(R));
 $$('.smg select').forEach(s=>[...s.options].forEach(o=>{if(o.value&&s.dataset.f!=='c'&&!FIXED.includes(o.value))o.dataset.keep=''}));
 // The season button belongs to dates only, so the filters are drawn again when the produce changes
 const c=$('[data-f=c]',main),was=c.oninput;c.oninput=()=>{was();route();$('[data-f=c]',main)?.focus()};
 const i=$('#smCode'),bad=$('.smc [role=alert]');i.onfocus=()=>i.select();
 i.oninput=()=>{const v=i.value.replace(/\D/g,'');if(v!==i.value)i.value=v;const s=L_().find(x=>x.code===Number(v));bad.textContent=!v||s?'':'אין קוד כזה. מוצג עדיין הסיכום הקודם.';if(s){code=s.code;$('#smPick').innerHTML=nameH(s.dims);$('#out').innerHTML=out(R)}};
 i.onblur=()=>{if(i.isConnected){i.value=cur().code;bad.textContent=''}};$('#smPick').onclick=pick};
function out(R){const F=X.F(),S=cur(),g=S.dims,L=R.filter(x=>inR(x.date)&&(!F.c||x.c===F.c)&&(!F.st||(F.st==='out')===x.out)&&FL.every(([k])=>!F[k]||x[k]===F[k])),m=new Map();
 for(const x of L){const k=JSON.stringify(g.map(d=>x[d]));m.has(k)?m.get(k).push(x):m.set(k,[x])}
 const G=[...m.values()].sort((a,b)=>g.reduce((o,k)=>o||(k==='date'||k==='month'?b[0][k].localeCompare(a[0][k]):a[0][k].localeCompare(b[0][k],'he',{numeric:true})),0)),n=a=>new Set(a.map(x=>x.id).filter(Boolean)).size,b=a=>sum(a,x=>x.b),w=a=>sum(a,x=>x.w),all=w(L),pc=a=>all?w(a)/all*100:0,C=[...g.map(k=>N[k]),'משטחים','אריזות','משקל (ק״ג)','% מהמשקל'];
 X.sheet(['summary-'+S.code,C,G.map(a=>[...g.map(k=>show(k,a[0][k])),n(a),Math.round(b(a)*100)/100,Math.round(w(a)*100)/100,Math.round(pc(a)*10)/10])]);
 const on_=[['c',NAME[F.c]],['st',{in:'במלאי',out:'נשלחו'}[F.st]],...FL.map(([k])=>[k,F[k]])].filter(x=>x[1]);
 return `<h2><span>סיכום לפי</span> ${nameH(g)}</h2><p class="mut">${F.from?`<span>מתאריך</span> ${fmt(F.from)} `:''}${F.to?`<span>עד תאריך</span> ${fmt(F.to)}`:''}${on_.map(([,v])=>' · '+(FIXED.includes(v)||v==='במלאי'||v==='נשלחו'?`<span>${esc(v)}</span>`:K(v))).join('')}</p>`
  +(G.length?table(C,G.map(a=>[...g.map((k,i)=>i?cell(k,a[0][k]):`<b>${cell(k,a[0][k])}</b>`),nf(n(a)),nf(b(a)),`<b>${nf(w(a))}</b>`,nf(Math.round(pc(a)*10)/10)+'%'])):none('אין משטחים שמתאימים לסינון'))
  +`<div class="smt">${[['סה״כ שורות',G.length],['סה״כ משטחים',n(L)],['סה״כ אריזות',b(L)],['סה״כ משקל (ק״ג)',all]].map(([l,v])=>`<div><small>${l}</small><b>${nf(v)}</b></div>`).join('')}</div>`}

// ---- The list to choose from. Enter takes the first one
function pick(){dlg.innerHTML=`<h2>לפי מה לסכם</h2><div class="smq"><label>חיפוש<input type="search" id="smQ" placeholder="קוד או מילה"></label>${any('sums')?'<a class="btn2" href="#t/sums">טבלת סיכומים</a>':''}<button type="button" class="sec" data-z>סגירה</button></div><div class="sml"></div>`;
 const q=$('#smQ',dlg),l=$('.sml',dlg),hit=()=>find(q.value),draw=()=>{const L=hit(),c=cur();l.innerHTML=L.length?L.map(x=>`<button type="button" data-k="${x.code}"${x===c?' aria-current="true"':''}><b>${x.code}</b><span>${nameH(x.dims)}</span></button>`).join(''):none('לא נמצא סיכום כזה')},take=k=>{code=k;dlg.close();route();$('#smPick')?.focus()};
 q.oninput=draw;q.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const x=hit()[0];if(x)take(x.code)};l.onclick=e=>{const b=e.target.closest('[data-k]');if(b)take(Number(b.dataset.k))};$('[data-z]',dlg).onclick=()=>dlg.close();$$('a',dlg).forEach(a=>a.onclick=()=>dlg.close());draw();if(!dlg.open)dlg.showModal();q.focus()}
const find=q=>{q=String(q||'').trim().toLowerCase();return L_().filter(x=>!q||String(x.code)===q||nameT(x.dims).toLowerCase().includes(q)||x.dims.map(k=>N[k]).join(' / ').includes(q))};

// ---- The table of summaries
V.sums=()=>screen('tsums',()=>head('טבלת סיכומים','הסיכומים שאפשר לבחור במסך סיכום משטחים. הטבלה משותפת לכל המשתמשים.',any('sums','a')?btn('sumEdit','','+ הוספת סיכום',''):'')+`<section class="card flt noprint">${flt('q','חיפוש','search')}</section><section class="card" id="out"></section>`,()=>{const L=find(X.F().q);
 return L.length?`<p class="mut">${L.length} שורות</p>`+table(['קוד','לפי מה מסכמים',''],L.map(x=>[`<b>${x.code}</b>`,nameH(x.dims),act(any('data')&&btn('sumShow',x.code,'הצגה'),any('sums','e')&&btn('sumEdit',x.id,'עריכה'),any('sums','d')&&btn('sumDel',x.id,'מחיקה'))])):none(L_().length?'לא נמצאו שורות':'אין עדיין סיכומים')});
A.sumShow=k=>{code=Number(k);location.hash='#sum'};
A.sumEdit=id=>{const old=L_().find(x=>x.id===id);let d=old?[...old.dims]:[];
 dlg.innerHTML=`<h2>${old?'עריכת סיכום':'סיכום חדש'}</h2><form class="fg"><label>קוד<input name="code" type="number" min="1" max="99999" step="1" required value="${old?old.code:Math.max(0,...L_().map(x=>x.code))+1}"></label><div class="full"><b>לפי מה לסכם</b><p class="mut">לוחצים לפי הסדר שרוצים. לחיצה נוספת מורידה.</p><div class="row tabs smk"></div></div><div class="full note smn"></div><p class="full smx" role="alert"></p><div class="row full"><button>שמירה</button><button type="button" class="sec" data-x>ביטול</button></div></form>`;
 const f=$('form',dlg),k=$('.smk',dlg),bad=$('.smx',dlg),draw=()=>{k.innerHTML=Object.keys(N).map(x=>{const i=d.indexOf(x);return `<button type="button" class="tb" data-k="${x}" aria-pressed="${i>=0}">${i<0?'':`<span>${i+1}.</span>&nbsp;`}<span>${N[x]}</span></button>`}).join('');$('.smn',dlg).innerHTML=`<span>כך ייראה השם:</span> <b>${d.length?nameH(d):'עוד לא נבחר'}</b>`};
 k.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const x=b.dataset.k;d=d.includes(x)?d.filter(y=>y!==x):[...d,x];bad.textContent='';draw();$(`[data-k="${x}"]`,k).focus()};$('[data-x]',dlg).onclick=()=>dlg.close();
 f.onsubmit=busy($('button:not([type])',f),async()=>{const c=Number(f.elements.code.value),O=L_().filter(x=>x!==old),same=O.find(x=>x.dims.join()===d.join()),no=!d.length?'צריך לבחור לפחות דבר אחד':O.some(x=>x.code===c)?'הקוד כבר תפוס':same?'כבר יש סיכום כזה, בקוד '+same.code:'';
  bad.textContent=no;if(no)return;const mine=old&&cur()===old;await put('pk_sums',old?.id,{code:c,dims:d});if(mine)code=c;await load();dlg.close();toast('נשמר');route()});
 draw();if(!dlg.open)dlg.showModal()};
A.sumDel=id=>{const x=L_().find(y=>y.id===id);if(!x)return;
 dlg.innerHTML=`<h2>למחוק את הסיכום?</h2><p><b>${x.code} · ${nameH(x.dims)}</b></p><p>המשטחים והתעודות לא נמחקים, רק האפשרות לסכם כך.</p><div class="row"><button type="button" class="smdel" data-y>מחיקה</button><button type="button" class="sec" data-x>ביטול</button></div>`;
 $('[data-x]',dlg).onclick=()=>dlg.close();const y=$('[data-y]',dlg);y.onclick=busy(y,async()=>{const r=await run(db.from('pk_sums').delete().eq('id',id).select('id'));if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת');await load();dlg.close();toast('נמחק');route()});if(!dlg.open)dlg.showModal()};
};
