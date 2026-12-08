/* =========================================================
   HelpDesk Pro - Ticket Management & Ticket Creation
   Data Alcott Systems | WD-CRM-004
   ========================================================= */
import {
  SLA_HOURS,
  TICKET_CATEGORIES,
  TICKET_TEMPLATES,
  initAppShell,
  getTickets,
  saveTickets,
  getAgents,
  getAgentById,
  getAgentWorkload,
  autoAssignAgent,
  generateTicketId,
  getPriorityBadge,
  getStatusBadge,
  getSLAInfo,
  formatDate,
  escapeHTML,
  showToast,
  pushActivity,
  pushNotification,
  simulateEmailNotification,
  hoursFromNowISO,
} from './app.js';

function populateCategoryOptions(selectEl, includeAll = false) {
  if (!selectEl) return;
  const opts = includeAll ? ['<option value="All">All Categories</option>'] : [];
  TICKET_CATEGORIES.forEach((cat) => {
    opts.push(`<option value="${escapeHTML(cat)}">${escapeHTML(cat)}</option>`);
  });
  selectEl.innerHTML = opts.join('');
}

function populateAgentOptions(selectEl, mode = 'filter') {
  if (!selectEl) return;
  const agents = getAgents();
  const opts = [];
  if (mode === 'filter') opts.push('<option value="All">All Agents</option>');
  if (mode === 'create') opts.push('<option value="AUTO">Auto-Assign (Lowest Workload Agent)</option>');
  if (mode === 'edit') opts.push('<option value="">Unassigned</option>');

  agents.forEach((ag) => {
    const load = getAgentWorkload(ag.id);
    opts.push(
      `<option value="${escapeHTML(ag.id)}">${escapeHTML(ag.name)} (${escapeHTML(ag.availability)} • ${load} active)</option>`
    );
  });
  selectEl.innerHTML = opts.join('');
}

