const STORAGE_KEY = "uom-gpa-calculator-v1";
const GRADE_POINTS = {"A+":4,"A":4,"A-":3.7,"B+":3.3,"B":3,"B-":2.7,"C+":2.3,"C":2,"C-":1.7,"D":1,"F":0,"I-we":0,"I-ca":0};
const LOW_GPA = 3.0; // GPAs below this are shown in red
let state = loadState();

function uid(){ return (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+Math.random())); }
function defaultState(){ return {semesters:[{id:uid(),name:"Semester 1",modules:[]}]}; }
function loadState(){
  try { const raw=localStorage.getItem(STORAGE_KEY); if(!raw) return defaultState(); const parsed=JSON.parse(raw); return parsed && Array.isArray(parsed.semesters) ? parsed : defaultState(); }
  catch { return defaultState(); }
}
function saveState(){
  try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); document.getElementById("saveStatus").textContent="Saved locally"; }
  catch { document.getElementById("saveStatus").textContent="Storage unavailable"; }
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function modulePoint(m){ return m.type==="NGPA" || m.grade==="N" || m.grade==="W" || !m.grade ? null : GRADE_POINTS[m.grade]; }
function semesterStats(sem){
  const counted=sem.modules.filter(m=>modulePoint(m)!==null && Number(m.credit)>0 && m.type==="GPA");
  const credits=counted.reduce((s,m)=>s+Number(m.credit),0);
  const points=counted.reduce((s,m)=>s+modulePoint(m)*Number(m.credit),0);
  const sgpa=credits ? points/credits : null;
  const deanCredits=sem.modules.filter(m=>m.type==="GPA" && m.grade && m.grade!=="N" && m.grade!=="W" && Number(m.credit)>0).reduce((s,m)=>s+Number(m.credit),0);
  const hasBad=sem.modules.some(m=>["F","I-we","I-ca"].includes(m.grade));
  const isSem6=/semester\s*6\b/i.test(sem.name.trim()) || /\bsem\s*6\b/i.test(sem.name.trim());
  const complete=sem.modules.length>0 && sem.modules.every(m=>m.grade && Number(m.credit)>0);
  const deanEligible=complete && !isSem6 && sgpa!==null && sgpa>=3.8 && deanCredits>=12 && !hasBad;
  return {sgpa,credits,deanCredits,hasBad,isSem6,deanEligible};
}
function allStats(){
  const stats=state.semesters.map(semesterStats);
  const valid=stats.filter(s=>s.sgpa!==null);
  const cgpa=valid.length ? valid.reduce((sum,s)=>sum+s.sgpa,0)/valid.length : null;
  const deanCount=stats.filter(s=>s.deanEligible).length;
  return {cgpa,deanCount,stats};
}
function standing(gpa){
  if(gpa===null) return ["Not classified yet","Your final class is determined by OGPA at graduation."];
  if(gpa>=3.7) return ["First Class","Current CGPA is at or above the First Class threshold."];
  if(gpa>=3.3) return ["Second Class · Upper","Current CGPA is in the upper-division range."];
  if(gpa>=3.0) return ["Second Class · Lower","Current CGPA is in the lower-division range."];
  if(gpa>=2.0) return ["Pass range","Current CGPA is in the pass range."];
  return ["Below pass threshold","A CGPA of 2.00 is required for graduation."];
}
function setSemGpa(card,sgpa){
  card.querySelector(".semester-gpa").textContent=sgpa===null?"—":sgpa.toFixed(2);
  card.querySelector(".gpa-badge").classList.toggle("low",sgpa!==null && sgpa<LOW_GPA);
}
function render(){
  const list=document.getElementById("semesterList"); list.innerHTML="";
  state.semesters.forEach((sem,index)=>{
    const node=document.getElementById("semesterTemplate").content.firstElementChild.cloneNode(true);
    node.dataset.id=sem.id;
    const name=node.querySelector(".semester-name"); name.value=sem.name;
    const rows=node.querySelector(".module-rows");
    sem.modules.forEach(mod=>rows.appendChild(makeModuleRow(mod)));
    const stats=semesterStats(sem);
    setSemGpa(node,stats.sgpa);
    node.querySelector(".module-count").textContent=`${sem.modules.length} module${sem.modules.length===1?"":"s"}`;
    node.querySelector(".credit-count").textContent=`${stats.credits.toFixed(1).replace(/\.0$/,"")} GPA credits`;
    const status=node.querySelector(".dean-status");
    if(stats.deanEligible){status.textContent="✓ Meets the listed Dean’s List criteria (check discipline status separately).";status.classList.add("eligible");}
    else if(stats.isSem6){status.textContent="Semester 6 is excluded from Dean’s List consideration.";status.classList.add("ineligible");}
    else if(stats.sgpa!==null){status.textContent=stats.deanCredits<12?"Dean’s List: needs at least 12 GPA credits.":stats.hasBad?"Dean’s List: F / I grades prevent eligibility.":stats.sgpa<3.8?"Dean’s List target: SGPA 3.80.":"Dean’s List conditions not yet met.";status.classList.add("ineligible");}
    else status.textContent="Add results to check Dean’s List eligibility.";
    name.addEventListener("change",()=>{sem.name=name.value.trim()||`Semester ${index+1}`;saveState();renderSummaryOnly();});
    node.querySelector(".delete-semester").addEventListener("click",()=>{if(confirm(`Delete ${sem.name} and all its modules?`)){state.semesters=state.semesters.filter(s=>s.id!==sem.id);saveState();render();}});
    node.querySelector(".btn-add-module").addEventListener("click",()=>{sem.modules.push({id:uid(),code:"",name:"",grade:"",credit:"",type:"GPA"});saveState();render();});
    list.appendChild(node);
  });
  renderSummary();
}
function makeModuleRow(mod){
  const row=document.getElementById("moduleTemplate").content.firstElementChild.cloneNode(true);
  row.dataset.id=mod.id;
  const fields={".module-code":"code",".module-name":"name",".module-grade":"grade",".module-credit":"credit",".module-type":"type"};
  Object.entries(fields).forEach(([selector,key])=>{
    const el=row.querySelector(selector); el.value=mod[key]??"";
    el.addEventListener("input",()=>{mod[key]=el.value;saveState();renderSummaryOnly();updateSemesterCards();});
    el.addEventListener("change",()=>{mod[key]=el.value;saveState();render();});
  });
  row.querySelector(".delete-module").addEventListener("click",()=>{const sem=state.semesters.find(s=>s.modules.some(m=>m.id===mod.id));if(sem){sem.modules=sem.modules.filter(m=>m.id!==mod.id);saveState();render();}});
  return row;
}
function renderSummaryOnly(){renderSummary();}
function updateSemesterCards(){
  document.querySelectorAll(".semester-card").forEach(card=>{
    const sem=state.semesters.find(s=>s.id===card.dataset.id);if(!sem)return;
    const s=semesterStats(sem);setSemGpa(card,s.sgpa);
    card.querySelector(".credit-count").textContent=`${s.credits.toFixed(1).replace(/\.0$/,"")} GPA credits`;
    const status=card.querySelector(".dean-status");status.className="dean-status";
    if(s.deanEligible){status.textContent="✓ Meets the listed Dean’s List criteria (check discipline status separately).";status.classList.add("eligible");}
    else if(s.isSem6){status.textContent="Semester 6 is excluded from Dean’s List consideration.";status.classList.add("ineligible");}
    else if(s.sgpa!==null){status.textContent=s.deanCredits<12?"Dean’s List: needs at least 12 GPA credits.":s.hasBad?"Dean’s List: F / I grades prevent eligibility.":s.sgpa<3.8?"Dean’s List target: SGPA 3.80.":"Dean’s List conditions not yet met.";status.classList.add("ineligible");}
    else status.textContent="Add results to check Dean’s List eligibility.";
  });
}
function renderSummary(){
  const {cgpa,deanCount}=allStats();const [label,note]=standing(cgpa);
  document.getElementById("overallGpa").innerHTML=cgpa===null?'—<small> / 4.00</small>':`${cgpa.toFixed(2)}<small> / 4.00</small>`;
  document.getElementById("overallGpa").classList.toggle("low",cgpa!==null && cgpa<LOW_GPA);
  document.getElementById("classStanding").textContent=label;document.getElementById("classNote").textContent=note;document.getElementById("deanCount").textContent=deanCount;
}
document.getElementById("addSemesterBtn").addEventListener("click",()=>{const n=state.semesters.length+1;state.semesters.push({id:uid(),name:`Semester ${n}`,modules:[]});saveState();render();});
document.getElementById("resetBtn").addEventListener("click",()=>{if(confirm("This will permanently clear all semesters and modules saved in this browser. Continue?")){state=defaultState();saveState();render();}});
document.getElementById("exportBtn").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="uom-gpa-data.json";a.click();URL.revokeObjectURL(url);
});
render();saveState();
