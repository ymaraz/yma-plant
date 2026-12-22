// Puts the YmaTime tile in the empty slot of the start page. The page itself is drawn by app.js.
(function(){
const TXT={he:'נוכחות, שעות, דוחות לשכר',en:'Attendance, hours, payroll reports',th:'ลงเวลา ชั่วโมงงาน รายงานเงินเดือน'};
function put(){const s=document.querySelector('#portal .pt-soon');if(!s)return;const a=document.createElement('a');a.className='pt-app';a.id='ptTime';a.href='/ymatime.html';a.style.cssText='background:#eef4ff!important;border-color:#a9c4fb!important;color:#1e3a8a!important;text-decoration:none;box-sizing:border-box';
a.innerHTML='<span class="pt-ico" style="width:92px;height:92px;border-radius:50%;background:#d6e4ff;display:flex;align-items:center;justify-content:center"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round" aria-hidden="true"><circle cx="24" cy="24" r="19"/><path d="M24 13v12l8 5"/></svg></span><b dir="ltr" style="color:#1e3a8a!important">YmaTime</b><small style="color:#1e3a8a!important"></small>';
a.querySelector('small').textContent=TXT[document.documentElement.lang]||TXT.he;s.replaceWith(a)}
new MutationObserver(put).observe(document.documentElement,{childList:true,subtree:true});put();
})();
