// Mail to a grower, shared by the packing house and DateSeason: the window, the sending and the "sent" mark of a row.
// A screen calls ymaMail.load(db) with its data, ymaMail.chip(kind,refs,growers) in a cell, and ymaMail.open({...}) from its button.
// The address is that of the grower's card. The server (api/send-mail.js) reads it again by itself and checks the permission.
(function(){'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),T=s=>window.ymaTr?window.ymaTr(s):s,nm=s=>String(s??'').trim();
const css=document.createElement('style');css.textContent=`.chip.nm{background:var(--line,#e6ece8)}#ymMail{border:0;border-radius:18px;padding:24px;width:min(640px,94vw);max-height:92dvh;overflow:auto;box-sizing:border-box;background:var(--sur,#fff);color:var(--ink,#193324)}#ymMail::backdrop{background:#0c1c1480}
#ymMail form{display:flex;flex-direction:column;gap:16px;margin:0}#ymMail h2{margin:0;font-size:22px}#ymMail .w{background:#fff5d1;border:1px solid #e0c060;border-radius:12px;padding:12px 14px;color:#5a4100;margin:0}
#ymMail .to{display:flex;flex-direction:column;gap:8px}#ymMail .p{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;border:1px solid var(--line,#cddbd2);border-radius:12px;padding:10px 14px}#ymMail .p label{display:flex;flex-direction:row;align-items:center;gap:10px;flex:1 1 180px;font-weight:700;margin:0}#ymMail .p input{width:20px;height:20px;min-height:0;margin:0;flex:none}#ymMail .p .st{flex:1 1 100%;font-size:14px;font-weight:600}#ymMail .p .st:empty{display:none}#ymMail .ok{color:#17803f}#ymMail .no{color:#a01c1c}.dark #ymMail .ok{color:#8fe0ad}.dark #ymMail .no{color:#ff9b93}
#ymMail form>label{display:flex;flex-direction:column;gap:6px;font-weight:700;margin:0}#ymMail form>label input,#ymMail textarea{width:100%;box-sizing:border-box;margin:0;font:inherit;font-weight:400}#ymMail textarea{min-height:130px;padding:12px 14px;border:1px solid var(--line2,#bfd3c5);border-radius:12px;background:var(--sur,#fff);color:inherit;resize:vertical;line-height:1.5}
#ymMail .ty{border:0;margin:0;padding:0;min-width:0;display:flex;flex-wrap:wrap;gap:10px}#ymMail .ty legend{font-weight:700;padding:0 0 8px}#ymMail .ty label{flex:1 1 200px;display:flex;flex-direction:row;gap:12px;align-items:flex-start;margin:0;padding:12px 14px;border:2px solid var(--line,#cddbd2);border-radius:12px;color:inherit;cursor:pointer}#ymMail .ty label:has(:checked){border-color:#0d5f56;background:color-mix(in srgb,#0d5f56 9%,transparent)}#ymMail .ty input{width:20px;height:20px;min-height:0;margin:3px 0 0;flex:none;accent-color:#0d5f56}#ymMail .ty b{display:block;font-size:17px}#ymMail .ty small{font-size:14px;font-weight:400}#ymMail .f{font-size:14px;margin:0}#ymMail .b{display:flex;flex-wrap:wrap;gap:10px}#ymMail .e{color:#a01c1c;font-weight:600;margin:0}.dark #ymMail .e{color:#ff9b93}#ymMail .e:empty{display:none}`;document.head.append(css);

let L=new Map(); // kind|ref -> Map(grower -> when it was last sent)
const key=(k,r)=>k+'|'+(Array.isArray(r)?[...r].sort((a,b)=>a-b).join(','):r);
async function load(db,seasons){const m=new Map();for(let i=0;;i+=1000){const {data,error}=await db.from('yma_mails').select('kind,ref,grower,season,sent_at').order('sent_at').order('id').range(i,i+999);if(error||!data)break;
  for(const x of data){if(seasons&&x.season!=null&&x.season!==seasons)continue;const k=x.kind+'|'+x.ref;(m.get(k)||m.set(k,new Map()).get(k)).set(nm(x.grower),x.sent_at)}if(data.length<1000)break}L=m}
const when=t=>new Intl.DateTimeFormat('he-IL',{timeZone:'Asia/Jerusalem',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(t)).replace(',','');
// list: [{name,email}]
function chip(kind,ref,list){const S=L.get(key(kind,ref))||new Map(),A=[...new Map(list.map(x=>[nm(x.name),x])).values()],s=A.filter(x=>S.has(nm(x.name)));
 if(!A.length)return '';const c=(k,h)=>`<span class="chip ${k}">${h}</span>`;
 if(s.length===A.length)return c('g',`<span>נשלח</span> <bdi data-keep>${when(s.map(x=>S.get(nm(x.name))).sort().at(-1))}</bdi>`);if(s.length)return c('y',`<span>נשלח</span> <bdi data-keep>${s.length}/${A.length}</bdi>`);
 return A.some(x=>nm(x.email))?c('nm','לא נשלח'):c('y','אין מייל למגדל')}
const b64=b=>new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>n(new Error('הקובץ לא נוצר. נסו שוב.'));r.readAsDataURL(b)});

// The last mail of several kinds for one grower: kinds [[kind,name]]
function last(kinds,ref,g){const n=nm(g.name),h=kinds.map(([k,t])=>[t,(L.get(key(k,ref))||new Map()).get(n)]).filter(x=>x[1]).sort((a,b)=>new Date(b[1])-new Date(a[1]))[0];return h?`<span class="chip g"><span>${h[0]}</span> <span>נשלח</span> <bdi data-keep>${when(h[1])}</bdi></span>`:chip(kinds[0][0],ref,[g])}
// o.types, instead of kind, subject, text and file: [{k:kind,n:name,s:what it is,subject,text,file}], the user chooses which one is sent. pdf then gets the kind too
// o: {db,kind,refs,list:[{name,email}],subject,text,file,pdf:name=>Promise<Blob>,done}
function open(o){let ty=o.types?.[0];if(ty)o={...o,kind:ty.k,subject:ty.subject,text:ty.text,file:ty.file};const A=[...new Map(o.list.map(x=>[nm(x.name),{name:nm(x.name),email:nm(x.email)}])).values()].filter(x=>x.name),S=ty?new Map():L.get(key(o.kind,o.refs))||new Map(),many=A.length>1;
 const d=document.createElement('dialog');d.id='ymMail';d.setAttribute('aria-labelledby','ymMailT');let busy=false,sent=0,url=[];
 d.innerHTML=`<form><h2 id="ymMailT">שליחת מייל למגדל</h2>${many?'<p class="w">יש כאן תוצרת של כמה מגדלים. כל אחד יקבל מייל נפרד, רק עם מה ששייך לו.</p>':''}${o.types?`<fieldset class="ty"><legend>סוג התעודה</legend>${o.types.map((t,i)=>`<label><input type="radio" name="k" value="${i}"${i?'':' checked'}><span><b>${t.n}</b><small>${t.s}</small></span></label>`).join('')}</fieldset>`:''}
 <div class="to"><b>אל</b>${A.map((x,i)=>`<div class="p"><label><input type="checkbox" data-i="${i}"${x.email&&!(many&&S.has(x.name))?' checked':''}${x.email?'':' disabled'}><bdi data-keep${/[א-ת]/.test(x.name)?' dir="rtl"':''}>${esc(x.name)}</bdi></label>${x.email?`<bdi data-keep dir="ltr">${esc(x.email)}</bdi><button type="button" class="sec sm" data-see="${i}">הצגת הקובץ</button>`:'<span class="no">אין מייל בכרטיס המגדל</span>'}<span class="st" data-st="${i}" role="status">${S.has(x.name)?`<span>נשלח</span> <bdi data-keep>${when(S.get(x.name))}</bdi>`:''}</span></div>`).join('')}</div>
 <label><span>נושא</span><input name="s" maxlength="200" required dir="auto" value="${esc(o.subject)}"></label><label><span>הודעה</span><textarea name="t" maxlength="5000" required dir="auto">${esc(o.text)}</textarea></label>
 <p class="f"><span>קובץ PDF מצורף למייל. המחירים, הלקוח והמשווק לא מופיעים בו.</span></p><p class="e" role="alert"></p><div class="b"><button type="submit">שליחה</button><button type="button" class="sec" data-x>ביטול</button></div></form>`;
 const q=s=>d.querySelector(s),F=q('form'),go=q('[type=submit]'),err=t=>q('.e').textContent=t||'',boxes=()=>[...d.querySelectorAll('[data-i]')],files=new Map(),pdf=n=>{if(!files.has(n)){const p=o.pdf(n,o.kind);files.set(n,p);p.catch(()=>files.delete(n))}return files.get(n)};
 const st=(i,t,c)=>{const e=q(`[data-st="${i}"]`);e.className='st '+(c||'');e.textContent=t},ready=()=>go.disabled=busy||!boxes().some(b=>b.checked);
 F.onchange=e=>{if(e.target.name==='k'&&!busy){ty.subject=F.elements.s.value;ty.text=F.elements.t.value;ty=o.types[+e.target.value];o={...o,kind:ty.k,file:ty.file};F.elements.s.value=ty.subject;F.elements.t.value=ty.text;files.clear();err()}ready()};q('[data-x]').onclick=()=>d.close();d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});d.onclose=()=>{url.forEach(u=>URL.revokeObjectURL(u));d.remove();if(sent)o.done?.()};
 d.querySelectorAll('[data-see]').forEach(b=>b.onclick=async()=>{if(busy)return;b.disabled=true;err();const w=window.open('','_blank');try{const u=URL.createObjectURL(await pdf(A[b.dataset.see].name));url.push(u);if(w)w.location=u;else throw new Error('הדפדפן חסם את החלון החדש. יש לאשר חלונות קופצים לאתר.')}catch(x){w?.close();err(x.message)}finally{b.disabled=false}});
 F.onsubmit=async e=>{e.preventDefault();if(busy)return;err();const {data:{session}}=await o.db.auth.getSession();if(!session)return err('יש להתחבר מחדש');
  busy=true;go.disabled=q('[data-x]').disabled=true;const todo=boxes().filter(b=>b.checked);const ra=[...d.querySelectorAll('[name=k]')];boxes().concat(ra).forEach(b=>b.disabled=true);let bad=0;
  for(const b of todo){const i=b.dataset.i,x=A[i];st(i,'שולח…');
   try{const f=await pdf(x.name);if(f.size>3.2e6)throw new Error('הקובץ גדול מדי למייל');
    const r=await fetch('/api/send-mail',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},body:JSON.stringify({kind:o.kind,refs:[].concat(o.refs),grower:x.name,subject:F.elements.s.value,text:F.elements.t.value,file:o.file,pdf:await b64(f)})}).catch(()=>{throw new Error('אין חיבור לאינטרנט. נסו שוב.')}),j=await r.json().catch(()=>null);
    if(!r.ok)throw new Error(j?.error||'המייל לא נשלח. נסו שוב.');sent++;b.checked=false;const k=key(o.kind,o.refs);(L.get(k)||L.set(k,new Map()).get(k)).set(x.name,new Date().toISOString());st(i,'המייל נשלח','ok')}
   catch(x){bad++;st(i,x.message,'no')}}
  busy=false;q('[data-x]').disabled=false;ra.forEach(b=>b.disabled=false);boxes().forEach(b=>b.disabled=!A[b.dataset.i].email);if(!bad){d.close();return}ready()};
 ready();document.body.append(d);d.showModal();go.focus()}
