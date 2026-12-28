// DateSeason: production orders, storage, processes, cooling rooms, private orders, growers' sorting and the daily summary of the dates season.
// What came in, what was sorted and what was packed is read from the packing house app (ds_pack in the database). The screens are in dateseason-screens.js.
(function(){'use strict';
const URL_='https://gpwrehoxxpachupxjlba.supabase.co',KEY='sb_publishable_iqwwoVIyRKXMpodxjN01ng_-eAJ4I86',APP='dateseason';
let SEASON=0;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Same session storage rule as the main app, so one sign-in serves all apps
const remember=()=>{try{return localStorage.getItem('ymaplan_remember')!=='0'}catch{return true}};
const storage={getItem(k){try{return localStorage.getItem(k)??sessionStorage.getItem(k)}catch{return null}},setItem(k,v){try{(remember()?localStorage:sessionStorage).setItem(k,v);(remember()?sessionStorage:localStorage).removeItem(k)}catch{}},removeItem(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}};
const db=window.supabase.createClient(URL_,KEY,{auth:{storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const main=$('#main'),dlg=$('#dlg');let me=null;
const can=(s,a='v')=>window.ymaPerms.can(me,APP,'ds_'+s,a);
let toastT;function toast(m,err){const t=$('#toast');t.textContent=m;t.className='on'+(err?' err':'');clearTimeout(toastT);toastT=setTimeout(()=>t.className='',err?7000:2500)}
async function run(q){const {data,error}=await q;if(error)throw new Error(/Failed to fetch/.test(error.message)?'אין חיבור לאינטרנט. נסו שוב.':/permission denied|row-level security/.test(error.message)?'אין לך הרשאה לפעולה הזאת':error.code==='23505'?'המספר, השם או התאריך כבר קיים':error.code==='23514'?'אחד הערכים לא תקין':error.message);return data}
function busy(b,fn){return async e=>{e?.preventDefault?.();if(b.disabled)return;b.disabled=true;try{await fn(e)}catch(x){toast(x.message,true)}finally{b.disabled=false}}}
const num=v=>Number(v)||0,nf=v=>num(v).toLocaleString('he-IL',{maximumFractionDigits:2}),sum=(a,f)=>a.reduce((n,x)=>n+num(f(x)),0);
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date()),fmt=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'';
const K=v=>`<bdi data-keep>${esc(v??'')}</bdi>`,cmp=(a,b)=>String(a).localeCompare(String(b),'he',{numeric:true}),uniq=a=>[...new Set(a.filter(Boolean))].sort(cmp);
// ---- Data of the open season
const D={types:[],orders:[],goals:[],stock:[],proc:[],frz:[],priv:[],days:[],rooms:[],cells:[],growers:[],pack:{growers:[],months:[]}};
async function all(t,on,season=true){if(!on)return [];const out=[];for(let i=0;;i+=1000){let q=db.from(t).select('*');if(season)q=q.eq('season',SEASON);const r=await run(q.order('id').range(i,i+999));out.push(...r);if(r.length<1000)return out}}
async function load(){const s=(await run(db.from('yma_seasons').select('season').eq('app',APP).maybeSingle())).season;if(SEASON&&s!==SEASON)return location.reload();SEASON=s;$('#season').textContent=s;
 const h=can('home'),G=['stock','proc','cool','priv','sort','grow'].some(x=>can(x));
 [D.types,D.orders,D.goals,D.stock,D.proc,D.frz,D.priv,D.days,D.rooms,D.cells,D.growers,D.pack,D.privL]=await Promise.all([h||can('orders')||can('stock')||can('arch')?run(db.from('ds_types').select('*').order('sort')):[],all('ds_orders',h||can('orders')),all('ds_goals',h||can('stock')),all('ds_stock',h||can('stock')||can('sort')),all('ds_proc',h||can('proc')||can('sort')),all('ds_freezer',h||can('cool')),all('ds_private',h||can('priv')),all('ds_days',h||can('day')),can('cool')?run(db.from('ds_rooms').select('*').order('sort')):[],all('ds_cells',can('cool'),false),
  G?run(db.from('yg_growers').select('id,name,code,active,email').eq('crop','d')):[],h||can('sort')||can('day')?run(db.rpc('ds_pack')):{growers:[],months:[]},can('priv')?run(db.rpc('ds_private_lists')):{sizes:[],packs:[]}]);D.privL.codes||={size:{},pack:{}};
 if(can('sort'))await ymaMail.load(db,SEASON);
 D.orders.sort((a,b)=>a.created_at.localeCompare(b.created_at));D.stock.sort((a,b)=>cmp(a.no,b.no));D.proc.sort((a,b)=>cmp(b.no,a.no));D.frz.sort((a,b)=>b.date_in.localeCompare(a.date_in)||cmp(a.no,b.no));D.priv.sort((a,b)=>a.created_at.localeCompare(b.created_at));D.days.sort((a,b)=>b.day.localeCompare(a.day));D.growers.sort((a,b)=>cmp(a.code||a.name,b.code||b.name))}
// ---- Pieces of a screen
const head=(t,s='',b='')=>`<div class="head"><div><h1>${t}</h1>${s?`<div class="mut">${s}</div>`:''}</div><div class="row noprint">${b}</div></div>`;
const PDF={print:'',sortPrint:''},btn=(a,id,t,c='sec sm')=>`<button type="button" class="${c}" data-a="${a}" data-id="${esc(id)}"${a in PDF?` data-pdf="${PDF[a]}"`:''}>${t}</button>`,act=(...b)=>`<div class="acts">${b.filter(Boolean).join('')}</div>`;
// A cell that is {c:class,h:html} colours itself
const td=c=>c&&c.h!==undefined?`<td class="${c.c}">${c.h}</td>`:`<td>${c??''}</td>`;
const table=(cols,rows,foot)=>`<div class="scroll"><table class="gt big"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(td).join('')}</tr>`).join('')}</tbody>${foot?`<tfoot><tr>${foot.map(td).join('')}</tr></tfoot>`:''}</table></div>`;
const none=t=>`<div class="empty">${t}</div>`,OUT='<section class="card" id="out"></section>';
let F={},key='',sheet=null; // filters of the open screen, and what the Excel button writes
const flt=(n,l,type,o)=>`<label>${l}${type==='select'?`<select data-f="${n}">${o.map(([k,t])=>`<option value="${esc(k)}"${k===(F[n]||'')?' selected':''}>${esc(t)}</option>`).join('')}</select>`:`<input data-f="${n}" type="${type}" value="${esc(F[n]||'')}">`}</label>`;
const range=()=>flt('from','מתאריך','date')+flt('to','עד תאריך','date'),inR=d=>(!F.from||(d||'')>=F.from)&&(!F.to||(d||'')<=F.to);
const out=()=>`${btn('xlsx','','ייצוא לאקסל')}${btn('print','','הדפסה')}`,bar=h=>`<section class="card flt noprint">${h}<div class="acts">${btn('clear','','נקה סינון')}${out()}</div></section>`;
function screen(k,html,after){if(key!==k){key=k;F={}}main.innerHTML=html();const o=$('#out');if(o&&after)o.innerHTML=after();$$('[data-f]').forEach(e=>e.oninput=()=>{F[e.dataset.f]=e.value;$('#out').innerHTML=after()})}
const A={},V={};
document.addEventListener('click',async e=>{const b=e.target.closest('main [data-a],#dlg [data-a]');if(!b||b.disabled)return;await busy(b,()=>A[b.dataset.a](b.dataset.id,b))()});
const sure=(b,q='למחוק? לחצו שוב')=>{if(b.dataset.sure)return true;const t=b.innerHTML;b.dataset.sure=1;b.textContent=q;setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.innerHTML=t}},5000);return false};
A.clear=()=>{F={};route()};A.print=()=>window.print();
A.xlsx=async()=>{if(!window.XLSX)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.mini.min.js';s.onload=ok;s.onerror=()=>no(new Error('אין חיבור לאינטרנט. נסו שוב.'));document.head.append(s)});
 const tr=window.ymaTr||(s=>s),[name,cols,rows]=sheet,ws=XLSX.utils.aoa_to_sheet([cols.map(tr),...rows.map(r=>r.map(c=>typeof c==='string'?tr(c):c))]),wb=XLSX.utils.book_new();ws['!cols']=cols.map(()=>({wch:16}));wb.Workbook={Views:[{RTL:document.documentElement.dir==='rtl'}]};XLSX.utils.book_append_sheet(wb,ws,'DateSeason');XLSX.writeFile(wb,'DateSeason-'+name+'.xlsx')};
// ---- One way to add, change and delete a row
async function put(t,id,o,seasonal=true){const r=await run((id?db.from(t).update(o).eq('id',id):db.from(t).insert(seasonal?(Array.isArray(o)?o.map(x=>({...x,season:SEASON})):{...o,season:SEASON}):o)).select());if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת');await load();return r}
async function del(t,id,b){if(!sure(b))return;const r=await run(db.from(t).delete().eq('id',id).select('id'));if(!r.length)throw new Error('אין לך הרשאה לפעולה הזאת');await load();toast('נמחק');again()}
// Redraws in place, so the page does not jump
const again=()=>{const y=scrollY;route();scrollTo(0,y)};
// ---- Forms: [name, label, type, required, options]. m.more adds "save and another", m.extra a button of its own
const NUM={int:' min="0" step="1"',pos:' min="1" step="1"',dec:' min="0" step="any"'};
function form(title,f,v,onSave,m={}){dlg.innerHTML=`<h2>${title}</h2><form class="fg"${v.id?' data-ed':''}>${f.map(([n,l,t,q,o,c])=>`<label${t==='area'?' class="wide"':''}>${l}${c?`<span class="cdr"><input data-cd="${n}" inputmode="numeric" autocomplete="off" placeholder="קוד" aria-label="קוד ${l}" value="${esc(c[v[n]]??'')}">`:''}${t==='select'?`<select name="${n}"${c?` aria-label="${l}"`:''}${q?' required':''}>${o.map(([k,x,keep])=>`<option value="${esc(k)}"${String(v[n]??o[0]?.[0])===String(k)?' selected':''}${keep?' data-keep':''}>${esc(x)}</option>`).join('')}</select>${c?`</span><small class="r" data-er="${n}" hidden>אין קוד כזה</small>`:''}`:t==='area'?`<textarea name="${n}"${q?' required':''} maxlength="6000">${esc(v[n]??'')}</textarea>`:`<input name="${n}" type="${NUM[t]?'number':t==='list'?'text':t}"${q?' required':''}${NUM[t]||(t==='date'?' min="2020-01-01" max="2099-12-31"':` maxlength="${n==='note'?500:n==='no'||n==='doc'||n==='code'?40:80}"`)}${t==='list'?` list="dl_${n}" autocomplete="off"`:''} value="${esc(v[n]??'')}">${t==='list'?`<datalist id="dl_${n}">${o.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`:''}`}</label>`).join('')}${m.after||''}<div class="row full"><button>שמירה</button>${m.more?'<button type="button" class="sec" data-more>שמירה ועוד אחד</button>':''}${m.extra?`<button type="button" class="sec" data-ex>${m.extra[0]}</button>`:''}<button type="button" class="sec" data-x>ביטול</button></div></form>`;
 const E=$('form',dlg),b=$('button:not([type])',E),read=()=>{const o={};f.forEach(([n,,t])=>{const x=E.elements[n].value.trim();o[n]=NUM[t]?(x===''?null:Number(x)):x||null});return o};
 const CD=n=>$(`[data-cd=${n}]`,E);for(const [n,,,,,c] of f)if(c){const i=CD(n),s=E.elements[n],er=$(`[data-er=${n}]`,E);i.oninput=()=>{const t=i.value.trim(),x=Object.keys(c).find(k=>String(c[k])===t);s.value=x&&[...s.options].some(o=>o.value===x)?x:'';er.hidden=!t||!!s.value};s.onchange=()=>{i.value=c[s.value]??'';er.hidden=true};i.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const L=[...E.elements].filter(x=>x.tagName==='INPUT'),z=L[L.indexOf(i)+1];if(z){z.focus();z.select()}}}
 $('[data-x]',dlg).onclick=()=>dlg.close();E.onsubmit=busy(b,async()=>{await onSave(read());dlg.close();toast('נשמר');again()});
 const M=$('[data-more]',dlg);if(M)M.onclick=busy(M,async()=>{if(!E.reportValidity())return;await onSave(read());toast('נשמר');again();for(const n of m.more){E.elements[n].value='';if(CD(n))CD(n).value=''}(CD(m.more[0])||E.elements[m.more[0]]).focus()});
 const X=$('[data-ex]',dlg);if(X)X.onclick=busy(X,async()=>{if(!sure(X,'לאישור לחצו שוב'))return;await m.extra[1]();dlg.close();again()});dlg.showModal()}
// "2602616 2602637" or "2602616-2602620", one per line or with commas
function numbers(t){const o=[];for(const x of String(t||'').split(/[\s,;]+/).filter(Boolean)){const r=/^(\d{1,12})-(\d{1,12})$/.exec(x),a=r&&Number(r[1]),b=r&&Number(r[2]);if(r&&b>=a&&b-a<500&&r[1].length===r[2].length)for(let i=a;i<=b;i++)o.push(String(i).padStart(r[1].length,'0'));else o.push(x.slice(0,40))}return [...new Set(o)]}
// The growers' list is one with the packing house. The name is what is kept on a row, as there
const growers=v=>[['','בחירה'],...D.growers.filter(g=>g.active||g.name===v).map(g=>[g.name,g.name+(g.code?' ('+g.code+')':''),1]),...(v&&!D.growers.some(g=>g.name===v)?[[v,v,1]]:[])],gname=n=>{const c=D.growers.find(g=>g.name===n)?.code;return K(n+(c?' ('+c+')':''))};
const needG=()=>{if(D.growers.some(g=>g.active))return true;dlg.innerHTML=`<h2>אין עדיין מגדלים</h2><p>קודם מוסיפים מגדל אחד לפחות. הרשימה משותפת לבית האריזה.</p><div class="row">${can('grow','a')?'<button type="button" data-g>+ מגדל חדש</button>':''}<button type="button" class="sec" data-x>סגור</button></div>`;$('[data-x]',dlg).onclick=()=>dlg.close();const g=$('[data-g]',dlg);if(g)g.onclick=()=>{dlg.close();A.grow('')};dlg.showModal();return false};
const X={A,V,D,$,$$,main,dlg,db,run,busy,toast,esc,num,nf,sum,today,fmt,K,cmp,uniq,head,btn,act,table,none,OUT,flt,range,inR,out,bar,screen,form,put,del,sure,again,numbers,growers,gname,needG,can,load,season:()=>SEASON,me:()=>me,F:()=>F,setF:o=>{F=o},sheet:x=>sheet=x,sheetOf:()=>sheet,route:()=>route()};
const S=window.dsScreens(X);
const NEED={home:['home'],orders:['orders'],stock:['stock'],proc:['proc'],day:['day'],cool:['cool'],frz:['cool'],sort:['sort'],priv:['priv'],grow:['grow']};
const ok=v=>v==='set'?can('home')||can('arch')||can('trash'):!!NEED[v]&&can(...NEED[v]);
function route(){const [v,a]=location.hash.slice(1).split('/'),k=ok(v)?v:Object.keys(NEED).find(ok);$$('nav a,#top a').forEach(x=>{const n=x.hash.slice(1);x.hidden=!ok(n);n===k?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current')});$$('nav .gp').forEach(g=>g.hidden=!$('a:not([hidden])',g));
 if(!k){main.innerHTML='<div class="card empty">אין מסכים פתוחים עבורך ב-DateSeason. פנה למנהל.</div>';return}V[k](k===v?a:undefined)}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});
const getMe=id=>run(db.from('profiles').select('full_name,role,packing_only,perms').eq('id',id).maybeSingle());
// Changes made here, in the packing house or by another user reach this screen without a reload
function live(id){const C=window.ymaCore,b=C.bell(db,id,$('#bell'));C.theme(db).catch(()=>{});
 C.sync(db,async t=>{if(t.has('notif'))b.load();if(t.has('design'))C.theme(db).catch(()=>{});
  if(t.has('perms')){const n=await getMe(id).catch(()=>null);if(n&&JSON.stringify(n)!==JSON.stringify(me))return location.reload()}
  if(['dseason','pack','grape'].some(x=>t.has(x)))C.whenIdle('screen',async()=>{await load();if(!dlg.open)again()})})}
(async()=>{const g=$('#gate');try{const {data:{session}}=await db.auth.getSession();if(!session){g.innerHTML='<h2>צריך להיכנס ל-YMARAZ</h2><p>הכניסה ל-DateSeason היא דרך המערכת הראשית.</p><a class="btn" href="/">לכניסה</a>';return}
 me=await getMe(session.user.id);if(!window.ymaPerms.visible(me,APP))throw new Error('אין לך גישה ל-DateSeason. מנהל ראשי יכול לפתוח אותה בניהול הרשאות.');await load();$('#who').textContent=me.full_name||'';live(session.user.id);g.hidden=true;$('#shell').hidden=false;route()}catch(e){g.innerHTML=`<h2>לא ניתן לפתוח את DateSeason</h2><p>${esc(e.message)}</p><a class="btn" href="/">חזרה ל-YMARAZ</a>`}})();
})();