// =========================================================
// Ticket List Page
// =========================================================
function initTicketListPage() {
  const user = initAppShell({
    activePage: 'tickets',
    pageTitle: 'Tickets',
    breadcrumb: 'Workspace / Ticket Management',
  });
  if (!user) return;

  const searchEl = document.getElementById('ticketSearchInput');
  const statusEl = document.getElementById('filterStatus');
  const priorityEl = document.getElementById('filterPriority');
  const categoryEl = document.getElementById('filterCategory');
  const agentEl = document.getElementById('filterAgent');
  const sortEl = document.getElementById('sortTickets');
  const tbody = document.getElementById('ticketsTableBody');
  const countEl = document.getElementById('ticketResultCount');

  populateCategoryOptions(categoryEl, true);
  populateAgentOptions(agentEl, 'filter');

  // Check URL query params for pre-filtering (e.g. ?agent=AGT-101)
  const params = new URLSearchParams(window.location.search);
  if (params.get('agent') && agentEl) {
    agentEl.value = params.get('agent');
  }
  if (params.get('status') && statusEl) {
    statusEl.value = params.get('status');
  }

  // Edit Modal elements
  const editModal = document.getElementById('editTicketModal');
  const editForm = document.getElementById('editTicketForm');
  populateCategoryOptions(document.getElementById('editTicketCategory'), false);
  populateAgentOptions(document.getElementById('editTicketAgent'), 'edit');

  function openEditModal(ticketId) {
    const t = getTickets().find((x) => x.id === ticketId);
    if (!t) return;
    document.getElementById('editModalTitle').textContent = `Edit Ticket ${t.id}`;
    document.getElementById('editTicketId').value = t.id;
    document.getElementById('editTicketSubject').value = t.subject;
    document.getElementById('editTicketCategory').value = t.category;
    document.getElementById('editTicketPriority').value = t.priority;
    document.getElementById('editTicketStatus').value = t.status;
    document.getElementById('editTicketAgent').value = t.assignedAgentId || '';
    document.getElementById('editTicketDescription').value = t.description;
    editModal.classList.add('open');
  }

  document.getElementById('closeEditTicketModal')?.addEventListener('click', () => editModal.classList.remove('open'));
  document.getElementById('cancelEditTicketModal')?.addEventListener('click', () => editModal.classList.remove('open'));

  editForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('editTicketId').value;
    const tickets = getTickets();
    const idx = tickets.findIndex((t) => t.id === id);
    if (idx === -1) return;

    const newSubject = document.getElementById('editTicketSubject').value.trim();
    const newCategory = document.getElementById('editTicketCategory').value;
    const newPriority = document.getElementById('editTicketPriority').value;
    const newStatus = document.getElementById('editTicketStatus').value;
    const newAgentId = document.getElementById('editTicketAgent').value || null;
    const newDesc = document.getElementById('editTicketDescription').value.trim();

    if (newSubject.length < 5 || newDesc.length < 10) {
      showToast('Validation Error', 'Subject and description are required.', 'warning');
      return;
    }

    tickets[idx] = {
      ...tickets[idx],
      subject: newSubject,
      category: newCategory,
      priority: newPriority,
      status: newStatus,
      assignedAgentId: newAgentId,
      description: newDesc,
      updatedAt: new Date().toISOString(),
    };

    saveTickets(tickets);
    editModal.classList.remove('open');
    pushActivity(`Ticket ${id} updated (${newStatus} • ${newPriority})`, 'fa-pen-to-square');
    showToast('Ticket Updated', `${id} changes saved.`, 'success');
    renderTable();
  });

  function renderTable() {
    const q = (searchEl.value || '').trim().toLowerCase();
    const st = statusEl.value;
    const pr = priorityEl.value;
    const cat = categoryEl.value;
    const ag = agentEl.value;
    const sortBy = sortEl.value;

    let tickets = getTickets();
    if (user.role === 'Customer') {
      tickets = tickets.filter((t) => t.customerEmail.toLowerCase() === user.email.toLowerCase());
    }

    let filtered = tickets.filter((t) => {
      const matchQ =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.customerEmail.toLowerCase().includes(q);
      const matchSt = st === 'All' || t.status === st;
      const matchPr = pr === 'All' || t.priority === pr;
      const matchCat = cat === 'All' || t.category === cat;
      const matchAg = ag === 'All' || t.assignedAgentId === ag;
      return matchQ && matchSt && matchPr && matchCat && matchAg;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'due') return new Date(a.dueDate) - new Date(b.dueDate);
      if (sortBy === 'updated') return new Date(b.updatedAt) - new Date(a.updatedAt);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    countEl.textContent = `Showing ${filtered.length} of ${tickets.length} tickets`;

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="text-center text-muted" style="padding:32px;">No tickets match your current filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((t) => {
        const assigned = getAgentById(t.assignedAgentId);
        const sla = getSLAInfo(t);
        const canEdit = user.role !== 'Customer';
        return `
        <tr>
          <td>
            <a href="./ticket-details.html?id=${encodeURIComponent(t.id)}" class="fw-bold" style="color:var(--primary);">
              ${escapeHTML(t.id)}
            </a>
          </td>
          <td>
            <a href="./ticket-details.html?id=${encodeURIComponent(t.id)}" class="fw-bold" style="color:var(--text-primary);display:block;max-width:250px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${escapeHTML(t.subject)}
            </a>
            <div class="text-sm text-muted">${escapeHTML(t.category)}</div>
          </td>
          <td>
            <div class="fw-bold" style="font-size:0.84rem;">${escapeHTML(t.customerName)}</div>
            <div class="text-sm text-muted">${escapeHTML(t.customerEmail)}</div>
          </td>
          <td>${getPriorityBadge(t.priority)}</td>
          <td>${getStatusBadge(t.status)}</td>
          <td>${assigned ? escapeHTML(assigned.name) : '<span class="text-muted">Unassigned</span>'}</td>
          <td><span class="badge ${sla.cssClass}">${escapeHTML(sla.label)}</span></td>
          <td class="text-sm">${formatDate(t.createdAt)}</td>
          <td>
            <div style="display:flex;gap:6px;">
              <a href="./ticket-details.html?id=${encodeURIComponent(t.id)}" class="btn btn-secondary btn-sm" title="View Details">
                <i class="fa-regular fa-eye"></i>
              </a>
              ${
                canEdit
                  ? `<button class="btn btn-secondary btn-sm edit-ticket-btn" data-id="${escapeHTML(t.id)}" title="Edit Ticket"><i class="fa-solid fa-pen"></i></button>
                     <button class="btn btn-danger btn-sm delete-ticket-btn" data-id="${escapeHTML(t.id)}" title="Delete Ticket"><i class="fa-solid fa-trash"></i></button>`
                  : ''
              }
            </div>
          </td>
        </tr>
      `;
      })
      .join('');

    tbody.querySelectorAll('.edit-ticket-btn').forEach((btn) => {
      btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });

    tbody.querySelectorAll('.delete-ticket-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.id;
        if (!confirm(`Delete ticket ${targetId}? This action cannot be undone.`)) return;
        const remaining = getTickets().filter((t) => t.id !== targetId);
        saveTickets(remaining);
        pushActivity(`Ticket ${targetId} deleted by ${user.name}`, 'fa-trash');
        showToast('Ticket Deleted', `${targetId} was removed.`, 'success');
        renderTable();
      });
    });
  }

  [searchEl, statusEl, priorityEl, categoryEl, agentEl, sortEl].forEach((el) => {
    el?.addEventListener('input', renderTable);
    el?.addEventListener('change', renderTable);
  });

  document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
    searchEl.value = '';
    statusEl.value = 'All';
    priorityEl.value = 'All';
    categoryEl.value = 'All';
    agentEl.value = 'All';
    sortEl.value = 'newest';
    renderTable();
  });

  renderTable();
}