window.ymaMail={load,chip,last,open};
const D=window.YMA_DICT||(window.YMA_DICT={});`שליחת מייל למגדל|Email the grower|ส่งอีเมลถึงผู้ปลูก
סוג התעודה|Document type|ประเภทเอกสาร
מייל|Email|อีเมล
נשלח|Sent|ส่งแล้ว
לא נשלח|Not sent|ยังไม่ได้ส่ง
אין מייל למגדל|Grower has no email|ผู้ปลูกไม่มีอีเมล
אין מייל בכרטיס המגדל|No email on the grower’s card|ไม่มีอีเมลในบัตรผู้ปลูก
יש כאן תוצרת של כמה מגדלים. כל אחד יקבל מייל נפרד, רק עם מה ששייך לו.|There is produce of several growers here. Each gets a separate email, only with what is theirs.|มีผลผลิตของผู้ปลูกหลายราย แต่ละรายจะได้รับอีเมลแยก เฉพาะของตนเอง
אל|To|ถึง
נושא|Subject|หัวข้อ
הודעה|Message|ข้อความ
הצגת הקובץ|Show the file|ดูไฟล์
קובץ PDF מצורף למייל. המחירים, הלקוח והמשווק לא מופיעים בו.|A PDF file is attached. It does not show prices, the customer or the marketer.|แนบไฟล์ PDF โดยไม่แสดงราคา ลูกค้า และผู้ทำการตลาด
שליחה|Send|ส่ง
שולח…|Sending…|กำลังส่ง…
המייל נשלח|The email was sent|ส่งอีเมลแล้ว
המייל לא נשלח. נסו שוב.|The email was not sent. Try again.|ส่งอีเมลไม่สำเร็จ ลองอีกครั้ง
המייל נדחה. בדקו את הכתובת בכרטיס המגדל.|The email was rejected. Check the address on the grower’s card.|อีเมลถูกปฏิเสธ ตรวจสอบที่อยู่ในบัตรผู้ปลูก
תיבת המייל עוד לא חוברה לאתר. מנהל ראשי מחבר אותה ב-Vercel.|The mailbox is not connected to the site yet. The main admin connects it in Vercel.|ยังไม่ได้เชื่อมต่อกล่องอีเมลกับเว็บไซต์ ผู้ดูแลหลักเชื่อมต่อใน Vercel
תיבת המייל דחתה את הסיסמה. מנהל ראשי מעדכן אותה ב-Vercel.|The mailbox rejected the password. The main admin updates it in Vercel.|กล่องอีเมลปฏิเสธรหัสผ่าน ผู้ดูแลหลักแก้ไขใน Vercel
לשלוח מייל למגדל|Email the grower|ส่งอีเมลถึงผู้ปลูก`.split('\n').forEach(l=>{const [h,e,t]=l.split('|');D[h]||(D[h]=[e,t])});
})();
