/* =========================================================
   HelpDesk Pro - Authentication & User Management
   Data Alcott Systems | WD-CRM-004
   ========================================================= */
import {
  STORAGE_KEYS,
  ensureSeedData,
  getUsers,
  saveUsers,
  getAgents,
  saveAgents,
  generateAgentId,
  getSession,
  setSession,
  initTheme,
  toggleTheme,
  showToast,
  pushActivity,
  pushNotification,
  initAppShell,
  escapeHTML,
  getInitials,
  formatDate,
} from './app.js';

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

function wirePasswordToggle(btnId, inputId) {
  const btn = document.getElementById(btnId);
  const input = document.getElementById(inputId);
  if (!btn || !input) return;

  btn.addEventListener('click', () => {
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    btn.innerHTML = isPass
      ? '<i class="fa-regular fa-eye-slash"></i>'
      : '<i class="fa-regular fa-eye"></i>';
  });
}

function setFieldError(inputEl, errorEl, show, customMsg) {
  if (!inputEl || !errorEl) return;
  if (customMsg) errorEl.textContent = customMsg;
  inputEl.classList.toggle('is-invalid', show);
  errorEl.classList.toggle('visible', show);
}

// =========================================================
// Login Page Handler
// =========================================================
function initLoginPage() {
  ensureSeedData();
  initTheme();

  if (getSession()) {
    window.location.replace('./pages/dashboard.html');
    return;
  }

  document.getElementById('authThemeToggle')?.addEventListener('click', () => {
    const theme = toggleTheme();
    const btn = document.getElementById('authThemeToggle');
    if (btn) {
      btn.innerHTML = theme === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    }
  });

  wirePasswordToggle('toggleLoginPassword', 'loginPassword');

  const emailEl = document.getElementById('loginEmail');
  const passEl = document.getElementById('loginPassword');
  const emailErr = document.getElementById('loginEmailError');
  const passErr = document.getElementById('loginPasswordError');

  // Demo quick fill buttons
  document.querySelectorAll('.demo-fill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      emailEl.value = btn.dataset.email || '';
      passEl.value = btn.dataset.pass || '';
      setFieldError(emailEl, emailErr, false);
      setFieldError(passEl, passErr, false);
      showToast('Demo Credentials Filled', `Ready to sign in as ${btn.dataset.email}`, 'info');
    });
  });

  document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailEl.value.trim().toLowerCase();
    const password = passEl.value;

    let valid = true;
    if (!isValidEmail(email)) {
      setFieldError(emailEl, emailErr, true, 'Please enter a valid email address.');
      valid = false;
    } else {
      setFieldError(emailEl, emailErr, false);
    }

    if (!password) {
      setFieldError(passEl, passErr, true, 'Password is required.');
      valid = false;
    } else {
      setFieldError(passEl, passErr, false);
    }

    if (!valid) return;

    const users = getUsers();
    const user = users.find((u) => u.email.toLowerCase() === email && u.password === btoa(password));

    if (!user) {
      setFieldError(passEl, passErr, true, 'Invalid email or password. Try a demo account below.');
      showToast('Authentication Failed', 'Invalid email or password.', 'danger');
      return;
    }

    if (user.status === 'Inactive') {
      showToast('Account Inactive', 'Your account has been deactivated by an administrator.', 'warning');
      return;
    }

    setSession(user);
    pushActivity(`${user.name} (${user.role}) signed in`, 'fa-right-to-bracket');
    showToast('Welcome Back!', `Signed in as ${user.name}`, 'success');

    setTimeout(() => {
      window.location.href = './pages/dashboard.html';
    }, 350);
  });
}

