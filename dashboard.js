/* =========================================================
   HelpDesk Pro - Main Dashboard Analytics & Activity
   Data Alcott Systems | WD-CRM-004
   ========================================================= */
import Chart from 'chart.js/auto';
import {
  initAppShell,
  getTickets,
  getAgents,
  getActivity,
  getPriorityBadge,
  getStatusBadge,
  getSLAInfo,
  timeAgo,
  escapeHTML,
} from './app.js';

const user = initAppShell({
  activePage: 'dashboard',
  pageTitle: 'Dashboard',
  breadcrumb: 'Home / Support Operations Overview',
});

if (user) {
  renderDashboard(user);
}

function renderDashboard(currentUser) {
  const welcomeEl = document.getElementById('dashWelcomeTitle');
  if (welcomeEl) {
    welcomeEl.textContent = `Welcome back, ${currentUser.name.split(' ')[0]}`;
  }

  const allTickets = getTickets();
  const tickets =
    currentUser.role === 'Customer'
      ? allTickets.filter((t) => t.customerEmail.toLowerCase() === currentUser.email.toLowerCase())
      : allTickets;

  const agents = getAgents();

  // Compute statistics
  const total = tickets.length;
  const newCount = tickets.filter((t) => t.status === 'New').length;
  const inProgressCount = tickets.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;
  const closedCount = tickets.filter((t) => t.status === 'Closed').length;
  const criticalCount = tickets.filter(
    (t) => t.priority === 'Critical' && t.status !== 'Resolved' && t.status !== 'Closed'
  ).length;

  document.getElementById('statTotalTickets').textContent = total;
  document.getElementById('statNewTickets').textContent = newCount;
  document.getElementById('statInProgressTickets').textContent = inProgressCount;
  document.getElementById('statResolvedTickets').textContent = resolvedCount;
  document.getElementById('statClosedTickets').textContent = closedCount;
  document.getElementById('statCriticalTickets').textContent = criticalCount;

  // Avg Resolution Time
  const resolvedOrClosed = tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed');
  let avgHours = 0;
  if (resolvedOrClosed.length > 0) {
    const totalHrs = resolvedOrClosed.reduce((sum, t) => {
      const diff = Math.max(0.5, (new Date(t.updatedAt) - new Date(t.createdAt)) / 3600000);
      return sum + diff;
    }, 0);
    avgHours = (totalHrs / resolvedOrClosed.length).toFixed(1);
  }
  document.getElementById('statAvgResolution').textContent = `${avgHours}h`;

  // CSAT Score
  const rated = tickets.filter((t) => typeof t.csatRating === 'number' && t.csatRating > 0);
  const avgCsat = rated.length
    ? (rated.reduce((sum, t) => sum + t.csatRating, 0) / rated.length).toFixed(1)
    : '4.8';
  document.getElementById('statCsatScore').textContent = `${avgCsat} / 5`;
  document.getElementById('statCsatCount').textContent = `Based on ${rated.length} customer ${
    rated.length === 1 ? 'rating' : 'ratings'
  }`;

  // SLA Compliance
  const activeTickets = tickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed');
  const overdueCount = activeTickets.filter((t) => getSLAInfo(t).state === 'overdue').length;
  const complianceRate = total ? Math.round(((total - overdueCount) / total) * 100) : 100;
  document.getElementById('statSlaRate').textContent = `${complianceRate}%`;
  document.getElementById('statOverdueCount').textContent = `${overdueCount} overdue ${
    overdueCount === 1 ? 'ticket' : 'tickets'
  }`;

  // Active Agents
  const availAgents = agents.filter((a) => a.availability === 'Available').length;
  document.getElementById('statActiveAgents').textContent = `${availAgents} / ${agents.length}`;

  // Render Charts
  renderCharts(tickets, agents);

  // Recent Tickets Table
  const recentTbody = document.getElementById('recentTicketsBody');
  const recentTickets = [...tickets]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  if (!recentTickets.length) {
    recentTbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted" style="padding:24px;">No tickets available.</td></tr>`;
  } else {
    recentTbody.innerHTML = recentTickets
      .map((t) => {
        const sla = getSLAInfo(t);
        return `
        <tr>
          <td>
            <a href="./ticket-details.html?id=${encodeURIComponent(t.id)}" class="fw-bold" style="color:var(--primary);">
              ${escapeHTML(t.id)}
            </a>
            <div class="text-sm" style="max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${escapeHTML(t.subject)}
            </div>
          </td>
          <td>
            <div class="fw-bold" style="font-size:0.84rem;">${escapeHTML(t.customerName)}</div>
            <div class="text-sm text-muted">${escapeHTML(t.category)}</div>
          </td>
          <td>${getPriorityBadge(t.priority)}</td>
          <td>${getStatusBadge(t.status)}</td>
          <td><span class="badge ${sla.cssClass}">${escapeHTML(sla.label)}</span></td>
        </tr>
      `;
      })
      .join('');
  }

  // Activity Timeline
  const timelineEl = document.getElementById('activityTimeline');
  const activities = getActivity().slice(0, 7);
  if (!activities.length) {
    timelineEl.innerHTML = `<div class="text-sm text-muted">No recent activity logged yet.</div>`;
  } else {
    timelineEl.innerHTML = activities
      .map(
        (act) => `
      <div class="timeline-item">
        <div class="timeline-dot"><i class="fa-solid ${escapeHTML(act.icon || 'fa-bolt')}"></i></div>
        <div class="timeline-content">
          <div class="timeline-title">${escapeHTML(act.text)}</div>
          <div class="timeline-time">${timeAgo(act.timestamp)}</div>
        </div>
      </div>
    `
      )
      .join('');
  }
}

