/* =========================================================
   HelpDesk Pro - Reports, Analytics & Exports
   Data Alcott Systems | WD-CRM-004
   ========================================================= */
import Chart from 'chart.js/auto';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  initAppShell,
  getTickets,
  getAgents,
  getAgentById,
  getAvailabilityBadge,
  escapeHTML,
  showToast,
} from './app.js';

const user = initAppShell({
  activePage: 'reports',
  pageTitle: 'Reports & Analytics',
  breadcrumb: 'Analytics / Exportable Support Reports',
});

let statusChart = null;
let priorityChart = null;
let categoryChart = null;
let csatChart = null;
let currentFilteredTickets = [];

if (user) {
  initReportsPage();
}

function initReportsPage() {
  const periodEl = document.getElementById('reportPeriodSelect');
  const startEl = document.getElementById('reportStartDate');
  const endEl = document.getElementById('reportEndDate');

  function setPeriodDates(period) {
    const today = new Date();
    endEl.value = today.toISOString().slice(0, 10);
    if (period === 'daily') {
      startEl.value = today.toISOString().slice(0, 10);
    } else if (period === 'weekly') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      startEl.value = d.toISOString().slice(0, 10);
    } else if (period === 'monthly') {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      startEl.value = d.toISOString().slice(0, 10);
    } else {
      startEl.value = '';
      endEl.value = '';
    }
  }

  periodEl?.addEventListener('change', () => {
    setPeriodDates(periodEl.value);
    renderReports();
  });

  document.getElementById('applyDateRangeBtn')?.addEventListener('click', renderReports);

  document.getElementById('exportCsvBtn')?.addEventListener('click', () => {
    exportTicketsCSV(currentFilteredTickets);
  });

  document.getElementById('generatePdfBtn')?.addEventListener('click', () => {
    showToast('PDF Export', 'Opening print dialog — choose "Save as PDF".', 'info');
    setTimeout(() => window.print(), 250);
  });

  document.getElementById('printReportBtn')?.addEventListener('click', () => {
    window.print();
  });

  setPeriodDates(periodEl.value);
  renderReports();
}

function renderReports() {
  const startVal = document.getElementById('reportStartDate').value;
  const endVal = document.getElementById('reportEndDate').value;
  const periodText = document.getElementById('reportPeriodSelect').selectedOptions[0]?.textContent || 'All Time';

  const allTickets = getTickets();
  currentFilteredTickets = allTickets.filter((t) => {
    const d = t.createdAt.slice(0, 10);
    if (startVal && d < startVal) return false;
    if (endVal && d > endVal) return false;
    return true;
  });

  const tickets = currentFilteredTickets;
  const total = tickets.length;
  const resolved = tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed');
  const resRate = total ? Math.round((resolved.length / total) * 100) : 0;

  let avgHrs = 0;
  if (resolved.length) {
    const sumHrs = resolved.reduce(
      (sum, t) => sum + Math.max(0.5, (new Date(t.updatedAt) - new Date(t.createdAt)) / 3600000),
      0
    );
    avgHrs = (sumHrs / resolved.length).toFixed(1);
  }

  const rated = tickets.filter((t) => typeof t.csatRating === 'number' && t.csatRating > 0);
  const avgCsat = rated.length
    ? (rated.reduce((s, t) => s + t.csatRating, 0) / rated.length).toFixed(1)
    : '4.8';

  document.getElementById('repTotalTickets').textContent = total;
  document.getElementById('repPeriodLabel').textContent = periodText;
  document.getElementById('repResolutionRate').textContent = `${resRate}%`;
  document.getElementById('repResolvedCount').textContent = `${resolved.length} resolved/closed`;
  document.getElementById('repAvgResolution').textContent = `${avgHrs}h`;
  document.getElementById('repCsatAvg').textContent = `${avgCsat} / 5`;

  renderReportCharts(tickets);
  renderAgentReportTable(tickets);
}