// =========================================================
// Register Page Handler
// =========================================================
function initRegisterPage() {
  ensureSeedData();
  initTheme();

  if (getSession()) {
    window.location.replace('./pages/dashboard.html');
    return;
  }

  document.getElementById('authThemeToggle')?.addEventListener('click', () => {
    const theme = toggleTheme();
    const btn = document.getElementById('authThemeToggle');
    if (btn) {
      btn.innerHTML = theme === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    }
  });

  wirePasswordToggle('toggleRegPassword', 'regPassword');
  wirePasswordToggle('toggleRegConfirmPassword', 'regConfirmPassword');

  document.getElementById('registerForm')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameEl = document.getElementById('regName');
    const emailEl = document.getElementById('regEmail');
    const roleEl = document.getElementById('regRole');
    const deptEl = document.getElementById('regDepartment');
    const passEl = document.getElementById('regPassword');
    const confirmEl = document.getElementById('regConfirmPassword');

    const nameErr = document.getElementById('regNameError');
    const emailErr = document.getElementById('regEmailError');
    const passErr = document.getElementById('regPasswordError');
    const confirmErr = document.getElementById('regConfirmPasswordError');

    const name = nameEl.value.trim();
    const email = emailEl.value.trim().toLowerCase();
    const role = roleEl.value;
    const department = deptEl.value.trim() || (role === 'Customer' ? 'External Client' : 'Customer Support');
    const password = passEl.value;
    const confirm = confirmEl.value;

    let valid = true;

    if (name.length < 2) {
      setFieldError(nameEl, nameErr, true);
      valid = false;
    } else {
      setFieldError(nameEl, nameErr, false);
    }

    if (!isValidEmail(email)) {
      setFieldError(emailEl, emailErr, true, 'Please enter a valid email address.');
      valid = false;
    } else {
      setFieldError(emailEl, emailErr, false);
    }

    if (password.length < 6) {
      setFieldError(passEl, passErr, true);
      valid = false;
    } else {
      setFieldError(passEl, passErr, false);
    }

    if (confirm !== password || !confirm) {
      setFieldError(confirmEl, confirmErr, true);
      valid = false;
    } else {
      setFieldError(confirmEl, confirmErr, false);
    }

    if (!valid) return;

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      setFieldError(emailEl, emailErr, true, 'An account with this email already exists.');
      showToast('Registration Error', 'Email is already registered.', 'danger');
      return;
    }

    let agentId = undefined;
    if (role === 'Support Agent') {
      const agents = getAgents();
      agentId = generateAgentId();
      agents.push({
        id: agentId,
        name,
        email,
        department,
        availability: 'Available',
        avgResolutionHours: 4.5,
        rating: 4.8,
        resolvedCount: 0,
      });
      saveAgents(agents);
    }

    const newUser = {
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      name,
      email,
      password: btoa(password),
      role,
      agentId,
      department,
      phone: '+91 98400 00000',
      status: 'Active',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveUsers(users);
    setSession(newUser);

    pushActivity(`New ${role} account registered: ${name}`, 'fa-user-plus');
    pushNotification({
      title: 'Welcome to HelpDesk Pro',
      message: `Account created for ${name} (${role}).`,
      link: 'dashboard.html',
      icon: 'fa-user-check',
    });

    showToast('Account Created!', `Welcome to HelpDesk Pro, ${name}.`, 'success');
    setTimeout(() => {
      window.location.href = './pages/dashboard.html';
    }, 450);
  });
}

