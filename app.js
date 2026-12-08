/* =========================================================
   HelpDesk Pro - Core Application Engine, Store & Shell
   Data Alcott Systems | WD-CRM-004
   ========================================================= */
import '@fortawesome/fontawesome-free/css/all.min.css';

export const STORAGE_KEYS = {
  USERS: 'hdp_users_v1',
  SESSION: 'hdp_session_v1',
  TICKETS: 'hdp_tickets_v1',
  AGENTS: 'hdp_agents_v1',
  KB: 'hdp_kb_v1',
  NOTIFICATIONS: 'hdp_notifications_v1',
  EMAILS: 'hdp_emails_v1',
  ACTIVITY: 'hdp_activity_v1',
  THEME: 'hdp_theme_v1',
};

export const SLA_HOURS = {
  Critical: 1,
  High: 4,
  Medium: 12,
  Low: 24,
};

export const TICKET_CATEGORIES = [
  'Technical Support',
  'Billing & Payments',
  'Account Issues',
  'General Inquiry',
  'Product Issues',
  'Feature Request',
];

export const TICKET_PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
export const TICKET_STATUSES = ['New', 'In Progress', 'On Hold', 'Resolved', 'Closed'];

export const KB_CATEGORIES = [
  'Getting Started',
  'Account Management',
  'Payments',
  'Technical Support',
  'Troubleshooting',
  'General Questions',
];

export const TICKET_TEMPLATES = [
  {
    id: 'tpl-1',
    name: 'SSO / Login Access Issue',
    category: 'Account Issues',
    priority: 'High',
    subject: 'Unable to authenticate via corporate SSO portal',
    description:
      'User is experiencing an authentication loop when signing in through SAML SSO.\n\nSteps observed:\n1. Navigated to login portal\n2. Entered corporate credentials\n3. Redirected back with error code AUTH_401.',
  },
  {
    id: 'tpl-2',
    name: 'Production API Outage / Timeout',
    category: 'Technical Support',
    priority: 'Critical',
    subject: 'Critical: Production REST API returning 504 Gateway Timeout',
    description:
      'Production integration endpoints are timing out for multiple tenant requests.\n\nImpact: Customer checkout workflows are blocked.\nRegion: AP-South-1\nError rate: >35%',
  },
  {
    id: 'tpl-3',
    name: 'Duplicate Invoice Charge',
    category: 'Billing & Payments',
    priority: 'High',
    subject: 'Duplicate subscription charge on monthly invoice',
    description:
      'Customer reported being billed twice for the current billing cycle.\n\nInvoice reference: INV-2026-XXXX\nRequested action: Verify payment gateway logs and initiate refund.',
  },
  {
    id: 'tpl-4',
    name: 'Product UI Export Bug',
    category: 'Product Issues',
    priority: 'Medium',
    subject: 'CSV export truncating UTF-8 characters in Analytics module',
    description:
      'When exporting report tables with regional characters, the downloaded CSV renders malformed text in Excel.',
  },
  {
    id: 'tpl-5',
    name: 'Feature Request - Webhook Filters',
    category: 'Feature Request',
    priority: 'Low',
    subject: 'Feature Request: Custom event filtering for outbound webhooks',
    description:
      'Customer would like to filter webhook payloads by ticket priority and category before delivery to Slack/Teams.',
  },
  {
    id: 'tpl-6',
    name: 'General Onboarding Guidance',
    category: 'General Inquiry',
    priority: 'Low',
    subject: 'Requesting workspace onboarding checklist and team training links',
    description:
      'New enterprise team onboarding next week. Needs quick-start documentation and role permission overview.',
  },
];

