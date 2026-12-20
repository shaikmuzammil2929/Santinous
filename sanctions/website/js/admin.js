(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  // Cleaned Admin Sidebar per reference images (removed Create Project, Pipelines, Employees, Tasks, Schedule, Site Visits, Queries, Reports)
  const ADMIN_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Dashboard'],
    ['projects', M.I('projects'), 'All Projects'],
    ['customers', M.I('customers'), 'Customers'],
    ['approvals', M.I('approvals'), 'Update Approvals'],
    ['documents', M.I('documents'), 'Documents & Drawings'],
    ['attendance', M.I('attendance'), 'Attendance'],
    ['payments', M.I('payments'), 'Accounts & Payments'],
    ['meetings', M.I('schedule'), 'Schedule Meeting'],
    ['settings', M.I('settings'), 'Settings'],
  ];

  const ADMIN_MOBILE_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'Projects'],
    ['approvals', M.I('approvals'), 'Approvals'],
    ['meetings', M.I('schedule'), 'Meetings'],
    ['more', M.I('more'), 'More'],
  ];

  const TRACKING_STEPS_12 = [
    { title: 'Assigned to Employee', time: '02 Jan 2025, 10:30 AM', by: 'By Admin', status: 'Completed', state: 'done' },
    { title: 'Site Visit Completed', time: '03 Jan 2025, 04:20 PM', by: 'By Karthik Rao', status: 'Completed', state: 'done' },
    { title: 'Document Received', time: '05 Jan 2025, 11:15 AM', by: 'By Karthik Rao', status: 'Completed', state: 'done' },
    { title: 'Drawings Submitted', time: '06 Jan 2025, 03:40 PM', by: 'By Design Team', status: 'Completed', state: 'done' },
    { title: 'Drawings Revised', time: '08 Jan 2025, 02:10 PM', by: 'By Design Team', status: 'Completed', state: 'done' },
    { title: 'Document Rejected', time: '09 Jan 2025, 05:05 PM', by: 'By Client', status: 'Rejected', state: 'done' },
    { title: 'Documents Approved', time: '10 Jan 2025, 11:20 AM', by: 'By Admin', status: 'Completed', state: 'done' },
    { title: 'Client Query Raised', time: '12 Jan 2025, 03:00 PM', by: 'By Client', status: 'View', state: 'done' },
    { title: 'Documents Revised', time: '13 Jan 2025, 04:10 PM', by: 'By Design Team', status: 'Completed', state: 'done' },
    { title: 'Document Approved', time: '15 Jan 2025, 11:00 AM', by: 'By Client', status: 'In Progress', state: 'active' },
    { title: 'Client Approved', time: '--', by: '', status: 'Pending', state: 'pending' },
    { title: 'Project Completed', time: '--', by: '', status: 'Pending', state: 'pending' },
  ];

  function renderAdminPage(user) {
    const st = S.state;
    const d = st.data;
    const pendingApps = d.updateApprovals.filter((u) => u.status === 'Pending');
    const overdueTasks = d.tasks.filter((t) => t.status === 'Overdue');
    const activeCount = d.projects.filter((p) => p.status === 'In Progress' || p.status === 'Under Review').length;
    const completedCount = d.projects.filter((p) => p.status === 'Completed').length;
    const holdCount = d.projects.filter((p) => p.status === 'On Hold').length;
    const custCount = d.users.filter((u) => u.role === 'customer').length;
    const empCount = d.users.filter((u) => u.role === 'employee').length;
    const pt = d.paymentTotals;

    if (st.page === 'more') {
      return `
        <h2 class="page-title" style="margin-bottom:12px;">All Modules</h2>
        <div class="search-bar">${M.I('search', 16)}<input id="modSearch" placeholder="Search modules..." /></div>
        <div class="modules-grid" id="modGrid">
          ${ADMIN_SIDEBAR.map(([k, ic, lbl]) => `
            <button type="button" class="module-tile" data-go="${k}">
              ${k === 'approvals' && pendingApps.length ? `<span class="module-tile-badge">${pendingApps.length}</span>` : ''}
              <div class="kpi-icon">${ic}</div>
              <span>${lbl}</span>
            </button>`).join('')}
        </div>
        <button type="button" id="moreLogoutBtn" class="btn-outline btn-danger">${M.I('logout', 16)} Logout</button>`;
    }

    if (st.page === 'dashboard') {
      const top3 = d.projects.slice(0, 3);
      return `
        <div class="page-head">
          <h1 class="page-title">Admin Dashboard</h1>
          <span class="chip">${M.I('schedule', 14)} This Month</span>
        </div>
        <div class="kpi-grid-4">
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('projects')}</div><div><div class="kpi-val">${d.projects.length}</div><div class="kpi-label">Total Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('employees')}</div><div><div class="kpi-val">${activeCount}</div><div class="kpi-label">Active Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('tasks')}</div><div><div class="kpi-val">${completedCount}</div><div class="kpi-label">Completed Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('attendance')}</div><div><div class="kpi-val">${holdCount}</div><div class="kpi-label">On Hold Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="customers"><div class="kpi-icon">${M.I('customers')}</div><div><div class="kpi-val">${custCount}</div><div class="kpi-label">Total Customers</div></div></button>
          <button type="button" class="kpi-card" data-go="attendance"><div class="kpi-icon">${M.I('employees')}</div><div><div class="kpi-val">${empCount}</div><div class="kpi-label">Total Employees</div></div></button>
          <button type="button" class="kpi-card" data-go="approvals"><div class="kpi-icon">${M.I('approvals')}</div><div><div class="kpi-val">${pendingApps.length}</div><div class="kpi-label">Pending Approvals</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon danger">${M.I('alert')}</div><div><div class="kpi-val">${overdueTasks.length}</div><div class="kpi-label">Overdue Tasks</div></div></button>
        </div>

        <div class="payment-banner">
          <div class="payment-banner-head">${M.I('payments', 18)}<span>Payment Overview</span></div>
          <div class="payment-banner-cell"><div class="lbl">Total Project Value</div><div class="val">${S.inr(pt.totalValue)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Payments Received</div><div class="val">${S.inr(pt.received)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Pending Payments</div><div class="val">${S.inr(pt.pending)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Advance Received</div><div class="val">${S.inr(pt.advance)}</div></div>
        </div>

        <div style="font-size:15px;font-weight:800;margin-bottom:8px;">⚡ Quick Actions</div>
        <div class="qa-2-grid">
          <button type="button" class="qa-card-btn qa-green" data-open-modal="addEmployee">${M.I('employees', 20)}<span>Add Employee</span></button>
          <button type="button" class="qa-card-btn qa-blue" data-go="createProject">${M.I('createProject', 20)}<span>Create Project</span></button>
        </div>

        <div class="card">
          <div class="card-title-row"><h3 class="card-title">${M.I('reports', 16)} Project Progress</h3><button type="button" class="link-btn" data-go="projects">View All ›</button></div>
          <div class="list-stack">
            ${d.projects.slice(0, 2).map((p) => `
              <div style="cursor:pointer;" data-open-project="${p.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:13.5px;font-weight:700;">
                  <span>🏛️ ${p.title}</span><span>${p.progress}%</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
              </div>`).join('')}
          </div>
        </div>`;
    }

    if (st.page === 'projects') {
      const cats = ['All Projects', 'Pending', 'In Progress', 'Under Review', 'On Hold', 'Completed', 'Cancelled'];
      const list = d.projects.filter((p) => {
        const mc = st.allProjectsFilter === 'All Projects' || p.status === st.allProjectsFilter;
        const mq = !st.projectSearch || p.title.toLowerCase().includes(st.projectSearch.toLowerCase()) || p.id.toLowerCase().includes(st.projectSearch.toLowerCase());
        return mc && mq;
      });
      return `
        <div class="page-head">
          <h1 class="page-title">All Projects (${list.length})</h1>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="chip ${st.allProjectsView === 'card' ? 'active' : ''}" data-pv="card">${M.I('cards', 14)} Cards</button>
            <button type="button" class="chip ${st.allProjectsView === 'list' ? 'active' : ''}" data-pv="list">${M.I('list', 14)} List</button>
            <button type="button" class="chip ${st.allProjectsView === 'pipeline' ? 'active' : ''}" data-pv="pipeline">${M.I('pipeline', 14)} Pipeline</button>
            <button type="button" class="btn-primary btn-sm" data-go="createProject">${M.I('plus', 14)} Create Project</button>
          </div>
        </div>
        <div class="search-bar">${M.I('search', 16)}<input id="projSearchInp" value="${st.projectSearch}" placeholder="Search projects by name or ID..." /></div>
        <div class="chips-scroll">${cats.map((c) => `<button type="button" class="chip ${st.allProjectsFilter === c ? 'active' : ''}" data-pf="${c}">${c}</button>`).join('')}</div>
        ${st.allProjectsView === 'list' ? `
          <div class="card data-table-wrap"><table class="data-table"><thead><tr><th>Photo</th><th>ID</th><th>Project</th><th>Location</th><th>Progress</th><th>Status</th><th>Action</th></tr></thead><tbody>
            ${list.slice(0, 25).map((p) => `<tr><td>${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb-sm')}</td><td>${p.id}</td><td><strong>${p.title}</strong></td><td>${p.location}</td><td>${p.progress}%</td><td><span class="status-pill st-green">${p.status}</span></td><td><button type="button" class="btn-primary btn-sm" data-open-project="${p.id}">Open</button></td></tr>`).join('')}
          </tbody></table></div>` : `
          <div class="grid-3">${list.slice(0, 18).map((p) => `
            <div class="card" style="display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;gap:12px;align-items:center;">
                ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, category: p.type, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
                <div style="flex:1;min-width:0;">
                  <div style="font-size:11px;color:var(--text-400);font-weight:700;">${p.id}</div>
                  <strong style="font-size:14.5px;">${p.title}</strong>
                  <div style="font-size:11.5px;color:var(--text-500);display:flex;align-items:center;gap:4px;margin-top:2px;">${M.I('siteVisits', 12)} <span>${p.location}</span></div>
                </div>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:12px;"><span>Progress: <strong>${p.progress}%</strong></span><span class="status-pill st-green">${p.status}</span></div>
              <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
              <div style="display:flex;gap:8px;margin-top:4px;">
                <button type="button" class="btn-primary btn-sm" style="flex:1;" data-open-project="${p.id}">Open Workspace ${M.I('arrow', 14)}</button>
                <button type="button" class="chip" data-dl-proj="${p.id}">${M.I('download', 14)} Report</button>
              </div>
            </div>`).join('')}</div>`}`;
    }

    if (st.page === 'createProject') {
      const emps = d.users.filter((u) => u.role === 'employee');
      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;">
            <button type="button" class="chip" data-go="projects">← Back</button>
            <h1 class="page-title">Create New Project</h1>
          </div>
        </div>
        <div class="card">
          <p style="margin:0 0 14px;font-size:13px;color:var(--text-500);">Add project details, assign employee and customer info</p>
          <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Project Name <span style="color:#dc2626;">*</span></div>
          <div class="input-group"><input id="cpTitle" placeholder="Enter project name" /></div>

          <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Project Details <span style="color:#dc2626;">*</span></div>
          <textarea id="cpDesc" class="textarea-box" maxlength="500" placeholder="Enter project details, scope and description..." style="margin-bottom:4px;"></textarea>
          <div style="text-align:right;font-size:11px;color:var(--text-400);margin-bottom:10px;"><span id="cpCharCnt">0</span>/500</div>

          <div class="form-grid-2">
            <div>
              <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Assign Employee <span style="color:#dc2626;">*</span></div>
              <div class="input-group"><select id="cpEmp">${emps.map((e) => `<option value="${e.id}">${e.name} (${e.empRole || e.designation})</option>`).join('')}</select></div>
            </div>
            <div>
              <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Project Location</div>
              <div class="input-group"><input id="cpLoc" placeholder="e.g. Guntur, Andhra Pradesh" /></div>
            </div>
            <div>
              <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Start Date <span style="color:var(--text-400);font-weight:500;">(Optional)</span></div>
              <div class="input-group"><input id="cpStart" type="date" /></div>
            </div>
            <div>
              <div style="font-size:13px;font-weight:700;margin-bottom:6px;">End Date <span style="color:var(--text-400);font-weight:500;">(Optional)</span></div>
              <div class="input-group"><input id="cpEnd" type="date" /></div>
            </div>
          </div>

          <div style="background:var(--green-50);padding:9px 12px;border-radius:10px;font-weight:800;font-size:14px;margin:10px 0 12px;display:flex;align-items:center;gap:8px;">
            ${M.I('customers', 16)} <span>Customer Information</span>
          </div>
          <div class="form-grid-2">
            <div>
              <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Customer Name <span style="color:#dc2626;">*</span></div>
              <div class="input-group"><input id="cpCustName" placeholder="Enter customer name" /></div>
            </div>
            <div>
              <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Customer Number <span style="color:#dc2626;">*</span></div>
              <div class="input-group"><span style="font-weight:700;color:var(--text-500);border-right:1px solid var(--border);padding-right:8px;">+91</span><input id="cpCustPhone" placeholder="Enter mobile number" /></div>
            </div>
          </div>

          <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Project Value <span style="color:#dc2626;">*</span></div>
          <div class="input-group"><span style="font-weight:800;color:var(--text-700);">₹</span><input id="cpVal" type="number" placeholder="Enter project value" /></div>

          <div style="display:flex;gap:10px;margin-top:12px;">
            <button type="button" class="btn-outline" style="flex:1;border-color:var(--border-strong);color:var(--text-700);" data-go="projects">Cancel</button>
            <button type="button" id="cpSaveBtn" class="btn-primary" style="flex:1;">+ Create Project</button>
          </div>
        </div>`;
    }

    if (st.page === 'projectDetail') {
      return renderProjectWorkspace();
    }

    if (st.page === 'customers') {
      let custs = d.users.filter((u) => u.role === 'customer');
      if (st.customerSearch) {
        const q = st.customerSearch.toLowerCase();
        custs = custs.filter((c) => `${c.name} ${c.company} ${c.email} ${c.phone} ${c.address || ''}`.toLowerCase().includes(q));
      }
      if (st.customerFilter === 'Ongoing') {
        custs = custs.filter((c) => d.projects.some((p) => p.customerIds.includes(c.id) && p.status !== 'Completed'));
      } else if (st.customerFilter === 'Completed') {
        custs = custs.filter((c) => d.projects.some((p) => p.customerIds.includes(c.id) && p.status === 'Completed'));
      } else if (st.customerFilter === 'Latest') {
        custs = [...custs].reverse();
      }
      return `
        <div class="page-head"><h1 class="page-title">Customers (${custs.length})</h1></div>
        <div class="search-bar">${M.I('search', 16)}<input id="custSearchInp" value="${st.customerSearch}" placeholder="Search customers by name, company, email or phone..." /></div>
        <div class="chips-scroll">
          ${['All', 'Latest', 'Ongoing', 'Completed'].map((f) => `<button type="button" class="chip ${st.customerFilter === f ? 'active' : ''}" data-cflt="${f}">${f}</button>`).join('')}
        </div>
        <div class="grid-3">${custs.slice(0, 18).map((c) => `
          <div class="card">
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
              ${M.renderAutoPhoto({ id: c.id, title: `${c.name} ${c.company}`, location: c.address, section: 'Customers' }, c.photo, 'auto-thumb-sm')}
              <div style="flex:1;min-width:0;"><div class="card-title-row" style="margin-bottom:2px;"><strong>${c.name}</strong><span class="status-pill ${c.status === 'Active' ? 'st-green' : 'st-red'}">${c.status}</span></div><div style="font-size:11.5px;color:var(--text-500);">${c.company}</div></div>
            </div>
            <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">${c.email} • ${c.phone}<br>${c.address || ''}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="chip" data-toggle-u="${c.id}">${c.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
              <button type="button" class="chip" data-edit-u="${c.id}">Edit</button>
            </div>
          </div>`).join('')}</div>`;
    }

    if (st.page === 'attendance') {
      // Matches image copy 8: Total Employees (24), On Leave (03), Active Employees (21), Today's Attendance, Login History + Add Employee button
      return `
        <div class="page-head">
          <h1 class="page-title">Attendance Management</h1>
          <button type="button" class="btn-primary btn-sm" data-open-modal="addEmployee">${M.I('employees', 14)} Add Employee</button>
        </div>
        <div class="kpi-grid-3">
          <div class="kpi-card" style="background:#eff6ff;"><div class="kpi-icon">${M.I('customers')}</div><div><div class="kpi-label">Total Employees</div><div class="kpi-val">${empCount + 8}</div></div></div>
          <div class="kpi-card" style="background:#fff7ed;"><div class="kpi-icon" style="background:#ffedd5;color:#c2410c;">${M.I('schedule')}</div><div><div class="kpi-label">On Leave</div><div class="kpi-val">03</div></div></div>
          <div class="kpi-card" style="background:#eefaf2;"><div class="kpi-icon">${M.I('employees')}</div><div><div class="kpi-label">Active Employees</div><div class="kpi-val">${empCount + 5}</div></div></div>
        </div>
        <div class="card">
          <div class="card-title-row"><h3 class="card-title">Today's Attendance</h3><span class="chip">Today, 19 Dec 2026</span></div>
          <div class="data-table-wrap"><table class="data-table"><thead><tr><th>EMPLOYEE</th><th>DATE</th><th>CHECK-IN</th><th>CHECK-OUT</th><th>STATUS</th></tr></thead><tbody>
            ${d.attendance.map((a) => {
              const emp = d.users.find((u) => u.id === a.employeeId);
              return `<tr><td><strong>${emp?.name || a.employeeId}</strong></td><td>${a.date}</td><td>${a.checkIn || '—'}</td><td>${a.checkOut || '—'}</td><td><span class="status-pill ${a.status === 'Present' ? 'st-green' : 'st-amber'}">${a.status === 'Not Checked In' ? 'Not In' : a.status}</span></td></tr>`;
            }).join('')}
          </tbody></table></div>
        </div>
        <div class="card">
          <div class="card-title-row"><h3 class="card-title">${M.I('attendance', 16)} Login History</h3><span class="link-btn">View All →</span></div>
          <div class="data-table-wrap"><table class="data-table"><thead><tr><th>EMPLOYEE</th><th>LOGIN TIME</th><th>LOGIN TYPE</th><th>DEVICE/IP</th></tr></thead><tbody>
            ${(d.loginHistory || []).map((lh) => `
              <tr>
                <td><div style="display:flex;align-items:center;gap:8px;"><span style="width:28px;height:28px;border-radius:999px;background:${lh.color};color:${lh.text};display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;">${lh.initials}</span><strong>${lh.name}</strong></div></td>
                <td>${lh.time}</td>
                <td><span class="status-pill ${lh.type === 'Web' ? 'st-blue' : 'st-amber'}">${lh.type}</span></td>
                <td>${lh.ip}</td>
              </tr>`).join('')}
          </tbody></table></div>
        </div>`;
    }

    if (st.page === 'meetings') {
      // Matches image copy 25: Schedule Meeting | My Meetings
      const mtgs = d.meetings || [];
      const filteredMtgs = mtgs.filter((m) => st.meetingFilter === 'All' || m.status === st.meetingFilter);
      return `
        <div class="page-head">
          <h1 class="page-title">Schedule Meeting</h1>
          <div style="display:flex;gap:8px;">
            <button type="button" class="chip ${st.meetingTab === 'schedule' ? 'active' : ''}" data-mtab="schedule">${M.I('schedule', 14)} Schedule Meeting</button>
            <button type="button" class="chip ${st.meetingTab === 'list' ? 'active' : ''}" data-mtab="list">${M.I('list', 14)} My Meetings (${mtgs.length})</button>
          </div>
        </div>
        ${st.meetingTab === 'schedule' ? `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
              <div><h3 style="margin:0;font-size:17px;">Schedule a Meeting</h3><p style="margin:2px 0 0;font-size:12.5px;color:var(--text-500);">Select employees, set date & time, and send meeting invite.</p></div>
            </div>
            <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Meeting Title <span style="color:#dc2626;">*</span></div>
            <div class="input-group"><input id="mtgTitle" value="Project Review – Residential Building" /></div>
            <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Meeting Description</div>
            <textarea id="mtgDesc" class="textarea-box" style="margin-bottom:10px;">Discuss project progress, approvals and next steps.</textarea>
            <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Select Employees <span style="color:#dc2626;">*</span></div>
            <div class="input-group"><input id="mtgEmps" value="Ramesh Kumar, Girish, Praveen" /></div>
            <div class="form-grid-2">
              <div><div style="font-size:13px;font-weight:700;margin-bottom:5px;">Meeting Date *</div><div class="input-group"><input id="mtgDate" type="date" value="2025-02-28" /></div></div>
              <div><div style="font-size:13px;font-weight:700;margin-bottom:5px;">Meeting Time *</div><div class="input-group"><input id="mtgTime" value="04:00 PM" /></div></div>
            </div>
            <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Meeting Mode *</div>
            <div class="input-group"><select id="mtgMode"><option>Online (Zoom/Meet)</option><option>Office (In-Person)</option><option>Phone Meeting</option></select></div>
            <button type="button" id="mtgSaveBtn" class="btn-primary">${M.I('schedule', 16)} Schedule Meeting</button>
          </div>` : `
          <div class="chips-scroll">
            ${['All', 'Upcoming', 'Completed', 'Cancelled'].map((f) => `<button type="button" class="chip ${st.meetingFilter === f ? 'active' : ''}" data-mflt="${f}">${f} (${f === 'All' ? mtgs.length : mtgs.filter((x) => x.status === f).length})</button>`).join('')}
          </div>
          <div class="grid-2">${filteredMtgs.map((m) => `
            <div class="card">
              <div class="card-title-row"><strong>${m.title}</strong><span class="status-pill ${m.status === 'Upcoming' ? 'st-blue' : m.status === 'Completed' ? 'st-green' : 'st-red'}">${m.status.toUpperCase()}</span></div>
              <div style="font-size:12px;color:var(--text-500);margin-bottom:10px;">👥 ${m.employees.join(', ')}<br>📅 ${m.date} • 🕒 ${m.time} • ${m.mode}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${m.status === 'Upcoming' ? `<button type="button" class="chip" data-mtg-cancel="${m.id}" style="color:#dc2626;">✕ Cancel</button><button type="button" class="btn-primary btn-sm" data-mtg-join="${m.id}">Join Meeting</button>` : `<button type="button" class="chip" data-mtg-join="${m.id}">View Details</button>`}
              </div>
            </div>`).join('')}</div>`}`;
    }

    if (st.page === 'approvals') {
      const sel = d.updateApprovals.find((u) => u.id === st.selectedUpdateId) || pendingApps[0] || d.updateApprovals[0];
      const reviewList = d.updateApprovals.filter((x) => x.status === st.approvalFilter);
      return `
        <div class="page-head"><h1 class="page-title">Project Update & Approval Management</h1></div>
        <div class="info-banner">Customers will not see pending or rejected updates until approved by Admin.</div>
        <div class="card">
          <div class="chips-scroll">${['Pending', 'Approved', 'Rejected'].map((f) => `<button type="button" class="chip ${st.approvalFilter === f ? 'active' : ''}" data-af="${f}">${f} (${d.updateApprovals.filter((x) => x.status === f).length})</button>`).join('')}</div>
          <div class="list-stack">
            ${reviewList.map((u) => {
              const pr = d.projects.find((p) => p.id === u.projectId);
              return `
                <div class="list-row" style="${sel?.id === u.id ? 'border-color:var(--green-600);background:var(--green-50);' : ''}">
                  <div class="row-icon">${M.I('approvals', 16)}</div>
                  <div style="flex:1;min-width:0;">
                    <strong>${u.title}</strong>
                    <div style="font-size:11.5px;color:var(--text-500);">${pr?.title || ''} • ${u.submittedBy} • ${u.date} • ${u.progress}%</div>
                  </div>
                  <span class="status-pill ${u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' ? 'st-red' : 'st-amber'}">${u.status}</span>
                  <button type="button" class="btn-primary btn-sm" data-open-review="${u.id}">Review ›</button>
                </div>`;
            }).join('') || '<div style="font-size:13px;color:var(--text-500);padding:8px;">No submissions in this category.</div>'}
          </div>
        </div>
        ${st.approvalReviewOpen && sel ? `
          <div class="modal-overlay" id="revModalOv">
            <div class="modal-box" onclick="event.stopPropagation()">
              <div class="card-title-row">
                <h3 class="card-title" style="margin:0;">Review Submission</h3>
                <button type="button" id="revModalClose" class="icon-btn">✕</button>
              </div>
              <div style="font-size:13px;font-weight:700;margin-bottom:4px;">${sel.title}</div>
              <div style="font-size:12px;color:var(--text-500);margin-bottom:10px;">
                Submitted by: <strong>${sel.submittedBy}</strong> • ${sel.date}<br>
                Stage: <strong>${sel.stage}</strong> • ${sel.prevStatus} → <strong>${sel.proposedStatus}</strong>
              </div>
              ${sel.photo ? `<img src="${sel.photo}" alt="Site proof" style="width:100%;max-height:160px;object-fit:cover;border-radius:10px;margin-bottom:10px;border:1px solid var(--border);" />` : ''}
              <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Employee Remarks</div>
              <textarea id="updEditRemarks" class="textarea-box" style="margin-bottom:10px;">${sel.remarks}</textarea>
              <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Admin Remarks / Decision Note</div>
              <div class="input-group"><input id="updAdminNote" placeholder="Enter approval or rejection remarks..." value="${sel.adminRemarks || ''}" /></div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                <button type="button" id="updApproveBtn" class="btn-primary" style="flex:1;">✓ Approve & Publish</button>
                <button type="button" id="updRejectBtn" class="btn-outline btn-danger" style="flex:1;">✕ Reject</button>
              </div>
            </div>
          </div>` : ''}`;
    }

    if (st.page === 'documents') {
      return `
        <div class="page-head"><h1 class="page-title">Documents & Drawings</h1><button type="button" class="btn-primary btn-sm" data-open-modal="addDoc">${M.I('plus', 14)} Upload Document</button></div>
        <div class="card data-table-wrap"><table class="data-table"><thead><tr><th>Preview</th><th>Document</th><th>Category</th><th>Version</th><th>Uploaded By</th><th>Status</th><th>Customer Visible</th><th>Download</th></tr></thead><tbody>
          ${d.documents.map((doc) => `<tr><td>${M.renderAutoPhoto({ id: doc.id, title: doc.name, category: doc.category, section: 'Documents & Drawings' }, doc.photo, 'auto-thumb-sm')}</td><td><strong>${doc.name}</strong> (${doc.size})</td><td>${doc.category}</td><td>${doc.version}</td><td>${doc.uploadedBy}</td><td><span class="status-pill ${doc.status === 'Approved' ? 'st-green' : 'st-amber'}">${doc.status}</span></td><td><button type="button" class="chip ${doc.customerVisible ? 'active' : ''}" data-vis-doc="${doc.id}">${doc.customerVisible ? 'Visible' : 'Hidden'}</button></td><td><button type="button" class="chip" data-dl-doc="${doc.name}">${M.I('download', 14)} Download</button></td></tr>`).join('')}
        </tbody></table></div>`;
    }

    if (st.page === 'payments') {
      // Matches image copy 13: + Record Payment, Download Reports dropdown (PDF, Excel, CSV), Today/Weekly/Monthly/Custom, Financial Summary
      return `
        <div class="page-head">
          <h1 class="page-title">Accounts & Payment Management</h1>
          <div style="display:flex;gap:8px;flex-wrap:wrap;position:relative;">
            <button type="button" class="btn-primary btn-sm" data-open-modal="addPayment">+ Record Payment</button>
            <button type="button" id="payDlToggleBtn" class="chip">${M.I('download', 14)} Download Reports ▾</button>
            ${st.payDlOpen ? `
              <div style="position:absolute;top:42px;right:0;background:#fff;border:1px solid var(--border);border-radius:12px;box-shadow:var(--shadow-elevated);padding:6px;z-index:40;min-width:180px;display:flex;flex-direction:column;gap:4px;">
                <button type="button" class="chip" style="border:none;border-radius:8px;" id="payDlPdf">Download as PDF</button>
                <button type="button" class="chip" style="border:none;border-radius:8px;" id="payDlExcel">Download as Excel</button>
                <button type="button" class="chip" style="border:none;border-radius:8px;" id="payDlCsv">Download as CSV</button>
              </div>` : ''}
          </div>
        </div>
        <div class="chips-scroll">
          ${['Today', 'Weekly', 'Monthly', 'Custom'].map((r) => `<button type="button" class="chip ${st.payRange === r ? 'active' : ''}" data-prange="${r}">${M.I('schedule', 13)} ${r}</button>`).join('')}
        </div>
        <div class="payment-banner">
          <div class="payment-banner-head">${M.I('payments', 18)}<span>Financial Summary</span></div>
          <div class="payment-banner-cell"><div class="lbl">Total Value</div><div class="val">${S.inr(pt.totalValue)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Received</div><div class="val">${S.inr(pt.received)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Pending</div><div class="val">${S.inr(pt.pending)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Advance</div><div class="val">${S.inr(pt.advance)}</div></div>
        </div>
        <div class="card data-table-wrap"><table class="data-table"><thead><tr><th>DATE</th><th>PROJECT</th><th>TYPE</th><th>AMOUNT</th><th>TXN REF</th><th>RECEIPT</th></tr></thead><tbody>
          ${d.payments.map((p) => {
            const pr = d.projects.find((x) => x.id === p.projectId);
            return `<tr><td>${p.date}</td><td><strong>${pr?.title || p.projectId}</strong></td><td>${p.type}</td><td><strong>${S.inr(p.amount)}</strong></td><td>${p.ref}</td><td><button type="button" class="chip" data-dl-rec="${p.id}">⬇ Receipt</button></td></tr>`;
          }).join('')}
        </tbody></table></div>`;
    }

    // Settings
    return `
      <div class="page-head"><h1 class="page-title">Settings & Role-Based Access</h1><div style="display:flex;gap:8px;"><button type="button" id="backupJsonBtn" class="btn-primary btn-sm">⬇ Data Backup (JSON)</button><button type="button" id="resetDemoBtn" class="chip">↺ Reset Demo Data</button></div></div>
      <div class="card data-table-wrap">
        <h3 class="card-title" style="margin-bottom:10px;">Role-Based Access Matrix</h3>
        <table class="data-table"><thead><tr><th>Functionality</th><th>Admin</th><th>Employee</th><th>Customer</th></tr></thead><tbody>
          ${Object.entries(d.permissions).map(([fn, p]) => `<tr><td><strong>${fn}</strong></td><td>${p.admin ? '✓' : '—'}</td><td>${p.employee ? '✓' : '—'}</td><td>${p.customer ? '✓' : '—'}</td></tr>`).join('')}
        </tbody></table>
      </div>`;
  }

  function renderProjectWorkspace() {
    // Matches image copy 18: Project Status Tracking (12 steps) + Details + Documents + Team
    const st = S.state;
    const d = st.data;
    const p = d.projects.find((x) => x.id === st.selectedProjectId) || d.projects[0];
    const cust = d.users.find((u) => p.customerIds.includes(u.id));
    const sub = ['tracking', 'details', 'documents', 'team'].includes(st.projectSubTab) ? st.projectSubTab : 'tracking';

    return `
      <div class="card">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
          ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
          <div style="flex:1;min-width:0;">
            <div style="font-size:11px;color:var(--text-400);font-weight:700;">${p.id}</div>
            <h2 style="margin:0;font-size:17px;">${p.title}</h2>
            <div style="font-size:12px;color:var(--text-500);">${p.location}</div>
          </div>
          <span class="status-pill st-green">${p.status}</span>
        </div>
        <div class="kpi-grid-4" style="margin-bottom:0;">
          <div><div style="font-size:11px;color:var(--text-500);">Customer</div><strong>${cust?.name || 'Ramesh Kumar'}</strong></div>
          <div><div style="font-size:11px;color:var(--text-500);">Project Value</div><strong>${S.inr(p.value)}</strong></div>
          <div><div style="font-size:11px;color:var(--text-500);">Start Date</div><strong>${p.startDate || '02 Jan 2025'}</strong></div>
          <div><div style="font-size:11px;color:var(--text-500);">Target Date</div><strong>${p.expectedCompletion || '28 Feb 2025'}</strong></div>
        </div>
      </div>

      <div class="chips-scroll">
        <button type="button" class="chip ${sub === 'tracking' ? 'active' : ''}" data-psub="tracking">Status Tracking</button>
        <button type="button" class="chip ${sub === 'details' ? 'active' : ''}" data-psub="details">Details</button>
        <button type="button" class="chip ${sub === 'documents' ? 'active' : ''}" data-psub="documents">Documents</button>
        <button type="button" class="chip ${sub === 'team' ? 'active' : ''}" data-psub="team">Team</button>
      </div>

      <div class="card">
        ${sub === 'tracking' ? `
          <div class="card-title-row"><h3 class="card-title">Project Status Tracking</h3><span class="status-pill st-green">Progress: ${p.progress}%</span></div>
          <div class="progress-track" style="margin-bottom:14px;"><div class="progress-fill" style="width:${p.progress}%"></div></div>
          <div class="timeline">
            ${TRACKING_STEPS_12.map((step) => `
              <div class="tl-item">
                <div class="tl-line"></div>
                <div class="tl-dot ${step.state}">${step.state === 'done' ? '✓' : step.state === 'active' ? '●' : ''}</div>
                <div style="flex:1;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div><strong style="font-size:13.5px;">${step.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${step.time} ${step.by ? '• ' + step.by : ''}</div></div>
                  <span class="status-pill ${step.status === 'Completed' ? 'st-green' : step.status === 'Rejected' ? 'st-red' : step.status === 'In Progress' ? 'st-blue' : 'st-slate'}">${step.status}</span>
                </div>
              </div>`).join('')}
          </div>` :
          sub === 'details' ? `<p><strong>Description:</strong> ${p.description}</p><p><strong>Site Area:</strong> ${p.siteArea} • <strong>Built-up:</strong> ${p.builtUpArea} • <strong>Floors:</strong> ${p.floors}</p>` :
          sub === 'documents' ? `<div class="list-stack">${d.documents.filter((doc) => doc.projectId === p.id).map((doc) => `<div class="list-row"><strong style="flex:1;">${doc.name}</strong><span class="status-pill st-green">${doc.status}</span><button type="button" class="chip" data-dl-doc="${doc.name}">⬇</button></div>`).join('') || 'No documents uploaded yet.'}</div>` :
          `<div class="list-stack">${(p.employeeIds || []).map((eid) => { const e = d.users.find((u) => u.id === eid); return `<div class="list-row"><strong>${e?.name || eid}</strong><span style="color:var(--text-500);font-size:12px;">${e?.designation || 'Team Member'}</span></div>`; }).join('')}</div>`}
      </div>

      <div style="display:flex;gap:10px;">
        <button type="button" class="btn-outline" style="flex:1;border-color:var(--border-strong);color:var(--text-700);" data-go="projects">← Back to Projects</button>
        <button type="button" class="btn-primary" style="flex:1;" data-go="approvals">Update Status</button>
      </div>`;
  }

  function bindAdminEvents(render) {
    const st = S.state;
    const d = st.data;
    if (document.getElementById('modSearch')) document.getElementById('modSearch').oninput = (e) => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('#modGrid .module-tile').forEach((el) => { el.style.display = el.textContent.toLowerCase().includes(q) ? '' : 'none'; });
    };
    if (document.getElementById('moreLogoutBtn')) document.getElementById('moreLogoutBtn').onclick = () => { st.userId = null; S.persist(); render(); };
    document.querySelectorAll('[data-open-project]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.openProject; st.page = 'projectDetail'; st.projectSubTab = 'tracking'; render(); }; });
    document.querySelectorAll('[data-psub]').forEach((el) => { el.onclick = () => { st.projectSubTab = el.dataset.psub; render(); }; });
    document.querySelectorAll('[data-pv]').forEach((el) => { el.onclick = () => { st.allProjectsView = el.dataset.pv; render(); }; });
    document.querySelectorAll('[data-pf]').forEach((el) => { el.onclick = () => { st.allProjectsFilter = el.dataset.pf; render(); }; });
    if (document.getElementById('projSearchInp')) document.getElementById('projSearchInp').oninput = (e) => { st.projectSearch = e.target.value; render(); };
    document.querySelectorAll('[data-dl-proj]').forEach((el) => { el.onclick = () => S.downloadTextFile(`${el.dataset.dlProj}-report.txt`, `Project Report: ${el.dataset.dlProj}`); });
    if (document.getElementById('cpDesc')) document.getElementById('cpDesc').oninput = (e) => { document.getElementById('cpCharCnt').textContent = e.target.value.length; };
    if (document.getElementById('cpSaveBtn')) document.getElementById('cpSaveBtn').onclick = () => {
      const title = document.getElementById('cpTitle').value.trim();
      const cName = document.getElementById('cpCustName').value.trim();
      const val = Number(document.getElementById('cpVal').value || 0);
      if (!title || !cName) return S.toast('Please enter Project Name and Customer Name');
      const pid = `PRJ-2025-${String(d.projects.length + 1).padStart(3, '0')}`;
      const loc = document.getElementById('cpLoc').value.trim() || 'Andhra Pradesh';
      d.projects.unshift({
        id: pid, title, description: document.getElementById('cpDesc').value.trim() || title,
        location: loc, type: 'Residential', scope: 'Architecture & Building Approval',
        startDate: document.getElementById('cpStart').value || 'Optional',
        expectedCompletion: document.getElementById('cpEnd').value || 'Optional',
        priority: 'High', status: 'In Progress', pipelineStage: 'Deal Won / Advance Received', progress: 15,
        fee: val, value: val, advanceReceived: 0, paidAmount: 0, pendingAmount: val,
        customerIds: ['cust-1'], managerId: document.getElementById('cpEmp').value,
        employeeIds: [document.getElementById('cpEmp').value],
        coverImg: M.generateRelatedSectionPhoto({ id: pid, title, location: loc, section: 'All Projects' }),
        milestones: [], snagList: [], mom: [], changeRequests: [],
      });
      S.log(`Created project: ${title} (${cName})`);
      S.persist(); S.toast('Project created!'); st.page = 'projects'; render();
    };

    document.querySelectorAll('[data-mtab]').forEach((el) => { el.onclick = () => { st.meetingTab = el.dataset.mtab; render(); }; });
    document.querySelectorAll('[data-mflt]').forEach((el) => { el.onclick = () => { st.meetingFilter = el.dataset.mflt; render(); }; });
    if (document.getElementById('mtgSaveBtn')) document.getElementById('mtgSaveBtn').onclick = () => {
      const title = document.getElementById('mtgTitle').value.trim(); if (!title) return S.toast('Enter meeting title');
      d.meetings.unshift({
        id: `mtg-${Date.now()}`, title, desc: document.getElementById('mtgDesc').value,
        employees: document.getElementById('mtgEmps').value.split(',').map((s) => s.trim()).filter(Boolean),
        date: document.getElementById('mtgDate').value || '28 Feb 2025',
        time: document.getElementById('mtgTime').value || '04:00 PM',
        mode: document.getElementById('mtgMode').value, status: 'Upcoming',
      });
      S.persist(); S.toast('Meeting scheduled!'); st.meetingTab = 'list'; render();
    };
    document.querySelectorAll('[data-mtg-cancel]').forEach((el) => { el.onclick = () => { const m = d.meetings.find((x) => x.id === el.dataset.mtgCancel); if (m) { m.status = 'Cancelled'; S.persist(); render(); } }; });
    document.querySelectorAll('[data-mtg-join]').forEach((el) => { el.onclick = () => S.toast('Opening meeting room...'); });

    if (document.getElementById('custSearchInp')) document.getElementById('custSearchInp').oninput = (e) => { st.customerSearch = e.target.value; render(); };
    document.querySelectorAll('[data-cflt]').forEach((el) => { el.onclick = () => { st.customerFilter = el.dataset.cflt; render(); }; });
    document.querySelectorAll('[data-open-review]').forEach((el) => { el.onclick = () => { st.selectedUpdateId = el.dataset.openReview; st.approvalReviewOpen = true; render(); }; });
    if (document.getElementById('revModalOv')) document.getElementById('revModalOv').onclick = () => { st.approvalReviewOpen = false; render(); };
    if (document.getElementById('revModalClose')) document.getElementById('revModalClose').onclick = () => { st.approvalReviewOpen = false; render(); };
    document.querySelectorAll('[data-review-upd]').forEach((el) => { el.onclick = () => { st.selectedUpdateId = el.dataset.reviewUpd; st.page = 'approvals'; st.approvalReviewOpen = true; render(); }; });
    document.querySelectorAll('[data-af]').forEach((el) => { el.onclick = () => { st.approvalFilter = el.dataset.af; st.approvalReviewOpen = false; render(); }; });
    document.querySelectorAll('[data-pick-upd]').forEach((el) => { el.onclick = () => { st.selectedUpdateId = el.dataset.pickUpd; render(); }; });
    if (document.getElementById('updApproveBtn')) document.getElementById('updApproveBtn').onclick = () => {
      const u = d.updateApprovals.find((x) => x.id === st.selectedUpdateId); if (!u) return;
      u.remarks = document.getElementById('updEditRemarks').value;
      u.adminRemarks = document.getElementById('updAdminNote').value || 'Approved and published.';
      u.status = 'Approved';
      st.approvalReviewOpen = false;
      const pr = d.projects.find((p) => p.id === u.projectId); if (pr) pr.progress = u.progress;
      S.log(`Approved update: ${u.title}`); S.persist(); S.toast('Update Approved & Published to Customer!'); render();
    };
    if (document.getElementById('updRejectBtn')) document.getElementById('updRejectBtn').onclick = () => {
      const u = d.updateApprovals.find((x) => x.id === st.selectedUpdateId); if (!u) return;
      u.adminRemarks = document.getElementById('updAdminNote').value || 'Corrections requested by Admin.';
      u.status = 'Rejected';
      st.approvalReviewOpen = false;
      S.log(`Rejected update: ${u.title}`); S.persist(); S.toast('Update rejected with remarks'); render();
    };
    document.querySelectorAll('[data-toggle-u]').forEach((el) => { el.onclick = () => { const u = d.users.find((x) => x.id === el.dataset.toggleU); if (u) { u.status = u.status === 'Active' ? 'Inactive' : 'Active'; S.persist(); render(); } }; });
    document.querySelectorAll('[data-vis-doc]').forEach((el) => { el.onclick = () => { const doc = d.documents.find((x) => x.id === el.dataset.visDoc); if (doc) { doc.customerVisible = !doc.customerVisible; S.persist(); render(); } }; });
    document.querySelectorAll('[data-dl-doc]').forEach((el) => { el.onclick = () => S.downloadTextFile(el.dataset.dlDoc, `Document: ${el.dataset.dlDoc}`); });
    document.querySelectorAll('[data-dl-rec]').forEach((el) => { el.onclick = () => S.downloadTextFile(`Receipt-${el.dataset.dlRec}.txt`, `Payment Receipt ${el.dataset.dlRec}`); });
    document.querySelectorAll('[data-prange]').forEach((el) => { el.onclick = () => { st.payRange = el.dataset.prange; render(); }; });
    if (document.getElementById('payDlToggleBtn')) document.getElementById('payDlToggleBtn').onclick = () => { st.payDlOpen = !st.payDlOpen; render(); };
    if (document.getElementById('payDlPdf')) document.getElementById('payDlPdf').onclick = () => { st.payDlOpen = false; window.print(); };
    if (document.getElementById('payDlExcel')) document.getElementById('payDlExcel').onclick = () => { st.payDlOpen = false; S.downloadTextFile('payments-report.csv', 'Date,Type,Amount,Ref\n' + d.payments.map((p) => `${p.date},${p.type},${p.amount},${p.ref}`).join('\n'), 'text/csv'); };
    if (document.getElementById('payDlCsv')) document.getElementById('payDlCsv').onclick = () => { st.payDlOpen = false; S.downloadTextFile('payments-report.csv', 'Date,Type,Amount,Ref\n' + d.payments.map((p) => `${p.date},${p.type},${p.amount},${p.ref}`).join('\n'), 'text/csv'); };
    if (document.getElementById('backupJsonBtn')) document.getElementById('backupJsonBtn').onclick = () => S.downloadTextFile('arch-portal-backup.json', JSON.stringify(d, null, 2), 'application/json');
    if (document.getElementById('resetDemoBtn')) document.getElementById('resetDemoBtn').onclick = () => { S.resetDemo(); S.toast('Demo data reset'); render(); };
  }

  window.AdminPortal = { ADMIN_SIDEBAR, ADMIN_MOBILE_FOOTER, renderAdminPage, bindAdminEvents };
})();