// =========================================================
// Create Ticket Page
// =========================================================
function initCreateTicketPage() {
  const user = initAppShell({
    activePage: 'create-ticket',
    pageTitle: 'Create Ticket',
    breadcrumb: 'Tickets / Create New Support Ticket',
  });
  if (!user) return;

  const custNameEl = document.getElementById('custName');
  const custEmailEl = document.getElementById('custEmail');
  const subjectEl = document.getElementById('ticketSubject');
  const categoryEl = document.getElementById('ticketCategory');
  const priorityEl = document.getElementById('ticketPriority');
  const agentEl = document.getElementById('ticketAgent');
  const descEl = document.getElementById('ticketDescription');
  const templateEl = document.getElementById('ticketTemplateSelect');

  populateCategoryOptions(categoryEl, false);
  populateAgentOptions(agentEl, 'create');

  if (user.role === 'Customer') {
    custNameEl.value = user.name;
    custEmailEl.value = user.email;
  }

  // Populate Templates
  TICKET_TEMPLATES.forEach((tpl) => {
    const opt = document.createElement('option');
    opt.value = tpl.id;
    opt.textContent = tpl.name;
    templateEl.appendChild(opt);
  });

  templateEl?.addEventListener('change', () => {
    const tpl = TICKET_TEMPLATES.find((t) => t.id === templateEl.value);
    if (!tpl) return;
    categoryEl.value = tpl.category;
    priorityEl.value = tpl.priority;
    subjectEl.value = tpl.subject;
    descEl.value = tpl.description;
    showToast('Template Applied', `"${tpl.name}" loaded into form.`, 'info');
  });

  // Attachment UI
  let attachments = [];
  const dropzone = document.getElementById('attachmentDropzone');
  const fileInput = document.getElementById('attachmentInput');
  const chipsEl = document.getElementById('attachmentChips');

  function renderChips() {
    chipsEl.innerHTML = attachments
      .map(
        (file, idx) => `
      <span class="attachment-chip">
        <i class="fa-solid fa-paperclip" style="color:var(--primary);"></i>
        <span>${escapeHTML(file.name)} (${file.size})</span>
        <button type="button" data-idx="${idx}" style="border:none;background:none;cursor:pointer;color:var(--danger);">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </span>
    `
      )
      .join('');

    chipsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        attachments.splice(Number(btn.dataset.idx), 1);
        renderChips();
      });
    });
  }

  function handleFiles(fileList) {
    Array.from(fileList).forEach((f) => {
      const sizeKB = Math.max(1, Math.round(f.size / 1024));
      attachments.push({ name: f.name, size: `${sizeKB} KB` });
    });
    renderChips();
  }

  dropzone?.addEventListener('click', () => fileInput.click());
  fileInput?.addEventListener('change', (e) => handleFiles(e.target.files));
  dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer?.files?.length) handleFiles(e.dataTransfer.files);
  });

  // Form Submission
  document.getElementById('createTicketForm')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const custName = custNameEl.value.trim();
    const custEmail = custEmailEl.value.trim();
    const subject = subjectEl.value.trim();
    const description = descEl.value.trim();
    const category = categoryEl.value;
    const priority = priorityEl.value;
    const selectedAgent = agentEl.value;

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(custEmail);
    let valid = true;

    const toggleErr = (input, errId, show) => {
      input.classList.toggle('is-invalid', show);
      document.getElementById(errId)?.classList.toggle('visible', show);
      if (show) valid = false;
    };

    toggleErr(custNameEl, 'custNameError', custName.length < 2);
    toggleErr(custEmailEl, 'custEmailError', !emailValid);
    toggleErr(subjectEl, 'ticketSubjectError', subject.length < 5);
    toggleErr(descEl, 'ticketDescriptionError', description.length < 12);

    if (!valid) {
      showToast('Validation Error', 'Please fix the highlighted fields.', 'warning');
      return;
    }

    let assignedAgentObj = null;
    if (selectedAgent === 'AUTO') {
      assignedAgentObj = autoAssignAgent();
    } else if (selectedAgent) {
      assignedAgentObj = getAgentById(selectedAgent);
    }

    const nowISO = new Date().toISOString();
    const slaHrs = SLA_HOURS[priority] || 12;
    const newId = generateTicketId();

    const newTicket = {
      id: newId,
      customerName: custName,
      customerEmail: custEmail,
      subject,
      description,
      category,
      priority,
      status: 'New',
      assignedAgentId: assignedAgentObj ? assignedAgentObj.id : null,
      attachments: attachments.map((a) => a.name),
      createdAt: nowISO,
      updatedAt: nowISO,
      dueDate: hoursFromNowISO(slaHrs),
      csatRating: null,
      conversations: [
        {
          id: `MSG-${Date.now()}`,
          senderName: custName,
          senderRole: 'Customer',
          type: 'customer',
          message: description,
          timestamp: nowISO,
        },
      ],
    };

    const tickets = getTickets();
    tickets.unshift(newTicket);
    saveTickets(tickets);

    pushActivity(
      `Ticket ${newId} created (${priority}) • ${
        assignedAgentObj ? `Assigned to ${assignedAgentObj.name}` : 'Unassigned'
      }`,
      'fa-plus-circle'
    );

    pushNotification({
      title: `New Ticket ${newId}`,
      message: `${subject} (${priority})`,
      link: `ticket-details.html?id=${encodeURIComponent(newId)}`,
      icon: 'fa-ticket',
    });

    simulateEmailNotification(
      custEmail,
      `[${newId}] Support Request Received: ${subject}`,
      `Your ${priority} priority ticket has been logged with a ${slaHrs}-hour SLA target.`
    );

    showToast('Ticket Created!', `Ticket ${newId} has been created successfully.`, 'success');
    setTimeout(() => {
      window.location.href = `./ticket-details.html?id=${encodeURIComponent(newId)}`;
    }, 450);
  });
}

const ticketPage = document.body.dataset.ticketPage;
if (ticketPage === 'list') {
  initTicketListPage();
} else if (ticketPage === 'create') {
  initCreateTicketPage();
}