function renderReportCharts(tickets) {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(26,26,46,0.06)';
  Chart.defaults.color = isDark ? '#B9B8D3' : '#52526B';
  Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";

  statusChart?.destroy();
  priorityChart?.destroy();
  categoryChart?.destroy();
  csatChart?.destroy();

  statusChart = new Chart(document.getElementById('repStatusChart'), {
    type: 'doughnut',
    data: {
      labels: TICKET_STATUSES,
      datasets: [
        {
          data: TICKET_STATUSES.map((s) => tickets.filter((t) => t.status === s).length),
          backgroundColor: ['#7C3AED', '#3B82F6', '#F97316', '#16A34A', '#64748B'],
          borderWidth: 0,
        },
      ],
    },
    options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom' } } },
  });

  priorityChart = new Chart(document.getElementById('repPriorityChart'), {
    type: 'bar',
    data: {
      labels: TICKET_PRIORITIES,
      datasets: [
        {
          label: 'Tickets',
          data: TICKET_PRIORITIES.map((p) => tickets.filter((t) => t.priority === p).length),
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
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: gridColor } }, x: { grid: { display: false } } },
    },
  });

  categoryChart = new Chart(document.getElementById('repCategoryChart'), {
    type: 'bar',
    data: {
      labels: TICKET_CATEGORIES,
      datasets: [
        {
          label: 'Tickets',
          data: TICKET_CATEGORIES.map((c) => tickets.filter((t) => t.category === c).length),
          backgroundColor: '#7C3AED',
          borderRadius: 6,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: gridColor } }, y: { grid: { display: false } } },
    },
  });

  const starCounts = [1, 2, 3, 4, 5].map((s) => tickets.filter((t) => t.csatRating === s).length);
  csatChart = new Chart(document.getElementById('repCsatChart'), {
    type: 'bar',
    data: {
      labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
      datasets: [
        {
          label: 'Ratings',
          data: starCounts,
          backgroundColor: ['#EF4444', '#F97316', '#CA8A04', '#3B82F6', '#16A34A'],
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: gridColor } }, x: { grid: { display: false } } },
    },
  });
}

function renderAgentReportTable(tickets) {
  const tbody = document.getElementById('repAgentTableBody');
  const agents = getAgents();

  tbody.innerHTML = agents
    .map((ag) => {
      const assigned = tickets.filter((t) => t.assignedAgentId === ag.id);
      const resolvedTotal =
        (ag.resolvedCount || 0) +
        assigned.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length;

      return `
      <tr>
        <td>
          <div class="fw-bold">${escapeHTML(ag.name)}</div>
          <div class="text-sm text-muted">${escapeHTML(ag.id)}</div>
        </td>
        <td>${escapeHTML(ag.department)}</td>
        <td>${getAvailabilityBadge(ag.availability)}</td>
        <td><strong>${assigned.length}</strong></td>
        <td><strong>${resolvedTotal}</strong></td>
        <td>${ag.avgResolutionHours || 3.5}h</td>
        <td><span class="star-rating"><i class="fa-solid fa-star"></i> ${ag.rating || 4.8}</span></td>
      </tr>
    `;
    })
    .join('');
}

function exportTicketsCSV(tickets) {
  const headers = [
    'Ticket ID',
    'Subject',
    'Customer Name',
    'Customer Email',
    'Category',
    'Priority',
    'Status',
    'Assigned Agent',
    'Created Date',
    'Updated Date',
    'Due Date',
    'CSAT Rating',
  ];

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = tickets.map((t) => {
    const ag = getAgentById(t.assignedAgentId);
    return [
      t.id,
      t.subject,
      t.customerName,
      t.customerEmail,
      t.category,
      t.priority,
      t.status,
      ag ? ag.name : 'Unassigned',
      t.createdAt,
      t.updatedAt,
      t.dueDate,
      t.csatRating ?? '',
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `HelpDeskPro_Report_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showToast('CSV Exported', `Exported ${tickets.length} ticket records.`, 'success');
}
