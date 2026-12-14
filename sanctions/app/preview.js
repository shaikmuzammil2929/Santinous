(function () {
  const STORAGE_KEY = 'sanctions_mobile_app_v3';

  const LOGO_SVG = (s = 32) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><path d="M32 6L52 16.5V25L32 14.5L21 20.5L38 29.5L12 16.5L32 6Z" fill="#38BDF8"/><path d="M12 16.5L43 32.5L52 27.5V36.5L32 47L12 36.5V27.5L23 33.2L12 27.5V16.5Z" fill="#2563EB"/><path d="M52 36.5V47.5L32 58L12 47.5V39L32 49.5L43 43.5L28 35.8L52 36.5Z" fill="#1D4ED8"/></svg>`;
  const LAPTOP_SVG = `<svg width="195" height="118" viewBox="0 0 240 148" fill="none"><circle cx="120" cy="76" r="56" fill="#E8F1FF"/><path d="M188 112 C188 94, 204 82, 210 72 C202 88, 198 102, 196 112 Z" fill="#93C5FD"/><path d="M196 112 C198 98, 212 92, 222 88 C212 100, 206 106, 202 112 Z" fill="#3B82F6"/><rect x="62" y="28" width="116" height="76" rx="8" fill="#1E3A8A"/><rect x="68" y="34" width="104" height="64" rx="4" fill="#FFF"/><rect x="78" y="44" width="12" height="12" rx="3" fill="#2563EB"/><path d="M81 50L83.5 52.5L87.5 47.5" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/><rect x="96" y="47" width="60" height="6" rx="3" fill="#CBD5E1"/><rect x="78" y="62" width="12" height="12" rx="3" fill="#2563EB"/><path d="M81 68L83.5 70.5L87.5 65.5" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/><rect x="96" y="65" width="48" height="6" rx="3" fill="#CBD5E1"/><rect x="78" y="80" width="12" height="12" rx="3" fill="#DBEAFE"/><path d="M81 86L83.5 88.5L87.5 83.5" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/><rect x="96" y="83" width="54" height="6" rx="3" fill="#E2E8F0"/><path d="M44 106H196L186 116H54L44 106Z" fill="#1D4ED8"/><rect x="104" y="106" width="32" height="4" rx="2" fill="#93C5FD"/></svg>`;

  const STATUS_META = {
    'Assigned': { cls: 'st-Assigned', color: '#2563EB' },
    'In Progress': { cls: 'st-InProgress', color: '#60A5FA' },
    'Submitted': { cls: 'st-Submitted', color: '#14B8A6' },
    'Under Review': { cls: 'st-UnderReview', color: '#FBBF24' },
    'Approved': { cls: 'st-Approved', color: '#22C55E' },
    'Rework': { cls: 'st-Rework', color: '#EF4444' },
  };
  const STATUS_ORDER = Object.keys(STATUS_META);

  const PORTAL_CARDS = [
    { role: 'admin', title: 'Admin Portal', sub: 'Create users, projects, tasks & reports', icon: '👑', demo: 'admin@sanctions.app' },
    { role: 'employee', title: 'Employee Login', sub: 'Assigned tasks, scope of work & submissions', icon: '👤', demo: 'arjun.sharma@codtech.in' },
    { role: 'customer', title: 'Customer Login', sub: 'View projects, review work & approve', icon: '👥', demo: 'aarav@apexretail.com' },
  ];

  const ROLE_TABS = {
    admin: [
      ['home', '🏠', 'Home'],
      ['projects', '📁', 'Projects'],
      ['tasks', '☑️', 'Tasks'],
      ['reports', '📊', 'Reports'],
      ['profile', '👤', 'Profile'],
    ],
    employee: [
      ['home', '📋', 'My Work'],
      ['scope', '📝', 'Scope'],
      ['submit', '📤', 'Submit'],
      ['feedback', '💬', 'Feedback'],
      ['profile', '👤', 'Profile'],
    ],
    customer: [
      ['home', '🏠', 'Home'],
      ['projects', '📁', 'Projects'],
      ['tasks', '☑️', 'Tasks'],
      ['review', '⭐', 'Reviews'],
      ['profile', '👤', 'Profile'],
    ],
  };

  const ADMIN_DRAWER_ITEMS = [
    ['home', '🏠', 'Dashboard'],
    ['users', '👥', 'Customers & Employees'],
    ['projects', '📁', 'Projects'],
    ['tasks', '☑️', 'Tasks & Assignments'],
    ['reports', '📊', 'Reports & Reviews'],
    ['profile', '👤', 'Profile'],
  ];

  const seed = () => {
    const users = [
      { id: 'admin-1', name: 'Admin', email: 'admin@sanctions.app', phone: '9900000001', password: 'password123', role: 'admin', status: 'Active' },
      ...Array.from({ length: 12 }, (_, i) => ({
        id: `cust-${i + 1}`,
        name: i === 0 ? 'Aarav Mehta' : `Customer ${i + 1}`,
        company: i === 0 ? 'Apex Retail Solutions' : `Client Org ${i + 1}`,
        email: i === 0 ? 'aarav@apexretail.com' : `cust${i + 1}@client.com`,
        phone: `98765432${String(10 + i)}`,
        password: 'password123',
        role: 'customer',
        status: 'Active',
      })),
      ...Array.from({ length: 24 }, (_, i) => ({
        id: `emp-${i + 1}`,
        name: i === 0 ? 'Arjun Sharma' : i === 1 ? 'Kavya Krishnan' : `Employee ${i + 1}`,
        designation: i === 0 ? 'Lead UI/UX Designer' : i === 1 ? 'Backend Engineer' : 'Delivery Specialist',
        email: i === 0 ? 'arjun.sharma@codtech.in' : i === 1 ? 'kavya@codtech.in' : `emp${i + 1}@codtech.in`,
        phone: `98450010${String(10 + i)}`,
        password: 'password123',
        role: 'employee',
        status: 'Active',
      })),
    ];

    const projects = Array.from({ length: 18 }, (_, i) => ({
      id: `proj-${i + 1}`,
      name: i === 0 ? 'Website Revamp' : i === 1 ? 'Mobile App' : i === 2 ? 'Customer CRM Portal' : `Project ${i + 1}`,
      description: `Managed project deliverables for ${i === 0 ? 'Website Revamp' : i === 1 ? 'Mobile App' : `Project ${i + 1}`}.`,
      customerId: i < 3 ? 'cust-1' : `cust-${(i % 12) + 1}`,
      status: i % 6 === 5 ? 'Completed' : 'Active',
      deadline: `2027-01-${String((i % 28) + 1).padStart(2, '0')}`,
    }));

    const counts = { 'Assigned': 8, 'In Progress': 15, 'Submitted': 10, 'Under Review': 7, 'Approved': 12, 'Rework': 4 };
    const featured = ['Under Review', 'Submitted', 'In Progress', 'Assigned', 'Rework', 'Approved'];
    featured.forEach((f) => { counts[f]--; });
    const statuses = [...featured];
    Object.entries(counts).forEach(([k, v]) => { for (let i = 0; i < v; i++) statuses.push(k); });

    const tasks = statuses.map((st, i) => {
      const titles = ['UI Design', 'API Integration', 'Design System', 'Auth Flow', 'Checkout QA', 'Analytics Export'];
      const title = i < 6 ? titles[i] : `Milestone Task #${i + 1}`;
      const project = i === 0 || i === 2 ? projects[0] : i === 1 || i === 3 ? projects[1] : projects[i % projects.length];
      const assigneeId = i < 6 ? 'emp-1' : `emp-${(i % 24) + 1}`;
      const customerId = i < 6 ? 'cust-1' : project.customerId;
      return {
        id: `task-${i + 1}`,
        title,
        description: i === 0
          ? 'High-fidelity responsive UI screens for Website Revamp.'
          : `Execute ${title} for ${project.name} as per approved requirements.`,
        projectId: project.id,
        customerId,
        assigneeIds: [assigneeId],
        priority: ['High', 'Urgent', 'Medium', 'High', 'Urgent', 'Low'][i % 6],
        dueDate: `2026-12-${String(((i + 15) % 28) + 1).padStart(2, '0')}`,
        status: st,
        progress: st === 'Assigned' ? 10 : st === 'In Progress' ? 55 : st === 'Rework' ? 75 : 100,
        scope: {
          summary: i === 3 ? '' : `End-to-end scope, wireframes & QA verification for ${title}.`,
          deliverables: i === 0 ? 'UI_Design_Preview.pdf, Design_Screens.zip' : 'Production deliverable & QA notes',
          estimatedHours: 16,
          status: i === 3 ? 'Not Submitted' : i === 2 ? 'Submitted' : 'Approved',
          adminRemarks: i === 4 ? 'Please address mobile spacing feedback from customer.' : 'Approved by Admin.',
        },
        attachments: i === 0
          ? [
              { name: 'UI_Design_Preview.pdf', size: '4.2 MB', type: 'pdf' },
              { name: 'Design_Screens.zip', size: '12.6 MB', type: 'zip' },
            ]
          : st === 'Submitted' || st === 'Under Review' || st === 'Approved'
          ? [{ name: `${title.replace(/\s+/g, '_')}_Build.pdf`, size: '3.1 MB', type: 'pdf' }]
          : [],
        notes: st === 'Rework' ? ['Working on customer spacing revisions.'] : ['Initial milestone started.'],
        adminRemarks: st === 'Rework'
          ? 'Customer requested layout tweaks — please revise and resubmit.'
          : st === 'Under Review'
          ? 'Admin checked and forwarded to Customer for approval.'
          : '',
      };
    });

    const reviews = [
      { id: 'rev-1', taskId: 'task-6', taskTitle: 'Analytics Export', projectName: 'Website Revamp', customerId: 'cust-1', customerName: 'Aarav Mehta', rating: 5, opinion: 'Excellent work and very clean export format. Approved!', decision: 'Approved', date: '2026-12-10' },
      { id: 'rev-2', taskId: 'task-5', taskTitle: 'Checkout QA', projectName: 'Mobile App', customerId: 'cust-1', customerName: 'Aarav Mehta', rating: 3, opinion: 'Please fix spacing on smaller screens and re-upload.', decision: 'Rework', date: '2026-12-11' },
    ];

    const notifications = [
      { id: 'n1', role: 'admin', title: 'Work Submitted', message: 'API Integration submitted by Arjun Sharma for Admin check.', read: false, time: '10m ago' },
      { id: 'n2', role: 'employee', title: 'Rework Requested', message: 'Checkout QA returned for rework (3★ customer feedback).', read: false, time: '20m ago' },
      { id: 'n3', role: 'customer', title: 'Work Ready for Review', message: 'UI Design (Website Revamp) is ready for your approval.', read: false, time: '25m ago' },
    ];

    return { users, projects, tasks, reviews, notifications };
  };

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch {}

  const state = {
    data: saved?.data || seed(),
    userId: saved?.userId || null,
    showSplash: true,
    selectedLoginRole: null,
    showPwd: false,
    loginError: null,
    tab: 'home',
    drawer: false,
    notifOpen: false,
    rating: 4,
    selectedReviewTaskId: 'task-1',
    selectedEmpTaskId: 'task-3',
    adminUserSubtab: 'customer', // 'customer' | 'employee'
    adminModal: null, // 'customer' | 'employee' | 'project' | 'task' | { type: 'adminTask', taskId }
    reportSearch: '',
  };

  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: state.data, userId: state.userId })); } catch {} };
  const toast = (m) => {
    const el = document.getElementById('toastRoot');
    el.textContent = m;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 2600);
  };

  function renderDonut(tasks) {
    const size = 122, stroke = 17, r = (size - stroke) / 2, c = 2 * Math.PI * r, cx = size / 2;
    let cum = 0;
    const segs = STATUS_ORDER.map((st) => {
      const cnt = tasks.filter((t) => t.status === st).length;
      if (!cnt) return '';
      const f = cnt / (tasks.length || 1), d = Math.max(f * c - 1.5, 0), g = c - d, o = -cum * c;
      cum += f;
      return `<circle cx="${cx}" cy="${cx}" r="${r}" stroke="${STATUS_META[st].color}" stroke-width="${stroke}" stroke-dasharray="${d} ${g}" stroke-dashoffset="${o}" fill="none"/>`;
    }).join('');
    return `<div class="donut-wrap"><svg width="${size}" height="${size}" style="transform:rotate(-90deg)"><circle cx="${cx}" cy="${cx}" r="${r}" stroke="#EEF2F6" stroke-width="${stroke}" fill="none"/>${segs}</svg><div class="donut-center"><strong>${tasks.length}</strong><span>Tasks</span></div></div>`;
  }

  function render() {
    const root = document.getElementById('appRoot');
    const sb = document.getElementById('phoneStatusBar');
    const hi = document.getElementById('phoneHomeIndicator');
    const user = state.data.users.find((u) => u.id === state.userId);

    if (state.showSplash) {
      sb.className = 'phone-statusbar splash'; hi.className = 'phone-home-indicator on-dark';
      root.innerHTML = `<div class="splash-screen" id="skipSplash"><svg class="splash-waves" viewBox="0 0 390 844" preserveAspectRatio="none"><path d="M-20 620 C 90 545, 225 710, 410 620 L 410 860 L -20 860 Z" fill="#2563EB"/><path d="M-20 695 C 120 630, 240 770, 410 690 L 410 860 L -20 860 Z" fill="#38BDF8" opacity="0.65"/></svg><div class="splash-content">${LOGO_SVG(78)}<h1 class="splash-title">Sanctions</h1><p class="splash-tagline">Work • Assign • Review • Approve</p></div></div>`;
      document.getElementById('skipSplash').onclick = () => { state.showSplash = false; render(); };
      return;
    }

    if (!user) {
      sb.className = 'phone-statusbar light'; hi.className = 'phone-home-indicator';
      const activeRole = state.selectedLoginRole || 'admin';
      const card = PORTAL_CARDS.find((c) => c.role === activeRole) || PORTAL_CARDS[0];
      const labels = { admin: 'Admin', employee: 'Employee', customer: 'Customer' };
      root.innerHTML = `
        <div class="login-pane">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:2px;">${LOGO_SVG(30)}<strong style="font-size:21px;">Sanctions</strong></div>
          ${LAPTOP_SVG}
          <h2 style="font-size:19px;margin:4px 0 8px;">Login to Your Account</h2>
          <div class="role-tabs-grid">
            ${PORTAL_CARDS.map((c) => `
              <button type="button" class="role-tab-card ${activeRole === c.role ? 'active' : ''}" data-pick-role="${c.role}">
                <span style="font-size:18px;">${c.icon}</span>
                <span>${labels[c.role]}</span>
              </button>`).join('')}
          </div>
          <div class="input-group"><span>✉️</span><input id="lEmail" type="text" placeholder="Email / Mobile Number" /></div>
          <div class="input-group"><span>🔒</span><input id="lPwd" type="${state.showPwd ? 'text' : 'password'}" placeholder="Password" /><button type="button" id="eyeBtn" style="border:none;background:none;">${state.showPwd ? '🙈' : '👁️'}</button></div>
          ${state.loginError ? `<div style="width:100%;background:#fee2e2;color:#b91c1c;padding:7px 10px;border-radius:9px;font-size:12px;font-weight:600;margin-bottom:8px;">${state.loginError}</div>` : ''}
          <button type="button" id="lBtn" class="btn-primary">Login</button>
          <button type="button" id="forgotLink" style="margin-top:10px;border:none;background:none;color:var(--blue-600);font-size:13px;font-weight:700;">Forgot Password?</button>
          <button type="button" id="fillDemoBtn" style="margin-top:10px;width:100%;border:none;background:var(--blue-50);color:var(--blue-700);padding:7px 10px;border-radius:9px;font-size:11.5px;font-weight:600;">Tap to fill demo (${labels[activeRole]}): ${card.demo} / password123</button>
        </div>`;
      root.querySelectorAll('[data-pick-role]').forEach((b) => { b.onclick = () => { state.selectedLoginRole = b.dataset.pickRole; state.loginError = null; render(); }; });
      document.getElementById('eyeBtn').onclick = () => { state.showPwd = !state.showPwd; render(); };
      document.getElementById('forgotLink').onclick = () => toast('Demo password: password123');
      document.getElementById('fillDemoBtn').onclick = () => { document.getElementById('lEmail').value = card.demo; document.getElementById('lPwd').value = 'password123'; };
      document.getElementById('lBtn').onclick = () => {
        const idVal = document.getElementById('lEmail').value.trim().toLowerCase();
        const pwdVal = document.getElementById('lPwd').value;
        const u = state.data.users.find((x) => x.role === activeRole && (x.email.toLowerCase() === idVal || x.phone === idVal));
        if (!u) { state.loginError = `No ${activeRole} account found.`; render(); return; }
        if (u.status !== 'Active') { state.loginError = 'Account deactivated by Admin.'; render(); return; }
        if (u.password !== pwdVal) { state.loginError = 'Incorrect password.'; render(); return; }
        state.userId = u.id; state.loginError = null; state.tab = 'home'; state.notifOpen = false; save(); toast(`Welcome, ${u.name}!`); render();
      };
      return;
    }

    // AUTHENTICATED ROLE-SPECIFIC PORTALS
    sb.className = 'phone-statusbar dark'; hi.className = 'phone-home-indicator';
    const role = user.role;
    const tabs = ROLE_TABS[role];
    const unread = state.data.notifications.filter((n) => n.role === role && !n.read).length;

    let body = '';
    if (state.notifOpen) {
      const items = state.data.notifications.filter((n) => n.role === role);
      body = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <h2 style="margin:0;font-size:19px;">Notifications</h2>
          <button type="button" id="markReadBtn" style="border:none;background:none;color:var(--blue-600);font-size:12px;font-weight:700;">Mark all read</button>
        </div>
        ${items.map((n) => `<div class="card" style="${!n.read ? 'border-color:#60a5fa;background:#f5f9ff;' : ''}"><div style="display:flex;justify-content:space-between;"><strong>${n.title}</strong><span style="font-size:11px;color:var(--text-500);">${n.time}</span></div><div style="font-size:12.5px;color:var(--text-700);margin-top:4px;">${n.message}</div></div>`).join('')}`;
    } else if (role === 'admin') {
      body = renderAdminTab(user);
    } else if (role === 'employee') {
      body = renderEmployeeTab(user);
    } else {
      body = renderCustomerTab(user);
    }

    root.innerHTML = `
      <header class="navy-header">
        <button type="button" id="mBtn" class="icon-btn" style="font-size:20px;">${state.notifOpen ? '←' : '☰'}</button>
        <div style="display:flex;align-items:center;gap:8px;">${LOGO_SVG(24)}<strong style="font-size:17px;">Sanctions</strong><span style="font-size:10px;background:rgba(56,189,248,0.2);color:#93c5fd;padding:2px 7px;border-radius:999px;font-weight:700;text-transform:uppercase;">${role}</span></div>
        <button type="button" id="bBtn" class="icon-btn" style="font-size:18px;">🔔${unread > 0 ? '<span class="bell-dot"></span>' : ''}</button>
      </header>
      <div class="app-body">${body}</div>
      <nav class="bottom-nav">
        ${tabs.map(([k, i, l]) => `<button type="button" class="bottom-tab ${!state.notifOpen && state.tab === k ? 'active' : ''}" data-t="${k}"><span>${i}</span><span>${l}</span></button>`).join('')}
      </nav>
      ${state.drawer ? `<div class="drawer-overlay" id="dOv"><div class="drawer-panel" onclick="event.stopPropagation()"><div style="background:var(--navy-900);color:#fff;padding:22px 16px;"><strong>Sanctions</strong><div style="font-size:12px;color:#93c5fd;margin-top:4px;">${user.name} (${role.toUpperCase()})</div></div><div style="padding:14px;display:flex;flex-direction:column;gap:8px;">${(role === 'admin' ? ADMIN_DRAWER_ITEMS : tabs).map(([k, i, l]) => `<button type="button" class="chip" data-t="${k}">${i} ${l}</button>`).join('')}<button type="button" class="chip" id="dLogout" style="color:#DC2626;border-color:#FCA5A5;margin-top:8px;">🚪 Logout</button></div></div></div>` : ''}
      ${renderAdminModal()}`;

    bindEvents(user);
  }

  /* ==================== 1. ADMIN PORTAL (Section 4.1) ==================== */
  function renderAdminTab(user) {
    const customers = state.data.users.filter((u) => u.role === 'customer');
    const employees = state.data.users.filter((u) => u.role === 'employee');
    const tasks = state.data.tasks;

    if (state.tab === 'home') {
      const pendingCheck = tasks.filter((t) => t.status === 'Submitted').length;
      const pendingScope = tasks.filter((t) => t.scope.status === 'Submitted').length;
      const recent = [tasks[2], tasks[1], tasks[0]].filter(Boolean);
      return `
        <h2 style="margin:0;font-size:21px;">Hello, ${user.name} 👋</h2>
        <p style="margin:2px 0 12px;font-size:12.5px;color:var(--text-500);">Admin Platform Overview</p>
        <div class="kpi-grid">
          <div class="kpi-card" data-t="users" style="cursor:pointer;"><div class="kpi-icon" style="background:#EFF6FF;">👥</div><div><div style="font-size:11.5px;color:var(--text-500);">Customers</div><strong style="font-size:20px;">${customers.length}</strong></div></div>
          <div class="kpi-card" data-t="users" style="cursor:pointer;"><div class="kpi-icon" style="background:#E0F2FE;">👤</div><div><div style="font-size:11.5px;color:var(--text-500);">Employees</div><strong style="font-size:20px;">${employees.length}</strong></div></div>
          <div class="kpi-card" data-t="projects" style="cursor:pointer;"><div class="kpi-icon" style="background:#DBEAFE;">🗂️</div><div><div style="font-size:11.5px;color:var(--text-500);">Projects</div><strong style="font-size:20px;">${state.data.projects.length}</strong></div></div>
          <div class="kpi-card" data-t="projects" style="cursor:pointer;"><div class="kpi-icon" style="background:#EFF6FF;">☑️</div><div><div style="font-size:11.5px;color:var(--text-500);">Tasks</div><strong style="font-size:20px;">${tasks.length}</strong></div></div>
        </div>
        <div class="card" style="background:#eff6ff;border-color:#bfdbfe;padding:11px 13px;">
          <strong style="font-size:12.5px;color:#1d4ed8;">Admin Action Queue</strong>
          <div style="font-size:12px;color:#1e40af;margin-top:3px;">• ${pendingCheck} Submitted work awaiting Customer dispatch<br>• ${pendingScope} Scope of Work awaiting approval</div>
        </div>
        <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><strong>Task Status</strong><button type="button" id="proDlChartBtn" class="btn-pro-dl">⬇ Download <span class="pro-badge">PRO</span></button></div><div class="donut-row">${renderDonut(tasks)}<div class="legend-list">${STATUS_ORDER.map((st) => `<div class="legend-item"><span><span style="display:inline-block;width:8px;height:8px;border-radius:999px;background:${STATUS_META[st].color};margin-right:6px;"></span>${st}</span><strong>${tasks.filter((t) => t.status === st).length}</strong></div>`).join('')}</div></div></div>
        <div class="card"><div style="display:flex;justify-content:space-between;margin-bottom:8px;"><strong>Recent Tasks</strong><span data-t="tasks" style="font-size:12px;color:var(--blue-600);font-weight:700;cursor:pointer;">View All</span></div>${recent.map((t) => `<div class="task-row" data-admin-task="${t.id}"><span>📄</span><div style="flex:1;"><strong>${t.title}</strong><div style="font-size:11px;color:var(--text-500);">${state.data.projects.find((p) => p.id === t.projectId)?.name || ''}</div></div><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>`).join('')}</div>`;
    }

    if (state.tab === 'users') {
      const list = state.adminUserSubtab === 'customer' ? customers : employees;
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h2 style="margin:0;font-size:19px;">Manage Users</h2>
          <button type="button" id="addAccountBtn" class="chip" style="background:var(--blue-600);color:#fff;border-color:var(--blue-600);">+ Add ${state.adminUserSubtab === 'customer' ? 'Customer' : 'Employee'}</button>
        </div>
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <button type="button" class="chip" data-user-sub="customer" style="flex:1;text-align:center;${state.adminUserSubtab === 'customer' ? 'background:var(--blue-600);color:#fff;' : ''}">Customers (${customers.length})</button>
          <button type="button" class="chip" data-user-sub="employee" style="flex:1;text-align:center;${state.adminUserSubtab === 'employee' ? 'background:var(--blue-600);color:#fff;' : ''}">Employees (${employees.length})</button>
        </div>
        ${list.slice(0, 12).map((u) => `
          <div class="card" style="padding:11px;margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;"><strong>${u.name}</strong><span class="status-pill ${u.status === 'Active' ? 'st-Approved' : 'st-Rework'}">${u.status}</span></div>
            <div style="font-size:11.5px;color:var(--text-500);margin:3px 0 8px;">${u.company || u.designation || ''} • ${u.email}</div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="chip" data-toggle-u="${u.id}">${u.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
              <button type="button" class="chip" data-del-u="${u.id}" style="color:#DC2626;border-color:#FCA5A5;">Delete</button>
            </div>
          </div>`).join('')}`;
    }

    if (state.tab === 'projects' || state.tab === 'tasks') {
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h2 style="margin:0;font-size:19px;">Projects & Tasks</h2>
          <div style="display:flex;gap:6px;">
            <button type="button" id="newProjBtn" class="chip">+ Project</button>
            <button type="button" id="newTaskBtn" class="chip" style="background:var(--blue-600);color:#fff;border-color:var(--blue-600);">+ Assign Task</button>
          </div>
        </div>
        <div style="font-size:12px;font-weight:700;color:var(--text-500);margin-bottom:6px;">Tap any task to approve Scope or dispatch to Customer:</div>
        ${tasks.slice(0, 14).map((t) => `
          <div class="task-row" data-admin-task="${t.id}">
            <span>☑️</span>
            <div style="flex:1;min-width:0;">
              <strong style="font-size:13.5px;">${t.title}</strong>
              <div style="font-size:11px;color:var(--text-500);">${state.data.projects.find((p) => p.id === t.projectId)?.name || ''} • Scope: ${t.scope.status} • ${t.priority}</div>
            </div>
            <span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span>
          </div>`).join('')}`;
    }

    if (state.tab === 'reports') {
      return `
        <h2 style="margin:0 0 10px;font-size:19px;">Admin Reports & Reviews</h2>
        <div class="input-group" style="height:38px;"><span>🔍</span><input id="repSearch" value="${state.reportSearch}" placeholder="Filter customer reviews..." /></div>
        <div class="card">
          <strong style="display:block;margin-bottom:8px;">Customer Reviews & Opinions</strong>
          ${state.data.reviews.filter((r) => !state.reportSearch || r.taskTitle.toLowerCase().includes(state.reportSearch.toLowerCase())).map((r) => `
            <div style="padding:9px;background:#f8fafc;border-radius:10px;border:1px solid var(--border);margin-bottom:7px;">
              <div style="display:flex;justify-content:space-between;"><strong>${r.taskTitle}</strong><span style="color:#F59E0B;">${'★'.repeat(r.rating)}</span></div>
              <div style="font-size:12px;color:var(--text-700);margin:3px 0;">"${r.opinion}"</div>
              <div style="font-size:11px;color:var(--text-500);">${r.customerName} • ${r.decision}</div>
            </div>`).join('')}
        </div>
        <div class="card">
          <strong style="display:block;margin-bottom:6px;">Status Summary</strong>
          ${STATUS_ORDER.map((st) => `<div class="legend-item" style="padding:3px 0;"><span>${st}</span><strong>${tasks.filter((t) => t.status === st).length}</strong></div>`).join('')}
        </div>`;
    }

    return renderProfileCard(user);
  }

  /* ==================== 2. EMPLOYEE PORTAL (Section 4.2) ==================== */
  function renderEmployeeTab(user) {
    const myTasks = state.data.tasks.filter((t) => t.assigneeIds.includes(user.id));

    if (state.tab === 'home') {
      return `
        <h2 style="margin:0;font-size:21px;">Hello, ${user.name} 👋</h2>
        <p style="margin:2px 0 12px;font-size:12.5px;color:var(--text-500);">Employee Workspace • Assigned Tasks</p>
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-icon" style="background:#EFF6FF;">📋</div><div><div style="font-size:11.5px;color:var(--text-500);">Assigned</div><strong style="font-size:20px;">${myTasks.filter((t) => t.status === 'Assigned').length}</strong></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#E0F2FE;">⏱️</div><div><div style="font-size:11.5px;color:var(--text-500);">In Progress</div><strong style="font-size:20px;">${myTasks.filter((t) => t.status === 'In Progress').length}</strong></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#D1FAE5;">📤</div><div><div style="font-size:11.5px;color:var(--text-500);">Submitted</div><strong style="font-size:20px;">${myTasks.filter((t) => t.status === 'Submitted' || t.status === 'Under Review').length}</strong></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#FEE2E2;">🔄</div><div><div style="font-size:11.5px;color:var(--text-500);">Rework</div><strong style="font-size:20px;">${myTasks.filter((t) => t.status === 'Rework').length}</strong></div></div>
        </div>
        <div class="card">
          <strong style="display:block;margin-bottom:8px;">My Assigned Tasks (${myTasks.length})</strong>
          ${myTasks.map((t) => `
            <div class="task-row" data-emp-open="${t.id}">
              <span>🛠️</span>
              <div style="flex:1;min-width:0;">
                <strong>${t.title}</strong>
                <div style="font-size:11px;color:var(--text-500);">Priority: ${t.priority} • Due: ${t.dueDate} • ${t.progress}%</div>
              </div>
              <span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span>
            </div>`).join('')}
        </div>`;
    }

    if (state.tab === 'scope') {
      const sel = myTasks.find((t) => t.id === state.selectedEmpTaskId) || myTasks[0];
      return `
        <h2 style="margin:0 0 4px;font-size:19px;">Scope of Work</h2>
        <p style="margin:0 0 10px;font-size:12px;color:var(--text-500);">Submit or revise Scope of Work for your assigned tasks</p>
        <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;">
          ${myTasks.map((t) => `<button type="button" class="chip" data-pick-emp-task="${t.id}" style="white-space:nowrap;${sel?.id === t.id ? 'background:var(--blue-600);color:#fff;' : ''}">${t.title}</button>`).join('')}
        </div>
        ${sel ? `
          <div class="card">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><strong>${sel.title}</strong><span class="status-pill st-Assigned">${sel.scope.status}</span></div>
            <label style="font-size:11.5px;font-weight:700;color:var(--text-500);">Scope Summary</label>
            <textarea id="empScopeSum" class="textarea-box" style="min-height:68px;margin:4px 0 8px;" placeholder="Define work scope & approach...">${sel.scope.summary || ''}</textarea>
            <label style="font-size:11.5px;font-weight:700;color:var(--text-500);">Deliverables</label>
            <div class="input-group" style="height:40px;margin-top:4px;"><input id="empScopeDel" value="${sel.scope.deliverables || ''}" placeholder="e.g. UI PDF, ZIP, API docs" /></div>
            <button type="button" id="submitScopeBtn" class="btn-primary">Submit Scope to Admin</button>
          </div>` : ''}`;
    }

    if (state.tab === 'submit') {
      const sel = myTasks.find((t) => t.id === state.selectedEmpTaskId) || myTasks[0];
      return `
        <h2 style="margin:0 0 4px;font-size:19px;">Progress & Submit Work</h2>
        <p style="margin:0 0 10px;font-size:12px;color:var(--text-500);">Update progress, attach files & submit completed work</p>
        <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;">
          ${myTasks.map((t) => `<button type="button" class="chip" data-pick-emp-task="${t.id}" style="white-space:nowrap;${sel?.id === t.id ? 'background:var(--blue-600);color:#fff;' : ''}">${t.title}</button>`).join('')}
        </div>
        ${sel ? `
          <div class="card">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><strong>${sel.title}</strong><span class="status-pill ${STATUS_META[sel.status].cls}">${sel.status}</span></div>
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;">Update Progress: ${sel.progress}%</div>
            <div style="display:flex;gap:6px;margin-bottom:10px;">
              ${[25, 50, 75, 100].map((p) => `<button type="button" class="chip" data-set-prog="${p}" style="flex:1;text-align:center;${sel.progress === p ? 'background:var(--blue-600);color:#fff;' : ''}">${p}%</button>`).join('')}
            </div>
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;">Attachments (${sel.attachments.length})</div>
            ${sel.attachments.map((a) => `<div style="font-size:12px;color:var(--text-700);margin-bottom:4px;">📎 ${a.name} (${a.size})</div>`).join('')}
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
              <button type="button" id="empAttachBtn" class="btn-outline">+ Attach Deliverable File</button>
              <button type="button" id="empSubmitWorkBtn" class="btn-primary">📤 Submit Completed Work</button>
            </div>
          </div>` : ''}`;
    }

    if (state.tab === 'feedback') {
      const reworkTasks = myTasks.filter((t) => t.status === 'Rework' || t.adminRemarks);
      return `
        <h2 style="margin:0 0 10px;font-size:19px;">Remarks & Rework</h2>
        ${reworkTasks.map((t) => `
          <div class="card" style="${t.status === 'Rework' ? 'border-color:#fca5a5;background:#fff5f5;' : ''}">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><strong>${t.title}</strong><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>
            <div style="font-size:12.5px;color:var(--text-700);margin-bottom:8px;">${t.adminRemarks || t.scope.adminRemarks}</div>
            ${t.status === 'Rework' ? `<button type="button" class="chip" data-emp-rework="${t.id}" style="background:var(--blue-600);color:#fff;">Handle Rework →</button>` : ''}
          </div>`).join('')}
        <div class="card">
          <strong style="display:block;margin-bottom:6px;">Customer Feedback</strong>
          ${state.data.reviews.map((r) => `<div style="font-size:12px;padding:6px 0;border-bottom:1px solid var(--border);"><strong>${r.taskTitle}</strong> (${'★'.repeat(r.rating)}) — "${r.opinion}"</div>`).join('')}
        </div>`;
    }

    return renderProfileCard(user);
  }

  /* ==================== 3. CUSTOMER PORTAL (Section 4.3) ==================== */
  function renderCustomerTab(user) {
    const myProjects = state.data.projects.filter((p) => p.customerId === user.id);
    const myTasks = state.data.tasks.filter((t) => t.customerId === user.id);
    const readyToReview = myTasks.filter((t) => t.status === 'Under Review');
    const myReviews = state.data.reviews.filter((r) => r.customerId === user.id);

    if (state.tab === 'home') {
      return `
        <h2 style="margin:0;font-size:21px;">Hello, ${user.name} 👋</h2>
        <p style="margin:2px 0 12px;font-size:12.5px;color:var(--text-500);">Customer Portal • ${user.company || 'Client Account'}</p>
        <div class="kpi-grid">
          <div class="kpi-card" data-t="projects" style="cursor:pointer;"><div class="kpi-icon" style="background:#EFF6FF;">🗂️</div><div><div style="font-size:11.5px;color:var(--text-500);">My Projects</div><strong style="font-size:20px;">${myProjects.length}</strong></div></div>
          <div class="kpi-card" data-t="review" style="cursor:pointer;"><div class="kpi-icon" style="background:#FEF3C7;">⭐</div><div><div style="font-size:11.5px;color:var(--text-500);">To Review</div><strong style="font-size:20px;">${readyToReview.length}</strong></div></div>
          <div class="kpi-card" data-t="history" style="cursor:pointer;"><div class="kpi-icon" style="background:#DCFCE7;">✅</div><div><div style="font-size:11.5px;color:var(--text-500);">Approved</div><strong style="font-size:20px;">${myTasks.filter((t) => t.status === 'Approved').length}</strong></div></div>
          <div class="kpi-card" data-t="history" style="cursor:pointer;"><div class="kpi-icon" style="background:#FEE2E2;">🔄</div><div><div style="font-size:11.5px;color:var(--text-500);">Rework</div><strong style="font-size:20px;">${myTasks.filter((t) => t.status === 'Rework').length}</strong></div></div>
        </div>
        <div class="card">
          <strong style="display:block;margin-bottom:8px;">Ready for Your Review (${readyToReview.length})</strong>
          ${readyToReview.length === 0
            ? `<div style="font-size:12.5px;color:var(--text-500);">No pending work awaiting review right now.</div>`
            : readyToReview.map((t) => `
              <div class="task-row" data-cust-review="${t.id}">
                <span>⭐</span>
                <div style="flex:1;"><strong>${t.title}</strong><div style="font-size:11px;color:var(--text-500);">${state.data.projects.find((p) => p.id === t.projectId)?.name || ''}</div></div>
                <span class="status-pill st-UnderReview">Review →</span>
              </div>`).join('')}
        </div>`;
    }

    if (state.tab === 'projects' || state.tab === 'tasks') {
      return `
        <h2 style="margin:0 0 10px;font-size:19px;">My Projects (${myProjects.length})</h2>
        ${myProjects.map((p) => {
          const pTasks = myTasks.filter((t) => t.projectId === p.id);
          return `
            <div class="card">
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><strong>${p.name}</strong><span class="status-pill st-Approved">${p.status}</span></div>
              <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">Deadline: ${p.deadline} • ${pTasks.length} Tasks</div>
              ${pTasks.map((t) => `<div class="task-row" data-cust-review="${t.id}" style="margin-bottom:6px;"><span>📄</span><div style="flex:1;"><strong>${t.title}</strong></div><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>`).join('')}
            </div>`;
        }).join('')}`;
    }

    if (state.tab === 'review') {
      const t = myTasks.find((x) => x.id === state.selectedReviewTaskId) || readyToReview[0] || myTasks[0];
      if (!t) return `<div class="card">No tasks available to review.</div>`;
      const pName = state.data.projects.find((p) => p.id === t.projectId)?.name || 'Website Revamp';
      return `
        <h2 style="margin:0 0 10px;font-size:20px;">Review Task</h2>
        <div class="card">
          <div style="display:flex;gap:12px;">
            <div style="width:44px;height:44px;border-radius:12px;background:#eff6ff;display:flex;align-items:center;justify-content:center;font-size:20px;">📁</div>
            <div><strong style="font-size:16px;">${t.title}</strong><div style="font-size:12.5px;color:var(--text-500);margin:2px 0 8px;">Project: ${pName}</div><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>
          </div>
        </div>
        <h3 style="margin:0 0 8px;font-size:15px;">Work Submitted</h3>
        ${t.attachments.length === 0 ? `<div class="card" style="font-size:12.5px;color:var(--text-500);">No attachments yet.</div>` : t.attachments.map((a) => `<div class="file-row" data-dl="${a.name}"><span>📄</span><div style="flex:1;"><strong>${a.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${a.size}</div></div><span style="color:var(--blue-600);">⬇</span></div>`).join('')}
        <div class="card">
          <strong>Your Review</strong>
          <div class="stars-row">${[1,2,3,4,5].map((n) => `<button type="button" class="star-btn" data-st="${n}" style="color:${n <= state.rating ? '#F59E0B' : '#CBD5E1'};">★</button>`).join('')}</div>
          <textarea id="revTxt" class="textarea-box" placeholder="Share your opinion or feedback..."></textarea>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
            <button type="button" id="appWork" class="btn-primary">✓ Approve Work</button>
            <button type="button" id="reqChg" class="btn-outline">↻ Request Changes</button>
          </div>
        </div>`;
    }

    if (state.tab === 'history') {
      return `
        <h2 style="margin:0 0 10px;font-size:19px;">Past Review History</h2>
        ${myReviews.map((r) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;"><strong>${r.taskTitle}</strong><span style="color:#F59E0B;">${'★'.repeat(r.rating)}</span></div>
            <div style="font-size:12.5px;color:var(--text-700);margin:4px 0;">"${r.opinion}"</div>
            <div style="font-size:11px;color:var(--text-500);">${r.projectName} • ${r.decision} • ${r.date || 'Today'}</div>
          </div>`).join('')}`;
    }

    return renderProfileCard(user);
  }

  function renderProfileCard(user) {
    return `
      <h2 style="margin:0 0 10px;font-size:19px;">My Profile</h2>
      <div class="card">
        <strong style="font-size:16px;">${user.name}</strong>
        <div style="font-size:12px;color:var(--text-500);margin:4px 0 12px;">${user.role.toUpperCase()} • ${user.email}</div>
        <div style="background:var(--blue-50);color:var(--blue-700);padding:8px 10px;border-radius:10px;font-size:12px;margin-bottom:12px;">React Native + Expo OTA (production v1.0.0)</div>
        <button type="button" id="appLogout" class="btn-outline" style="border-color:#EF4444;color:#EF4444;">Logout</button>
      </div>`;
  }

  function renderAdminModal() {
    const m = state.adminModal;
    if (!m) return '';
    if (typeof m === 'object' && m.type === 'adminTask') {
      const t = state.data.tasks.find((x) => x.id === m.taskId);
      if (!t) return '';
      return `
        <div class="modal-overlay" id="mOv"><div style="background:#fff;width:100%;margin:auto 16px;border-radius:18px;padding:16px;" onclick="event.stopPropagation()">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong>${t.title}</strong><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>
          <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">Scope Status: <strong>${t.scope.status}</strong> • Priority: ${t.priority}</div>
          <div style="font-size:12.5px;color:var(--text-700);margin-bottom:12px;">${t.scope.summary || 'Employee has not submitted scope yet.'}</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${t.scope.status === 'Submitted' ? `<button type="button" id="admApproveScope" class="btn-primary">Approve Scope of Work</button>` : ''}
            ${t.status === 'Submitted' ? `<button type="button" id="admSendCust" class="btn-primary">Send to Customer Review</button><button type="button" id="admReqRework" class="btn-outline">Return for Rework</button>` : ''}
            <button type="button" id="mClose" class="btn-outline" style="border-color:#cbd5e1;color:#475569;">Close</button>
          </div>
        </div></div>`;
    }
    const title = m === 'customer' ? 'Create Customer' : m === 'employee' ? 'Create Employee' : m === 'project' ? 'New Project' : 'Assign New Task';
    return `
      <div class="modal-overlay" id="mOv"><div style="background:#fff;width:100%;margin:auto 16px;border-radius:18px;padding:16px;" onclick="event.stopPropagation()">
        <h3 style="margin:0 0 10px;">${title}</h3>
        <div class="input-group"><input id="mf1" placeholder="${m === 'project' ? 'Project Name' : m === 'task' ? 'Task Title' : 'Full Name'}" /></div>
        <div class="input-group"><input id="mf2" placeholder="${m === 'project' || m === 'task' ? 'Description' : 'Email Address'}" /></div>
        ${m === 'customer' || m === 'employee' ? `<div class="input-group"><input id="mf3" value="password123" placeholder="Password" /></div>` : ''}
        <div style="display:flex;gap:8px;"><button type="button" id="mClose" class="btn-outline">Cancel</button><button type="button" id="mSave" class="btn-primary">Save</button></div>
      </div></div>`;
  }

  function bindEvents(user) {
    document.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { state.tab = b.dataset.t; state.notifOpen = false; state.drawer = false; render(); }; });
    if (document.getElementById('mBtn')) document.getElementById('mBtn').onclick = () => { if (state.notifOpen) state.notifOpen = false; else state.drawer = true; render(); };
    if (document.getElementById('dOv')) document.getElementById('dOv').onclick = () => { state.drawer = false; render(); };
    if (document.getElementById('bBtn')) document.getElementById('bBtn').onclick = () => { state.notifOpen = !state.notifOpen; render(); };
    if (document.getElementById('markReadBtn')) document.getElementById('markReadBtn').onclick = () => { state.data.notifications.filter((n) => n.role === user.role).forEach((n) => { n.read = true; }); save(); render(); };
    const out = () => { state.userId = null; state.selectedLoginRole = null; state.drawer = false; save(); toast('Signed out'); render(); };
    if (document.getElementById('appLogout')) document.getElementById('appLogout').onclick = out;
    if (document.getElementById('dLogout')) document.getElementById('dLogout').onclick = out;

    // Admin bindings
    if (document.getElementById('proDlChartBtn')) document.getElementById('proDlChartBtn').onclick = () => {
      const tasks = state.data.tasks;
      const canvas = document.createElement('canvas');
      canvas.width = 720; canvas.height = 400;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 20px sans-serif';
      ctx.fillText('Sanctions — Task Status (PRO)', 28, 38);
      const cx = 160, cy = 225, r = 90, lw = 26;
      let start = -Math.PI / 2;
      STATUS_ORDER.forEach((st) => {
        const cnt = tasks.filter((t) => t.status === st).length;
        if (!cnt) return;
        const slice = (cnt / (tasks.length || 1)) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(cx, cy, r, start, start + slice - 0.03);
        ctx.strokeStyle = STATUS_META[st].color; ctx.lineWidth = lw; ctx.stroke();
        start += slice;
      });
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(tasks.length), cx, cy + 6);
      ctx.fillStyle = '#64748b'; ctx.font = '13px sans-serif';
      ctx.fillText('Tasks', cx, cy + 26);
      ctx.textAlign = 'left';
      STATUS_ORDER.forEach((st, idx) => {
        const y = 125 + idx * 40;
        const cnt = tasks.filter((t) => t.status === st).length;
        ctx.fillStyle = STATUS_META[st].color; ctx.beginPath(); ctx.arc(340, y - 5, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#334155'; ctx.font = '600 15px sans-serif'; ctx.fillText(st, 358, y);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 15px sans-serif'; ctx.fillText(String(cnt), 620, y);
      });
      const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = 'sanctions-task-status-pro.png'; a.click();
      toast('Downloaded Task Status Chart (PNG)');
    };
    document.querySelectorAll('[data-user-sub]').forEach((b) => { b.onclick = () => { state.adminUserSubtab = b.dataset.userSub; render(); }; });
    if (document.getElementById('addAccountBtn')) document.getElementById('addAccountBtn').onclick = () => { state.adminModal = state.adminUserSubtab; render(); };
    if (document.getElementById('newProjBtn')) document.getElementById('newProjBtn').onclick = () => { state.adminModal = 'project'; render(); };
    if (document.getElementById('newTaskBtn')) document.getElementById('newTaskBtn').onclick = () => { state.adminModal = 'task'; render(); };
    document.querySelectorAll('[data-toggle-u]').forEach((b) => { b.onclick = () => { const u = state.data.users.find((x) => x.id === b.dataset.toggleU); if (u) { u.status = u.status === 'Active' ? 'Inactive' : 'Active'; save(); toast(`${u.name}: ${u.status}`); render(); } }; });
    document.querySelectorAll('[data-del-u]').forEach((b) => { b.onclick = () => { state.data.users = state.data.users.filter((x) => x.id !== b.dataset.delU); save(); toast('Account deleted'); render(); }; });
    document.querySelectorAll('[data-admin-task]').forEach((el) => { el.onclick = () => { state.adminModal = { type: 'adminTask', taskId: el.dataset.adminTask }; render(); }; });
    if (document.getElementById('repSearch')) document.getElementById('repSearch').oninput = (e) => { state.reportSearch = e.target.value; render(); };

    // Admin modal actions
    if (document.getElementById('mOv')) document.getElementById('mOv').onclick = () => { state.adminModal = null; render(); };
    if (document.getElementById('mClose')) document.getElementById('mClose').onclick = () => { state.adminModal = null; render(); };
    if (document.getElementById('admApproveScope')) document.getElementById('admApproveScope').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.adminModal.taskId); if (t) { t.scope.status = 'Approved'; t.status = 'In Progress'; save(); toast('Scope Approved!'); state.adminModal = null; render(); } };
    if (document.getElementById('admSendCust')) document.getElementById('admSendCust').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.adminModal.taskId); if (t) { t.status = 'Under Review'; save(); toast('Sent to Customer Review!'); state.adminModal = null; render(); } };
    if (document.getElementById('admReqRework')) document.getElementById('admReqRework').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.adminModal.taskId); if (t) { t.status = 'Rework'; save(); toast('Returned to Employee for Rework'); state.adminModal = null; render(); } };
    if (document.getElementById('mSave')) document.getElementById('mSave').onclick = () => {
      const v1 = document.getElementById('mf1').value.trim(), v2 = document.getElementById('mf2').value.trim();
      if (!v1) return toast('Enter required field');
      const m = state.adminModal;
      if (m === 'customer' || m === 'employee') {
        const pw = document.getElementById('mf3').value || 'password123';
        state.data.users.unshift({ id: `${m}-${Date.now()}`, name: v1, email: v2 || `${v1.toLowerCase().replace(/\s+/g, '')}@mail.com`, phone: '9800000000', password: pw, role: m, status: 'Active', company: 'Client', designation: 'Staff' });
        toast(`${m === 'customer' ? 'Customer' : 'Employee'} created!`);
      } else if (m === 'project') {
        state.data.projects.unshift({ id: `proj-${Date.now()}`, name: v1, description: v2 || v1, customerId: 'cust-1', status: 'Active', deadline: '2027-01-30' });
        toast('Project created!');
      } else if (m === 'task') {
        state.data.tasks.unshift({ id: `task-${Date.now()}`, title: v1, description: v2 || v1, projectId: 'proj-1', customerId: 'cust-1', assigneeIds: ['emp-1'], priority: 'High', dueDate: '2026-12-30', status: 'Assigned', progress: 0, scope: { summary: '', deliverables: '', estimatedHours: 8, status: 'Not Submitted' }, attachments: [], notes: [] });
        toast('Task assigned to Employee!');
      }
      state.adminModal = null; save(); render();
    };

    // Employee bindings
    document.querySelectorAll('[data-emp-open]').forEach((el) => { el.onclick = () => { state.selectedEmpTaskId = el.dataset.empOpen; state.tab = 'submit'; render(); }; });
    document.querySelectorAll('[data-emp-rework]').forEach((el) => { el.onclick = () => { state.selectedEmpTaskId = el.dataset.empRework; state.tab = 'submit'; render(); }; });
    document.querySelectorAll('[data-pick-emp-task]').forEach((el) => { el.onclick = () => { state.selectedEmpTaskId = el.dataset.pickEmpTask; render(); }; });
    if (document.getElementById('submitScopeBtn')) document.getElementById('submitScopeBtn').onclick = () => {
      const t = state.data.tasks.find((x) => x.id === state.selectedEmpTaskId);
      if (t) { t.scope.summary = document.getElementById('empScopeSum').value; t.scope.deliverables = document.getElementById('empScopeDel').value; t.scope.status = 'Submitted'; save(); toast('Scope of Work submitted to Admin!'); render(); }
    };
    document.querySelectorAll('[data-set-prog]').forEach((b) => { b.onclick = () => { const t = state.data.tasks.find((x) => x.id === state.selectedEmpTaskId); if (t) { t.progress = Number(b.dataset.setProg); t.status = 'In Progress'; save(); toast(`Progress updated to ${t.progress}%`); render(); } }; });
    if (document.getElementById('empAttachBtn')) document.getElementById('empAttachBtn').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.selectedEmpTaskId); if (t) { t.attachments.push({ name: `Deliverable_v${t.attachments.length + 1}.pdf`, size: '2.4 MB', type: 'pdf' }); save(); toast('Deliverable attached!'); render(); } };
    if (document.getElementById('empSubmitWorkBtn')) document.getElementById('empSubmitWorkBtn').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.selectedEmpTaskId); if (t) { t.status = 'Submitted'; t.progress = 100; save(); toast('Work submitted to Admin for check!'); render(); } };

    // Customer bindings
    document.querySelectorAll('[data-cust-review]').forEach((el) => { el.onclick = () => { state.selectedReviewTaskId = el.dataset.custReview; state.tab = 'review'; render(); }; });
    document.querySelectorAll('[data-dl]').forEach((el) => { el.onclick = () => toast(`Downloaded ${el.dataset.dl}`); });
    document.querySelectorAll('[data-st]').forEach((el) => { el.onclick = () => { state.rating = Number(el.dataset.st); render(); }; });
    const custDecision = (dec) => {
      const t = state.data.tasks.find((x) => x.id === state.selectedReviewTaskId) || state.data.tasks[0];
      if (!t) return;
      const op = document.getElementById('revTxt').value.trim() || (dec === 'Approved' ? 'Approved!' : 'Changes requested.');
      t.status = dec;
      state.data.reviews.unshift({ id: `rev-${Date.now()}`, taskId: t.id, taskTitle: t.title, projectName: state.data.projects.find((p) => p.id === t.projectId)?.name || 'Project', customerId: user.id, customerName: user.name, rating: state.rating, opinion: op, decision: dec, date: 'Today' });
      save(); toast(dec === 'Approved' ? 'Work Approved & Closed!' : 'Change Request Sent!'); state.tab = 'history'; render();
    };
    if (document.getElementById('appWork')) document.getElementById('appWork').onclick = () => custDecision('Approved');
    if (document.getElementById('reqChg')) document.getElementById('reqChg').onclick = () => custDecision('Rework');
  }

  function fitPhoneFrame() {
    const bezel = document.getElementById('phoneBezel');
    if (!bezel) return;
    if (window.innerWidth < 768) { bezel.style.transform = ''; return; }
    const scale = Math.min(1, (window.innerHeight - 24) / 800, (window.innerWidth - 24) / 392);
    bezel.style.transform = `scale(${scale.toFixed(4)})`;
  }
  window.addEventListener('resize', fitPhoneFrame);
  fitPhoneFrame();

  render();
  setTimeout(() => { if (state.showSplash) { state.showSplash = false; render(); } }, 1200);
})();
