(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  const CUST_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'My Projects'],
    ['payments', M.I('payments'), 'Payments'],
    ['documents', M.I('documents'), 'Documents'],
    ['queries', M.I('queries'), 'Queries & Support'],
    ['profile', M.I('employees'), 'Profile'],
  ];

  const CUST_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'My Projects'],
    ['payments', M.I('payments'), 'Payments'],
  ];

  const CUST_STEPS_11 = [
    { title: 'Assigned to Employee', time: '02 Jan 2025, 10:30 AM', status: 'Completed', state: 'done' },
    { title: 'Site Visit Completed', time: '03 Jan 2025, 04:20 PM', status: 'Completed', state: 'done' },
    { title: 'Document Received', time: '05 Jan 2025, 11:15 AM', status: 'Completed', state: 'done' },
    { title: 'Drawings Submitted', time: '06 Jan 2025, 03:40 PM', status: 'Completed', state: 'done' },
    { title: 'Drawings Revised', time: '08 Jan 2025, 02:10 PM', status: 'Completed', state: 'done' },
    { title: 'Document Rejected', time: '09 Jan 2025, 05:05 PM', status: 'Rejected', state: 'done' },
    { title: 'Documents Approved', time: '10 Jan 2025, 11:20 AM', status: 'Completed', state: 'done' },
    { title: 'Client Query Raised', time: '12 Jan 2025, 03:00 PM', status: 'View', state: 'done' },
    { title: 'Document Approved', time: '15 Jan 2025, 11:00 AM', status: 'In Progress', state: 'active' },
    { title: 'Client Approved', time: '--', status: 'Pending', state: 'pending' },
    { title: 'Project Completed', time: '--', status: 'Pending', state: 'pending' },
  ];

  const MINI_8_STEPS = [
    { lbl: 'Assigned to Employee', st: 'done' },
    { lbl: 'Site Visit Completed', st: 'done' },
    { lbl: 'Document Received', st: 'done' },
    { lbl: 'Drawings Submitted', st: 'done' },
    { lbl: 'Drawings Revised', st: 'active' },
    { lbl: 'Approval Pending', st: 'pending' },
    { lbl: 'Client Approved', st: 'pending' },
    { lbl: 'Completed', st: 'pending' },
  ];

  function renderCustomerPage(user) {
    const st = S.state;
    const d = st.data;
    const myProjects = d.projects.filter((p) => p.customerIds.includes(user.id));
    const activeProj = myProjects.find((p) => p.id === st.selectedProjectId) || myProjects[0];
    const visibleDocs = d.documents.filter((doc) => doc.customerVisible && myProjects.some((p) => p.id === doc.projectId));
    const pt = d.paymentTotals;

    if (st.page === 'dashboard') {
      return `
        <div class="hero-navy-card">
          <div>
            <div style="font-size:13px;color:#cbd5e1;">Welcome Back,</div>
            <h1 style="margin:2px 0 6px;font-size:22px;">${user.name} 👋</h1>
            <p style="margin:0;font-size:12.5px;color:#cbd5e1;">Track your project, payments and updates in one place.</p>
          </div>
          ${activeProj ? M.renderAutoPhoto({ id: activeProj.id, title: activeProj.title, location: activeProj.location, section: 'All Projects' }, activeProj.coverImg, 'auto-thumb') : ''}
        </div>

        <div class="kpi-grid-4">
          <div class="kpi-card-col" style="background:#eefaf2;"><div class="kpi-card-col-top"><div class="kpi-icon">${M.I('projects', 15)}</div><div class="kpi-label" style="margin:0;">Project Value</div></div><div class="kpi-val-num" style="color:#15803d;">${S.inr(pt.totalValue)}</div></div>
          <div class="kpi-card-col" style="background:#eff6ff;"><div class="kpi-card-col-top"><div class="kpi-icon" style="background:#dbeafe;color:#1d4ed8;">${M.I('payments', 15)}</div><div class="kpi-label" style="margin:0;">Advance Received</div></div><div class="kpi-val-num" style="color:#1d4ed8;">${S.inr(pt.advance)}</div></div>
          <div class="kpi-card-col" style="background:#fffbeb;"><div class="kpi-card-col-top"><div class="kpi-icon" style="background:#fef3c7;color:#92400e;">${M.I('payments', 15)}</div><div class="kpi-label" style="margin:0;">Committed Payment</div></div><div class="kpi-val-num" style="color:#92400e;">${S.inr(pt.totalValue)}</div></div>
          <div class="kpi-card-col" style="background:#fef2f2;"><div class="kpi-card-col-top"><div class="kpi-icon danger">${M.I('attendance', 15)}</div><div class="kpi-label" style="margin:0;">Pending Payment</div></div><div class="kpi-val-num" style="color:#b91c1c;">${S.inr(pt.pending)}</div></div>
        </div>

        ${activeProj ? `
          <div class="card">
            <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
              ${M.renderAutoPhoto({ id: activeProj.id, title: activeProj.title, location: activeProj.location, section: 'All Projects' }, activeProj.coverImg, 'auto-thumb')}
              <div style="flex:1;min-width:0;">
                <div style="font-size:11px;color:var(--green-700);font-weight:700;">${activeProj.id}</div>
                <strong style="font-size:16px;">${activeProj.title}</strong>
                <div style="font-size:12px;color:var(--text-500);">${activeProj.location}</div>
              </div>
              <span class="status-pill st-green">${activeProj.status}</span>
            </div>
            <div class="kpi-grid-3" style="margin-bottom:0;">
              <div><div style="font-size:11px;color:var(--text-500);">Project Start Date</div><strong>${activeProj.startDate}</strong></div>
              <div><div style="font-size:11px;color:var(--text-500);">Target Date</div><strong>${activeProj.expectedCompletion}</strong></div>
              <div><div style="display:flex;justify-content:space-between;font-size:11px;"><span>Progress</span><strong>${activeProj.progress}%</strong></div><div class="progress-track"><div class="progress-fill" style="width:${activeProj.progress}%"></div></div></div>
            </div>
          </div>` : ''}

        <div class="qa-3-grid">
          <button type="button" class="qa-card-btn qa-green" data-cust-proj="${activeProj?.id || 'PRJ-2025-001'}">${M.I('reports', 20)}<span>Track Project</span></button>
          <button type="button" class="qa-card-btn qa-amber" data-go="queries">${M.I('queries', 20)}<span>Raise Query</span></button>
          <button type="button" class="qa-card-btn qa-blue" data-go="payments">${M.I('payments', 20)}<span>Payments</span></button>
        </div>

        <div class="card">
          <div class="card-title-row"><h3 class="card-title">Recent Projects</h3><button type="button" class="link-btn" data-go="projects">View All ›</button></div>
          <div class="list-stack">
            ${myProjects.slice(0, 3).map((p) => `
              <div class="list-row" style="cursor:pointer;" data-cust-proj="${p.id}">
                ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb-sm')}
                <div style="flex:1;min-width:0;">
                  <div style="font-size:11px;color:var(--text-400);">${p.id}</div>
                  <strong>${p.title}</strong>
                  <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
                </div>
                <strong>${p.progress}% ›</strong>
              </div>`).join('')}
          </div>
        </div>`;
    }

    if (st.page === 'projects') {
      const cat = st.allProjectsFilter === 'Completed' ? 'Completed' : st.allProjectsFilter === 'In Progress' ? 'In Progress' : 'All Projects';
      const list = myProjects.filter((p) => cat === 'All Projects' || p.status === cat);
      return `
        <div class="page-head">
          <div><h1 class="page-title">${M.I('projects', 20)} My Projects</h1><p style="margin:2px 0 0;font-size:12.5px;color:var(--text-500);">Track the progress, view details, upload documents and raise queries.</p></div>
        </div>
        <div class="chips-scroll">
          <button type="button" class="chip ${cat === 'All Projects' ? 'active' : ''}" data-cpflt="All Projects">All Projects (${myProjects.length})</button>
          <button type="button" class="chip ${cat === 'In Progress' ? 'active' : ''}" data-cpflt="In Progress">In Progress (${myProjects.filter((p) => p.status !== 'Completed').length})</button>
          <button type="button" class="chip ${cat === 'Completed' ? 'active' : ''}" data-cpflt="Completed">Completed (${myProjects.filter((p) => p.status === 'Completed').length})</button>
        </div>
        <div class="list-stack">
          ${list.map((p) => `
            <div class="card">
              <div style="display:flex;gap:12px;align-items:center;margin-bottom:8px;">
                ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
                <div style="flex:1;min-width:0;">
                  <div style="font-size:11px;color:var(--text-400);">${p.id}</div>
                  <strong style="font-size:15.5px;">${p.title}</strong>
                  <div style="font-size:12px;color:var(--text-500);">${p.location}</div>
                </div>
                <div style="text-align:right;"><span class="status-pill st-green">${p.status}</span><div style="font-size:16px;font-weight:800;color:var(--green-700);margin-top:4px;">${p.progress}%</div></div>
              </div>
              <div class="progress-track" style="margin-bottom:10px;"><div class="progress-fill" style="width:${p.progress}%"></div></div>
              <div class="kpi-grid-4" style="margin-bottom:10px;">
                <div><div style="font-size:11px;color:var(--text-500);">Start Date</div><strong>${p.startDate}</strong></div>
                <div><div style="font-size:11px;color:var(--text-500);">Target Date</div><strong>${p.expectedCompletion}</strong></div>
                <div><div style="font-size:11px;color:var(--text-500);">Project Value</div><strong>${S.inr(p.value)}</strong></div>
                <div><button type="button" class="chip" data-cust-proj="${p.id}">View Details ›</button></div>
              </div>
              <div style="font-size:12.5px;font-weight:800;margin-bottom:6px;">Project Tracking</div>
              <div class="h-stepper">
                ${MINI_8_STEPS.map((ms) => `<div class="h-step ${ms.st}"><span class="h-dot">${ms.st === 'done' ? '✓' : ms.st === 'active' ? '●' : ''}</span><span>${ms.lbl}</span></div>`).join('')}
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                <button type="button" class="chip" style="background:#eff6ff;color:#1d4ed8;flex:1;justify-content:center;" data-go="documents">Upload Documents</button>
                <button type="button" class="chip" style="background:#fff7ed;color:#c2410c;flex:1;justify-content:center;" data-go="queries">Raise Query</button>
                <button type="button" class="chip" style="background:#eefaf2;color:#15803d;flex:1;justify-content:center;" data-cust-proj="${p.id}">Project Details</button>
              </div>
            </div>`).join('')}
        </div>`;
    }

    if (st.page === 'projectDetail') {
      const p = activeProj;
      const tab = ['tracking', 'documents', 'queries', 'details'].includes(st.projectSubTab) ? st.projectSubTab : 'tracking';
      return `
        <div class="card">
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
            ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
            <div style="flex:1;min-width:0;"><div style="font-size:11px;color:var(--green-700);font-weight:700;">${p.id}</div><h2 style="margin:0;font-size:17px;">${p.title}</h2><div style="font-size:12px;color:var(--text-500);">${p.location}</div></div>
            <span class="status-pill st-green">${p.status}</span>
          </div>
          <div class="kpi-grid-3" style="margin-bottom:0;">
            <div><div style="font-size:11px;color:var(--text-500);">Project Start Date</div><strong>${p.startDate}</strong></div>
            <div><div style="font-size:11px;color:var(--text-500);">Target Date</div><strong>${p.expectedCompletion}</strong></div>
            <div><div style="font-size:11px;color:var(--text-500);">Project Value</div><strong>${S.inr(p.value)}</strong></div>
          </div>
        </div>

        <div class="card">
          <div class="card-title-row"><h3 class="card-title">Payment Summary</h3><button type="button" class="link-btn" data-go="payments">›</button></div>
          <div class="kpi-grid-3" style="margin-bottom:0;">
            <div class="kpi-card" style="background:#eefaf2;"><div><div class="kpi-label">Total Committed</div><div class="kpi-val" style="font-size:16px;color:#15803d;">${S.inr(pt.totalValue)}</div></div></div>
            <div class="kpi-card" style="background:#eff6ff;"><div><div class="kpi-label">Advance Received</div><div class="kpi-val" style="font-size:16px;color:#1d4ed8;">${S.inr(pt.advance)}</div></div></div>
            <div class="kpi-card" style="background:#fff7ed;"><div><div class="kpi-label">Pending Payment</div><div class="kpi-val" style="font-size:16px;color:#b91c1c;">${S.inr(pt.pending)}</div></div></div>
          </div>
        </div>

        <div class="chips-scroll">
          <button type="button" class="chip ${tab === 'tracking' ? 'active' : ''}" data-ctab="tracking">Project Tracking</button>
          <button type="button" class="chip ${tab === 'documents' ? 'active' : ''}" data-ctab="documents">Documents</button>
          <button type="button" class="chip ${tab === 'queries' ? 'active' : ''}" data-ctab="queries">Raise Query</button>
          <button type="button" class="chip ${tab === 'details' ? 'active' : ''}" data-ctab="details">Details</button>
        </div>

        <div class="card">
          ${tab === 'documents' ? `<div class="list-stack">${visibleDocs.map((doc) => `<div class="list-row"><strong style="flex:1;">${doc.name}</strong><span class="status-pill st-green">Approved</span><button type="button" class="chip" data-dl-cd="${doc.name}">⬇</button></div>`).join('')}</div>` :
            tab === 'queries' ? `<div class="input-group"><input id="cqTitle" placeholder="Query Subject" /></div><textarea id="cqDesc" class="textarea-box" placeholder="Describe your query..." style="margin-bottom:10px;"></textarea><button type="button" id="cqSendBtn" class="btn-primary">Submit Query</button>` :
            tab === 'details' ? `<p><strong>Description:</strong> ${p.description}</p><p><strong>Construction:</strong> Site Area ${p.siteArea}, Built-up ${p.builtUpArea}, Floors ${p.floors}</p>` : `
            <div class="card-title-row"><h3 class="card-title">Project Status Tracking</h3><span class="status-pill st-green">Progress: ${p.progress}%</span></div>
            <div class="progress-track" style="margin-bottom:14px;"><div class="progress-fill" style="width:${p.progress}%"></div></div>
            <div class="timeline">
              ${CUST_STEPS_11.map((step) => `
                <div class="tl-item">
                  <div class="tl-line"></div>
                  <div class="tl-dot ${step.state}">${step.state === 'done' ? '✓' : step.state === 'active' ? '●' : ''}</div>
                  <div style="flex:1;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <div><strong style="font-size:13.5px;">${step.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${step.time}</div></div>
                    <span class="status-pill ${step.status === 'Completed' ? 'st-green' : step.status === 'Rejected' ? 'st-red' : step.status === 'In Progress' ? 'st-blue' : 'st-slate'}">${step.status}</span>
                  </div>
                </div>`).join('')}
            </div>`}
        </div>`;
    }

    if (st.page === 'payments') {
      const sched = d.paymentSchedule || [];
      return `
        <div class="page-head"><div><h1 class="page-title">Payments</h1><p style="margin:2px 0 0;font-size:12.5px;color:var(--text-500);">View your payment summary, history and pending dues.</p></div></div>
        <div class="kpi-grid-4">
          <div class="kpi-card" style="background:#eefaf2;"><div><div class="kpi-label">Total Committed Payment</div><div class="kpi-val" style="font-size:17px;color:#15803d;">${S.inr(pt.totalValue)}</div></div></div>
          <div class="kpi-card" style="background:#eff6ff;"><div><div class="kpi-label">Advance Received</div><div class="kpi-val" style="font-size:17px;color:#1d4ed8;">${S.inr(pt.advance)}</div></div></div>
          <div class="kpi-card" style="background:#fffbeb;"><div><div class="kpi-label">Total Paid (Till Date)</div><div class="kpi-val" style="font-size:17px;color:#92400e;">${S.inr(pt.received)}</div></div></div>
          <div class="kpi-card" style="background:#fef2f2;"><div><div class="kpi-label">Pending Payment</div><div class="kpi-val" style="font-size:17px;color:#b91c1c;">${S.inr(pt.pending)}</div></div></div>
        </div>
        <div class="card">
          <div class="card-title-row"><h3 class="card-title">Payment Progress</h3><span class="status-pill st-green">67% Paid</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:67%"></div></div>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Payment Schedule</h3>
          <div class="data-table-wrap"><table class="data-table"><thead><tr><th>MILESTONE / STAGE</th><th>AMOUNT</th><th>STATUS</th><th>PAYMENT DATE</th><th>INVOICE</th></tr></thead><tbody>
            ${sched.map((ps) => `<tr><td><strong>${ps.stage}</strong></td><td>${S.inr(ps.amount)}</td><td><span class="status-pill ${ps.status === 'Paid' ? 'st-green' : ps.status === 'Pending' ? 'st-blue' : 'st-slate'}">${ps.status}</span></td><td>${ps.date}</td><td><button type="button" class="chip" data-dl-crec="${ps.id}">View Invoice</button></td></tr>`).join('')}
          </tbody></table></div>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Payment History</h3>
          <div class="list-stack">${sched.filter((x) => x.status === 'Paid').map((ps) => `
            <div class="list-row"><div class="row-icon">📄</div><div style="flex:1;"><strong>${ps.stage}</strong><div style="font-size:11.5px;color:var(--text-500);">Txn ID: ${ps.txnId} • ${ps.date}</div></div><strong>${S.inr(ps.amount)}</strong><span class="status-pill st-green">Paid</span><button type="button" class="chip" data-dl-crec="${ps.id}">View Invoice</button></div>`).join('')}</div>
        </div>`;
    }

    if (st.page === 'documents') {
      return `
        <div class="page-head"><h1 class="page-title">Documents & Drawings</h1><button type="button" id="custUpDocBtn" class="btn-primary btn-sm">Upload Requested Document</button></div>
        <div class="list-stack">${visibleDocs.map((doc) => `<div class="list-row">${M.renderAutoPhoto({ id: doc.id, title: doc.name, section: 'Documents & Drawings' }, doc.photo, 'auto-thumb-sm')}<div style="flex:1;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.category} • ${doc.size} • Approved</div></div><button type="button" class="chip" data-dl-cd="${doc.name}">⬇ Download</button></div>`).join('')}</div>`;
    }

    if (st.page === 'queries') {
      return `
        <div class="page-head"><h1 class="page-title">Queries & Support</h1></div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:8px;">Raise a Project Query</h3>
          <div class="input-group"><input id="cqTitle" placeholder="Query Subject" /></div>
          <textarea id="cqDesc" class="textarea-box" placeholder="Describe your query or modification request..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="cqSendBtn" class="btn-primary">Submit Query</button>
        </div>`;
    }

    return window.EmployeePortal.renderSharedProfile(user);
  }

  function bindCustomerEvents(user, render) {
    const st = S.state;
    const d = st.data;
    document.querySelectorAll('[data-cpflt]').forEach((el) => { el.onclick = () => { st.allProjectsFilter = el.dataset.cpflt; render(); }; });
    document.querySelectorAll('[data-cust-proj]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.custProj; st.page = 'projectDetail'; st.projectSubTab = 'tracking'; render(); }; });
    document.querySelectorAll('[data-ctab]').forEach((el) => { el.onclick = () => { st.projectSubTab = el.dataset.ctab; render(); }; });
    document.querySelectorAll('[data-dl-cd]').forEach((el) => { el.onclick = () => S.downloadTextFile(el.dataset.dlCd, `Document: ${el.dataset.dlCd}`); });
    document.querySelectorAll('[data-dl-crec]').forEach((el) => { el.onclick = () => S.downloadTextFile(`Invoice-${el.dataset.dlCrec}.txt`, `Payment Invoice ${el.dataset.dlCrec}`); });
    if (document.getElementById('custUpDocBtn')) document.getElementById('custUpDocBtn').onclick = () => {
      d.documents.unshift({ id: `doc-${Date.now()}`, projectId: st.selectedProjectId, name: 'Customer_Requested_Doc.pdf', category: 'Property Documents', size: '1.8 MB', version: 'v1.0', uploadedBy: user.name, status: 'Approved', customerVisible: true });
      S.persist(); S.toast('Document uploaded!'); render();
    };
    if (document.getElementById('cqSendBtn')) document.getElementById('cqSendBtn').onclick = () => {
      const t = document.getElementById('cqTitle').value.trim(); if (!t) return S.toast('Enter query subject');
      d.queries.unshift({ id: `q-${Date.now()}`, projectId: st.selectedProjectId, raisedBy: user.name, assignedTo: 'emp-1', title: t, desc: document.getElementById('cqDesc').value, deadline: '05 Feb 2025', response: '', status: 'Open' });
      S.persist(); S.toast('Query submitted to Admin!'); render();
    };
  }

  window.CustomerPortal = { CUST_SIDEBAR, CUST_FOOTER, renderCustomerPage, bindCustomerEvents };
})();
