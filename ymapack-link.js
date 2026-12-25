// Packing house: which crops are active, and the linking table (טבלת קישור).
// A name is linked to a crop when that crop's own table holds an active row with it. Linking adds the row or makes it active again,
// and unlinking only makes it inactive, so pallets that already use the name stay as they are.
window.ymaPackLink=function(X){'use strict';
const {A,V,D,NAME,CR,$,$$,main,dlg,busy,toast,esc,num,K,crops,can,put,route,load,head,table,none,screen,on,MT,FIX,me}=X;
const KIND=[['variety','תוצרת / זן','תוצרת / זנים'],['size','גודל','גדלים'],['quality','איכות','איכויות'],['growers','מגדל','מגדלים'],['pack','אריזה','אריזות']],norm=s=>String(s||'').trim().toLowerCase();
let tab='all',kind='variety',name='',sel=null;
const kinds=()=>KIND.filter(([k])=>CR.some(c=>can(k,'v',c)));
// The rows of a name in one crop. A fixed watermelon value counts as linked until it is switched off here
const rowsOf=(k,n,c)=>D.lists[k].filter(x=>x.c===c&&norm(x.name)===norm(n));
const fixed=(k,n,c)=>c==='m'&&(FIX[k]||[]).some(x=>norm(x)===norm(n))&&!(k==='growers'&&D.lists.growers.some(x=>x.c==='m'));
const linked=(k,n,c)=>{const R=rowsOf(k,n,c);return R.length?R.some(x=>x.active):fixed(k,n,c)};
const all=k=>{const m=new Map();for(const x of D.lists[k])if(can(k,'v',x.c)&&!m.has(norm(x.name)))m.set(norm(x.name),x.name.trim());if(can(k,'v','m'))for(const n of FIX[k]||[])if(fixed(k,n,'m')&&!m.has(norm(n)))m.set(norm(n),n);return [...m.values()].sort((a,b)=>a.localeCompare(b,'he',{numeric:true}))};
const may=(k,n,c)=>{const R=rowsOf(k,n,c);return can(k,R.length?'e':'a',c)};
const keepRow=(k,c,r)=>{const f=k==='growers'?'name':c==='m'?MT[k][1]:'name',x={...r,c,name:r[f],info:r.description_long??r.info??null},L=D.lists[k],i=L.findIndex(y=>y.id===x.id);if(i<0)L.push(x);else L[i]=x};
async function link(k,n,c,to){const R=rowsOf(k,n,c),tbl=k==='growers'?(c==='m'?'growers':'yg_growers'):c==='m'?MT[k][0]:'yg_lists';
 if(R.length){for(const x of to?(R.some(y=>y.active)?[]:R.slice(0,1)):R.filter(y=>y.active))keepRow(k,c,await put(tbl,x.id,{active:to}));return}
 // A new row takes the details of the same name in another crop
 const s=D.lists[k].find(x=>norm(x.name)===norm(n))||{},o={active:to};
 if(k==='growers'){for(const f of ['code','phone','email','contact_name','address','notes'])o[f]=s[f]??null;o.organic=!!s.organic;o.name=n;if(c!=='m')o.crop=c}
 else{o.code=Math.max(0,...D.lists[k].filter(x=>x.c===c).map(x=>num(x.code)))+1;if(k==='pack'){o.tare_kg=s.tare_kg??null;if(c!=='m')o.fill_kg=s.fill_kg??null;o.per_pallet=s.per_pallet??null;o.items=s.items||[];o.product_kind=s.product_kind??null}
  if(c==='m'){o[MT[k][1]]=n;o.description_long=s.info??null;if(k==='variety')o.produce=NAME.m}else{o.name=n;o.info=s.info??null;o.kind=k;o.crop=c}}
 keepRow(k,c,await put(tbl,null,o))}
const cell=(k,n,c)=>{const a=on(c),l=linked(k,n,c);return `<button type="button" class="lk ${c}" data-lk="${esc(JSON.stringify([k,n,c]))}" aria-pressed="${a&&l}" aria-label="${esc(n+', '+NAME[c])}"${a&&may(k,n,c)?'':' disabled'}>${a?l?'✓ מקושר':'לא מקושר':'לא פעיל'}</button>`};
const sw=c=>{const a=on(c),adm=me().role==='admin';return `<div class="cu ${c}${a?'':' off'}"><b>${NAME[c]}</b>${adm?`<button type="button" class="sw" role="switch" data-sw="${c}" aria-checked="${a}" aria-label="${NAME[c]}">${a?'פעיל':'לא פעיל'}<i></i></button>`:`<span>${a?'פעיל':'לא פעיל'}</span>`}</div>`};
const list=()=>{const Q=kinds().filter(([k])=>tab==='all'||k===tab),q=norm(X.F().q),L=Q.flatMap(([k,one])=>all(k).filter(n=>!q||norm(n).includes(q)).map(n=>[k,one,n])),C=CR.filter(c=>Q.some(([k])=>can(k,'v',c)));
 return L.length?table(['שם','סוג',...C.map(c=>NAME[c])],L.map(([k,one,n])=>[`<b>${K(n)}</b><small class="mut lkk">${one}</small>`,one,...C.map(c=>can(k,'v',c)?cell(k,n,c):'')])):none('אין עדיין רשומות')};
V.link=()=>{const Q=kinds(),W=Q.filter(([k])=>crops(k,'a').length),add=W.some(([k])=>k===kind)?kind:W[0]?.[0];if(add)kind=add;const cs=add?crops(add,'a'):[];if(!sel)sel=new Set(cs.length===1?cs:[]);
 screen('link',()=>head('טבלת קישור','כל שורה נרשמת פעם אחת. לוחצים על הגידולים שהיא שייכת אליהם, ואפשר לסמן כמה יחד.')
 +`<section class="card"><h2>אילו גידולים פעילים</h2><p class="mut">גידול לא פעיל נעלם מכל המסכים של בית האריזה, ואי אפשר לדווח עליו. מה שכבר נרשם נשמר, וחוזר כשמפעילים אותו שוב.</p><div class="cus">${CR.map(sw).join('')}</div>${me().role==='admin'?'':'<p class="mut ht">רק מנהל ראשי יכול להפעיל או לכבות גידול</p>'}</section>`
 +(add?`<section class="card noprint"><h2>הוספת שורה</h2><form class="lka"><label>מה מוסיפים<select name="k">${W.map(([k,o])=>`<option value="${k}"${k===add?' selected':''}>${o}</option>`).join('')}</select></label><label class="nm">שם<input name="n" maxlength="80" required value="${esc(name)}"></label><div class="wh" role="group" aria-label="לאילו גידולים?">${cs.map(c=>`<button type="button" class="${c}" data-sel="${c}" aria-pressed="${sel.has(c)}">${NAME[c]}</button>`).join('')}</div><button>+ הוספה</button></form></section>`:'')
 +`<section class="card"><div class="row tabs noprint">${[['all','','הכול'],...Q].map(([k,,n])=>`<button type="button" class="tb" data-tab="${k}" aria-pressed="${k===tab}">${n}</button>`).join('')}</div><label class="lkq noprint">חיפוש<input data-f="q" type="search" value="${esc(X.F().q||'')}"></label><div id="out" class="lkt"></div></section>`,list);
 $$('[data-tab]',main).forEach(b=>b.onclick=()=>{tab=b.dataset.tab;if(W.some(([k])=>k===tab))kind=tab;route()});
 $$('[data-sel]',main).forEach(b=>b.onclick=()=>{const c=b.dataset.sel;sel.has(c)?sel.delete(c):sel.add(c);b.setAttribute('aria-pressed',sel.has(c))});
 $$('[data-sw]',main).forEach(b=>b.onclick=busy(b,()=>flip(b.dataset.sw)));
 const f=$('.lka',main);if(f){f.elements.n.oninput=e=>{name=e.target.value};f.elements.k.onchange=e=>{kind=e.target.value;route()};
  f.onsubmit=busy($('button:not([type])',f),async()=>{const n=name.trim(),to=cs.filter(c=>sel.has(c));if(!n)throw new Error('חסר שם');if(!to.length)throw new Error('צריך לבחור לפחות גידול אחד');if(to.every(c=>linked(add,n,c)))throw new Error('השורה הזאת כבר קיימת ומקושרת');for(const c of to){if(!may(add,n,c))throw new Error('אין לך הרשאה לפעולה הזאת');if(!linked(add,n,c))await link(add,n,c,true)}name='';toast('נשמר');route()})}};
document.addEventListener('click',e=>{const b=e.target.closest('main [data-lk]');if(!b||b.disabled)return;const [k,n,c]=JSON.parse(b.dataset.lk);busy(b,async()=>{const to=!linked(k,n,c);await link(k,n,c,to);toast('נשמר');const o=$('#out');if(b.isConnected&&o){const L=JSON.stringify([k,n,c]);o.innerHTML=list();$$('[data-lk]',o).find(x=>x.dataset.lk===L)?.focus()}})()});
// Turning a crop off hides it from everybody, so pallets that did not leave yet are mentioned first
async function flip(c){const a=on(c),go=async()=>{await put('pk_settings',1,{crops:{...X.crOn(),[c]:!a}});await load();toast(a?'הגידול כובה':'הגידול הופעל');route()};
 const left=a?D.pallets.filter(p=>p.c===c&&p.note==null).length:0;if(!left)return go();
 dlg.innerHTML=`<h2>לכבות את הגידול ${NAME[c]}?</h2><p>משטחים שעוד לא יצאו: <b>${left}</b></p><p>הם יוסתרו עד שמפעילים את הגידול שוב.</p><div class="row"><button type="button" data-y>לכבות בכל זאת</button><button type="button" class="sec" data-n>ביטול</button></div>`;$('[data-n]',dlg).onclick=()=>dlg.close();const y=$('[data-y]',dlg);y.onclick=busy(y,async()=>{await go();dlg.close()});dlg.showModal()}
return {can:()=>kinds().length>0}};
