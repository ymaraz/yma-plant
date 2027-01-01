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
let D,people=[],cur,app,db_,q='',picked=new Set(),note='';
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
// First screen: everyone against every app
function table(){const b=D.querySelector('.b'),s=q.trim().toLowerCase(),list=people.filter(u=>!s||(u.full_name||'').toLowerCase().includes(s)||String(u.no||'').includes(s)||(u.email||'').toLowerCase().includes(s));D.classList.add('wide');
 b.innerHTML=`<p class="m">מה כל משתמש רואה בכל יישום, ואם הוא יכול לערוך. השינוי נשמר מיד. ב"פירוט מלא" קובעים כל פעולה בנפרד. מנהל ראשי רואה ועורך הכול, ולכן לא מופיע כאן.</p><p class="m">Yami הוא העוזר האישי. הוא עונה לכל אחד רק על מה שפתוח לו ביישומים, ולא מופיע ב-YmaTime.</p><input type="search" id="ypQ" placeholder="שם או מספר עובד" aria-label="חיפוש" value="${esc(q)}"><div class="r bk"${copy?' style="display:none"':''}><b id="ypC"></b><select id="ypBA" aria-label="יישום">${APPS.concat(YAMI).map(a=>`<option value="${a.key}">${a.name}</option>`).join('')}</select><select id="ypBL" aria-label="גישה">${LV.map(([k,l])=>`<option value="${k}"${k==='edit'?' selected':''}>${l}</option>`).join('')}</select><button type="button" class="p" id="ypBS">החלה על המסומנים</button></div>${copy?`<div class="r bk cp"><span>להעתיק את ההרשאות של <bdi data-keep><b>${esc(copy.name)}</b></bdi> ב-<b dir="ltr">${copy.app.name}</b>: סמן עובדים ולחץ</span><button type="button" class="p" id="ypCP">העתקה למסומנים</button><button type="button" id="ypCX">ביטול</button></div>`:''}<p id="ypM" role="status" class="m">${esc(note)}</p><div style="overflow-x:auto"><table><thead><tr><th><input type="checkbox" id="ypAll" aria-label="סימון כולם"></th><th>משתמש</th><th dir="ltr">Yami</th>${APPS.map(a=>`<th dir="ltr">${a.name}</th>`).join('')}</tr></thead><tbody>${list.map(u=>`<tr data-id="${esc(u.id)}"><td><input type="checkbox" data-pick aria-label="סימון"${picked.has(u.id)?' checked':''}></td><td><bdi class="nm" data-keep>${esc(u.full_name||u.email)}</bdi><small>${roleName(u)}${u.no?' #'+u.no:''}${u.waiting?' · טרם נפתח':''}</small></td><td><select data-yami aria-label="Yami"><option value="none">אין גישה</option><option value="on"${yami(u)?' selected':''}>יש גישה</option></select></td>${APPS.map(a=>level(u,a.key)===null?'<td><small>לא זמין לתפקיד</small></td>':`<td><select data-lv="${a.key}" aria-label="${a.name}">${options(u,a.key)}</select><button type="button" class="lk" data-det="${a.key}">פירוט מלא</button></td>`).join('')}</tr>`).join('')||`<tr><td colspan="${APPS.length+3}">לא נמצאו משתמשים</td></tr>`}</tbody></table></div>`;
 const m=b.querySelector('#ypM'),count=()=>{b.querySelector('#ypC').textContent='סומנו: '+picked.size;b.querySelector('#ypBS').disabled=!picked.size;const cp=b.querySelector('#ypCP');if(cp)cp.disabled=!picked.size;b.querySelector('#ypAll').checked=list.length>0&&list.every(u=>picked.has(u.id))};count();
 const say=(t,bad)=>{m.className=bad?'er':'m';m.textContent=t};
 b.querySelector('#ypQ').oninput=e=>{q=e.target.value;note='';table();const i=D.querySelector('#ypQ');i.focus();i.setSelectionRange(q.length,q.length)};
 b.querySelector('#ypAll').onchange=e=>{list.forEach(u=>e.target.checked?picked.add(u.id):picked.delete(u.id));b.querySelectorAll('[data-pick]').forEach(x=>x.checked=e.target.checked);count()};
 b.querySelectorAll('tbody tr[data-id]').forEach(tr=>{const u=people.find(x=>x.id===tr.dataset.id);tr.querySelector('[data-pick]').onchange=e=>{e.target.checked?picked.add(u.id):picked.delete(u.id);count()};
  const y=tr.querySelector('[data-yami]');y.onchange=async()=>{y.disabled=true;say('שומר…');try{await save([u],'yami',permsOf('yami',y.value));say('נשמר')}catch(e){say('השמירה נכשלה: '+e.message,true)}finally{y.disabled=false;y.value=yami(u)?'on':'none'}};
  tr.querySelectorAll('[data-lv]').forEach(x=>x.onchange=async()=>{const k=x.dataset.lv;if(x.value==='custom')return;x.disabled=true;say('שומר…');try{await save([u],k,permsOf(k,x.value));say('נשמר')}catch(e){say('השמירה נכשלה: '+e.message,true)}finally{x.disabled=false;x.innerHTML=options(u,k)}});
  tr.querySelectorAll('[data-det]').forEach(x=>x.onclick=()=>{cur=u.id;app=x.dataset.det;note='';draw()})});
 if(copy){b.querySelector('#ypCX').onclick=()=>{copy=null;picked.clear();table()};b.querySelector('#ypCP').onclick=async e=>{const l=people.filter(u=>picked.has(u.id)&&u.id!==copy.id&&u.role===copy.role&&!!u.packing_only===copy.pack),skip=picked.size-l.length;if(!l.length)return say('אפשר להעתיק רק למשתמשים באותו תפקיד',true);e.currentTarget.disabled=true;try{await save(l,copy.app.key,copy.perms);note='נשמר ל-'+l.length+' משתמשים'+(skip?'. לא הועתק למשתמשים בתפקיד אחר':'');copy=null;picked.clear();table()}catch(x){say('השמירה נכשלה: '+x.message,true);count()}}}
 b.querySelector('#ypBS').onclick=async e=>{const k=b.querySelector('#ypBA').value,lv=b.querySelector('#ypBL').value,a=APPS.concat(YAMI).find(x=>x.key===k),l=people.filter(u=>picked.has(u.id)&&a.may(u)),btn=e.currentTarget;if(!l.length)return say('היישום לא זמין למסומנים',true);if(!btn.dataset.sure){btn.dataset.sure=1;btn.textContent=`${a.name}, ${k==='yami'?(lv==='none'?'אין גישה':'יש גישה'):LV.find(x=>x[0]===lv)[1]}, ל-${l.length} משתמשים? לחיצה נוספת לאישור`;b.querySelectorAll('.bk select').forEach(x=>x.onchange=()=>{delete btn.dataset.sure;btn.textContent='החלה על המסומנים'});return}
  btn.disabled=true;try{await save(l,k,permsOf(k,lv));picked.clear();note='נשמר ל-'+l.length+' משתמשים';table()}catch(x){btn.disabled=false;delete btn.dataset.sure;btn.textContent='החלה על המסומנים';say('השמירה נכשלה: '+x.message,true)}}}
