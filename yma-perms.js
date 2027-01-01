// Permissions dialog shared by every app on this site.
// A new app adds one entry to APPS with a tile, and appears on the start page of every user by itself, unless it is closed for a user here.
// Its loading screen comes from yma-load.js: the <title> of the page is the name that appears.
// tile.worker: where a plain worker goes instead, to see only his own data. defaultOpen:false keeps an app closed until opened;
// its database functions must check the same rule (perms -> key -> v = true).
// settings: the app's own settings, shown under its name in the settings of all apps: [id, title, text, link, screen it needs (none: main admin only)].
(function(){'use strict';
// What a packing house user may do in the packing house app
const PACK=['shipments','packwork','packsupplies','pallets','customers','dnotes','yg_pal','yg_note','yg_work','pk_intake','pk_sort','pk_crates'];
// screens: [key, name, area, {action: what it allows, in words}]. v sees, a adds, e edits, d deletes, m manages.
const APPS=[
{key:'ymawatermelon',name:'YmaWatermelon',color:'#e8893a',defaultOpen:true,may:u=>!u.packing_only,
 screens:[
 ['dashboard','לוח בקרה','שדה',{v:'לראות את לוח הבקרה'}],
 ['calendar','לוח שנה','שדה',{v:'לראות את לוח השנה'}],
 ['tasks','משימות','שדה',{v:'לראות משימות',e:'לסמן שבוצע ולדווח שעות עבודה',m:'לשנות תאריכים, צוות ופרטי משימה'}],
 ['fields','חלקות ושתילות','שדה',{v:'לראות חלקות ושתילות',a:'להוסיף חלקה או שתילה',e:'לערוך פרטים ותאריכים',d:'למחוק חלקה או שתילה'}],
 ['irrigations','השקיות','שדה',{v:'לראות השקיות',a:'לדווח השקיה',e:'לתקן דיווח השקיה'}],
 ['staff','עובדים וצוותים','שדה',{v:'לראות עובדים וצוותים',a:'להוסיף עובד או צוות',e:'לערוך טלפון ושיוך לצוות'}],
 ['reports','דוחות ונתונים','שדה',{v:'לראות דוחות'}],
 ['trash','סל מחזור','שדה',{v:'לראות מה נמחק',e:'לשחזר רשומה שנמחקה'}],],
 base(u,k,a){if(u.role==='manager')return !u.packing_only;if(k==='tasks')return a==='v'||a==='e';return k==='staff'&&a==='v'}},
{key:'ymatime',name:'YmaTime',color:'#1d4ed8',
 settings:[['agreements','הסכמי עבודה','הפסקות ושעות נוספות','/ymatime.html#agreements','yt_agr'],['holidays','חגים ושבת','לוח החגים ואחוזי התשלום','/ymatime.html#holidays','yt_agr'],['lists','רשימות','סיבות היעדרות ומשימות','/ymatime.html#lists','yt_lists'],['lock','נעילת חודש','אחרי העברה לשכר אי אפשר לשנות דיווחים','/ymatime.html#settings/lock'],['alerts','התראות נוכחות','הודעה בבוקר על דיווחים חסרים מאתמול','/ymatime.html#settings/alerts']],
 defaultOpen:true,may:u=>!u.packing_only,
 tile:{href:'/ymatime.html',worker:'mine',bg:'#eef4ff',line:'#a9c4fb',ink:'#1e3a8a',ring:'#d6e4ff',icon:'<svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round" aria-hidden="true"><circle cx="24" cy="24" r="19"/><path d="M24 13v12l8 5"/></svg>',
  text:{he:'נוכחות, שעות, דוחות לשכר',en:'Attendance, hours, payroll reports',th:'ลงเวลา ชั่วโมงงาน รายงานเงินเดือน'},mine:{he:'דיווח נוכחות והשעות שלי',en:'Clock in and my hours',th:'ลงเวลาและชั่วโมงของฉัน'}},
 screens:[
 ['yt_self','השעות שלו','אישי',{e:'לדווח כניסה ויציאה בעצמו'}],
 ['yt_home','לוח בקרה','ניהול נוכחות',{v:'לראות מי בעבודה היום ואיפה'}],
 ['yt_att','עדכון נוכחות','ניהול נוכחות',{v:'לראות שעות של כל העובדים',a:'להוסיף דיווח לעובד',e:'לתקן שעות',d:'למחוק דיווח'}],
 ['yt_bulk','עדכון מרוכז והעתקה','ניהול נוכחות',{v:'לראות את המסך',e:'לעדכן ולהעתיק לכמה עובדים יחד'}],
 ['yt_people','עובדים','ניהול נוכחות',{v:'לראות את רשימת העובדים',a:'להוסיף עובד',e:'לערוך עובד'}],
 ['yt_reports','דוחות ושכר','ניהול נוכחות',{v:'לראות ולייצא דוחות, תקן וסיכום חודשי'}],
 ['yt_msg','הודעות לעובדים','ניהול נוכחות',{v:'לראות הודעות שנשלחו',a:'לשלוח ולמחוק הודעות'}],
 ['yt_agr','הסכמי עבודה, חגים ושבת','ניהול נוכחות',{v:'לראות הסכמים',a:'להוסיף הסכם',e:'לערוך הסכם',d:'למחוק הסכם'}],
 ['yt_lists','רשימות','ניהול נוכחות',{v:'לראות סיבות ומשימות',a:'להוסיף לרשימה',e:'לערוך ברשימה'}]],
 base(u,k){return k==='yt_self'?u.role==='worker':u.role==='manager'}},
{key:'ymagrape',name:'YmaGrape',color:'#8a1f4d',
 settings:[['season','חילוף עונה','סגירת העונה ופתיחת עונה חדשה','/ymagrape.html#set/season'],['arc','ארכיון','העונות הקודמות, לצפייה בלבד','/ymagrape.html#set/arc','yg_arch'],['trash','סל מחזור','שחזור של מה שנמחק, עד 30 יום','/ymagrape.html#set/trash','yg_trash']],
 defaultOpen:true,may:u=>!u.packing_only,
 tile:{href:'/ymagrape.html',bg:'#fdf0f5',line:'#e3a9c1',ink:'#8a1f4d',ring:'#f6d5e2',icon:'<svg width="56" height="56" viewBox="14 12 56 56" aria-hidden="true"><path d="M42 30c0-6 2-10 6-13" stroke="#6b4a2b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M44 25c5-7 13-7 18-4-3 7-11 9-18 4z" fill="#3b8a45"/><g fill="#8a1f4d"><circle cx="29" cy="36" r="7"/><circle cx="42" cy="36" r="7"/><circle cx="55" cy="36" r="7"/><circle cx="35.5" cy="47" r="7"/><circle cx="48.5" cy="47" r="7"/><circle cx="42" cy="58" r="7"/></g></svg>',
  text:{he:'חלקות, עבודות עונה, ריסוסים',en:'Plots, season work, sprays',th:'แปลง งานประจำฤดูกาล การพ่นยา'}},
 screens:[
 ['yg_home','מסך הבית','ענבים',{v:'לראות את מצב החלקות'}],
 ['yg_tasks','עבודות העונה','ענבים',{v:'לראות את העבודות בכל חלקה',e:'לסמן שבוצע ולדווח מהשטח'}],
 ['yg_crew','צוותים','ענבים',{v:'לראות את הצוותים',a:'להוסיף צוות',e:'לערוך צוות',d:'למחוק צוות'}],
 ['yg_irr','השקיות','ענבים',{v:'לראות השקיות ותוכנית השקיה',a:'לדווח השקיה',e:'לתקן דיווח ותוכנית',d:'למחוק דיווח'}],
 ['yg_data','דוחות ונתונים','ענבים',{v:'לראות ולייצא נתונים'}],
 ['yg_arch','ארכיון','ענבים',{v:'לראות עונות קודמות'}],
 ['yg_trash','סל מחזור','ענבים',{v:'לראות מה נמחק',e:'לשחזר רשומה שנמחקה'}]],
 base(u,k){return u.role==='manager'?!u.packing_only:u.role==='worker'&&k==='yg_tasks'}},
{key:'ymadate',name:'YmaDate',color:'#8a4b14',
 settings:[['season','חילוף עונה','סגירת העונה ופתיחת עונה חדשה','/ymadate.html#set/season'],['arc','ארכיון','העונות הקודמות, לצפייה בלבד','/ymadate.html#set/arc','yd_arch'],['trash','סל מחזור','שחזור של מה שנמחק, עד 30 יום','/ymadate.html#set/trash','yd_trash']],
 defaultOpen:true,may:u=>!u.packing_only,
 tile:{href:'/ymadate.html',bg:'#f8efe5',line:'#cfa57f',ink:'#6b3a16',ring:'#ecd7c1',icon:'<svg width="54" height="58" viewBox="0 0 48 54" aria-hidden="true"><path d="M24 3v14M24 9c-7 1-11 5-12 11M24 9c7 1 11 5 12 11" fill="none" stroke="#4e7a3a" stroke-width="3" stroke-linecap="round"/><ellipse cx="11" cy="29" rx="7" ry="10" fill="#8a4b14"/><ellipse cx="37" cy="29" rx="7" ry="10" fill="#8a4b14"/><ellipse cx="24" cy="35" rx="8" ry="12" fill="#6b3a16"/></svg>',
  text:{he:'חלקות, הפריות, עבודות עונה',en:'Plots, pollination, season work',th:'แปลง การผสมเกสร งานประจำฤดูกาล'}},
 screens:[
 ['yd_home','מסך הבית','תמרים',{v:'לראות את מצב החלקות'}],
 ['yd_tasks','עבודות העונה והפריות','תמרים',{v:'לראות את העבודות בכל חלקה',e:'לסמן שבוצע ולדווח מהשטח'}],
 ['yd_crew','צוותים','תמרים',{v:'לראות את הצוותים',a:'להוסיף צוות',e:'לערוך צוות',d:'למחוק צוות'}],
 ['yd_irr','השקיות','תמרים',{v:'לראות השקיות ותוכנית השקיה',a:'לדווח השקיה',e:'לתקן דיווח ותוכנית',d:'למחוק דיווח'}],
 ['yd_data','דוחות ונתונים','תמרים',{v:'לראות ולייצא נתונים'}],
 ['yd_arch','ארכיון','תמרים',{v:'לראות עונות קודמות'}],
 ['yd_trash','סל מחזור','תמרים',{v:'לראות מה נמחק',e:'לשחזר רשומה שנמחקה'}]],
 base(u,k){return u.role==='manager'?!u.packing_only:u.role==='worker'&&k==='yd_tasks'}},
{key:'dateseason',name:'DateSeason',color:'#a06a00',
 settings:[['season','חילוף עונה','סגירת העונה ופתיחת עונה חדשה','/dateseason.html#set/season'],['arc','ארכיון','העונות הקודמות, לצפייה בלבד','/dateseason.html#set/arc','ds_arch'],['trash','סל מחזור','שחזור של מה שנמחק, עד 30 יום','/dateseason.html#set/trash','ds_trash']],
 defaultOpen:true,may:u=>!u.packing_only,
 tile:{href:'/dateseason.html',bg:'#fff6dc',line:'#e2c06a',ink:'#5a3a00',ring:'#fbe9bd',icon:'<svg width="54" height="54" viewBox="0 0 48 48" aria-hidden="true"><path d="M7 21 24 13l17 8v17H7z" fill="none" stroke="#7a4a00" stroke-width="3" stroke-linejoin="round"/><path d="M24 4v7M24 6c-4 0-6 2-7 5M24 6c4 0 6 2 7 5" fill="none" stroke="#4e7a3a" stroke-width="2.600" stroke-linecap="round"/><ellipse cx="17" cy="30" rx="4" ry="6" fill="#c98a1e"/><ellipse cx="31" cy="30" rx="4" ry="6" fill="#c98a1e"/><ellipse cx="24" cy="31" rx="4" ry="6.500" fill="#7a4a00"/></svg>',
  text:{he:'הוראות ייצור, אגירה, מיון',en:'Production orders, storage, sorting',th:'ใบสั่งผลิต การเก็บ การคัด'}},
 screens:[
 ['ds_home','מסך הבית','עונת התמרים',{v:'לראות את מצב העונה, כולל כל הנתונים'}],
 ['ds_orders','הוראות ייצור','עונת התמרים',{v:'לראות הוראות ייצור',e:'לסמן סטטוס ולעדכן משטחים',a:'להוסיף הוראה',m:'לערוך הוראה ולהעביר לארכיון',d:'למחוק הוראה'}],
 ['ds_stock','אגירה','עונת התמרים',{v:'לראות את האגירה',a:'להוסיף משטח',e:'לערוך, לסמן שנארז ולקבוע יעד',d:'למחוק משטח'}],
 ['ds_proc','תהליכים','עונת התמרים',{v:'לראות את התהליכים',a:'להוסיף משטח',e:'לערוך ולסמן שחזר למיון',d:'למחוק משטח'}],
 ['ds_day','סיכום יומי','עונת התמרים',{v:'לראות את הסיכום היומי והחודשי',a:'להוסיף יום',e:'לערוך יום',d:'למחוק יום'}],
 ['ds_sort','מיון מגדלים','עונת התמרים',{v:'לראות את מיון המגדלים',e:'לשלוח מייל למגדל'}],
 ['ds_priv','הזמנות פרטיות','עונת התמרים',{v:'לראות הזמנות פרטיות',a:'להוסיף הזמנה',e:'לערוך ולסמן הוכן ונלקח',d:'למחוק הזמנה'}],
 ['ds_grow','רשימת מגדלים','עונת התמרים',{v:'לראות את המגדלים',a:'להוסיף מגדל',e:'לערוך מגדל'}],
 ['ds_arch','ארכיון','עונת התמרים',{v:'לראות עונות קודמות'}],
 ['ds_trash','סל מחזור','עונת התמרים',{v:'לראות מה נמחק',e:'לשחזר רשומה שנמחקה'}]],
 base(u,k,a){return u.role==='manager'?!u.packing_only:u.role==='worker'&&k==='ds_orders'&&(a==='v'||a==='e')}},
{key:'ymafreeze',name:'YmaFreeze',color:'#2b8db3',
 settings:[['season','חילוף עונה','סגירת העונה ופתיחת עונה חדשה','/ymafreeze.html#set/season'],['arc','ארכיון','העונות הקודמות, לצפייה בלבד','/ymafreeze.html#set/arc','fz_arch'],['trash','סל מחזור','שחזור של מה שנמחק, עד 30 יום','/ymafreeze.html#set/trash','fz_trash']],
 defaultOpen:true,may:u=>!u.packing_only,
 tile:{href:'/ymafreeze.html',bg:'#e4f4fb',line:'#8cc7e0',ink:'#0e4f6b',ring:'#c5e6f4',icon:'<svg width="52" height="52" viewBox="0 0 48 48" fill="none" stroke="#0e5674" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 5v38M7.5 14.5l33 19M40.5 14.5l-33 19M19 8l5 5 5-5M19 40l5-5 5 5M8 21l6.5-2.5L13 12M40 27l-6.5 2.5L35 36M40 21l-6.5-2.5L35 12M8 27l6.5 2.5L13 36"/></svg>',
  text:{he:'מקררים, חדר הקפאה',en:'Coolers, freezer room',th:'ตู้แช่ ห้องแช่แข็ง'}},
 screens:[
 ['fz_home','מסך הבית','קירור',{v:'לראות את מצב הקירור'}],
 ['fz_cool','מקררים','קירור',{v:'לראות את המקררים',e:'להכניס, להזיז ולהוציא משטחים',m:'לשנות גודל של מקרר'}],
 ['fz_frz','Freezer room 29','קירור',{v:'לראות את הפריזר',a:'להכניס משטחים לפריזר',e:'לערוך ולהוציא משטחים',d:'למחוק משטח מהפריזר'}],
 ['fz_arch','ארכיון','קירור',{v:'לראות עונות קודמות'}],
 ['fz_trash','סל מחזור','קירור',{v:'לראות מה נמחק',e:'לשחזר רשומה שנמחקה'}]],
 base(u){return u.role==='manager'&&!u.packing_only}},
// The packing work of all crops. The yg_ screens hold for the grapes and the dates. grantOnly: a plain worker sees the app only after he was given something in it.
// The database asks the same question by this app's key (yg_can, perm_ok, perm_grant).
{key:'ymapack',name:'YmaPack',color:'#0d5f56',defaultOpen:true,grantOnly:true,may:()=>true,
 settings:[['defaults','ברירת מחדל','ערכות למשטח חדש, שם העסק ומספר תעודה ראשון','/ymapack.html#set/defaults','pk_set'],['print','בקרת מדפסות','גודל, עותקים והדפסה לבד','/ymapack.html#set/print','pk_print'],['cols','בקרת דוחות','מה מופיע בתעודה המודפסת','/ymapack.html#set/cols','pk_print'],['packers','משתמשי YmaPack','מי רואה ועובד רק ב-YmaPack','/ymapack.html#set/packers'],['season','חילוף עונה','סגירת העונה ופתיחת עונה חדשה','/ymapack.html#set/season'],['arc','ארכיון','העונות הקודמות, לצפייה בלבד','/ymapack.html#set/arc','pk_arch'],['trash','סל מחזור','שחזור של מה שנמחק, עד 30 יום','/ymapack.html#set/trash','pk_trash']],
 tile:{href:'/ymapack.html',bg:'#e9f6f3',line:'#8fc7ba',ink:'#0b4a43',ring:'#c8e8e0',icon:'<svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#0d5f56" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.500v9L12 21l-9-4.500z"/><path d="M3 7.500 12 12l9-4.500M12 12v9M7.500 5.250l9 4.500"/></svg>',
  text:{he:'משטחים, תעודות, משלוחים, מלאי',en:'Pallets, notes, shipments, stock',th:'พาเลท ใบส่งของ การจัดส่ง สต็อก'}},
 screens:[
 ['shipments','משלוחים','אבטיח',{v:'לראות משלוחים'}],
 ['packwork','מעקב עבודה','אבטיח',{v:'לראות את מעקב העבודה',a:'להוסיף דיווח עבודה',e:'לערוך דיווח',d:'למחוק דיווח'}],
 ['packsupplies','מעקב אריזות','אבטיח',{v:'לראות את מעקב האריזות'}],
 ['pallets','תעודת משטח','אבטיח',{v:'לראות משטחים',a:'להוסיף משטח',e:'לערוך משטח',d:'למחוק משטח'}],
 ['dnotes','תעודות משלוח','אבטיח',{v:'לראות תעודות',a:'להפיק תעודה',e:'לערוך, לסגור ולפתוח מחדש',d:'לבטל תעודה'}],
 ['invmoves','מלאי ותנועות אריזה','אבטיח',{v:'לראות מלאי',a:'להוסיף תנועה',e:'לערוך תנועה',d:'למחוק תנועה'}],
 ...[['growers','טבלת מגדלים'],['producevar','טבלת תוצרת וזנים'],['sizes','טבלת גדלים'],['qualities','טבלת איכויות'],['palletsmaster','טבלת משטחים'],['packaging','טבלת אריזות'],['transit','טבלת טרנזיט']].map(([k,n])=>[k,n,'אבטיח',{v:'לראות את הטבלה',a:'להוסיף שורה',e:'לערוך שורה',d:'למחוק שורה'}]),
 ['defaults','ברירת מחדל','אבטיח',{v:'לראות את הערכות',a:'להוסיף ערכה',e:'לערוך ערכה',d:'למחוק ערכה'}],
 ['yg_pal','תעודת משטח ומעקב אריזות','ענבים ותמר',{v:'לראות משטחים',a:'להקים משטח',e:'לערוך משטח',d:'למחוק משטח'}],
 ['yg_note','תעודות משלוח ומשלוחים','ענבים ותמר',{v:'לראות תעודות ומשלוחים',a:'להפיק תעודה',e:'לערוך ולסגור תעודה',d:'לבטל תעודה'}],
 ['yg_work','מעקב עבודה','ענבים ותמר',{v:'לראות את מעקב העבודה',a:'להוסיף יום',e:'לערוך יום',d:'למחוק יום'}],
 ['yg_stock','מלאי ותנועות אריזה','ענבים ותמר',{v:'לראות מלאי',a:'להוסיף תנועה',e:'לערוך תנועה',d:'למחוק תנועה'}],
 ['yg_tables','טבלאות, כולל הלקוחות המשותפים','ענבים ותמר',{v:'לראות את הטבלאות',a:'להוסיף שורה',e:'לערוך שורה',d:'למחוק שורה'}],
 ['yg_set','הגדרות וברירת מחדל','ענבים ותמר',{v:'לראות את ההגדרות',e:'לשנות את ההגדרות'}],
 ['customers','טבלת לקוחות','משותף לכל הגידולים',{v:'לראות את הטבלה',a:'להוסיף שורה',e:'לערוך שורה',d:'למחוק שורה'}],
 ['pk_data','נתונים','משותף לכל הגידולים',{v:'לראות ולייצא נתונים'}],
 ['pk_intake','קבלת תוצרת','תמרים',{v:'לראות תעודות כניסה',a:'לרשום תעודת כניסה',e:'לערוך ולסיים תעודת כניסה',d:'למחוק תעודת כניסה'}],
 ['pk_sort','מיון ראשוני','תמרים',{v:'לראות תעודות מיון',a:'לרשום תעודת מיון',e:'לערוך תעודת מיון',d:'למחוק תעודת מיון'}],
 ['pk_crates','ארגזים אצל מגדלים','משותף לכל הגידולים',{v:'לראות מה אצל כל מגדל',a:'לרשום מסירה או החזרה',e:'לערוך רישום',d:'למחוק רישום'}],
 ['product_tree','טבלת עץ מוצרים','משותף לכל הגידולים',{v:'לראות את הטבלה',a:'להוסיף שורה',e:'לערוך שורה',d:'למחוק שורה'}],
 ['pk_lists','טבלאות מקררים, פריטים נלווים, ספקים, משווקים וסיכומים','משותף לכל הגידולים',{v:'לראות את הטבלה',a:'להוסיף שורה',e:'לערוך שורה',d:'למחוק שורה'}],
 ['pk_print','גיל משטח, בקרת מדפסות ובקרת דוחות','משותף לכל הגידולים',{v:'לראות את ההגדרות',e:'לשנות את ההגדרות'}],
 // Only the main admin sees prices, until someone is given them here
 ['pk_price','מחירים','משותף לכל הגידולים',{v:'לראות מחירים',e:'לרשום ולשנות מחירים'}],
 ['pk_arch','ארכיון','משותף לכל הגידולים',{v:'לראות עונות קודמות'}],
 ['pk_trash','סל מחזור','משותף לכל הגידולים',{v:'לראות מה נמחק',e:'לשחזר רשומה שנמחקה'}]],
 base(u,k){return u.role==='manager'&&k!=='pk_price'&&(!u.packing_only||PACK.includes(k))}},
// The reports of all the apps in one place, for main admins and farm managers only
{key:'ymareport',name:'YmaReport',color:'#4c3a8f',defaultOpen:true,may:u=>u.role==='manager'&&!u.packing_only,
 tile:{href:'/ymareport.html',bg:'#f1eefb',line:'#b9abea',ink:'#37286d',ring:'#dcd4f5',icon:'<svg width="50" height="50" viewBox="0 0 48 48" fill="none" stroke="#4c3a8f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5h18l9 9v29H11zM29 5v9h9M18 36v-7M24.5 36V22M31 36v-10"/></svg>',
  text:{he:'כל הדוחות של כל היישומים',en:'All the reports of all the apps',th:'รายงานทั้งหมดของทุกแอป'}},
 // A report shows only to someone who may see that data in its own app, so there is nothing more to set here. The database: yr_ok
 screens:[],base:()=>false},
// The field work of all the crops in one place, for main admins and farm managers only
{key:'ymatask',name:'YmaTask',color:'#4a6510',defaultOpen:true,may:u=>u.role==='manager'&&!u.packing_only,
 tile:{href:'/ymatask.html',bg:'#f3f8e1',line:'#b9cf7a',ink:'#354a08',ring:'#dce9b4',icon:'<svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#4a6510" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13l3 3 6-6M8 25l3 3 6-6M8 37l3 3 6-6M24 13h16M24 25h16M24 37h16"/></svg>',
  text:{he:'כל משימות השדה במקום אחד',en:'All the field jobs in one place',th:'งานในแปลงทั้งหมดในที่เดียว'}},
 // A crop shows, and can be changed, only as its own app allows
 screens:[],base:()=>false},
// The working vehicles, for main admins and farm managers only. The database: yv_ok
{key:'ymavehicles',name:'YmaVehicles',color:'#36506b',defaultOpen:true,may:u=>u.role==='manager'&&!u.packing_only,
 settings:[['trash','סל מחזור','שחזור של מה שנמחק','/ymavehicles.html#trash']],
 tile:{href:'/ymavehicles.html',bg:'#e9eff5',line:'#a3b7cb',ink:'#22364a',ring:'#cfdce8',icon:'<svg width="52" height="52" viewBox="0 0 48 48" fill="none" stroke="#36506b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="15" cy="32" r="9"/><circle cx="15" cy="32" r="2"/><circle cx="38" cy="36" r="5"/><path d="M10 22V9h14l3 13h15v9M24 32h9M35 22v-9"/></svg>',
  text:{he:'כלים, טסטים, טיפולים, פילטרים',en:'Vehicles, tests, services, filters',th:'ยานพาหนะ ตรวจสภาพ บำรุงรักษา ไส้กรอง'}},
 screens:[],base:()=>false}];
const shut=(u,a)=>a.defaultOpen===false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function access(u,key){const a=APPS.find(x=>x.key===key);if(!u||!a)return false;if(u.role==='admin')return true;if(!a.may(u))return false;const v=u.perms?.[key]?.v;return shut(u,a)?v===true:v!==false}
// Beyond the role: only for a plain worker, and only what was ticked for him
const grantable=(u,screen)=>screen==='pk_price'&&u.role==='manager'||u.role==='worker'&&!u.packing_only&&!['yt_self','transit','invmoves','defaults'].includes(screen);
const grants=(u,a)=>a.screens.flatMap(([k,,,x])=>Object.keys(x).filter(t=>!a.base(u,k,t)&&grantable(u,k)&&u.perms?.[k]?.[t]===true).map(t=>[k,t]));
// Was the user given anything in this app beyond his role?
function extra(u,key){const a=APPS.find(x=>x.key===key);return !!u&&access(u,key)&&grants(u,a).length>0}
// Is the app shown to the user?
function visible(u,key){const a=APPS.find(x=>x.key===key);return access(u,key)&&!(a.grantOnly&&u.role==='worker'&&!grants(u,a).length)}
function can(u,key,screen,act){const a=APPS.find(x=>x.key===key);if(!access(u,key))return false;if(u.role==='admin')return true;const p=u.perms?.[screen]||{};return (a.base(u,screen,act)||(p[act]===true&&grantable(u,screen)))&&p.v!==false&&p[act]!==false&&(act==='v'||u.perms?.[key]?.ro!==true)}
function own(u,key){const a=APPS.find(x=>x.key===key);return access(u,key)?(a.settings||[]).filter(s=>s[4]?can(u,key,s[4],'v'):u.role==='admin'):[]}
let copy=null;
let D,people=[],app,db_,q='',picked=new Set(),note='';
const LV=[['none','אין גישה'],['view','צפייה בלבד'],['edit','צפייה ועריכה']];
const roleName=u=>u.packing_only?'YmaPack בלבד':u.role==='manager'?'מנהל משק':'עובד';
const acts=(u,a)=>a.screens.flatMap(([k,,,x])=>Object.keys(x).filter(t=>a.base(u,k,t)).map(t=>[k,t]));
// none, view (every change is refused, also by the database), edit, or custom: set screen by screen
function level(u,key){const a=APPS.find(x=>x.key===key);if(!a.may(u))return null;if(!access(u,key))return 'none';if(u.perms?.[key]?.ro===true)return 'view';return acts(u,a).every(([k,t])=>u.perms?.[k]?.[t]!==false)&&!grants(u,a).length?'edit':'custom'}
// Yami, the personal assistant, is not an app: a manager has him unless he was closed for him, a worker only when he was opened for him. api/yami.js checks the same rule
const YAMI={key:'yami',name:'Yami',may:()=>true},yami=u=>u.role==='manager'?u.perms?.yami?.v!==false:u.perms?.yami?.v===true;
function permsOf(key,lv){if(key==='yami')return {yami:{v:lv!=='none'}};const a=APPS.find(x=>x.key===key);return lv==='none'?{[key]:{v:false}}:lv==='view'?{[key]:{v:true,ro:true}}:a.defaultOpen===false?{[key]:{v:true}}:{}}
const keysOf=key=>key==='yami'?['yami']:[key,...APPS.find(x=>x.key===key).screens.map(x=>x[0])];
async function save(list,key,perms){const keys=keysOf(key),{error}=await db_.rpc('yma_set_access',{p_users:list.filter(u=>!u.waiting).map(u=>u.id),p_workers:list.filter(u=>u.waiting).map(u=>u.id),p_keys:keys,p_perms:perms});if(error)throw error;for(const u of list){const p={...(u.perms||{})};keys.forEach(k=>delete p[k]);u.perms={...p,...perms}}}
const setAccess=(client,list,key,lv)=>{db_=client;return save(list,key,permsOf(key,lv))};
function options(u,key){const lv=level(u,key);return LV.concat(lv==='custom'?[['custom','לפי פירוט']]:[]).map(([k,l])=>`<option value="${k}"${k===lv?' selected':''}>${l}</option>`).join('')}
// First screen: one app at a time, who has it and who can be added. Every change is saved at once and can be undone
const ALL=()=>[YAMI,...APPS],appOf=k=>ALL().find(a=>a.key===k);
const SOLID={yami:'#6b3fa0',ymawatermelon:'#a1500f',dateseason:'#855700',ymafreeze:'#1d6b8a'},SOFT={yami:['#efe4f9','#5a3390'],ymawatermelon:['#fdeedd','#8a430b']};
const TEXT={yami:'העוזר האישי. עונה לכל אחד רק על מה שפתוח לו ביישומים, ולא מופיע ב-YmaTime',ymawatermelon:'אבטיח: חלקות, משימות, השקיות'};
const has=(u,k)=>k==='yami'?yami(u):visible(u,k);
// A worker whose role allows nothing in this app: he is let in by choosing what he may do there
const needs=(u,a)=>u.role==='worker'&&!!a.screens?.length&&!acts(u,a).length;
const people_=n=>n===1?'אדם אחד':n?n+' אנשים':'אף אחד',nameOf=u=>u.full_name||u.email||'';
const hit=(u,t)=>{t=t.trim().toLowerCase();return !t||nameOf(u).toLowerCase().includes(t)||String(u.no||'').includes(t)||(u.email||'').toLowerCase().includes(t)};
const who=u=>`<span class="yp-wh"><bdi class="nm" data-keep>${esc(nameOf(u))}</bdi><small>${roleName(u)}${u.no?' #'+u.no:''}${u.waiting?' · טרם נפתח':''}</small></span>`;
let qi='',many=false,sel=new Set(),undo=null,group=null,busy=false;
const pickApp=k=>{app=k;q='';qi='';many=false;picked.clear();sel.clear();note='';undo=null};
// Saves, and remembers what was there before
async function change(list,key,perms,text){if(busy||!list.length)return false;busy=true;const keys=keysOf(key),was=list.map(u=>[u,Object.fromEntries(keys.filter(k=>u.perms?.[k]!==undefined).map(k=>[k,u.perms[k]]))]),m=D.querySelector('#ypM');if(m){m.className='yp-st';m.textContent='שומר…'}D.querySelectorAll('.b button,.b input').forEach(x=>x.disabled=true);
 try{await save(list,key,perms);note=text;undo={key,was};return true}catch(e){note='!השמירה נכשלה: '+e.message;undo=null;return false}finally{busy=false}}
function table(){const b=D.querySelector('.b'),a=appOf(app),y=app==='yami',top=D.scrollTop,ot=b.querySelector('.yp-out')?.scrollTop||0,may=people.filter(u=>a.may(u)),all=may.filter(u=>has(u,app)),ins=all.filter(u=>hit(u,qi)),out=may.filter(u=>!has(u,app)),outs=out.filter(u=>hit(u,q)),ask=out.some(u=>needs(u,a)),bad=note[0]==='!';D.classList.add('wide');
 const seg=u=>{const lv=level(u,app);return `<div class="yp-sg" role="group" aria-label="${esc(nameOf(u))}">${[['view','צפייה'],['edit','עריכה']].map(([k,l])=>`<button type="button" data-lv="${k}" class="${k}" aria-pressed="${lv===k}">${l}</button>`).join('')}</div>`};
 const row=u=>{const n=!y&&needs(u,a),cs=!y&&!n&&level(u,app)==='custom',g=n?grants(u,a).length:0;return `<div class="yp-pr" data-id="${esc(u.id)}">${many?`<label class="c yp-gw"><input type="checkbox" data-sel${sel.has(u.id)?' checked':''}>${who(u)}</label>`:who(u)}${cs?'<small class="yp-tg">לפי פירוט</small>':n?`<small class="yp-tg">${g===1?'פעולה אחת':g?g+' פעולות':'בלי פעולות'}</small>`:''}${y||n?'':seg(u)}${!y&&a.screens.length?'<button type="button" class="lk" data-det>פירוט</button>':''}<button type="button" class="yp-rm" data-rm>הסרה</button></div>`};
 b.innerHTML=`<div class="yp-tl" role="group" aria-label="יישומים">${ALL().map(t=>{const on=t.key===app,c=SOLID[t.key]||t.color,[bg,ink]=SOFT[t.key]||[t.tile.bg,t.tile.ink];return `<button type="button" class="yp-t" data-app="${t.key}" aria-pressed="${on}" style="background:${on?c:bg}!important;color:${on?'#fff':ink}!important;border-color:${on?c:bg}!important"><b dir="ltr">${t.name}</b><span>${people_(people.filter(u=>t.may(u)&&has(u,t.key)).length)}</span></button>`}).join('')}</div>
<div class="yp-stw"><span id="ypM" role="status" class="yp-st${bad?' er':''}">${esc(bad?note.slice(1):note||'כל שינוי נשמר מיד')}</span>${undo?'<button type="button" class="lk" id="ypU">ביטול השינוי</button>':''}</div>
<div class="yp-co"><section class="yp-cd yp-in" aria-label="למי יש גישה"><div class="yp-hd"><div><h3>למי יש גישה ל-<bdi>${a.name}</bdi></h3><p class="m">${esc(TEXT[app]||a.tile?.text?.he||'')}</p></div>${all.length>1?`<button type="button" class="lk" id="ypMany">${many?'סיום סימון':'סימון כמה יחד'}</button>`:''}</div>
${all.length>8?`<input type="search" id="ypI" placeholder="חיפוש בין מי שיש לו גישה" aria-label="חיפוש בין מי שיש לו גישה" value="${esc(qi)}">`:''}
${many?`<div class="bk"><label class="c"><input type="checkbox" id="ypAll">סימון כולם</label><b id="ypC"></b>${y?'':'<button type="button" data-ml="view">צפייה</button><button type="button" data-ml="edit">עריכה</button>'}<button type="button" class="yp-rm" data-ml="none">הסרה</button></div>`:''}
<div>${ins.map(row).join('')||`<p class="yp-em">${all.length?'לא נמצא אדם בשם הזה':'אין כאן אף אחד עדיין. מוסיפים אנשים מ"להוסיף אנשים".'}</p>`}</div><p class="m yp-fn">מנהל ראשי רואה ועורך הכול, ולכן לא מופיע כאן.</p></section>
<section class="yp-cd yp-ad" aria-label="להוסיף אנשים"><h3>להוסיף אנשים</h3><input type="search" id="ypQ" placeholder="שם או מספר עובד" aria-label="חיפוש אדם להוספה" value="${esc(q)}"><div class="yp-out">${outs.map(u=>`<label class="c"><input type="checkbox" data-pick="${esc(u.id)}"${picked.has(u.id)?' checked':''}>${who(u)}</label>`).join('')||`<p class="yp-em">${out.length?'לא נמצא אדם בשם הזה':'לכולם כבר יש גישה'}</p>`}</div><div class="r">${y?'<button type="button" class="yp-ed" data-add="edit">פתיחת גישה</button>':'<button type="button" class="yp-ed" data-add="edit">הוספה לעריכה</button><button type="button" class="yp-vw" data-add="view">הוספה לצפייה</button>'}</div><p class="m">${ask?'לעובד בוחרים במסך הבא אילו פעולות לפתוח לו כאן.':['ymareport','ymatask','ymavehicles'].includes(app)?'היישום הזה פתוח רק למנהלים.':'אפשר לסמן כמה אנשים ולהוסיף יחד.'}</p></section></div>`;
 const $=x=>b.querySelector(x),each=(x,f)=>b.querySelectorAll(x).forEach(f),by=id=>people.find(u=>u.id===id),word=lv=>y?(lv==='none'?'אין גישה':'יש גישה'):lv==='none'?'הוסרה הגישה':lv==='view'?'צפייה':'עריכה';
 const apply=async(l,lv)=>{const t=l.length===1?nameOf(l[0]):l.length+' אנשים';if(await change(l,app,permsOf(app,lv),`נשמר: ${t}, ${a.name}, ${word(lv)}`)){l.forEach(u=>{sel.delete(u.id);picked.delete(u.id)})}};
 const count=()=>{each('[data-add]',x=>x.disabled=!picked.size);if(many){$('#ypC').textContent='סומנו: '+sel.size;each('[data-ml]',x=>x.disabled=!sel.size);$('#ypAll').checked=ins.length>0&&ins.every(u=>sel.has(u.id))}};count();
 const search=(id,set)=>{const i=$(id);if(i)i.oninput=()=>{set(i.value);table();const n=D.querySelector(id);if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}}};search('#ypQ',v=>q=v);search('#ypI',v=>qi=v);
 each('[data-app]',x=>x.onclick=()=>{pickApp(x.dataset.app);table();D.querySelector(`[data-app="${app}"]`).focus()});
 each('[data-pick]',x=>x.onchange=()=>{x.checked?picked.add(x.dataset.pick):picked.delete(x.dataset.pick);count()});
 each('[data-add]',x=>x.onclick=async()=>{const l=out.filter(u=>picked.has(u.id)),n=y?[]:l.filter(u=>needs(u,a)),r=l.filter(u=>!n.includes(u));if(r.length){await apply(r,x.dataset.add);if(note[0]==='!')return table()}if(n.length){group=n;return draw(true)}table()});
 each('.yp-pr',el=>{const u=by(el.dataset.id);el.querySelectorAll('[data-lv]').forEach(x=>x.onclick=async()=>{if(level(u,app)===x.dataset.lv)return;await apply([u],x.dataset.lv);table()});el.querySelector('[data-rm]').onclick=async()=>{await apply([u],'none');table()};const d=el.querySelector('[data-det]');if(d)d.onclick=()=>{group=[u];draw()};const c=el.querySelector('[data-sel]');if(c)c.onchange=()=>{c.checked?sel.add(u.id):sel.delete(u.id);count()}});
 if($('#ypMany'))$('#ypMany').onclick=()=>{many=!many;sel.clear();table()};
 if(many){$('#ypAll').onchange=e=>{ins.forEach(u=>e.target.checked?sel.add(u.id):sel.delete(u.id));each('[data-sel]',x=>x.checked=e.target.checked);count()};each('[data-ml]',x=>x.onclick=async()=>{const lv=x.dataset.ml,l=all.filter(u=>sel.has(u.id)),r=lv==='none'||y?l:l.filter(u=>!needs(u,a));if(!r.length){note='!למסומנים קובעים כל פעולה ב"פירוט"';undo=null}else await apply(r,lv);table()})}
 if($('#ypU'))$('#ypU').onclick=async()=>{const z=undo;let ok=true;for(const [u,p] of z.was){ok=await change([u],z.key,p,'השינוי בוטל');if(!ok)break}undo=null;table()};
 D.scrollTop=top;if($('.yp-out'))$('.yp-out').scrollTop=ot}
// After "save and copy": who else gets the same permissions in this app. Only users of the same role
function copyTo(){const b=D.querySelector('.b'),l=people.filter(u=>u.id!==copy.id&&u.role===copy.role&&!!u.packing_only===copy.pack),s=l.filter(u=>hit(u,q));
 b.innerHTML=`<h2>העתקת ההרשאות של <bdi data-keep>${esc(copy.name)}</bdi> ב-<bdi>${copy.app.name}</bdi></h2><p class="m">ההרשאות כבר נשמרו. סמן למי להעתיק אותן. מופיעים רק אנשים באותו תפקיד.</p><input type="search" id="ypQ" placeholder="שם או מספר עובד" aria-label="חיפוש" value="${esc(q)}"><label class="c"><input type="checkbox" id="ypAll">סימון כולם</label><div class="yp-out yp-cl">${s.map(u=>`<label class="c"><input type="checkbox" data-pick="${esc(u.id)}"${picked.has(u.id)?' checked':''}>${who(u)}</label>`).join('')||'<p class="yp-em">לא נמצאו אנשים</p>'}</div><div class="r ft"><button type="button" class="p" id="ypCP">העתקה למסומנים</button><button type="button" id="ypCX">סיום בלי העתקה</button></div><p id="ypM" role="status" class="er">${esc(note[0]==='!'?note.slice(1):'')}</p>`;
 const $=x=>b.querySelector(x),count=()=>{$('#ypCP').disabled=!picked.size;$('#ypAll').checked=s.length>0&&s.every(u=>picked.has(u.id))},end=()=>{copy=null;q='';picked.clear();table()};count();
 $('#ypQ').oninput=e=>{q=e.target.value;copyTo();const i=D.querySelector('#ypQ');i.focus();i.setSelectionRange(q.length,q.length)};
 $('#ypAll').onchange=e=>{s.forEach(u=>e.target.checked?picked.add(u.id):picked.delete(u.id));copyTo()};
 b.querySelectorAll('[data-pick]').forEach(x=>x.onchange=()=>{x.checked?picked.add(x.dataset.pick):picked.delete(x.dataset.pick);count()});
 $('#ypCX').onclick=end;$('#ypCP').onclick=async()=>{const t=l.filter(u=>picked.has(u.id));if(await change(t,copy.app.key,copy.perms,`ההרשאות הועתקו, ${people_(t.length)}`))end();else copyTo()};D.scrollTop=0}
function css(){const s=document.createElement('style');s.textContent='#ymaPerms{border:0;border-radius:16px;padding:0;width:min(760px,95vw);max-height:92vh;color:var(--ink,#193324);background:var(--sur,var(--surface,#fff));font-family:inherit;overflow:auto}#ymaPerms::backdrop{background:#0006}#ymaPerms .h{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid #e1e9e4;position:sticky;top:0;background:inherit;z-index:1}#ymaPerms .b{padding:18px 20px;display:flex;flex-direction:column;gap:14px}#ymaPerms h2{margin:0;font-size:20px}#ymaPerms label{flex:none}#ymaPerms button{font:inherit!important;font-weight:700!important;min-height:44px;padding:8px 18px!important;margin:0!important;border-radius:10px!important;border:1px solid #c5d3ca!important;background:var(--sur,var(--surface,#fff))!important;color:var(--ink,#193324)!important;cursor:pointer}#ymaPerms button.p,#ymaPerms button[aria-pressed=true]{background:var(--blue,var(--primary,#1d4ed8))!important;color:var(--on,#fff)!important;border-color:transparent!important}#ymaPerms button:disabled{opacity:.5}#ymaPerms select{font:inherit;width:100%;min-height:44px;margin:4px 0 0;padding:8px 12px;border:1px solid #c5d3ca;border-radius:10px;background:var(--sur,var(--surface,#fff));color:inherit;box-sizing:border-box}#ymaPerms .r{display:flex;flex-wrap:wrap;gap:8px}#ymaPerms input{width:22px;height:22px;margin:0;vertical-align:middle}#ymaPerms.wide{width:min(1180px,96vw)}#ymaPerms .nm{font-weight:700;display:block;color:inherit;font-size:16px;text-align:right}#ymaPerms small{font-size:14px;font-weight:400;opacity:.8}#ymaPerms .bk{display:flex;flex-wrap:wrap;gap:8px 12px;border:1px solid #c5d3ca;border-radius:12px;padding:8px 12px;align-items:center;margin-bottom:10px}#ymaPerms .lk{background:none!important;border:0!important;text-decoration:underline;padding:4px!important;min-height:0;font-weight:500!important}#ymaPerms .sr{position:sticky;top:0}#ymaPerms input[type=search]{width:100%;height:auto;min-height:44px;font:inherit;padding:8px 12px;border:1px solid #c5d3ca;border-radius:10px;box-sizing:border-box;background:var(--sur,var(--surface,#fff));color:inherit}#ymaPerms .ar{margin-top:14px}#ymaPerms .arh{display:flex;align-items:center;gap:14px;margin-bottom:8px}#ymaPerms .arh h3{margin:0;font-size:17px}#ymaPerms fieldset{border:1px solid #d5dfd8;border-radius:12px;margin:0 0 10px;padding:8px 14px 10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:4px 16px}#ymaPerms legend{font-weight:700;padding:0 6px}#ymaPerms .c{flex-direction:row!important;justify-content:flex-start}#ymaPerms fieldset .c{min-height:38px;margin:0;cursor:pointer}#ymaPerms .c input{flex:none}#ymaPerms .ft{position:sticky;bottom:0;background:inherit;padding:10px 0;border-top:1px solid #e1e9e4}#ymaPerms .b{background:inherit}#ymaPerms .yp-tl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}@media(min-width:1000px){#ymaPerms .yp-tl{grid-template-columns:repeat(6,1fr)}}#ymaPerms .yp-t{border-width:2px!important;border-radius:12px!important;padding:8px 12px!important;text-align:start;min-height:64px;min-width:0}#ymaPerms .yp-t b{display:block;text-align:right;font-size:16px}#ymaPerms .yp-t span{font-weight:400;font-size:14px}#ymaPerms .yp-stw{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;min-height:44px}#ymaPerms .yp-st{font-weight:700}#ymaPerms .yp-co{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}#ymaPerms .yp-cd{border:1px solid #c5d3ca;border-radius:14px;padding:16px;box-sizing:border-box;min-width:0}#ymaPerms .yp-in{flex:999 1 480px}#ymaPerms .yp-ad{flex:1 1 280px;display:flex;flex-direction:column;gap:10px}#ymaPerms h3{margin:0;font-size:18px}#ymaPerms .yp-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px}#ymaPerms .yp-in input[type=search]{margin-bottom:10px}#ymaPerms .yp-pr{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;border-top:1px solid #e1e9e4;padding:8px 0}#ymaPerms .yp-wh{flex:1 1 150px;min-width:0}#ymaPerms .yp-gw{flex:1 1 150px}#ymaPerms .yp-sg{display:flex;gap:2px;padding:3px;border-radius:12px;background:#e8efe9}#ymaPerms .yp-sg button{border:0!important;background:none!important;color:#2b4033!important;min-width:76px;padding:8px 10px!important;font-weight:500!important}#ymaPerms .yp-sg .view[aria-pressed=true],#ymaPerms .yp-vw{background:#1f5f8b!important;color:#fff!important;font-weight:700!important}#ymaPerms .yp-sg .edit[aria-pressed=true],#ymaPerms .yp-ed{background:#256b3b!important;color:#fff!important;font-weight:700!important}#ymaPerms .yp-ad .r button{flex:1 1 120px;border:0!important;padding:8px 10px!important}#ymaPerms .yp-rm{background:#fff!important;color:#9b1c1c!important;border-color:#d9b3b3!important;padding:8px 14px!important}#ymaPerms .yp-tg{padding:4px 10px;border-radius:8px;background:#fbf0d3;color:#5a3a00;opacity:1}#ymaPerms .yp-out{max-height:270px;overflow-y:auto}#ymaPerms .yp-out.yp-cl{max-height:none}#ymaPerms .yp-out .c{min-height:52px;border-bottom:1px solid #e1e9e4;cursor:pointer;margin:0}#ymaPerms .yp-em{margin:0;padding:14px 0;opacity:.8}#ymaPerms .yp-fn{border-top:1px solid #e1e9e4;padding-top:10px}#ymaPerms .c{color:inherit;font-size:15px}@media(max-width:500px){#ymaPerms .b{padding:14px 12px}#ymaPerms .yp-cd{padding:12px}#ymaPerms .yp-pr .yp-wh,#ymaPerms .yp-pr .yp-gw{flex-basis:100%}#ymaPerms .yp-pr .yp-sg button{min-width:62px}#ymaPerms .yp-pr .lk{margin-inline-end:auto!important}}#ymaPerms .yp-pr .lk,#ymaPerms .yp-hd .lk,#ymaPerms .yp-stw .lk{min-height:44px}#ymaPerms .c{display:flex;align-items:center;gap:10px;font-weight:500}#ymaPerms .m{color:inherit;opacity:.75;margin:0}#ymaPerms .er{color:#b91c1c;margin:0}';document.head.appendChild(s)}
// Second screen: every action in one app on its own, for one user or for workers who are being added together
function draw(add){const u=group[0],a=APPS.find(x=>x.key===app),b=D.querySelector('.b'),ro=u.perms?.[app]?.ro===true,on=add||access(u,app),areas=[...new Set(a.screens.map(x=>x[2]))];D.classList.remove('wide');
 const open=(k,t)=>a.base(u,k,t)||grantable(u,k),now=(k,t)=>{if(add)return false;const p=u.perms?.[k]||{};return (a.base(u,k,t)?p[t]!==false:p[t]===true)&&(t==='v'||!ro)};
 b.innerHTML=`<div class="r"><button type="button" id="ypB">→ חזרה</button></div><h2><bdi data-keep>${esc(group.slice(0,3).map(nameOf).join(', '))}</bdi>${group.length>3?' ועוד '+(group.length-3):''} · <span dir="ltr">${a.name}</span></h2><label class="c"><input type="checkbox" id="ypA"${on?' checked':''}>גישה ל-${a.name}</label><div id="ypT"${on?'':' hidden'}>${u.role==='worker'?`<p class="m">${app==='ymatime'?'כל עובד רואה את השעות של עצמו. כאן מוסיפים לו פעולות מעבר לזה.':'סמן כל פעולה שהעובד יוכל לעשות, גם מעבר לתפקיד שלו.'}</p>`:''}${areas.map(ar=>{const l=a.screens.filter(([k,,x,o])=>x===ar&&Object.keys(o).some(t=>open(k,t)));return l.length?`<section class="ar"><div class="arh"><h3>${ar}</h3><button type="button" class="lk" data-all="${esc(ar)}">סימון הכול</button><button type="button" class="lk" data-nil="${esc(ar)}">ניקוי</button></div>${l.map(([k,n,,o])=>`<fieldset><legend>${n}</legend>${Object.entries(o).filter(([t])=>open(k,t)).map(([t,w])=>`<label class="c"><input type="checkbox" data-k="${k}" data-a="${t}" data-ar="${esc(ar)}"${now(k,t)?' checked':''}><span>${w}</span></label>`).join('')}</fieldset>`).join('')}</section>`:''}).join('')}<p class="m">${app==='ymatime'?'נעילת חודש והתראות נוכחות נשארות אצל מנהל ראשי.':['ymapack','ymagrape','ymadate','dateseason','ymareport'].includes(app)?'':'מחיקת עובדים, משימות והשקיות נשארת אצל מנהל ראשי.'}</p></div><div class="r ft"><button type="button" class="p" id="ypS">שמירה</button>${add?'':'<button type="button" id="ypSC">שמירה והעתקה לאנשים אחרים</button>'}</div><p id="ypM" role="status" class="m"></p>`;
 const all=[...b.querySelectorAll('[data-k]')],one=(k,t)=>all.find(x=>x.dataset.k===k&&x.dataset.a===t);
 const changed=c=>{const k=c.dataset.k;if(c.dataset.a==='v'&&!c.checked)all.forEach(x=>{if(x.dataset.k===k)x.checked=false});if(c.dataset.a!=='v'&&c.checked){const v=one(k,'v');if(v)v.checked=true}};
 b.querySelector('#ypB').onclick=()=>table();b.querySelector('#ypA').onchange=e=>{b.querySelector('#ypT').hidden=!e.target.checked};all.forEach(c=>c.onchange=()=>changed(c));
 b.querySelectorAll('[data-all],[data-nil]').forEach(x=>x.onclick=()=>all.forEach(c=>{if(c.dataset.ar===(x.dataset.all??x.dataset.nil))c.checked='all' in x.dataset}));
 // Stored: false for what the role allows and was taken, true for what was added beyond the role
 const read=()=>{if(!b.querySelector('#ypA').checked)return permsOf(app,'none');const p=permsOf(app,'edit');all.forEach(c=>{const {k,a:t}=c.dataset;if(a.base(u,k,t)){if(!c.checked)(p[k]??={})[t]=false}else if(c.checked)(p[k]??={})[t]=true});return p};
 const m=b.querySelector('#ypM'),go=async then=>{const p=read();if(needs(u,a)&&b.querySelector('#ypA').checked&&!all.some(c=>c.checked)){m.className='er';m.textContent='סמן לפחות פעולה אחת, או בטל את הגישה';return}b.querySelectorAll('.ft button').forEach(x=>x.disabled=true);m.className='m';m.textContent='שומר…';const ok=await change(group,app,p,`נשמר: ${group.length===1?nameOf(u):group.length+' אנשים'}, ${a.name}`);if(ok){group.forEach(x=>picked.delete(x.id));then(p)}else{b.querySelectorAll('button,input').forEach(x=>x.disabled=false);m.className='er';m.textContent=note.slice(1)}};
 b.querySelector('#ypS').onclick=()=>go(()=>table());if(!add)b.querySelector('#ypSC').onclick=()=>go(p=>{copy={id:u.id,name:u.full_name||u.email,role:u.role,pack:!!u.packing_only,app:a,perms:p};q='';picked.clear();copyTo()});D.scrollTop=0}
async function load(client){const [a,w]=await Promise.all([client.from('profiles').select('id,email,full_name,role,packing_only,perms').neq('role','admin').order('full_name'),client.rpc('yma_worker_users')]);const e=a.error||w.error;if(e)throw e;
 people=(a.data||[]).map(u=>({...u,no:w.data.open.find(x=>x.user===u.id)?.no})).concat(w.data.waiting.map(x=>({id:x.id,full_name:x.name,no:x.no,role:'worker',packing_only:false,perms:x.perms||{},waiting:true})))}
async function open(client,key){db_=client;if(!D){css();D=document.createElement('dialog');D.id='ymaPerms';D.innerHTML='<div class="h"><h2>ניהול הרשאות</h2><button type="button">סגירה</button></div><div class="b"></div>';D.querySelector('.h button').onclick=()=>D.close();document.body.appendChild(D)}
 copy=null;pickApp(APPS.some(a=>a.key===key)?key:APPS.find(a=>a.tile?.href===location.pathname)?.key||'ymatime');D.querySelector('.b').innerHTML='<p class="m">טוען…</p>';D.showModal();try{await load(client);table()}catch(e){D.querySelector('.b').innerHTML=`<p class="er">הטעינה נכשלה: ${esc(e.message)}</p>`}}
window.ymaPerms={open,access,visible,can,extra,own,level,options,setAccess,APPS};
})();
