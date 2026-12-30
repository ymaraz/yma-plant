// YmaWatermelon: asks before every change to a date (the window is in yma-date.js). app.js still does the saving; only the way in is replaced here.
// The treatments and clean-up jobs in the counts and in the tasks screen
{const s=document.createElement('script');s.src='/yma-jobs-melon.js';s.async=false;document.head.append(s)}
(function(){'use strict';if(!window.ymaDate||typeof saveEventDate!=='function')return;const {ask,say}=window.ymaDate;
const fname=id=>fields.find(f=>f.id===id)?.name||'',plus=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
// The same rules as the database (calculate_planting_dates): a planting moves everything, a hormone moves what depends on it
const DEP=[['hormone_1_date','planting_date',39],['hormone_2_date','hormone_1_date',7],['hormone_3_date','hormone_2_date',8],['harvest_1_date','hormone_1_date',60],['harvest_2_date','hormone_2_date',60],['harvest_3_date','hormone_3_date',60]];
const chain=(p,f,v)=>{const n={[f]:v};for(const [a,b,d] of DEP)if(n[b])n[a]=plus(n[b],d);return DEP.filter(([a])=>a!==f&&n[a]).map(([a])=>[dateFields.find(x=>x[0]===a)[2],p[a],n[a]])};
const NOPE=null; // cancelled, as against false: refused or failed
const ev=saveEventDate;saveEventDate=async function(e,v){if(e.activity)return saveActivity(e.activity,{due_date:v});const f=eventField(e),p=plantings.find(x=>x.id===e.p?.id);
 if(staffManager()&&f&&p&&!dateSaving&&v!==p[f]&&!plantDateError(p,f,v)&&!await ask({sub:fname(p.field_id),name:f==='planting_date'?'שתילה':dateFields.find(x=>x[0]===f)?.[2],from:p[f],to:v,moves:chain(p,f,v)})){say();return NOPE}return ev.apply(this,arguments)};
const act=saveActivity;saveActivity=async function(a,c){if(staffManager()&&'due_date' in c&&(c.due_date||null)!==(a.due_date||null)&&(c.due_date==null||validPlantDate(c.due_date))){if(!await ask({sub:fname(a.field_id),name:a.title,from:a.due_date,to:c.due_date})){say();return NOPE}const r=await act.apply(this,arguments);if(r)dateNotice('✓ התאריך עודכן');return r}return act.apply(this,arguments)};
// A pick from the calendar opens the window at once; typing waits for Enter or for leaving the field
bindEnterDate=function(el,save){const old=el.value;let busy=false,done=old;el.dataset.late='';el.addEventListener('keydown',e=>{if(e.key==='Escape'&&el.value!==old&&!busy){e.preventDefault();e.stopPropagation();el._p=el._k=0;el.value=done=old}});
 el.addEventListener('change',async()=>{if(busy||!staffManager()||el.value===done)return;if(el.validity.badInput||(!el.value&&el.closest('#plantList'))){dateNotice('יש להשלים תאריך תקין',true);return}busy=true;done=el.value;el.disabled=true;try{const r=await save(el.value);if(r===NOPE||r===undefined&&el.isConnected&&!r)el.value=done=old}finally{busy=false;el.disabled=!staffManager()}})};
const det=openDateDetails;openDateDetails=function(){const r=det.apply(this,arguments),i=document.querySelector('#calDetailBody input[type=date]');if(i&&i.previousSibling)i.previousSibling.textContent='שינוי תאריך';return r};
// The day a job ended
const tc=activityTimeCells;activityTimeCells=function(sc,ec,dc,a){const r=tc.apply(this,arguments),ed=ec.querySelector('input[type=date]');if(ed){ed.dataset.late='';ec.addEventListener('change',async e=>{if(e.target!==ed||ed._ok)return;const v=ed.value===a.due_date?'':ed.value,o=a.end_date||'';if(v===o||(v&&a.due_date&&v<a.due_date))return;e.stopImmediatePropagation();const y=await ask({sub:fname(a.field_id),name:a.title+' · תאריך סיום',from:o,to:v});if(!y){ed.value=o;say()}ed._ok=y;ed.dispatchEvent(new Event(y?'change':'input',{bubbles:true}));ed._ok=false},true)}return r};
// Back to the calculated dates
document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-reset-planting]');if(!b||b._ok||b.disabled||!staffManager())return;const p=plantings.find(x=>x.id===b.dataset.resetPlanting);if(!p)return;const m=chain(p,'planting_date',p.planting_date);if(m.every(x=>x[1]===x[2]))return;e.preventDefault();e.stopImmediatePropagation();
 if(!await ask({sub:fname(p.field_id),name:'אפס תאריכים לחישוב אוטומטי',from:undefined,to:undefined,moves:m,head:'התאריכים שיתעדכנו'})){say();return}const c=window.confirm;b._ok=true;window.confirm=()=>true;try{b.click()}finally{window.confirm=c;b._ok=false}},true);
// Fields that were drawn before this file had loaded are drawn again
if(document.querySelector('input[title^="Enter "]:not([data-late])'))refresh()})();
