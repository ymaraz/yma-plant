// Packing house: missing data (נתונים להשלמה). Everything the tables lack is filled here in one list: empty weights, minimums and mail addresses.
// A line that does not need the value is marked, and is kept in pk_skips. YmaReport counts the same lines (ymareport-check.js).
window.ymaPackMissing=function(X,T_){'use strict';
const {lines,tbl}=T_;
const {A,V,D,$,$$,main,dlg,db,run,put,K,esc,num,head,btn,none,toast,busy,load,route,can,any}=X;
const live=x=>x.rows.filter(r=>r.active),pack=k=>()=>lines('pack').filter(x=>x.active&&x.product_kind===k),noTare=x=>live(x).every(r=>r.tare_kg==null),editP=k=>x=>live(x).some(r=>can(k,'e',r.c));
const rowsP=(k,f)=>async(x,v)=>{for(const r of live(x))if(r[f]==null||r[f]==='')if(can(k,'e',r.c))await put(tbl(k,r.c),r.id,{[f]:v})};
// t: caption, s: why it matters, k: the mark in pk_skips, L: the lines, no: is it missing, ok: may this user fill it
const TY={
 lid:{t:'מכסים בלי משקל ריק',s:'משפיע על הנטו של המשטח',h:'משקל ריק (ק״ג)',k:'tare',see:()=>any('pack'),L:pack('מכסה'),no:noTare,ok:editP('pack'),save:rowsP('pack','tare_kg')},
 bot:{t:'תחתיות בלי משקל ריק',s:'משפיע על הנטו של המשטח',h:'משקל ריק (ק״ג)',k:'tare',see:()=>any('pack'),L:pack('תחתית'),no:noTare,ok:editP('pack'),save:rowsP('pack','tare_kg')},
 item:{t:'פריטים בלי מינימום במלאי',s:'מדבקות, מאסטרים ועוד',h:'מינימום במלאי',k:'min',see:()=>any('item'),L:()=>D.lists.item.filter(x=>x.active),no:x=>x.min_stock==null,ok:()=>any('item','e'),save:(x,v)=>put('pk_items',x.id,{min_stock:v})},
 mail:{t:'מגדלים בלי מייל',s:'אי אפשר לשלוח להם תעודות',h:'מייל',k:'mail',mail:1,see:()=>any('growers'),L:()=>lines('growers').filter(x=>x.active),no:x=>!live(x).some(r=>(r.email||'').trim()),ok:editP('growers'),save:rowsP('growers','email')}};
const ids=x=>x.rows?x.rows.map(r=>r.id):[x.id],off=(o,x)=>ids(x).some(i=>D.skips.has(o.k+i)),miss=o=>o.L().filter(o.no),keys=()=>Object.keys(TY).filter(k=>TY[k].see());
let tab='',q='',marked=false;const typed=new Map(),key=x=>tab+'|'+x.id;
const shown=o=>{const s=q.trim().toLowerCase();return miss(o).filter(x=>off(o,x)===marked&&(!s||[x.codes??x.code,x.name].join(' ').toLowerCase().includes(s)))};
V.missing=()=>{const N=keys();if(!N.includes(tab))tab=N.find(k=>miss(TY[k]).some(x=>!off(TY[k],x)))||N[0];
 main.innerHTML=head('נתונים להשלמה','ממלאים ישר בשורה, ו-Enter עובר לשורה הבאה. מה שנשמר יורד מהרשימה.')+`<div class="ms noprint">${N.map(k=>`<button type="button" data-a="msTab" data-id="${k}" aria-pressed="${k===tab}"><b>${miss(TY[k]).filter(x=>!off(TY[k],x)).length}</b><span>${TY[k].t}</span><small>${TY[k].s}</small></button>`).join('')}</div><section class="card" id="msl"></section>`;list()};
function list(){const o=TY[tab],L=shown(o),n=miss(o).filter(x=>off(o,x)).length,E=!marked&&L.some(o.ok),tp=o.mail?'type="email" maxlength="120" dir="ltr"':'type="number" min="0" step="any" inputmode="decimal"';
 $('#msl').innerHTML=`<h2>${o.t}</h2><div class="flt noprint" style="margin-bottom:12px"><label>חיפוש<input type="search" id="msq" value="${esc(q)}"></label>${E&&!o.mail?`<label><span>אותו ערך לכל השורות שמוצגות</span><input id="msv" ${tp}></label><div class="acts">${btn('msAll','','מילוי')}</div>`:''}${n||marked?`<div class="acts">${btn('msOff','',marked?'חזרה למה שחסר':`<span>סומן לא נדרש</span> (${n})`)}</div>`:''}</div>`
 +(L.length?`<div class="scroll"><table class="gt" data-nosort><thead><tr><th>קוד</th><th>שם</th><th>${marked?'':o.h}</th><th></th></tr></thead><tbody>${L.map(x=>`<tr><td>${K(String(x.codes??x.code??''))}</td><td><b>${K(x.name)}</b></td><td>${!marked&&o.ok(x)?`<input class="msi" data-msi="${x.id}" ${tp} aria-label="${o.h}, ${esc(x.name)}" value="${esc(typed.get(key(x))??'')}">`:''}</td><td>${o.ok(x)?marked?btn('msNeed',x.id,'החזרה לרשימה'):`<label class="ck"><input type="checkbox" data-ms="${x.id}">לא נדרש</label>`:''}</td></tr>`).join('')}</tbody></table></div>${E?`<div class="row noprint msb"><button type="button" data-a="msSave" data-id="">שמירת מה שמילאתי</button><span class="mut" id="msn"></span></div>`:''}`:none(marked?'אין שורות שסומנו':q?'לא נמצאו שורות':'הכול מלא'));
 $('#msq').oninput=e=>{q=e.target.value;list();const i=$('#msq');i.focus();i.setSelectionRange(q.length,q.length)};count()}
const count=()=>{const e=$('#msn'),n=[...typed].filter(([k,v])=>k.startsWith(tab+'|')&&v!=='').length;if(e)e.innerHTML=n?`<span>ממתינות לשמירה:</span> ${n}`:''};
main.addEventListener('input',e=>{const i=e.target.dataset?.msi;if(!i)return;typed.set(tab+'|'+i,e.target.value.trim());count()});
main.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing||!e.target.dataset?.msi)return;e.preventDefault();const L=$$('[data-msi]'),n=L[L.indexOf(e.target)+1];n?(n.focus(),n.select()):$('[data-a=msSave]')?.focus()});
main.addEventListener('change',e=>{const i=e.target.dataset?.ms;if(i)busy(e.target,()=>skip(i,true))()});
async function skip(i,on){const o=TY[tab],x=miss(o).find(y=>y.id===i);if(!x)return;await run(on?db.from('pk_skips').insert(ids(x).map(r=>({k:o.k,row_id:r}))):db.from('pk_skips').delete().eq('k',o.k).in('row_id',ids(x)));for(const r of ids(x))on?D.skips.add(o.k+r):D.skips.delete(o.k+r);typed.delete(tab+'|'+i);const y=scrollY;route();scrollTo(0,y);toast(on?'סומן לא נדרש':'חזר לרשימה')}
A.msTab=k=>{tab=k;q='';marked=false;route()};A.msOff=()=>{marked=!marked;list()};A.msNeed=i=>skip(i,false);
A.msAll=()=>{const e=$('#msv'),v=e.value.trim();if(v===''||!e.checkValidity())throw new Error('צריך לרשום ערך');let n=0;for(const i of $$('[data-msi]'))if(!i.value){i.value=v;typed.set(tab+'|'+i.dataset.msi,v);n++}count();if(!n)throw new Error('אין שורות ריקות')};
A.msSave=async()=>{const o=TY[tab],W=miss(o).map(x=>[x,typed.get(tab+'|'+x.id)]).filter(([,v])=>v!=null&&v!=='');if(!W.length)throw new Error('עוד לא מולאו שורות');
 const v=s=>o.mail?s:Number(s);for(const [x,s] of W)if(o.mail?!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(s):!(Number(s)>=0))throw new Error((o.mail?'כתובת מייל לא תקינה: ':'ערך לא תקין: ')+x.name);
 let n=0;try{for(const [x,s] of W){await o.save(x,v(s));typed.delete(tab+'|'+x.id);n++}q=''}finally{await load();const y=scrollY;route();scrollTo(0,y)}toast('נשמר')};
addEventListener('beforeunload',e=>{if([...typed.values()].some(v=>v!==''))e.preventDefault()});
return {can:()=>keys().length>0}};