function css(){const s=document.createElement('style');s.textContent='#ymaPerms{border:0;border-radius:16px;padding:0;width:min(760px,95vw);max-height:92vh;color:var(--ink,#193324);background:var(--sur,var(--surface,#fff));font-family:inherit;overflow:auto}#ymaPerms::backdrop{background:#0006}#ymaPerms .h{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid #e1e9e4;position:sticky;top:0;background:inherit;z-index:1}#ymaPerms .b{padding:18px 20px;display:flex;flex-direction:column;gap:14px}#ymaPerms h2{margin:0;font-size:20px}#ymaPerms label{flex:none}#ymaPerms button{font:inherit!important;font-weight:700!important;min-height:44px;padding:8px 18px!important;margin:0!important;border-radius:10px!important;border:1px solid #c5d3ca!important;background:var(--sur,var(--surface,#fff))!important;color:var(--ink,#193324)!important;cursor:pointer}#ymaPerms button.p,#ymaPerms button[aria-pressed=true]{background:var(--blue,var(--primary,#1d4ed8))!important;color:var(--on,#fff)!important;border-color:transparent!important}#ymaPerms button:disabled{opacity:.5}#ymaPerms select{font:inherit;width:100%;min-height:44px;margin:4px 0 0;padding:8px 12px;border:1px solid #c5d3ca;border-radius:10px;background:var(--sur,var(--surface,#fff));color:inherit;box-sizing:border-box}#ymaPerms .r{display:flex;flex-wrap:wrap;gap:8px}#ymaPerms table{width:100%;min-width:460px;border-collapse:collapse}#ymaPerms th,#ymaPerms td{padding:9px 6px;border-bottom:1px solid #e1e9e4;text-align:center;background:none;color:inherit}#ymaPerms th:first-child{text-align:start;font-weight:500}#ymaPerms input{width:22px;height:22px;margin:0;vertical-align:middle}#ymaPerms.wide{width:min(980px,96vw)}#ymaPerms td select{min-width:150px;margin:0}#ymaPerms td:first-child{text-align:start}#ymaPerms .nm{font-weight:700;display:block}#ymaPerms .bk{border:1px solid #c5d3ca;border-radius:12px;padding:12px;align-items:center}#ymaPerms .bk select{width:auto;margin:0}#ymaPerms .lk{background:none!important;border:0!important;text-decoration:underline;padding:4px!important;min-height:0;font-weight:500!important}#ymaPerms .sr{position:sticky;top:0}#ymaPerms input[type=search]{width:100%;height:auto;min-height:44px;font:inherit;padding:8px 12px;border:1px solid #c5d3ca;border-radius:10px;box-sizing:border-box;background:var(--sur,var(--surface,#fff));color:inherit}#ymaPerms .ar{margin-top:14px}#ymaPerms .arh{display:flex;align-items:center;gap:14px;margin-bottom:8px}#ymaPerms .arh h3{margin:0;font-size:17px}#ymaPerms fieldset{border:1px solid #d5dfd8;border-radius:12px;margin:0 0 10px;padding:8px 14px 10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:4px 16px}#ymaPerms legend{font-weight:700;padding:0 6px}#ymaPerms .c{flex-direction:row!important;justify-content:flex-start}#ymaPerms fieldset .c{min-height:38px;margin:0;cursor:pointer}#ymaPerms .c input{flex:none}#ymaPerms .ft{position:sticky;bottom:0;background:inherit;padding:10px 0;border-top:1px solid #e1e9e4}#ymaPerms .b{background:inherit}#ymaPerms .cp{border-width:2px;border-color:var(--blue,var(--primary,#1d4ed8))}#ymaPerms .c{display:flex;align-items:center;gap:10px;font-weight:500}#ymaPerms .m{color:inherit;opacity:.75;margin:0}#ymaPerms .er{color:#b91c1c;margin:0}';document.head.appendChild(s)}
// Second screen: one user in one app, every action on its own
function draw(){const u=people.find(x=>x.id===cur),a=APPS.find(x=>x.key===app),b=D.querySelector('.b'),ro=u.perms?.[app]?.ro===true,on=access(u,app),areas=[...new Set(a.screens.map(x=>x[2]))];D.classList.remove('wide');
 const open=(k,t)=>a.base(u,k,t)||grantable(u,k),now=(k,t)=>{const p=u.perms?.[k]||{};return (a.base(u,k,t)?p[t]!==false:p[t]===true)&&(t==='v'||!ro)};
 b.innerHTML=`<div class="r"><button type="button" id="ypB">→ חזרה לכל המשתמשים</button></div><h2><bdi data-keep>${esc(u.full_name||u.email)}</bdi> · <span dir="ltr">${a.name}</span></h2><label class="c"><input type="checkbox" id="ypA"${on?' checked':''}>גישה ל-${a.name}</label><div id="ypT"${on?'':' hidden'}>${u.role==='worker'?`<p class="m">${app==='ymatime'?'כל עובד רואה את השעות של עצמו. כאן מוסיפים לו פעולות מעבר לזה.':'סמן כל פעולה שהעובד יוכל לעשות, גם מעבר לתפקיד שלו.'}</p>`:''}${areas.map(ar=>{const l=a.screens.filter(([k,,x,o])=>x===ar&&Object.keys(o).some(t=>open(k,t)));return l.length?`<section class="ar"><div class="arh"><h3>${ar}</h3><button type="button" class="lk" data-all="${esc(ar)}">סימון הכול</button><button type="button" class="lk" data-nil="${esc(ar)}">ניקוי</button></div>${l.map(([k,n,,o])=>`<fieldset><legend>${n}</legend>${Object.entries(o).filter(([t])=>open(k,t)).map(([t,w])=>`<label class="c"><input type="checkbox" data-k="${k}" data-a="${t}" data-ar="${esc(ar)}"${now(k,t)?' checked':''}><span>${w}</span></label>`).join('')}</fieldset>`).join('')}</section>`:''}).join('')}<p class="m">${app==='ymatime'?'נעילת חודש והתראות נוכחות נשארות אצל מנהל ראשי.':['ymapack','ymagrape','ymadate','dateseason','ymareport'].includes(app)?'':'מחיקת עובדים, משימות והשקיות נשארת אצל מנהל ראשי.'}</p></div><div class="r ft"><button type="button" class="p" id="ypS">שמירה</button><button type="button" id="ypSC">שמירה והעתקה לעובדים אחרים</button></div><p id="ypM" role="status" class="m"></p>`;
 const all=[...b.querySelectorAll('[data-k]')],one=(k,t)=>all.find(x=>x.dataset.k===k&&x.dataset.a===t);
 const changed=c=>{const k=c.dataset.k;if(c.dataset.a==='v'&&!c.checked)all.forEach(x=>{if(x.dataset.k===k)x.checked=false});if(c.dataset.a!=='v'&&c.checked){const v=one(k,'v');if(v)v.checked=true}};
 b.querySelector('#ypB').onclick=()=>{note='';table()};b.querySelector('#ypA').onchange=e=>{b.querySelector('#ypT').hidden=!e.target.checked};all.forEach(c=>c.onchange=()=>changed(c));
 b.querySelectorAll('[data-all],[data-nil]').forEach(x=>x.onclick=()=>all.forEach(c=>{if(c.dataset.ar===(x.dataset.all??x.dataset.nil))c.checked='all' in x.dataset}));
 // Stored: false for what the role allows and was taken, true for what was added beyond the role
 const read=()=>{if(!b.querySelector('#ypA').checked)return permsOf(app,'none');const p=permsOf(app,'edit');all.forEach(c=>{const {k,a:t}=c.dataset;if(a.base(u,k,t)){if(!c.checked)(p[k]??={})[t]=false}else if(c.checked)(p[k]??={})[t]=true});return p};
 const m=b.querySelector('#ypM'),go=async then=>{const p=read();b.querySelectorAll('.ft button').forEach(x=>x.disabled=true);m.className='m';m.textContent='שומר…';try{await save([u],app,p);then(p)}catch(e){m.className='er';m.textContent='השמירה נכשלה: '+e.message;b.querySelectorAll('.ft button').forEach(x=>x.disabled=false)}};
 b.querySelector('#ypS').onclick=()=>go(()=>{note='נשמר';table()});b.querySelector('#ypSC').onclick=()=>go(p=>{copy={id:u.id,name:u.full_name||u.email,role:u.role,pack:!!u.packing_only,app:a,perms:p};note='נשמר';picked.clear();table()});D.scrollTop=0}
async function load(client){const [a,w]=await Promise.all([client.from('profiles').select('id,email,full_name,role,packing_only,perms').neq('role','admin').order('full_name'),client.rpc('yma_worker_users')]);const e=a.error||w.error;if(e)throw e;
 people=(a.data||[]).map(u=>({...u,no:w.data.open.find(x=>x.user===u.id)?.no})).concat(w.data.waiting.map(x=>({id:x.id,full_name:x.name,no:x.no,role:'worker',packing_only:false,perms:x.perms||{},waiting:true})))}
async function open(client){db_=client;if(!D){css();D=document.createElement('dialog');D.id='ymaPerms';D.innerHTML='<div class="h"><h2>ניהול הרשאות</h2><button type="button">סגירה</button></div><div class="b"></div>';D.querySelector('.h button').onclick=()=>D.close();document.body.appendChild(D)}
 q='';note='';copy=null;picked.clear();D.querySelector('.b').innerHTML='<p class="m">טוען…</p>';D.showModal();try{await load(client);table()}catch(e){D.querySelector('.b').innerHTML=`<p class="er">הטעינה נכשלה: ${esc(e.message)}</p>`}}
window.ymaPerms={open,access,visible,can,extra,own,level,options,setAccess,APPS};
})();
