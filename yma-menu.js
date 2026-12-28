// Three dots: the actions of a row (edit, close, show, delete...) sit behind one button that opens a small menu.
// The page draws its buttons as before. This file hides them and presses the real one when an item is chosen, so permissions,
// handlers and the "are you sure" questions stay those of the page. A new app needs only:  <script src="/yma-menu.js"></script>
// Where it works: the last cell of a table row whose heading is empty or "פעולות"; .acts next to a card or in a window (only edit, close, history and delete);
// and the groups in GROUP. data-nomenu on an element keeps its buttons as they are. A click on a row that has "הצגה" opens it.
(function(){'use strict';if(window.ymaMenu)return;
const D=document,LG=()=>window.YMA_LANG||'he',W={he:['פעולות','דיווח נוסף'],en:['Actions','Another entry'],th:['การดำเนินการ','เพิ่มรายการ']},w=i=>(W[LG()]||W.he)[i];
const SKIP='#bd,.lk,.cal,.gantt-table,.print-detail,#printReportOutput,.ymM,[data-nomenu]';
const GROUP='.la,p:has(>[data-edit-water],>[data-delete-water]),.msg>.row';
const HEAD=/^(פעול(ה|ות)|Actions?|การดำเนินการ|การกระทำ|)$/i;
const VIEW=/^(הצגה|הצגת |פתיחה$|Show|View|Open$|แสดง|ดู|เปิด$)/i,EDIT=/^(עריכה|עריכת |ערוך|Edit|แก้ไข)/i,DEL=/^(מחיק|מחק|הסרה|ביטול תעודה|Delete|Remove|Cancel (the )?note|ลบ|นำออก|ยกเลิกใบ)/i,SAVE=/^(שמור|שמירה|Save|บันทึก)$/i;
// In a window and in a card: what belongs in the menu. Printing, saving, Excel and "+ new" stay in sight
const FOLD=/(Del|Cancel|Close|Open|Done|Ar)$|^hist$/;
const css=D.createElement('style');css.textContent=`.ymH{display:none!important}
button.ymD{all:unset!important;box-sizing:border-box!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;width:44px!important;height:44px!important;min-height:44px!important;margin:0!important;padding:0!important;border:1px solid var(--line,#cddbd2)!important;border-radius:10px!important;background:var(--surface,var(--sur,#fff))!important;color:var(--ink,#193324)!important;cursor:pointer!important;vertical-align:middle!important;flex:none!important}
button.ymD:hover,button.ymD[aria-expanded=true]{border-color:currentColor!important;background:color-mix(in srgb,currentColor 7%,var(--surface,var(--sur,#fff)))!important}
button.ymD:focus-visible{outline:3px solid currentColor!important;outline-offset:2px!important}
td.ymC{text-align:end;white-space:nowrap;width:1%}
.ymM{position:fixed;z-index:2147483000;box-sizing:border-box;min-width:190px;max-width:min(320px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;padding:6px;border:1px solid var(--line,#cddbd2);border-radius:14px;background:var(--surface,var(--sur,#fff));color:var(--ink,#193324);box-shadow:0 12px 32px #0000002e;font-family:inherit;font-size:16px}
.ymM button{all:unset!important;box-sizing:border-box!important;display:flex!important;align-items:center!important;width:100%!important;min-height:46px!important;padding:8px 14px!important;border-radius:9px!important;font:600 16px/1.35 inherit!important;font-family:inherit!important;color:var(--ink,#193324)!important;cursor:pointer!important;text-align:start!important}
.ymM button:hover,.ymM button:focus-visible{background:color-mix(in srgb,currentColor 9%,transparent)!important}.ymM button:focus-visible{outline:2px solid currentColor!important;outline-offset:-2px!important}
.ymM button[disabled]{opacity:.5!important;cursor:default!important}
.ymM button.x{color:#a01c1c!important}.ymM button.x.s{background:#a01c1c!important;color:#fff!important}.ymM hr{border:0;border-top:1px solid var(--line,#e1e9e4);margin:5px 8px}
.dark-design .ymM button.x,html.dark .ymM button.x,[data-dark] .ymM button.x{color:#ff9b93!important}
tr.ymV{cursor:pointer}tr.ymV:hover>*{background-color:color-mix(in srgb,currentColor 5%,transparent)}
@media print{.ymD,.ymM{display:none!important}}`;D.head.append(css);
const DOTS='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="12" cy="19" r="2.1"/></svg>';
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
const text=b=>{const t=clean(b.textContent);return t.length>1?t:clean(b.title||b.getAttribute('aria-label')||t)};
const label=b=>b.dataset.sure?text(b):clean(b.dataset.menu)||text(b);
const off=b=>b.hidden||b.classList.contains('hidden')||b.style.display==='none';
const red=b=>DEL.test(text(b))||/(Del|Cancel)$/.test(b.dataset.a||'')||'del' in b.dataset||'rm' in b.dataset;
const BTN='button:not(.ymD),a.im-act,a[role=button]';
const kids=new WeakMap(); // the three dots -> the box they serve

// The buttons of a cell that go into the menu, or null when the cell is not a cell of actions
function ofCell(td){const tr=td.parentElement,t=td.closest('table');if(!t||t.closest(SKIP)||!tr||tr.lastElementChild!==td||td.colSpan>1)return null;
 const h=t.tHead?.rows[0]?.lastElementChild;if(h&&!HEAD.test(clean(h.textContent)))return null;if(!h&&!td.querySelector('.acts'))return null;
 const B=[...td.querySelectorAll(BTN)];if(!B.length||td.querySelector('input:not([type=hidden]),select,textarea'))return null;
 // Any other text in the cell means that it is not only a cell of actions
 const it=D.createTreeWalker(td,NodeFilter.SHOW_TEXT);while(it.nextNode())if(clean(it.currentNode.nodeValue)&&!it.currentNode.parentElement.closest('button,a'))return null;
 const F=B.filter(b=>!SAVE.test(text(b))&&!b.hasAttribute('aria-pressed'));
 // One quick action ("קליטה", "שחזור") stays a button; one edit, delete or show goes behind the dots like in every other table
 return F.length>1||F.length===1&&(VIEW.test(text(F[0]))||EDIT.test(text(F[0]))||red(F[0])||/Mail$/.test(F[0].dataset.a||''))?F:null}
function ofActs(a){const B=[...a.children].filter(b=>b.matches(BTN)),F=B.filter(b=>{const k=b.dataset.a||'';return b.dataset.id&&!b.dataset.id.startsWith('+')&&(FOLD.test(k)||EDIT.test(text(b))||red(b))});return F.length?F:null}

function fold(box,F){let d=box.querySelector(':scope .ymD');for(const b of F)b.classList.add('ymH');
 if(!d){d=D.createElement('button');d.type='button';d.className='ymD noprint';d.setAttribute('aria-haspopup','menu');d.setAttribute('aria-expanded','false');d.innerHTML=DOTS;(F[0].parentElement).append(d)}
 const tr=box.closest('tr'),n=tr&&clean(tr.cells[0]?.textContent).slice(0,60),l=w(0)+(n?', '+n:'');if(d.getAttribute('aria-label')!==l)d.setAttribute('aria-label',l);if(!d.title)d.title=w(0);
 kids.set(d,box);d.hidden=!F.some(b=>!off(b))}
function look(box){if(!box.isConnected)return;const td=box.tagName==='TD';if(!td&&(box.closest(SKIP)||box.closest('td.ymC')))return;
 const F=td?ofCell(box):box.matches(GROUP)?[...box.querySelectorAll(':scope>button:not(.ymD),:scope>a.im-act')]:ofActs(box);
 if(!F||!F.length){const d=box.querySelector('.ymD');if(d){d.remove();box.classList.remove('ymC')}for(const b of box.querySelectorAll('.ymH'))b.classList.remove('ymH');return}
 fold(box,F);if(td){box.classList.add('ymC');const v=F.find(b=>!off(b)&&VIEW.test(text(b)));box.parentElement.classList.toggle('ymV',!!v)}}

// ---- The menu
let M=null,from=null;
const items=()=>[...M.querySelectorAll('button:not([disabled])')];
function close(back){if(!M)return;const f=from;M.remove();M=from=null;f.setAttribute('aria-expanded','false');if(back&&f.isConnected)f.focus({preventScroll:true})}
const list=d=>{const L=[...kids.get(d).querySelectorAll('.ymH')].filter(b=>!off(b));return [...L.filter(b=>!red(b)),...L.filter(red)]};
function fill(){const L=list(from);M.replaceChildren();if(!L.length)return close();let line=false;
 for(const b of L){if(red(b)&&!line&&M.childElementCount)M.append(D.createElement('hr'));if(red(b))line=true;
  const m=D.createElement('button');m.type='button';m.setAttribute('role','menuitem');m.textContent=label(b);m.disabled=!!b.disabled;m.className=(red(b)?'x':'')+(b.dataset.sure?' s':'');if(b.hasAttribute('data-keep'))m.setAttribute('data-keep','');m._b=b;M.append(m)}}
function place(){const r=from.getBoundingClientRect(),m=M.getBoundingClientRect(),W=innerWidth,H=innerHeight,rtl=getComputedStyle(from).direction==='rtl';
 // The cell sits at the far end of the row, so the menu opens inward
 let x=rtl?r.left:r.right-m.width,y=r.bottom+6;if(y+m.height>H-8&&r.top-6-m.height>8)y=r.top-6-m.height;M.style.left=Math.max(8,Math.min(x,W-m.width-8))+'px';M.style.top=Math.max(8,Math.min(y,H-m.height-8))+'px'}
function open(d){close();from=d;M=D.createElement('div');M.className='ymM';M.setAttribute('role','menu');M.setAttribute('aria-label',d.getAttribute('aria-label'));M.dir=getComputedStyle(d).direction;(d.closest('dialog[open]')||D.body).append(M);fill();if(!M)return;d.setAttribute('aria-expanded','true');place();items()[0]?.focus({preventScroll:true})}
function choose(m){const b=m._b,d=from;if(!b?.isConnected)return close();const was=b.dataset.sure||'',t=text(b);b.click();
 // The page asks "למחוק? לחצו שוב" in the button itself: the menu stays open and shows the question
 if(M&&b.isConnected&&!was&&(b.dataset.sure||DEL.test(t)&&text(b)!==t&&!b.disabled)&&from===d){fill();if(M){place();const n=[...M.querySelectorAll('button')].find(x=>x._b===b);n?.classList.add('s');n?.focus({preventScroll:true})}}else close(!D.querySelector('dialog[open]')||d.closest('dialog'))}

D.addEventListener('click',e=>{const d=e.target.closest?.('.ymD');if(d){e.preventDefault();e.stopPropagation();from===d?close(true):open(d);return}
 if(M&&M.contains(e.target)){const m=e.target.closest('button');e.stopPropagation();if(m&&!m.disabled)choose(m);return}
 if(!e.isTrusted&&e.target.closest?.('.ymH'))return; // our own press
 if(M){close();return}
 const tr=e.target.closest?.('tr.ymV');if(!tr||e.defaultPrevented||e.target.closest('a,button,input,select,textarea,label,summary,.ymC')||String(getSelection()).length)return;
 const v=[...tr.lastElementChild.querySelectorAll('.ymH')].find(b=>!off(b)&&!b.disabled&&VIEW.test(text(b)));if(v)v.click()},true);
D.addEventListener('keydown',e=>{if(!M)return;const I=items(),i=I.indexOf(D.activeElement),go=n=>{e.preventDefault();e.stopPropagation();I[(n+I.length)%I.length]?.focus()};
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}else if(e.key==='ArrowDown')go(i+1);else if(e.key==='ArrowUp')go(i<0?-1:i-1);else if(e.key==='Home')go(0);else if(e.key==='End')go(-1);else if(e.key==='Tab')close(true)},true);
addEventListener('scroll',e=>{if(M&&!M.contains(e.target))close()},true);addEventListener('resize',()=>close());addEventListener('hashchange',()=>close());

const BOX='td:last-child,.acts,'+GROUP;
const scan=n=>{const S=new Set();if(n.matches?.(BOX))S.add(n);n.querySelectorAll?.(BOX).forEach(x=>S.add(x));return S};
const mo=new MutationObserver(ms=>{const S=new Set();for(const m of ms){const g=m.target;if(g.nodeType!==1||g.closest('.ymM,.ymD'))continue;
  if(m.type==='childList'){const c=g.closest(BOX);if(c)S.add(c.closest('td:last-child')||c);if(g.tagName==='TR')scan(g).forEach(x=>S.add(x));for(const n of m.addedNodes)if(n.nodeType===1)scan(n).forEach(x=>S.add(x))}
  else if(g.matches(BTN)){const c=g.closest('td:last-child')||g.closest(BOX);if(c)S.add(c)}}
 S.forEach(look);if(M){if(!from.isConnected)close();else{const L=list(from),I=[...M.querySelectorAll('button')];if(L.length!==I.length||I.some((m,i)=>m._b!==L[i]||m.textContent!==label(L[i])||m.disabled!==!!L[i].disabled)){const f=D.activeElement?._b;fill();if(M&&f)[...M.querySelectorAll('button')].find(x=>x._b===f)?.focus({preventScroll:true})}}}
 mo.takeRecords()});
if(D.body)scan(D.body).forEach(look);
mo.observe(D.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled']});
window.ymaMenu={close};
})();
