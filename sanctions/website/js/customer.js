(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  const CUST_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'Projects'],
    ['documents', M.I('documents'), 'Documents'],
    ['payments', M.I('payments'), 'Payments'],
    ['queries', M.I('queries'), 'Queries & Support'],
    ['profile', M.I('employees'), 'Profile'],
  ];

  const CUST_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'Projects'],
    ['documents', M.I('documents'), 'Documents'],
    ['payments', M.I('payments'), 'Payments'],
    ['profile', M.I('employees'), 'Profile'],
  ];

  function renderCustomerPage(user) {
    const st = S.state;
    const d = st.data;
    const myProjects = d.projects.filter((p) => p.customerIds.includes(user.id));
    const activeProj = myProjects.find((p) => p.id === st.selectedProjectId) || myProjects[0];
    // Customers ONLY see admin-approved updates
    const approvedUpdates = d.updateApprovals.filter((u) => u.status === 'Approved' && myProjects.some((p) => p.id === u.projectId));
    const visibleDocs = d.documents.filter((doc) => doc.customerVisible && myProjects.some((p) => p.id === doc.projectId));
    const myPayments = d.payments.filter((pay) => pay.customerId === user.id || myProjects.some((p) => p.id === pay.projectId));

    if (st.page === 'dashboard') {
      return `
        <div class="hero-navy-card">
          <div>
            <h1 style="margin:0 0 6px;font-size:22px;">Good morning, ${user.name.split(' ')[0]}</h1>
            <p style="margin:0;font-size:13px;color:#cbd5e1;">Track your building approval projects, progress, documents and payments in one place.</p>
          </div>
          ${activeProj ? `<img src="${activeProj.coverImg}" alt="Building" style="width:96px;height:72px;border-radius:12px;object-fit:cover;" />` : ''}
        </div>

        <div class="kpi-grid-3">
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">📚</div><div><div class="kpi-val">${myProjects.length}</div><div class="kpi-label">Total Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">▶️</div><div><div class="kpi-val">${myProjects.filter((p) => p.status !== 'Completed').length}</div><div class="kpi-label">Ongoing</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">✅</div><div><div class="kpi-val">${myProjects.filter((p) => p.status === 'Completed').length}</div><div class="kpi-label">Completed</div></div></button>
        </div>

        ${activeProj ? `
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">My Active Project</h3>
            <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
              <img src="${activeProj.coverImg}" alt="${activeProj.title}" style="width:128px;height:96px;border-radius:12px;object-fit:cover;border:1px solid var(--border);" />
              <div style="flex:1;min-width:200px;">
                <strong style="font-size:16px;">${activeProj.title}</strong>
                <div style="font-size:12.5px;color:var(--text-500);margin:3px 0;">📍 ${activeProj.location}</div>
                <span class="status-pill st-green">${activeProj.status}</span>
                <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px;"><span>Project Progress</span><strong>${activeProj.progress}%</strong></div>
                <div class="progress-track"><div class="progress-fill" style="width:${activeProj.progress}%"></div></div>
                <button type="button" class="btn-primary btn-sm" style="margin-top:10px;" data-cust-proj="${activeProj.id}">View Project ›</button>
              </div>
            </div>
          </div>` : ''}

        <div class="grid-2">
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">Recent Updates</h3><button type="button" class="link-btn" data-go="projects">View All ›</button></div>
            <div class="list-stack">
              ${approvedUpdates.slice(0, 3).map((u) => `
                <div class="list-row"><div class="row-icon">✅</div><div style="flex:1;"><strong>${u.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${u.date}</div></div><span class="status-pill st-green">Approved</span></div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">No approved updates yet.</div>'}
            </div>
          </div>
          <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <div style="font-size:13px;color:var(--text-500);font-weight:700;">Pending Payment</div>
              <div style="font-size:24px;font-weight:800;color:var(--text-900);margin-top:4px;">${S.inr(activeProj?.pendingAmount || 45000)}</div>
            </div>
            <button type="button" class="btn-primary btn-sm" data-go="payments">View Payments ›</button>
          </div>
        </div>`;
    }

    if (st.page === 'projects') {
      const p = activeProj;
      const tab = st.projectSubTab === 'tracking' || st.projectSubTab === 'documents' || st.projectSubTab === 'overview' ? st.projectSubTab : 'tracking';
      return `
        <div class="page-head"><h1 class="page-title">Project Details</h1><div class="chips-scroll" style="margin:0;">${myProjects.map((mp) => `<button type="button" class="chip ${p?.id === mp.id ? 'active' : ''}" data-cust-proj="${mp.id}">${mp.title}</button>`).join('')}</div></div>
        ${p ? `
          <div class="card">
            <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;">
              <img src="${p.coverImg}" alt="${p.title}" style="width:92px;height:70px;border-radius:10px;object-fit:cover;" />
              <div style="flex:1;"><strong>${p.title}</strong><div style="font-size:12px;color:var(--text-500);">📍 ${p.location}</div><span class="status-pill st-green" style="margin-top:4px;">${p.status}</span></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>Project Progress</span><strong>${p.progress}%</strong></div>
            <div class="progress-track" style="margin-bottom:8px;"><div class="progress-fill" style="width:${p.progress}%"></div></div>
            <div style="font-size:12.5px;color:var(--text-500);">📅 Expected Completion: <strong>${p.expectedCompletion}</strong></div>
          </div>
          <div class="chips-scroll">
            <button type="button" class="chip ${tab === 'overview' ? 'active' : ''}" data-ctab="overview">Overview</button>
            <button type="button" class="chip ${tab === 'tracking' ? 'active' : ''}" data-ctab="tracking">Tracking</button>
            <button type="button" class="chip ${tab === 'documents' ? 'active' : ''}" data-ctab="documents">Documents</button>
          </div>
          ${tab === 'overview' ? `<div class="card"><p><strong>Description:</strong> ${p.description}</p><p><strong>Construction Details:</strong> Site Area ${p.siteArea}, Built-up ${p.builtUpArea}, Floors ${p.floors}</p><p><strong>Start Date:</strong> ${p.startDate} • <strong>Completion:</strong> ${p.expectedCompletion}</p></div>` :
            tab === 'documents' ? `<div class="card"><div class="list-stack">${visibleDocs.map((doc) => `<div class="list-row"><div class="row-icon" style="background:#fee2e2;color:#dc2626;">PDF</div><div style="flex:1;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.size} • Approved</div></div><button type="button" class="chip" data-dl-cd="${doc.name}">⬇</button></div>`).join('')}</div></div>` : `
            <div class="grid-2">
              <div class="card">
                <h3 class="card-title" style="margin-bottom:10px;">Stage-Wise Tracking</h3>
                <div class="timeline">
                  ${(p.milestones || []).map((m) => `
                    <div class="tl-item">
                      <div class="tl-line"></div>
                      <div class="tl-dot ${m.state}">${m.state === 'done' ? '✓' : m.state === 'active' ? '●' : ''}</div>
                      <div><strong style="font-size:13.5px;">${m.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${m.date}</div></div>
                    </div>`).join('')}
                </div>
              </div>
              <div class="card">
                <h3 class="card-title" style="margin-bottom:10px;">Work Update – Approved</h3>
                ${approvedUpdates[0] ? `
                  <div style="display:flex;gap:12px;align-items:flex-start;">
                    ${approvedUpdates[0].photo ? `<img src="${approvedUpdates[0].photo}" alt="Site" style="width:110px;height:80px;border-radius:10px;object-fit:cover;" />` : ''}
                    <div style="font-size:12.5px;color:var(--text-700);"><strong>Remarks:</strong> ${approvedUpdates[0].remarks}<div style="font-size:11px;color:var(--text-400);margin-top:4px;">${approvedUpdates[0].date}</div></div>
                  </div>` : 'No approved updates yet.'}
                <button type="button" class="btn-outline" style="margin-top:12px;" data-go="queries">💬 Raise Query</button>
              </div>
            </div>`}` : ''}`;
    }

    if (st.page === 'documents') {
      return `
        <div class="page-head"><h1 class="page-title">Documents & Drawings</h1><button type="button" id="custUpDocBtn" class="btn-primary btn-sm">☁️ Upload Requested Document</button></div>
        <div class="list-stack">${visibleDocs.map((doc) => `<div class="list-row"><div class="row-icon" style="background:#fee2e2;color:#dc2626;">PDF</div><div style="flex:1;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.category} • ${doc.size} • Approved</div></div><button type="button" class="chip" data-dl-cd="${doc.name}">⬇ Download</button></div>`).join('')}</div>`;
    }

    if (st.page === 'payments') {
      const p = activeProj || { value: 180000, paidAmount: 135000, pendingAmount: 45000, advanceReceived: 50000 };
      return `
        <div class="hero-emerald-card">
          <div style="font-size:13px;color:#bbf7d0;font-weight:700;">Total Project Amount</div>
          <div style="font-size:28px;font-weight:800;margin-top:4px;">${S.inr(p.value)}</div>
        </div>
        <div class="kpi-grid-3">
          <div class="kpi-card"><div><div class="kpi-label">Amount Paid</div><div class="kpi-val" style="color:var(--green-700);font-size:18px;">${S.inr(p.paidAmount)}</div></div></div>
          <div class="kpi-card"><div><div class="kpi-label">Pending Payment</div><div class="kpi-val" style="font-size:18px;">${S.inr(p.pendingAmount)}</div></div></div>
          <div class="kpi-card"><div><div class="kpi-label">Advance Payment</div><div class="kpi-val" style="font-size:18px;">${S.inr(p.advanceReceived)}</div></div></div>
        </div>
        <div class="grid-2">
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">Payment History</h3>
            <div class="list-stack">${myPayments.map((pay) => `<div class="list-row"><div class="row-icon">🪙</div><div style="flex:1;"><strong>${pay.type}</strong><div style="font-size:11.5px;color:var(--text-500);">${pay.date}</div></div><strong style="color:var(--green-700);">${S.inr(pay.amount)}</strong><button type="button" class="chip" data-dl-crec="${pay.id}">⬇</button></div>`).join('')}</div>
          </div>
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">Support</h3>
            <div style="display:flex;gap:10px;">
              <a href="tel:+919900000001" class="btn-outline" style="text-decoration:none;flex:1;">📞 Call</a>
              <a href="https://wa.me/919900000001" target="_blank" class="btn-primary" style="text-decoration:none;flex:1;">💬 WhatsApp</a>
            </div>
          </div>
        </div>`;
    }

    if (st.page === 'queries') {
      return `
        <div class="page-head"><h1 class="page-title">Queries & Support</h1></div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:8px;">Raise a Project Query / Modification Request</h3>
          <div class="input-group"><input id="cqTitle" placeholder="Query Subject" /></div>
          <textarea id="cqDesc" class="textarea-box" placeholder="Describe your query or modification request..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="cqSendBtn" class="btn-primary">Submit Query</button>
        </div>
        <div class="list-stack">${d.queries.map((q) => `<div class="list-row"><div style="flex:1;"><strong>${q.title}</strong><div style="font-size:12px;color:var(--text-500);">${q.desc}<br><em>Admin Response: ${q.response || 'Pending'}</em></div></div><span class="status-pill ${q.status === 'Resolved' ? 'st-green' : 'st-amber'}">${q.status}</span></div>`).join('')}</div>`;
    }

    return window.EmployeePortal.renderSharedProfile(user);
  }

  function bindCustomerEvents(user, render) {
    const st = S.state;
    const d = st.data;
    document.querySelectorAll('[data-cust-proj]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.custProj; st.page = 'projects'; st.projectSubTab = 'tracking'; render(); }; });
    document.querySelectorAll('[data-ctab]').forEach((el) => { el.onclick = () => { st.projectSubTab = el.dataset.ctab; render(); }; });
    document.querySelectorAll('[data-dl-cd]').forEach((el) => { el.onclick = () => S.downloadTextFile(el.dataset.dlCd, `Document: ${el.dataset.dlCd}`); });
    document.querySelectorAll('[data-dl-crec]').forEach((el) => { el.onclick = () => S.downloadTextFile(`Receipt-${el.dataset.dlCrec}.txt`, `Payment Receipt ${el.dataset.dlCrec}`); });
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