// =========================================================
// Users & Profile Settings Page
// =========================================================
function initUsersPage() {
  const currentUser = initAppShell({
    activePage: 'users',
    pageTitle: 'Users & Profile Settings',
    breadcrumb: 'Workspace / Account & Access Management',
  });
  if (!currentUser) return;

  const isAdmin = currentUser.role === 'Administrator';
  const adminCard = document.getElementById('adminUsersCard');
  if (adminCard) {
    adminCard.style.display = isAdmin ? 'block' : 'none';
  }

  // Populate profile form
  const profName = document.getElementById('profName');
  const profEmail = document.getElementById('profEmail');
  const profRole = document.getElementById('profRole');
  const profDept = document.getElementById('profDept');
  const profPhone = document.getElementById('profPhone');
  const profPass = document.getElementById('profNewPassword');
  const profAvatar = document.getElementById('profileAvatar');
  const profHeading = document.getElementById('profileHeading');
  const profSub = document.getElementById('profileSubheading');

  function syncProfileHeader(u) {
    if (profAvatar) profAvatar.textContent = getInitials(u.name);
    if (profHeading) profHeading.textContent = u.name;
    if (profSub) profSub.textContent = `${u.role} • ${u.department || 'General'}`;
  }

  profName.value = currentUser.name || '';
  profEmail.value = currentUser.email || '';
  profRole.value = currentUser.role || '';
  profDept.value = currentUser.department || '';
  profPhone.value = currentUser.phone || '';
  syncProfileHeader(currentUser);

  wirePasswordToggle('toggleProfPass', 'profNewPassword');

  document.getElementById('profileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const updatedName = profName.value.trim();
    const updatedDept = profDept.value.trim();
    const updatedPhone = profPhone.value.trim();
    const newPass = profPass.value;

    if (updatedName.length < 2) {
      showToast('Validation Error', 'Full name must be at least 2 characters.', 'warning');
      return;
    }

    const users = getUsers();
    const idx = users.findIndex((u) => u.id === currentUser.id);
    if (idx !== -1) {
      users[idx].name = updatedName;
      users[idx].department = updatedDept;
      users[idx].phone = updatedPhone;
      if (newPass && newPass.length >= 6) {
        users[idx].password = btoa(newPass);
      } else if (newPass && newPass.length < 6) {
        showToast('Validation Error', 'New password must be at least 6 characters.', 'warning');
        return;
      }
      saveUsers(users);
      setSession(users[idx]);
      syncProfileHeader(users[idx]);
      profPass.value = '';
      pushActivity(`${updatedName} updated their profile settings`, 'fa-user-pen');
      showToast('Profile Updated', 'Your profile settings have been saved.', 'success');
    }
  });

  if (!isAdmin) return;

  // Admin User Management Table & Modal
  const usersTbody = document.getElementById('usersTableBody');
  const userSearch = document.getElementById('userSearchInput');
  const userRoleFilter = document.getElementById('userRoleFilter');
  const userModal = document.getElementById('userModalBackdrop');
  const userForm = document.getElementById('userModalForm');

  function renderUsersTable() {
    const q = (userSearch?.value || '').trim().toLowerCase();
    const roleFilter = userRoleFilter?.value || 'All';
    const users = getUsers().filter((u) => {
      const matchQ =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q);
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      return matchQ && matchRole;
    });

    if (!users.length) {
      usersTbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted" style="padding:28px;">No users match your filter.</td></tr>`;
      return;
    }

    usersTbody.innerHTML = users
      .map(
        (u) => `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="avatar avatar-sm">${getInitials(u.name)}</div>
            <div>
              <div class="fw-bold">${escapeHTML(u.name)}</div>
              <div class="text-sm text-muted">${escapeHTML(u.email)}</div>
            </div>
          </div>
        </td>
        <td><span class="badge ${u.role === 'Administrator' ? 'badge-purple' : 'badge-slate'}">${escapeHTML(u.role)}</span></td>
        <td>${escapeHTML(u.department || '-')}</td>
        <td>
          <span class="badge ${u.status === 'Active' ? 'status-resolved' : 'status-closed'}">
            ${escapeHTML(u.status || 'Active')}
          </span>
        </td>
        <td>${formatDate(u.createdAt)}</td>
        <td>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-secondary btn-sm edit-user-btn" data-id="${u.id}" title="Edit User">
              <i class="fa-solid fa-pen"></i>
            </button>
            ${
              u.id !== currentUser.id
                ? `<button class="btn btn-danger btn-sm delete-user-btn" data-id="${u.id}" title="Delete User"><i class="fa-solid fa-trash"></i></button>`
                : ''
            }
          </div>
        </td>
      </tr>
    `
      )
      .join('');

    usersTbody.querySelectorAll('.edit-user-btn').forEach((btn) => {
      btn.addEventListener('click', () => openUserModal(btn.dataset.id));
    });

    usersTbody.querySelectorAll('.delete-user-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.id;
        if (!confirm('Are you sure you want to delete this user account?')) return;
        const next = getUsers().filter((u) => u.id !== targetId);
        saveUsers(next);
        renderUsersTable();
        showToast('User Deleted', 'Account removed from system.', 'success');
      });
    });
  }

  function openUserModal(userId = null) {
    const titleEl = document.getElementById('userModalTitle');
    const idEl = document.getElementById('modalUserId');
    const nameEl = document.getElementById('modalUserName');
    const emailEl = document.getElementById('modalUserEmail');
    const roleEl = document.getElementById('modalUserRole');
    const deptEl = document.getElementById('modalUserDept');
    const statusEl = document.getElementById('modalUserStatus');
    const passEl = document.getElementById('modalUserPassword');

    if (userId) {
      const u = getUsers().find((x) => x.id === userId);
      if (!u) return;
      titleEl.textContent = 'Edit User Account';
      idEl.value = u.id;
      nameEl.value = u.name;
      emailEl.value = u.email;
      roleEl.value = u.role;
      deptEl.value = u.department || '';
      statusEl.value = u.status || 'Active';
      passEl.value = '';
    } else {
      titleEl.textContent = 'Add New User';
      idEl.value = '';
      userForm.reset();
      statusEl.value = 'Active';
    }
    userModal.classList.add('open');
  }

  document.getElementById('addUserBtn')?.addEventListener('click', () => openUserModal(null));
  document.getElementById('closeUserModal')?.addEventListener('click', () => userModal.classList.remove('open'));
  document.getElementById('cancelUserModal')?.addEventListener('click', () => userModal.classList.remove('open'));

  userForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('modalUserId').value;
    const name = document.getElementById('modalUserName').value.trim();
    const email = document.getElementById('modalUserEmail').value.trim().toLowerCase();
    const role = document.getElementById('modalUserRole').value;
    const department = document.getElementById('modalUserDept').value.trim();
    const status = document.getElementById('modalUserStatus').value;
    const password = document.getElementById('modalUserPassword').value;

    if (name.length < 2 || !isValidEmail(email)) {
      showToast('Validation Error', 'Please provide a valid name and email.', 'warning');
      return;
    }

    const users = getUsers();
    if (id) {
      const idx = users.findIndex((u) => u.id === id);
      if (idx !== -1) {
        users[idx].name = name;
        users[idx].email = email;
        users[idx].role = role;
        users[idx].department = department;
        users[idx].status = status;
        if (password) users[idx].password = btoa(password);
      }
      showToast('User Updated', `${name} updated successfully.`, 'success');
    } else {
      if (users.some((u) => u.email.toLowerCase() === email)) {
        showToast('Duplicate Email', 'A user with this email already exists.', 'danger');
        return;
      }
      users.push({
        id: `USR-${String(users.length + 1).padStart(3, '0')}`,
        name,
        email,
        password: btoa(password || 'Welcome@123'),
        role,
        department,
        phone: '+91 98400 00000',
        status,
        createdAt: new Date().toISOString(),
      });
      showToast('User Added', `${name} (${role}) created.`, 'success');
    }

    saveUsers(users);
    userModal.classList.remove('open');
    renderUsersTable();
  });

  userSearch?.addEventListener('input', renderUsersTable);
  userRoleFilter?.addEventListener('change', renderUsersTable);
  renderUsersTable();
}

// Route initializer based on body attribute
const pageType = document.body.dataset.authPage;
if (pageType === 'login') {
  initLoginPage();
} else if (pageType === 'register') {
  initRegisterPage();
} else if (pageType === 'users') {
  initUsersPage();
}
