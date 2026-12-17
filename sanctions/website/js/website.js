(function () {
  const S = window.SanctionsStore;
  const st = S.state;

  const pathRole = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (['admin', 'employee', 'customer'].includes(pathRole)) st.loginRole = pathRole;

  function renderModal() {
    const m = st.modal;
    if (!m) return '';
    const d = st.data;
    if (m === 'addCustomer' || m === 'addEmployee') {
      const isEmp = m === 'addEmployee';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>${isEmp ? 'Add Employee' : 'Add Customer'}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="mName" placeholder="Full Name" /></div>
          <div class="input-group"><input id="mEmail" placeholder="Email Address" /></div>
          <div class="input-group"><input id="mPhone" placeholder="Mobile Number" /></div>
          ${isEmp ? `<div class="input-group"><select id="mRole">${S.EMPLOYEE_ROLES.map((r) => `<option value="${r.role}">${r.role} (${r.resp})</option>`).join('')}</select></div>` : `<div class="input-group"><input id="mOrg" placeholder="Company / Address" /></div>`}
          <div class="input-group"><input id="mPwd" value="password123" placeholder="Login Password" /></div>
          <button type="button" id="mSaveBtn" class="btn-primary">Save Account</button>
        </div></div>`;
    }
    if (m === 'addTask') {
      const emps = d.users.filter((u) => u.role === 'employee');
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Assign Task</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="mTitle" placeholder="Task Title" /></div>
          <div class="input-group"><select id="mProj">${d.projects.slice(0, 10).map((p) => `<option value="${p.id}">${p.title}</option>`).join('')}</select></div>
          <div class="input-group"><select id="mEmp">${emps.map((e) => `<option value="${e.id}">${e.name} (${e.empRole || e.designation})</option>`).join('')}</select></div>
          <div class="input-group"><select id="mPrio"><option>High</option><option>Medium</option><option>Low</option></select></div>
          <div class="input-group"><input id="mDue" placeholder="Deadline (e.g. Today, 5:00 PM)" value="Tomorrow, 5:00 PM" /></div>
          <textarea id="mDesc" class="textarea-box" placeholder="Work instructions & required completion proof..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Create & Assign Task</button>
        </div></div>`;
    }
    if (m === 'addPayment') {
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Record Payment</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><select id="mProj">${d.projects.slice(0, 10).map((p) => `<option value="${p.id}">${p.title}</option>`).join('')}</select></div>
          <div class="input-group"><select id="mPayType"><option>Advance Payment</option><option>Partial Payment</option><option>Authority Charges</option><option>Final Payment</option></select></div>
          <div class="input-group"><input id="mAmt" type="number" placeholder="Amount (₹)" value="50000" /></div>
          <div class="input-group"><input id="mRef" placeholder="Transaction Reference" value="TXN-${Date.now().toString().slice(-6)}" /></div>
          <button type="button" id="mSaveBtn" class="btn-primary">Save Payment</button>
        </div></div>`;
    }
    if (m === 'addDoc' || m === 'addQuery') {
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>${m === 'addDoc' ? 'Upload Document / Drawing' : 'Record Query / Objection'}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="mTitle" placeholder="${m === 'addDoc' ? 'Document Name (e.g. GFC_Plan.pdf)' : 'Query Title'}" /></div>
          <div class="input-group"><select id="mProj">${d.projects.slice(0, 10).map((p) => `<option value="${p.id}">${p.title}</option>`).join('')}</select></div>
          ${m === 'addDoc' ? `<div class="input-group"><select id="mCat"><option>Building Plans</option><option>Architectural Drawings</option><option>GFC Drawings</option><option>3D Views</option><option>Approval Certificates</option></select></div>` : `<textarea id="mDesc" class="textarea-box" placeholder="Query details..." style="margin-bottom:10px;"></textarea>`}
          <button type="button" id="mSaveBtn" class="btn-primary">Save</button>
        </div></div>`;
    }
    if (typeof m === 'object' && m.type === 'editUser') {
      const u = d.users.find((x) => x.id === m.userId); if (!u) return '';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Edit ${u.name}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="mName" value="${u.name}" /></div>
          <div class="input-group"><input id="mEmail" value="${u.email}" /></div>
          <div class="input-group"><input id="mPhone" value="${u.phone || ''}" /></div>
          <button type="button" id="mSaveBtn" class="btn-primary">Update Account</button>
        </div></div>`;
    }
    return '';
  }

  function render() {
    const root = document.getElementById('siteRoot');
    const user = st.data.users.find((u) => u.id === st.userId);

    if (!user) {
      const roles = [
        { role: 'admin', label: 'Admin', icon: '🏛️', demo: 'admin@archportal.in', brand: 'Project Admin' },
        { role: 'employee', label: 'Employee', icon: '👷', demo: 'arjun@archportal.in', brand: 'Employee Portal' },
        { role: 'customer', label: 'Customer', icon: '👤', demo: 'ravi@client.com', brand: 'Project Portal' },
      ];
      const active = roles.find((r) => r.role === st.loginRole) || roles[0];
      root.innerHTML = `
        <div class="login-page">
          <div class="login-container">
            <div class="login-hero">
              <div style="display:flex;align-items:center;gap:10px;">${S.LOGO_SVG(36)}<span style="font-size:24px;font-weight:800;">${active.brand}</span></div>
              <div class="login-hero-tagline">Architecture & Building Approval Management</div>
              <p class="login-hero-desc">Three dedicated portals for Admin, Employees, and Customers — ensuring every work update is verified and approved by Admin before reaching Customers.</p>
              <div class="login-hero-list">
                <div>✅ Admin: Create Projects, Pipelines, Tasks, Approve Updates & Payments</div>
                <div>✅ Employee: View Assigned Projects, Tasks, Site Visits & Submit Proof</div>
                <div>✅ Customer: Track Approved Progress, Drawings, Certificates & Payments</div>
              </div>
            </div>
            <div class="login-form-pane">
              <h2 class="login-heading">Sign In to ${active.brand}</h2>
              <p class="login-sub">Select your portal role to continue</p>
              <div class="role-tabs-grid">
                ${roles.map((r) => `<button type="button" class="role-tab-card ${st.loginRole === r.role ? 'active' : ''}" data-pick-role="${r.role}"><span>${r.icon}</span><span>${r.label}</span></button>`).join('')}
              </div>
              <div class="auth-mode-row">
                <button type="button" class="chip ${st.loginMode === 'password' ? 'active' : ''}" style="flex:1;" data-lmode="password">Password Login</button>
                <button type="button" class="chip ${st.loginMode === 'otp' ? 'active' : ''}" style="flex:1;" data-lmode="otp">OTP Login</button>
              </div>
              <div class="input-group"><span>✉️</span><input id="lId" placeholder="Email / Mobile Number" /></div>
              ${st.loginMode === 'password'
                ? `<div class="input-group"><span>🔒</span><input id="lPwd" type="${st.showPwd ? 'text' : 'password'}" placeholder="Password" /><button type="button" id="eyeBtn" class="eye-btn">${st.showPwd ? '🙈' : '👁️'}</button></div>`
                : `<div class="input-group"><span>🔢</span><input id="lOtp" placeholder="Enter 4-digit OTP (Demo: 1234)" /></div>`}
              ${st.loginError ? `<div class="error-banner">${st.loginError}</div>` : ''}
              <button type="button" id="loginBtn" class="btn-primary">Login to ${active.label} Portal</button>
              <button type="button" id="fillDemoBtn" class="demo-pill">Tap to fill demo (${active.label}): ${active.demo} / password123</button>
            </div>
          </div>
        </div>`;

      root.querySelectorAll('[data-pick-role]').forEach((b) => { b.onclick = () => { st.loginRole = b.dataset.pickRole; st.loginError = null; render(); }; });
      root.querySelectorAll('[data-lmode]').forEach((b) => { b.onclick = () => { st.loginMode = b.dataset.lmode; st.loginError = null; render(); }; });
      if (document.getElementById('eyeBtn')) document.getElementById('eyeBtn').onclick = () => { st.showPwd = !st.showPwd; render(); };
      document.getElementById('fillDemoBtn').onclick = () => {
        document.getElementById('lId').value = active.demo;
        if (document.getElementById('lPwd')) document.getElementById('lPwd').value = 'password123';
        if (document.getElementById('lOtp')) document.getElementById('lOtp').value = '1234';
      };
      document.getElementById('loginBtn').onclick = () => {
        const idv = document.getElementById('lId').value.trim().toLowerCase();
        const found = st.data.users.find((u) => u.role === st.loginRole && (u.email.toLowerCase() === idv || u.phone === idv));
        if (!found) { st.loginError = `No ${st.loginRole} account found.`; render(); return; }
        if (found.status !== 'Active') { st.loginError = 'Account deactivated by Admin.'; render(); return; }
        if (st.loginMode === 'password') {
          if (found.password !== document.getElementById('lPwd').value) { st.loginError = 'Incorrect password.'; render(); return; }
        } else {
          if (document.getElementById('lOtp').value.trim() !== '1234') { st.loginError = 'Invalid OTP (use 1234 for demo).'; render(); return; }
        }
        st.userId = found.id; st.page = 'dashboard'; st.loginError = null; st.notifOpen = false; S.persist(); S.toast(`Welcome, ${found.name}!`); render();
      };
      return;
    }

    const role = user.role;
    const brandTitle = role === 'admin' ? 'Project Admin' : role === 'employee' ? 'Employee Portal' : 'Project Portal';
    const sideNav = role === 'admin' ? window.AdminPortal.ADMIN_SIDEBAR : role === 'employee' ? window.EmployeePortal.EMP_SIDEBAR : window.CustomerPortal.CUST_SIDEBAR;
    const footNav = role === 'admin' ? window.AdminPortal.ADMIN_MOBILE_FOOTER : role === 'employee' ? window.EmployeePortal.EMP_FOOTER : window.CustomerPortal.CUST_FOOTER;
    const pendingBadge = st.data.updateApprovals.filter((u) => u.status === 'Pending').length;
    const unread = st.data.notifications.filter((n) => n.role === role && !n.read).length;

    let mainHtml = '';
    if (st.notifOpen) {
      const items = st.data.notifications.filter((n) => n.role === role);
      mainHtml = `<div class="page-head"><h1 class="page-title">Notifications</h1><button type="button" id="markReadBtn" class="link-btn">Mark all read</button></div><div class="list-stack">${items.map((n) => `<div class="card" style="${!n.read ? 'border-color:var(--green-500);background:var(--green-50);' : ''}"><div class="card-title-row"><strong>${n.title}</strong><span style="font-size:11.5px;color:var(--text-400);">${n.time}</span></div><div style="font-size:13px;color:var(--text-700);">${n.message}</div></div>`).join('')}</div>`;
    } else if (role === 'admin') {
      mainHtml = window.AdminPortal.renderAdminPage(user);
    } else if (role === 'employee') {
      mainHtml = window.EmployeePortal.renderEmployeePage(user);
    } else {
      mainHtml = window.CustomerPortal.renderCustomerPage(user);
    }

    root.innerHTML = `
      <div class="portal-layout">
        <aside class="site-sidebar">
          <div class="sidebar-brand">${S.LOGO_SVG(28)}<strong style="font-size:18px;">${brandTitle}</strong></div>
          <div class="sidebar-nav">
            ${sideNav.map(([k, ic, lbl]) => `
              <button type="button" class="sidebar-link ${!st.notifOpen && st.page === k ? 'active' : ''}" data-go="${k}">
                <span>${ic} ${lbl}</span>
                ${role === 'admin' && k === 'approvals' && pendingBadge ? `<span class="sidebar-badge">${pendingBadge}</span>` : ''}
              </button>`).join('')}
          </div>
          <button type="button" id="sideLogoutBtn" class="sidebar-logout">🚪 Logout</button>
        </aside>
        <div class="site-main">
          <header class="mobile-header">
            <button type="button" id="mobMenuBtn" class="icon-btn" style="font-size:20px;">${st.notifOpen ? '←' : '☰'}</button>
            <div style="display:flex;align-items:center;gap:8px;">${S.LOGO_SVG(24)}<strong style="font-size:16.5px;">${brandTitle}</strong></div>
            <button type="button" id="mobBellBtn" class="icon-btn" style="font-size:18px;">🔔${unread ? '<span class="bell-dot"></span>' : ''}</button>
          </header>
          <header class="site-topbar">
            <div style="display:flex;align-items:center;gap:10px;">
              <strong style="font-size:17px;">${st.notifOpen ? 'Notifications' : (sideNav.find((x) => x[0] === st.page)?.[2] || brandTitle)}</strong>
            </div>
            <div style="display:flex;align-items:center;gap:12px;">
              <button type="button" id="webBellBtn" class="icon-btn" style="border:1px solid var(--border);background:#f8fafc;width:36px;height:36px;">🔔${unread ? '<span class="bell-dot"></span>' : ''}</button>
              <button type="button" class="chip active" data-go="${role === 'admin' ? 'settings' : 'profile'}">👤 ${user.name}</button>
            </div>
          </header>
          <main class="site-content">${mainHtml}</main>
          <nav class="mobile-bottom-nav">
            ${footNav.map(([k, ic, lbl]) => `<button type="button" class="bottom-tab ${!st.notifOpen && st.page === k ? 'active' : ''}" data-go="${k}"><span>${ic}</span><span>${lbl}</span></button>`).join('')}
          </nav>
        </div>
        ${st.drawerOpen ? `
          <div class="drawer-overlay" id="drawerOv"><div class="drawer-panel" onclick="event.stopPropagation()">
            <div class="sidebar-brand" style="padding:18px 14px;">${S.LOGO_SVG(26)}<strong>${brandTitle}</strong></div>
            <div class="sidebar-nav" style="padding:10px;">${sideNav.map(([k, ic, lbl]) => `<button type="button" class="sidebar-link ${st.page === k ? 'active' : ''}" data-go="${k}"><span>${ic} ${lbl}</span></button>`).join('')}</div>
            <button type="button" id="drawerLogoutBtn" class="sidebar-logout" style="margin:12px;">🚪 Logout</button>
          </div></div>` : ''}
        ${renderModal()}
      </div>`;

    // Global shell bindings
    document.querySelectorAll('[data-go]').forEach((el) => { el.onclick = () => { st.page = el.dataset.go; st.notifOpen = false; st.drawerOpen = false; render(); }; });
    const doLogout = () => { st.userId = null; st.drawerOpen = false; S.persist(); S.toast('Logged out'); render(); };
    if (document.getElementById('sideLogoutBtn')) document.getElementById('sideLogoutBtn').onclick = doLogout;
    if (document.getElementById('drawerLogoutBtn')) document.getElementById('drawerLogoutBtn').onclick = doLogout;
    if (document.getElementById('profLogoutBtn')) document.getElementById('profLogoutBtn').onclick = doLogout;
    if (document.getElementById('mobMenuBtn')) document.getElementById('mobMenuBtn').onclick = () => { if (st.notifOpen) st.notifOpen = false; else st.drawerOpen = true; render(); };
    if (document.getElementById('drawerOv')) document.getElementById('drawerOv').onclick = () => { st.drawerOpen = false; render(); };
    if (document.getElementById('mobBellBtn')) document.getElementById('mobBellBtn').onclick = () => { st.notifOpen = !st.notifOpen; render(); };
    if (document.getElementById('webBellBtn')) document.getElementById('webBellBtn').onclick = () => { st.notifOpen = !st.notifOpen; render(); };
    if (document.getElementById('markReadBtn')) document.getElementById('markReadBtn').onclick = () => { st.data.notifications.filter((n) => n.role === role).forEach((n) => { n.read = true; }); S.persist(); render(); };
    if (document.getElementById('cpSavePwd')) document.getElementById('cpSavePwd').onclick = () => {
      if (document.getElementById('cpOld').value !== user.password) return S.toast('Incorrect current password');
      const np = document.getElementById('cpNew').value; if (np.length < 6) return S.toast('Min 6 characters');
      user.password = np; S.persist(); S.toast('Password updated!'); render();
    };

    // Modals
    document.querySelectorAll('[data-open-modal]').forEach((el) => { el.onclick = () => { st.modal = el.dataset.openModal; render(); }; });
    document.querySelectorAll('[data-edit-u]').forEach((el) => { el.onclick = () => { st.modal = { type: 'editUser', userId: el.dataset.editU }; render(); }; });
    if (document.getElementById('mOv')) document.getElementById('mOv').onclick = () => { st.modal = null; render(); };
    if (document.getElementById('mClose')) document.getElementById('mClose').onclick = () => { st.modal = null; render(); };
    if (document.getElementById('mSaveBtn')) document.getElementById('mSaveBtn').onclick = () => {
      const m = st.modal;
      const d = st.data;
      if (m === 'addCustomer' || m === 'addEmployee') {
        const name = document.getElementById('mName').value.trim(); if (!name) return S.toast('Enter name');
        const isEmp = m === 'addEmployee';
        const rInfo = isEmp ? S.EMPLOYEE_ROLES.find((x) => x.role === document.getElementById('mRole').value) : null;
        d.users.unshift({
          id: `${isEmp ? 'emp' : 'cust'}-${Date.now()}`, name, email: document.getElementById('mEmail').value.trim() || `${name.toLowerCase().replace(/\s+/g, '')}@mail.com`,
          phone: document.getElementById('mPhone').value.trim() || '9800000000', password: document.getElementById('mPwd').value || 'password123',
          role: isEmp ? 'employee' : 'customer', status: 'Active', company: isEmp ? '' : (document.getElementById('mOrg')?.value || 'Client'),
          designation: rInfo?.role || '', empRole: rInfo?.role || '', responsibility: rInfo?.resp || '',
          photo: window.SanctionsMedia.generateRelatedSectionPhoto({ id: String(Date.now()), title: name, section: isEmp ? 'Employees' : 'Customers' })
        });
        S.log(`Created ${isEmp ? 'employee' : 'customer'} ${name}`);
      } else if (m === 'addTask') {
        const title = document.getElementById('mTitle').value.trim(); if (!title) return S.toast('Enter task title');
        d.tasks.unshift({
          id: `t-${Date.now()}`, title, projectId: document.getElementById('mProj').value, employeeId: document.getElementById('mEmp').value,
          desc: document.getElementById('mDesc').value || title, instructions: document.getElementById('mDesc').value,
          startDate: 'Today', dueDate: document.getElementById('mDue').value, category: 'Today',
          priority: document.getElementById('mPrio').value, status: 'In Progress', proofReq: 'Photo / Document'
        });
        S.log(`Task assigned: ${title}`);
      } else if (m === 'addPayment') {
        const amt = Number(document.getElementById('mAmt').value || 0);
        const pid = document.getElementById('mProj').value;
        d.payments.unshift({ id: `pay-${Date.now()}`, projectId: pid, customerId: 'cust-1', type: document.getElementById('mPayType').value, amount: amt, date: 'Today', ref: document.getElementById('mRef').value, status: 'Received' });
        d.paymentTotals.received += amt; d.paymentTotals.pending = Math.max(0, d.paymentTotals.pending - amt);
        S.log(`Payment recorded: ${S.inr(amt)}`);
      } else if (m === 'addDoc') {
        const docTitle = document.getElementById('mTitle').value || 'Drawing.pdf';
        const docCat = document.getElementById('mCat').value;
        d.documents.unshift({ id: `doc-${Date.now()}`, projectId: document.getElementById('mProj').value, name: docTitle, category: docCat, size: '2.0 MB', version: 'v1.0', uploadedBy: user.name, status: 'Approved', customerVisible: true, photo: window.SanctionsMedia.generateRelatedSectionPhoto({ id: String(Date.now()), title: docTitle, category: docCat, section: 'Documents & Drawings' }) });
      } else if (m === 'addQuery') {
        d.queries.unshift({ id: `q-${Date.now()}`, projectId: document.getElementById('mProj').value, raisedBy: user.name, assignedTo: 'emp-1', title: document.getElementById('mTitle').value || 'Query', desc: document.getElementById('mDesc').value, deadline: '05 Feb 2025', response: '', status: 'Open' });
      } else if (typeof m === 'object' && m.type === 'editUser') {
        const u = d.users.find((x) => x.id === m.userId);
        if (u) { u.name = document.getElementById('mName').value.trim(); u.email = document.getElementById('mEmail').value.trim(); u.phone = document.getElementById('mPhone').value.trim(); }
      }
      st.modal = null; S.persist(); S.toast('Saved!'); render();
    };

    if (role === 'admin') window.AdminPortal.bindAdminEvents(render);
    else if (role === 'employee') window.EmployeePortal.bindEmployeeEvents(user, render);
    else window.CustomerPortal.bindCustomerEvents(user, render);
  }

  render();
})();
