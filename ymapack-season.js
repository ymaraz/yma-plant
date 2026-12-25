// Packing house: season change, archive and recycle bin (screens in yma-season.js). All crops change season together.
// A closed season is kept whole in pk_archive: one line for each row, with the name of its table.
window.ymaPackSeason=function(X){'use strict';
const {D,NAME,main,db,run,toast,num,nf,sum,fmt,K,uniq,any,LN,plotN,load,me}=X;
const crop=t=>t==='delivery_notes'||t==='default_presets'||t==='growers'||/^(packing_|stock_)/.test(t)?'m':/^yg_/.test(t)?'g':null,cr=c=>c?`<span class="cr ${c}">${NAME[c]}</span> `:'';
const day=t=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date(t)),k=v=>({k:v??''}),lots=p=>uniq(LN(p).map(l=>plotN(l.plot))).join(' + ');
const ROW={customers:'לקוח',growers:'מגדל',yg_growers:'מגדל',packaging:'אריזה',sizes:'גודל',qualities:'איכות',pallets:'סוג משטח',transit:'טרנזיט',produce_varieties:'זן',product_tree:'עץ מוצרים',pk_fridges:'מקרר',pk_items:'פריט נלווה',pk_suppliers:'ספק'},LIST={variety:'זן',size:'גודל',quality:'איכות',pack:'אריזה',ptype:'סוג משטח',transit:'טרנזיט'};
async function archive(s){const A={};for(let i=0;;i+=1000){const r=await run(db.from('pk_archive').select('id,tbl,data').eq('season',s).order('id').range(i,i+999));for(const x of r)(A[x.tbl]=A[x.tbl]||[]).push(x.data);if(r.length<1000)break}
 const g=t=>A[t]||[],price=new Map(g('pk_prices').map(x=>[x.id,num(x.price)])),pr=any('price'),no=new Map([...g('delivery_notes'),...g('yg_notes')].map(n=>[n.id,n])),items=new Map(D.lists.item.map(x=>[x.id,x.name])),by=(a,b)=>String(b.d||'').localeCompare(String(a.d||''));
 const P=[...g('packing_pallets').map(p=>({...p,c:'m',d:p.entry_date,n:no.get(p.delivery_note_id)})),...g('yg_pallets').map(p=>({...p,c:p.crop||'g',d:p.entry_date,n:no.get(p.note_id)}))].sort(by);
 const N=[...g('delivery_notes').map(n=>({...n,c:'m',d:day(n.issued_at)})),...g('yg_notes').map(n=>({...n,c:'g',d:n.note_date,cs:X.CR.filter(c=>P.some(p=>p.n?.id===n.id&&p.c===c))}))].sort((a,b)=>b.note_no-a.note_no),of=n=>P.filter(p=>p.n?.id===n.id);
 const W=[...g('packing_work').map(w=>({c:'m',d:w.work_date,l:w.field_ids||[]})),...g('yg_workdays').map(w=>({c:w.crop||'g',d:w.work_date,l:w.plot_ids||[],note:w.note}))].sort(by);
 const M=[...g('stock_movements').map(m=>({c:'m',d:m.move_date,k:m.packaging,n:m.direction==='in'?num(m.boxes):-num(m.boxes),note:m.ref||m.note})),...g('yg_moves').map(m=>({c:m.crop||'g',d:m.move_date,k:m.packaging,n:num(m.boxes),note:m.note})),...g('pk_item_moves').map(m=>({d:m.move_date,k:items.get(m.item_id),n:num(m.qty),note:m.note})),
  ...g('packing_supplies').flatMap(r=>[['box_230','ארגז 230'],['box_250','ארגז 250'],['container_25','מיכל 25']].filter(x=>num(r[x[0]])).map(x=>({c:'m',d:r.entry_date,k:x[1],n:num(r[x[0]])})))].sort(by);
 const srt=new Map(g('pk_sorts').map(x=>[x.intake_id,x])),I=g('pk_intake').map(x=>({...x,c:x.crop,d:x.entry_date,s:srt.get(x.id)})).sort(by),S=g('stock_counts').map(x=>({...x,c:'m',d:x.count_date})).sort(by),nm=c=>NAME[c]||'',nn=n=>n.cs?.length?n.cs.map(nm).join(' + '):nm(n.c);
 const all=[...P.map(p=>['משטח',nm(p.c),k(p.pallet_no),p.d]),...N.map(n=>['תעודת משלוח',nn(n),k(n.note_no+' '+n.customer_name),n.d]),...I.map(x=>['תעודת כניסה',nm(x.c),k(x.no+' '+(plotN(x.plot_id)||x.grower||'')),x.d]),...W.map(w=>['יום עבודה',nm(w.c),k(w.l.map(plotN).filter(Boolean).join(', ')),w.d]),...M.map(m=>['תנועת מלאי',nm(m.c),k(m.k),m.d]),...S.map(x=>['ספירת מלאי',nm(x.c),x.total_counted,x.d])].sort((a,b)=>String(b[3]).localeCompare(String(a[3]))).map(r=>[r[0],r[1],r[2],fmt(r[3])]);
 return {group:'גידול',views:[{k:'all',n:'הכול',g:1,cols:['סוג','גידול','פריט','תאריך'],rows:all},
  {k:'pallets',n:'משטחים',g:0,cols:['גידול','משטח','תאריך','מגדל','חלקה','זן','גודל','איכות','אריזה','ארגזים','משקל (ק״ג)',...(pr?['מחיר']:[]),'תעודת משלוח','לקוח'],rows:P.map(p=>[nm(p.c),k(p.pallet_no),fmt(p.d),k(p.grower),k(lots(p)),k(p.variety),k(p.size),k(p.quality),k(p.packaging),num(p.box_count),num(p.weight_kg),...(pr?[price.get(p.id)??'']:[]),k(p.n?.note_no),k(p.n?.customer_name)])},
  {k:'notes',n:'תעודות משלוח',g:0,cols:['גידול','מספר','תאריך','לקוח','משטחים','ארגזים','משקל (ק״ג)'],rows:N.map(n=>{const l=of(n);return [nn(n),k(n.note_no),fmt(n.d),k(n.customer_name),l.length,sum(l,p=>p.box_count),sum(l,p=>p.weight_kg)]})},
  {k:'intake',n:'קבלת תוצרת',g:0,cols:['גידול','מספר','תאריך','מגדל','חלקה','משקל (ק״ג)','יצוא (ק״ג)','שוק מקומי (ק״ג)','בררה (ק״ג)','הערה'],rows:I.map(x=>[nm(x.c),k(x.no),fmt(x.d),k(x.grower),k(plotN(x.plot_id)),num(x.weight_kg),x.s?num(x.s.export_kg):'',x.s?num(x.s.local_kg):'',x.s?num(x.s.cull_kg):'',k(x.note)])},
  {k:'work',n:'מעקב עבודה',g:0,cols:['גידול','תאריך','חלקות','הערה'],rows:W.map(w=>[nm(w.c),fmt(w.d),k(w.l.map(plotN).filter(Boolean).join(', ')),k(w.note)])},
  {k:'moves',n:'תנועות מלאי',g:0,cols:['גידול','תאריך','פריט','יחידות','הערה'],rows:M.map(m=>[nm(m.c),fmt(m.d),k(m.k),m.n,k(m.note)])},
  {k:'counts',n:'ספירת מלאי',cols:['תאריך','נספר','מחושב','הפרש','הערה'],rows:S.map(x=>[fmt(x.d),num(x.total_counted),num(x.total_computed),num(x.total_diff),k(x.note)])}]}}
