const $ = id => document.getElementById(id);
const loginPanel = $("loginPanel"), dashboard = $("dashboard");
async function api(url, options={}) {
  const response = await fetch(url, { credentials:"same-origin", ...options, headers:{"Content-Type":"application/json", ...(options.headers||{})} });
  const data = await response.json().catch(()=>({error:"Unexpected server response."}));
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}
function showDashboard(){loginPanel.classList.add("hidden");dashboard.classList.remove("hidden");loadMembers();}
$("adminLogin").addEventListener("submit", async e=>{
  e.preventDefault(); $("loginMessage").textContent="Signing in…";
  try { await api("/api/admin-login",{method:"POST",body:JSON.stringify({username:$("adminUsername").value.trim(),password:$("adminPassword").value})}); $("adminPassword").value=""; $("loginMessage").textContent=""; showDashboard(); }
  catch(err){$("loginMessage").textContent=err.message;}
});
async function loadMembers(){
  $("membersBody").innerHTML='<tr><td colspan="5">Loading records…</td></tr>';
  try { const {members}=await api("/api/admin-keys");
    if(!members.length){$("membersBody").innerHTML='<tr><td colspan="5">No memberships have been generated yet.</td></tr>';return;}
    $("membersBody").innerHTML=members.map(m=>`<tr><td>${escapeHtml(m.username)}</td><td>${escapeHtml(m.tier)}</td><td>${new Date(m.expiresAt).toLocaleDateString()}</td><td class="status ${m.active?'':'off'}">${m.active?'Active':'Disabled'}</td><td><button class="action" data-id="${escapeHtml(m.id)}" data-active="${m.active?'false':'true'}">${m.active?'Disable':'Activate'}</button></td></tr>`).join("");
  } catch(err){$("membersBody").innerHTML=`<tr><td colspan="5">${escapeHtml(err.message)}</td></tr>`;}
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$("membersBody").addEventListener("click",async e=>{const b=e.target.closest("button[data-id]");if(!b)return;b.disabled=true;try{await api("/api/admin-keys",{method:"PATCH",body:JSON.stringify({id:b.dataset.id,active:b.dataset.active==="true"})});await loadMembers();}catch(err){alert(err.message);b.disabled=false;}});
$("createMember").addEventListener("submit",async e=>{
  e.preventDefault();$("createMessage").textContent="Generating key…";$("keyResult").classList.add("hidden");
  try {const result=await api("/api/admin-keys",{method:"POST",body:JSON.stringify({username:$("newUsername").value.trim(),tier:$("tier").value,days:Number($("days").value)})});
    $("generatedKey").textContent=result.accessKey;$("generatedFor").textContent=`For ${result.member.username} · ${result.member.tier} · expires ${new Date(result.member.expiresAt).toLocaleDateString()}`;$("keyResult").classList.remove("hidden");$("createMessage").textContent="Access key generated.";$("newUsername").value="";await loadMembers();
  }catch(err){$("createMessage").textContent=err.message;}
});
$("copyKey").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("generatedKey").textContent);$("copyKey").textContent="Copied";}catch{$("copyKey").textContent="Copy unavailable";}});
$("refresh").addEventListener("click",loadMembers);
$("logout").addEventListener("click",async()=>{await api("/api/admin-logout",{method:"POST",body:"{}"});dashboard.classList.add("hidden");loginPanel.classList.remove("hidden");});
