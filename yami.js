// Yami, the personal assistant, at the bottom right of every app. yma-core.js loads this file; the answers come from api/yami.js.
// He speaks only Hebrew, in every language of the site.
// He lives in a shadow root, so the styles and the translation of the page do not touch him. He opens beside the page on a wide screen and over it on a phone.
(function(){'use strict';if(window.yami)return;window.yami=true;
const D=document;
const TX={ask:'שאל את Yami',
sub:'העוזר האישי שלך',
hi:'היי, אני Yami. במה אפשר לעזור?',
ph:'שאל את Yami…',
send:'שלח',
close:'סגירת Yami',
fresh:'שיחה חדשה',
busy:'Yami בודק בנתונים…',
to:'אל',
subj:'נושא',
body:'הטיוטה, אפשר לשנות',
copy:'העתקה',
copied:'הועתק',
mail:'פתיחה במייל',
note:'Yami לא שולח. אתה שולח בעצמך.',
card:'הבינה המלאכותית של Yami עוד לא הופעלה. מנהל ראשי מפעיל אותה.',
limit:'נגמרה מכסת השאלות של היום. אפשר לשאול אותי שוב מחר.',
auth:'צריך להתחבר מחדש לאתר.',
net:'אין חיבור לאינטרנט. נסה שוב.',
err:'לא הצלחתי לענות. נסה שוב בעוד רגע.'},t=k=>TX[k];
const Q={day:'מה חשוב היום?',
late:'מה באיחור?',
pack:'כמה נארז היום?',
ymawatermelon:'מה יש היום באבטיח?',
ymagrape:'אילו ריסוסים עוד לא בוצעו בענבים?',
ymadate:'אילו עבודות נשארו בתמרים?',
dateseason:'כמה נשאר בהוראות הייצור?',
ymafreeze:'מה יוצא מההקפאה בימים הקרובים?',
ymapack:'כמה פרי עוד לא מוין?',
ymareport:'תסכם לי את השבוע',
ymavehicles:'למי נגמר הטסט בחודש הקרוב?'};
const page=(location.pathname.match(/^\/([a-z]+)/)||[])[1]||'',here=()=>{if(page&&page!=='index')return page;const p=D.getElementById('portal');return !p||p.classList.contains('hidden')?'ymawatermelon':'portal'};
const chips=()=>{const h=here();return [...new Set([Q[h]?h:null,'day',h==='ymatask'||h==='portal'?'late':null,'pack'].filter(Boolean))].map(k=>Q[k])};
const el=(n,c,x)=>{const e=D.createElement(n);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const CSS=`:host{all:initial}*{box-sizing:border-box;margin:0}[hidden]{display:none!important}
#w{font:16px/1.45 Heebo,'Noto Sans Thai',Arial,sans-serif;color:#193324}button,input,textarea{font:inherit;color:inherit}button{cursor:pointer}:focus-visible{outline:3px solid #a678d8;outline-offset:2px}
#f{position:fixed;right:6px;bottom:calc(6px + var(--up,0px) + env(safe-area-inset-bottom));z-index:9000;display:flex;align-items:center;flex-direction:row-reverse;border:0;background:none;padding:0}#f img{width:104px;height:104px;display:block;transition:transform .2s}#f:hover img{transform:translateY(-4px)}
#f span{background:#fff;border:2px solid #c9b2de;color:#3d2358;border-radius:18px 18px 4px 18px;padding:7px 13px;font-weight:700;opacity:0;visibility:hidden;transition:opacity .3s}#f.s span,#f:hover span,#f:focus-visible span{opacity:1;visibility:visible}
#p{position:fixed;right:20px;bottom:20px;z-index:9001;width:400px;height:min(700px,calc(100dvh - 40px));background:#fff;border:1px solid #c9b2de;border-radius:22px;box-shadow:0 14px 40px #3d235840;display:flex;flex-direction:column;overflow:hidden}
.h{flex:none;display:flex;align-items:center;gap:10px;background:#efe4f9;color:#3d2358;padding:6px 12px 0}.h img{width:92px;height:92px}.h div{flex:1;min-width:0}.h b{display:block;font-size:22px;line-height:1.25}.h small{font-size:14px}.h button{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:#fff;display:grid;place-items:center}
#l{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px;display:flex;flex-direction:column;gap:10px;background:#fbf8fe}.u,.y{padding:10px 14px;overflow-wrap:anywhere;white-space:pre-line}.u{align-self:flex-end;max-width:85%;background:#6b3fa0;color:#fff;border-radius:16px 16px 4px 16px}.y{align-self:flex-start;max-width:94%;min-width:40%;background:#fff;border:1px solid #e0d2ee;border-radius:16px 16px 16px 4px}[dir=rtl] .u{border-radius:16px 16px 16px 4px}[dir=rtl] .y{border-radius:16px 16px 4px 16px}
.r{display:flex;justify-content:space-between;gap:14px;padding:7px 0;border-top:1px solid #ece4f3}.r:first-of-type{margin-top:8px}.r span:last-child{color:#46564c;text-align:end;flex:0 1 auto}.y a{display:inline-block;margin-top:8px;color:#6b3fa0;font-weight:700;text-decoration:none;padding:6px 0}.y a:hover{text-decoration:underline}
.d{margin-top:10px;background:#fef3e7;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;font-size:15px}.d textarea{width:100%;min-height:170px;resize:vertical;border:1px solid #d9b98f;border-radius:10px;background:#fff;padding:8px 10px}.d div{display:flex;flex-wrap:wrap;gap:8px}.d small{font-size:14px;color:#5c4526}
.b{min-height:44px;border:0;border-radius:12px;background:#6b3fa0;color:#fff!important;font-weight:700!important;padding:0 18px;display:inline-flex!important;align-items:center;text-decoration:none!important;margin:0!important;padding:0 18px!important}.b.k{background:#ece4f3;color:#3d2358!important}.b:disabled{opacity:.55;cursor:default}.w{color:#5b4a72;font-size:15px}
.c{flex:none;border-top:1px solid #e6dcef;padding:10px 12px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}#q{display:flex;flex-wrap:wrap;gap:6px}#q button{min-height:44px;padding:6px 13px;border:1px solid #c9b2de;border-radius:22px;background:#fff;color:#4a2b69;font-size:15px;text-align:start}form{display:flex;gap:8px}form input{flex:1;min-width:0;height:46px;border:1px solid #a996bd;border-radius:12px;background:#fff;padding:0 12px}
@media(max-width:820px){#f img{width:84px;height:84px}#p{right:0;bottom:0;width:100%;height:100dvh;border:0;border-radius:0;padding-top:env(safe-area-inset-top);background:#efe4f9}.h img{width:76px;height:76px}.c{background:#fff}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}@media print{:host,#w{display:none!important}}`;
// The page makes room for him. Its side menu is fixed to the right edge in Hebrew, so it moves too
const PAGE=`@media(min-width:1180px){html.yami-open body{padding-right:420px!important}html.yami-open[dir=rtl] #shell>nav,html.yami-open[dir=rtl] header>.brand{margin-right:420px}}
@media(min-width:821px){html.yami-on #shell>nav{padding-bottom:120px}}@media(max-width:820px){html.yami-on body{padding-bottom:84px}}@media print{html.yami-on body{padding:0!important}}`;

let db,uid,host,R,P,talk=[],busy=false,ctl=null;const $=s=>R.querySelector(s),KEY=()=>'yamiTalk:'+uid;
const token=async()=>(await db.auth.getSession()).data?.session?.access_token;
const store=()=>{try{sessionStorage.setItem(KEY(),JSON.stringify(talk.slice(-20)))}catch{}};
const mood=m=>{const i=$('.h img');if(i)i.src=P[m]||P.hello};
function draft(d){const b=el('div','d');if(d.to)b.append(el('span','',t('to')+': '+d.to));if(d.subject)b.append(el('span','',t('subj')+': '+d.subject));
 const a=el('textarea');a.value=d.body;a.maxLength=5000;a.setAttribute('aria-label',t('body'));a.oninput=()=>{d.body=a.value;link();store()};const r=el('div'),c=el('button','b',t('copy')),m=el('a','b k',t('mail'));c.type='button';
 const link=()=>{const u='mailto:?subject='+encodeURIComponent(d.subject||'')+'&body='+encodeURIComponent(d.body);m.href=u;m.hidden=u.length>1900};link();
 c.onclick=async()=>{try{await navigator.clipboard.writeText(d.body)}catch{a.select();D.execCommand('copy')}c.textContent=t('copied');mood('wink');setTimeout(()=>c.textContent=t('copy'),1800)};r.append(c,m);b.append(a,r,el('small','',t('note')));return b}
function bubble(m){if(m.role==='user')return el('div','u',m.text);const b=el('div','y');b.append(el('div','',m.text));for(const x of m.rows||[]){const r=el('div','r');r.append(el('span','',x.a),el('span','',x.b));b.append(r)}
 if(m.draft)b.append(draft(m.draft));if(m.link&&/^\/[a-z]*(\.html)?(#[a-z/]+)?$/.test(m.link.href)){const a=el('a','',m.link.name+' ←');a.href=m.link.href;a.onclick=()=>{if(innerWidth<=820)show(false)};b.append(a)}return b}
function draw(){const l=$('#l');l.replaceChildren(bubble({role:'assistant',text:t('hi')}),...talk.map(bubble));if(busy)l.append(el('div','w',t('busy')));const q=$('#q');q.replaceChildren(...chips().map(x=>{const b=el('button','',x);b.type='button';b.disabled=busy;b.onclick=()=>ask(x);return b}));q.hidden=talk.length>5&&innerWidth<=820;$('#s').disabled=busy;$('#n').hidden=!talk.length;
 const last=l.lastElementChild;if(last&&talk.length&&!busy)l.scrollTop=Math.max(0,last.offsetTop-l.offsetTop-60);else l.scrollTop=l.scrollHeight}
// What he said is given back to him as text, so a question may continue the one before it. A question that got no answer is left out
const past=()=>talk.filter((m,i)=>!m.bad&&!talk[i+1]?.bad).map(m=>({role:m.role,content:m.role==='user'?m.text:[m.text,...(m.rows||[]).map(x=>x.a+': '+x.b),m.draft?.body].filter(Boolean).join('\n')}));
async function ask(x){x=x.trim();if(!x||busy)return;talk.push({role:'user',text:x});busy=true;draw();mood('think');const c=ctl=new AbortController(),clock=setTimeout(()=>c.abort(),65000);let a;
 try{const k=await token();if(!k)a={bad:'auth'};else{const r=await fetch('/api/yami',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},body:JSON.stringify({messages:past().slice(-10),app:here()})}),j=await r.json().catch(()=>({}));a=r.ok&&j.text?j:{bad:['card','auth','limit'].includes(j.error)?j.error:'err'}}}catch(e){a={bad:navigator.onLine===false?'net':'err'}}
 clearTimeout(clock);if(ctl!==c)return;busy=false;talk.push(a.bad?{role:'assistant',text:t(a.bad),bad:true}:{role:'assistant',text:a.text,rows:a.rows,link:a.link,draft:a.draft});store();draw();mood(a.bad||a.mood==='unsure'?'oops':a.draft?'happy':'explain')}
function show(v){$('#p').hidden=!v;$('#f').hidden=v;D.documentElement.classList.toggle('yami-open',v);if(v){mood(busy?'think':talk.length?'listen':'hello');draw();if(innerWidth>820)$('#i').focus()}else $('#f').focus({preventScroll:true})}
function build(){P=window.yamiPics;const s=el('style');s.id='yamiPage';s.textContent=PAGE;D.head.append(s);host=el('div');host.id='yami';host.setAttribute('translate','no');R=host.attachShadow({mode:'open'});const c=el('style');c.textContent=CSS;const w=el('div');w.id='w';w.dir='rtl';w.lang='he';
 w.innerHTML='<button id="f" type="button" dir="ltr"><img alt=""><span></span></button><section id="p" hidden><div class="h"><img alt=""><div><b>Yami</b><small></small></div><button id="n" type="button"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.500 3.500a2.100 2.100 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button><button id="x" type="button"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div><div id="l" aria-live="polite"></div><div class="c"><div id="q"></div><form><input id="i" type="text" maxlength="1000" autocomplete="off" enterkeyhint="send"><button id="s" class="b"></button></form></div></section>';
 R.append(c,w);$('#f img').src=P.hello;$('#f span').textContent=t('ask');$('#f span').dir=w.dir;$('#f').setAttribute('aria-label',t('ask'));$('.h small').textContent=t('sub');$('#p').setAttribute('aria-label','Yami');for(const [i,k] of [['#x','close'],['#n','fresh']]){$(i).title=t(k);$(i).setAttribute('aria-label',t(k))}$('#i').placeholder=t('ph');$('#i').setAttribute('aria-label',t('ph'));$('#s').textContent=t('send');
 $('#f').onclick=()=>show(true);$('#x').onclick=()=>show(false);$('#n').onclick=()=>{ctl=null;busy=false;talk=[];store();draw();mood('hello');$('#i').focus()};$('form').onsubmit=e=>{e.preventDefault();const i=$('#i'),v=i.value;if(busy||!v.trim())return;i.value='';ask(v)};
 // The shortcuts of the page do not hear what is typed here
 for(const k of ['keydown','keyup','keypress'])host.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Escape'&&!$('#p').hidden)show(false)});
 D.body.append(host);D.documentElement.classList.add('yami-on');try{talk=JSON.parse(sessionStorage.getItem(KEY()))||[]}catch{talk=[]}
 try{if(!sessionStorage.getItem('yamiHi')){sessionStorage.setItem('yamiHi','1');$('#f').classList.add('s');setTimeout(()=>host&&$('#f').classList.remove('s'),7000)}}catch{}
 up();addEventListener('resize',up)}
// Above the bottom bar of YmaWatermelon on a phone
function up(){if(!host)return;const b=D.getElementById('bottomBar'),h=b&&getComputedStyle(b).display!=='none'?b.offsetHeight:0;host.style.setProperty('--up',h+'px')}
function gone(){if(!host)return;try{sessionStorage.removeItem(KEY())}catch{}ctl=null;busy=false;host.remove();host=null;uid=null;talk=[];removeEventListener('resize',up);D.getElementById('yamiPage')?.remove();D.documentElement.classList.remove('yami-on','yami-open')}
let asked;
async function start(){const s=(await db.auth.getSession()).data?.session;if(!s||s.user.id===asked)return;asked=s.user.id;try{const r=await fetch('/api/yami',{headers:{Authorization:'Bearer '+s.access_token}});if(!r.ok||!(await r.json()).on||host)return;
 if(!window.yamiPics)await new Promise((ok,no)=>{const e=el('script');e.src='/yami-pics.js';e.onload=ok;e.onerror=no;D.head.append(e)});uid=s.user.id;build()}catch{asked=null}}
const iv=setInterval(()=>{const c=window.ymaCore?.db;if(!c)return;clearInterval(iv);db=c;start();db.auth.onAuthStateChange((e,s)=>{if(e==='SIGNED_OUT'){gone();asked=null}else if(e==='SIGNED_IN'&&s?.user.id!==asked)setTimeout(()=>{gone();start()},0)});setInterval(()=>host&&up(),1500)},300);
})();
