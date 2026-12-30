// YmaWatermelon: the treatments and the clean-up jobs count like the hormones and the harvests, on the home screen, in the late badge and in the tasks screen,
// so the numbers are those of YmaTask and YmaReport. app.js draws from "tasks"; while it draws, the activities of the season stand in that list too.
// Loaded by yma-date-melon.js.
(function(){'use strict';if(window.ymaJobs||typeof renderDashboard!=='function'||typeof renderFilteredTasks!=='function')return;window.ymaJobs=1;
const KIND={treatment:'טיפולים',cleanup:'חיסולים'},find=id=>activities.find(a=>a.id===id);
// An activity belongs to a plot; the planting of that plot in the same season gives the row its plot and its season
const plantOf=a=>{const L=plantings.filter(p=>p.field_id===a.field_id);return L.find(p=>plantingSeason(p)===String(a.season_year))||L[0]};
const rows=()=>activities.filter(seasonActivity).map(a=>{const p=plantOf(a);return p&&{id:a.id,title:a.title,due_date:a.due_date,status:a.status==='done'?'done':'pending',task_type:a.category,planting_id:p.id,team_id:null}}).filter(Boolean);
function withAll(fn){const real=tasks;tasks=real.concat(rows());try{return fn()}finally{tasks=real}}
const save=(id,done)=>db.from('field_activities').update({status:done?'done':'pending',completed_at:done?new Date().toISOString():null}).eq('id',id).select('id').single();
async function mark(b,id,done,undo){if(b.disabled)return;b.disabled=true;try{const {error}=await save(id,done);if(error){msg('שמירת פעולה נכשלה: '+error.message);return}
 if(undo){undoDoneToast(id);const u=document.querySelector('#undoDone button');if(u)u.onclick=()=>mark(u,id,false).then(()=>document.getElementById('undoDone')?.remove())}await refresh()}finally{b.disabled=false}}
const dash=renderDashboard,list=renderFilteredTasks;
renderDashboard=function(){withAll(dash);document.querySelectorAll('#dashAttention [data-att-done]').forEach(b=>{if(find(b.dataset.attDone))b.onclick=e=>{e.stopPropagation();mark(b,b.dataset.attDone,true,true)}})};
renderFilteredTasks=function(){withAll(list);document.querySelectorAll('#taskList [data-task-team]').forEach(s=>{const a=find(s.dataset.taskTeam);if(a){const t=document.createElement('span');t.textContent=KIND[a.category]||'';s.replaceWith(t)}});
 document.querySelectorAll('#taskList [data-complete]').forEach(b=>{if(find(b.dataset.complete))b.onclick=()=>mark(b,b.dataset.complete,!b.dataset.wasDone)})};
// app.js tied its filters to the earlier functions
for(const id of ['dashField','dashFrom','dashTo'])$(id).onchange=()=>renderDashboard();
for(const id of ['filterField','filterType','filterStatus','filterFrom','filterTo','filterSearch'])$(id).addEventListener(id==='filterSearch'?'input':'change',()=>renderFilteredTasks());
for(const [k,t] of Object.entries(KIND))$('filterType').add(new Option(t,k));
if(profile&&fields.length){renderDashboard();renderFilteredTasks()}})();
