(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  const ADMIN_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Dashboard'],
    ['projects', M.I('projects'), 'All Projects'],
    ['createProject', M.I('createProject'), 'Create Project'],
    ['pipelines', M.I('pipelines'), 'Project Pipelines'],
    ['customers', M.I('customers'), 'Customers'],
    ['employees', M.I('employees'), 'Employees'],
    ['tasks', M.I('tasks'), 'Task Management'],
    ['approvals', M.I('approvals'), 'Update Approvals'],
    ['schedule', M.I('schedule'), 'Project Schedule'],
    ['siteVisits', M.I('siteVisits'), 'Site Visits'],
    ['documents', M.I('documents'), 'Documents & Drawings'],
    ['queries', M.I('queries'), 'Queries & Objections'],
    ['attendance', M.I('attendance'), 'Attendance'],
    ['payments', M.I('payments'), 'Accounts & Payments'],
    ['reports', M.I('reports'), 'Reports & Analytics'],
    ['settings', M.I('settings'), 'Settings'],
  ];

  const ADMIN_MOBILE_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'Projects'],
    ['approvals', M.I('approvals'), 'Approvals'],
    ['tasks', M.I('tasks'), 'Tasks'],
    ['more', M.I('more'), 'More'],
  ];

  const PROJECT_SUBTABS = [
    ['overview', 'Project Overview'], ['construction', 'Construction Details'], ['schedule', 'Project Schedule'],
    ['scope', 'Terms of Scope'], ['customer', 'Customer Details'], ['team', 'Team Members'],
    ['tasks', 'Assigned Tasks'], ['updates', 'Progress Updates'], ['payments', 'Payment Information'],
    ['concept', 'Concept Plans'], ['drawings', 'Drawings'], ['gfc', 'GFC'],
    ['views3d', '3D Views'], ['deliverables', 'Deliverables'], ['siteVisits', 'Site Visits'],
    ['mom', 'Minutes of Meetings'], ['snag', 'Snag List'], ['changes', 'Change Requests'],
    ['docs', 'Documents'], ['history', 'Activity History'],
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
        <div class="search-bar"><span>🔍</span><input id="modSearch" placeholder="Search modules..." /></div>
        <div class="modules-grid" id="modGrid">
          ${ADMIN_SIDEBAR.map(([k, ic, lbl]) => `
            <button type="button" class="module-tile" data-go="${k}">
              ${k === 'approvals' && pendingApps.length ? `<span class="module-tile-badge">${pendingApps.length}</span>` : ''}
              <div class="kpi-icon">${ic}</div>
              <span>${lbl}</span>
            </button>`).join('')}
        </div>
        <button type="button" id="moreLogoutBtn" class="btn-outline btn-danger">🚪 Logout</button>`;
    }

    if (st.page === 'dashboard') {
      const top3 = d.projects.slice(0, 3);
      return `
        <div class="page-head">
          <h1 class="page-title">Admin Dashboard</h1>
          <span class="chip">📅 This Month</span>
        </div>
        <div class="kpi-grid-4">
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">📚</div><div><div class="kpi-val">${d.projects.length}</div><div class="kpi-label">Total Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">👷</div><div><div class="kpi-val">${activeCount}</div><div class="kpi-label">Active Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">✅</div><div><div class="kpi-val">${completedCount}</div><div class="kpi-label">Completed Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">⏸️</div><div><div class="kpi-val">${holdCount}</div><div class="kpi-label">On Hold Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="customers"><div class="kpi-icon">👥</div><div><div class="kpi-val">${custCount}</div><div class="kpi-label">Total Customers</div></div></button>
          <button type="button" class="kpi-card" data-go="employees"><div class="kpi-icon">👤</div><div><div class="kpi-val">${empCount}</div><div class="kpi-label">Total Employees</div></div></button>
          <button type="button" class="kpi-card" data-go="approvals"><div class="kpi-icon">📋</div><div><div class="kpi-val">${pendingApps.length}</div><div class="kpi-label">Pending Approvals</div></div></button>
          <button type="button" class="kpi-card" data-go="tasks"><div class="kpi-icon danger">⚠️</div><div><div class="kpi-val">${overdueTasks.length}</div><div class="kpi-label">Overdue Tasks</div></div></button>
        </div>

        <div class="payment-banner">
          <div class="payment-banner-head"><span>🪙</span><span>Payment Overview</span></div>
          <div class="payment-banner-cell"><div class="lbl">Total Project Value</div><div class="val">${S.inr(pt.totalValue)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Payments Received</div><div class="val">${S.inr(pt.received)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Pending Payments</div><div class="val">${S.inr(pt.pending)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Advance Received</div><div class="val">${S.inr(pt.advance)}</div></div>
        </div>

        <div style="font-size:15px;font-weight:800;margin-bottom:8px;">Quick Actions</div>
        <div class="quick-actions-grid">
          <button type="button" class="qa-btn" data-go="createProject">➕ Create Project</button>
          <button type="button" class="qa-btn" data-open-modal="addCustomer">👥 Add Customer</button>
          <button type="button" class="qa-btn" data-open-modal="addEmployee">👤 Add Employee</button>
          <button type="button" class="qa-btn" data-open-modal="addTask">☑️ Assign Task</button>
          <button type="button" class="qa-btn" data-go="approvals">🛡️ Review Updates</button>
          <button type="button" class="qa-btn" data-open-modal="addPayment">💳 Add Payment</button>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">📊 Project Progress</h3><button type="button" class="link-btn" data-go="projects">View All ›</button></div>
            <div class="list-stack">
              ${top3.map((p) => `
                <div style="cursor:pointer;" data-open-project="${p.id}">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:13.5px;font-weight:700;">
                    <span>🏛️ ${p.title}</span><span>${p.progress}%</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
                </div>`).join('')}
            </div>
          </div>
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">🛡️ Pending Update Approvals (${pendingApps.length})</h3><button type="button" class="link-btn" data-go="approvals">View All ›</button></div>
            <div class="info-banner">ℹ️ Progress will be published to customers only after approval.</div>
            <div class="list-stack">
              ${pendingApps.slice(0, 2).map((u) => {
                const pr = d.projects.find((p) => p.id === u.projectId);
                return `
                  <div class="list-row">
                    <div class="row-icon">👷</div>
                    <div style="flex:1;min-width:0;">
                      <strong style="font-size:13.5px;">${u.title}</strong>
                      <div style="font-size:11.5px;color:var(--text-500);">Project: ${pr?.title || ''}<br>Submitted by: ${u.submittedBy} | ${u.date}</div>
                    </div>
                    <span class="status-pill st-amber">Awaiting approval</span>
                    <button type="button" class="btn-primary btn-sm" data-review-upd="${u.id}">Review ›</button>
                  </div>`;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="grid-3">
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">☑️ Today's Tasks</h3><button type="button" class="link-btn" data-go="tasks">All</button></div>
            <div class="list-stack">
              ${d.tasks.slice(0, 3).map((t) => `<label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input type="checkbox" data-chk-task="${t.id}" ${t.status === 'Completed' ? 'checked' : ''} /> <span>${t.title}</span></label>`).join('')}
            </div>
          </div>
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">📅 Upcoming Deadlines</h3></div>
            <div class="list-stack">
              <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>Commercial Building Design – Approval</span><span class="status-pill st-green">Jan 30, 2025</span></div>
              <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>Apartment Plan Approval – Drawing</span><span class="status-pill st-green">Feb 02, 2025</span></div>
              <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>Residential Building – Compliance</span><span class="status-pill st-green">Feb 05, 2025</span></div>
            </div>
          </div>
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">🕒 Recent Activity</h3></div>
            <div class="list-stack">
              ${d.activities.slice(0, 3).map((a) => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;"><span>🟢 ${a.text}</span><span style="color:var(--text-400);white-space:nowrap;">${a.time}</span></div>`).join('')}
            </div>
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
        ${st.allProjectsView === 'pipeline' ? renderPipelineKanban(list) : st.allProjectsView === 'list' ? `
          <div class="card data-table-wrap"><table class="data-table"><thead><tr><th>Photo</th><th>ID</th><th>Project</th><th>Location</th><th>Stage</th><th>Progress</th><th>Status</th><th>Action</th></tr></thead><tbody>
            ${list.slice(0, 25).map((p) => `<tr><td>${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb-sm')}</td><td>${p.id}</td><td><strong>${p.title}</strong></td><td>${p.location}</td><td>${p.pipelineStage}</td><td>${p.progress}%</td><td><span class="status-pill st-green">${p.status}</span></td><td><button type="button" class="btn-primary btn-sm" data-open-project="${p.id}">Open</button></td></tr>`).join('')}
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

    if (st.page === 'projectDetail') {
      return renderProjectWorkspace();
    }

    if (st.page === 'createProject') {
      const custs = d.users.filter((u) => u.role === 'customer');
      const emps = d.users.filter((u) => u.role === 'employee');
      const autoId = `PRJ-2025-${String(d.projects.length + 1).padStart(3, '0')}`;
      return `
        <div class="page-head"><h1 class="page-title">Create Project</h1><button type="button" class="chip" data-go="projects">← Back to Projects</button></div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">1. Project Information</h3>
          <div class="form-grid-2">
            <div class="input-group"><input id="cpId" value="${autoId}" readonly /></div>
            <div class="input-group"><input id="cpTitle" placeholder="Project Title (e.g. Villa Plan Approval)" /></div>
            <div class="input-group"><input id="cpLoc" placeholder="Project Location" /></div>
            <div class="input-group"><select id="cpType"><option>Residential</option><option>Commercial</option><option>Apartment</option><option>Industrial</option></select></div>
            <div class="input-group"><input id="cpScope" placeholder="Project Scope" /></div>
            <div class="input-group"><select id="cpSiteType"><option>Single Building</option><option>Multiple Blocks</option></select></div>
            <div class="input-group"><input id="cpStart" type="date" value="2025-02-01" /></div>
            <div class="input-group"><input id="cpEnd" type="date" value="2025-05-30" /></div>
            <div class="input-group"><input id="cpFee" type="number" placeholder="Professional Fee (₹)" value="200000" /></div>
            <div class="input-group"><input id="cpVal" type="number" placeholder="Total Project Value (₹)" value="250000" /></div>
          </div>
          <textarea id="cpDesc" class="textarea-box" placeholder="Project description..." style="margin-bottom:12px;"></textarea>
          <h3 class="card-title" style="margin:10px 0;">2. Construction Details</h3>
          <div class="form-grid-2">
            <div class="input-group"><input id="cpSiteArea" placeholder="Total Site Area (sq.ft)" value="3000 sq.ft" /></div>
            <div class="input-group"><input id="cpBuiltArea" placeholder="Built-up Area (sq.ft)" value="5400 sq.ft" /></div>
            <div class="input-group"><input id="cpFloors" placeholder="Number of Floors (e.g. G+2)" value="G+2" /></div>
            <div class="input-group"><input id="cpBlocks" placeholder="Number of Buildings / Blocks" value="1" /></div>
            <div class="input-group"><input id="cpFloorType" placeholder="Floor Plan Type" value="Duplex" /></div>
            <div class="input-group"><input id="cpStilt" placeholder="Stilt / Basement Details" value="Stilt Parking" /></div>
          </div>
          <h3 class="card-title" style="margin:10px 0;">3. Customer, Team & Payment Details</h3>
          <div class="form-grid-2">
            <div class="input-group"><select id="cpCust">${custs.slice(0, 15).map((c) => `<option value="${c.id}">${c.name} (${c.company})</option>`).join('')}</select></div>
            <div class="input-group"><select id="cpMgr">${emps.slice(0, 10).map((e) => `<option value="${e.id}">Manager: ${e.name}</option>`).join('')}</select></div>
            <div class="input-group"><input id="cpAdv" type="number" placeholder="Advance Received (₹)" value="50000" /></div>
            <div class="input-group"><input id="cpAuthChg" type="number" placeholder="Authority Charges (₹)" value="25000" /></div>
          </div>
          <button type="button" id="cpSaveBtn" class="btn-primary" style="margin-top:8px;">✓ Create Project</button>
        </div>`;
    }

    if (st.page === 'pipelines') {
      return `
        <div class="page-head">
          <h1 class="page-title">Project Pipelines</h1>
          <button type="button" id="addStageBtn" class="btn-primary btn-sm">+ Add Custom Stage</button>
        </div>
        ${renderPipelineKanban(d.projects)}`;
    }

    if (st.page === 'customers') {
      const custs = d.users.filter((u) => u.role === 'customer');
      return `
        <div class="page-head"><h1 class="page-title">Customers (${custs.length})</h1><button type="button" class="btn-primary btn-sm" data-open-modal="addCustomer">${M.I('plus', 14)} Add Customer</button></div>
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

    if (st.page === 'employees') {
      const emps = d.users.filter((u) => u.role === 'employee');
      return `
        <div class="page-head"><h1 class="page-title">Employees (${emps.length})</h1><button type="button" class="btn-primary btn-sm" data-open-modal="addEmployee">${M.I('plus', 14)} Add Employee</button></div>
        <div class="grid-3">${emps.map((e) => `
          <div class="card">
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
              ${M.renderAutoPhoto({ id: e.id, title: `${e.name} ${e.empRole || e.designation}`, section: 'Employees' }, e.photo, 'auto-thumb-sm')}
              <div style="flex:1;min-width:0;"><div class="card-title-row" style="margin-bottom:2px;"><strong>${e.name}</strong><span class="status-pill st-green">${e.empRole || e.designation}</span></div><div style="font-size:11.5px;color:var(--text-500);">${e.empCode || e.id} • ${e.responsibility}</div></div>
            </div>
            <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">${e.email} • ${e.phone}<br>Performance: ${e.rating || 4.7}/5</div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="chip" data-toggle-u="${e.id}">${e.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
              <button type="button" class="chip" data-edit-u="${e.id}">Edit</button>
            </div>
          </div>`).join('')}</div>`;
    }

    if (st.page === 'tasks') {
      const cats = ['All', 'Today', 'Urgent', 'Upcoming', 'Overdue', 'In Progress', 'Under Review', 'Completed', 'Postponed', 'Rejected'];
      const list = d.tasks.filter((t) => {
        const mc = st.taskFilter === 'All' || t.category === st.taskFilter || t.status === st.taskFilter;
        const mq = !st.taskSearch || t.title.toLowerCase().includes(st.taskSearch.toLowerCase());
        return mc && mq;
      });
      return `
        <div class="page-head"><h1 class="page-title">Task Management (${list.length})</h1><button type="button" class="btn-primary btn-sm" data-open-modal="addTask">+ Assign Task</button></div>
        <div class="search-bar"><span>🔍</span><input id="admTaskSearch" value="${st.taskSearch}" placeholder="Search tasks..." /></div>
        <div class="chips-scroll">${cats.map((c) => `<button type="button" class="chip ${st.taskFilter === c ? 'active' : ''}" data-tf="${c}">${c}</button>`).join('')}</div>
        <div class="list-stack">${list.map((t) => {
          const pr = d.projects.find((p) => p.id === t.projectId);
          const emp = d.users.find((u) => u.id === t.employeeId);
          return `
            <div class="list-row">
              <div class="row-icon">☑️</div>
              <div style="flex:1;min-width:0;">
                <strong>${t.title}</strong>
                <div style="font-size:12px;color:var(--text-500);">${pr?.title || ''} • Assigned: ${emp?.name || ''} • Due: ${t.dueDate} • Priority: ${t.priority}</div>
                <div style="font-size:12px;color:var(--text-700);margin-top:2px;">${t.desc}</div>
              </div>
              <span class="status-pill ${t.status === 'Completed' ? 'st-green' : t.status === 'Overdue' ? 'st-red' : 'st-amber'}">${t.status}</span>
            </div>`;
        }).join('')}</div>`;
    }

    if (st.page === 'approvals') {
      const sel = d.updateApprovals.find((u) => u.id === st.selectedUpdateId) || pendingApps[0] || d.updateApprovals[0];
      return `
        <div class="page-head"><h1 class="page-title">Project Update & Approval Management</h1></div>
        <div class="info-banner">ℹ️ Customers will not see pending or rejected updates until approved by Admin.</div>
        <div class="grid-2">
          <div class="card">
            <div class="chips-scroll">${['Pending', 'Approved', 'Rejected'].map((f) => `<button type="button" class="chip ${st.approvalFilter === f ? 'active' : ''}" data-af="${f}">${f} (${d.updateApprovals.filter((x) => x.status === f).length})</button>`).join('')}</div>
            <div class="list-stack">
              ${d.updateApprovals.filter((x) => x.status === st.approvalFilter).map((u) => `
                <div class="list-row" style="cursor:pointer;${sel?.id === u.id ? 'border-color:var(--green-600);background:var(--green-50);' : ''}" data-pick-upd="${u.id}">
                  <div class="row-icon">🛡️</div>
                  <div style="flex:1;"><strong>${u.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${u.submittedBy} • ${u.date} • ${u.progress}%</div></div>
                  <span class="status-pill ${u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' ? 'st-red' : 'st-amber'}">${u.status}</span>
                </div>`).join('')}
            </div>
          </div>
          <div class="card">
            ${sel ? `
              <h3 class="card-title" style="margin-bottom:8px;">Review: ${sel.title}</h3>
              <div style="font-size:12.5px;color:var(--text-500);margin-bottom:10px;">Stage: <strong>${sel.stage}</strong> • Previous: ${sel.prevStatus} → Proposed: <strong>${sel.proposedStatus}</strong></div>
              <textarea id="updEditRemarks" class="textarea-box" style="margin-bottom:10px;">${sel.remarks}</textarea>
              ${sel.photo ? `<img src="${sel.photo}" alt="Site proof" style="width:100%;max-height:150px;object-fit:cover;border-radius:10px;margin-bottom:10px;" />` : ''}
              <input id="updAdminNote" class="input-group" style="padding:0 12px;width:100%;" placeholder="Admin remarks / correction reason..." value="${sel.adminRemarks || ''}" />
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" id="updApproveBtn" class="btn-primary" style="flex:1;">✓ Approve & Publish</button>
                <button type="button" id="updRejectBtn" class="btn-outline btn-danger" style="flex:1;">✕ Reject / Request Corrections</button>
              </div>` : 'No updates in this category.'}
          </div>
        </div>`;
    }

    if (st.page === 'schedule') {
      return `
        <div class="page-head"><h1 class="page-title">Project Schedule & Milestones</h1></div>
        <div class="card"><div class="list-stack">${d.projects.slice(0, 4).flatMap((p) => (p.milestones || []).map((m) => `
          <div class="list-row"><div class="row-icon">📅</div><div style="flex:1;"><strong>${p.title} — ${m.name}</strong><div style="font-size:12px;color:var(--text-500);">Assignee: ${m.assignee} • Deadline: ${m.date}</div></div><span class="status-pill ${m.state === 'done' ? 'st-green' : m.state === 'active' ? 'st-amber' : 'st-slate'}">${m.state}</span></div>`)).join('')}</div></div>`;
    }

    if (st.page === 'siteVisits') {
      return `
        <div class="page-head"><h1 class="page-title">Site Visit Management</h1><button type="button" id="addVisitBtn" class="btn-primary btn-sm">${M.I('plus', 14)} Schedule Site Visit</button></div>
        <div class="grid-2">${d.siteVisits.map((v) => {
          const pr = d.projects.find((p) => p.id === v.projectId);
          const emp = d.users.find((u) => u.id === v.employeeId);
          return `<div class="card"><div style="display:flex;gap:12px;align-items:center;margin-bottom:8px;">${M.renderAutoPhoto({ id: v.id, title: v.purpose, location: v.location, section: 'Site Visits' }, v.photo, 'auto-thumb')}<div style="flex:1;"><div class="card-title-row" style="margin-bottom:2px;"><strong>${pr?.title || ''}</strong><span class="status-pill ${v.status === 'Approved' ? 'st-green' : 'st-amber'}">${v.status}</span></div><div style="font-size:12px;color:var(--text-500);">${emp?.name || ''} • ${v.date} • ${v.location}</div></div></div><div style="font-size:12.5px;margin-bottom:8px;"><strong>Purpose:</strong> ${v.purpose} — ${v.observations}</div>${v.status !== 'Approved' ? `<button type="button" class="btn-primary btn-sm" data-app-visit="${v.id}">Approve Visit Report</button>` : ''}</div>`;
        }).join('')}</div>`;
    }

    if (st.page === 'documents') {
      return `
        <div class="page-head"><h1 class="page-title">Documents & Drawings</h1><button type="button" class="btn-primary btn-sm" data-open-modal="addDoc">${M.I('plus', 14)} Upload Document</button></div>
        <div class="card data-table-wrap"><table class="data-table"><thead><tr><th>Preview</th><th>Document</th><th>Category</th><th>Version</th><th>Uploaded By</th><th>Status</th><th>Customer Visible</th><th>Download</th></tr></thead><tbody>
          ${d.documents.map((doc) => `<tr><td>${M.renderAutoPhoto({ id: doc.id, title: doc.name, category: doc.category, section: 'Documents & Drawings' }, doc.photo, 'auto-thumb-sm')}</td><td><strong>${doc.name}</strong> (${doc.size})</td><td>${doc.category}</td><td>${doc.version}</td><td>${doc.uploadedBy}</td><td><span class="status-pill ${doc.status === 'Approved' ? 'st-green' : 'st-amber'}">${doc.status}</span></td><td><button type="button" class="chip ${doc.customerVisible ? 'active' : ''}" data-vis-doc="${doc.id}">${doc.customerVisible ? 'Visible' : 'Hidden'}</button></td><td><button type="button" class="chip" data-dl-doc="${doc.name}">${M.I('download', 14)} Download</button></td></tr>`).join('')}
        </tbody></table></div>`;
    }

    if (st.page === 'queries') {
      return `
        <div class="page-head"><h1 class="page-title">Queries & Objections</h1><button type="button" class="btn-primary btn-sm" data-open-modal="addQuery">+ Record Query</button></div>
        <div class="grid-2">${d.queries.map((q) => `
          <div class="card"><div class="card-title-row"><strong>${q.title}</strong><span class="status-pill ${q.status === 'Resolved' ? 'st-green' : 'st-amber'}">${q.status}</span></div><div style="font-size:12.5px;color:var(--text-500);margin-bottom:6px;">Raised by: ${q.raisedBy} • Deadline: ${q.deadline}</div><div style="font-size:13px;margin-bottom:8px;">${q.desc}</div><div style="font-size:12.5px;background:#f8fafc;padding:8px;border-radius:8px;margin-bottom:8px;">Response: ${q.response || 'Awaiting employee response'}</div>${q.status !== 'Resolved' ? `<button type="button" class="btn-primary btn-sm" data-res-q="${q.id}">Approve Resolution</button>` : ''}</div>`).join('')}</div>`;
    }

    if (st.page === 'attendance') {
      return `
        <div class="page-head"><h1 class="page-title">Attendance Management</h1></div>
        <div class="card data-table-wrap"><table class="data-table"><thead><tr><th>Employee</th><th>Date</th><th>Check-In</th><th>Check-Out</th><th>Status</th><th>Note</th></tr></thead><tbody>
          ${d.attendance.map((a) => {
            const emp = d.users.find((u) => u.id === a.employeeId);
            return `<tr><td><strong>${emp?.name || a.employeeId}</strong></td><td>${a.date}</td><td>${a.checkIn || '—'}</td><td>${a.checkOut || '—'}</td><td><span class="status-pill ${a.status === 'Present' ? 'st-green' : 'st-amber'}">${a.status}</span></td><td>${a.note || '—'}</td></tr>`;
          }).join('')}
        </tbody></table></div>`;
    }

    if (st.page === 'payments') {
      return `
        <div class="page-head"><h1 class="page-title">Accounts & Payment Management</h1><button type="button" class="btn-primary btn-sm" data-open-modal="addPayment">+ Record Payment</button></div>
        <div class="payment-banner">
          <div class="payment-banner-head"><span>🪙</span><span>Financial Summary</span></div>
          <div class="payment-banner-cell"><div class="lbl">Total Value</div><div class="val">${S.inr(pt.totalValue)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Received</div><div class="val">${S.inr(pt.received)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Pending</div><div class="val">${S.inr(pt.pending)}</div></div>
          <div class="payment-banner-cell"><div class="lbl">Advance</div><div class="val">${S.inr(pt.advance)}</div></div>
        </div>
        <div class="card data-table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Project</th><th>Type</th><th>Amount</th><th>Txn Ref</th><th>Receipt</th></tr></thead><tbody>
          ${d.payments.map((p) => {
            const pr = d.projects.find((x) => x.id === p.projectId);
            return `<tr><td>${p.date}</td><td><strong>${pr?.title || p.projectId}</strong></td><td>${p.type}</td><td><strong>${S.inr(p.amount)}</strong></td><td>${p.ref}</td><td><button type="button" class="chip" data-dl-rec="${p.id}">⬇ Receipt</button></td></tr>`;
          }).join('')}
        </tbody></table></div>`;
    }

    if (st.page === 'reports') {
      const rTypes = ['Project Progress Report', 'Customer-Wise Report', 'Employee Performance Report', 'Task Completion Report', 'Pending Approval Report', 'Site Visit Report', 'Attendance Report', 'Payment Collection Report', 'Outstanding Payment Report'];
      return `
        <div class="page-head"><h1 class="page-title">Reports & Analytics</h1><div style="display:flex;gap:8px;"><button type="button" id="repExcelBtn" class="btn-primary btn-sm">⬇ Excel / CSV</button><button type="button" id="repPdfBtn" class="btn-outline btn-sm" style="width:auto;">🖨️ PDF / Print</button></div></div>
        <div class="card"><div class="form-grid-2">
          <div class="input-group"><select id="repTypeSel">${rTypes.map((r) => `<option ${st.reportType === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
          <div class="input-group"><select id="repRangeSel">${['Daily', 'Weekly', 'Monthly', 'Yearly', 'Custom'].map((x) => `<option ${st.reportRange === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        </div>
        <p style="font-size:13px;color:var(--text-500);">Showing <strong>${st.reportType}</strong> (${st.reportRange}) across ${d.projects.length} projects, ${d.tasks.length} tasks, and ${S.inr(pt.received)} collected.</p></div>`;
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

  function renderPipelineKanban(list) {
    const stages = S.state.data.pipelineStages;
    return `
      <div class="kanban-board">
        ${stages.map((stage) => {
          const items = list.filter((p) => p.pipelineStage === stage);
          return `
            <div class="kanban-col">
              <div class="kanban-col-head"><span>${stage}</span><span class="status-pill st-green">${items.length}</span></div>
              ${items.slice(0, 6).map((p) => `
                <div class="kanban-card">
                  <div style="font-size:11px;color:var(--text-400);">${p.id}</div>
                  <strong style="font-size:13px;cursor:pointer;" data-open-project="${p.id}">${p.title}</strong>
                  <div style="font-size:11.5px;color:var(--text-500);margin:4px 0;">${p.progress}% • ${p.location}</div>
                  <select data-move-stage="${p.id}" style="width:100%;font-size:11px;padding:4px;border-radius:6px;border:1px solid var(--border);">
                    ${stages.map((s) => `<option ${s === p.pipelineStage ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </div>`).join('')}
            </div>`;
        }).join('')}
      </div>`;
  }

  function renderProjectWorkspace() {
    const st = S.state;
    const d = st.data;
    const p = d.projects.find((x) => x.id === st.selectedProjectId) || d.projects[0];
    const sub = st.projectSubTab;
    return `
      <div class="page-head">
        <div><button type="button" class="chip" data-go="projects" style="margin-bottom:6px;">← All Projects</button><h1 class="page-title">${p.title} (${p.id})</h1></div>
        <span class="status-pill st-green">${p.status} • ${p.progress}%</span>
      </div>
      <div class="chips-scroll">${PROJECT_SUBTABS.map(([k, l]) => `<button type="button" class="chip ${sub === k ? 'active' : ''}" data-psub="${k}">${l}</button>`).join('')}</div>
      <div class="card">
        ${sub === 'overview' ? `<p><strong>Location:</strong> ${p.location} | <strong>Type:</strong> ${p.type} | <strong>Stage:</strong> ${p.pipelineStage}</p><p><strong>Description:</strong> ${p.description}</p><p><strong>Timeline:</strong> ${p.startDate} to ${p.expectedCompletion}</p>` :
          sub === 'construction' ? `<p><strong>Site Area:</strong> ${p.siteArea} | <strong>Built-up Area:</strong> ${p.builtUpArea}</p><p><strong>Floors:</strong> ${p.floors} | <strong>Blocks:</strong> ${p.blocks} | <strong>Stilt:</strong> ${p.stiltFloor} | <strong>Basement:</strong> ${p.basement}</p><p><strong>Notes:</strong> ${p.constructionNotes || 'Standard municipal norms'}</p>` :
          sub === 'payments' ? `<p><strong>Total Value:</strong> ${S.inr(p.value)} | <strong>Paid:</strong> ${S.inr(p.paidAmount)} | <strong>Pending:</strong> ${S.inr(p.pendingAmount)} | <strong>Advance:</strong> ${S.inr(p.advanceReceived)}</p>` :
          sub === 'snag' ? `<div class="list-stack">${(p.snagList || []).map((s) => `<div class="list-row">⚠️ ${s}</div>`).join('') || 'No snag items recorded.'}</div>` :
          sub === 'mom' ? `<div class="list-stack">${(p.mom || []).map((m) => `<div class="list-row">📝 ${m}</div>`).join('') || 'No meeting minutes yet.'}</div>` :
          sub === 'changes' ? `<div class="list-stack">${(p.changeRequests || []).map((c) => `<div class="list-row">🔄 ${c}</div>`).join('') || 'No change requests.'}</div>` :
          `<p><strong>${PROJECT_SUBTABS.find((x) => x[0] === sub)?.[1]}</strong> — Active records for <strong>${p.title}</strong> (${p.id}).</p>`}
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
    document.querySelectorAll('[data-open-project]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.openProject; st.page = 'projectDetail'; st.projectSubTab = 'overview'; render(); }; });
    document.querySelectorAll('[data-psub]').forEach((el) => { el.onclick = () => { st.projectSubTab = el.dataset.psub; render(); }; });
    document.querySelectorAll('[data-pv]').forEach((el) => { el.onclick = () => { st.allProjectsView = el.dataset.pv; render(); }; });
    document.querySelectorAll('[data-pf]').forEach((el) => { el.onclick = () => { st.allProjectsFilter = el.dataset.pf; render(); }; });
    if (document.getElementById('projSearchInp')) document.getElementById('projSearchInp').oninput = (e) => { st.projectSearch = e.target.value; render(); };
    document.querySelectorAll('[data-dl-proj]').forEach((el) => { el.onclick = () => S.downloadTextFile(`${el.dataset.dlProj}-report.txt`, `Project Report: ${el.dataset.dlProj}`); });
    document.querySelectorAll('[data-move-stage]').forEach((el) => { el.onchange = () => { const p = d.projects.find((x) => x.id === el.dataset.moveStage); if (p) { p.pipelineStage = el.value; S.log(`Moved ${p.title} to ${el.value}`); S.persist(); S.toast('Pipeline updated'); render(); } }; });
    if (document.getElementById('addStageBtn')) document.getElementById('addStageBtn').onclick = () => { const name = prompt('New Pipeline Stage Name:'); if (name) { d.pipelineStages.push(name); S.persist(); render(); } };
    if (document.getElementById('cpSaveBtn')) document.getElementById('cpSaveBtn').onclick = () => {
      const title = document.getElementById('cpTitle').value.trim(); if (!title) return S.toast('Enter project title');
      const val = Number(document.getElementById('cpVal').value || 0);
      const adv = Number(document.getElementById('cpAdv').value || 0);
      d.projects.unshift({
        id: document.getElementById('cpId').value, title, description: document.getElementById('cpDesc').value,
        location: document.getElementById('cpLoc').value || 'Andhra Pradesh', type: document.getElementById('cpType').value,
        scope: document.getElementById('cpScope').value, startDate: document.getElementById('cpStart').value,
        expectedCompletion: document.getElementById('cpEnd').value, priority: 'High', status: 'In Progress',
        pipelineStage: 'Deal Won / Advance Received', progress: 10, fee: Number(document.getElementById('cpFee').value || val),
        value: val, advanceReceived: adv, paidAmount: adv, pendingAmount: Math.max(0, val - adv),
        authorityCharges: Number(document.getElementById('cpAuthChg').value || 0), additionalCharges: 0,
        sitePlanType: document.getElementById('cpSiteType').value, siteArea: document.getElementById('cpSiteArea').value,
        builtUpArea: document.getElementById('cpBuiltArea').value, floors: document.getElementById('cpFloors').value,
        blocks: document.getElementById('cpBlocks').value, floorPlanType: document.getElementById('cpFloorType').value,
        stiltFloor: document.getElementById('cpStilt').value, typicalFloors: '', basement: 'No', constructionNotes: '',
        customerIds: [document.getElementById('cpCust').value], managerId: document.getElementById('cpMgr').value,
        employeeIds: [document.getElementById('cpMgr').value], coverImg: M.generateRelatedSectionPhoto({ id: document.getElementById('cpId').value, title, location: document.getElementById('cpLoc').value || 'Andhra Pradesh', category: document.getElementById('cpType').value, section: 'All Projects' }),
        milestones: [], snagList: [], mom: [], changeRequests: [],
      });
      S.log(`Created project: ${title}`); S.persist(); S.toast('Project created!'); st.page = 'projects'; render();
    };
    document.querySelectorAll('[data-chk-task]').forEach((el) => { el.onchange = () => { const t = d.tasks.find((x) => x.id === el.dataset.chkTask); if (t) { t.status = el.checked ? 'Completed' : 'In Progress'; S.persist(); render(); } }; });
    document.querySelectorAll('[data-review-upd]').forEach((el) => { el.onclick = () => { st.selectedUpdateId = el.dataset.reviewUpd; st.page = 'approvals'; render(); }; });
    document.querySelectorAll('[data-af]').forEach((el) => { el.onclick = () => { st.approvalFilter = el.dataset.af; render(); }; });
    document.querySelectorAll('[data-pick-upd]').forEach((el) => { el.onclick = () => { st.selectedUpdateId = el.dataset.pickUpd; render(); }; });
    if (document.getElementById('updApproveBtn')) document.getElementById('updApproveBtn').onclick = () => {
      const u = d.updateApprovals.find((x) => x.id === st.selectedUpdateId); if (!u) return;
      u.remarks = document.getElementById('updEditRemarks').value;
      u.adminRemarks = document.getElementById('updAdminNote').value || 'Approved and published.';
      u.status = 'Approved';
      const pr = d.projects.find((p) => p.id === u.projectId); if (pr) pr.progress = u.progress;
      S.log(`Approved update: ${u.title}`); S.persist(); S.toast('Update Approved & Published to Customer!'); render();
    };
    if (document.getElementById('updRejectBtn')) document.getElementById('updRejectBtn').onclick = () => {
      const u = d.updateApprovals.find((x) => x.id === st.selectedUpdateId); if (!u) return;
      u.adminRemarks = document.getElementById('updAdminNote').value || 'Corrections requested by Admin.';
      u.status = 'Rejected';
      S.log(`Rejected update: ${u.title}`); S.persist(); S.toast('Update rejected with remarks'); render();
    };
    document.querySelectorAll('[data-tf]').forEach((el) => { el.onclick = () => { st.taskFilter = el.dataset.tf; render(); }; });
    if (document.getElementById('admTaskSearch')) document.getElementById('admTaskSearch').oninput = (e) => { st.taskSearch = e.target.value; render(); };
    document.querySelectorAll('[data-toggle-u]').forEach((el) => { el.onclick = () => { const u = d.users.find((x) => x.id === el.dataset.toggleU); if (u) { u.status = u.status === 'Active' ? 'Inactive' : 'Active'; S.persist(); render(); } }; });
    document.querySelectorAll('[data-vis-doc]').forEach((el) => { el.onclick = () => { const doc = d.documents.find((x) => x.id === el.dataset.visDoc); if (doc) { doc.customerVisible = !doc.customerVisible; S.persist(); render(); } }; });
    document.querySelectorAll('[data-dl-doc]').forEach((el) => { el.onclick = () => S.downloadTextFile(el.dataset.dlDoc, `Document: ${el.dataset.dlDoc}`); });
    document.querySelectorAll('[data-dl-rec]').forEach((el) => { el.onclick = () => S.downloadTextFile(`Receipt-${el.dataset.dlRec}.txt`, `Payment Receipt ${el.dataset.dlRec}`); });
    document.querySelectorAll('[data-app-visit]').forEach((el) => { el.onclick = () => { const v = d.siteVisits.find((x) => x.id === el.dataset.appVisit); if (v) { v.status = 'Approved'; S.persist(); render(); } }; });
    document.querySelectorAll('[data-res-q]').forEach((el) => { el.onclick = () => { const q = d.queries.find((x) => x.id === el.dataset.resQ); if (q) { q.status = 'Resolved'; S.persist(); render(); } }; });
    if (document.getElementById('repTypeSel')) document.getElementById('repTypeSel').onchange = (e) => { st.reportType = e.target.value; };
    if (document.getElementById('repRangeSel')) document.getElementById('repRangeSel').onchange = (e) => { st.reportRange = e.target.value; };
    if (document.getElementById('repExcelBtn')) document.getElementById('repExcelBtn').onclick = () => S.downloadTextFile('admin-report.csv', 'ID,Title,Status,Progress\n' + d.projects.map((p) => `${p.id},"${p.title}",${p.status},${p.progress}%`).join('\n'), 'text/csv');
    if (document.getElementById('repPdfBtn')) document.getElementById('repPdfBtn').onclick = () => window.print();
    if (document.getElementById('backupJsonBtn')) document.getElementById('backupJsonBtn').onclick = () => S.downloadTextFile('arch-portal-backup.json', JSON.stringify(d, null, 2), 'application/json');
    if (document.getElementById('resetDemoBtn')) document.getElementById('resetDemoBtn').onclick = () => { S.resetDemo(); S.toast('Demo data reset'); render(); };
  }

  window.AdminPortal = { ADMIN_SIDEBAR, ADMIN_MOBILE_FOOTER, renderAdminPage, bindAdminEvents };
})();
