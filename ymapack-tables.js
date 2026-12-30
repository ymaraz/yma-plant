// Packing house: the tables (טבלאות). Growers and packages are one line for all the crops they belong to, and sizes and qualities are one table.
// In the database there is a row for each crop (and for a size and a quality), so the lists of every screen stay per crop; saving a line here writes all its rows.
window.ymaPackTables=function(X){'use strict';
const {A,V,D,NAME,CR,$,$$,main,dlg,toast,esc,num,K,chip,cr,head,btn,act,table,none,OUT,bar,flt,inC,on,screen,form,crops,can,any,first,put,run,db,sure,load,route,uniq,IT,MT,go}=X;
const norm=s=>String(s??'').trim().toLowerCase(),nf3=v=>num(v).toLocaleString('he-IL',{maximumFractionDigits:4});
const KINDS=['תחתית','מאסטר','מכסה','מדבקה','משטח','ארגז'],DEST=['שוק מקומי','יצוא','אחסנה זמנית'],SQ={size:'גודל',quality:'איכות',both:'גודל ואיכות'},ORG=x=>x.organic?'אורגני':'קונבנציונלי',sqOf=u=>u.ks.length>1?'both':u.ks[0],ST='פעיל / לא פעיל',st=x=>x.active!==false?'פעיל':'לא פעיל';
const o_=(a,b)=>(b!=null?[['',b]]:[]).concat(a.map(x=>[x,x])),AF=['active',ST,'select',0,[['true','פעיל'],['false','לא פעיל']]],PF=[['phone','טלפון','text',0,null,40],['email','מייל','email',0,null,120],['contact_name','איש קשר','text'],['address','כתובת','text']],NT=['notes','הערה','text'],LF=n=>[['code','קוד','cod'],['name',n,'text',1,null,80],['info','תאור מורחב','text',0,null,300]],PK=['product_kind','סוג מוצר','select',0,o_(KINDS,'לא נבחר')],MIN=['min_stock','מינימום במלאי','dec'];
// Tables shared by all crops
const SH={customers:'customers',fridge:'pk_fridges',item:'pk_items',supplier:'pk_suppliers',marketer:'pk_marketers'};
// Lines made of several rows, and the lists they come from
const MG={growers:['growers'],pack:['pack'],size:['size','quality']};
// Title, form fields
const T={
 growers:['טבלת מגדלים',()=>[['code','קוד','text',0,null,20],['name','שם המגדל','text',1,null,80],['organic','סוג גידול','select',1,[['false','קונבנציונלי'],['true','אורגני']]],...PF,NT,AF]],
 customers:['טבלת לקוחות',()=>[['code','קוד','cod'],['name','שם לקוח','text',1,null,120],['destination','יעד','select',0,o_(DEST,'ללא')],['agent','משווק','list',0,uniq([...D.lists.marketer.filter(x=>x.active).map(x=>x.name),...D.customers.map(x=>x.agent)]),80],['linked_customer','לקוח מקושר','list',0,D.customers.map(x=>x.name),120],['customer_group','קבוצה','text',0,null,80],...PF,['tax_id','ח.פ. / ע.מ.','text'],NT,AF]],
 marketer:['טבלת משווקים',()=>[['code','קוד','int'],['name','שם משווק','text',1,null,80],['phone','טלפון','text',0,null,40],['email','מייל','email',0,null,120],NT,AF]],
 supplier:['טבלת ספקים',()=>[['code','מספר כרטיס','int'],['name','שם ספק','text',1,null,80],['town','ישוב','text',0,null,80],['phone','טלפון','text',0,null,40],['mobile','טלפון נייד','text',0,null,40],['email','מייל','email',0,null,120],NT,AF]],
 variety:['טבלת תוצרת / זנים',()=>[...LF('זן'),AF]],
 size:['טבלת גדלים ואיכויות',()=>[...LF('שם').slice(0,2),['sq','סוג','select',1,Object.entries(SQ)],LF('')[2],AF]],
 ptype:['טבלת משטחים',()=>[...LF('תאור'),['tare_kg','משקל ריק (ק״ג)','dec'],AF]],
 pack:['טבלת אריזות',()=>[...LF('תאור').slice(0,2),PK,['fill_kg','משקל פרי בתחתית (ק״ג)','dec'],['tare_kg','משקל ריק (ק״ג)','dec'],['per_pallet','כמות למשטח שלם','int'],MIN,LF('')[2],AF]],
 item:['טבלת פריטים נלווים',()=>[...LF('שם').slice(0,2),PK,LF('')[2],MIN,AF]],
 fridge:['טבלת מקררים',()=>[...LF('שם'),AF]],transit:['טבלת טרנזיט',()=>[...LF('תאור'),AF]]};
const NOTE={marketer:'הקוד משמש לבחירת המשווק בתעודת המשלוח. שינוי שם כאן משנה אותו גם אצל הלקוחות.',customers:'רשימה אחת לכל היישומים. שינוי או מחיקה כאן משנים גם ב-YmaWatermelon וב-YmaGrape.',item:'מכסים, מדבקות, מאסטרים ועוד. בכרטיס האריזה קובעים כמה מהם יורד עם כל ארגז.',fridge:'מכאן מגיעים שמות המקררים',pack:'משקל ריק, כמות למשטח שלם ומינימום ממלאים ומחשבים לבד במשטח ובמלאי.',size:'בכל שורה בוחרים אם היא גודל, איכות או שניהם יחד. שורה שהיא שניהם מופיעה גם בבחירת הגודל וגם בבחירת האיכות.',variety:'כל שורה שייכת לגידול אחד, ומופיעה בבחירות רק בגידול הזה.'};
const cs=x=>`<span class="crs">${x.cs.map(cr).join(' ')}</span>`,act_=x=>x.active!==false?chip('פעיל','g'):chip('לא פעיל','y'),B=v=>`<b>${K(v)}</b>`;
const pick=(x,n,v,O,ok)=>ok?`<select data-${n}="${esc(x.id)}" aria-label="${esc(x.name)}">${O.map(([k,t])=>`<option value="${esc(k)}"${k===(v||'')?' selected':''}>${esc(t)}</option>`).join('')}</select>`:esc(O.find(o=>o[0]===(v||''))?.[1]||'');
const f_=(l,n,h)=>[l,x=>x[n]??'',h||(x=>K(x[n]))],STC=[ST,st,act_],KD=[ 'סוג מוצר',x=>x.product_kind||'',x=>pick(x,'pk',x.product_kind,o_(KINDS,'לבחור'),may(x,'e'))],CROP=['גידול',x=>NAME[x.c],x=>cr(x.c)];
// Columns: title, text for Excel and search, html
const COL={
 growers:[f_('קוד','codes'),f_('שם המגדל','name',x=>B(x.name)),['סוג גידול',ORG,x=>x.organic?chip('אורגני','g'):'קונבנציונלי'],['מקושר לגידול',x=>x.cs.map(c=>NAME[c]).join(', '),cs],f_('טלפון','phone'),f_('מייל','email'),STC],
 customers:[f_('קוד','code'),f_('שם לקוח','name',x=>B(x.name)),f_('יעד','destination',x=>esc(x.destination||'')),f_('משווק','agent'),f_('לקוח מקושר','linked_customer'),f_('קבוצה','customer_group'),f_('טלפון','phone'),f_('מייל','email'),STC],
 marketer:[f_('קוד','code'),f_('שם משווק','name',x=>B(x.name)),f_('טלפון','phone'),f_('מייל','email'),STC],
 supplier:[f_('מספר כרטיס','code'),f_('שם ספק','name',x=>B(x.name)),f_('ישוב','town'),f_('טלפון','phone'),f_('טלפון נייד','mobile'),f_('מייל','email'),STC],
 size:[CROP,f_('קוד','codes'),f_('שם','name',x=>B(x.name)),['סוג',x=>SQ[sqOf(x)],x=>pick(x,'sq',sqOf(x),Object.entries(SQ),may(x,'e')&&can('size','a',x.c)&&can('quality','a',x.c))],f_('תאור מורחב','info'),STC],
 pack:[['סוג גידול',x=>x.cs.map(c=>NAME[c]).join(', '),cs],f_('קוד','codes'),f_('תאור','name',x=>B(x.name)),KD,f_('משקל פרי בתחתית (ק״ג)','fill_kg'),f_('משקל ריק (ק״ג)','tare_kg'),f_('כמות למשטח שלם','per_pallet'),['יורד יחד עם כל ארגז',x=>IT(x).map(i=>i.join(' ')).join(', '),x=>IT(x).map(([n,q])=>K(n)+' '+nf3(q)).join(', ')],STC],
 item:[f_('קוד','code'),f_('שם','name',x=>B(x.name)),KD,f_('תאור מורחב','info'),f_('מינימום במלאי','min_stock'),STC],
 ptype:[CROP,f_('קוד','code'),f_('תאור','name',x=>B(x.name)),f_('תאור מורחב','info'),f_('משקל ריק (ק״ג)','tare_kg'),STC],fridge:[f_('קוד','code'),f_('שם','name',x=>B(x.name)),f_('תאור מורחב','info'),STC]};
COL.variety=[CROP,f_('קוד','code'),f_('זן','name',x=>B(x.name)),f_('תאור מורחב','info'),STC];COL.transit=[CROP,f_('קוד','code'),f_('תאור','name',x=>B(x.name)),f_('תאור מורחב','info'),STC];
// Which columns can be chosen from a list above the table
const FL={growers:['סוג גידול'],customers:['יעד','משווק','לקוח מקושר'],supplier:['ישוב'],size:['סוג'],pack:['סוג מוצר'],item:['סוג מוצר']},NO='~';

// ---- The lines of a table
const lines=t=>{const m=new Map();for(const k of MG[t])for(const x of D.lists[k]){if(!can(k,'v',x.c))continue;const q=(t==='size'?x.c+'|':'')+norm(x.name);if(!m.has(q))m.set(q,[]);m.get(q).push({...x,k})}
 const L=[...m.values()].map(R=>{const live=R.filter(x=>x.active),S=live.length?live:R;return {...S[0],...(t==='pack'?{fill_kg:S.find(y=>y.fill_kg!=null)?.fill_kg??null}:{}),rows:R,active:!!live.length,cs:CR.filter(c=>on(c)&&S.some(y=>y.c===c)),ks:MG[t].filter(k=>S.some(y=>y.k===k)),codes:uniq(S.map(y=>y.code==null?'':String(y.code))).join(' / ')}}).filter(u=>u.cs.length);
 return t==='growers'?L.sort((a,b)=>(a.code?0:1)-(b.code?0:1)||num(a.code)-num(b.code)||a.name.localeCompare(b.name,'he',{numeric:true})):L};
const all_=t=>MG[t]?lines(t):SH[t]?D.lists[t]:D.lists[t].filter(x=>on(x.c)&&can(t,'v',x.c)),mine=(t,x)=>SH[t]?true:MG[t]?x.cs.some(c=>inC({c})):inC(x);
let tk='customers';const may=(x,a)=>SH[tk]?any(tk,a):MG[tk]?x.rows.some(r=>can(r.k,a,r.c)):can(tk,a,x.c);
const words=(t,x,q)=>{const s=COL[t].map(c=>c[1](x)).concat(x.contact_name,x.address,x.notes,x.tax_id).join(' ').toLowerCase();return norm(q).split(/\s+/).every(w=>s.includes(w))};
const ok=t=>T[t]&&(t==='size'?any('size')||any('quality'):any(t));
let jump=false;
const find=()=>`<section class="card flt noprint tfind"><label>חיפוש בכל הטבלאות<input type="search" data-all></label></section>`;
document.addEventListener('input',e=>{if(!e.target.matches?.('main [data-all]')||!e.target.value)return;jump=true;go('tall',{q:e.target.value});location.hash='#t/all'});
function every(){screen('tall',()=>head('חיפוש בכל הטבלאות','שם, קוד, טלפון או כל פרט אחר')+`<section class="card flt noprint">${flt('q','חיפוש','search')}</section>`+OUT,()=>{const q=X.F().q;if(!norm(q))return none('כותבים למעלה מה לחפש');const old=tk,R=[];for(const t of Object.keys(T).filter(ok)){tk=t;for(const x of all_(t))if(words(t,x,q))R.push([T[t][0],B(x.name),COL[t].filter(c=>c[1](x)!==''&&c[1](x)!==x.name).map(c=>`<small class="mut">${c[0]}</small> ${K(c[1](x))}`).join(' · '),act(btn('rowGo',t+'|'+x.name,'מעבר'))])}tk=old;
  return R.length?`<p class="mut">נמצאו ${R.length} שורות</p>`+table(['טבלה','שם','פרטים',''],R.slice(0,200)):none('לא נמצאו שורות')});if(jump){jump=false;const e=$('main [data-f=q]');if(e){e.focus();e.setSelectionRange?.(e.value.length,e.value.length)}}}
A.rowGo=id=>{const i=id.indexOf('|'),t=id.slice(0,i);go('t'+t,{q:id.slice(i+1)});location.hash='#t/'+t};
V.t=k=>{if(k==='quality')k='size';if(k==='link')return V.link();if(k==='sums')return any('sums')?V.sums():location.replace('#home');if(k==='all')return every();if(k==='missing')return V.missing();if(k==='tree'&&any('tree'))return V.tree();
 if(k==='cards'&&any('customers'))return screen('cards',()=>head('טבלת כרטיסים כלליים','כל המגדלים, הלקוחות והספקים במקום אחד. מתעדכן לבד.')+bar(flt('q','חיפוש','search'))+OUT,()=>{const q=norm(X.F().q),C=['שם','סוג','גידול','איש קשר','טלפון','מייל'],L=[...lines('growers').filter(x=>mine('growers',x)).map(x=>['מגדל',x]),...D.customers.map(x=>['לקוח',x]),...(any('supplier')?D.lists.supplier.map(x=>['ספק',{...x,phone:x.phone||x.mobile}]):[])].filter(([,x])=>!q||[x.name,x.phone,x.contact_name,x.email].some(s=>norm(s).includes(q)));X.sheet(['cards',C,L.map(([t,x])=>[x.name,t,(x.cs||[]).map(c=>NAME[c]).join(', '),x.contact_name||'',x.phone||'',x.email||''])]);return L.length?table(C,L.map(([t,x])=>[K(x.name),t,x.cs?cs(x):'',K(x.contact_name),K(x.phone),K(x.email)])):none('אין עדיין רשומות')});
 tk=ok(k)?k:Object.keys(T).find(ok);const t=tk,C=COL[t],fl=[...(FL[t]||[]),ST].map(n=>C.find(c=>c[0]===n)),add=SH[t]?any(t,'a'):crops(t,'a').length;
 screen('t'+t,()=>{const L=all_(t).filter(x=>mine(t,x));return head(T[t][0],NOTE[t]||'',add?btn('row','','+ הוספה',''):'')+find()+bar(flt('q','חיפוש','search')+fl.map((c,i)=>{const O=uniq(c[0]===ST?['פעיל','לא פעיל']:c[0]==='סוג מוצר'?KINDS:c[0]==='סוג'?Object.values(SQ):c[0]==='סוג גידול'?['אורגני','קונבנציונלי']:L.map(c[1]));return O.length?flt('c'+i,c[0],'select',[['','הכול'],...(c[0]==='סוג מוצר'?[[NO,'לא נבחר']]:[]),...O.map(v=>[v,v])]):''}).join(''))+OUT},()=>{const F=X.F(),L=all_(t).filter(x=>mine(t,x)&&(!norm(F.q)||words(t,x,F.q))&&fl.every((c,i)=>{const f=F['c'+i],v=String(c[1](x));return !f||(f===NO?!v:c[0]==='סוג'?v.includes(f):v===f)}));
  X.sheet([t,C.map(c=>c[0]),L.map(x=>C.map(c=>c[1](x)))]);
  return L.length?`<p class="mut">${L.length} שורות</p>`+table([...C.map(c=>c[0]),''],L.map(x=>[...C.map(c=>c[2](x)),act(may(x,'e')&&btn('row',x.id,'עריכה'),may(x,'d')&&btn('rowDel',x.id,'מחיקה'))])):none(all_(t).length?'לא נמצאו שורות':'אין עדיין רשומות')})};

// ---- Saving. A line's rows are checked before the first of them is written
const tbl=(k,c)=>k==='growers'?(c==='m'?'growers':'yg_growers'):c==='m'?MT[k][0]:'yg_lists';
const body=(k,c,o,add)=>{const {name,info,...r}=o;if(c==='m')delete r.fill_kg;else if('fill_kg' in r)r.fill_kg=r.fill_kg||null;if(k==='growers')return {...r,name,...(c==='m'||!add?{}:{crop:c})};if(c!=='m')return {...r,name,info,...(add?{kind:k,crop:c}:{})};return {...r,[MT[k][1]]:name,description_long:info,...(k==='variety'&&add?{produce:NAME.m}:{})}};
const nextCode=(k,c)=>Math.max(0,...D.lists[k].filter(x=>x.c===c).map(x=>num(x.code)))+1;
async function save(t,u,o,want,ks){const R=u?.rows||[],W=[],keep=new Set();
 // Rows of crops that are turned off, or that this user may not change, stay linked
 const stay=R.filter(r=>r.active&&(!on(r.c)||!can(r.k,'e',r.c)));if(!want.length&&!stay.length)throw new Error('צריך לבחור לפחות גידול אחד');
 const ids=new Set(R.map(r=>r.id));if(lines(t).some(l=>norm(l.name)===norm(o.name)&&(t!=='size'||want.includes(l.c))&&!l.rows.some(r=>ids.has(r.id))))throw new Error('השם כבר קיים בטבלה');
 for(const c of want)for(const k of ks){const r=R.find(y=>y.c===c&&y.k===k);if(r&&stay.includes(r))continue;if(!can(k,r?'e':'a',c))throw new Error('אין לך הרשאה לפעולה הזאת');
  const other=D.lists[k].filter(x=>x.c===c&&x.id!==r?.id);if(other.some(x=>norm(x.name)===norm(o.name)))throw new Error('השם כבר קיים ב'+NAME[c]);
  let code=o.code;if(r&&u&&String(o.code??'')===String(u.code??''))code=r.code;if(k!=='growers'&&code!=null&&other.some(x=>num(x.code)===num(code))){if(W.length||!r&&R.length)code=nextCode(k,c);else throw new Error('הקוד כבר קיים ב'+NAME[c])}
  if(r)keep.add(r.id);W.push([k,c,r,{...o,code}])}
 for(const [k,c,r,x] of W)await put(tbl(k,c),r?.id,body(k,c,x,!r));
 for(const r of R)if(!keep.has(r.id)&&!stay.includes(r)&&r.active)await gone(r)}
// A row that is already in use cannot be deleted, so it becomes inactive
async function gone(r){const T_=tbl(r.k,r.c);if(can(r.k,'d',r.c)){const {data,error}=await db.from(T_).delete().eq('id',r.id).select('id');if(!error&&data.length)return}await put(T_,r.id,{active:false})}
const box=(n,v,l)=>`<label class="ck"><input type="checkbox" data-c="${n}"${v?' checked':''}>${l}</label>`;
const conv=o=>{const r={...o};if('active' in r)r.active=r.active!=='false';if('organic' in r)r.organic=r.organic==='true';return r};
A.row=id=>{const t=tk,old=id?all_(t).find(x=>x.id===id):null;
 if(SH[t]){const n=t!=='customers';return form(T[t][0],T[t][1](),{...(old?{}:{code:Math.max(0,...D.lists[t].map(x=>num(x.code)))+1}),...old,active:old?.active??true},o=>put(SH[t],old?.id,conv(o)))}
 const L=old?[old.c]:crops(t,'a');rowForm(t,old,old?.c||first(L),L,old||{})};
function rowForm(t,old,c,L,v){const many=t==='growers'||t==='pack',set=old?old.cs:CR.filter(on).every(x=>inC({c:x}))?[]:[c],C=CR.filter(x=>on(x)&&(can(t,'a',x)||old?.cs.includes(x)));
 v={...v,active:v.active??true};if(t==='size')v.sq=v.sq||(old?sqOf(old):'size');if(!old&&t!=='growers'&&v.code==null)v.code=many?Math.max(...C.map(x=>nextCode(t,x))):nextCode(t,c);
 const items=t!=='pack'?'':`<div class="full cw"><b>מה יורד מהמלאי יחד עם כל ארגז</b><small class="mut">כמות לכל ארגז. למשל: משטח עץ אחד על 50 ארגזים הוא 0.02.</small><div class="itl">${(v.items||[]).map(i=>itRow(i.id,i.q)).join('')}</div>${D.lists.item.some(i=>i.active)?'<button type="button" class="sec sm" data-ita>+ הוספת פריט</button>':'<span class="mut">הפריטים עצמם נרשמים בטבלת פריטים נלווים.</span>'}</div>`;
 form(T[t][0],T[t][1](),v,async o=>{const x=conv(o),{sq,...r}=x;if(t==='pack')r.items=$$('.itl [data-it]',dlg).map(e=>({id:$('select',e).value,q:num($('input',e).value)})).filter(i=>i.id&&i.q>0);
   if(!MG[t]){return put(tbl(t,c),old?.id,body(t,c,r,!old))}
   return save(t,old,r,many?$$('[data-c]',dlg).filter(e=>e.checked).map(e=>e.dataset.c):[c],t!=='size'?[t]:sq==='both'?['size','quality']:[sq])},
  {c,ask:'לאיזה גידול?',crops:old||many?null:L,swap:(k,o)=>rowForm(t,old,k,L,{...conv(o),code:null}),html:old&&!many?`<div class="full">${cr(c)}</div>`:'',after:(many?`<fieldset class="full"><legend>${t==='pack'?'סוג גידול':'מקושר לגידול'}</legend>${C.map(x=>box(x,set.includes(x),NAME[x])).join('')}</fieldset>`:'')+items,
   init:()=>{const a=$('[data-ita]',dlg),l=$('.itl',dlg);if(!l)return;if(a)a.onclick=()=>{l.insertAdjacentHTML('beforeend',itRow('',''))};l.onclick=e=>{const b=e.target.closest('[data-itx]');if(b)b.parentNode.remove()}}})}
const itRow=(id,q)=>`<div class="itq" data-it><select aria-label="פריט נלווה"><option value="">בחירה</option>${D.lists.item.filter(i=>i.active||i.id===id).map(i=>`<option value="${i.id}"${i.id===id?' selected':''} data-keep>${esc(i.name)}</option>`).join('')}</select><input type="number" min="0" step="any" aria-label="כמות לכל ארגז" value="${q??''}"><button type="button" class="sec sm" data-itx>הסרה</button></div>`;
A.rowDel=async(id,b)=>{const t=tk,x=all_(t).find(r=>r.id===id);if(!sure(b,t==='customers'?'למחוק מכל היישומים? לחצו שוב':undefined))return;
 const R=SH[t]?[[SH[t],x.id]]:MG[t]?x.rows.filter(r=>on(r.c)&&can(r.k,'d',r.c)).map(r=>[tbl(r.k,r.c),r.id]):[[tbl(t,x.c),x.id]];try{for(const [T_,i] of R){const r=await run(db.from(T_).delete().eq('id',i).select('id'));if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת')}toast('נמחק')}finally{await load();route()}};
document.addEventListener('change',async e=>{const s=e.target.closest?.('main [data-pk],main [data-sq]');if(!s)return;s.disabled=true;const t=tk,q=s.dataset.sq,x=all_(t).find(r=>r.id===(q||s.dataset.pk));
 try{if(q)await save('size',x,{name:x.name,info:x.info??null,code:x.code,active:x.active},[x.c],s.value==='both'?['size','quality']:[s.value]);
  else for(const [T_,i] of SH[t]?[[SH[t],x.id]]:x.rows.filter(r=>can(r.k,'e',r.c)).map(r=>[tbl(r.k,r.c),r.id]))await put(T_,i,{product_kind:s.value||null});toast('נשמר')}catch(y){toast(y.message,true)}await load();const o=$('#out');if(s.isConnected&&o)o.scrollTop=0;route()});
return {T,SH,lines,tbl}};