// =========================================================
// Utility Functions
// =========================================================
export function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function hoursAgoISO(hours) {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

export function hoursFromNowISO(hours) {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function timeAgo(iso) {
  if (!iso) return '';
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  if (!parts[0]) return 'U';
  return ((parts[0][0] || '') + (parts[1]?.[0] || '')).toUpperCase();
}

export function getPriorityBadge(priority) {
  const map = {
    Critical: 'priority-critical',
    High: 'priority-high',
    Medium: 'priority-medium',
    Low: 'priority-low',
  };
  return `<span class="badge ${map[priority] || 'priority-low'}"><span class="badge-dot"></span>${escapeHTML(priority)}</span>`;
}

export function getStatusBadge(status) {
  const map = {
    New: 'status-new',
    'In Progress': 'status-in-progress',
    'On Hold': 'status-on-hold',
    Resolved: 'status-resolved',
    Closed: 'status-closed',
  };
  return `<span class="badge ${map[status] || 'status-new'}">${escapeHTML(status)}</span>`;
}

export function getAvailabilityBadge(avail) {
  const map = {
    Online: 'avail-online',
    Busy: 'avail-busy',
    Offline: 'avail-offline',
  };
  return `<span class="badge ${map[avail] || 'avail-offline'}"><span class="badge-dot"></span>${escapeHTML(avail)}</span>`;
}

export function getSLAInfo(ticket) {
  const targetHours = SLA_HOURS[ticket.priority] || 24;
  if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
    return {
      targetHours,
      status: 'ok',
      label: 'SLA Met',
      badge: `<span class="badge sla-ok"><i class="fa-solid fa-check"></i> SLA Met</span>`,
    };
  }
  const createdMs = new Date(ticket.createdAt).getTime();
  const dueMs = createdMs + targetHours * 3600 * 1000;
  const remainingMs = dueMs - Date.now();

  if (remainingMs <= 0) {
    const overdueMins = Math.abs(Math.floor(remainingMs / 60000));
    const h = Math.floor(overdueMins / 60);
    const m = overdueMins % 60;
    const text = h > 0 ? `Overdue ${h}h ${m}m` : `Overdue ${m}m`;
    return {
      targetHours,
      status: 'overdue',
      remainingMs,
      label: text,
      badge: `<span class="badge sla-overdue"><i class="fa-solid fa-triangle-exclamation"></i> ${text}</span>`,
    };
  }

  const remMins = Math.floor(remainingMs / 60000);
  const h = Math.floor(remMins / 60);
  const m = remMins % 60;
  const text = h > 0 ? `${h}h ${m}m left` : `${m}m left`;
  const warnThreshold = targetHours * 3600 * 1000 * 0.25;

  if (remainingMs <= warnThreshold) {
    return {
      targetHours,
      status: 'warning',
      remainingMs,
      label: text,
      badge: `<span class="badge sla-warning"><i class="fa-regular fa-clock"></i> ${text}</span>`,
    };
  }

  return {
    targetHours,
    status: 'ok',
    remainingMs,
    label: text,
    badge: `<span class="badge sla-ok"><i class="fa-regular fa-clock"></i> ${text}</span>`,
  };
}

// =========================================================
// Seed Data Initialization
// =========================================================
function buildSeedUsers() {
  return [
    {
      id: 'USR-001',
      name: 'Vikram Adithya',
      email: 'admin@dataalcott.com',
      password: btoa('Admin@123'),
      role: 'Administrator',
      department: 'Platform Operations',
      phone: '+91 98401 11223',
      status: 'Active',
      createdAt: hoursAgoISO(720),
    },
    {
      id: 'USR-002',
      name: 'Arjun Kumar',
      email: 'arjun@dataalcott.com',
      password: btoa('Agent@123'),
      role: 'Support Agent',
      agentId: 'AGT-101',
      department: 'Technical Support',
      phone: '+91 98402 22334',
      status: 'Active',
      createdAt: hoursAgoISO(650),
    },
    {
      id: 'USR-003',
      name: 'Kavya Menon',
      email: 'kavya@clientcorp.com',
      password: btoa('Customer@123'),
      role: 'Customer',
      department: 'ClientCorp Enterprise',
      phone: '+91 98403 33445',
      status: 'Active',
      createdAt: hoursAgoISO(480),
    },
    {
      id: 'USR-004',
      name: 'Priya Sharma',
      email: 'priya@dataalcott.com',
      password: btoa('Agent@123'),
      role: 'Support Agent',
      agentId: 'AGT-102',
      department: 'Billing & Payments',
      phone: '+91 98404 44556',
      status: 'Active',
      createdAt: hoursAgoISO(600),
    },
  ];
}

function buildSeedAgents() {
  return [
    {
      id: 'AGT-101',
      name: 'Arjun Kumar',
      email: 'arjun@dataalcott.com',
      department: 'Technical Support',
      availability: 'Online',
      resolvedBase: 42,
      avgResolutionHours: 2.1,
      rating: 4.9,
      color: '#7C3AED',
      phone: '+91 98402 22334',
    },
    {
      id: 'AGT-102',
      name: 'Priya Sharma',
      email: 'priya@dataalcott.com',
      department: 'Billing & Payments',
      availability: 'Online',
      resolvedBase: 38,
      avgResolutionHours: 1.8,
      rating: 4.8,
      color: '#EC4899',
      phone: '+91 98404 44556',
    },
    {
      id: 'AGT-103',
      name: 'Karthik Raj',
      email: 'karthik@dataalcott.com',
      department: 'Technical Support',
      availability: 'Online',
      resolvedBase: 35,
      avgResolutionHours: 2.4,
      rating: 4.7,
      color: '#2563EB',
      phone: '+91 98405 55667',
    },
    {
      id: 'AGT-104',
      name: 'Ananya Krishnan',
      email: 'ananya@dataalcott.com',
      department: 'Account Issues',
      availability: 'Busy',
      resolvedBase: 31,
      avgResolutionHours: 2.9,
      rating: 4.8,
      color: '#0D9488',
      phone: '+91 98406 66778',
    },
    {
      id: 'AGT-105',
      name: 'Rahul Varma',
      email: 'rahul@dataalcott.com',
      department: 'Product Issues',
      availability: 'Online',
      resolvedBase: 29,
      avgResolutionHours: 3.1,
      rating: 4.6,
      color: '#EA580C',
      phone: '+91 98407 77889',
    },
    {
      id: 'AGT-106',
      name: 'Divya Srinivasan',
      email: 'divya@dataalcott.com',
      department: 'Billing & Payments',
      availability: 'Online',
      resolvedBase: 34,
      avgResolutionHours: 1.9,
      rating: 4.9,
      color: '#9333EA',
      phone: '+91 98408 88990',
    },
    {
      id: 'AGT-107',
      name: 'Naveen Kumar',
      email: 'naveen@dataalcott.com',
      department: 'General Inquiry',
      availability: 'Offline',
      resolvedBase: 24,
      avgResolutionHours: 3.6,
      rating: 4.5,
      color: '#4F46E5',
      phone: '+91 98409 99001',
    },
    {
      id: 'AGT-108',
      name: 'Meera Lakshmi',
      email: 'meera@dataalcott.com',
      department: 'Feature Request',
      availability: 'Online',
      resolvedBase: 27,
      avgResolutionHours: 2.7,
      rating: 4.8,
      color: '#16A34A',
      phone: '+91 98410 10112',
    },
  ];
}

function buildSeedTickets() {
  return [
    {
      id: 'TKT-1001',
      customerName: 'Kavya Menon',
      customerEmail: 'kavya@clientcorp.com',
      subject: 'Production Webhook Delivery Failing with HTTP 502',
      description:
        'Our payment confirmation webhooks from Data Alcott gateway have been failing with 502 Bad Gateway errors since 14:30 IST. Please check the webhook worker queue.',
      category: 'Technical Support',
      priority: 'Critical',
      status: 'In Progress',
      assignedAgentId: 'AGT-101',
      createdAt: hoursAgoISO(0.7),
      updatedAt: hoursAgoISO(0.2),
      dueDate: hoursFromNowISO(0.3),
      attachments: [{ name: 'webhook-error-trace.log', size: '48 KB' }],
      csatRating: null,
      conversations: [
        {
          id: 'msg-1',
          author: 'Kavya Menon',
          role: 'Customer',
          type: 'customer',
          message: 'Our webhook listener is healthy, but Data Alcott retries are returning 502 upstream.',
          timestamp: hoursAgoISO(0.7),
        },
        {
          id: 'msg-2',
          author: 'Arjun Kumar',
          role: 'Support Agent',
          type: 'note',
          message: 'Internal Note: Checked AP-South-1 ingress logs. Seeing TLS handshake spike on worker node #4.',
          timestamp: hoursAgoISO(0.4),
        },
        {
          id: 'msg-3',
          author: 'Arjun Kumar',
          role: 'Support Agent',
          type: 'agent',
          message: 'Hi Kavya, we identified an upstream TLS spike in AP-South-1 and are draining the affected node now. Updates in 15 mins.',
          timestamp: hoursAgoISO(0.2),
        },
      ],
    },
    {
      id: 'TKT-1002',
      customerName: 'Rohan Deshmukh',
      customerEmail: 'rohan@finbridge.in',
      subject: 'Database Sync Latency Exceeding 15 Seconds',
      description:
        'Incremental CRM sync jobs for our enterprise tenant are lagging significantly during peak hours.',
      category: 'Technical Support',
      priority: 'Critical',
      status: 'New',
      assignedAgentId: 'AGT-103',
      createdAt: hoursAgoISO(1.4),
      updatedAt: hoursAgoISO(1.4),
      dueDate: hoursAgoISO(0.4),
      attachments: [],
      csatRating: null,
      conversations: [
        {
          id: 'msg-1',
          author: 'Rohan Deshmukh',
          role: 'Customer',
          type: 'customer',
          message: 'Sync latency jumped from 1.2s to 18s after the morning batch import.',
          timestamp: hoursAgoISO(1.4),
        },
      ],
    },
    {
      id: 'TKT-1003',
      customerName: 'Sneha Iyer',
      customerEmail: 'sneha@vervehealth.com',
      subject: 'Double Charge on March Enterprise Subscription Invoice',
      description:
        'Card ending 4821 was charged twice for invoice #INV-8834. Requesting immediate refund of the duplicate transaction.',
      category: 'Billing & Payments',
      priority: 'High',
      status: 'In Progress',
      assignedAgentId: 'AGT-102',
      createdAt: hoursAgoISO(2.5),
      updatedAt: hoursAgoISO(1.1),
      dueDate: hoursFromNowISO(1.5),
      attachments: [{ name: 'invoice-INV-8834.pdf', size: '214 KB' }],
      csatRating: null,
      conversations: [
        {
          id: 'msg-1',
          author: 'Sneha Iyer',
          role: 'Customer',
          type: 'customer',
          message: 'Attached both bank debit receipts for reference.',
          timestamp: hoursAgoISO(2.5),
        },
        {
          id: 'msg-2',
          author: 'Priya Sharma',
          role: 'Support Agent',
          type: 'agent',
          message: 'Hi Sneha, confirmed the duplicate authorization on Razorpay gateway. Refund reference RFN-90211 has been initiated.',
          timestamp: hoursAgoISO(1.1),
        },
      ],
    },
    {
      id: 'TKT-1004',
      customerName: 'Kavya Menon',
      customerEmail: 'kavya@clientcorp.com',
      subject: 'Enable SAML 2.0 SSO for Okta Identity Provider',
      description:
        'We need SAML metadata verification and role-mapping enabled for 120 new employees joining next Monday.',
      category: 'Account Issues',
      priority: 'High',
      status: 'On Hold',
      assignedAgentId: 'AGT-104',
      createdAt: hoursAgoISO(6),
      updatedAt: hoursAgoISO(3),
      dueDate: hoursAgoISO(2),
      attachments: [{ name: 'okta-metadata.xml', size: '12 KB' }],
      csatRating: null,
      conversations: [
        {
          id: 'msg-1',
          author: 'Kavya Menon',
          role: 'Customer',
          type: 'customer',
          message: 'Uploaded our Okta XML metadata file. Please let us know once ACS URL is whitelisted.',
          timestamp: hoursAgoISO(6),
        },
        {
          id: 'msg-2',
          author: 'Ananya Krishnan',
          role: 'Support Agent',
          type: 'agent',
          message: 'Waiting on domain TXT DNS verification from your IT team to complete SSO binding.',
          timestamp: hoursAgoISO(3),
        },
      ],
    },
    {
      id: 'TKT-1005',
      customerName: 'Aditya Nair',
      customerEmail: 'aditya@cloudpulse.io',
      subject: 'Exported Analytics CSV Missing Custom Field Columns',
      description:
        'When exporting filtered tickets to CSV from the Reports view, custom region tags are omitted.',
      category: 'Product Issues',
      priority: 'Medium',
      status: 'New',
      assignedAgentId: 'AGT-105',
      createdAt: hoursAgoISO(5),
      updatedAt: hoursAgoISO(5),
      dueDate: hoursFromNowISO(7),
      attachments: [],
      csatRating: null,
      conversations: [
        {
          id: 'msg-1',
          author: 'Aditya Nair',
          role: 'Customer',
          type: 'customer',
          message: 'Reproduced in Chrome 131 and Edge. Screenshot attached internally.',
          timestamp: hoursAgoISO(5),
        },
      ],
    },
    {
      id: 'TKT-1006',
      customerName: 'Nisha Kulkarni',
      customerEmail: 'nisha@meridianlogistics.com',
      subject: 'Update GSTIN Details on Annual Billing Profile',
      description:
        'Our company registered a new branch GST number in Bengaluru and needs upcoming invoices updated.',
      category: 'Billing & Payments',
      priority: 'Medium',
      status: 'Resolved',
      assignedAgentId: 'AGT-106',
      createdAt: hoursAgoISO(28),
      updatedAt: hoursAgoISO(12),
      dueDate: hoursAgoISO(16),
      attachments: [{ name: 'gst-certificate.pdf', size: '310 KB' }],
      csatRating: 5,
      conversations: [
        {
          id: 'msg-1',
          author: 'Nisha Kulkarni',
          role: 'Customer',
          type: 'customer',
          message: 'Please update our tax ID before the 1st of next month.',
          timestamp: hoursAgoISO(28),
        },
        {
          id: 'msg-2',
          author: 'Divya Srinivasan',
          role: 'Support Agent',
          type: 'agent',
          message: 'Your billing profile has been updated with the new GSTIN and a revised pro-forma invoice was emailed.',
          timestamp: hoursAgoISO(12),
        },
      ],
    },
    {
      id: 'TKT-1007',
      customerName: 'Siddharth Rao',
      customerEmail: 'siddharth@novatech.co',
      subject: 'Dark Mode Contrast Issue on Mobile Ticket Filter',
      description:
        'Select dropdown options are slightly dim in dark mode on iOS Safari.',
      category: 'Product Issues',
      priority: 'Low',
      status: 'Resolved',
      assignedAgentId: 'AGT-105',
      createdAt: hoursAgoISO(50),
      updatedAt: hoursAgoISO(20),
      dueDate: hoursAgoISO(26),
      attachments: [],
      csatRating: 5,
      conversations: [
        {
          id: 'msg-1',
          author: 'Siddharth Rao',
          role: 'Customer',
          type: 'customer',
          message: 'Minor UI polish feedback on dark theme dropdowns.',
          timestamp: hoursAgoISO(50),
        },
        {
          id: 'msg-2',
          author: 'Rahul Varma',
          role: 'Support Agent',
          type: 'agent',
          message: 'Fixed in release v2.4.1! Thank you for reporting this.',
          timestamp: hoursAgoISO(20),
        },
      ],
    },
    {
      id: 'TKT-1008',
      customerName: 'Deepika Venkatesh',
      customerEmail: 'deepika@zestretail.in',
      subject: 'Request for Bulk Ticket Tagging via Keyboard Shortcuts',
      description:
        'Our support supervisors process 300+ tickets daily and would love hotkeys for quick tagging and priority triage.',
      category: 'Feature Request',
      priority: 'Low',
      status: 'New',
      assignedAgentId: 'AGT-108',
      createdAt: hoursAgoISO(8),
      updatedAt: hoursAgoISO(8),
      dueDate: hoursFromNowISO(16),
      attachments: [],
      csatRating: null,
      conversations: [
        {
          id: 'msg-1',
          author: 'Deepika Venkatesh',
          role: 'Customer',
          type: 'customer',
          message: 'Would appreciate shortcut keys like P for Priority and A for Assign.',
          timestamp: hoursAgoISO(8),
        },
      ],
    },
    {
      id: 'TKT-1009',
      customerName: 'Kavya Menon',
      customerEmail: 'kavya@clientcorp.com',
      subject: 'Onboarding Training Session for 15 New Support Reps',
      description:
        'Requesting a guided walkthrough on SLA policies, canned responses, and weekly executive reports.',
      category: 'General Inquiry',
      priority: 'Low',
      status: 'Closed',
      assignedAgentId: 'AGT-107',
      createdAt: hoursAgoISO(96),
      updatedAt: hoursAgoISO(72),
      dueDate: hoursAgoISO(72),
      attachments: [],
      csatRating: 4,
      conversations: [
        {
          id: 'msg-1',
          author: 'Kavya Menon',
          role: 'Customer',
          type: 'customer',
          message: 'Can we schedule a 45-minute onboarding session this Thursday?',
          timestamp: hoursAgoISO(96),
        },
        {
          id: 'msg-2',
          author: 'Naveen Kumar',
          role: 'Support Agent',
          type: 'agent',
          message: 'Session completed and recording shared with your team. Closing this ticket.',
          timestamp: hoursAgoISO(72),
        },
      ],
    },
    {
      id: 'TKT-1010',
      customerName: 'Harish Pillai',
      customerEmail: 'harish@astraanalytics.com',
      subject: 'OAuth2 Refresh Token Expiring Prematurely',
      description:
        'API clients are receiving invalid_grant errors after 2 hours instead of the configured 24-hour TTL.',
      category: 'Technical Support',
      priority: 'High',
      status: 'In Progress',
      assignedAgentId: 'AGT-101',
      createdAt: hoursAgoISO(3.2),
      updatedAt: hoursAgoISO(1.0),
      dueDate: hoursFromNowISO(0.8),
      attachments: [],
      csatRating: null,
      conversations: [
        {
          id: 'msg-1',
          author: 'Harish Pillai',
          role: 'Customer',
          type: 'customer',
          message: 'Happening across all sandbox and production tokens since yesterday.',
          timestamp: hoursAgoISO(3.2),
        },
      ],
    },
    {
      id: 'TKT-1011',
      customerName: 'Pooja Bhat',
      customerEmail: 'pooja@brighted.org',
      subject: 'Two-Factor Authentication SMS Delayed Over 10 Minutes',
      description:
        'Users in Bengaluru and Hyderabad are experiencing delayed OTP SMS delivery.',
      category: 'Account Issues',
      priority: 'Medium',
      status: 'Resolved',
      assignedAgentId: 'AGT-104',
      createdAt: hoursAgoISO(40),
      updatedAt: hoursAgoISO(30),
      dueDate: hoursAgoISO(28),
      attachments: [],
      csatRating: 5,
      conversations: [
        {
          id: 'msg-1',
          author: 'Pooja Bhat',
          role: 'Customer',
          type: 'customer',
          message: 'Switched to authenticator app for now, please check SMS carrier routing.',
          timestamp: hoursAgoISO(40),
        },
        {
          id: 'msg-2',
          author: 'Ananya Krishnan',
          role: 'Support Agent',
          type: 'agent',
          message: 'Switched primary SMS gateway to backup carrier route; OTPs are now delivering in under 4 seconds.',
          timestamp: hoursAgoISO(30),
        },
      ],
    },
    {
      id: 'TKT-1012',
      customerName: 'Manoj Subramanian',
      customerEmail: 'manoj@kaverisystems.com',
      subject: 'Annual Plan Upgrade & Seat Addition (25 Agents)',
      description:
        'We want to upgrade from Growth to Enterprise Annual and add 25 additional agent licenses.',
      category: 'Billing & Payments',
      priority: 'Medium',
      status: 'Closed',
      assignedAgentId: 'AGT-102',
      createdAt: hoursAgoISO(120),
      updatedAt: hoursAgoISO(90),
      dueDate: hoursAgoISO(108),
      attachments: [],
      csatRating: 5,
      conversations: [
        {
          id: 'msg-1',
          author: 'Manoj Subramanian',
          role: 'Customer',
          type: 'customer',
          message: 'Please send the prorated quote for 25 extra seats.',
          timestamp: hoursAgoISO(120),
        },
        {
          id: 'msg-2',
          author: 'Priya Sharma',
          role: 'Support Agent',
          type: 'agent',
          message: 'Seats provisioned and enterprise SLA enabled on your workspace.',
          timestamp: hoursAgoISO(90),
        },
      ],
    },
  ];
}

function buildSeedKB() {
  return [
    {
      id: 'KB-101',
      title: 'Quick Start Guide: Setting Up Your HelpDesk Pro Workspace',
      description: 'Step-by-step onboarding guide to configure departments, invite support agents, and launch your customer portal in under 10 minutes.',
      content: 'Welcome to HelpDesk Pro by Data Alcott Systems.\n\n1. Navigate to Agents to invite your support team and assign departments.\n2. Configure SLA response targets based on ticket priority (Critical: 1h, High: 4h, Medium: 12h, Low: 24h).\n3. Use Ticket Templates when creating recurring requests to save response time.\n4. Monitor real-time KPIs from the Main Dashboard and export executive reports anytime.',
      category: 'Getting Started',
      author: 'Arjun Kumar',
      publishedDate: hoursAgoISO(360),
      helpful: 48,
      notHelpful: 2,
    },
    {
      id: 'KB-102',
      title: 'Understanding SLA Targets & Automated Escalation Rules',
      description: 'Learn how Critical, High, Medium, and Low response SLAs are calculated and how overdue indicators protect customer satisfaction.',
      content: 'HelpDesk Pro enforces strict Service Level Agreements (SLAs):\n• Critical Priority: 1-hour response target\n• High Priority: 4-hour response target\n• Medium Priority: 12-hour response target\n• Low Priority: 24-hour response target\n\nTickets approaching 75% of their SLA window show an amber warning badge, while breached tickets display a red overdue alert.',
      category: 'Getting Started',
      author: 'Priya Sharma',
      publishedDate: hoursAgoISO(310),
      helpful: 39,
      notHelpful: 1,
    },
    {
      id: 'KB-103',
      title: 'How to Configure SAML 2.0 Single Sign-On (Okta & Azure AD)',
      description: 'Complete walkthrough for enterprise admins to connect corporate identity providers and enforce role-based access control.',
      content: 'To enable SAML 2.0 SSO:\n1. Open Users & Settings > Security.\n2. Upload your Identity Provider (IdP) XML metadata.\n3. Verify domain ownership using the generated TXT DNS record.\n4. Map IdP groups to HelpDesk Pro roles: Administrator, Support Agent, or Customer.',
      category: 'Account Management',
      author: 'Ananya Krishnan',
      publishedDate: hoursAgoISO(290),
      helpful: 34,
      notHelpful: 3,
    },
    {
      id: 'KB-104',
      title: 'Managing Role Permissions & Two-Factor Authentication (2FA)',
      description: 'Best practices for securing Administrator, Support Agent, and Customer accounts with authenticator-based 2FA.',
      content: 'We recommend enabling TOTP-based Two-Factor Authentication for all Administrator and Support Agent accounts. If SMS OTPs experience carrier delays, switch to an authenticator app in Profile Settings.',
      category: 'Account Management',
      author: 'Ananya Krishnan',
      publishedDate: hoursAgoISO(240),
      helpful: 27,
      notHelpful: 0,
    },
    {
      id: 'KB-105',
      title: 'Updating Billing Details, GSTIN, and Downloading Tax Invoices',
      description: 'How to update corporate tax registration numbers, payment cards, and retrieve monthly PDF invoices.',
      content: 'Billing administrators can update GSTIN/VAT numbers directly or submit a Billing & Payments ticket with the registration certificate attached. Changes apply to all subsequent billing cycles automatically.',
      category: 'Payments',
      author: 'Divya Srinivasan',
      publishedDate: hoursAgoISO(210),
      helpful: 41,
      notHelpful: 2,
    },
    {
      id: 'KB-106',
      title: 'Refund Policy & Resolving Duplicate Card Authorizations',
      description: 'Timeline and verification checklist for reversing duplicate subscription charges or prorated seat adjustments.',
      content: 'Duplicate authorizations are typically reversed within 3–5 business days once confirmed by our Billing team. Please attach your bank transaction reference ID when opening a Billing ticket for faster processing.',
      category: 'Payments',
      author: 'Priya Sharma',
      publishedDate: hoursAgoISO(190),
      helpful: 31,
      notHelpful: 1,
    },
    {
      id: 'KB-107',
      title: 'Troubleshooting Webhook 502 / 504 Gateway Timeout Errors',
      description: 'Diagnostic guide for inspecting webhook retries, TLS handshake timeouts, and verifying endpoint health.',
      content: 'If your webhook integration logs HTTP 502 or 504 responses:\n1. Confirm your receiver responds within 5 seconds with HTTP 200.\n2. Check SSL certificate chain validity.\n3. Inspect the X-DataAlcott-Signature header and retry backoff schedule.',
      category: 'Technical Support',
      author: 'Karthik Raj',
      publishedDate: hoursAgoISO(150),
      helpful: 53,
      notHelpful: 4,
    },
    {
      id: 'KB-108',
      title: 'REST API Rate Limits, OAuth2 Refresh Tokens & Best Practices',
      description: 'Avoid 429 rate-limit throttling and premature invalid_grant errors by implementing token caching and exponential backoff.',
      content: 'Standard Enterprise workspaces allow 1,200 requests per minute. Cache OAuth2 access tokens until 60 seconds prior to expiry and implement jittered exponential backoff on transient 429 or 503 responses.',
      category: 'Technical Support',
      author: 'Arjun Kumar',
      publishedDate: hoursAgoISO(120),
      helpful: 44,
      notHelpful: 2,
    },
    {
      id: 'KB-109',
      title: 'Resolving CSV Export Formatting & UTF-8 Encoding Issues',
      description: 'How to properly open exported HelpDesk Pro analytics CSV files in Microsoft Excel without character corruption.',
      content: 'HelpDesk Pro exports CSV files encoded in UTF-8 with BOM. If older spreadsheet software displays garbled characters, use Data > From Text/CSV in Excel and explicitly select 65001: Unicode (UTF-8).',
      category: 'Troubleshooting',
      author: 'Rahul Varma',
      publishedDate: hoursAgoISO(95),
      helpful: 22,
      notHelpful: 1,
    },
    {
      id: 'KB-110',
      title: 'Fixing Browser Cache & Session Persistence Problems',
      description: 'Steps to clear stale local cache or verify localStorage permissions when dashboards fail to reflect recent changes.',
      content: 'Ensure third-party storage blocking is disabled for your HelpDesk Pro domain and perform a hard refresh (Ctrl+Shift+R) after major platform updates.',
      category: 'Troubleshooting',
      author: 'Rahul Varma',
      publishedDate: hoursAgoISO(80),
      helpful: 19,
      notHelpful: 0,
    },
    {
      id: 'KB-111',
      title: 'How Smart Auto-Assignment Balances Agent Workloads',
      description: 'Overview of the lowest-workload routing algorithm that pairs incoming tickets with available specialists.',
      content: 'When you trigger Auto-Assign in the Ticket Assignment module, HelpDesk Pro evaluates all agents marked Online, counts their active (New, In Progress, On Hold) tickets, and assigns the ticket to the agent with the lowest workload.',
      category: 'General Questions',
      author: 'Meera Lakshmi',
      publishedDate: hoursAgoISO(60),
      helpful: 37,
      notHelpful: 1,
    },
    {
      id: 'KB-112',
      title: 'Customer Satisfaction (CSAT) Surveys & Quality Reporting',
      description: 'How post-resolution 5-star CSAT ratings feed into agent scorecards and monthly executive reports.',
      content: 'Once a ticket moves to Resolved or Closed, customers can submit a 1–5 star satisfaction score directly from the Ticket Details view. Scores immediately update the Dashboard CSAT KPI and Agent Performance charts.',
      category: 'General Questions',
      author: 'Naveen Kumar',
      publishedDate: hoursAgoISO(45),
      helpful: 29,
      notHelpful: 0,
    },
  ];
}

function buildSeedNotifications() {
  return [
    {
      id: 'notif-1',
      title: 'SLA Breach Warning: TKT-1002',
      message: 'Critical ticket assigned to Karthik Raj has exceeded the 1-hour SLA target.',
      time: hoursAgoISO(0.3),
      read: false,
      link: 'ticket-details.html?id=TKT-1002',
      icon: 'fa-triangle-exclamation',
    },
    {
      id: 'notif-2',
      title: 'New Reply on TKT-1001',
      message: 'Arjun Kumar replied to Kavya Menon regarding Production Webhook Delivery.',
      time: hoursAgoISO(0.2),
      read: false,
      link: 'ticket-details.html?id=TKT-1001',
      icon: 'fa-comments',
    },
    {
      id: 'notif-3',
      title: 'Ticket TKT-1006 Resolved',
      message: 'Divya Srinivasan resolved GSTIN update request with a 5★ CSAT rating.',
      time: hoursAgoISO(12),
      read: true,
      link: 'ticket-details.html?id=TKT-1006',
      icon: 'fa-circle-check',
    },
  ];
}

function buildSeedActivity() {
  return [
    {
      id: 'act-1',
      text: 'Arjun Kumar posted a public reply on TKT-1001',
      time: hoursAgoISO(0.2),
      icon: 'fa-reply',
    },
    {
      id: 'act-2',
      text: 'Rohan Deshmukh created Critical ticket TKT-1002',
      time: hoursAgoISO(1.4),
      icon: 'fa-ticket',
    },
    {
      id: 'act-3',
      text: 'Priya Sharma initiated refund for TKT-1003',
      time: hoursAgoISO(1.1),
      icon: 'fa-credit-card',
    },
    {
      id: 'act-4',
      text: 'Ananya Krishnan placed TKT-1004 On Hold pending DNS verification',
      time: hoursAgoISO(3),
      icon: 'fa-pause',
    },
    {
      id: 'act-5',
      text: 'Divya Srinivasan resolved TKT-1006 (5★ CSAT received)',
      time: hoursAgoISO(12),
      icon: 'fa-star',
    },
  ];
}

export function ensureSeedData() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(buildSeedUsers()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.AGENTS)) {
    localStorage.setItem(STORAGE_KEYS.AGENTS, JSON.stringify(buildSeedAgents()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.TICKETS)) {
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(buildSeedTickets()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.KB)) {
    localStorage.setItem(STORAGE_KEYS.KB, JSON.stringify(buildSeedKB()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(buildSeedNotifications()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.EMAILS)) {
    localStorage.setItem(STORAGE_KEYS.EMAILS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ACTIVITY)) {
    localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(buildSeedActivity()));
  }
}

// =========================================================
// Store Getters & Setters
// =========================================================
export function getStore(key, fallback = []) {
  ensureSeedData();
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function setStore(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getTickets() {
  return getStore(STORAGE_KEYS.TICKETS, []);
}

export function saveTickets(tickets) {
  setStore(STORAGE_KEYS.TICKETS, tickets);
}

export function getAgents() {
  return getStore(STORAGE_KEYS.AGENTS, []);
}

export function saveAgents(agents) {
  setStore(STORAGE_KEYS.AGENTS, agents);
}

export function getUsers() {
  return getStore(STORAGE_KEYS.USERS, []);
}

export function saveUsers(users) {
  setStore(STORAGE_KEYS.USERS, users);
}

export function getKBArticles() {
  return getStore(STORAGE_KEYS.KB, []);
}

export function saveKBArticles(articles) {
  setStore(STORAGE_KEYS.KB, articles);
}

export function getNotifications() {
  return getStore(STORAGE_KEYS.NOTIFICATIONS, []);
}

export function saveNotifications(notifs) {
  setStore(STORAGE_KEYS.NOTIFICATIONS, notifs);
}

export function getActivity() {
  return getStore(STORAGE_KEYS.ACTIVITY, []);
}

export function pushActivity(text, icon = 'fa-bolt') {
  const list = getActivity();
  list.unshift({
    id: 'act-' + Date.now(),
    text,
    time: new Date().toISOString(),
    icon,
  });
  setStore(STORAGE_KEYS.ACTIVITY, list.slice(0, 30));
}

export function pushNotification({ title, message, link = 'tickets.html', icon = 'fa-bell' }) {
  const list = getNotifications();
  list.unshift({
    id: 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    title,
    message,
    time: new Date().toISOString(),
    read: false,
    link,
    icon,
  });
  saveNotifications(list.slice(0, 25));
  renderNotificationBadge();
}

export function simulateEmailNotification(to, subject, body) {
  const emails = getStore(STORAGE_KEYS.EMAILS, []);
  emails.unshift({
    id: 'mail-' + Date.now(),
    to,
    subject,
    body,
    sentAt: new Date().toISOString(),
  });
  setStore(STORAGE_KEYS.EMAILS, emails.slice(0, 50));
  pushNotification({
    title: `Email Sent to ${to}`,
    message: subject,
    icon: 'fa-envelope',
    link: 'tickets.html',
  });
}

// =========================================================
// Ticket & Agent Domain Logic
// =========================================================
export function generateTicketId() {
  const tickets = getTickets();
  let maxNum = 1012;
  tickets.forEach((t) => {
    const match = String(t.id).match(/TKT-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  });
  return `TKT-${maxNum + 1}`;
}

export function generateAgentId() {
  const agents = getAgents();
  let maxNum = 108;
  agents.forEach((a) => {
    const match = String(a.id).match(/AGT-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  });
  return `AGT-${maxNum + 1}`;
}

export function getAgentById(agentId) {
  return getAgents().find((a) => a.id === agentId) || null;
}

export function getAgentWorkload(agentId) {
  const tickets = getTickets();
  const activeStatuses = new Set(['New', 'In Progress', 'On Hold']);
  const assignedTickets = tickets.filter((t) => t.assignedAgentId === agentId);
  const activeCount = assignedTickets.filter((t) => activeStatuses.has(t.status)).length;
  const resolvedCount = assignedTickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length;
  return {
    totalAssigned: assignedTickets.length,
    activeCount,
    resolvedInSystem: resolvedCount,
  };
}

export function autoAssignAgent() {
  const agents = getAgents();
  let candidates = agents.filter((a) => a.availability === 'Online');
  if (candidates.length === 0) {
    candidates = agents.filter((a) => a.availability === 'Busy');
  }
  if (candidates.length === 0) return agents[0] || null;

  let best = candidates[0];
  let bestLoad = getAgentWorkload(best.id).activeCount;

  for (let i = 1; i < candidates.length; i++) {
    const load = getAgentWorkload(candidates[i].id).activeCount;
    if (load < bestLoad) {
      best = candidates[i];
      bestLoad = load;
    }
  }
  return best;
}

// =========================================================
// Auth Session Helpers
// =========================================================
export function getSession() {
  ensureSeedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(user) {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

export function getRootPrefix() {
  return window.location.pathname.includes('/pages/') ? '../' : './';
}

export function getPagesPrefix() {
  return window.location.pathname.includes('/pages/') ? './' : './pages/';
}

export function requireAuth() {
  const session = getSession();
  if (!session) {
    window.location.href = getRootPrefix() + 'login.html';
    return null;
  }
  return session;
}

// =========================================================
// Toast Notifications
// =========================================================
export function showToast(title, message = '', type = 'info') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: 'fa-circle-check',
    warning: 'fa-triangle-exclamation',
    danger: 'fa-circle-xmark',
    info: 'fa-circle-info',
  };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info} toast-icon"></i>
    <div class="toast-content">
      <div class="toast-title">${escapeHTML(title)}</div>
      ${message ? `<div class="toast-message">${escapeHTML(message)}</div>` : ''}
    </div>
    <button class="toast-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
  `;

  toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(24px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 4200);
}

// =========================================================
// Theme (Dark Mode) Management
// =========================================================
export function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeButtonIcon(saved);
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(STORAGE_KEYS.THEME, next);
  updateThemeButtonIcon(next);
  window.dispatchEvent(new CustomEvent('hdp:themeChanged', { detail: next }));
}

function updateThemeButtonIcon(theme) {
  const btn = document.getElementById('themeToggleBtn');
  if (!btn) return;
  btn.innerHTML = theme === 'dark'
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';
  btn.title = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
}

// =========================================================
// Shared Shell: Sidebar, Topbar, Global Search, Notifications
// =========================================================
function getNavConfig(role) {
  const pages = getPagesPrefix();
  const tickets = getTickets();
  const openCount = tickets.filter((t) => t.status === 'New' || t.status === 'In Progress').length;

  const allItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie', href: `${pages}dashboard.html`, roles: ['Administrator', 'Support Agent', 'Customer'] },
    { id: 'tickets', label: role === 'Customer' ? 'My Tickets' : 'All Tickets', icon: 'fa-ticket', href: `${pages}tickets.html`, badge: openCount, roles: ['Administrator', 'Support Agent', 'Customer'] },
    { id: 'create-ticket', label: 'Create Ticket', icon: 'fa-plus-circle', href: `${pages}create-ticket.html`, roles: ['Administrator', 'Support Agent', 'Customer'] },
    { id: 'assignment', label: 'Ticket Assignment', icon: 'fa-user-check', href: `${pages}assignment.html`, roles: ['Administrator', 'Support Agent'] },
    { id: 'knowledge-base', label: 'Knowledge Base', icon: 'fa-book-open', href: `${pages}knowledge-base.html`, roles: ['Administrator', 'Support Agent', 'Customer'] },
    { id: 'agents', label: 'Agent Management', icon: 'fa-headset', href: `${pages}agents.html`, roles: ['Administrator', 'Support Agent'] },
    { id: 'reports', label: 'Reports & Analytics', icon: 'fa-chart-line', href: `${pages}reports.html`, roles: ['Administrator', 'Support Agent'] },
    { id: 'users', label: role === 'Administrator' ? 'Users & Settings' : 'Profile & Settings', icon: 'fa-users-gear', href: `${pages}users.html`, roles: ['Administrator', 'Support Agent', 'Customer'] },
  ];

  return allItems.filter((item) => item.roles.includes(role));
}

function renderSidebar(activePage, user) {
  const sidebarEl = document.getElementById('appSidebar');
  if (!sidebarEl) return;

  const root = getRootPrefix();
  const navItems = getNavConfig(user.role);

  sidebarEl.innerHTML = `
    <div class="sidebar-brand">
      <a href="${getPagesPrefix()}dashboard.html" class="brand-link">
        <img src="${root}assets/icons/logo.svg" alt="HelpDesk Pro" />
        <div class="brand-text">
          <div class="brand-name">HelpDesk Pro</div>
          <span class="brand-tag">Data Alcott Systems</span>
        </div>
      </a>
      <button class="btn-ghost icon-btn" id="sidebarCollapseBtn" title="Toggle Sidebar" style="border:none;color:#C7C6E2;background:transparent;">
        <i class="fa-solid fa-bars-staggered"></i>
      </button>
    </div>

    <nav class="sidebar-nav" aria-label="Primary Navigation">
      <div class="nav-section-label">Workspace</div>
      <ul class="nav-list">
        ${navItems
          .map(
            (item) => `
          <li>
            <a href="${item.href}" class="nav-link ${activePage === item.id ? 'active' : ''}">
              <i class="fa-solid ${item.icon}"></i>
              <span>${escapeHTML(item.label)}</span>
              ${item.badge !== undefined ? `<span class="nav-badge" id="navOpenTicketsBadge">${item.badge}</span>` : ''}
            </a>
          </li>
        `
          )
          .join('')}
      </ul>
    </nav>

    <div class="sidebar-footer">
      <div class="sidebar-user">
        <div class="avatar">${getInitials(user.name)}</div>
        <div class="sidebar-user-info">
          <div class="sidebar-user-name">${escapeHTML(user.name)}</div>
          <div class="sidebar-user-role">${escapeHTML(user.role)}</div>
        </div>
        <button class="btn-ghost icon-btn" id="sidebarLogoutBtn" title="Sign Out" style="border:none;color:#FCA5A5;background:transparent;">
          <i class="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
    </div>
  `;
}

function renderTopbar(pageTitle, breadcrumb, user) {
  const topbarEl = document.getElementById('appTopbar');
  if (!topbarEl) return;

  const pages = getPagesPrefix();
  topbarEl.innerHTML = `
    <div class="topbar-left">
      <button class="icon-btn" id="mobileMenuBtn" aria-label="Open Navigation">
        <i class="fa-solid fa-bars"></i>
      </button>
      <div class="topbar-title-group">
        <h1>${escapeHTML(pageTitle)}</h1>
        <div class="topbar-breadcrumb">${escapeHTML(breadcrumb)}</div>
      </div>
    </div>

    <div class="global-search">
      <i class="fa-solid fa-magnifying-glass"></i>
      <input type="search" id="globalSearchInput" placeholder="Search tickets, KB articles, agents..." autocomplete="off" />
      <div class="global-search-results" id="globalSearchResults"></div>
    </div>

    <div class="topbar-actions">
      <a href="${pages}create-ticket.html" class="btn btn-primary btn-sm">
        <i class="fa-solid fa-plus"></i>
        <span class="btn-label-hide">New Ticket</span>
      </a>

      <button class="icon-btn" id="themeToggleBtn" title="Toggle Dark Mode" aria-label="Toggle Dark Mode">
        <i class="fa-solid fa-moon"></i>
      </button>

      <div class="dropdown-wrap">
        <button class="icon-btn" id="notifToggleBtn" title="Notifications" aria-label="Notifications">
          <i class="fa-regular fa-bell"></i>
          <span class="notif-dot" id="notifCountBadge" style="display:none;">0</span>
        </button>
        <div class="notif-panel" id="notifPanel">
          <div class="notif-header">
            <strong style="font-size:0.9rem;">Notifications & Emails</strong>
            <button class="btn btn-ghost btn-sm" id="markAllReadBtn">Mark all read</button>
          </div>
          <div class="notif-list" id="notifList"></div>
        </div>
      </div>

      <a href="${pages}users.html" class="avatar" title="${escapeHTML(user.name)} (${escapeHTML(user.role)})">
        ${getInitials(user.name)}
      </a>
    </div>
  `;
}

export function renderNotificationBadge() {
  const notifs = getNotifications();
  const unread = notifs.filter((n) => !n.read).length;
  const badge = document.getElementById('notifCountBadge');
  if (badge) {
    badge.textContent = unread;
    badge.style.display = unread > 0 ? 'flex' : 'none';
  }
  const openBadge = document.getElementById('navOpenTicketsBadge');
  if (openBadge) {
    const openCount = getTickets().filter((t) => t.status === 'New' || t.status === 'In Progress').length;
    openBadge.textContent = openCount;
  }
}

function renderNotifList() {
  const listEl = document.getElementById('notifList');
  if (!listEl) return;
  const notifs = getNotifications();
  const pages = getPagesPrefix();

  if (notifs.length === 0) {
    listEl.innerHTML = `<div class="empty-state" style="padding:26px;"><p>All caught up! No notifications.</p></div>`;
    return;
  }

  listEl.innerHTML = notifs
    .map(
      (n) => `
    <div class="notif-item ${n.read ? '' : 'unread'}" data-notif-id="${escapeHTML(n.id)}" data-link="${pages}${escapeHTML(n.link || 'tickets.html')}">
      <div class="notif-icon"><i class="fa-solid ${escapeHTML(n.icon || 'fa-bell')}"></i></div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:0.83rem;font-weight:700;color:var(--text-primary);">${escapeHTML(n.title)}</div>
        <div style="font-size:0.78rem;color:var(--text-secondary);margin-top:2px;">${escapeHTML(n.message)}</div>
        <div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px;">${timeAgo(n.time)}</div>
      </div>
    </div>
  `
    )
    .join('');

  listEl.querySelectorAll('.notif-item').forEach((item) => {
    item.addEventListener('click', () => {
      const id = item.getAttribute('data-notif-id');
      const link = item.getAttribute('data-link');
      const updated = getNotifications().map((n) => (n.id === id ? { ...n, read: true } : n));
      saveNotifications(updated);
      window.location.href = link;
    });
  });
}

function wireGlobalSearch(user) {
  const input = document.getElementById('globalSearchInput');
  const resultsEl = document.getElementById('globalSearchResults');
  if (!input || !resultsEl) return;

  const pages = getPagesPrefix();

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      resultsEl.classList.remove('open');
      return;
    }

    const tickets = getTickets().filter((t) => {
      if (user.role === 'Customer' && t.customerEmail !== user.email) return false;
      return (
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q)
      );
    }).slice(0, 5);

    const kb = getKBArticles().filter(
      (a) => a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
    ).slice(0, 3);

    const agents = user.role !== 'Customer'
      ? getAgents().filter((a) => a.name.toLowerCase().includes(q) || a.department.toLowerCase().includes(q)).slice(0, 3)
      : [];

    const items = [];
    tickets.forEach((t) => {
      items.push(`
        <a href="${pages}ticket-details.html?id=${encodeURIComponent(t.id)}" class="search-result-item">
          <i class="fa-solid fa-ticket" style="color:var(--primary);"></i>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;">${escapeHTML(t.id)} — ${escapeHTML(t.subject)}</div>
            <div class="text-sm text-muted">${escapeHTML(t.customerName)} • ${escapeHTML(t.status)}</div>
          </div>
        </a>
      `);
    });

    kb.forEach((a) => {
      items.push(`
        <a href="${pages}knowledge-base.html?article=${encodeURIComponent(a.id)}" class="search-result-item">
          <i class="fa-solid fa-book-open" style="color:var(--success);"></i>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;">${escapeHTML(a.title)}</div>
            <div class="text-sm text-muted">KB • ${escapeHTML(a.category)}</div>
          </div>
        </a>
      `);
    });

    agents.forEach((ag) => {
      items.push(`
        <a href="${pages}agents.html" class="search-result-item">
          <i class="fa-solid fa-headset" style="color:var(--info);"></i>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;">${escapeHTML(ag.name)}</div>
            <div class="text-sm text-muted">${escapeHTML(ag.department)} • ${escapeHTML(ag.availability)}</div>
          </div>
        </a>
      `);
    });

    resultsEl.innerHTML = items.length
      ? items.join('')
      : `<div style="padding:14px;text-align:center;" class="text-sm text-muted">No matching results found.</div>`;
    resultsEl.classList.add('open');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.global-search')) {
      resultsEl.classList.remove('open');
    }
  });
}

export function initAppShell({ activePage, pageTitle, breadcrumb }) {
  ensureSeedData();
  const user = requireAuth();
  if (!user) return null;

  initTheme();
  renderSidebar(activePage, user);
  renderTopbar(pageTitle, breadcrumb, user);
  updateThemeButtonIcon(localStorage.getItem(STORAGE_KEYS.THEME) || 'light');
  renderNotificationBadge();
  wireGlobalSearch(user);

  const sidebar = document.getElementById('appSidebar');
  const overlay = document.getElementById('sidebarOverlay');

  document.getElementById('sidebarCollapseBtn')?.addEventListener('click', () => {
    if (window.innerWidth <= 960) {
      sidebar?.classList.remove('mobile-open');
      overlay?.classList.remove('open');
    } else {
      sidebar?.classList.toggle('collapsed');
    }
  });

  document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
    if (window.innerWidth <= 960) {
      sidebar?.classList.toggle('mobile-open');
      overlay?.classList.toggle('open');
    } else {
      sidebar?.classList.toggle('collapsed');
    }
  });

  overlay?.addEventListener('click', () => {
    sidebar?.classList.remove('mobile-open');
    overlay?.classList.remove('open');
  });

  document.getElementById('themeToggleBtn')?.addEventListener('click', toggleTheme);

  const notifBtn = document.getElementById('notifToggleBtn');
  const notifPanel = document.getElementById('notifPanel');
  notifBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    renderNotifList();
    notifPanel?.classList.toggle('open');
  });

  document.getElementById('markAllReadBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const updated = getNotifications().map((n) => ({ ...n, read: true }));
    saveNotifications(updated);
    renderNotifList();
    renderNotificationBadge();
    showToast('Notifications Cleared', 'All notifications marked as read.', 'success');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown-wrap')) {
      notifPanel?.classList.remove('open');
    }
  });

  document.getElementById('sidebarLogoutBtn')?.addEventListener('click', () => {
    clearSession();
    window.location.href = getRootPrefix() + 'login.html';
  });

  // Hide loading overlay gracefully
  setTimeout(() => {
    document.getElementById('pageLoader')?.classList.add('hidden');
  }, 160);

  return user;
}
