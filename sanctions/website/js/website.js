(function () {
  const STORAGE_KEY = 'sanctions_website_v3';

  const LOGO_SVG = (size = 32) => `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">
      <path d="M32 6L52 16.5V25L32 14.5L21 20.5L38 29.5L12 16.5L32 6Z" fill="#38BDF8"/>
      <path d="M12 16.5L43 32.5L52 27.5V36.5L32 47L12 36.5V27.5L23 33.2L12 27.5V16.5Z" fill="#2563EB"/>
      <path d="M52 36.5V47.5L32 58L12 47.5V39L32 49.5L43 43.5L28 35.8L52 36.5Z" fill="#1D4ED8"/>
    </svg>`;

  const LAPTOP_SVG = `
    <svg width="210" height="128" viewBox="0 0 240 148" fill="none">
      <circle cx="120" cy="76" r="56" fill="#E8F1FF"/>
      <path d="M188 112 C188 94, 204 82, 210 72 C202 88, 198 102, 196 112 Z" fill="#93C5FD"/>
      <path d="M196 112 C198 98, 212 92, 222 88 C212 100, 206 106, 202 112 Z" fill="#3B82F6"/>
      <rect x="62" y="28" width="116" height="76" rx="8" fill="#1E3A8A"/>
      <rect x="68" y="34" width="104" height="64" rx="4" fill="#FFF"/>
      <rect x="78" y="44" width="12" height="12" rx="3" fill="#2563EB"/>
      <path d="M81 50L83.5 52.5L87.5 47.5" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="96" y="47" width="60" height="6" rx="3" fill="#CBD5E1"/>
      <rect x="78" y="62" width="12" height="12" rx="3" fill="#2563EB"/>
      <path d="M81 68L83.5 70.5L87.5 65.5" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="96" y="65" width="48" height="6" rx="3" fill="#CBD5E1"/>
      <rect x="78" y="80" width="12" height="12" rx="3" fill="#DBEAFE"/>
      <path d="M81 86L83.5 88.5L87.5 83.5" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="96" y="83" width="54" height="6" rx="3" fill="#E2E8F0"/>
      <path d="M44 106H196L186 116H54L44 106Z" fill="#1D4ED8"/>
      <rect x="104" y="106" width="32" height="4" rx="2" fill="#93C5FD"/>
    </svg>`;

  const CUSTOMER_HERO_SVG = `
    <svg width="94" height="78" viewBox="0 0 110 90" fill="none">
      <circle cx="58" cy="45" r="38" fill="#DBEAFE"/>
      <circle cx="58" cy="28" r="11" fill="#FDBA74"/>
      <path d="M47 26C47 19 52 15 58 15C64 15 69 19 69 26C65 23 51 23 47 26Z" fill="#1E293B"/>
      <path d="M40 62C40 49 48 42 58 42C68 42 76 49 76 62H40Z" fill="#2563EB"/>
      <rect x="28" y="54" width="54" height="26" rx="4" fill="#1E3A8A"/>
      <rect x="31" y="57" width="48" height="20" rx="2" fill="#93C5FD"/>
      <circle cx="55" cy="67" r="3" fill="#1E3A8A"/>
    </svg>`;

  const STATUS_META = {
    'Assigned': { cls: 'st-Assigned', color: '#2563EB', label: 'Assigned' },
    'In Progress': { cls: 'st-InProgress', color: '#3B82F6', label: 'In Progress' },
    'Submitted': { cls: 'st-Submitted', color: '#14B8A6', label: 'Submitted' },
    'Under Review': { cls: 'st-UnderReview', color: '#FBBF24', label: 'Under Review' },
    'Approved': { cls: 'st-Approved', color: '#22C55E', label: 'Approved' },
    'Rework': { cls: 'st-Rework', color: '#EF4444', label: 'Rework' },
  };
  const STATUS_ORDER = Object.keys(STATUS_META);

  // Mobile footer matches exact 5 tabs from reference screens; Menu Bar / Sidebar exposes full Admin Panel
  const ROLE_FOOTER = {
    admin: [
      ['home', '🏠', 'Home'],
      ['projects', '📁', 'Projects'],
      ['tasks', '☑️', 'Tasks'],
      ['reports', '📊', 'Reports'],
      ['profile', '👤', 'Profile'],
    ],
    employee: [
      ['home', '📋', 'Home'],
      ['scope', '📝', 'Scope'],
      ['submit', '📤', 'Tasks'],
      ['feedback', '💬', 'Remarks'],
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

  const ROLE_SIDEBAR = {
    admin: [
      ['home', '🏠', 'Dashboard'],
      ['users', '👥', 'Customers & Employees'],
      ['projects', '📁', 'Projects'],
      ['tasks', '☑️', 'Tasks & Assignments'],
      ['reports', '📊', 'Reports & Reviews'],
      ['roles', '🛡️', 'Role & Access'],
      ['activity', '🕒', 'Activity History'],
      ['profile', '⚙️', 'Profile & Security'],
    ],
    employee: [
      ['home', '📋', 'My Dashboard'],
      ['scope', '📝', 'Scope of Work'],
      ['submit', '📤', 'Progress & Submit'],
      ['feedback', '💬', 'Remarks & Rework'],
      ['activity', '🕒', 'Activity History'],
      ['profile', '⚙️', 'Profile & Security'],
    ],
    customer: [
      ['home', '🏠', 'Dashboard'],
      ['projects', '📁', 'My Projects'],
      ['tasks', '☑️', 'Project Tasks'],
      ['review', '⭐', 'Review Task'],
      ['history', '🕒', 'Review History'],
      ['profile', '⚙️', 'Profile & Security'],
    ],
  };

  function createSeed() {
    const customers = Array.from({ length: 12 }, (_, i) => ({
      id: `cust-${i + 1}`,
      name: i === 0 ? 'Aarav Mehta' : `Customer ${i + 1}`,
      company: i === 0 ? 'Apex Retail Solutions' : `Client Org ${i + 1}`,
      email: i === 0 ? 'aarav@apexretail.com' : `cust${i + 1}@client.com`,
      phone: `98765432${String(10 + i)}`,
      password: 'password123',
      role: 'customer',
      status: 'Active',
      emailNotif: true,
    }));
    const employees = Array.from({ length: 24 }, (_, i) => ({
      id: `emp-${i + 1}`,
      name: i === 0 ? 'Arjun Sharma' : i === 1 ? 'Kavya Krishnan' : `Employee ${i + 1}`,
      designation: i === 0 ? 'Lead UI/UX Designer' : i === 1 ? 'Backend Engineer' : 'Software Specialist',
      email: i === 0 ? 'arjun.sharma@codtech.in' : i === 1 ? 'kavya@codtech.in' : `emp${i + 1}@codtech.in`,
      phone: `98450010${String(10 + i)}`,
      password: 'password123',
      role: 'employee',
      status: 'Active',
      emailNotif: true,
    }));
    const projects = Array.from({ length: 18 }, (_, i) => ({
      id: `proj-${i + 1}`,
      name: i === 0 ? 'Website Revamp' : i === 1 ? 'Mobile App' : i === 2 ? 'Client Portal' : `Project ${i + 1}`,
      description: `End-to-end delivery scope for ${i === 0 ? 'Website Revamp' : i === 1 ? 'Mobile App' : `Project ${i + 1}`}.`,
      customerId: i < 3 ? 'cust-1' : `cust-${(i % 12) + 1}`,
      status: i === 2 ? 'Approved' : i === 1 ? 'Under Review' : i % 6 === 5 ? 'Completed' : 'In Progress',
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
      return {
        id: `task-${i + 1}`,
        title,
        description: i === 0 ? 'High-fidelity UI design screens for Website Revamp.' : `Complete ${title} for ${project.name}.`,
        projectId: project.id,
        customerId: i < 6 ? 'cust-1' : project.customerId,
        assigneeIds: [i < 6 ? 'emp-1' : `emp-${(i % 24) + 1}`],
        priority: ['High', 'Urgent', 'Medium', 'High', 'Urgent', 'Low'][i % 6],
        dueDate: `2026-12-${String(((i + 15) % 28) + 1).padStart(2, '0')}`,
        status: st,
        progress: st === 'Assigned' ? 10 : st === 'In Progress' ? 55 : st === 'Rework' ? 75 : 100,
        scope: {
          summary: i === 3 ? '' : `Technical scope, deliverables & QA plan for ${title}.`,
          deliverables: i === 0 ? 'UI_Design_Preview.pdf & Design_Screens.zip' : 'Production module & QA report',
          status: i === 3 ? 'Not Submitted' : i === 2 ? 'Submitted' : 'Approved',
          adminRemarks: i === 4 ? 'Address customer mobile layout feedback.' : 'Approved by Admin.',
        },
        attachments: i === 0
          ? [{ name: 'UI_Design_Preview.pdf', size: '4.2 MB', type: 'pdf' }, { name: 'Design_Screens.zip', size: '12.6 MB', type: 'zip' }]
          : st === 'Submitted' || st === 'Under Review' || st === 'Approved'
          ? [{ name: `${title.replace(/\s+/g, '_')}.pdf`, size: '2.8 MB', type: 'pdf' }]
          : [],
        notes: st === 'Rework' ? ['Revising mobile spacing per review.'] : ['Initial milestone started.'],
        adminRemarks: st === 'Rework' ? 'Customer requested layout tweaks — please revise and resubmit.' : '',
      };
    });

    return {
      users: [{ id: 'admin-1', name: 'Admin', email: 'admin@sanctions.app', phone: '9900000001', password: 'password123', role: 'admin', status: 'Active', emailNotif: true }, ...customers, ...employees],
      projects,
      tasks,
      reviews: [
        { id: 'rev-1', taskId: 'task-6', taskTitle: 'Analytics Export', projectName: 'Website Revamp', customerId: 'cust-1', customerName: 'Aarav Mehta', rating: 5, opinion: 'Clean execution and fast delivery. Approved!', decision: 'Approved', date: '2026-12-10' },
        { id: 'rev-2', taskId: 'task-5', taskTitle: 'Checkout QA', projectName: 'Mobile App', customerId: 'cust-1', customerName: 'Aarav Mehta', rating: 3, opinion: 'Please refine mobile spacing and re-upload.', decision: 'Rework', date: '2026-12-11' },
      ],
      notifications: [
        { id: 'n1', role: 'admin', title: 'Work Submitted', message: 'API Integration submitted for Admin verification.', read: false, time: '10m ago' },
        { id: 'n2', role: 'employee', title: 'Rework Requested', message: 'Checkout QA returned for rework.', read: false, time: '20m ago' },
        { id: 'n3', role: 'customer', title: 'Ready for Review', message: 'UI Design (Website Revamp) is ready for your approval.', read: false, time: '25m ago' },
      ],
      activities: [
        { id: 'a1', actor: 'Admin', action: 'Created Project Website Revamp & assigned UI Design to Arjun Sharma', time: '2h ago' },
        { id: 'a2', actor: 'Arjun Sharma', action: 'Submitted UI_Design_Preview.pdf & Design_Screens.zip', time: '45m ago' },
        { id: 'a3', actor: 'Admin', action: 'Sent UI Design to Customer Review', time: '30m ago' },
      ],
      permissions: {
        admin: { createUsers: true, assignTasks: true, approveScope: true, viewReports: true, manageRoles: true },
        employee: { submitScope: true, updateProgress: true, uploadFiles: true, viewRemarks: true },
        customer: { viewProjects: true, downloadWork: true, submitReview: true, approveOrRework: true },
      },
    };
  }

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch {}

  const pathRole = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const initialRole = ['admin', 'employee', 'customer'].includes(pathRole) ? pathRole : 'admin';

  const state = {
    data: saved?.data || createSeed(),
    currentUserId: saved?.currentUserId || null,
    selectedLoginRole: initialRole,
    showPassword: false,
    loginError: null,
    forgotOpen: false,
    activeTab: 'home',
    drawerOpen: false,
    notifOpen: false,
    proMenuOpen: false,
    rating: 4,
    selectedReviewTaskId: 'task-1',
    selectedEmpTaskId: 'task-3',
    adminUserSubtab: 'customer',
    adminModal: null,
    taskFilterStatus: 'All',
    taskSearch: '',
    reportSearch: '',
    reportFilterStatus: 'All',
  };

  function persist() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: state.data, currentUserId: state.currentUserId })); } catch {} }
  function logActivity(actor, action) { state.data.activities.unshift({ id: `act-${Date.now()}`, actor, action, time: 'Just now' }); if (state.data.activities.length > 40) state.data.activities.length = 40; }
  function toast(msg) { const el = document.getElementById('toastRoot'); el.textContent = msg; el.classList.remove('hidden'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.add('hidden'), 2600); }
  function getUser() { return state.data.users.find((u) => u.id === state.currentUserId) || null; }

  function renderDonut(tasks) {
    const size = 132, stroke = 18, r = (size - stroke) / 2, c = 2 * Math.PI * r, cx = size / 2;
    let cum = 0;
    const circles = STATUS_ORDER.map((st) => {
      const cnt = tasks.filter((t) => t.status === st).length; if (!cnt) return '';
      const frac = cnt / (tasks.length || 1), dash = Math.max(frac * c - 1.5, 0), gap = c - dash, offset = -cum * c; cum += frac;
      return `<circle cx="${cx}" cy="${cx}" r="${r}" stroke="${STATUS_META[st].color}" stroke-width="${stroke}" stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${offset}" fill="none" />`;
    }).join('');
    return `<div class="donut-wrap"><svg width="${size}" height="${size}" style="transform:rotate(-90deg)"><circle cx="${cx}" cy="${cx}" r="${r}" stroke="#EEF2F6" stroke-width="${stroke}" fill="none"/>${circles}</svg><div class="donut-center"><strong>${tasks.length}</strong><span>Tasks</span></div></div>`;
  }

  function downloadPieChartPng(tasks) {
    const canvas = document.createElement('canvas');
    canvas.width = 760; canvas.height = 420;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Sanctions — Task Status Overview (PRO)', 32, 42);
    ctx.fillStyle = '#64748b'; ctx.font = '14px sans-serif';
    ctx.fillText(`Total Tasks: ${tasks.length} • Generated ${new Date().toLocaleDateString()}`, 32, 66);

    const cx = 170, cy = 240, r = 95, lw = 28;
    let start = -Math.PI / 2;
    STATUS_ORDER.forEach((st) => {
      const cnt = tasks.filter((t) => t.status === st).length;
      if (!cnt) return;
      const slice = (cnt / (tasks.length || 1)) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, start + slice - 0.03);
      ctx.strokeStyle = STATUS_META[st].color;
      ctx.lineWidth = lw;
      ctx.stroke();
      start += slice;
    });
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(tasks.length), cx, cy + 6);
    ctx.fillStyle = '#64748b'; ctx.font = '14px sans-serif';
    ctx.fillText('Tasks', cx, cy + 28);

    ctx.textAlign = 'left';
    STATUS_ORDER.forEach((st, idx) => {
      const y = 135 + idx * 42;
      const cnt = tasks.filter((t) => t.status === st).length;
      ctx.fillStyle = STATUS_META[st].color;
      ctx.beginPath(); ctx.arc(360, y - 5, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334155'; ctx.font = '600 16px sans-serif';
      ctx.fillText(st, 380, y);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 16px sans-serif';
      ctx.fillText(String(cnt), 660, y);
    });

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'sanctions-task-status-pro.png';
    a.click();
    toast('Downloaded Task Status Chart (PNG)');
  }

  function exportCsvReport() {
    const rows = state.data.tasks.map((t) => {
      const proj = state.data.projects.find((p) => p.id === t.projectId)?.name || '';
      const emps = t.assigneeIds.map((id) => state.data.users.find((u) => u.id === id)?.name || id).join('; ');
      return `"${t.title}","${proj}","${emps}","${t.status}","${t.priority}","${t.dueDate}","${t.progress}%"`;
    });
    const csv = 'Task,Project,Assignees,Status,Priority,Due Date,Progress\n' + rows.join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'sanctions-full-report.csv';
    a.click();
    toast('Exported CSV Report');
  }

  function downloadDeliverableFile(fileName) {
    const blob = new Blob([`Sanctions Deliverable\nFile: ${fileName}\nGenerated: ${new Date().toISOString()}\n`], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    toast(`Downloaded ${fileName}`);
  }

  function render() {
    const root = document.getElementById('siteRoot');
    const user = getUser();

    if (!user) {
      const roles = [
        { role: 'admin', label: 'Admin', icon: '👑', demo: 'admin@sanctions.app' },
        { role: 'employee', label: 'Employee', icon: '👤', demo: 'arjun.sharma@codtech.in' },
        { role: 'customer', label: 'Customer', icon: '👥', demo: 'aarav@apexretail.com' },
      ];
      const activeRole = roles.find((r) => r.role === state.selectedLoginRole) || roles[0];

      root.innerHTML = `
        <div class="login-page">
          <div class="login-container">
            <div class="login-hero">
              <div style="display:flex;align-items:center;gap:10px;">${LOGO_SVG(38)}<span style="font-size:26px;font-weight:800;">Sanctions</span></div>
              <div class="login-hero-tagline">Work • Assign • Review • Approve</div>
              <p class="login-hero-desc">Role-separated web portal for Admin, Employees, and Customers — each with their own dedicated dashboard, workflow tools, and permissions.</p>
              <div class="login-hero-list">
                <div>✅ Admin: Create Users, Projects, Tasks, Approve Scope & Reports</div>
                <div>✅ Employee: Submit Scope of Work, Progress, Attachments & Rework</div>
                <div>✅ Customer: Track Projects, Download Work, Rate, Approve or Request Changes</div>
              </div>
            </div>
            <div class="login-form-pane">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">${LOGO_SVG(34)}<span style="font-size:25px;font-weight:800;">Sanctions</span></div>
              ${LAPTOP_SVG}
              <h2 class="login-heading">Login to Your Account</h2>
              <div class="role-tabs-grid">
                ${roles.map((r) => `
                  <button type="button" class="role-tab-card ${state.selectedLoginRole === r.role ? 'active' : ''}" data-pick-role="${r.role}">
                    <span class="role-tab-icon">${r.icon}</span>
                    <span>${r.label}</span>
                  </button>`).join('')}
              </div>
              <div class="input-group"><span>✉️</span><input id="lEmail" type="text" placeholder="Email / Mobile Number" /></div>
              <div class="input-group"><span>🔒</span><input id="lPwd" type="${state.showPassword ? 'text' : 'password'}" placeholder="Password" /><button type="button" id="togglePwdBtn" class="eye-btn">${state.showPassword ? '🙈' : '👁️'}</button></div>
              ${state.loginError ? `<div class="error-banner">${state.loginError}</div>` : ''}
              <button type="button" id="loginSubmitBtn" class="btn-primary">Login</button>
              <button type="button" id="forgotBtn" class="forgot-link">Forgot Password?</button>
              <button type="button" id="fillDemoBtn" class="demo-pill" style="border:none;cursor:pointer;">Tap to fill demo (${activeRole.label}): ${activeRole.demo} / password123</button>
            </div>
          </div>
          ${state.forgotOpen ? `
            <div class="modal-overlay" id="forgotOv"><div class="modal-box" onclick="event.stopPropagation()">
              <div class="card-title-row"><strong>Reset Password</strong><button type="button" id="forgotClose" class="icon-btn">✕</button></div>
              <p style="font-size:13px;color:var(--text-500);margin:0 0 12px;">Enter your registered email or mobile to reset password to a new value.</p>
              <div class="input-group"><input id="rstId" placeholder="Email / Mobile Number" value="${activeRole.demo}" /></div>
              <div class="input-group"><input id="rstPwd" type="password" placeholder="New Password (min 6 chars)" /></div>
              <button type="button" id="rstSaveBtn" class="btn-primary">Update Password</button>
            </div></div>` : ''}
        </div>`;

      root.querySelectorAll('[data-pick-role]').forEach((b) => { b.onclick = () => { state.selectedLoginRole = b.dataset.pickRole; state.loginError = null; render(); }; });
      document.getElementById('togglePwdBtn').onclick = () => { state.showPassword = !state.showPassword; render(); };
      document.getElementById('fillDemoBtn').onclick = () => { document.getElementById('lEmail').value = activeRole.demo; document.getElementById('lPwd').value = 'password123'; };
      document.getElementById('forgotBtn').onclick = () => { state.forgotOpen = true; render(); };
      if (document.getElementById('forgotOv')) document.getElementById('forgotOv').onclick = () => { state.forgotOpen = false; render(); };
      if (document.getElementById('forgotClose')) document.getElementById('forgotClose').onclick = () => { state.forgotOpen = false; render(); };
      if (document.getElementById('rstSaveBtn')) document.getElementById('rstSaveBtn').onclick = () => {
        const idv = document.getElementById('rstId').value.trim().toLowerCase();
        const np = document.getElementById('rstPwd').value;
        if (np.length < 6) { toast('Password must be at least 6 characters'); return; }
        const u = state.data.users.find((x) => x.email.toLowerCase() === idv || x.phone === idv);
        if (!u) { toast('Account not found'); return; }
        u.password = np; persist(); state.forgotOpen = false; toast('Password updated! You can login now.'); render();
      };
      document.getElementById('loginSubmitBtn').onclick = () => {
        const idVal = document.getElementById('lEmail').value.trim().toLowerCase();
        const pwdVal = document.getElementById('lPwd').value;
        const found = state.data.users.find((u) => u.role === state.selectedLoginRole && (u.email.toLowerCase() === idVal || u.phone === idVal));
        if (!found) { state.loginError = `No ${state.selectedLoginRole} account found.`; render(); return; }
        if (found.status !== 'Active') { state.loginError = 'Account deactivated by Admin.'; render(); return; }
        if (found.password !== pwdVal) { state.loginError = 'Incorrect password.'; render(); return; }
        state.currentUserId = found.id; state.loginError = null; state.activeTab = 'home'; state.notifOpen = false; persist(); toast(`Welcome, ${found.name}!`); render();
      };
      return;
    }

    const role = user.role;
    const footerNav = ROLE_FOOTER[role];
    const sideNav = ROLE_SIDEBAR[role];
    const unread = state.data.notifications.filter((n) => n.role === role && !n.read).length;

    let mainHtml = '';
    if (state.notifOpen) {
      const items = state.data.notifications.filter((n) => n.role === role);
      mainHtml = `<div class="review-head"><button type="button" id="notifBackBtn" class="back-square">←</button><h2 style="margin:0;flex:1;">Notifications</h2><button type="button" id="markReadBtn" class="link-btn">Mark all read</button></div><div class="task-list">${items.map((n) => `<div class="card" style="${!n.read ? 'border-color:#60a5fa;background:#f5f9ff;' : ''}"><div class="card-title-row"><strong>${n.title}</strong><span style="font-size:11.5px;color:var(--text-400);">${n.time}</span></div><div style="font-size:13px;color:var(--text-700);margin-top:4px;">${n.message}</div></div>`).join('')}</div>`;
    } else if (state.activeTab === 'activity') {
      mainHtml = `<h2 style="margin:0 0 12px;">Activity History</h2><div class="task-list">${state.data.activities.map((a) => `<div class="card"><div class="card-title-row"><strong>${a.actor}</strong><span style="font-size:11.5px;color:var(--text-400);">${a.time}</span></div><div style="font-size:13px;color:var(--text-700);margin-top:4px;">${a.action}</div></div>`).join('')}</div>`;
    } else if (state.activeTab === 'profile') {
      mainHtml = renderProfile(user);
    } else if (role === 'admin') {
      mainHtml = renderAdmin(user);
    } else if (role === 'employee') {
      mainHtml = renderEmployee(user);
    } else {
      mainHtml = renderCustomer(user);
    }

    root.innerHTML = `
      <div class="portal-layout">
        <aside class="site-sidebar">
          <div class="sidebar-brand"><div style="display:flex;align-items:center;gap:9px;">${LOGO_SVG(28)}<strong style="font-size:20px;">Sanctions</strong></div><div class="sidebar-role">${role.toUpperCase()} PORTAL</div></div>
          <div class="sidebar-nav">${sideNav.map(([k, ic, lbl]) => `<button type="button" class="sidebar-link ${!state.notifOpen && state.activeTab === k ? 'active' : ''}" data-nav="${k}">${ic} ${lbl}</button>`).join('')}</div>
          <button type="button" id="webLogoutBtn" class="sidebar-logout">🚪 Sign Out</button>
        </aside>
        <div class="site-main">
          <header class="mobile-header">
            <button type="button" id="mobileMenuBtn" class="icon-btn" style="font-size:20px;">${state.notifOpen ? '←' : '☰'}</button>
            <div style="display:flex;align-items:center;gap:8px;">${LOGO_SVG(24)}<strong style="font-size:17px;">Sanctions</strong></div>
            <button type="button" id="mobileBellBtn" class="icon-btn" style="font-size:19px;">🔔${unread > 0 ? '<span class="bell-dot"></span>' : ''}</button>
          </header>
          <header class="site-topbar">
            <div style="display:flex;align-items:center;gap:12px;">
              <button type="button" id="desktopMenuBtn" class="back-square" title="Open Menu Bar">☰</button>
              <strong style="font-size:17px;">${state.notifOpen ? 'Notifications' : (sideNav.find((x) => x[0] === state.activeTab)?.[2] || 'Dashboard')}</strong>
            </div>
            <div style="display:flex;align-items:center;gap:12px;">
              <button type="button" id="webBellBtn" class="icon-btn" style="border:1px solid var(--border);background:#f8fafc;width:38px;height:38px;">🔔${unread > 0 ? '<span class="bell-dot"></span>' : ''}</button>
              <button type="button" data-nav="profile" class="chip active" style="background:var(--blue-50);color:var(--blue-700);border-color:var(--blue-100);">${user.name} (${role})</button>
            </div>
          </header>
          <main class="site-content">${mainHtml}</main>
          <nav class="mobile-bottom-nav">${footerNav.map(([k, ic, lbl]) => `<button type="button" class="bottom-tab ${!state.notifOpen && state.activeTab === k ? 'active' : ''}" data-nav="${k}"><span>${ic}</span><span>${lbl}</span></button>`).join('')}</nav>
        </div>
        ${state.drawerOpen ? `
          <div class="drawer-overlay" id="drawerOverlay">
            <div class="drawer-panel" onclick="event.stopPropagation()">
              <div style="background:var(--navy-900);color:#fff;padding:22px 16px;">
                <div style="display:flex;align-items:center;gap:8px;">${LOGO_SVG(26)}<strong>Sanctions</strong></div>
                <div style="font-size:12px;color:#93c5fd;margin-top:6px;">${user.name} (${role.toUpperCase()})</div>
              </div>
              <div style="padding:14px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;flex:1;">
                ${sideNav.map(([k, ic, lbl]) => `<button type="button" class="chip ${state.activeTab === k ? 'active' : ''}" data-nav="${k}">${ic} ${lbl}</button>`).join('')}
                <button type="button" id="drawerLogoutBtn" class="chip" style="color:#DC2626;margin-top:8px;">🚪 Logout</button>
              </div>
            </div>
          </div>` : ''}
        ${renderAdminModal()}
      </div>`;

    bindEvents(user);
  }

  function renderProfile(user) {
    return `
      <h2 style="margin:0 0 14px;">Profile & Security</h2>
      <div class="dash-split">
        <div class="card">
          <h3 class="card-title" style="margin-bottom:12px;">Account Details</h3>
          <div class="input-group"><input id="profName" value="${user.name}" placeholder="Full Name" /></div>
          <div class="input-group"><input id="profPhone" value="${user.phone || ''}" placeholder="Mobile Number" /></div>
          <div class="input-group"><input value="${user.email}" disabled style="color:var(--text-500);" /></div>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:14px;cursor:pointer;">
            <input type="checkbox" id="profEmailNotif" ${user.emailNotif !== false ? 'checked' : ''} /> Enable Email & In-App Notifications
          </label>
          <button type="button" id="saveProfileBtn" class="btn-primary">Save Profile</button>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:12px;">Change Password</h3>
          <div class="input-group"><input id="curPwd" type="password" placeholder="Current Password" /></div>
          <div class="input-group"><input id="newPwd" type="password" placeholder="New Password" /></div>
          <div style="display:flex;gap:10px;">
            <button type="button" id="chgPwdBtn" class="btn-primary">Update Password</button>
            <button type="button" id="logoutBtn" class="btn-outline" style="border-color:#EF4444;color:#EF4444;">Sign Out</button>
          </div>
        </div>
      </div>`;
  }

  function renderAdmin(user) {
    const customers = state.data.users.filter((u) => u.role === 'customer');
    const employees = state.data.users.filter((u) => u.role === 'employee');
    const tasks = state.data.tasks;

    if (state.activeTab === 'home') {
      const recent = [tasks[0], tasks[1], tasks[2]].filter(Boolean);
      return `
        <h1 class="greeting-title">Hello, ${user.name} 👋</h1>
        <p class="greeting-sub">Here's your platform overview</p>
        <div class="kpi-grid">
          <button type="button" class="kpi-card" data-nav="users"><div class="kpi-icon" style="background:#EFF6FF;">👥</div><div><div class="kpi-label">Customers</div><div class="kpi-val">${customers.length}</div></div></button>
          <button type="button" class="kpi-card" data-nav="users"><div class="kpi-icon" style="background:#E0F2FE;">👤</div><div><div class="kpi-label">Employees</div><div class="kpi-val">${employees.length}</div></div></button>
          <button type="button" class="kpi-card" data-nav="projects"><div class="kpi-icon" style="background:#DBEAFE;">🗂️</div><div><div class="kpi-label">Projects</div><div class="kpi-val">${state.data.projects.length}</div></div></button>
          <button type="button" class="kpi-card" data-nav="tasks"><div class="kpi-icon" style="background:#EFF6FF;">☑️</div><div><div class="kpi-label">Tasks</div><div class="kpi-val">${tasks.length}</div></div></button>
        </div>
        <div class="dash-split">
          <div class="card">
            <div class="card-title-row">
              <h3 class="card-title">Task Status</h3>
              <div class="pro-dl-wrap">
                <button type="button" id="proDlBtn" class="btn-pro-dl">⬇ Download <span class="pro-badge">PRO</span></button>
                ${state.proMenuOpen ? `
                  <div class="pro-menu">
                    <button type="button" id="dlPiePng"><span>🖼️ Chart Image (PNG)</span><span class="pro-badge">PRO</span></button>
                    <button type="button" id="dlCsvBtn"><span>📄 Task Report (CSV)</span></button>
                    <button type="button" id="dlPrintBtn"><span>🖨️ Print / Save PDF</span></button>
                  </div>` : ''}
              </div>
            </div>
            <div class="donut-row">${renderDonut(tasks)}<div class="legend-list">${STATUS_ORDER.map((st) => `<div class="legend-item"><div class="legend-left"><span class="legend-dot" style="background:${STATUS_META[st].color}"></span><span>${st}</span></div><span class="legend-count">${tasks.filter((t) => t.status === st).length}</span></div>`).join('')}</div></div>
          </div>
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">Recent Tasks</h3><button type="button" class="link-btn" data-nav="tasks">View All</button></div>
            <div class="task-list">${recent.map((t) => `<div class="task-row" data-admin-task="${t.id}"><div class="task-icon-box">📄</div><div style="flex:1;"><strong>${t.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${state.data.projects.find((p) => p.id === t.projectId)?.name || ''}</div></div><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>`).join('')}</div>
          </div>
        </div>`;
    }

    if (state.activeTab === 'users') {
      const list = state.adminUserSubtab === 'customer' ? customers : employees;
      return `
        <div class="card-title-row"><h2 style="margin:0;">Manage Accounts</h2><button type="button" id="addAccountBtn" class="btn-primary btn-sm">+ Create ${state.adminUserSubtab === 'customer' ? 'Customer' : 'Employee'}</button></div>
        <div style="display:flex;gap:8px;margin-bottom:14px;">
          <button type="button" class="chip ${state.adminUserSubtab === 'customer' ? 'active' : ''}" data-user-sub="customer">Customers (${customers.length})</button>
          <button type="button" class="chip ${state.adminUserSubtab === 'employee' ? 'active' : ''}" data-user-sub="employee">Employees (${employees.length})</button>
        </div>
        <div class="task-list cards-grid-2">${list.map((u) => `
          <div class="card">
            <div class="card-title-row"><strong>${u.name}</strong><span class="status-pill ${u.status === 'Active' ? 'st-Approved' : 'st-Rework'}">${u.status}</span></div>
            <div style="font-size:12px;color:var(--text-500);margin-bottom:10px;">${u.company || u.designation} • ${u.email} • ${u.phone || ''}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="chip" data-edit-u="${u.id}">✏️ Edit</button>
              <button type="button" class="chip" data-toggle-u="${u.id}">${u.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
              <button type="button" class="chip" data-del-u="${u.id}" style="color:#DC2626;border-color:#FCA5A5;">Delete</button>
            </div>
          </div>`).join('')}</div>`;
    }

    if (state.activeTab === 'projects') {
      return `
        <div class="card-title-row"><h2 style="margin:0;">Projects (${state.data.projects.length})</h2><button type="button" id="newProjBtn" class="btn-primary btn-sm">+ New Project</button></div>
        <div class="task-list cards-grid-2">${state.data.projects.map((p) => {
          const cust = state.data.users.find((u) => u.id === p.customerId);
          const pTasks = tasks.filter((t) => t.projectId === p.id);
          return `
            <div class="card">
              <div class="card-title-row"><strong>${p.name}</strong><span class="status-pill ${p.status === 'Approved' || p.status === 'Completed' ? 'st-Approved' : 'st-InProgress'}">${p.status}</span></div>
              <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">Customer: <strong>${cust?.name || 'Client'}</strong> • Deadline: ${p.deadline} • ${pTasks.length} Tasks</div>
              <div style="font-size:12.5px;color:var(--text-700);margin-bottom:10px;">${p.description}</div>
              <button type="button" class="chip" data-nav="tasks">View Tasks →</button>
            </div>`;
        }).join('')}</div>`;
    }

    if (state.activeTab === 'tasks') {
      const filtered = tasks.filter((t) => {
        const matchSt = state.taskFilterStatus === 'All' || t.status === state.taskFilterStatus;
        const matchQ = !state.taskSearch || t.title.toLowerCase().includes(state.taskSearch.toLowerCase());
        return matchSt && matchQ;
      });
      return `
        <div class="card-title-row"><h2 style="margin:0;">Tasks & Assignments (${filtered.length})</h2><button type="button" id="newTaskBtn" class="btn-primary btn-sm">+ Assign Task</button></div>
        <div class="search-bar"><span>🔍</span><input id="taskSearchInp" value="${state.taskSearch}" placeholder="Search tasks by title..." /></div>
        <div class="chips-scroll">
          ${['All', ...STATUS_ORDER].map((st) => `<button type="button" class="chip ${state.taskFilterStatus === st ? 'active' : ''}" data-task-flt="${st}">${st}</button>`).join('')}
        </div>
        <div class="task-list cards-grid-2">${filtered.map((t) => {
          const pName = state.data.projects.find((p) => p.id === t.projectId)?.name || '';
          const empNames = t.assigneeIds.map((id) => state.data.users.find((u) => u.id === id)?.name || id).join(', ');
          return `
            <div class="card" style="cursor:pointer;" data-admin-task="${t.id}">
              <div class="card-title-row"><strong>${t.title}</strong><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>
              <div style="font-size:12px;color:var(--text-500);">${pName} • ${empNames} • ${t.priority} • Due: ${t.dueDate}</div>
              <div style="font-size:11.5px;color:var(--text-700);margin-top:4px;">Scope: <strong>${t.scope.status}</strong></div>
              <div class="progress-track"><div class="progress-fill" style="width:${t.progress}%"></div></div>
            </div>`;
        }).join('')}</div>`;
    }

    if (state.activeTab === 'reports') {
      const filteredReviews = state.data.reviews.filter((r) => !state.reportSearch || r.taskTitle.toLowerCase().includes(state.reportSearch.toLowerCase()) || r.customerName.toLowerCase().includes(state.reportSearch.toLowerCase()));
      return `
        <div class="card-title-row">
          <h2 style="margin:0;">Reports & Customer Reviews</h2>
          <div style="display:flex;gap:8px;">
            <button type="button" id="dlPiePng" class="btn-pro-dl">🖼️ Chart PNG <span class="pro-badge">PRO</span></button>
            <button type="button" id="exportCsvBtn" class="btn-primary btn-sm">⬇ Export CSV</button>
          </div>
        </div>
        <div class="search-bar"><span>🔍</span><input id="repSearch" value="${state.reportSearch}" placeholder="Search reviews by task or customer..." /></div>
        <div class="task-list">${filteredReviews.map((r) => `<div class="card"><div class="card-title-row"><strong>${r.taskTitle}</strong><span style="color:#F59E0B;">${'★'.repeat(r.rating)}</span></div><div style="font-size:13px;color:var(--text-700);">"${r.opinion}"</div><div style="font-size:11.5px;color:var(--text-500);margin-top:4px;">${r.customerName} (${r.projectName}) • ${r.decision} • ${r.date || ''}</div></div>`).join('')}</div>`;
    }

    if (state.activeTab === 'roles') {
      const p = state.data.permissions;
      return `
        <h2 style="margin:0 0 12px;">Role & Access Management</h2>
        <div class="card" style="overflow-x:auto;">
          <table class="perm-table">
            <thead><tr><th>Role</th><th>Capability</th><th>Access</th></tr></thead>
            <tbody>
              ${Object.entries(p).flatMap(([rName, perms]) => Object.entries(perms).map(([cap, val]) => `
                <tr>
                  <td style="text-transform:uppercase;font-weight:700;">${rName}</td>
                  <td>${cap}</td>
                  <td><button type="button" class="chip ${val ? 'active' : ''}" data-perm-role="${rName}" data-perm-cap="${cap}">${val ? 'Enabled' : 'Disabled'}</button></td>
                </tr>`)).join('')}
            </tbody>
          </table>
        </div>`;
    }
    return '';
  }

  function renderEmployee(user) {
    const myTasks = state.data.tasks.filter((t) => t.assigneeIds.includes(user.id));
    if (state.activeTab === 'home') {
      return `
        <h1 class="greeting-title">Hello, ${user.name} 👋</h1>
        <p class="greeting-sub">Employee Workspace — Track Assigned Tasks, Scope of Work & Submissions</p>
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-icon" style="background:#EFF6FF;">📋</div><div><div class="kpi-label">Assigned</div><div class="kpi-val">${myTasks.filter((t) => t.status === 'Assigned').length}</div></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#E0F2FE;">⏱️</div><div><div class="kpi-label">In Progress</div><div class="kpi-val">${myTasks.filter((t) => t.status === 'In Progress').length}</div></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#D1FAE5;">📤</div><div><div class="kpi-label">Submitted</div><div class="kpi-val">${myTasks.filter((t) => t.status === 'Submitted' || t.status === 'Under Review').length}</div></div></div>
          <div class="kpi-card"><div class="kpi-icon" style="background:#FEE2E2;">🔄</div><div><div class="kpi-label">Rework</div><div class="kpi-val">${myTasks.filter((t) => t.status === 'Rework').length}</div></div></div>
        </div>
        <div class="card"><div class="card-title-row"><h3 class="card-title">My Assigned Tasks (${myTasks.length})</h3></div><div class="task-list cards-grid-2">${myTasks.map((t) => `<div class="task-row" data-emp-open="${t.id}"><div class="task-icon-box">🛠️</div><div style="flex:1;"><strong>${t.title}</strong><div style="font-size:11.5px;color:var(--text-500);">Priority: ${t.priority} • Due: ${t.dueDate} • ${t.progress}%</div></div><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>`).join('')}</div></div>`;
    }
    if (state.activeTab === 'scope') {
      const sel = myTasks.find((t) => t.id === state.selectedEmpTaskId) || myTasks[0];
      return `
        <h2 style="margin:0 0 10px;">Submit Scope of Work</h2>
        <div class="chips-scroll">${myTasks.map((t) => `<button type="button" class="chip ${sel?.id === t.id ? 'active' : ''}" data-pick-emp-task="${t.id}">${t.title}</button>`).join('')}</div>
        ${sel ? `<div class="card" style="max-width:640px;"><div class="card-title-row"><strong>${sel.title}</strong><span class="status-pill st-Assigned">${sel.scope.status}</span></div><textarea id="empScopeSum" class="textarea-box" placeholder="Describe scope of work...">${sel.scope.summary || ''}</textarea><div class="input-group" style="margin-top:10px;"><input id="empScopeDel" value="${sel.scope.deliverables || ''}" placeholder="Deliverables list..." /></div><button type="button" id="submitScopeBtn" class="btn-primary">Submit Scope to Admin</button></div>` : ''}`;
    }
    if (state.activeTab === 'submit') {
      const sel = myTasks.find((t) => t.id === state.selectedEmpTaskId) || myTasks[0];
      return `
        <h2 style="margin:0 0 10px;">Update Progress & Submit Work</h2>
        <div class="chips-scroll">${myTasks.map((t) => `<button type="button" class="chip ${sel?.id === t.id ? 'active' : ''}" data-pick-emp-task="${t.id}">${t.title}</button>`).join('')}</div>
        ${sel ? `<div class="card" style="max-width:640px;"><div class="card-title-row"><strong>${sel.title}</strong><span class="status-pill ${STATUS_META[sel.status].cls}">${sel.status}</span></div><div style="margin-bottom:10px;font-size:13px;font-weight:700;">Progress: ${sel.progress}%</div><div style="display:flex;gap:8px;margin-bottom:14px;">${[25, 50, 75, 100].map((p) => `<button type="button" class="chip ${sel.progress === p ? 'active' : ''}" data-set-prog="${p}">${p}%</button>`).join('')}</div><div style="margin-bottom:12px;">${sel.attachments.map((a) => `<div style="font-size:13px;margin-bottom:4px;">📎 ${a.name} (${a.size})</div>`).join('')}</div><input type="file" id="empFileInput" class="hidden" /><div style="display:flex;gap:10px;flex-wrap:wrap;"><button type="button" id="empAttachBtn" class="btn-outline" style="flex:1;">+ Attach File</button><button type="button" id="empSubmitWorkBtn" class="btn-primary" style="flex:1;">📤 Submit Completed Work</button></div></div>` : ''}`;
    }
    return `
      <h2 style="margin:0 0 12px;">Admin Remarks & Customer Feedback</h2>
      <div class="task-list cards-grid-2">
        ${myTasks.filter((t) => t.status === 'Rework' || t.adminRemarks).map((t) => `<div class="card" style="${t.status === 'Rework' ? 'border-color:#fca5a5;background:#fff5f5;' : ''}"><div class="card-title-row"><strong>${t.title}</strong><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div><div style="font-size:13px;color:var(--text-700);margin-bottom:10px;">${t.adminRemarks || t.scope.adminRemarks}</div><button type="button" class="btn-primary btn-sm" data-emp-open="${t.id}">Handle Rework →</button></div>`).join('')}
        ${state.data.reviews.map((r) => `<div class="card"><div class="card-title-row"><strong>${r.taskTitle}</strong><span style="color:#F59E0B;">${'★'.repeat(r.rating)}</span></div><div style="font-size:13px;color:var(--text-700);">"${r.opinion}"</div><div style="font-size:11.5px;color:var(--text-500);margin-top:4px;">${r.customerName} • ${r.decision}</div></div>`).join('')}
      </div>`;
  }

  function renderCustomer(user) {
    const myProjects = state.data.projects.filter((p) => p.customerId === user.id);
    const myTasks = state.data.tasks.filter((t) => t.customerId === user.id);
    const ready = myTasks.filter((t) => t.status === 'Under Review');
    const myReviews = state.data.reviews.filter((r) => r.customerId === user.id);

    if (state.activeTab === 'home') {
      return `
        <div class="cust-hero-row">
          <div>
            <h1 class="greeting-title">Hello, Customer 👋</h1>
            <p class="greeting-sub" style="margin-bottom:0;">Track projects, review work and share your opinion</p>
          </div>
          ${CUSTOMER_HERO_SVG}
        </div>
        <div class="kpi-grid">
          <button type="button" class="kpi-card" data-nav="projects"><div class="kpi-icon" style="background:#EFF6FF;">🗂️</div><div><div class="kpi-label">Projects</div><div class="kpi-val">${myProjects.length}</div></div></button>
          <button type="button" class="kpi-card" data-nav="tasks"><div class="kpi-icon" style="background:#EFF6FF;">☑️</div><div><div class="kpi-label">Total Tasks</div><div class="kpi-val">${myTasks.length}</div></div></button>
          <button type="button" class="kpi-card" data-nav="review"><div class="kpi-icon" style="background:#FEE2E2;">📝</div><div><div class="kpi-label">Pending Review</div><div class="kpi-val">${ready.length}</div></div></button>
          <button type="button" class="kpi-card" data-nav="history"><div class="kpi-icon" style="background:#DCFCE7;">✅</div><div><div class="kpi-label">Approved</div><div class="kpi-val">${myTasks.filter((t) => t.status === 'Approved').length}</div></div></button>
        </div>
        <div class="card"><div class="card-title-row"><h3 class="card-title">Projects</h3><button type="button" class="link-btn" data-nav="projects">View All</button></div><div class="task-list">${myProjects.map((p) => {
          const pTasks = myTasks.filter((t) => t.projectId === p.id);
          return `<div class="task-row" data-cust-review="${pTasks[0]?.id || 'task-1'}"><div class="task-icon-box">📁</div><div style="flex:1;"><strong>${p.name}</strong><div style="font-size:11.5px;color:var(--text-500);">Tasks: ${pTasks.length} | <span class="status-pill ${p.status === 'Approved' ? 'st-Approved' : p.status === 'Under Review' ? 'st-UnderReview' : 'st-InProgress'}">${p.status}</span></div></div><span style="font-weight:700;color:var(--text-400);">›</span></div>`;
        }).join('')}</div></div>`;
    }
    if (state.activeTab === 'projects' || state.activeTab === 'tasks') {
      return `
        <h2 style="margin:0 0 12px;">${state.activeTab === 'projects' ? `My Projects (${myProjects.length})` : `Project Tasks (${myTasks.length})`}</h2>
        <div class="task-list cards-grid-2">${myTasks.map((t) => `<div class="task-row" data-cust-review="${t.id}"><div class="task-icon-box">📄</div><div style="flex:1;"><strong>${t.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${state.data.projects.find((p) => p.id === t.projectId)?.name || ''}</div></div><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>`).join('')}</div>`;
    }
    if (state.activeTab === 'review') {
      const t = myTasks.find((x) => x.id === state.selectedReviewTaskId) || ready[0] || myTasks[0];
      if (!t) return `<div class="card">No tasks available for review.</div>`;
      const pName = state.data.projects.find((p) => p.id === t.projectId)?.name || 'Website Revamp';
      return `
        <div class="review-head"><button type="button" data-nav="home" class="back-square">←</button><h2 style="margin:0;">Review Task</h2></div>
        <div class="dash-split">
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="card"><div style="display:flex;gap:13px;"><div class="task-icon-box" style="width:46px;height:46px;font-size:22px;">📁</div><div><div style="font-size:17px;font-weight:800;">${t.title}</div><div style="font-size:13px;color:var(--text-500);margin:2px 0 8px;">Project: ${pName}</div><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div></div></div>
            <div><h3 style="margin:0 0 10px;font-size:15.5px;">Submitted Work</h3><div class="task-list">${t.attachments.map((a) => `<div class="file-row" data-dl="${a.name}"><div class="task-icon-box" style="${a.type === 'pdf' ? 'background:#fee2e2;color:#dc2626;' : ''}">${a.type === 'zip' ? '🖼️' : 'PDF'}</div><div style="flex:1;"><strong>${a.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${a.size}</div></div><span style="color:var(--blue-600);font-size:18px;">⬇</span></div>`).join('')}</div></div>
          </div>
          <div class="card">
            <h3 class="card-title">Your Opinion / Review</h3>
            <div class="stars-row">${[1,2,3,4,5].map((n) => `<button type="button" class="star-btn" data-st="${n}" style="color:${n <= state.rating ? '#F59E0B' : '#CBD5E1'};">★</button>`).join('')}</div>
            <textarea id="revTxt" class="textarea-box" placeholder="Share your feedback..."></textarea>
            <div style="display:flex;flex-direction:column;gap:10px;margin-top:12px;"><button type="button" id="appWork" class="btn-approve-green">✓ Approve Work</button><button type="button" id="reqChg" class="btn-outline">↻ Request Changes</button></div>
          </div>
        </div>`;
    }
    return `
      <h2 style="margin:0 0 12px;">Past Review History</h2>
      <div class="task-list cards-grid-2">${myReviews.map((r) => `<div class="card"><div class="card-title-row"><strong>${r.taskTitle}</strong><span style="color:#F59E0B;">${'★'.repeat(r.rating)}</span></div><div style="font-size:13px;color:var(--text-700);margin:6px 0;">"${r.opinion}"</div><div style="font-size:11.5px;color:var(--text-500);">${r.projectName} • ${r.decision} • ${r.date || 'Today'}</div></div>`).join('')}</div>`;
  }

  function renderAdminModal() {
    const m = state.adminModal;
    if (!m) return '';
    if (typeof m === 'object' && m.type === 'adminTask') {
      const t = state.data.tasks.find((x) => x.id === m.taskId); if (!t) return '';
      const pName = state.data.projects.find((p) => p.id === t.projectId)?.name || 'Project';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Review Task: ${t.title}</strong><span class="status-pill ${STATUS_META[t.status].cls}">${t.status}</span></div>
          <div style="font-size:12.5px;color:var(--text-500);margin-bottom:10px;">Project: ${pName} • Priority: ${t.priority} • Due: ${t.dueDate}</div>
          <div style="background:#f8fafc;border:1px solid var(--border);border-radius:12px;padding:10px;margin-bottom:12px;font-size:13px;">
            <strong>Scope (${t.scope.status}):</strong> ${t.scope.summary || 'Not submitted yet.'}
          </div>
          ${t.attachments.length ? `<div style="margin-bottom:12px;"><strong style="font-size:13px;">Submitted Work:</strong><div class="task-list" style="margin-top:6px;">${t.attachments.map((a) => `<div class="file-row" data-dl="${a.name}"><span>📄</span><div style="flex:1;"><strong>${a.name}</strong><div style="font-size:11px;color:var(--text-500);">${a.size}</div></div><span>⬇</span></div>`).join('')}</div></div>` : ''}
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${t.scope.status === 'Submitted' ? `<button type="button" id="admApproveScope" class="btn-primary">Approve Scope of Work</button>` : ''}
            ${t.status === 'Submitted' ? `<button type="button" id="admSendCust" class="btn-primary">Send to Customer Review</button><button type="button" id="admReqRework" class="btn-outline">Return for Rework</button>` : ''}
            <button type="button" id="mClose" class="btn-outline" style="border-color:#cbd5e1;color:#475569;">Close</button>
          </div>
        </div></div>`;
    }
    if (typeof m === 'object' && m.type === 'editUser') {
      const u = state.data.users.find((x) => x.id === m.userId); if (!u) return '';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Edit ${u.role}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="euName" value="${u.name}" placeholder="Full Name" /></div>
          <div class="input-group"><input id="euEmail" value="${u.email}" placeholder="Email" /></div>
          <div class="input-group"><input id="euPhone" value="${u.phone || ''}" placeholder="Mobile" /></div>
          <div class="input-group"><input id="euOrg" value="${u.company || u.designation || ''}" placeholder="${u.role === 'customer' ? 'Company' : 'Designation'}" /></div>
          <button type="button" id="euSave" class="btn-primary">Save Changes</button>
        </div></div>`;
    }
    if (m === 'task') {
      const emps = state.data.users.filter((u) => u.role === 'employee');
      const projs = state.data.projects;
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Assign New Task</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="mf1" placeholder="Task Title" /></div>
          <div class="input-group"><input id="mf2" placeholder="Description" /></div>
          <div class="input-group"><select id="mtProj" style="border:none;outline:none;flex:1;background:transparent;">${projs.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}</select></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div class="input-group"><select id="mtPrio" style="border:none;outline:none;flex:1;background:transparent;"><option>High</option><option>Urgent</option><option>Medium</option><option>Low</option></select></div>
            <div class="input-group"><input id="mtDue" type="date" value="2026-12-30" /></div>
          </div>
          <div style="font-size:12px;font-weight:700;margin-bottom:6px;">Assign to Employees (1 or more):</div>
          <div class="emp-multi-list">${emps.slice(0, 10).map((e, idx) => `<label class="emp-check-item"><input type="checkbox" class="mt-emp-chk" value="${e.id}" ${idx === 0 ? 'checked' : ''} /> ${e.name}</label>`).join('')}</div>
          <button type="button" id="mSave" class="btn-primary">Create & Assign Task</button>
        </div></div>`;
    }
    const title = m === 'customer' ? 'Create Customer' : m === 'employee' ? 'Create Employee' : 'New Project';
    const custs = state.data.users.filter((u) => u.role === 'customer');
    return `
      <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
        <div class="card-title-row"><strong>${title}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
        <div class="input-group"><input id="mf1" placeholder="${m === 'project' ? 'Project Name' : 'Full Name'}" /></div>
        <div class="input-group"><input id="mf2" placeholder="${m === 'project' ? 'Description' : 'Email Address'}" /></div>
        ${m === 'project' ? `<div class="input-group"><select id="mpCust" style="border:none;outline:none;flex:1;background:transparent;">${custs.map((c) => `<option value="${c.id}">${c.name} (${c.company})</option>`).join('')}</select></div>` : `<div class="input-group"><input id="mf3" value="password123" placeholder="Password" /></div>`}
        <button type="button" id="mSave" class="btn-primary">Save</button>
      </div></div>`;
  }

  function bindEvents(user) {
    document.querySelectorAll('[data-nav]').forEach((el) => { el.onclick = () => { state.activeTab = el.dataset.nav; state.notifOpen = false; state.drawerOpen = false; state.proMenuOpen = false; render(); }; });
    const logoutFn = () => { state.currentUserId = null; state.drawerOpen = false; persist(); toast('Signed out'); render(); };
    if (document.getElementById('webLogoutBtn')) document.getElementById('webLogoutBtn').onclick = logoutFn;
    if (document.getElementById('logoutBtn')) document.getElementById('logoutBtn').onclick = logoutFn;
    if (document.getElementById('drawerLogoutBtn')) document.getElementById('drawerLogoutBtn').onclick = logoutFn;
    if (document.getElementById('mobileMenuBtn')) document.getElementById('mobileMenuBtn').onclick = () => { if (state.notifOpen) state.notifOpen = false; else state.drawerOpen = true; render(); };
    if (document.getElementById('desktopMenuBtn')) document.getElementById('desktopMenuBtn').onclick = () => { state.drawerOpen = !state.drawerOpen; render(); };
    if (document.getElementById('mobileBellBtn')) document.getElementById('mobileBellBtn').onclick = () => { state.notifOpen = !state.notifOpen; render(); };
    if (document.getElementById('webBellBtn')) document.getElementById('webBellBtn').onclick = () => { state.notifOpen = !state.notifOpen; render(); };
    if (document.getElementById('drawerOverlay')) document.getElementById('drawerOverlay').onclick = () => { state.drawerOpen = false; render(); };
    if (document.getElementById('notifBackBtn')) document.getElementById('notifBackBtn').onclick = () => { state.notifOpen = false; render(); };
    if (document.getElementById('markReadBtn')) document.getElementById('markReadBtn').onclick = () => { state.data.notifications.filter((n) => n.role === user.role).forEach((n) => { n.read = true; }); persist(); render(); };

    // Profile
    if (document.getElementById('saveProfileBtn')) document.getElementById('saveProfileBtn').onclick = () => {
      user.name = document.getElementById('profName').value.trim() || user.name;
      user.phone = document.getElementById('profPhone').value.trim();
      user.emailNotif = document.getElementById('profEmailNotif').checked;
      logActivity(user.name, 'Updated profile settings');
      persist(); toast('Profile saved!'); render();
    };
    if (document.getElementById('chgPwdBtn')) document.getElementById('chgPwdBtn').onclick = () => {
      if (document.getElementById('curPwd').value !== user.password) { toast('Current password is incorrect'); return; }
      const np = document.getElementById('newPwd').value;
      if (np.length < 6) { toast('New password must be at least 6 characters'); return; }
      user.password = np; logActivity(user.name, 'Changed account password'); persist(); toast('Password updated!'); render();
    };

    // Pro Download Menu
    if (document.getElementById('proDlBtn')) document.getElementById('proDlBtn').onclick = () => { state.proMenuOpen = !state.proMenuOpen; render(); };
    if (document.getElementById('dlPiePng')) document.getElementById('dlPiePng').onclick = () => { state.proMenuOpen = false; downloadPieChartPng(state.data.tasks); render(); };
    if (document.getElementById('dlCsvBtn')) document.getElementById('dlCsvBtn').onclick = () => { state.proMenuOpen = false; exportCsvReport(); render(); };
    if (document.getElementById('dlPrintBtn')) document.getElementById('dlPrintBtn').onclick = () => { state.proMenuOpen = false; window.print(); };

    // Admin
    document.querySelectorAll('[data-user-sub]').forEach((b) => { b.onclick = () => { state.adminUserSubtab = b.dataset.userSub; render(); }; });
    if (document.getElementById('addAccountBtn')) document.getElementById('addAccountBtn').onclick = () => { state.adminModal = state.adminUserSubtab; render(); };
    if (document.getElementById('newProjBtn')) document.getElementById('newProjBtn').onclick = () => { state.adminModal = 'project'; render(); };
    if (document.getElementById('newTaskBtn')) document.getElementById('newTaskBtn').onclick = () => { state.adminModal = 'task'; render(); };
    document.querySelectorAll('[data-edit-u]').forEach((b) => { b.onclick = () => { state.adminModal = { type: 'editUser', userId: b.dataset.editU }; render(); }; });
    document.querySelectorAll('[data-toggle-u]').forEach((b) => { b.onclick = () => { const u = state.data.users.find((x) => x.id === b.dataset.toggleU); if (u) { u.status = u.status === 'Active' ? 'Inactive' : 'Active'; logActivity(user.name, `${u.status} account ${u.name}`); persist(); toast(`${u.name}: ${u.status}`); render(); } }; });
    document.querySelectorAll('[data-del-u]').forEach((b) => { b.onclick = () => { state.data.users = state.data.users.filter((x) => x.id !== b.dataset.delU); logActivity(user.name, 'Deleted user account'); persist(); toast('Account deleted'); render(); }; });
    document.querySelectorAll('[data-admin-task]').forEach((el) => { el.onclick = () => { state.adminModal = { type: 'adminTask', taskId: el.dataset.adminTask }; render(); }; });
    if (document.getElementById('taskSearchInp')) document.getElementById('taskSearchInp').oninput = (e) => { state.taskSearch = e.target.value; render(); };
    document.querySelectorAll('[data-task-flt]').forEach((b) => { b.onclick = () => { state.taskFilterStatus = b.dataset.taskFlt; render(); }; });
    if (document.getElementById('repSearch')) document.getElementById('repSearch').oninput = (e) => { state.reportSearch = e.target.value; render(); };
    if (document.getElementById('exportCsvBtn')) document.getElementById('exportCsvBtn').onclick = exportCsvReport;
    document.querySelectorAll('[data-perm-role]').forEach((b) => { b.onclick = () => { const r = b.dataset.permRole, c = b.dataset.permCap; state.data.permissions[r][c] = !state.data.permissions[r][c]; persist(); render(); }; });
    if (document.getElementById('mOv')) document.getElementById('mOv').onclick = () => { state.adminModal = null; render(); };
    if (document.getElementById('mClose')) document.getElementById('mClose').onclick = () => { state.adminModal = null; render(); };
    if (document.getElementById('euSave')) document.getElementById('euSave').onclick = () => {
      const u = state.data.users.find((x) => x.id === state.adminModal.userId);
      if (u) {
        u.name = document.getElementById('euName').value.trim() || u.name;
        u.email = document.getElementById('euEmail').value.trim() || u.email;
        u.phone = document.getElementById('euPhone').value.trim();
        const org = document.getElementById('euOrg').value.trim();
        if (u.role === 'customer') u.company = org; else u.designation = org;
        logActivity(user.name, `Updated ${u.role} ${u.name}`);
        state.adminModal = null; persist(); toast('Account updated!'); render();
      }
    };
    if (document.getElementById('admApproveScope')) document.getElementById('admApproveScope').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.adminModal.taskId); if (t) { t.scope.status = 'Approved'; t.status = 'In Progress'; logActivity(user.name, `Approved scope for ${t.title}`); persist(); toast('Scope Approved!'); state.adminModal = null; render(); } };
    if (document.getElementById('admSendCust')) document.getElementById('admSendCust').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.adminModal.taskId); if (t) { t.status = 'Under Review'; logActivity(user.name, `Sent ${t.title} to Customer Review`); persist(); toast('Sent to Customer Review!'); state.adminModal = null; render(); } };
    if (document.getElementById('admReqRework')) document.getElementById('admReqRework').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.adminModal.taskId); if (t) { t.status = 'Rework'; logActivity(user.name, `Returned ${t.title} for Rework`); persist(); toast('Returned for Rework'); state.adminModal = null; render(); } };
    if (document.getElementById('mSave')) document.getElementById('mSave').onclick = () => {
      const v1 = document.getElementById('mf1').value.trim(), v2 = document.getElementById('mf2').value.trim(); if (!v1) return;
      const m = state.adminModal;
      if (m === 'customer' || m === 'employee') {
        state.data.users.unshift({ id: `${m}-${Date.now()}`, name: v1, email: v2 || `${v1.toLowerCase().replace(/\s+/g, '')}@mail.com`, phone: '9800000000', password: document.getElementById('mf3').value || 'password123', role: m, status: 'Active', company: 'Client Org', designation: 'Specialist', emailNotif: true });
        logActivity(user.name, `Created ${m} ${v1}`);
      } else if (m === 'project') {
        const cid = document.getElementById('mpCust')?.value || 'cust-1';
        state.data.projects.unshift({ id: `proj-${Date.now()}`, name: v1, description: v2 || v1, customerId: cid, status: 'Active', deadline: '2027-01-30' });
        logActivity(user.name, `Created project ${v1}`);
      } else if (m === 'task') {
        const pid = document.getElementById('mtProj')?.value || 'proj-1';
        const proj = state.data.projects.find((p) => p.id === pid);
        const empIds = Array.from(document.querySelectorAll('.mt-emp-chk:checked')).map((c) => c.value);
        state.data.tasks.unshift({ id: `task-${Date.now()}`, title: v1, description: v2 || v1, projectId: pid, customerId: proj?.customerId || 'cust-1', assigneeIds: empIds.length ? empIds : ['emp-1'], priority: document.getElementById('mtPrio')?.value || 'High', dueDate: document.getElementById('mtDue')?.value || '2026-12-30', status: 'Assigned', progress: 0, scope: { summary: '', deliverables: '', status: 'Not Submitted' }, attachments: [] });
        logActivity(user.name, `Assigned task ${v1}`);
      }
      state.adminModal = null; persist(); toast('Saved!'); render();
    };

    // Employee
    document.querySelectorAll('[data-emp-open]').forEach((el) => { el.onclick = () => { state.selectedEmpTaskId = el.dataset.empOpen; state.activeTab = 'submit'; render(); }; });
    document.querySelectorAll('[data-pick-emp-task]').forEach((el) => { el.onclick = () => { state.selectedEmpTaskId = el.dataset.pickEmpTask; render(); }; });
    if (document.getElementById('submitScopeBtn')) document.getElementById('submitScopeBtn').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.selectedEmpTaskId); if (t) { t.scope.summary = document.getElementById('empScopeSum').value; t.scope.deliverables = document.getElementById('empScopeDel').value; t.scope.status = 'Submitted'; logActivity(user.name, `Submitted scope for ${t.title}`); persist(); toast('Scope submitted to Admin!'); render(); } };
    document.querySelectorAll('[data-set-prog]').forEach((b) => { b.onclick = () => { const t = state.data.tasks.find((x) => x.id === state.selectedEmpTaskId); if (t) { t.progress = Number(b.dataset.setProg); t.status = 'In Progress'; persist(); toast(`Progress ${t.progress}%`); render(); } }; });
    if (document.getElementById('empAttachBtn')) document.getElementById('empAttachBtn').onclick = () => { document.getElementById('empFileInput').click(); };
    if (document.getElementById('empFileInput')) document.getElementById('empFileInput').onchange = (e) => {
      const f = e.target.files?.[0];
      const t = state.data.tasks.find((x) => x.id === state.selectedEmpTaskId);
      if (t && f) { t.attachments.push({ name: f.name, size: `${(f.size / (1024 * 1024) || 1.2).toFixed(1)} MB`, type: f.name.endsWith('.zip') ? 'zip' : 'pdf' }); persist(); toast(`Attached ${f.name}`); render(); }
    };
    if (document.getElementById('empSubmitWorkBtn')) document.getElementById('empSubmitWorkBtn').onclick = () => { const t = state.data.tasks.find((x) => x.id === state.selectedEmpTaskId); if (t) { t.status = 'Submitted'; t.progress = 100; logActivity(user.name, `Submitted completed work for ${t.title}`); persist(); toast('Submitted for Admin verification!'); render(); } };

    // Customer
    document.querySelectorAll('[data-cust-review]').forEach((el) => { el.onclick = () => { state.selectedReviewTaskId = el.dataset.custReview; state.activeTab = 'review'; render(); }; });
    document.querySelectorAll('[data-dl]').forEach((el) => { el.onclick = () => downloadDeliverableFile(el.dataset.dl); });
    document.querySelectorAll('[data-st]').forEach((el) => { el.onclick = () => { state.rating = Number(el.dataset.st); render(); }; });
    const custDec = (dec) => {
      const t = state.data.tasks.find((x) => x.id === state.selectedReviewTaskId) || state.data.tasks[0]; if (!t) return;
      t.status = dec;
      state.data.reviews.unshift({ id: `rev-${Date.now()}`, taskId: t.id, taskTitle: t.title, projectName: state.data.projects.find((p) => p.id === t.projectId)?.name || 'Project', customerId: user.id, customerName: user.name, rating: state.rating, opinion: document.getElementById('revTxt').value || dec, decision: dec, date: 'Today' });
      logActivity(user.name, `${dec} work on ${t.title} (${state.rating}★)`);
      persist(); toast(dec === 'Approved' ? 'Work Approved!' : 'Change Request Sent!'); state.activeTab = 'history'; render();
    };
    if (document.getElementById('appWork')) document.getElementById('appWork').onclick = () => custDec('Approved');
    if (document.getElementById('reqChg')) document.getElementById('reqChg').onclick = () => custDec('Rework');
  }

  render();
})();
