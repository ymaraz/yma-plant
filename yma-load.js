// While something loads, the name of the app appears letter by letter, instead of the word "טוען".
// A new app needs nothing of its own: the name is its <title> and the color is its --acc. Put this line right after the <title>, so that it works from the first moment:
//   <script src="/yma-load.js"></script>      (yma-core.js adds it by itself if it is missing)
// Every text that is only "טוען…" ("טוען דוחות...", "Loading…") turns into the name: the whole page for #gate, a small one inside a screen or a window.
// In buttons and lists the word stays. data-noload on an element keeps the word there too.
(function(){'use strict';if(window.ymaLoad)return;
const D=document,WORD=/^(טוען|Loading|กำลังโหลด)[^.…]{0,24}(\.\.\.|…)$/,HAS=/טוען|Loading|กำลังโหลด/;
const css=D.createElement('style');css.textContent=`.ylw{display:flex;justify-content:center;padding:22px 0;font:700 22px/1.2 Arial,'Noto Sans Thai',sans-serif;letter-spacing:.04em;color:var(--ylc,var(--acc,#9A57A2))}
.ylw.dots{letter-spacing:.12em}span>.ylw{display:inline-flex;padding:0 8px;font-size:18px}
.ylw>i{all:unset;display:inline-block;white-space:pre;animation:ylw 1.6s ease-in-out infinite}
@keyframes ylw{0%,100%{opacity:1;transform:translateY(0)}35%{opacity:.08;transform:translateY(-.25em)}60%{opacity:.08;transform:translateY(.14em)}}
#gate:has(>.ylw){position:fixed;inset:0;z-index:99999;max-width:none;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;display:flex;align-items:center;justify-content:center;background:var(--page,#f4f7f2)}
#gate>.ylw{padding:0;font-size:clamp(28px,8vw,56px)}
@media (prefers-reduced-motion:reduce){.ylw>i{animation-duration:3s}}`;D.head.append(css);
const lang=()=>{try{return localStorage.getItem('ymaLang')||'he'}catch{return 'he'}},OTHER={'בית אריזה':{en:'Packing house',th:'โรงคัดบรรจุ'}};
const home=/^\/(index\.html)?$/.test(location.pathname);
// The main page holds both the start page and YmaWatermelon
function name(){if(home){const p=D.getElementById('portal');return !p||p.classList.contains('hidden')?'YmaWatermelon':'Y.M.A.RAZ'}const t=(D.title||'').split(/\s[|–-]\s/)[0].trim()||'Y.M.A.RAZ';return OTHER[t]?.[lang()]||t}
const tone=n=>n==='YmaWatermelon'?['#8c1616','#ffb3ad']:home?['#9A57A2','#d3a3da']:n==='YmaTime'?['#1d4fa8','#9dc0f5']:null;
const letters=n=>window.Intl?.Segmenter?[...new Intl.Segmenter().segment(n)].map(x=>x.segment):[...n];
function make(){const n=name(),b=D.createElement('span'),c=tone(n);b.className='ylw'+(n.includes('.')?' dots':'');b.dir=/[\u0590-\u05FF]/.test(n)?'rtl':'ltr';b.setAttribute('role','img');b.setAttribute('aria-label',n);b.setAttribute('data-keep','');b.setAttribute('translate','no');
 if(c)b.style.setProperty('--ylc',D.querySelector('.dark')?c[1]:c[0]);
 letters(n).forEach((x,i)=>{const s=D.createElement('i');s.textContent=x;s.style.animationDelay=(i*.12).toFixed(2)+'s';b.append(s)});return b}
function swap(e){if(!e||e.childElementCount||e.closest('button,option,select,label,textarea,script,style,title,[data-noload]')||!WORD.test(e.textContent.trim()))return;e.replaceChildren(make())}
function look(n){if(n.nodeType===3){if(HAS.test(n.nodeValue))swap(n.parentElement);return}if(n.nodeType!==1||!HAS.test(n.textContent))return;
 const w=D.createTreeWalker(n,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())if(HAS.test(w.currentNode.nodeValue))L.push(w.currentNode.parentElement);L.forEach(swap)}
new MutationObserver(m=>{for(const r of m)for(const n of r.addedNodes)look(n)}).observe(D.documentElement,{childList:true,subtree:true});
if(D.body)look(D.body);
window.ymaLoad={make};
})();
