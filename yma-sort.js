// Sorting arrows in the headings of every table on the site. The page draws its tables as before; this file adds the arrows,
// moves the rows on the screen only, and keeps the chosen order when the page draws the same table again.
// First press: small to large (or א to ת, or old to new). Second: the other way. Third: the page's own order.
// Left alone: calendars, boards, printed pages, tables with two heading lines or with joined cells, and [data-nosort].
(function(){'use strict';
const SKIP='.cal,.gantt-table,#bd,#att,.pt table,.print-detail,#printReportOutput table,.print-field table,[data-nosort]';
const LG=()=>window.YMA_LANG||'he',W={
 he:{by:'ממוין לפי',back:'חזרה לסדר הרגיל',n:['מהקטן לגדול','מהגדול לקטן'],t:['מא׳ עד ת׳','מת׳ עד א׳'],d:['מהישן לחדש','מהחדש לישן'],c:['המסומנים קודם','הלא מסומנים קודם']},
 en:{by:'Sorted by',back:'Back to the usual order',n:['small to large','large to small'],t:['A to Z','Z to A'],d:['old to new','new to old'],c:['marked first','unmarked first']},
 th:{by:'เรียงตาม',back:'กลับสู่ลำดับปกติ',n:['น้อยไปมาก','มากไปน้อย'],t:['ก ถึง ฮ','ฮ ถึง ก'],d:['เก่าไปใหม่','ใหม่ไปเก่า'],c:['ที่เลือกก่อน','ที่ไม่ได้เลือกก่อน']}},w=()=>W[LG()]||W.he;
const css=document.createElement('style');css.textContent=`.ysB{display:inline-flex;align-items:center;gap:6px;cursor:pointer;user-select:none;-webkit-user-select:none;border-radius:4px;max-width:100%}
.ysB:focus-visible{outline:3px solid currentColor;outline-offset:3px}
.ysB>i{all:unset;flex:none;display:inline-flex;flex-direction:column;gap:3px}.ysB>i:before,.ysB>i:after{content:"";width:0;height:0;border:4.5px solid transparent;opacity:.42}
.ysB>i:before{border-top-width:0;border-bottom:6px solid currentColor}.ysB>i:after{border-bottom-width:0;border-top:6px solid currentColor}
th[aria-sort=ascending] .ysB>i:before,th[aria-sort=descending] .ysB>i:after{opacity:1}th[aria-sort=ascending] .ysB>i:after,th[aria-sort=descending] .ysB>i:before{opacity:.2}
table th[aria-sort=ascending],table th[aria-sort=descending]{box-shadow:inset 0 -3px 0 currentColor}
.ysM{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:0 0 10px;font-size:14px;font-weight:600;grid-column:1/-1;flex-basis:100%}
.ysM>button{width:auto!important;min-height:44px!important;margin:0!important;padding:0 14px!important;border:1px solid currentColor!important;border-radius:10px!important;background:transparent!important;color:inherit!important;font:inherit!important;cursor:pointer}
@media print{.ysB>i,.ysM{display:none!important}table th[aria-sort]{box-shadow:none!important}}`;document.head.append(css);

const state=new Map(),info=new WeakMap(); // what was chosen, by screen and headings; and each drawn table
const clean=s=>String(s??'').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
const own=c=>{const f=c.querySelector('select,textarea,input:not([type=hidden])');
 if(f&&f.type==='checkbox'&&!clean(c.textContent))return f.checked?'\u0001':'\u0002';
 if(f&&f.type!=='checkbox'&&f.type!=='radio')return clean(f.tagName==='SELECT'?f.selectedOptions[0]?.textContent:f.value);
 if(!c.querySelector('br,div,small,p,span,button'))return clean(c.textContent);
 // Parts that sit on separate lines are read as separate words
 const out=[],it=document.createTreeWalker(c,NodeFilter.SHOW_TEXT);while(it.nextNode())out.push(it.currentNode.nodeValue);return clean(out.join(' '))};
const EMPTY=/^([-–—.]|לא הוזן|Not entered|אין)?$/;
// A day without a year is the one nearest to today
const day=s=>{let m=s.match(/^(\d{4})-(\d\d)-(\d\d)(?:[T ]+(\d\d?):(\d\d))?/);if(m)return Date.UTC(m[1],m[2]-1,m[3],m[4]||0,m[5]||0);
 m=s.match(/^(?:[^\d\s]{1,9}[ ,]+){0,2}(\d\d?)[./](\d\d?)(?:[./](\d{4}|\d\d))?(?![\d.])(?:\D{0,3}(\d\d?):(\d\d))?(.*)$/);if(!m||+m[1]>31||+m[2]>12||!+m[1]||!+m[2]||!m[3]&&/^\s*[^\s\d\-–]/.test(m[6]))return null;
 let y=m[3]?+m[3]+(m[3].length===2?2000:0):0;const at=y=>Date.UTC(y,m[2]-1,m[1],m[4]||0,m[5]||0);if(!y){const n=Date.now(),t=new Date().getFullYear();y=[t-1,t,t+1].sort((a,b)=>Math.abs(at(a)-n)-Math.abs(at(b)-n))[0]}return at(y)};
const clock=s=>{const m=s.match(/^(\D{0,14}?)(\d{1,4}):(\d\d)(?::\d\d)?$/);return m?(/^([-−]|חסר|missing|short|ขาด)/i.test(m[1])?-1:1)*(+m[2]*60+ +m[3]):null};
const numb=s=>{const m=s.match(/^([-−+]?)\s*[₪$€]?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?![\d./:-])\s*(\D{0,14})$/);return m?(m[1]==='-'||m[1]==='−'?-1:1)*parseFloat(m[2].replace(/,/g,'')+(m[3]||'')):null};
const words=(a,b)=>a.localeCompare(b,LG(),{numeric:true,sensitivity:'base'});
// Words among numbers ("ללא", "לא נקבע") do not make the column a text one; they go to the end
function kindOf(v,h){const a=v.filter(x=>!EMPTY.test(x)),f=a.filter(x=>/\d/.test(x)||x<'\u0003');if(!f.length||f.length*2<a.length)return 't';if(f.every(x=>x==='\u0001'||x==='\u0002'))return 'c';
 if(f.every(x=>day(x)!=null)&&(/תאריך|מתי|יום|date|day|when|วัน/i.test(h)||!f.every(x=>/^\d+\.\d+$/.test(x)&&!/^\d\d\.\d\d$/.test(x))))return 'd';if(f.every(x=>clock(x)!=null))return 'h';return f.every(x=>numb(x)!=null)?'n':'t'}
const TOT=/^(סה[״"']+כ|סך הכל|Total|รวม)/;
const split=t=>{const R=[...t.tBodies].flatMap(b=>[...b.rows]),pin=[];while(R.length&&(R.at(-1).classList.contains('rv-tot')||TOT.test(clean(R.at(-1).cells[0]?.textContent))))pin.unshift(R.pop());return [R,pin]};
const fits=(t,n)=>{const R=split(t)[0];return t.tBodies.length===1&&R.length>0&&R.every(r=>r.cells.length===n&&[...r.cells].every(c=>c.colSpan===1&&c.rowSpan===1))};
const title=h=>clean(h.textContent);
const heads=t=>{const r=t.tHead?.rows;return r?.length===1&&[...r[0].cells].every(c=>c.colSpan===1&&c.rowSpan===1)?[...r[0].cells]:null};

function put(t,rows){const b=t.tBodies[0],pin=split(t)[1],now=[...b.rows],want=[...rows,...pin];if(want.every((r,i)=>r===now[i]))return;
 const a=document.activeElement,keep=a&&b.contains(a)?a:null;b.append(...want);if(keep&&document.activeElement!==keep)keep.focus({preventScroll:true})}
function draw(t){const I=info.get(t),H=heads(t);if(!I||!H)return;const R=split(t)[0];
 // The page's own order is remembered by each row, so that the third press can bring it back
 let top=Math.max(-1,...R.map(r=>r._ys??-1));for(const r of R)r._ys??=++top;
 const s=state.get(I.key),base=[...R].sort((a,b)=>a._ys-b._ys);let L=base,k='';
 if(s){const v=new Map(R.map(r=>[r,own(r.cells[s.i])]));k=kindOf([...v.values()],title(H[s.i]));const f=k==='d'?day:k==='h'?clock:k==='n'?numb:k==='c'?x=>x==='\u0001'?0:1:null;
  L=[...base].sort((x,y)=>{const a=v.get(x),b=v.get(y),e=EMPTY.test(a),g=EMPTY.test(b);if(e||g)return e-g;if(f){const p=f(a),q=f(b);if(p==null||q==null)return (p==null)-(q==null)||words(a,b);return s.dir*(p-q||words(a,b))}return s.dir*words(a,b)})}
 put(t,L);
 H.forEach((h,i)=>{const b=h.querySelector('.ysB');if(!b)return;const on=s?.i===i;if(on)h.setAttribute('aria-sort',s.dir>0?'ascending':'descending');else h.removeAttribute('aria-sort')});
 let m=I.bar;if(!s){m?.remove();I.bar=null;return}
 if(!m?.isConnected){m=I.bar=document.createElement('div');m.className='ysM';m.setAttribute('role','status');m.setAttribute('data-keep','');const p=t.parentElement,sc=p&&p.children.length===1&&/auto|scroll/.test(getComputedStyle(p).overflowX);(sc?p:t).before(m)}
 m.innerHTML='<span></span><button type="button"></button>';m.firstChild.textContent=`${w().by} ${title(H[s.i])}, ${w()[k==='h'?'n':k][s.dir>0?0:1]}`;m.lastChild.textContent=w().back;m.lastChild.onclick=()=>{state.delete(I.key);draw(t);seen()}}
function press(t,i){const I=info.get(t);if(!I)return;const s=state.get(I.key);if(!s||s.i!==i)state.set(I.key,{i,dir:1});else if(s.dir>0)state.set(I.key,{i,dir:-1});else state.delete(I.key);draw(t);seen()}

function strip(t){for(const b of t.querySelectorAll('thead .ysB')){b.querySelector(':scope>i')?.remove();b.closest('th,td')?.removeAttribute('aria-sort');b.replaceWith(...b.childNodes)}info.get(t)?.bar?.remove();info.delete(t)}
function look(t){if(!t.isConnected||t.matches(SKIP))return;const H=heads(t);if(!H||!fits(t,H.length)){if(info.has(t))strip(t);return}
 let any=0;H.forEach(h=>{if(h.querySelector('.ysB')){any++;return}if(h.tagName!=='TH'||!title(h)||h.querySelector('input,button,select,a,svg'))return;
  const b=document.createElement('span');b.className='ysB';b.tabIndex=0;b.setAttribute('role','button');b.append(...h.childNodes,document.createElement('i'));b.lastChild.setAttribute('aria-hidden','true');h.append(b);any++});
 if(!any)return;
 const base=location.pathname+location.hash+'|'+H.map(title).join('|');let I=info.get(t);
 if(!I||I.base!==base){const n=[...document.querySelectorAll('table')].filter(x=>x!==t&&info.get(x)?.base===base&&(x.compareDocumentPosition(t)&4)).length;I?.bar?.remove();info.set(t,{base,key:base+'#'+n})}
 if(state.has(info.get(t).key)||t.querySelector('th[aria-sort]'))draw(t)}

const hit=e=>{const b=e.target.closest?.('.ysB'),h=b?.closest('th'),t=h?.closest('table');return t&&info.has(t)?[t,h.cellIndex]:null};
document.addEventListener('click',e=>{const x=hit(e);if(x){e.preventDefault();press(...x)}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const x=hit(e);if(x){e.preventDefault();press(...x)}});
// Only new tables and new rows matter; a change inside a cell never moves the rows under the user's hand
const mo=new MutationObserver(ms=>{const S=new Set();for(const m of ms){const g=m.target;if(g.nodeType!==1)continue;if(/^(TBODY|TABLE|THEAD)$/.test(g.tagName)){const t=g.closest('table');if(t)S.add(t)}
  for(const n of m.addedNodes)if(n.nodeType===1){if(n.tagName==='TABLE')S.add(n);else if(n.firstElementChild)n.querySelectorAll('table').forEach(t=>S.add(t))}}
 if(S.size){S.forEach(look);seen()}});
const seen=()=>mo.takeRecords();
document.querySelectorAll('table').forEach(look);mo.observe(document.documentElement,{childList:true,subtree:true});
})();