function item(t,d){const c=d.crop||crop(t),r=(kind,text)=>({kind,text:cr(c)+text});
 if(t==='packing_pallets'||t==='yg_pallets')return r('משטח',K(d.pallet_no)+', '+K(d.variety)+', '+fmt(d.entry_date));
 if(t==='delivery_notes'||t==='yg_notes')return {kind:'תעודת משלוח',text:K(d.note_no+', '+d.customer_name)};
 if(t==='pk_intake')return r('תעודת כניסה',K(d.no)+', '+K(plotN(d.plot_id)||d.grower)+', '+nf(d.weight_kg)+' ק״ג');
 if(t==='pk_sorts')return r('מיון',nf(d.export_kg+(d.cull_kg||0))+' ק״ג, '+fmt(d.sort_date));
 if(t==='packing_work'||t==='yg_workdays')return r('מעקב עבודה',fmt(d.work_date)+', '+K((d.field_ids||d.plot_ids||[]).map(plotN).filter(Boolean).join(', ')));
 if(t==='stock_movements'||t==='yg_moves'||t==='pk_item_moves')return r('תנועת מלאי',K(d.packaging||D.lists.item.find(i=>i.id===d.item_id)?.name)+', '+nf(d.boxes??d.qty)+', '+fmt(d.move_date));
 if(t==='stock_counts')return r('ספירת מלאי',fmt(d.count_date)+', '+nf(d.total_counted));
 if(t==='pk_crates')return r('ארגזים אצל מגדלים',K(d.grower)+', '+nf(d.qty)+', '+fmt(d.move_date));
 if(/presets$/.test(t))return r('ערכת ברירת מחדל',K(d.name));
 return r('שורה בטבלה',(ROW[t]||LIST[d.kind]||'')+': '+K(d.name||d.variety||d.description))}
return window.ymaSeason({app:'ymapack',name:'בית האריזה',file:'YmaPack',ink:'var(--blue)',db,run,toast,back:'#set',el:()=>main,on:s=>location.hash==='#set/'+s,admin:()=>me().role==='admin',can:any,reload:load,after:async()=>{await load();dispatchEvent(new HashChangeEvent('hashchange'))},archive,item,
 plan(){const free=D.pallets.filter(p=>p.note==null).length;return {counts:[[D.pallets.length,'משטחים'],[D.notes.length,'תעודות משלוח'],[D.days.length,'ימי עבודה'],[D.moves.length,'תנועות מלאי']],out:['משטחים, גם אלה שלא יצאו','תעודות ומשלוחים','קבלת תוצרת ומיון','מעקב עבודה','תנועות וספירות מלאי'],stay:['כל הטבלאות: לקוחות, מגדלים, אריזות, גדלים','מלאי האריזות והפריטים שנשאר, כיתרת פתיחה','ארגזים אצל מגדלים','מספור תעודות המשלוח ממשיך מהמספר האחרון','תעודות הכניסה מתחילות שוב מ־1'],warn:free?'יש '+free+' משטחים שעוד לא יצאו בתעודה. גם הם יעברו לארכיון.':''}}})};
