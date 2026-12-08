/* =========================================================
   HelpDesk Pro - Ticket Details, Conversation & CSAT
   Data Alcott Systems | WD-CRM-004
   ========================================================= */
import {
  SLA_HOURS,
  initAppShell,
  getTickets,
  saveTickets,
  getAgents,
  getAgentById,
  getPriorityBadge,
  getStatusBadge,
  getSLAInfo,
  formatDateTime,
  escapeHTML,
  showToast,
  pushActivity,
  pushNotification,
  simulateEmailNotification,
} from './app.js';

const user = initAppShell({
  activePage: 'tickets',
  pageTitle: 'Ticket Details',
  breadcrumb: 'Tickets / Conversation & Resolution',
});

if (user) {
  initTicketDetails(user);
}

function initTicketDetails(currentUser) {
  const params = new URLSearchParams(window.location.search);
  let ticketId = params.get('id');
  const tickets = getTickets();

  if (!ticketId && tickets.length) {
    ticketId = tickets[0].id;
  }

  let ticket = tickets.find((t) => t.id === ticketId);
  if (!ticket) {
    document.getElementById('ticketDetailContainer').innerHTML = `
      <div class="card" style="grid-column:1/-1;padding:36px;text-align:center;">
        <h3>Ticket Not Found</h3>
        <p class="text-muted mt-2 mb-4">The requested ticket ID could not be located.</p>
        <a href="./tickets.html" class="btn btn-primary">Return to All Tickets</a>
      </div>
    `;
    return;
  }

  const isCustomer = currentUser.role === 'Customer';

  // Hide internal note button & property editing for Customers
  if (isCustomer) {
    document.getElementById('modeNoteBtn').style.display = 'none';
    document.getElementById('actionStatus').disabled = true;
    document.getElementById('actionPriority').disabled = true;
    document.getElementById('actionAgent').disabled = true;
    document.getElementById('savePropertiesBtn').style.display = 'none';
    document.getElementById('quickResolveBtn').style.display = 'none';
    document.getElementById('quickCloseBtn').style.display = 'none';
  }

  // Populate agent dropdown
  const actionAgentEl = document.getElementById('actionAgent');
  const agents = getAgents();
  actionAgentEl.innerHTML = [
    '<option value="">Unassigned</option>',
    ...agents.map((a) => `<option value="${escapeHTML(a.id)}">${escapeHTML(a.name)} (${escapeHTML(a.department)})</option>`),
  ].join('');

  let replyMode = 'reply'; // 'reply' | 'note'
  const modeReplyBtn = document.getElementById('modeReplyBtn');
  const modeNoteBtn = document.getElementById('modeNoteBtn');
  const replyHint = document.getElementById('replyModeHint');
  const replyInput = document.getElementById('replyMessageInput');
  const submitReplyBtn = document.getElementById('submitReplyBtn');

  function setReplyMode(mode) {
    replyMode = mode;
    if (mode === 'note') {
      modeNoteBtn.className = 'btn btn-warning btn-sm';
      modeReplyBtn.className = 'btn btn-secondary btn-sm';
      replyHint.textContent = 'Internal Note — visible only to Administrators & Support Agents';
      replyInput.placeholder = 'Write a private internal note for your team...';
      submitReplyBtn.innerHTML = '<i class="fa-solid fa-lock"></i> Add Internal Note';
    } else {
      modeReplyBtn.className = 'btn btn-primary btn-sm';
      modeNoteBtn.className = 'btn btn-secondary btn-sm';
      replyHint.textContent = 'Visible to customer via portal & simulated email';
      replyInput.placeholder = 'Write your reply...';
      submitReplyBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Reply';
    }
  }

  modeReplyBtn?.addEventListener('click', () => setReplyMode('reply'));
  modeNoteBtn?.addEventListener('click', () => setReplyMode('note'));

  function saveTicketState(updatedTicket) {
    const all = getTickets();
    const idx = all.findIndex((t) => t.id === updatedTicket.id);
    if (idx !== -1) {
      all[idx] = updatedTicket;
      saveTickets(all);
    }
    ticket = updatedTicket;
    renderTicket();
  }

  function renderTicket() {
    const sla = getSLAInfo(ticket);
    document.getElementById('detailTicketIdBadge').textContent = ticket.id;
    document.getElementById('detailPriorityBadge').innerHTML = getPriorityBadge(ticket.priority);
    document.getElementById('detailStatusBadge').innerHTML = getStatusBadge(ticket.status);
    document.getElementById('detailSlaBadge').innerHTML = `<span class="badge ${sla.cssClass}">${escapeHTML(sla.label)}</span>`;
    document.getElementById('detailSubject').textContent = ticket.subject;
    document.getElementById('detailCustomerMeta').textContent = `Submitted by ${ticket.customerName} (${ticket.customerEmail})`;
    document.getElementById('detailDescription').textContent = ticket.description;

    // Attachments
    const attEl = document.getElementById('detailAttachments');
    if (ticket.attachments && ticket.attachments.length) {
      attEl.innerHTML = ticket.attachments
        .map(
          (name) => `
        <span class="attachment-chip">
          <i class="fa-solid fa-paperclip" style="color:var(--primary);"></i>
          <span>${escapeHTML(name)}</span>
        </span>
      `
        )
        .join('');
    } else {
      attEl.innerHTML = '';
    }

    // Sidebar info
    document.getElementById('infoCustomerName').textContent = ticket.customerName;
    document.getElementById('infoCustomerEmail').textContent = ticket.customerEmail;
    document.getElementById('infoCategory').textContent = ticket.category;
    document.getElementById('infoCreated').textContent = formatDateTime(ticket.createdAt);
    document.getElementById('infoUpdated').textContent = formatDateTime(ticket.updatedAt);
    document.getElementById('infoDueDate').textContent = formatDateTime(ticket.dueDate);

    // Controls
    document.getElementById('actionStatus').value = ticket.status;
    document.getElementById('actionPriority').value = ticket.priority;
    document.getElementById('actionAgent').value = ticket.assignedAgentId || '';

    // Conversation List
    const convs = (ticket.conversations || []).filter((m) => !(isCustomer && m.type === 'note'));
    document.getElementById('conversationCountBadge').textContent = `${convs.length} ${
      convs.length === 1 ? 'message' : 'messages'
    }`;

    const convEl = document.getElementById('conversationList');
    if (!convs.length) {
      convEl.innerHTML = `<div class="text-sm text-muted">No messages yet.</div>`;
    } else {
      convEl.innerHTML = convs
        .map((m) => {
          const bubbleClass =
            m.type === 'note' ? 'msg-note' : m.type === 'agent' ? 'msg-agent' : '';
          const roleBadge =
            m.type === 'note'
              ? '<span class="badge priority-high">Internal Note</span>'
              : `<span class="badge badge-slate">${escapeHTML(m.senderRole)}</span>`;

          return `
          <div class="msg-bubble ${bubbleClass}">
            <div class="msg-header">
              <div class="msg-author">
                <strong>${escapeHTML(m.senderName)}</strong>
                ${roleBadge}
              </div>
              <div class="msg-time">${formatDateTime(m.timestamp)}</div>
            </div>
            <div class="msg-body">${escapeHTML(m.message)}</div>
          </div>
        `;
        })
        .join('');
    }

    // CSAT Survey
    const csatCard = document.getElementById('csatCard');
    if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
      csatCard.style.display = 'block';
      const starBtns = document.querySelectorAll('#csatStars button');
      starBtns.forEach((btn) => {
        const val = Number(btn.dataset.star);
        btn.classList.toggle('active', ticket.csatRating && val <= ticket.csatRating);
      });
      document.getElementById('csatStatusText').textContent = ticket.csatRating
        ? `Customer rated this resolution ${ticket.csatRating} / 5 stars. Thank you!`
        : 'Click a star to submit your satisfaction score.';
    } else {
      csatCard.style.display = 'none';
    }
  }

  // CSAT Star Click
  document.querySelectorAll('#csatStars button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rating = Number(btn.dataset.star);
      const updated = {
        ...ticket,
        csatRating: rating,
        updatedAt: new Date().toISOString(),
      };
      saveTicketState(updated);
      pushActivity(`CSAT rating (${rating}/5) submitted for ${ticket.id}`, 'fa-star');
      showToast('CSAT Recorded', `Rated ${rating} out of 5 stars.`, 'success');
    });
  });

  // Reply / Note Submission
  document.getElementById('replyForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = replyInput.value.trim();
    if (!message) {
      showToast('Empty Message', 'Please enter a message before submitting.', 'warning');
      return;
    }

    const nowISO = new Date().toISOString();
    const msgType = isCustomer ? 'customer' : replyMode === 'note' ? 'note' : 'agent';
    const nextConversations = [
      ...(ticket.conversations || []),
      {
        id: `MSG-${Date.now()}`,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        type: msgType,
        message,
        timestamp: nowISO,
      },
    ];

    const updated = {
      ...ticket,
      conversations: nextConversations,
      updatedAt: nowISO,
      status: !isCustomer && msgType === 'agent' && ticket.status === 'New' ? 'In Progress' : ticket.status,
    };

    saveTicketState(updated);
    replyInput.value = '';

    if (msgType === 'note') {
      pushActivity(`Internal note added to ${ticket.id} by ${currentUser.name}`, 'fa-lock');
      showToast('Internal Note Saved', 'Private note added to ticket history.', 'info');
    } else if (msgType === 'agent') {
      pushActivity(`${currentUser.name} replied to ${ticket.id}`, 'fa-reply');
      simulateEmailNotification(
        ticket.customerEmail,
        `Re: [${ticket.id}] ${ticket.subject}`,
        `${currentUser.name} replied: "${message.slice(0, 80)}..."`
      );
      showToast('Reply Sent', 'Customer notified via simulated email.', 'success');
    } else {
      pushActivity(`${currentUser.name} added a comment to ${ticket.id}`, 'fa-comment');
      showToast('Comment Added', 'Your message has been posted.', 'success');
    }
  });

  // Update Properties
  document.getElementById('savePropertiesBtn')?.addEventListener('click', () => {
    const newStatus = document.getElementById('actionStatus').value;
    const newPriority = document.getElementById('actionPriority').value;
    const newAgentId = document.getElementById('actionAgent').value || null;

    const now = new Date();
    let dueDate = ticket.dueDate;
    if (newPriority !== ticket.priority) {
      const hrs = SLA_HOURS[newPriority] || 12;
      dueDate = new Date(new Date(ticket.createdAt).getTime() + hrs * 3600000).toISOString();
    }

    const updated = {
      ...ticket,
      status: newStatus,
      priority: newPriority,
      assignedAgentId: newAgentId,
      dueDate,
      updatedAt: now.toISOString(),
    };

    saveTicketState(updated);
    const ag = getAgentById(newAgentId);
    pushActivity(
      `Ticket ${ticket.id} updated: ${newStatus}, ${newPriority}${ag ? `, assigned to ${ag.name}` : ''}`,
      'fa-sliders'
    );
    showToast('Properties Updated', `${ticket.id} saved successfully.`, 'success');
  });

  // Quick Resolve & Close
  document.getElementById('quickResolveBtn')?.addEventListener('click', () => {
    const updated = {
      ...ticket,
      status: 'Resolved',
      updatedAt: new Date().toISOString(),
    };
    saveTicketState(updated);
    pushActivity(`Ticket ${ticket.id} marked Resolved by ${currentUser.name}`, 'fa-circle-check');
    pushNotification({
      title: `Ticket ${ticket.id} Resolved`,
      message: `${ticket.subject} has been resolved.`,
      link: `ticket-details.html?id=${encodeURIComponent(ticket.id)}`,
      icon: 'fa-circle-check',
    });
    simulateEmailNotification(
      ticket.customerEmail,
      `[${ticket.id}] Ticket Resolved: ${ticket.subject}`,
      'Your support request has been marked as Resolved. Please rate your experience in the portal.'
    );
    showToast('Ticket Resolved', `${ticket.id} is now Resolved.`, 'success');
  });

  document.getElementById('quickCloseBtn')?.addEventListener('click', () => {
    const updated = {
      ...ticket,
      status: 'Closed',
      updatedAt: new Date().toISOString(),
    };
    saveTicketState(updated);
    pushActivity(`Ticket ${ticket.id} closed by ${currentUser.name}`, 'fa-box-archive');
    showToast('Ticket Closed', `${ticket.id} has been closed.`, 'info');
  });

  renderTicket();
}
