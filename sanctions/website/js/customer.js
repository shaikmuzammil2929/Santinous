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
    const custRec = d.users.find((u) => u.role === 'customer' && (u.profileId === user.id || u.id === user.id));
    const custId = custRec?.id || user.id;
    const myProjects = d.projects.filter((p) => (p.customerIds || []).includes(custId) || (p.customerIds || []).includes(user.id));
    const myMeetings = d.meetings.filter((m) => (m.customerId === custId || m.customerId === user.id) && m.status === 'Upcoming');
    const myPayments = d.payments.filter((pay) => pay.customerId === custId || pay.customerId === user.id || myProjects.some((p) => p.id === pay.projectId));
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

        <div class="card">
          <div class="card-title-row"><h3 class="card-title">My Projects (${myProjects.length})</h3><button type="button" class="link-btn" data-go="projects">View All ›</button></div>
          <div class="list-stack">
            ${myProjects.map((p) => `
              <div class="list-row" style="flex-wrap:wrap;">
                ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb-sm')}
                <div style="flex:1;min-width:180px;">
                  <div style="font-size:11px;color:var(--green-700);font-weight:700;">${p.id}</div>
                  <strong>${p.title}</strong>
                  <div style="font-size:12px;color:var(--text-500);">📍 ${p.location}<br>${p.description}</div>
                </div>
                <span class="status-pill ${p.status === 'On Hold' ? 'st-amber' : p.status === 'Completed' ? 'st-green' : 'st-blue'}">${p.status}</span>
                <button type="button" class="btn-primary btn-sm" data-cust-ws="${p.id}">Open Workspace</button>
              </div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">No projects assigned yet.</div>'}
          </div>
        </div>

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

    if (st.page === 'projectDetail' || st.page === 'projectDocsWorkspace') {
      return window.AdminPortal.renderProjectDocsWorkspace(user);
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
      const q = (st.docSearch || '').toLowerCase().trim();
      const filtered = myProjects.filter((p) => {
        const pDocs = d.documents.filter((x) => x.customerVisible && x.projectId === p.id);
        const matchesStatus = (st.docStatusFilter || 'All') === 'All' || p.status === st.docStatusFilter;
        const hay = [p.title, p.id, p.location, ...pDocs.map((x) => `${x.name} ${x.drawingNumber || ''}`)].join(' ').toLowerCase();
        return matchesStatus && (!q || hay.includes(q));
      });
      return `
        <div class="page-head">
          <h1 class="page-title">Documents & Drawings</h1>
          <button type="button" class="btn-primary btn-sm" data-open-modal="custUploadDoc">${M.I('upload', 14)} Upload Document</button>
        </div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">
          <div class="search-bar" style="flex:1;min-width:220px;margin-bottom:0;">${M.I('search', 16)}<input id="custDocSearchInp" value="${st.docSearch || ''}" placeholder="Search Projects, Documents or Drawings" /></div>
          <select id="custDocStatusSel" class="chip" style="height:42px;border-radius:12px;padding:0 12px;">
            ${['All', 'Pending', 'Ongoing', 'Completed', 'On Hold'].map((s) => `<option value="${s}" ${(st.docStatusFilter || 'All') === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="list-stack">
          ${filtered.map((p) => {
            const pDocs = d.documents.filter((x) => x.customerVisible && x.projectId === p.id);
            const docCount = pDocs.filter((x) => x.kind === 'document').length;
            const drwCount = pDocs.filter((x) => x.kind === 'drawing').length;
            return `
              <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-bottom:0;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                  <div>
                    <div style="font-size:11px;color:var(--text-400);font-weight:700;">${p.id}</div>
                    <strong style="font-size:15.5px;">${p.title}</strong>
                    <div style="font-size:12px;color:var(--text-500);">📍 ${p.location}</div>
                  </div>
                  <span class="status-pill st-blue">${p.status}</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;background:#f8fafc;padding:8px 12px;border-radius:10px;flex-wrap:wrap;gap:8px;">
                  <span>Documents: <strong>${docCount}</strong> • Drawings: <strong>${drwCount}</strong></span>
                  <span>Updated: <strong>${pDocs[0]?.uploadDate || '—'}</strong></span>
                </div>
                <div>
                  <button type="button" class="btn-primary btn-sm" data-cust-ws="${p.id}">${M.I('documents', 14)} View & Download Files</button>
                </div>
              </div>`;
          }).join('') || '<div class="card">No project documents available yet.</div>'}
        </div>`;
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
    document.querySelectorAll('[data-cust-ws]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.custWs; st.page = 'projectDocsWorkspace'; render(); }; });
    if (document.getElementById('dlAllDocsBtn')) document.getElementById('dlAllDocsBtn').onclick = () => window.AdminPortal.downloadProjectZip(st.selectedProjectId, 'docs', user);
    if (document.getElementById('dlAllDrwsBtn')) document.getElementById('dlAllDrwsBtn').onclick = () => window.AdminPortal.downloadProjectZip(st.selectedProjectId, 'drws', user);
    if (document.getElementById('dlCompleteZipBtn')) document.getElementById('dlCompleteZipBtn').onclick = () => window.AdminPortal.downloadProjectZip(st.selectedProjectId, 'all', user);
    document.querySelectorAll('[data-prev-file]').forEach((el) => { el.onclick = () => { st.modal = { type: 'previewDoc', docId: el.dataset.prevFile }; render(); }; });
    if (document.getElementById('custDocSearchInp')) document.getElementById('custDocSearchInp').oninput = (e) => { st.docSearch = e.target.value; render(); };
    if (document.getElementById('custDocStatusSel')) document.getElementById('custDocStatusSel').onchange = (e) => { st.docStatusFilter = e.target.value; render(); };
    document.querySelectorAll('[data-dl-file], [data-dl-cd]').forEach((el) => {
      el.onclick = async () => {
        const key = el.dataset.dlFile || el.dataset.dlCd;
        const doc = d.documents.find((x) => x.id === key || x.name === key);
        if (doc?.storagePath) {
          try { await S.downloadStorageFile(doc.storagePath, doc.name); return; } catch (err) { S.toast(`Download error: ${err.message}`); return; }
        }
        S.downloadTextFile(key, `Sanctions File: ${key}`);
      };
    });
    document.querySelectorAll('[data-view-inv]').forEach((el) => { el.onclick = () => { st.modal = { type: 'invoice', paymentId: el.dataset.viewInv }; render(); }; });
    document.querySelectorAll('[data-pick-cq]').forEach((el) => { el.onclick = () => { st.selectedQueryId = el.dataset.pickCq; render(); }; });
    if (document.getElementById('custChatSend')) document.getElementById('custChatSend').onclick = async () => {
      const q = d.queries.find((x) => x.id === st.selectedQueryId);
      const txt = document.getElementById('custChatInp').value.trim();
      if (!q || !txt) return;
      try {
        const { error } = await window.sb.from('communications').insert({
          project_id: q.projectId, sender_id: user.id, sender_name: user.name,
          sender_role: 'customer', subject: q.title, message: txt,
        });
        if (error) throw error;
        await S.loadAllData(); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
  }

  window.CustomerPortal = { CUST_SIDEBAR, CUST_FOOTER, renderCustomerPage, bindCustomerEvents };
})();
