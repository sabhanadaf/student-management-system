const KEY = "campusdesk-students";
const form = document.getElementById("studentForm");
const tbody = document.getElementById("studentTable");
const search = document.getElementById("search");
const message = document.getElementById("message");
const empty = document.getElementById("emptyState");
let students = JSON.parse(localStorage.getItem(KEY) || "[]");

function save() { localStorage.setItem(KEY, JSON.stringify(students)); }
function say(text, error=false) { message.textContent=text; message.style.color=error?"#c0394b":"#16804a"; }
function resetForm() {
  form.reset(); document.getElementById("editId").value="";
  document.getElementById("formHeading").textContent="Add a student";
  document.getElementById("submitButton").textContent="Add student";
  document.getElementById("cancelEdit").classList.add("hidden");
}
function render() {
  const term=search.value.trim().toLowerCase();
  const shown=students.filter(s=>s.name.toLowerCase().includes(term)||s.usn.toLowerCase().includes(term));
  tbody.innerHTML=""; document.getElementById("studentCount").textContent=students.length;
  empty.classList.toggle("hidden",shown.length!==0);
  shown.forEach(s=>{
    const row=document.createElement("tr");
    [s.name,s.usn,s.course,s.email].forEach(value=>{const td=document.createElement("td");td.textContent=value;row.appendChild(td);});
    const actions=document.createElement("td");
    const edit=document.createElement("button");edit.type="button";edit.className="action-btn";edit.textContent="Edit";edit.addEventListener("click",()=>editStudent(s.id));
    const del=document.createElement("button");del.type="button";del.className="action-btn delete-btn";del.textContent="Delete";del.addEventListener("click",()=>deleteStudent(s.id));
    actions.append(edit,del);row.appendChild(actions);tbody.appendChild(row);
  });
}
form.addEventListener("submit",event=>{
  event.preventDefault();
  const id=document.getElementById("editId").value;
  const student={id:id||(crypto.randomUUID?crypto.randomUUID():String(Date.now())),name:document.getElementById("name").value.trim(),usn:document.getElementById("usn").value.trim(),course:document.getElementById("course").value.trim(),email:document.getElementById("email").value.trim()};
  if(students.some(s=>s.usn.toLowerCase()===student.usn.toLowerCase()&&s.id!==id)){say("This USN / Student ID already exists.",true);return;}
  if(id){students=students.map(s=>s.id===id?student:s);say("Student details updated.");}
  else{students.push(student);say("Student added successfully.");}
  save();resetForm();render();
});
function editStudent(id){
  const s=students.find(item=>item.id===id);if(!s)return;
  document.getElementById("editId").value=s.id;
  ["name","usn","course","email"].forEach(key=>document.getElementById(key).value=s[key]);
  document.getElementById("formHeading").textContent="Edit student";
  document.getElementById("submitButton").textContent="Save changes";
  document.getElementById("cancelEdit").classList.remove("hidden");
  say("Edit the details and save your changes.");window.scrollTo({top:0,behavior:"smooth"});
}
function deleteStudent(id){
  const s=students.find(item=>item.id===id);if(!s||!confirm(`Delete ${s.name}'s record?`))return;
  students=students.filter(item=>item.id!==id);save();render();say("Student record deleted.");
}
document.getElementById("cancelEdit").addEventListener("click",()=>{resetForm();say("Edit cancelled.");});
search.addEventListener("input",render);
render();