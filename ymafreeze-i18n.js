// YmaFreeze texts for the site's translator (i18n.js): Hebrew|English|Thai. The texts of the rooms and the freezer are in dateseason-i18n.js
(function(){const D=window.YMA_DICT||(window.YMA_DICT={});`ניווט YmaFreeze|YmaFreeze navigation|เมนู YmaFreeze
אין מסכים פתוחים עבורך ב-YmaFreeze. פנה למנהל.|No YmaFreeze screens are open for you. Ask a manager.|ไม่มีหน้าจอ YmaFreeze สำหรับคุณ ติดต่อผู้จัดการ
הכניסה ל-YmaFreeze היא דרך המערכת הראשית.|Sign in to YmaFreeze through the main system.|เข้าสู่ YmaFreeze ผ่านระบบหลัก
אין לך גישה ל-YmaFreeze. מנהל ראשי יכול לפתוח אותה בניהול הרשאות.|You have no access to YmaFreeze. A main admin can open it in permissions.|คุณไม่มีสิทธิ์เข้า YmaFreeze ผู้ดูแลหลักเปิดให้ได้ในการจัดการสิทธิ์
לא ניתן לפתוח את YmaFreeze|YmaFreeze cannot be opened|เปิด YmaFreeze ไม่ได้
רק ההגדרות של YmaFreeze|Only YmaFreeze settings|เฉพาะการตั้งค่าของ YmaFreeze
מצב הקירור|Cooling status|สถานะห้องเย็น
משטחים במקררים|Pallets in the coolers|พาเลทในตู้แช่
מקומות פנויים במקררים|Free places in the coolers|ที่ว่างในตู้แช่
משטחים בהקפאה|Pallets in the freezer|พาเลทในห้องแช่แข็ง
הכי הרבה ימים בהקפאה|Most days in the freezer|จำนวนวันสูงสุดในห้องแช่แข็ง
תפוסת המקררים|How full the coolers are|การใช้พื้นที่ตู้แช่
בהקפאה לפי מגדל|In the freezer by grower|ในห้องแช่แข็งตามผู้ปลูก
ללא מגדל|No grower|ไม่มีผู้ปลูก
אין כרגע משטחים בהקפאה|No pallets in the freezer now|ตอนนี้ไม่มีพาเลทในห้องแช่แข็ง
משטחים בפריזר|Freezer pallets|พาเลทในห้องแช่แข็ง
משטחי Freezer room 29, גם אלה שעוד בפנים|Freezer room 29 pallets, also those still inside|พาเลทใน Freezer room 29 รวมที่ยังอยู่ข้างใน
לראות את מצב הקירור|View the cooling status|ดูสถานะห้องเย็น
לראות את המקררים|View the coolers|ดูตู้แช่
להכניס, להזיז ולהוציא משטחים|Put in, move and take out pallets|นำเข้า ย้าย และนำพาเลทออก
לראות את הפריזר|View the freezer|ดูห้องแช่แข็ง
לערוך ולהוציא משטחים|Edit and take out pallets|แก้ไขและนำพาเลทออก
המגדלים|The growers|ผู้ปลูก`.split('\n').forEach(l=>{const [h,e,t]=l.split('|');D[h]=[e,t]});
window.YMA_PAT=[[/^(\d+) מתוך (\d+)$/g,['$1 of $2','$1 จาก $2']],[/^יש (\d+) משטחים שעוד בפריזר\. הם יעברו לארכיון ולא יופיעו בעונה החדשה\.$/g,['$1 pallets are still in the freezer. They go to the archive and will not appear in the new season.','มี $1 พาเลทที่ยังอยู่ในห้องแช่แข็ง จะย้ายไปคลังเก็บและไม่แสดงในฤดูกาลใหม่']]].concat(window.YMA_PAT||[])})();
