(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  const CUST_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'My Projects'],
    ['payments', M.I('payments'), 'Payments'],
    ['documents', M.I('documents'), 'Documents & Drawings'],
    ['queries', M.I('queries'), 'Queries & Support'],
    ['profile', M.I('employees'), 'Profile'],
  ];

  const CUST_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'My Projects'],
    ['payments', M.I('payments'), 'Payments'],
    ['queries', M.I('queries'), 'Queries'],
    ['profile', M.I('employees'), 'Profile'],
  ];

  function renderCustomerPage(user) {
    const st = S.state;
    const d = st.data;
    const myProjects = d.projects.filter((p) => (p.customerIds || []).includes(user.id));
    const myMeetings = d.meetings.filter((m) => m.customerId === user.id && m.status === 'Upcoming');
    const myPayments = d.payments.filter((pay) => pay.customerId === user.id || myProjects.some((p) => p.id === pay.projectId));
    const totalValue = myProjects.reduce((s, p) => s + Number(p.value || 0), 0);
    const received = myPayments.filter((p) => p.status === 'Paid').reduce((s, p) => s + Number(p.amount || 0), 0);
    const pending = Math.max(0, totalValue - received);
    const payPct = totalValue ? Math.round((received / totalValue) * 100) : 0;
    const activeProj = myProjects.find((p) => p.id === st.selectedProjectId) || myProjects[0];

    if (st.page === 'dashboard') {
      return `
        <div class="hero-navy-card">
          <div>
            <div style="font-size:13px;color:#cbd5e1;">Welcome Back,</div>
            <h1 style="margin:2px 0 6px;font-size:22px;">${user.name} 👋</h1>
            <p style="margin:0;font-size:12.5px;color:#cbd5e1;">Track your projects, approved progress, documents, meetings and payments.</p>
          </div>
          ${activeProj ? M.renderAutoPhoto({ id: activeProj.id, title: activeProj.title, location: activeProj.location, section: 'All Projects' }, activeProj.coverImg, 'auto-thumb') : ''}
        </div>

        <div class="kpi-grid-3">
          <div class="kpi-card-col" style="background:#eefaf2;"><div class="kpi-card-col-top"><div class="kpi-icon">${M.I('projects', 15)}</div><div class="kpi-label" style="margin:0;">Total Project Value</div></div><div class="kpi-val-num" style="color:#15803d;">${S.inr(totalValue)}</div></div>
          <div class="kpi-card-col" style="background:#eff6ff;"><div class="kpi-card-col-top"><div class="kpi-icon" style="background:#dbeafe;color:#1d4ed8;">${M.I('payments', 15)}</div><div class="kpi-label" style="margin:0;">Payment Received</div></div><div class="kpi-val-num" style="color:#1d4ed8;">${S.inr(received)}</div></div>
          <div class="kpi-card-col" style="background:#fef2f2;"><div class="kpi-card-col-top"><div class="kpi-icon danger">${M.I('attendance', 15)}</div><div class="kpi-label" style="margin:0;">Pending Payments</div></div><div class="kpi-val-num" style="color:#b91c1c;">${S.inr(pending)}</div></div>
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
              <span class="status-pill ${activeProj.status === 'On Hold' ? 'st-amber' : 'st-green'}">${activeProj.status}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:12px;"><span>Project Progress</span><strong>${activeProj.progress}%</strong></div>
            <div class="progress-track" style="margin-bottom:10px;"><div class="progress-fill" style="width:${activeProj.progress}%"></div></div>
            <button type="button" class="btn-primary btn-sm" data-cust-proj="${activeProj.id}">Open Project Details ›</button>
          </div>` : ''}

        <div class="grid-2">
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">${M.I('schedule', 16)} Upcoming Meetings (${myMeetings.length})</h3></div>
            <div class="list-stack">
              ${myMeetings.map((m) => {
                const pr = d.projects.find((p) => p.id === m.projectId);
                return `
                  <div class="list-row">
                    <div class="row-icon">${M.I('video', 16)}</div>
                    <div style="flex:1;"><strong>${m.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${pr?.title || ''} • ${m.date} (${m.startTime})</div></div>
                    ${m.mode.includes('Online') && m.locationOrLink ? `<a href="${m.locationOrLink}" target="_blank" class="btn-primary btn-sm" style="text-decoration:none;">Join Meeting</a>` : `<span class="status-pill st-blue">${m.mode}</span>`}
                  </div>`;
              }).join('') || '<div style="font-size:13px;color:var(--text-500);">No upcoming meetings.</div>'}
            </div>
          </div>
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">Recent Updates</h3></div>
            <div class="list-stack">
              ${d.updateApprovals.filter((u) => u.status === 'Approved' && myProjects.some((p) => p.id === u.projectId)).map((u) => `
                <div class="list-row"><div class="row-icon">${M.I('approvals', 15)}</div><div style="flex:1;"><strong>${u.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${u.date} • ${u.remarks}</div></div><span class="status-pill st-green">Approved</span></div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">No approved updates yet.</div>'}
            </div>
          </div>
        </div>`;
    }

    if (st.page === 'projects') {
      return `
        <div class="page-head"><h1 class="page-title">My Projects (${myProjects.length})</h1></div>
        <div class="grid-2">
          ${myProjects.map((p) => `
            <div class="card">
              <div style="display:flex;gap:12px;align-items:center;margin-bottom:8px;">
                ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
                <div style="flex:1;min-width:0;"><div style="font-size:11px;color:var(--text-400);">${p.id}</div><strong style="font-size:15px;">${p.title}</strong><div style="font-size:12px;color:var(--text-500);">${p.location}</div></div>
                <span class="status-pill ${p.status === 'On Hold' ? 'st-amber' : 'st-green'}">${p.status}</span>
              </div>
              <div class="progress-track" style="margin-bottom:10px;"><div class="progress-fill" style="width:${p.progress}%"></div></div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn-primary btn-sm" data-cust-proj="${p.id}">Project Details & Timeline</button>
                <button type="button" class="chip" data-open-modal="custUploadDoc">Upload Document</button>
                <button type="button" class="chip" data-open-modal="raiseQuery">Raise Query</button>
              </div>
            </div>`).join('')}
        </div>`;
    }

    if (st.page === 'projectDetail') {
      const p = activeProj;
      if (!p) return '<div class="card">Project not found.</div>';
      const pDocs = d.documents.filter((doc) => doc.projectId === p.id && doc.kind === 'document' && doc.customerVisible);
      const pDrws = d.documents.filter((doc) => doc.projectId === p.id && doc.kind === 'drawing' && doc.customerVisible);
      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="projects">← Back</button><h1 class="page-title">${p.title}</h1></div>
          <span class="status-pill ${p.status === 'On Hold' ? 'st-amber' : 'st-green'}">${p.status}</span>
        </div>
        <div class="card">
          <div style="font-size:13px;font-weight:800;margin-bottom:6px;">Project Progress Timeline (${p.progress}%)</div>
          ${window.AdminPortal.renderTimeline(p.approvalStageIndex || 0, p.status === 'On Hold')}
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">${M.I('documents', 16)} Documents (${pDocs.length})</h3><button type="button" class="chip" data-open-modal="custUploadDoc">Upload</button></div>
            <div class="list-stack">${pDocs.map((doc) => `<div class="list-row"><strong style="flex:1;">${doc.name}</strong><button type="button" class="chip" data-dl-cd="${doc.name}">⬇ Download</button></div>`).join('') || 'No documents yet.'}</div>
          </div>
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">${M.I('drawings', 16)} Drawings (${pDrws.length})</h3></div>
            <div class="list-stack">${pDrws.map((doc) => `<div class="list-row"><strong style="flex:1;">${doc.name} (${doc.version})</strong><button type="button" class="chip" data-dl-cd="${doc.name}">⬇ Download</button></div>`).join('') || 'No drawings yet.'}</div>
          </div>
        </div>`;
    }

    if (st.page === 'payments') {
      return `
        <div class="page-head"><h1 class="page-title">Payments & Invoices</h1></div>
        <div class="kpi-grid-3">
          <div class="kpi-card-col" style="background:#eefaf2;"><div class="kpi-card-col-top"><div class="kpi-icon">${M.I('projects', 15)}</div><div class="kpi-label" style="margin:0;">Total Project Value</div></div><div class="kpi-val-num" style="color:#15803d;">${S.inr(totalValue)}</div></div>
          <div class="kpi-card-col" style="background:#eff6ff;"><div class="kpi-card-col-top"><div class="kpi-icon" style="background:#dbeafe;color:#1d4ed8;">${M.I('payments', 15)}</div><div class="kpi-label" style="margin:0;">Payment Received</div></div><div class="kpi-val-num" style="color:#1d4ed8;">${S.inr(received)}</div></div>
          <div class="kpi-card-col" style="background:#fef2f2;"><div class="kpi-card-col-top"><div class="kpi-icon danger">${M.I('attendance', 15)}</div><div class="kpi-label" style="margin:0;">Pending Payment</div></div><div class="kpi-val-num" style="color:#b91c1c;">${S.inr(pending)}</div></div>
        </div>
        <div class="card">
          <div class="card-title-row"><h3 class="card-title">Payment Progress</h3><span class="status-pill st-green">${payPct}% Paid</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${payPct}%"></div></div>
        </div>
        <div class="card data-table-wrap">
          <h3 class="card-title" style="margin-bottom:10px;">Payment History</h3>
          <table class="data-table"><thead><tr><th>INVOICE NO</th><th>PROJECT</th><th>DATE</th><th>METHOD</th><th>AMOUNT</th><th>STATUS</th><th>INVOICE</th></tr></thead><tbody>
            ${myPayments.map((pay) => {
              const pr = d.projects.find((p) => p.id === pay.projectId);
              return `<tr><td><strong>${pay.invoiceNo}</strong></td><td>${pr?.title || pay.projectId}</td><td>${pay.date}</td><td>${pay.method || 'UPI'}</td><td><strong>${S.inr(pay.amount)}</strong></td><td><span class="status-pill st-green">${pay.status}</span></td><td><button type="button" class="btn-primary btn-sm" data-view-inv="${pay.id}">View Invoice</button></td></tr>`;
            }).join('')}
          </tbody></table>
        </div>`;
    }

    if (st.page === 'documents') {
      const myDocs = d.documents.filter((doc) => doc.customerVisible && myProjects.some((p) => p.id === doc.projectId));
      return `
        <div class="page-head"><h1 class="page-title">Documents & Drawings</h1><button type="button" class="btn-primary btn-sm" data-open-modal="custUploadDoc">${M.I('upload', 14)} Upload Document</button></div>
        <div class="list-stack">${myDocs.map((doc) => `<div class="list-row"><div class="row-icon">${doc.kind === 'drawing' ? M.I('drawings', 15) : M.I('documents', 15)}</div><div style="flex:1;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.kind.toUpperCase()} • ${doc.type} • ${doc.uploadDate}</div></div><button type="button" class="chip" data-dl-cd="${doc.name}">⬇ Download</button></div>`).join('')}</div>`;
    }

    if (st.page === 'queries') {
      const myQs = d.queries.filter((q) => q.customerId === user.id || myProjects.some((p) => p.id === q.projectId));
      const activeQ = myQs.find((x) => x.id === st.selectedQueryId) || myQs[0];
      return `
        <div class="page-head">
          <h1 class="page-title">Queries & Support</h1>
          <button type="button" class="btn-primary btn-sm" data-open-modal="raiseQuery">${M.I('plus', 14)} Raise Query</button>
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="list-stack">${myQs.map((q) => `<div class="list-row" style="cursor:pointer;" data-pick-cq="${q.id}"><div style="flex:1;"><strong>${q.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${q.date}</div></div><span class="status-pill ${q.status === 'Resolved' ? 'st-green' : 'st-amber'}">${q.status}</span></div>`).join('') || 'No queries yet.'}</div>
          </div>
          <div class="card">
            ${activeQ ? `
              <h3 class="card-title" style="margin-bottom:8px;">${activeQ.title}</h3>
              <div class="chat-thread">${(activeQ.messages || []).map((m) => `<div class="chat-bubble ${m.senderId === user.id ? 'me' : 'other'}"><strong>${m.senderName}</strong><div>${m.text}</div><div class="chat-meta">${m.time}</div></div>`).join('')}</div>
              <div style="display:flex;gap:8px;"><input id="custChatInp" class="input-group" style="margin:0;flex:1;" placeholder="Type message..." /><button type="button" id="custChatSend" class="btn-primary btn-sm">${M.I('send', 14)} Send</button></div>` : 'Select or raise a query.'}
          </div>
        </div>`;
    }

    return window.EmployeePortal.renderSharedProfile(user);
  }

  function bindCustomerEvents(user, render) {
    const st = S.state;
    const d = st.data;
    document.querySelectorAll('[data-cust-proj]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.custProj; st.page = 'projectDetail'; render(); }; });
    document.querySelectorAll('[data-dl-cd]').forEach((el) => { el.onclick = () => S.downloadTextFile(el.dataset.dlCd, `Document: ${el.dataset.dlCd}`); });
    document.querySelectorAll('[data-view-inv]').forEach((el) => { el.onclick = () => { st.modal = { type: 'invoice', paymentId: el.dataset.viewInv }; render(); }; });
    document.querySelectorAll('[data-pick-cq]').forEach((el) => { el.onclick = () => { st.selectedQueryId = el.dataset.pickCq; render(); }; });
    if (document.getElementById('custChatSend')) document.getElementById('custChatSend').onclick = () => {
      const q = d.queries.find((x) => x.id === st.selectedQueryId);
      const txt = document.getElementById('custChatInp').value.trim();
      if (!q || !txt) return;
      q.messages.push({ id: `m-${Date.now()}`, senderId: user.id, senderName: user.name, role: 'customer', text: txt, time: 'Just now' });
      q.unreadByAdmin = true;
      S.notify('admin', null, 'Customer Query Message', `${user.name} replied on ${q.title}`);
      S.persist(); render();
    };
  }

  window.CustomerPortal = { CUST_SIDEBAR, CUST_FOOTER, renderCustomerPage, bindCustomerEvents };
})();
