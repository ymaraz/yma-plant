// Printing and saving are two buttons: "הדפסה" opens the printing window, "שמירה כקובץ PDF" downloads a file straight away.
// A page writes only the print button, with data-pdf:  <button data-pdf>הדפסה</button>   (data-pdf="..." gives the save button its own text)
// This file adds the save button next to it. The save button presses the print button, and then window.print() or ymaPdf.print(w) makes a file instead of printing.
// An app that builds its own PDF asks ymaPdf.saving() and hands the file to ymaPdf.give(). A new app needs only:  <script src="/yma-pdf.js"></script>
(function(){'use strict';if(window.ymaPdf)return;
const D=document,LG=()=>window.YMA_LANG||'he',W={he:['שמירה כקובץ PDF','מכין קובץ PDF…','הקובץ ירד למכשיר','הקובץ לא נוצר. בדקו את החיבור לאינטרנט ונסו שוב.'],en:['Save as a PDF file','Preparing the PDF file…','The file was downloaded','The file was not created. Check the internet connection and try again.'],th:['บันทึกเป็นไฟล์ PDF','กำลังเตรียมไฟล์ PDF…','ดาวน์โหลดไฟล์แล้ว','สร้างไฟล์ไม่สำเร็จ ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง']},w=i=>(W[LG()]||W.he)[i];
const css=D.createElement('style');css.textContent='#ymPdf{position:fixed;z-index:2147483100;inset-inline:12px;bottom:calc(20px + env(safe-area-inset-bottom));margin:auto;width:fit-content;max-width:min(460px,calc(100vw - 24px));box-sizing:border-box;padding:13px 20px;border-radius:12px;background:#193324;color:#fff;font:600 16px/1.4 inherit;font-family:inherit;border:0;box-shadow:0 10px 30px #0004}#ymPdf.bad{background:#a01c1c}@media print{#ymPdf{display:none!important}}';D.head.append(css);
let say_;function say(t,bad,ms){clearTimeout(say_);let e=D.getElementById('ymPdf');if(!t){e?.remove();return}if(!e){e=D.createElement('div');e.id='ymPdf';e.setAttribute('role','status');e.setAttribute('data-keep','')}e.className=bad?'bad':'';e.textContent=t;const top=[...D.querySelectorAll('dialog[open]')].pop()||D.body;if(e.parentElement!==top)top.append(e);if(ms)say_=setTimeout(()=>e.remove(),ms)}

// ---- Which of the two was pressed
let at=0;const saving=()=>Date.now()-at<30000,take=()=>{const s=saving();at=0;return s};
D.addEventListener('click',e=>{const s=e.target.closest?.('.ymS');if(!s){if(e.isTrusted)at=0;return}
 e.preventDefault();e.stopPropagation();const b=s._b;if(!b?.isConnected||s.disabled||b.disabled)return;
 // Saving needs no "press again" question
 const q='sure' in b.dataset;b.dataset.sure=1;at=Date.now();try{b.click()}finally{if(!q)delete b.dataset.sure}},true);
function twin(b){if(b._s?.isConnected&&b._s.previousElementSibling===b)return;b._s?.remove();const s=D.createElement('button');s.type='button';s.className=b.className.replace(/\b(ymH|ymS)\b/g,'').trim()+' ymS';s._b=b;b._s=s;s.textContent=b.dataset.pdf||w(0);s.disabled=b.disabled;if(b.dataset.a)s.dataset.id=b.dataset.id||'';b.after(' ',s)}
const scan=n=>{if(n.nodeType!==1)return;if(n.matches('[data-pdf]'))twin(n);n.querySelectorAll('[data-pdf]').forEach(twin)};

// ---- Parts from the net, only when a file is made
const lib=(x,p,ok)=>ok()?Promise.resolve():new Promise((y,n)=>{const s=x.document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/'+p;s.onload=()=>ok()?y():n(new Error(p));s.onerror=()=>n(new Error(p));x.document.head.append(s)});
const day=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()}`};
const clean=s=>String(s||'').replace(/[\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/[\\/:*?"<>|#%\n\r\t]+/g,' ').replace(/\s+/g,' ').trim().slice(0,80);
const fname=n=>`${clean(n)||'YMARAZ'} ${day()}.pdf`;
const seen=e=>e&&e.getClientRects().length>0;
function screenName(){if(window.ymaPdf.file)return window.ymaPdf.file();const o=[...D.querySelectorAll('dialog[open]')].pop(),L=[...(o||D).querySelectorAll('h1,h2')].filter(seen);const app=clean((D.title||'').split(/\s[|–-]\s/)[0]);const t=clean(L[0]?.textContent)||app;return /^\S+ \d{4}$/.test(t)?(window.ymaTr||String)('לוח שנה')+' '+t:t}
function give(blob,name){const a=D.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=fname(name);D.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);say(w(2),false,3500)}

// ---- A document -> A4 pages. The page size and the margins are those of its @page rule, and lines are never cut in the middle
const MM=96/25.4,UNIT={mm:1,cm:10,in:25.4,px:1/MM,pt:25.4/72},mm=s=>{const m=String(s).match(/^([\d.]+)(mm|cm|in|px|pt)?$/);return m?+m[1]*(UNIT[m[2]]||1):NaN};
function paperOf(d){let z='',m='';const used=n=>[...d.body.querySelectorAll('main *')].slice(0,60).some(e=>d.defaultView.getComputedStyle(e).page===n);const go=R=>{for(const r of R){if(r.cssRules&&r.type===4){if(/print/.test(r.conditionText||r.media.mediaText))go(r.cssRules)}else if(r.type===6&&(!r.selectorText||used(r.selectorText))){z=r.style.getPropertyValue('size')||z;m=r.style.getPropertyValue('margin')||m}}};
 for(const s of d.styleSheets)try{go(s.cssRules)}catch{}
 let S=[210,297];const n=z.match(/([\d.]+(?:mm|cm|in|px|pt))\s+([\d.]+(?:mm|cm|in|px|pt))/);if(n)S=[mm(n[1]),mm(n[2])];if(/landscape/.test(z)&&S[0]<S[1])S.reverse();
 let M=m.trim()?m.trim().split(/\s+/).map(mm):[10];if(M.some(isNaN))M=[10];return {S,M:[M[0],M[1]??M[0],M[2]??M[0],M[3]??M[1]??M[0]],free:!z}}
const ROWS='tr,h1,h2,h3,h4,p,li,.card,.chip,.sp,.hday,.pb,.ps,.row,img,svg';
// pages: which elements each take a sheet of their own
async function make(f,name,pages,raw){const x=f.contentWindow,d=x.document;let {S,M,free}=paperOf(d);
 f.style.cssText='position:fixed;left:-20000px;top:0;border:0;visibility:visible;background:#fff';const size=()=>{f.style.width=Math.round((S[0]-M[1]-M[3])*MM)+'px';f.style.height=Math.round((S[1]-M[0]-M[2])*MM)+'px'};size();
 d.documentElement.style.setProperty('overflow','hidden','important'); // a scroll bar would push the text out of the picture
 await Promise.all([...d.images].map(i=>i.decode().catch(()=>{})));await Promise.race([d.fonts?.ready,new Promise(r=>setTimeout(r,4000))]);
 await lib(x,'html2canvas-pro@2.7.0/dist/html2canvas-pro.min.js',()=>x.html2canvas);await lib(window,'jspdf@2.5.2/dist/jspdf.umd.min.js',()=>window.jspdf);
 // A table wider than the page: the sheet is turned, and what is still too wide gets smaller
 const wide=()=>Math.max(d.documentElement.scrollWidth,...[...d.querySelectorAll('table')].map(t=>Math.ceil(t.getBoundingClientRect().width)+16));
 if(free&&wide()>f.clientWidth*1.12){S=[297,210];size()}if(wide()>f.clientWidth+2)f.style.width=wide()+'px';await new Promise(r=>setTimeout(r,60));
 const pdf=new window.jspdf.jsPDF({unit:'mm',format:S,orientation:S[0]>S[1]?'landscape':'portrait',compress:true}),VW=f.clientWidth,PW=S[0]-M[1]-M[3],PH=S[1]-M[0]-M[2],k=VW/PW,page=PH*k,SC=Math.min(3,Math.max(2,794*2/VW));
 const P=[...d.querySelectorAll(pages)].filter(e=>!e.parentElement.closest(pages)),flow=d.body.classList.contains('flow'),secs=P.length&&!flow?P:[d.body];let first=true;
 // For <body> the library counts from the top of the document, not of the element
 const shot=(e,y,h)=>x.html2canvas(e,{scale:SC,backgroundColor:'#fff',logging:false,useCORS:true,x:e===d.body?e.getBoundingClientRect().left:0,y:y+(e===d.body?e.getBoundingClientRect().top:0),width:Math.ceil(e.getBoundingClientRect().width),height:Math.ceil(h),ignoreElements:o=>secs.length>1&&o!==e&&secs.includes(o),windowWidth:VW,windowHeight:f.clientHeight,scrollX:0,scrollY:0});
 for(const e of secs){if(secs.length>5)say(w(1)+' '+(secs.indexOf(e)+1)+'/'+secs.length);const R=e.getBoundingClientRect(),H=e===d.body?Math.max(R.height,...[...e.children].map(c=>c.getBoundingClientRect().bottom-R.top)):R.height;if(H<2)continue;
  const bot=[...e.querySelectorAll(ROWS)].map(c=>c.getBoundingClientRect()).filter(r=>r.height&&r.height<page*.6).map(r=>[r.top-R.top,r.bottom-R.top]);
  const heads=[...e.querySelectorAll('thead')].map(t=>{const a=t.getBoundingClientRect(),b=t.closest('table').getBoundingClientRect();return {y:a.top-R.top,h:a.height,end:b.bottom-R.top}}).filter(t=>t.h&&t.h<page*.25);
  if(d.body.dataset.one){const c=await shot(e,0,H),q=Math.min(PW/(c.width/SC),PH/(c.height/SC));if(!first)pdf.addPage(S,S[0]>S[1]?'landscape':'portrait');first=false;pdf.addImage(c.toDataURL('image/jpeg',.9),'JPEG',M[3]+(PW-c.width/SC*q)/2,M[0],c.width/SC*q,c.height/SC*q);continue}
  for(let y=0;y<H-2;){const hd=y?heads.find(t=>t.y+t.h<=y+1&&t.end>y+4):null,room=page-(hd?hd.h:0);let h=Math.min(room,H-y);
   if(y+h<H-2){ // the lowest line that ends inside the page and that no other line crosses
    const cut=bot.map(r=>r[1]).filter(v=>v>y+room*.45&&v<=y+h&&!bot.some(r=>r[0]<v-1&&r[1]>v+1&&r[1]-r[0]<room*.3)).reduce((a,b)=>Math.max(a,b),0);if(cut)h=cut-y}
   else if(!first&&H-y<6&&y)break;
   if(!first)pdf.addPage(S,S[0]>S[1]?'landscape':'portrait');first=false;let top=M[0];
   if(hd){const c=await shot(e,hd.y,hd.h);pdf.addImage(c.toDataURL('image/jpeg',.9),'JPEG',M[3],top,c.width/SC/k,c.height/SC/k);top+=hd.h/k}
   const c=await shot(e,y,h);pdf.addImage(c.toDataURL('image/jpeg',.9),'JPEG',M[3],top,c.width/SC/k,c.height/SC/k);y+=h}}
 const out=pdf.output('blob');if(raw)return out;give(out,name)}

// ---- The open screen, as it is printed: a copy of the page in which the printing rules always hold
function printCss(R){let o='';for(const r of R){if(r.type===4){const m=r.conditionText||r.media.mediaText;if(/\bprint\b/.test(m)&&!/not\s+print/.test(m))o+=printCss(r.cssRules);else if(/\bscreen\b/.test(m))continue;else o+=`@media ${m}{${printCss(r.cssRules)}}`}
  else if(r.type===12)o+=`@supports ${r.conditionText}{${printCss(r.cssRules)}}`;else o+=r.cssText+'\n'}return o}
async function screen(name){const f=D.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;left:-20000px;top:0;width:794px;height:1100px;border:0';let S='';
 for(const s of D.styleSheets){let r=null;try{r=s.cssRules}catch{}if(r)S+=`<style>${printCss(r).replace(/<\/style/gi,'')}</style>`;else if(s.href)S+=`<link rel="stylesheet" href="${s.href.replace(/"/g,'&quot;')}">`}
 dispatchEvent(new Event('beforeprint'));const C=D.documentElement.cloneNode(true),A=D.documentElement.querySelectorAll('input,select,textarea'),B=C.querySelectorAll('input,select,textarea');
 A.forEach((a,i)=>{const b=B[i];if(!b)return;if(a.type==='checkbox'||a.type==='radio')b.toggleAttribute('checked',a.checked);else if(a.tagName==='SELECT')[...b.options].forEach((o,j)=>o.toggleAttribute('selected',a.options[j].selected));else if(a.tagName==='TEXTAREA')b.textContent=a.value;else b.setAttribute('value',a.value)});
 C.classList.remove('dark');C.querySelector('body').classList.remove('dark-design'); // paper is always light
 const o=[...C.querySelectorAll('dialog[open]')].pop();C.querySelectorAll('script,link,style,iframe,template,dialog:not([open]),.ymM,.ymD,#ymPdf,.ysB>i,.ysM').forEach(e=>e.remove());
 // A window that is open over the page is what is printed
 if(o){const b=C.querySelector('body');o.removeAttribute('open');const n=D.createElement('div');n.className=o.className;n.id=o.id;n.append(...o.childNodes);b.replaceChildren(n)}
 S+='<style>html,body{background:#fff!important;height:auto!important;min-height:0!important;overflow:visible!important;margin:0!important}*{animation:none!important;transition:none!important;letter-spacing:normal!important}.scroll,.snt{overflow:visible!important;max-height:none!important}.noprint{display:none!important}</style>';
 D.body.append(f);const x=f.contentWindow;x.document.open();x.document.write('<!doctype html>'+C.outerHTML.replace(/<head([^>]*)>/i,(m)=>m+`<base href="${location.origin}/">`+S));x.document.close();
 try{await Promise.all([...x.document.querySelectorAll('link')].map(l=>l.sheet?0:new Promise(r=>{l.onload=l.onerror=r;setTimeout(r,4000)})));await make(f,name||screenName(),'.cardwin .paper')}finally{f.remove();dispatchEvent(new Event('afterprint'))}}