function renderCharts(tickets, agents) {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(26,26,46,0.06)';
  const textColor = isDark ? '#B9B8D3' : '#52526B';

  Chart.defaults.color = textColor;
  Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";

  // 1. Ticket Volume (Last 7 Days)
  const dayLabels = [];
  const createdSeries = [];
  const resolvedSeries = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayLabels.push(d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));

    createdSeries.push(tickets.filter((t) => t.createdAt.slice(0, 10) === key).length);
    resolvedSeries.push(
      tickets.filter(
        (t) =>
          (t.status === 'Resolved' || t.status === 'Closed') &&
          t.updatedAt.slice(0, 10) === key
      ).length
    );
  }

  new Chart(document.getElementById('ticketVolumeChart'), {
    type: 'line',
    data: {
      labels: dayLabels,
      datasets: [
        {
          label: 'Created Tickets',
          data: createdSeries,
          borderColor: '#7C3AED',
          backgroundColor: 'rgba(124, 58, 237, 0.14)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
          pointRadius: 4,
        },
        {
          label: 'Resolved / Closed',
          data: resolvedSeries,
          borderColor: '#16A34A',
          backgroundColor: 'rgba(22, 163, 74, 0.1)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
          pointRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: gridColor } },
        x: { grid: { display: false } },
      },
    },
  });

  // 2. Status Distribution Doughnut
  const statuses = ['New', 'In Progress', 'On Hold', 'Resolved', 'Closed'];
  const statusCounts = statuses.map((s) => tickets.filter((t) => t.status === s).length);

  new Chart(document.getElementById('statusDistributionChart'), {
    type: 'doughnut',
    data: {
      labels: statuses,
      datasets: [
        {
          data: statusCounts,
          backgroundColor: ['#7C3AED', '#3B82F6', '#F97316', '#16A34A', '#64748B'],
          borderWidth: 0,
          hoverOffset: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      plugins: { legend: { position: 'bottom' } },
    },
  });

  // 3. Priority Distribution Bar
  const priorities = ['Critical', 'High', 'Medium', 'Low'];
  const priorityCounts = priorities.map((p) => tickets.filter((t) => t.priority === p).length);

  new Chart(document.getElementById('priorityDistributionChart'), {
    type: 'bar',
    data: {
      labels: priorities,
      datasets: [
        {
          label: 'Tickets',
          data: priorityCounts,
          backgroundColor: ['#EF4444', '#F97316', '#CA8A04', '#3B82F6'],
          borderRadius: 8,
          maxBarThickness: 44,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: gridColor } },
        x: { grid: { display: false } },
      },
    },
  });

  // 4. Agent Performance Bar
  const topAgents = agents.slice(0, 6);
  const agentLabels = topAgents.map((a) => a.name.split(' ')[0]);
  const agentResolved = topAgents.map(
    (a) =>
      a.resolvedCount +
      tickets.filter((t) => t.assignedAgentId === a.id && (t.status === 'Resolved' || t.status === 'Closed')).length
  );
  const agentActive = topAgents.map(
    (a) =>
      tickets.filter((t) => t.assignedAgentId === a.id && t.status !== 'Resolved' && t.status !== 'Closed').length
  );

  new Chart(document.getElementById('agentPerformanceChart'), {
    type: 'bar',
    data: {
      labels: agentLabels,
      datasets: [
        {
          label: 'Resolved',
          data: agentResolved,
          backgroundColor: '#7C3AED',
          borderRadius: 6,
        },
        {
          label: 'Active Workload',
          data: agentActive,
          backgroundColor: '#F97316',
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { beginAtZero: true, grid: { color: gridColor } },
        x: { grid: { display: false } },
      },
    },
  });
}
