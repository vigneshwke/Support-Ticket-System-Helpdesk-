import{a as q,s as p,b as m,p as M,c as N,d as A,f as C,h as U,j as T,k as s,l as D}from"./app-D18JhhSy.js";/* empty css                  *//* empty css                   */const S=q({activePage:"agents",pageTitle:"Agent Management",breadcrumb:"Operations / Support Specialists"});S&&O(S);function O(P){var L,w,k,R;const B=P.role==="Administrator",g=document.getElementById("addAgentBtn");!B&&g&&(g.style.display="none");const f=document.getElementById("agentSearchInput"),y=document.getElementById("agentAvailFilter"),c=document.getElementById("agentsGrid"),b=document.getElementById("agentModalBackdrop"),I=document.getElementById("agentModalForm"),E=document.getElementById("agentPerfModal"),x=new URLSearchParams(window.location.search).get("agent");function $(i=null){if(i){const t=m().find(d=>d.id===i);if(!t)return;document.getElementById("agentModalTitle").textContent=`Edit Agent (${t.id})`,document.getElementById("agentEditId").value=t.id,document.getElementById("agentNameInput").value=t.name,document.getElementById("agentEmailInput").value=t.email,document.getElementById("agentDeptInput").value=t.department,document.getElementById("agentAvailInput").value=t.availability,document.getElementById("agentAvgResInput").value=t.avgResolutionHours||3.5,document.getElementById("agentRatingInput").value=t.rating||4.8}else document.getElementById("agentModalTitle").textContent="Add Support Agent",document.getElementById("agentEditId").value="",I.reset(),document.getElementById("agentAvgResInput").value=3.5,document.getElementById("agentRatingInput").value=4.8;b.classList.add("open")}function h(i){const t=m().find(n=>n.id===i);if(!t)return;const l=C().filter(n=>n.assignedAgentId===t.id),e=l.filter(n=>n.status!=="Resolved"&&n.status!=="Closed").length,a=(t.resolvedCount||0)+l.filter(n=>n.status==="Resolved"||n.status==="Closed").length;document.getElementById("perfModalTitle").textContent=`${t.name} — Performance Snapshot`,document.getElementById("perfViewTicketsLink").href=`./tickets.html?agent=${encodeURIComponent(t.id)}`,document.getElementById("perfModalBody").innerHTML=`
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid var(--border-color);">
        <div class="avatar avatar-lg">${T(t.name)}</div>
        <div>
          <h3 style="font-size:1.1rem;font-weight:800;">${s(t.name)}</h3>
          <div class="text-sm text-muted">${s(t.id)} • ${s(t.department)}</div>
          <div class="text-sm text-muted">${s(t.email)}</div>
        </div>
        <div style="margin-left:auto;">${D(t.availability)}</div>
      </div>

      <div class="agent-metrics-row" style="margin-bottom:16px;">
        <div>
          <div class="agent-metric-val">${e}</div>
          <div class="agent-metric-lbl">Active Queue</div>
        </div>
        <div>
          <div class="agent-metric-val">${a}</div>
          <div class="agent-metric-lbl">Total Resolved</div>
        </div>
        <div>
          <div class="agent-metric-val">${t.avgResolutionHours||3.5}h</div>
          <div class="agent-metric-lbl">Avg Resolution</div>
        </div>
      </div>

      <div class="flex-between" style="padding:12px 14px;background:var(--bg-muted);border-radius:var(--radius-md);">
        <span class="fw-bold text-sm">Customer Satisfaction Rating</span>
        <span class="star-rating"><i class="fa-solid fa-star"></i> ${t.rating||4.8} / 5.0</span>
      </div>
    `,E.classList.add("open")}g==null||g.addEventListener("click",()=>$(null)),(L=document.getElementById("closeAgentModal"))==null||L.addEventListener("click",()=>b.classList.remove("open")),(w=document.getElementById("cancelAgentModal"))==null||w.addEventListener("click",()=>b.classList.remove("open")),(k=document.getElementById("closePerfModal"))==null||k.addEventListener("click",()=>E.classList.remove("open")),(R=document.getElementById("closePerfFooterBtn"))==null||R.addEventListener("click",()=>E.classList.remove("open")),I==null||I.addEventListener("submit",i=>{i.preventDefault();const t=document.getElementById("agentEditId").value,d=document.getElementById("agentNameInput").value.trim(),l=document.getElementById("agentEmailInput").value.trim(),e=document.getElementById("agentDeptInput").value,a=document.getElementById("agentAvailInput").value,n=Number(document.getElementById("agentAvgResInput").value)||3.5,r=Number(document.getElementById("agentRatingInput").value)||4.8;if(d.length<2||!l.includes("@")){p("Validation Error","Please provide a valid agent name and email.","warning");return}const o=m();if(t){const v=o.findIndex(H=>H.id===t);v!==-1&&(o[v]={...o[v],name:d,email:l,department:e,availability:a,avgResolutionHours:n,rating:r}),M(`Updated agent profile: ${d}`,"fa-user-pen"),p("Agent Updated",`${d} saved.`,"success")}else{const v=N();o.push({id:v,name:d,email:l,department:e,availability:a,avgResolutionHours:n,rating:r,resolvedCount:0}),M(`Added new support agent: ${d} (${v})`,"fa-user-plus"),p("Agent Added",`${d} added to team.`,"success")}A(o),b.classList.remove("open"),u()});function u(){const i=(f.value||"").trim().toLowerCase(),t=y.value,d=C(),l=m().filter(e=>{const a=!i||e.name.toLowerCase().includes(i)||e.id.toLowerCase().includes(i)||e.email.toLowerCase().includes(i)||e.department.toLowerCase().includes(i),n=t==="All"||e.availability===t;return a&&n});if(!l.length){c.innerHTML='<div class="card" style="grid-column:1/-1;padding:32px;text-align:center;">No agents match your search.</div>';return}c.innerHTML=l.map(e=>{const a=U(e.id),n=d.filter(o=>o.assignedAgentId===e.id&&(o.status==="Resolved"||o.status==="Closed")).length,r=(e.resolvedCount||0)+n;return`
        <div class="agent-card">
          <div class="agent-card-top">
            <div style="display:flex;align-items:center;gap:12px;">
              <div class="avatar avatar-lg">${T(e.name)}</div>
              <div>
                <div class="fw-bold" style="font-size:1rem;">${s(e.name)}</div>
                <div class="text-sm text-muted">${s(e.id)} • ${s(e.department)}</div>
                <div class="text-sm text-muted">${s(e.email)}</div>
              </div>
            </div>
          </div>

          <div class="flex-between">
            <span class="star-rating"><i class="fa-solid fa-star"></i> ${e.rating||4.8}</span>
            <select class="form-select avail-quick-select" data-id="${s(e.id)}" style="width:auto;padding:5px 10px;font-size:0.8rem;">
              <option value="Available" ${e.availability==="Available"?"selected":""}>Available</option>
              <option value="Busy" ${e.availability==="Busy"?"selected":""}>Busy</option>
              <option value="Offline" ${e.availability==="Offline"?"selected":""}>Offline</option>
            </select>
          </div>

          <div class="agent-metrics-row">
            <div>
              <div class="agent-metric-val">${a}</div>
              <div class="agent-metric-lbl">Assigned</div>
            </div>
            <div>
              <div class="agent-metric-val">${r}</div>
              <div class="agent-metric-lbl">Resolved</div>
            </div>
            <div>
              <div class="agent-metric-val">${e.avgResolutionHours||3.5}h</div>
              <div class="agent-metric-lbl">Avg Time</div>
            </div>
          </div>

          <div class="flex-between" style="gap:8px;padding-top:10px;border-top:1px solid var(--border-color);">
            <button class="btn btn-secondary btn-sm view-perf-btn" data-id="${s(e.id)}" style="flex:1;">
              <i class="fa-solid fa-chart-simple"></i> Performance
            </button>
            ${B?`<button class="btn btn-secondary btn-sm edit-agent-btn" data-id="${s(e.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                   <button class="btn btn-danger btn-sm delete-agent-btn" data-id="${s(e.id)}" title="Delete"><i class="fa-solid fa-trash"></i></button>`:""}
          </div>
        </div>
      `}).join(""),c.querySelectorAll(".avail-quick-select").forEach(e=>{e.addEventListener("change",()=>{const a=m(),n=a.findIndex(r=>r.id===e.dataset.id);n!==-1&&(a[n].availability=e.value,A(a),p("Availability Updated",`${a[n].name} is now ${e.value}.`,"info"))})}),c.querySelectorAll(".view-perf-btn").forEach(e=>{e.addEventListener("click",()=>h(e.dataset.id))}),c.querySelectorAll(".edit-agent-btn").forEach(e=>{e.addEventListener("click",()=>$(e.dataset.id))}),c.querySelectorAll(".delete-agent-btn").forEach(e=>{e.addEventListener("click",()=>{const a=e.dataset.id;confirm("Remove this support agent?")&&(A(m().filter(n=>n.id!==a)),p("Agent Removed","Agent deleted from roster.","success"),u())})})}f==null||f.addEventListener("input",u),y==null||y.addEventListener("change",u),u(),x&&h(x)}
