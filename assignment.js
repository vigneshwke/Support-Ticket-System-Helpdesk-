/* =========================================================
   HelpDesk Pro - Ticket Assignment & Auto-Routing
   Data Alcott Systems | WD-CRM-004
   ========================================================= */
import {
  initAppShell,
  getTickets,
  saveTickets,
  getAgents,
  getAgentById,
  getAgentWorkload,
  autoAssignAgent,
  getPriorityBadge,
  getStatusBadge,
  getAvailabilityBadge,
  getInitials,
  escapeHTML,
  showToast,
  pushActivity,
  pushNotification,
} from './app.js';

const user = initAppShell({
  activePage: 'assignment',
  pageTitle: 'Ticket Assignment',
  breadcrumb: 'Operations / Workload & Routing',
});

if (user) {
  initAssignmentPage(user);
}

function initAssignmentPage(currentUser) {
  const workloadGrid = document.getElementById('workloadGrid');
  const tbody = document.getElementById('assignmentTableBody');
  const searchEl = document.getElementById('assignSearchInput');
  const agentFilterEl = document.getElementById('assignAgentFilter');
  const statusFilterEl = document.getElementById('assignStatusFilter');

  const agents = getAgents();
  agents.forEach((ag) => {
    const opt = document.createElement('option');
    opt.value = ag.id;
    opt.textContent = ag.name;
    agentFilterEl.appendChild(opt);
  });

  function renderWorkloadCards() {
    const currentAgents = getAgents();
    workloadGrid.innerHTML = currentAgents
      .map((ag) => {
        const activeLoad = getAgentWorkload(ag.id);
        const pct = Math.min(100, Math.round((activeLoad / 6) * 100));
        const fillClass = activeLoad >= 5 ? 'high' : activeLoad >= 3 ? 'medium' : 'low';

        return `
        <div class="agent-card">
          <div class="agent-card-top">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="avatar">${getInitials(ag.name)}</div>
              <div>
                <div class="fw-bold">${escapeHTML(ag.name)}</div>
                <div class="text-sm text-muted">${escapeHTML(ag.department)}</div>
              </div>
            </div>
            ${getAvailabilityBadge(ag.availability)}
          </div>

          <div>
            <div class="flex-between text-sm mb-1">
              <span class="text-muted">Active Workload</span>
              <strong>${activeLoad} tickets</strong>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${fillClass}" style="width:${pct}%"></div>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="text-sm text-muted">ID: ${escapeHTML(ag.id)}</span>
            <button class="btn btn-ghost btn-sm filter-by-agent-btn" data-id="${escapeHTML(ag.id)}">
              Filter Queue <i class="fa-solid fa-filter"></i>
            </button>
          </div>
        </div>
      `;
      })
      .join('');

    workloadGrid.querySelectorAll('.filter-by-agent-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        agentFilterEl.value = btn.dataset.id;
        renderAssignmentTable();
      });
    });
  }

  function renderAssignmentTable() {
    const q = (searchEl.value || '').trim().toLowerCase();
    const agFilter = agentFilterEl.value;
    const stFilter = statusFilterEl.value;
    const currentAgents = getAgents();

    const tickets = getTickets().filter((t) => {
      const matchQ =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q);
      const matchAg =
        agFilter === 'All'
          ? true
          : agFilter === 'UNASSIGNED'
          ? !t.assignedAgentId
          : t.assignedAgentId === agFilter;
      const matchSt =
        stFilter === 'All' || (t.status !== 'Resolved' && t.status !== 'Closed');
      return matchQ && matchAg && matchSt;
    });

    if (!tickets.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted" style="padding:28px;">No tickets match your filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = tickets
      .map((t) => {
        const assigned = getAgentById(t.assignedAgentId);
        const agentOpts = [
          '<option value="">Unassigned</option>',
          ...currentAgents.map(
            (a) =>
              `<option value="${escapeHTML(a.id)}" ${
                t.assignedAgentId === a.id ? 'selected' : ''
              }>${escapeHTML(a.name)} (${getAgentWorkload(a.id)} active)</option>`
          ),
        ].join('');

        return `
        <tr>
          <td>
            <a href="./ticket-details.html?id=${encodeURIComponent(t.id)}" class="fw-bold" style="color:var(--primary);">
              ${escapeHTML(t.id)}
            </a>
            <div class="text-sm" style="max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${escapeHTML(t.subject)}
            </div>
          </td>
          <td>${getPriorityBadge(t.priority)}</td>
          <td>${getStatusBadge(t.status)}</td>
          <td>${assigned ? escapeHTML(assigned.name) : '<span class="badge badge-slate">Unassigned</span>'}</td>
          <td style="min-width:210px;">
            <select class="form-select assign-select" data-ticket-id="${escapeHTML(t.id)}">
              ${agentOpts}
            </select>
          </td>
          <td>
            <button class="btn btn-secondary btn-sm auto-assign-one-btn" data-ticket-id="${escapeHTML(t.id)}" title="Auto-assign to lowest workload available agent">
              <i class="fa-solid fa-wand-magic-sparkles"></i> Auto
            </button>
          </td>
        </tr>
      `;
      })
      .join('');

    tbody.querySelectorAll('.assign-select').forEach((sel) => {
      sel.addEventListener('change', () => {
        assignTicketToAgent(sel.dataset.ticketId, sel.value || null);
      });
    });

    tbody.querySelectorAll('.auto-assign-one-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bestAgent = autoAssignAgent();
        if (!bestAgent) {
          showToast('No Available Agents', 'No agents are currently available for routing.', 'warning');
          return;
        }
        assignTicketToAgent(btn.dataset.ticketId, bestAgent.id, true);
      });
    });
  }

  function assignTicketToAgent(ticketId, agentId, isAuto = false) {
    const tickets = getTickets();
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) return;

    tickets[idx].assignedAgentId = agentId;
    tickets[idx].updatedAt = new Date().toISOString();
    if (agentId && tickets[idx].status === 'New') {
      tickets[idx].status = 'In Progress';
    }
    saveTickets(tickets);

    const ag = getAgentById(agentId);
    const label = ag ? ag.name : 'Unassigned';
    pushActivity(
      `${isAuto ? 'Auto-assigned' : 'Assigned'} ${ticketId} to ${label} by ${currentUser.name}`,
      'fa-user-check'
    );
    if (ag) {
      pushNotification({
        title: `Ticket Assigned: ${ticketId}`,
        message: `${ticketId} routed to ${ag.name}.`,
        link: `ticket-details.html?id=${encodeURIComponent(ticketId)}`,
        icon: 'fa-user-check',
      });
    }
    showToast(
      isAuto ? 'Auto-Assigned' : 'Assignment Updated',
      `${ticketId} is now assigned to ${label}.`,
      'success'
    );

    renderWorkloadCards();
    renderAssignmentTable();
  }

  document.getElementById('autoAssignAllBtn')?.addEventListener('click', () => {
    const tickets = getTickets();
    let count = 0;

    tickets.forEach((t) => {
      if (!t.assignedAgentId && t.status !== 'Resolved' && t.status !== 'Closed') {
        const best = autoAssignAgent();
        if (best) {
          t.assignedAgentId = best.id;
          t.updatedAt = new Date().toISOString();
          if (t.status === 'New') t.status = 'In Progress';
          saveTickets(tickets); // persist incrementally so next workload check is accurate
          count++;
        }
      }
    });

    if (count === 0) {
      showToast('Queue Balanced', 'There are no unassigned open tickets.', 'info');
    } else {
      pushActivity(`Auto-assigned ${count} unassigned ticket(s) via lowest-workload routing`, 'fa-wand-magic-sparkles');
      showToast('Auto-Assignment Complete', `${count} ticket(s) routed to available agents.`, 'success');
      renderWorkloadCards();
      renderAssignmentTable();
    }
  });

  [searchEl, agentFilterEl, statusFilterEl].forEach((el) => {
    el?.addEventListener('input', renderAssignmentTable);
    el?.addEventListener('change', renderAssignmentTable);
  });

  renderWorkloadCards();
  renderAssignmentTable();
}
