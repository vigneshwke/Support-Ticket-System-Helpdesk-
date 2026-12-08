import{a as S,b as v,f,m as k,n as w,s as m,p as E,h as x,j as B,k as i,l as C,o as I,q as N,r as j,t as F}from"./app-D18JhhSy.js";/* empty css                  *//* empty css                   */const L=S({activePage:"assignment",pageTitle:"Ticket Assignment",breadcrumb:"Operations / Workload & Routing"});L&&U(L);function U(T){var $;const A=document.getElementById("workloadGrid"),g=document.getElementById("assignmentTableBody"),b=document.getElementById("assignSearchInput"),u=document.getElementById("assignAgentFilter"),h=document.getElementById("assignStatusFilter");v().forEach(s=>{const e=document.createElement("option");e.value=s.id,e.textContent=s.name,u.appendChild(e)});function p(){const s=v();A.innerHTML=s.map(e=>{const n=x(e.id),a=Math.min(100,Math.round(n/6*100)),d=n>=5?"high":n>=3?"medium":"low";return`
        <div class="agent-card">
          <div class="agent-card-top">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="avatar">${B(e.name)}</div>
              <div>
                <div class="fw-bold">${i(e.name)}</div>
                <div class="text-sm text-muted">${i(e.department)}</div>
              </div>
            </div>
            ${C(e.availability)}
          </div>

          <div>
            <div class="flex-between text-sm mb-1">
              <span class="text-muted">Active Workload</span>
              <strong>${n} tickets</strong>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${d}" style="width:${a}%"></div>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="text-sm text-muted">ID: ${i(e.id)}</span>
            <button class="btn btn-ghost btn-sm filter-by-agent-btn" data-id="${i(e.id)}">
              Filter Queue <i class="fa-solid fa-filter"></i>
            </button>
          </div>
        </div>
      `}).join(""),A.querySelectorAll(".filter-by-agent-btn").forEach(e=>{e.addEventListener("click",()=>{u.value=e.dataset.id,l()})})}function l(){const s=(b.value||"").trim().toLowerCase(),e=u.value,n=h.value,a=v(),d=f().filter(t=>{const o=!s||t.id.toLowerCase().includes(s)||t.subject.toLowerCase().includes(s)||t.customerName.toLowerCase().includes(s),r=e==="All"?!0:e==="UNASSIGNED"?!t.assignedAgentId:t.assignedAgentId===e,c=n==="All"||t.status!=="Resolved"&&t.status!=="Closed";return o&&r&&c});if(!d.length){g.innerHTML='<tr><td colspan="6" class="text-center text-muted" style="padding:28px;">No tickets match your filter.</td></tr>';return}g.innerHTML=d.map(t=>{const o=I(t.assignedAgentId),r=['<option value="">Unassigned</option>',...a.map(c=>`<option value="${i(c.id)}" ${t.assignedAgentId===c.id?"selected":""}>${i(c.name)} (${x(c.id)} active)</option>`)].join("");return`
        <tr>
          <td>
            <a href="./ticket-details.html?id=${encodeURIComponent(t.id)}" class="fw-bold" style="color:var(--primary);">
              ${i(t.id)}
            </a>
            <div class="text-sm" style="max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${i(t.subject)}
            </div>
          </td>
          <td>${N(t.priority)}</td>
          <td>${j(t.status)}</td>
          <td>${o?i(o.name):'<span class="badge badge-slate">Unassigned</span>'}</td>
          <td style="min-width:210px;">
            <select class="form-select assign-select" data-ticket-id="${i(t.id)}">
              ${r}
            </select>
          </td>
          <td>
            <button class="btn btn-secondary btn-sm auto-assign-one-btn" data-ticket-id="${i(t.id)}" title="Auto-assign to lowest workload available agent">
              <i class="fa-solid fa-wand-magic-sparkles"></i> Auto
            </button>
          </td>
        </tr>
      `}).join(""),g.querySelectorAll(".assign-select").forEach(t=>{t.addEventListener("change",()=>{y(t.dataset.ticketId,t.value||null)})}),g.querySelectorAll(".auto-assign-one-btn").forEach(t=>{t.addEventListener("click",()=>{const o=k();if(!o){m("No Available Agents","No agents are currently available for routing.","warning");return}y(t.dataset.ticketId,o.id,!0)})})}function y(s,e,n=!1){const a=f(),d=a.findIndex(r=>r.id===s);if(d===-1)return;a[d].assignedAgentId=e,a[d].updatedAt=new Date().toISOString(),e&&a[d].status==="New"&&(a[d].status="In Progress"),w(a);const t=I(e),o=t?t.name:"Unassigned";E(`${n?"Auto-assigned":"Assigned"} ${s} to ${o} by ${T.name}`,"fa-user-check"),t&&F({title:`Ticket Assigned: ${s}`,message:`${s} routed to ${t.name}.`,link:`ticket-details.html?id=${encodeURIComponent(s)}`,icon:"fa-user-check"}),m(n?"Auto-Assigned":"Assignment Updated",`${s} is now assigned to ${o}.`,"success"),p(),l()}($=document.getElementById("autoAssignAllBtn"))==null||$.addEventListener("click",()=>{const s=f();let e=0;s.forEach(n=>{if(!n.assignedAgentId&&n.status!=="Resolved"&&n.status!=="Closed"){const a=k();a&&(n.assignedAgentId=a.id,n.updatedAt=new Date().toISOString(),n.status==="New"&&(n.status="In Progress"),w(s),e++)}}),e===0?m("Queue Balanced","There are no unassigned open tickets.","info"):(E(`Auto-assigned ${e} unassigned ticket(s) via lowest-workload routing`,"fa-wand-magic-sparkles"),m("Auto-Assignment Complete",`${e} ticket(s) routed to available agents.`,"success"),p(),l())}),[b,u,h].forEach(s=>{s==null||s.addEventListener("input",l),s==null||s.addEventListener("change",l)}),p(),l()}
