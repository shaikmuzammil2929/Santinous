(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  const ADMIN_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Dashboard'],
    ['projects', M.I('projects'), 'All Projects'],
    ['customers', M.I('customers'), 'Customers'],
    ['approvals', M.I('approvals'), 'Update Approvals'],
    ['employees', M.I('employees'), 'Employees'],
    ['meetings', M.I('schedule'), 'Meetings'],
    ['payments', M.I('payments'), 'Payments'],
    ['accounts', M.I('accounts'), 'Accounts'],
    ['attendance', M.I('attendance'), 'Attendance'],
    ['documents', M.I('documents'), 'Documents & Drawings'],
    ['queries', M.I('queries'), 'Queries'],
    ['settings', M.I('settings'), 'Settings'],
  ];

  const ADMIN_MOBILE_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'Projects'],
    ['approvals', M.I('approvals'), 'Approvals'],
    ['employees', M.I('employees'), 'Employees'],
    ['meetings', M.I('schedule'), 'Meetings'],
  ];

  function renderTimeline(stageIdx, isOnHold) {
    return `
      <div class="tl-connected">
        ${S.APPROVAL_STAGES.map((label, idx) => {
          const cls = idx < stageIdx ? 'done' : idx === stageIdx ? 'active' : 'pending';
          return `
            <div class="tl-node ${cls}">
              <div class="tl-node-dot">${cls === 'done' ? '✓' : cls === 'active' ? (isOnHold ? '⏸' : '●') : idx + 1}</div>
              <span>${label}</span>
            </div>`;
        }).join('')}
      </div>`;
  }

  function renderAdminPage(user) {
    const st = S.state;
    const d = st.data;
    const stats = S.getProjectStats();
    const fin = S.getFinancials();
    const upcomingMtgs = d.meetings.filter((m) => m.status === 'Upcoming');

    if (st.page === 'dashboard') {
      return `
        <div class="page-head">
          <h1 class="page-title">Admin Dashboard</h1>
          <span class="chip">${M.I('schedule', 14)} Live Overview</span>
        </div>

        <div class="kpi-grid-4">
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('projects')}</div><div><div class="kpi-val">${stats.totalProjects}</div><div class="kpi-label">Total Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('resume')}</div><div><div class="kpi-val">${stats.activeProjects}</div><div class="kpi-label">Active Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon" style="background:#fef3c7;color:#b45309;">${M.I('hold')}</div><div><div class="kpi-val">${stats.onHoldProjects}</div><div class="kpi-label">Projects On Hold</div></div></button>
          <button type="button" class="kpi-card" data-go="employees"><div class="kpi-icon">${M.I('employees')}</div><div><div class="kpi-val">${stats.totalEmployees}</div><div class="kpi-label">Total Employees</div></div></button>
          <button type="button" class="kpi-card" data-go="customers"><div class="kpi-icon">${M.I('customers')}</div><div><div class="kpi-val">${stats.totalCustomers}</div><div class="kpi-label">Total Customers</div></div></button>
          <button type="button" class="kpi-card" data-go="approvals"><div class="kpi-icon">${M.I('approvals')}</div><div><div class="kpi-val">${stats.pendingApprovals}</div><div class="kpi-label">Pending Approvals</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon danger">${M.I('alert')}</div><div><div class="kpi-val">${stats.overdueTasks}</div><div class="kpi-label">Overdue Tasks</div></div></button>
        </div>

        <div class="payment-banner" style="grid-template-columns: 220px repeat(3, 1fr);">
          <div class="payment-banner-head">${M.I('payments', 18)}<span>Financial Overview</span></div>
          <div class="payment-banner-cell"><div class="lbl">Total Project Value</div><div class="val">${S.inr(fin.totalValue)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Payment Received</div><div class="val">${S.inr(fin.received)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Pending Payments</div><div class="val" style="color:#b91c1c;">${S.inr(fin.pending)}</div></div>
        </div>

        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">${M.I('schedule', 16)} Upcoming Meetings (${upcomingMtgs.length})</h3>
            <button type="button" class="link-btn" data-go="meetings">View All ›</button>
          </div>
          <div class="grid-2">
            ${upcomingMtgs.slice(0, 4).map((m) => {
              const pr = d.projects.find((p) => p.id === m.projectId);
              const names = (m.employeeIds || []).map((eid) => d.users.find((u) => u.id === eid)?.name).filter(Boolean).join(', ');
              return `
                <div class="list-row">
                  <div class="row-icon">${M.I('video', 16)}</div>
                  <div style="flex:1;min-width:0;">
                    <strong>${m.title}</strong>
                    <div style="font-size:11.5px;color:var(--text-500);">${pr?.title || ''} • ${m.date} (${m.startTime} - ${m.endTime})<br>Participants: ${names || 'Team'} • ${m.mode}</div>
                  </div>
                  ${m.mode.includes('Online') && m.locationOrLink ? `<a href="${m.locationOrLink}" target="_blank" class="btn-primary btn-sm" style="text-decoration:none;">Join Meeting</a>` : `<span class="status-pill st-blue">${m.status}</span>`}
                </div>`;
            }).join('') || '<div style="font-size:13px;color:var(--text-500);">No upcoming meetings scheduled.</div>'}
          </div>
        </div>

        <div class="card">
          <div class="card-title-row"><h3 class="card-title">${M.I('reports', 16)} Project Progress</h3><button type="button" class="link-btn" data-go="projects">View All ›</button></div>
          <div class="list-stack">
            ${d.projects.slice(0, 4).map((p) => `
              <div style="cursor:pointer;" data-open-project="${p.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:13.5px;font-weight:700;">
                  <span>${p.title} <span class="status-pill ${p.status === 'On Hold' ? 'st-amber' : p.status === 'Completed' ? 'st-green' : 'st-blue'}" style="margin-left:6px;">${p.status}</span></span>
                  <span>${p.progress}%</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
              </div>`).join('')}
          </div>
        </div>`;
    }

    if (st.page === 'projects') {
      const cats = ['All Projects', 'In Progress', 'Under Review', 'On Hold', 'Completed', 'Pending'];
      const list = d.projects.filter((p) => {
        const mc = st.allProjectsFilter === 'All Projects' || p.status === st.allProjectsFilter;
        const mq = !st.projectSearch || p.title.toLowerCase().includes(st.projectSearch.toLowerCase()) || p.id.toLowerCase().includes(st.projectSearch.toLowerCase());
        return mc && mq;
      });
      return `
        <div class="page-head">
          <h1 class="page-title">All Projects (${list.length})</h1>
          <button type="button" class="btn-primary btn-sm hanging-action" data-open-modal="createProject">${M.I('plus', 15)} Create Project</button>
        </div>
        <div class="search-bar">${M.I('search', 16)}<input id="projSearchInp" value="${st.projectSearch}" placeholder="Search projects by name or ID..." /></div>
        <div class="chips-scroll">${cats.map((c) => `<button type="button" class="chip ${st.allProjectsFilter === c ? 'active' : ''}" data-pf="${c}">${c}</button>`).join('')}</div>
        <div class="grid-3">
          ${list.map((p) => {
            const client = d.users.find((u) => p.customerIds.includes(u.id));
            const emps = (p.employeeIds || []).map((eid) => d.users.find((u) => u.id === eid)?.name).filter(Boolean).join(', ');
            return `
              <div class="card" style="display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;gap:12px;align-items:center;">
                  ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, category: p.type, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:11px;color:var(--text-400);font-weight:700;">${p.id} • ${p.type}</div>
                    <strong style="font-size:14.5px;">${p.title}</strong>
                    <div style="font-size:11.5px;color:var(--text-500);">Client: <strong>${client?.name || 'Client'}</strong></div>
                  </div>
                </div>
                <div style="font-size:11.5px;color:var(--text-500);">
                  Team: ${emps || 'Unassigned'}<br>
                  Value: <strong>${S.inr(p.value)}</strong> • Created: ${p.createdDate}
                </div>
                <div style="display:flex;justify-content:space-between;font-size:12px;">
                  <span>Progress: <strong>${p.progress}%</strong></span>
                  <span class="status-pill ${p.status === 'On Hold' ? 'st-amber' : p.status === 'Completed' ? 'st-green' : 'st-blue'}">${p.status}</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
                <button type="button" class="btn-primary btn-sm" style="width:100%;margin-top:4px;" data-open-project="${p.id}">Open Workspace ${M.I('arrow', 14)}</button>
              </div>`;
          }).join('')}
        </div>`;
    }

    if (st.page === 'projectDetail') {
      return renderProjectWorkspace();
    }

    if (st.page === 'employees') {
      let emps = d.users.filter((u) => u.role === 'employee');
      if (st.empSearch) {
        const q = st.empSearch.toLowerCase();
        emps = emps.filter((e) => `${e.name} ${e.empCode} ${e.designation} ${e.email} ${e.phone}`.toLowerCase().includes(q));
      }
      return `
        <div class="page-head">
          <h1 class="page-title">Employees (${emps.length})</h1>
          <button type="button" class="btn-primary btn-sm hanging-action" data-open-modal="addEmployee">${M.I('plus', 15)} Add Employee</button>
        </div>
        <div class="search-bar">${M.I('search', 16)}<input id="empSearchInp" value="${st.empSearch}" placeholder="Search employees by name, ID, role..." /></div>
        <div class="grid-3">
          ${emps.map((e) => {
            const assigned = d.projects.filter((p) => p.employeeIds.includes(e.id)).map((p) => p.title);
            return `
              <div class="card">
                <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
                  ${M.renderAutoPhoto({ id: e.id, title: `${e.name} ${e.designation}`, section: 'Employees' }, e.photo, 'auto-thumb-sm')}
                  <div style="flex:1;min-width:0;">
                    <div class="card-title-row" style="margin-bottom:2px;"><strong>${e.name}</strong><span class="status-pill ${e.status === 'Active' ? 'st-green' : 'st-red'}">${e.status}</span></div>
                    <div style="font-size:11.5px;color:var(--text-500);">${e.empCode} • ${e.designation}</div>
                  </div>
                </div>
                <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">
                  📧 ${e.email}<br>📱 ${e.phone}<br>
                  🏢 Mode: <strong>${e.workMode || 'Work From Office'}</strong><br>
                  📚 Projects: ${assigned.length ? assigned.join(', ') : 'None'}
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="chip" data-toggle-u="${e.id}">${e.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
                  <button type="button" class="chip" data-edit-u="${e.id}">Edit</button>
                </div>
              </div>`;
          }).join('')}
        </div>`;
    }

    if (st.page === 'customers') {
      let custs = d.users.filter((u) => u.role === 'customer');
      if (st.customerSearch) {
        const q = st.customerSearch.toLowerCase();
        custs = custs.filter((c) => `${c.name} ${c.customerCode} ${c.company} ${c.email} ${c.phone}`.toLowerCase().includes(q));
      }
      if (st.customerFilter === 'Ongoing') {
        custs = custs.filter((c) => d.projects.some((p) => p.customerIds.includes(c.id) && p.status !== 'Completed'));
      } else if (st.customerFilter === 'Completed') {
        custs = custs.filter((c) => d.projects.some((p) => p.customerIds.includes(c.id) && p.status === 'Completed'));
      }
      return `
        <div class="page-head">
          <h1 class="page-title">Customers (${custs.length})</h1>
          <button type="button" class="btn-primary btn-sm hanging-action" data-open-modal="addCustomer">${M.I('plus', 15)} Add Customer</button>
        </div>
        <div class="search-bar">${M.I('search', 16)}<input id="custSearchInp" value="${st.customerSearch}" placeholder="Search customers by name, ID, mobile, email..." /></div>
        <div class="chips-scroll">
          ${['All', 'Ongoing', 'Completed'].map((f) => `<button type="button" class="chip ${st.customerFilter === f ? 'active' : ''}" data-cflt="${f}">${f}</button>`).join('')}
        </div>
        <div class="grid-3">
          ${custs.map((c) => {
            const relProjs = d.projects.filter((p) => p.customerIds.includes(c.id));
            return `
              <div class="card">
                <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
                  ${M.renderAutoPhoto({ id: c.id, title: `${c.name} ${c.company}`, section: 'Customers' }, c.photo, 'auto-thumb-sm')}
                  <div style="flex:1;min-width:0;">
                    <div class="card-title-row" style="margin-bottom:2px;"><strong>${c.name}</strong><span class="status-pill ${c.status === 'Active' ? 'st-green' : 'st-red'}">${c.status}</span></div>
                    <div style="font-size:11.5px;color:var(--text-500);">${c.customerCode || c.id} • ${c.company}</div>
                  </div>
                </div>
                <div style="font-size:12px;color:var(--text-500);margin-bottom:10px;">
                  📱 ${c.phone}<br>📧 ${c.email}<br>
                  📚 Projects: ${relProjs.map((p) => p.title).join(', ') || 'None'}
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="chip" data-view-cust="${c.id}">${M.I('eye', 13)} View Customer</button>
                  <button type="button" class="btn-primary btn-sm" data-cust-pwd="${c.id}">${M.I('key', 13)} Create Password</button>
                </div>
              </div>`;
          }).join('')}
        </div>`;
    }

    if (st.page === 'meetings') {
      const mtgs = d.meetings;
      const list = mtgs.filter((m) => st.meetingFilter === 'All' || m.status === st.meetingFilter);
      return `
        <div class="page-head">
          <h1 class="page-title">My Meetings (${mtgs.length})</h1>
          <button type="button" class="btn-primary btn-sm hanging-action" data-open-modal="scheduleMeeting">${M.I('plus', 15)} Schedule Meeting</button>
        </div>
        <div class="chips-scroll">
          ${['All', 'Upcoming', 'Completed', 'Cancelled'].map((f) => `<button type="button" class="chip ${st.meetingFilter === f ? 'active' : ''}" data-mflt="${f}">${f} (${f === 'All' ? mtgs.length : mtgs.filter((x) => x.status === f).length})</button>`).join('')}
        </div>
        <div class="grid-2">
          ${list.map((m) => {
            const pr = d.projects.find((p) => p.id === m.projectId);
            const cust = d.users.find((u) => u.id === m.customerId);
            const emps = (m.employeeIds || []).map((eid) => d.users.find((u) => u.id === eid)?.name).filter(Boolean).join(', ');
            return `
              <div class="card">
                <div class="card-title-row"><strong>${m.title}</strong><span class="status-pill ${m.status === 'Upcoming' ? 'st-blue' : m.status === 'Completed' ? 'st-green' : 'st-red'}">${m.status}</span></div>
                <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">
                  📚 Project: <strong>${pr?.title || ''}</strong><br>
                  👥 Participants: ${cust?.name || 'Client'}, ${emps}<br>
                  📅 ${m.date} • 🕒 ${m.startTime} – ${m.endTime}<br>
                  📍 ${m.mode}: ${m.locationOrLink || ''}
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${m.status === 'Upcoming' ? `<button type="button" class="chip" data-mtg-cancel="${m.id}" style="color:#dc2626;">Cancel</button>` : ''}
                  ${m.mode.includes('Online') && m.locationOrLink && m.status === 'Upcoming' ? `<a href="${m.locationOrLink}" target="_blank" class="btn-primary btn-sm" style="text-decoration:none;">Join Meeting</a>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>`;
    }

    if (st.page === 'approvals') {
      return `
        <div class="page-head"><h1 class="page-title">Update Approvals</h1></div>
        <div class="info-banner">Updating a project's approval stage or approving an update synchronizes across Admin, Employee, and Customer portals.</div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Project Approval Stages</h3>
          <div class="list-stack">
            ${d.projects.map((p) => {
              const client = d.users.find((u) => p.customerIds.includes(u.id));
              const emp = d.users.find((u) => p.employeeIds.includes(u.id));
              return `
                <div class="list-row" style="flex-wrap:wrap;">
                  <div style="flex:1;min-width:200px;">
                    <strong>${p.title} (${p.id})</strong>
                    <div style="font-size:12px;color:var(--text-500);">Client: ${client?.name || ''} • Lead: ${emp?.name || ''} • Updated: ${p.createdDate}</div>
                  </div>
                  <select class="chip" data-upd-proj-stage="${p.id}">
                    ${S.APPROVAL_STAGES.map((stg, idx) => `<option value="${idx}" ${p.approvalStageIndex === idx ? 'selected' : ''}>${idx + 1}. ${stg}</option>`).join('')}
                  </select>
                </div>`;
            }).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-title-row"><h3 class="card-title">Employee Update Submissions</h3></div>
          <div class="chips-scroll">${['Pending', 'Approved', 'Rejected'].map((f) => `<button type="button" class="chip ${st.approvalFilter === f ? 'active' : ''}" data-af="${f}">${f} (${d.updateApprovals.filter((x) => x.status === f).length})</button>`).join('')}</div>
          <div class="list-stack">
            ${d.updateApprovals.filter((x) => x.status === st.approvalFilter).map((u) => {
              const pr = d.projects.find((p) => p.id === u.projectId);
              return `
                <div class="list-row">
                  <div class="row-icon">${M.I('approvals', 16)}</div>
                  <div style="flex:1;min-width:0;"><strong>${u.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${pr?.title || ''} • By ${u.submittedBy} • ${u.date} • ${u.progress}%</div></div>
                  <span class="status-pill ${u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' ? 'st-red' : 'st-amber'}">${u.status}</span>
                  ${u.status === 'Pending' ? `<button type="button" class="btn-primary btn-sm" data-open-review="${u.id}">Review</button>` : ''}
                </div>`;
            }).join('') || '<div style="font-size:13px;color:var(--text-500);">No items in this category.</div>'}
          </div>
        </div>`;
    }

    if (st.page === 'payments') {
      return `
        <div class="page-head">
          <h1 class="page-title">Payments</h1>
          <button type="button" class="btn-primary btn-sm hanging-action" data-open-modal="addPayment">${M.I('plus', 15)} Record Payment</button>
        </div>
        <div class="payment-banner" style="grid-template-columns: 200px repeat(3, 1fr);">
          <div class="payment-banner-head">${M.I('payments', 18)}<span>Payment Summary</span></div>
          <div class="payment-banner-cell"><div class="lbl">Total Project Value</div><div class="val">${S.inr(fin.totalValue)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Payment Received</div><div class="val">${S.inr(fin.received)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Pending Payments</div><div class="val" style="color:#b91c1c;">${S.inr(fin.pending)}</div></div>
        </div>
        <div class="card data-table-wrap">
          <table class="data-table"><thead><tr><th>INVOICE NO</th><th>CUSTOMER</th><th>PROJECT</th><th>DATE</th><th>METHOD</th><th>REF</th><th>AMOUNT</th><th>STATUS</th><th>INVOICE</th></tr></thead><tbody>
            ${d.payments.map((p) => {
              const pr = d.projects.find((x) => x.id === p.projectId);
              const cust = d.users.find((u) => u.id === p.customerId);
              return `<tr><td><strong>${p.invoiceNo}</strong></td><td>${cust?.name || ''}</td><td>${pr?.title || p.projectId}</td><td>${p.date}</td><td>${p.method || 'UPI'}</td><td>${p.ref}</td><td><strong>${S.inr(p.amount)}</strong></td><td><span class="status-pill st-green">${p.status}</span></td><td><button type="button" class="chip" data-view-inv="${p.id}">View Invoice</button></td></tr>`;
            }).join('')}
          </tbody></table>
        </div>`;
    }

    if (st.page === 'accounts') {
      return `
        <div class="page-head"><h1 class="page-title">Accounts & Project Ledger</h1></div>
        <div class="payment-banner" style="grid-template-columns: 200px repeat(3, 1fr);">
          <div class="payment-banner-head">${M.I('accounts', 18)}<span>Collection (${fin.pct}%)</span></div>
          <div class="payment-banner-cell"><div class="lbl">Total Project Value</div><div class="val">${S.inr(fin.totalValue)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Payment Received</div><div class="val">${S.inr(fin.received)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Pending Payments</div><div class="val" style="color:#b91c1c;">${S.inr(fin.pending)}</div></div>
        </div>
        <div class="card data-table-wrap">
          <table class="data-table"><thead><tr><th>PROJECT</th><th>CLIENT</th><th>TOTAL VALUE</th><th>RECEIVED</th><th>PENDING</th><th>PROGRESS</th></tr></thead><tbody>
            ${d.projects.map((p) => {
              const cust = d.users.find((u) => p.customerIds.includes(u.id));
              const rec = d.payments.filter((x) => x.projectId === p.id && x.status === 'Paid').reduce((s, x) => s + Number(x.amount || 0), 0);
              const pend = Math.max(0, Number(p.value || 0) - rec);
              const pct = p.value ? Math.round((rec / p.value) * 100) : 0;
              return `<tr><td><strong>${p.title}</strong></td><td>${cust?.name || ''}</td><td>${S.inr(p.value)}</td><td style="color:#15803d;font-weight:700;">${S.inr(rec)}</td><td style="color:#b91c1c;font-weight:700;">${S.inr(pend)}</td><td>${pct}%</td></tr>`;
            }).join('')}
          </tbody></table>
        </div>`;
    }

    if (st.page === 'attendance') {
      const emps = d.users.filter((u) => u.role === 'employee');
      const filteredAtt = d.attendance.filter((a) => {
        const md = !st.attDateFilter || a.date === st.attDateFilter;
        const me = st.attEmpFilter === 'All' || a.employeeId === st.attEmpFilter;
        const mm = st.attModeFilter === 'All' || a.workMode === st.attModeFilter;
        return md && me && mm;
      });
      return `
        <div class="page-head"><h1 class="page-title">Attendance Management</h1></div>
        <div class="card">
          <div class="form-grid-2" style="margin-bottom:0;">
            <div class="input-group"><input id="attDateFlt" type="date" value="${st.attDateFilter}" /></div>
            <div class="input-group"><select id="attEmpFlt"><option value="All">All Employees</option>${emps.map((e) => `<option value="${e.id}" ${st.attEmpFilter === e.id ? 'selected' : ''}>${e.name}</option>`).join('')}</select></div>
            <div class="input-group"><select id="attModeFlt"><option value="All">All Work Modes</option><option ${st.attModeFilter === 'Work From Office' ? 'selected' : ''}>Work From Office</option><option ${st.attModeFilter === 'Work From Home' ? 'selected' : ''}>Work From Home</option></select></div>
            <button type="button" id="attClearFlt" class="chip">Clear Filters</button>
          </div>
        </div>
        <div class="card data-table-wrap">
          <table class="data-table"><thead><tr><th>EMPLOYEE</th><th>DATE</th><th>WORK MODE</th><th>CHECK-IN</th><th>CHECK-OUT</th><th>HOURS</th><th>STATUS</th></tr></thead><tbody>
            ${filteredAtt.map((a) => {
              const emp = d.users.find((u) => u.id === a.employeeId);
              return `<tr><td><strong>${emp?.name || a.employeeId}</strong></td><td>${a.date}</td><td>${a.workMode || emp?.workMode || 'Office'}</td><td>${a.checkIn || '—'}</td><td>${a.checkOut || '—'}</td><td>${a.workingHours || '—'}</td><td><span class="status-pill st-green">${a.status}</span></td></tr>`;
            }).join('') || '<tr><td colspan="7">No attendance records match filter.</td></tr>'}
          </tbody></table>
        </div>`;
    }

    if (st.page === 'documents') {
      // Strictly project-wise Documents & Drawings (NO Upload Documents, Approved Documents, Approve Documents buttons)
      if (st.docProjectViewId && st.docViewKind) {
        const pr = d.projects.find((p) => p.id === st.docProjectViewId);
        const items = d.documents.filter((doc) => doc.projectId === st.docProjectViewId && doc.kind === st.docViewKind);
        const isDrw = st.docViewKind === 'drawing';
        return `
          <div class="page-head">
            <div style="display:flex;align-items:center;gap:10px;">
              <button type="button" class="chip" id="docBackBtn">← Back to Projects</button>
              <h1 class="page-title">${pr?.title || ''} — ${isDrw ? 'Drawings' : 'Documents'}</h1>
            </div>
          </div>
          <div class="card data-table-wrap">
            <table class="data-table"><thead><tr><th>${isDrw ? 'DRAWING NAME' : 'DOCUMENT NAME'}</th><th>TYPE</th>${isDrw ? '<th>VERSION</th>' : ''}<th>UPLOADED BY</th><th>UPLOAD DATE</th>${!isDrw ? '<th>STATUS</th>' : ''}<th>PREVIEW / DOWNLOAD</th></tr></thead><tbody>
              ${items.map((item) => `
                <tr>
                  <td><strong>${item.name}</strong></td>
                  <td>${item.type}</td>
                  ${isDrw ? `<td>${item.version}</td>` : ''}
                  <td>${item.uploadedBy}</td>
                  <td>${item.uploadDate}</td>
                  ${!isDrw ? `<td><span class="status-pill ${item.status === 'Approved' ? 'st-green' : 'st-amber'}">${item.status}</span></td>` : ''}
                  <td><div style="display:flex;gap:6px;"><button type="button" class="chip" data-prev-doc="${item.id}">${M.I('eye', 13)} Preview</button><button type="button" class="chip" data-dl-doc="${item.name}">${M.I('download', 13)} Download</button></div></td>
                </tr>`).join('') || `<tr><td colspan="6">No ${isDrw ? 'drawings' : 'documents'} uploaded for this project yet.</td></tr>`}
            </tbody></table>
          </div>`;
      }
      return `
        <div class="page-head"><h1 class="page-title">Documents & Drawings</h1></div>
        <div class="grid-3">
          ${d.projects.map((p) => {
            const client = d.users.find((u) => p.customerIds.includes(u.id));
            return `
              <div class="card">
                <div style="font-size:11px;color:var(--text-400);font-weight:700;">${p.id}</div>
                <strong style="font-size:15px;">${p.title}</strong>
                <div style="font-size:12px;color:var(--text-500);margin:4px 0 8px;">Client: <strong>${client?.name || 'Client'}</strong> • <span class="status-pill ${p.status === 'On Hold' ? 'st-amber' : 'st-green'}">${p.status}</span></div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="chip" data-open-project="${p.id}">View Project</button>
                  <button type="button" class="btn-primary btn-sm" data-view-pdocs="${p.id}">${M.I('documents', 13)} View Documents</button>
                  <button type="button" class="chip" data-view-pdrws="${p.id}">${M.I('drawings', 13)} View Drawings</button>
                </div>
              </div>`;
          }).join('')}
        </div>`;
    }

    if (st.page === 'queries') {
      return renderQueriesPage(user);
    }

    // Settings
    return `
      <div class="page-head"><h1 class="page-title">Settings</h1><div style="display:flex;gap:8px;"><button type="button" id="backupJsonBtn" class="btn-primary btn-sm">${M.I('download', 14)} Data Backup (JSON)</button><button type="button" id="resetDemoBtn" class="chip">Reset Demo Data</button></div></div>
      <div class="card"><h3 class="card-title" style="margin-bottom:8px;">System Security & Synchronization</h3><p style="font-size:13px;color:var(--text-700);">All user passwords are stored as cryptographic hashes. Changes made in Admin, Employee, or Customer panels synchronize immediately across persistent storage.</p></div>`;
  }

  function renderQueriesPage(user) {
    const st = S.state;
    const d = st.data;
    const q = d.queries.find((x) => x.id === st.selectedQueryId) || d.queries[0];
    return `
      <div class="page-head"><h1 class="page-title">Queries & Conversations</h1></div>
      <div class="grid-2">
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">All Project Queries (${d.queries.length})</h3>
          <div class="list-stack">
            ${d.queries.map((item) => {
              const pr = d.projects.find((p) => p.id === item.projectId);
              return `
                <div class="list-row" style="cursor:pointer;${q?.id === item.id ? 'border-color:var(--green-600);background:var(--green-50);' : ''}" data-pick-q="${item.id}">
                  <div style="flex:1;"><strong>${item.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${pr?.title || ''} • By ${item.raisedByName} • ${item.date}</div></div>
                  ${item.unreadByAdmin ? '<span class="status-pill st-blue">New</span>' : ''}
                  <span class="status-pill ${item.status === 'Resolved' ? 'st-green' : 'st-amber'}">${item.status}</span>
                </div>`;
            }).join('') || '<div style="font-size:13px;color:var(--text-500);">No queries yet.</div>'}
          </div>
        </div>
        <div class="card">
          ${q ? `
            <div class="card-title-row">
              <strong>${q.title}</strong>
              ${q.status !== 'Resolved' ? `<button type="button" class="btn-primary btn-sm" data-resolve-q="${q.id}">Mark Resolved</button>` : '<span class="status-pill st-green">Resolved</span>'}
            </div>
            ${q.attachment ? `<div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">📎 Attachment: ${q.attachment}</div>` : ''}
            <div class="chat-thread">
              ${(q.messages || []).map((m) => `
                <div class="chat-bubble ${m.role === 'admin' ? 'me' : 'other'}">
                  <div><strong>${m.senderName}</strong></div>
                  <div>${m.text}</div>
                  <div class="chat-meta">${m.time}</div>
                </div>`).join('')}
            </div>
            <div style="display:flex;gap:8px;">
              <input id="admChatInp" class="input-group" style="margin:0;flex:1;" placeholder="Reply to query..." />
              <button type="button" id="admChatSend" class="btn-primary btn-sm">${M.I('send', 14)} Send</button>
            </div>` : 'Select a query'}
        </div>
      </div>`;
  }

  function renderProjectWorkspace() {
    const st = S.state;
    const d = st.data;
    const p = d.projects.find((x) => x.id === st.selectedProjectId) || d.projects[0];
    const cust = d.users.find((u) => p.customerIds.includes(u.id));
    const emps = (p.employeeIds || []).map((eid) => d.users.find((u) => u.id === eid)).filter(Boolean);
    const pPay = d.payments.filter((x) => x.projectId === p.id && x.status === 'Paid').reduce((s, x) => s + Number(x.amount || 0), 0);
    const isOnHold = p.status === 'On Hold';

    return `
      <div class="page-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <button type="button" class="chip" data-go="projects">← Back</button>
          <h1 class="page-title">${p.title}</h1>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="status-pill ${isOnHold ? 'st-amber' : p.status === 'Completed' ? 'st-green' : 'st-blue'}">${p.status}</span>
          ${isOnHold
            ? `<button type="button" id="resumeProjBtn" class="btn-primary btn-sm">${M.I('resume', 15)} Resume</button>`
            : `<button type="button" id="holdProjBtn" class="btn-outline btn-sm" style="border-color:#d97706;color:#b45309;width:auto;">${M.I('hold', 15)} Hold</button>`}
        </div>
      </div>

      <div class="card">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px;">
          ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
          <div style="flex:1;min-width:0;">
            <div style="font-size:11.5px;color:var(--text-400);font-weight:700;">${p.id} • ${p.type}</div>
            <div style="font-size:13px;color:var(--text-700);margin:2px 0;">${p.description}</div>
            <div style="font-size:12px;color:var(--text-500);">📍 Assigned Site: <strong>${p.assignedSite || p.location}</strong></div>
          </div>
        </div>
        <div style="font-size:13px;font-weight:800;margin-bottom:6px;">Approval Progress (${p.progress}%)</div>
        ${renderTimeline(p.approvalStageIndex || 0, isOnHold)}
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 class="card-title" style="margin-bottom:8px;">Customer & Team Information</h3>
          <p style="font-size:13px;margin:4px 0;"><strong>Customer:</strong> ${cust?.name || 'Client'} (${cust?.phone || ''})</p>
          <p style="font-size:13px;margin:4px 0;"><strong>Assigned Employees:</strong> ${emps.map((e) => `${e.name} (${e.designation})`).join(', ') || 'None'}</p>
          <p style="font-size:13px;margin:4px 0;"><strong>Drawing Status:</strong> ${p.drawingStatus || 'In Progress'} • <strong>Document Status:</strong> ${p.documentStatus || 'Verified'}</p>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:8px;">Payment Information</h3>
          <p style="font-size:13px;margin:4px 0;"><strong>Total Value:</strong> ${S.inr(p.value)}</p>
          <p style="font-size:13px;margin:4px 0;color:#15803d;"><strong>Payment Received:</strong> ${S.inr(pPay)}</p>
          <p style="font-size:13px;margin:4px 0;color:#b91c1c;"><strong>Pending Payment:</strong> ${S.inr(Math.max(0, p.value - pPay))}</p>
        </div>
      </div>`;
  }

  function bindAdminEvents(render) {
    const st = S.state;
    const d = st.data;
    document.querySelectorAll('[data-open-project]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.openProject; st.page = 'projectDetail'; render(); }; });
    document.querySelectorAll('[data-pf]').forEach((el) => { el.onclick = () => { st.allProjectsFilter = el.dataset.pf; render(); }; });
    if (document.getElementById('projSearchInp')) document.getElementById('projSearchInp').oninput = (e) => { st.projectSearch = e.target.value; render(); };
    if (document.getElementById('empSearchInp')) document.getElementById('empSearchInp').oninput = (e) => { st.empSearch = e.target.value; render(); };
    if (document.getElementById('custSearchInp')) document.getElementById('custSearchInp').oninput = (e) => { st.customerSearch = e.target.value; render(); };
    document.querySelectorAll('[data-cflt]').forEach((el) => { el.onclick = () => { st.customerFilter = el.dataset.cflt; render(); }; });

    if (document.getElementById('holdProjBtn')) document.getElementById('holdProjBtn').onclick = () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId); if (!p) return;
      p.status = 'On Hold';
      (p.employeeIds || []).forEach((eid) => S.notify('employee', eid, 'Project Put On Hold', `${p.title} has been put On Hold by Admin.`));
      (p.customerIds || []).forEach((cid) => S.notify('customer', cid, 'Project Status: On Hold', `${p.title} is currently On Hold.`));
      S.log(`Put project ${p.title} On Hold`);
      S.persist(); S.toast(`${p.title} is now On Hold`); render();
    };
    if (document.getElementById('resumeProjBtn')) document.getElementById('resumeProjBtn').onclick = () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId); if (!p) return;
      p.status = 'In Progress';
      (p.employeeIds || []).forEach((eid) => S.notify('employee', eid, 'Project Resumed', `${p.title} has been resumed to In Progress.`));
      (p.customerIds || []).forEach((cid) => S.notify('customer', cid, 'Project Resumed', `${p.title} is back In Progress.`));
      S.log(`Resumed project ${p.title}`);
      S.persist(); S.toast(`${p.title} resumed to In Progress`); render();
    };

    document.querySelectorAll('[data-toggle-u]').forEach((el) => { el.onclick = () => { const u = d.users.find((x) => x.id === el.dataset.toggleU); if (u) { u.status = u.status === 'Active' ? 'Inactive' : 'Active'; S.persist(); render(); } }; });
    document.querySelectorAll('[data-view-cust]').forEach((el) => { el.onclick = () => { st.modal = { type: 'viewCustomer', userId: el.dataset.viewCust }; render(); }; });
    document.querySelectorAll('[data-cust-pwd]').forEach((el) => { el.onclick = () => { st.modal = { type: 'custPassword', userId: el.dataset.custPwd, tempPwd: '' }; render(); }; });
    document.querySelectorAll('[data-mflt]').forEach((el) => { el.onclick = () => { st.meetingFilter = el.dataset.mflt; render(); }; });
    document.querySelectorAll('[data-mtg-cancel]').forEach((el) => { el.onclick = () => { const m = d.meetings.find((x) => x.id === el.dataset.mtgCancel); if (m) { m.status = 'Cancelled'; S.persist(); S.toast('Meeting cancelled'); render(); } }; });

    document.querySelectorAll('[data-upd-proj-stage]').forEach((el) => {
      el.onchange = () => {
        const p = d.projects.find((x) => x.id === el.dataset.updProjStage);
        if (p) {
          const idx = Number(el.value);
          p.approvalStageIndex = idx;
          p.progress = Math.round(((idx + 1) / S.APPROVAL_STAGES.length) * 100);
          if (idx === S.APPROVAL_STAGES.length - 1) p.status = 'Completed';
          S.log(`Updated ${p.title} stage to ${S.APPROVAL_STAGES[idx]}`);
          S.persist(); S.toast(`Stage updated to ${S.APPROVAL_STAGES[idx]}`); render();
        }
      };
    });
    document.querySelectorAll('[data-af]').forEach((el) => { el.onclick = () => { st.approvalFilter = el.dataset.af; render(); }; });
    document.querySelectorAll('[data-open-review]').forEach((el) => { el.onclick = () => { st.modal = { type: 'reviewUpdate', updateId: el.dataset.openReview }; render(); }; });

    if (document.getElementById('attDateFlt')) document.getElementById('attDateFlt').onchange = (e) => { st.attDateFilter = e.target.value; render(); };
    if (document.getElementById('attEmpFlt')) document.getElementById('attEmpFlt').onchange = (e) => { st.attEmpFilter = e.target.value; render(); };
    if (document.getElementById('attModeFlt')) document.getElementById('attModeFlt').onchange = (e) => { st.attModeFilter = e.target.value; render(); };
    if (document.getElementById('attClearFlt')) document.getElementById('attClearFlt').onclick = () => { st.attDateFilter = ''; st.attEmpFilter = 'All'; st.attModeFilter = 'All'; render(); };

    document.querySelectorAll('[data-view-pdocs]').forEach((el) => { el.onclick = () => { st.docProjectViewId = el.dataset.viewPdocs; st.docViewKind = 'document'; render(); }; });
    document.querySelectorAll('[data-view-pdrws]').forEach((el) => { el.onclick = () => { st.docProjectViewId = el.dataset.viewPdrws; st.docViewKind = 'drawing'; render(); }; });
    if (document.getElementById('docBackBtn')) document.getElementById('docBackBtn').onclick = () => { st.docProjectViewId = null; st.docViewKind = null; render(); };
    document.querySelectorAll('[data-prev-doc]').forEach((el) => { el.onclick = () => { st.modal = { type: 'previewDoc', docId: el.dataset.prevDoc }; render(); }; });
    document.querySelectorAll('[data-dl-doc]').forEach((el) => { el.onclick = () => S.downloadTextFile(el.dataset.dlDoc, `Sanctions File: ${el.dataset.dlDoc}\nDownloaded: ${new Date().toLocaleString()}`); });
    document.querySelectorAll('[data-view-inv]').forEach((el) => { el.onclick = () => { st.modal = { type: 'invoice', paymentId: el.dataset.viewInv }; render(); }; });

    document.querySelectorAll('[data-pick-q]').forEach((el) => {
      el.onclick = () => {
        st.selectedQueryId = el.dataset.pickQ;
        const q = d.queries.find((x) => x.id === st.selectedQueryId);
        if (q) { q.unreadByAdmin = false; S.persist(); }
        render();
      };
    });
    document.querySelectorAll('[data-resolve-q]').forEach((el) => {
      el.onclick = () => { const q = d.queries.find((x) => x.id === el.dataset.resolveQ); if (q) { q.status = 'Resolved'; S.persist(); S.toast('Query marked Resolved'); render(); } };
    });
    if (document.getElementById('admChatSend')) document.getElementById('admChatSend').onclick = () => {
      const q = d.queries.find((x) => x.id === st.selectedQueryId);
      const txt = document.getElementById('admChatInp').value.trim();
      if (!q || !txt) return;
      q.messages.push({ id: `m-${Date.now()}`, senderId: user.id, senderName: user.name, role: 'admin', text: txt, time: 'Just now' });
      q.unreadByUser = true;
      S.notify('customer', q.customerId, 'Admin Replied to Query', `${q.title}: ${txt}`);
      S.persist(); render();
    };
    if (document.getElementById('backupJsonBtn')) document.getElementById('backupJsonBtn').onclick = () => S.downloadTextFile('sanctions-backup.json', JSON.stringify(d, null, 2), 'application/json');
    if (document.getElementById('resetDemoBtn')) document.getElementById('resetDemoBtn').onclick = () => { S.resetDemo(); S.toast('Demo data reset'); render(); };
  }

  window.AdminPortal = { ADMIN_SIDEBAR, ADMIN_MOBILE_FOOTER, renderTimeline, renderAdminPage, bindAdminEvents };
})();