let busy=false;
async function run(fn){if(busy)return;busy=true;say(w(1));try{await fn()}catch(e){console.warn('PDF',e);say(w(3),true,7000)}finally{busy=false}}
const real=window.print.bind(window);window.print=()=>{if(take())run(()=>screen());else real()};
// A document in a frame of its own (a delivery note, a label, a report)
function print(x,name){if(!take()){x.focus();x.print();return}const f=x.frameElement;run(async()=>{try{await make(f,name||clean(x.document.querySelector('h1,h2')?.textContent)||screenName(),'.l,.d,.print-field')}finally{f.remove()}})}
// A page of HTML -> a PDF file that is not downloaded, for a mail
async function blob(html,pages){const f=D.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;left:-20000px;top:0;width:794px;height:1123px;border:0';D.body.append(f);const x=f.contentWindow;x.document.open();x.document.write(html);x.document.close();try{return await make(f,'',pages,true)}finally{f.remove()}}
// For an app that builds the file by itself: ask saving() before, done() when it starts
window.ymaPdf={print,blob,page:n=>run(()=>screen(n)),saving,take,give,say:i=>say(i==null?'':w(i),i===3,i>1?5000:0),name:fname};
const T=window.YMA_DICT||(window.YMA_DICT={});`הדפסה|Print|พิมพ์
הדפסת התעודה|Print the note|พิมพ์ใบส่งของ
הדפסת המדבקות|Print the labels|พิมพ์ฉลาก
שמירה כקובץ PDF|Save as a PDF file|บันทึกเป็นไฟล์ PDF
שמירת התעודה כקובץ PDF|Save the note as a PDF file|บันทึกใบส่งของเป็นไฟล์ PDF
שמירת המדבקה כקובץ PDF|Save the label as a PDF file|บันทึกฉลากเป็นไฟล์ PDF
שמירת המדבקות כקובץ PDF|Save the labels as a PDF file|บันทึกฉลากเป็นไฟล์ PDF
מדבקה|Label|ฉลาก
מדבקות|Labels|ฉลาก`.split('\n').forEach(l=>{const [h,e,t]=l.split('|');T[h]||(T[h]=[e,t])});
if(D.body)scan(D.body);
new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes'){const b=m.target;if(b._s&&b._s.disabled!==b.disabled)b._s.disabled=b.disabled;continue}for(const n of m.addedNodes)scan(n)}}).observe(D.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
})();
