/* =========================================================
   HelpDesk Pro - Agent Management & Performance
   Data Alcott Systems | WD-CRM-004
   ========================================================= */
import {
  initAppShell,
  getAgents,
  saveAgents,
  getTickets,
  getAgentWorkload,
  generateAgentId,
  getAvailabilityBadge,
  getInitials,
  escapeHTML,
  showToast,
  pushActivity,
} from './app.js';

const user = initAppShell({
  activePage: 'agents',
  pageTitle: 'Agent Management',
  breadcrumb: 'Operations / Support Specialists',
});

if (user) {
  initAgentsPage(user);
}

function initAgentsPage(currentUser) {
  const isAdmin = currentUser.role === 'Administrator';
  const addBtn = document.getElementById('addAgentBtn');
  if (!isAdmin && addBtn) addBtn.style.display = 'none';

  const searchEl = document.getElementById('agentSearchInput');
  const availEl = document.getElementById('agentAvailFilter');
  const grid = document.getElementById('agentsGrid');

  const agentModal = document.getElementById('agentModalBackdrop');
  const agentForm = document.getElementById('agentModalForm');
  const perfModal = document.getElementById('agentPerfModal');

  const params = new URLSearchParams(window.location.search);
  const preselectAgent = params.get('agent');

  function openAgentModal(agentId = null) {
    if (agentId) {
      const ag = getAgents().find((a) => a.id === agentId);
      if (!ag) return;
      document.getElementById('agentModalTitle').textContent = `Edit Agent (${ag.id})`;
      document.getElementById('agentEditId').value = ag.id;
      document.getElementById('agentNameInput').value = ag.name;
      document.getElementById('agentEmailInput').value = ag.email;
      document.getElementById('agentDeptInput').value = ag.department;
      document.getElementById('agentAvailInput').value = ag.availability;
      document.getElementById('agentAvgResInput').value = ag.avgResolutionHours || 3.5;
      document.getElementById('agentRatingInput').value = ag.rating || 4.8;
    } else {
      document.getElementById('agentModalTitle').textContent = 'Add Support Agent';
      document.getElementById('agentEditId').value = '';
      agentForm.reset();
      document.getElementById('agentAvgResInput').value = 3.5;
      document.getElementById('agentRatingInput').value = 4.8;
    }
    agentModal.classList.add('open');
  }

  function openPerformanceModal(agentId) {
    const ag = getAgents().find((a) => a.id === agentId);
    if (!ag) return;
    const tickets = getTickets();
    const assignedTickets = tickets.filter((t) => t.assignedAgentId === ag.id);
    const activeCount = assignedTickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed').length;
    const resolvedTotal =
      (ag.resolvedCount || 0) +
      assignedTickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length;

    document.getElementById('perfModalTitle').textContent = `${ag.name} — Performance Snapshot`;
    document.getElementById('perfViewTicketsLink').href = `./tickets.html?agent=${encodeURIComponent(ag.id)}`;
    document.getElementById('perfModalBody').innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid var(--border-color);">
        <div class="avatar avatar-lg">${getInitials(ag.name)}</div>
        <div>
          <h3 style="font-size:1.1rem;font-weight:800;">${escapeHTML(ag.name)}</h3>
          <div class="text-sm text-muted">${escapeHTML(ag.id)} • ${escapeHTML(ag.department)}</div>
          <div class="text-sm text-muted">${escapeHTML(ag.email)}</div>
        </div>
        <div style="margin-left:auto;">${getAvailabilityBadge(ag.availability)}</div>
      </div>

      <div class="agent-metrics-row" style="margin-bottom:16px;">
        <div>
          <div class="agent-metric-val">${activeCount}</div>
          <div class="agent-metric-lbl">Active Queue</div>
        </div>
        <div>
          <div class="agent-metric-val">${resolvedTotal}</div>
          <div class="agent-metric-lbl">Total Resolved</div>
        </div>
        <div>
          <div class="agent-metric-val">${ag.avgResolutionHours || 3.5}h</div>
          <div class="agent-metric-lbl">Avg Resolution</div>
        </div>
      </div>

      <div class="flex-between" style="padding:12px 14px;background:var(--bg-muted);border-radius:var(--radius-md);">
        <span class="fw-bold text-sm">Customer Satisfaction Rating</span>
        <span class="star-rating"><i class="fa-solid fa-star"></i> ${ag.rating || 4.8} / 5.0</span>
      </div>
    `;
    perfModal.classList.add('open');
  }

  addBtn?.addEventListener('click', () => openAgentModal(null));
  document.getElementById('closeAgentModal')?.addEventListener('click', () => agentModal.classList.remove('open'));
  document.getElementById('cancelAgentModal')?.addEventListener('click', () => agentModal.classList.remove('open'));
  document.getElementById('closePerfModal')?.addEventListener('click', () => perfModal.classList.remove('open'));
  document.getElementById('closePerfFooterBtn')?.addEventListener('click', () => perfModal.classList.remove('open'));

  agentForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('agentEditId').value;
    const name = document.getElementById('agentNameInput').value.trim();
    const email = document.getElementById('agentEmailInput').value.trim();
    const department = document.getElementById('agentDeptInput').value;
    const availability = document.getElementById('agentAvailInput').value;
    const avgResolutionHours = Number(document.getElementById('agentAvgResInput').value) || 3.5;
    const rating = Number(document.getElementById('agentRatingInput').value) || 4.8;

    if (name.length < 2 || !email.includes('@')) {
      showToast('Validation Error', 'Please provide a valid agent name and email.', 'warning');
      return;
    }

    const agents = getAgents();
    if (id) {
      const idx = agents.findIndex((a) => a.id === id);
      if (idx !== -1) {
        agents[idx] = { ...agents[idx], name, email, department, availability, avgResolutionHours, rating };
      }
      pushActivity(`Updated agent profile: ${name}`, 'fa-user-pen');
      showToast('Agent Updated', `${name} saved.`, 'success');
    } else {
      const newId = generateAgentId();
      agents.push({
        id: newId,
        name,
        email,
        department,
        availability,
        avgResolutionHours,
        rating,
        resolvedCount: 0,
      });
      pushActivity(`Added new support agent: ${name} (${newId})`, 'fa-user-plus');
      showToast('Agent Added', `${name} added to team.`, 'success');
    }

    saveAgents(agents);
    agentModal.classList.remove('open');
    renderAgents();
  });

  function renderAgents() {
    const q = (searchEl.value || '').trim().toLowerCase();
    const avFilter = availEl.value;
    const tickets = getTickets();

    const agents = getAgents().filter((a) => {
      const matchQ =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.department.toLowerCase().includes(q);
      const matchAv = avFilter === 'All' || a.availability === avFilter;
      return matchQ && matchAv;
    });

    if (!agents.length) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;padding:32px;text-align:center;">No agents match your search.</div>`;
      return;
    }

    grid.innerHTML = agents
      .map((ag) => {
        const activeLoad = getAgentWorkload(ag.id);
        const resolvedInStore = tickets.filter(
          (t) => t.assignedAgentId === ag.id && (t.status === 'Resolved' || t.status === 'Closed')
        ).length;
        const totalResolved = (ag.resolvedCount || 0) + resolvedInStore;

        return `
        <div class="agent-card">
          <div class="agent-card-top">
            <div style="display:flex;align-items:center;gap:12px;">
              <div class="avatar avatar-lg">${getInitials(ag.name)}</div>
              <div>
                <div class="fw-bold" style="font-size:1rem;">${escapeHTML(ag.name)}</div>
                <div class="text-sm text-muted">${escapeHTML(ag.id)} • ${escapeHTML(ag.department)}</div>
                <div class="text-sm text-muted">${escapeHTML(ag.email)}</div>
              </div>
            </div>
          </div>

          <div class="flex-between">
            <span class="star-rating"><i class="fa-solid fa-star"></i> ${ag.rating || 4.8}</span>
            <select class="form-select avail-quick-select" data-id="${escapeHTML(ag.id)}" style="width:auto;padding:5px 10px;font-size:0.8rem;">
              <option value="Available" ${ag.availability === 'Available' ? 'selected' : ''}>Available</option>
              <option value="Busy" ${ag.availability === 'Busy' ? 'selected' : ''}>Busy</option>
              <option value="Offline" ${ag.availability === 'Offline' ? 'selected' : ''}>Offline</option>
            </select>
          </div>

          <div class="agent-metrics-row">
            <div>
              <div class="agent-metric-val">${activeLoad}</div>
              <div class="agent-metric-lbl">Assigned</div>
            </div>
            <div>
              <div class="agent-metric-val">${totalResolved}</div>
              <div class="agent-metric-lbl">Resolved</div>
            </div>
            <div>
              <div class="agent-metric-val">${ag.avgResolutionHours || 3.5}h</div>
              <div class="agent-metric-lbl">Avg Time</div>
            </div>
          </div>

          <div class="flex-between" style="gap:8px;padding-top:10px;border-top:1px solid var(--border-color);">
            <button class="btn btn-secondary btn-sm view-perf-btn" data-id="${escapeHTML(ag.id)}" style="flex:1;">
              <i class="fa-solid fa-chart-simple"></i> Performance
            </button>
            ${
              isAdmin
                ? `<button class="btn btn-secondary btn-sm edit-agent-btn" data-id="${escapeHTML(ag.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                   <button class="btn btn-danger btn-sm delete-agent-btn" data-id="${escapeHTML(ag.id)}" title="Delete"><i class="fa-solid fa-trash"></i></button>`
                : ''
            }
          </div>
        </div>
      `;
      })
      .join('');

    grid.querySelectorAll('.avail-quick-select').forEach((sel) => {
      sel.addEventListener('change', () => {
        const list = getAgents();
        const idx = list.findIndex((a) => a.id === sel.dataset.id);
        if (idx !== -1) {
          list[idx].availability = sel.value;
          saveAgents(list);
          showToast('Availability Updated', `${list[idx].name} is now ${sel.value}.`, 'info');
        }
      });
    });

    grid.querySelectorAll('.view-perf-btn').forEach((btn) => {
      btn.addEventListener('click', () => openPerformanceModal(btn.dataset.id));
    });

    grid.querySelectorAll('.edit-agent-btn').forEach((btn) => {
      btn.addEventListener('click', () => openAgentModal(btn.dataset.id));
    });

    grid.querySelectorAll('.delete-agent-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (!confirm('Remove this support agent?')) return;
        saveAgents(getAgents().filter((a) => a.id !== id));
        showToast('Agent Removed', 'Agent deleted from roster.', 'success');
        renderAgents();
      });
    });
  }

  searchEl?.addEventListener('input', renderAgents);
  availEl?.addEventListener('change', renderAgents);
  renderAgents();

  if (preselectAgent) {
    openPerformanceModal(preselectAgent);
  }
}
