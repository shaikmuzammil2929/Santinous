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
                  <div class="meeting-item">
                    <div class="meeting-item-top">
                      <div class="row-icon">${M.I('video', 16)}</div>
                      <div class="meeting-item-body">
                        <strong style="display:block;font-size:13.5px;line-height:1.3;margin-bottom:2px;">${m.title}</strong>
                        <div style="font-size:12px;color:var(--text-500);line-height:1.45;">${pr?.title || ''} • ${m.date} (${m.startTime})</div>
                      </div>
                    </div>
                    <div class="meeting-item-actions">
                      ${m.mode.includes('Online') && m.locationOrLink ? `<a href="${m.locationOrLink}" target="_blank" class="btn-primary btn-sm">Join Meeting</a>` : `<span class="status-pill st-blue">${m.mode}</span>`}
                    </div>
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
                <button type="button" class="btn-primary btn-sm" data-cust-proj="${p.id}">View Status</button>
                <button type="button" class="chip" data-open-modal="raiseQuery">Raise Query</button>
              </div>
            </div>`).join('')}
        </div>`;
    }

    if (st.page === 'projectDetail') {
      const p = myProjects.find((x) => x.id === st.selectedProjectId) || myProjects[0];
      if (!p) return '<div class="card">Project not found.</div>';
      const pFin = S.getProjectFinancials(p);
      const pDocs = d.documents.filter((doc) => doc.customerVisible && doc.kind !== 'drawing' && doc.projectId === p.id);
      const approvedDrawings = d.updateApprovals.filter((u) => u.projectId === p.id && u.customerVisible && u.status === 'Approved');
      const approvedDrawingDocs = d.documents.filter((doc) => doc.projectId === p.id && doc.kind === 'drawing' && doc.customerVisible);
      const hasApprovedDesigns = approvedDrawings.length > 0 || approvedDrawingDocs.length > 0;
      const pComms = d.queries.filter((q) => q.projectId === p.id);
      const hasDocs = p.docsReceivedStatus === 'Completed' || pDocs.length > 0;
      const stageStates = [
        { title: 'Deal Won', role: 'Admin', state: 'done', label: 'Completed', detail: 'Project created and confirmed by Admin.' },
        { title: 'Site Visit', role: 'Employee', state: p.siteVisitStatus === 'Completed' ? 'done' : 'active', label: p.siteVisitStatus || 'Pending', detail: p.siteVisitStatus === 'Completed' ? `Completed by ${p.siteVisitBy || 'Engineer'}${p.siteVisitDate ? ` on ${p.siteVisitDate}` : ''}${p.siteVisitRemarks ? ` — ${p.siteVisitRemarks}` : ''}` : 'Site inspection scheduled / awaiting engineer update.' },
        { title: 'Documents', role: 'Customer', state: hasDocs ? 'done' : (p.siteVisitStatus === 'Completed' ? 'active' : 'pending'), label: hasDocs ? 'Uploaded successfully' : 'Pending', detail: pDocs.length ? `${pDocs.length} document(s) uploaded.` : 'Upload required site & ownership documents.' },
        { title: 'Site Designs', role: 'Team', state: p.designStatus === 'Approved' ? 'done' : ((hasDocs || p.designStatus === 'In Progress' || p.designStatus === 'Awaiting Approval') ? 'active' : 'pending'), label: p.designStatus || 'Pending', detail: p.designStatus === 'Approved' ? 'Site designs approved by Admin.' : 'Site designs & architectural drawings begin once documents are received.' },
        { title: 'Client Approval', role: 'You', state: p.customerApprovalStatus === 'Approved' ? 'done' : p.customerApprovalStatus === 'Rejected' ? 'revision' : (p.designStatus === 'Approved' || hasApprovedDesigns ? 'review' : 'pending'), label: p.customerApprovalStatus || 'Pending', detail: p.customerApprovalStatus === 'Rejected' && p.customerApprovalFeedback ? `Rejected — Reason: ${p.customerApprovalFeedback}` : hasApprovedDesigns ? `Admin-approved design(s) ready for your review. Choose Approved or Rejected below.` : 'Approved designs will appear here for your confirmation.' },
        { title: 'Finished', role: 'Admin', state: (p.status === 'Completed' || pFin.isPaidFull) ? 'done' : 'pending', label: (p.status === 'Completed' || pFin.isPaidFull) ? 'Completed' : 'Pending', detail: (p.status === 'Completed' || pFin.isPaidFull) ? 'Full payment received & project finished.' : 'Final completion after full payment & handover.' },
      ];
      const activeStageIdx = typeof st.selectedCustStageIdx === 'number' ? st.selectedCustStageIdx : Math.max(0, stageStates.findIndex((s) => s.state !== 'done'));
      const selStage = stageStates[activeStageIdx] || stageStates[0];
      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="projects">← Back</button><h1 class="page-title">${p.title}</h1></div>
          <span class="status-pill ${p.status === 'On Hold' ? 'st-amber' : p.status === 'Completed' ? 'st-green' : 'st-blue'}">${p.status}</span>
        </div>

        <div class="card" style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);color:#fff;border:none;box-shadow:0 12px 28px rgba(15,23,42,0.18);">
          <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
            ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
            <div style="flex:1;min-width:180px;">
              <div style="font-size:11.5px;color:#86efac;font-weight:700;">${p.id} • ${p.type || 'Sanctions Project'}</div>
              <div style="font-size:18px;font-weight:800;margin:2px 0;">${p.title}</div>
              <div style="font-size:12.5px;color:#cbd5e1;">📍 ${p.location || 'Site Address'}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:22px;font-weight:800;color:#86efac;">${p.progress || 0}%</div>
              <div style="font-size:11px;color:#cbd5e1;">Overall Progress</div>
            </div>
          </div>
          <div class="progress-track" style="margin-top:12px;background:rgba(255,255,255,0.15);"><div class="progress-fill" style="width:${p.progress || 0}%"></div></div>
        </div>

        <div class="pipeline-stepper">
          ${stageStates.map((s, idx) => `
            <div class="step-node ${s.state}" data-cust-stage="${idx}" style="cursor:pointer;${activeStageIdx === idx ? 'background:#f0fdf4;border-radius:10px;padding:6px 8px;border:1px solid #bbf7d0;' : ''}">
              <div class="step-circle">${s.state === 'done' ? '✓' : idx + 1}</div>
              <div class="step-meta" style="flex:1;min-width:0;"><span class="step-title">${s.title}</span><span class="step-sub">${s.label}</span></div>
              ${idx === 2 && !hasDocs ? `<button type="button" class="btn-primary btn-sm" data-open-modal="custUploadDoc" onclick="event.stopPropagation()" style="flex-shrink:0;">${M.I('upload', 13)} Upload Documents</button>` : ''}
              ${idx === 3 && (hasApprovedDesigns || p.designStatus === 'Approved') ? (() => {
                const firstDrwPath = approvedDrawings[0]?.attachedFiles?.[0] || approvedDrawingDocs[0]?.storagePath || '';
                return firstDrwPath
                  ? `<button type="button" class="chip" data-cust-view-drw="${firstDrwPath}" onclick="event.stopPropagation()" style="border-color:var(--green-600);color:var(--green-700);background:#fff;flex-shrink:0;">${M.I('eye', 13)} View Drawings</button>`
                  : `<button type="button" class="chip" onclick="event.stopPropagation();document.getElementById('custApprovedDesignsCard')?.scrollIntoView({behavior:'smooth'})" style="border-color:var(--green-600);color:var(--green-700);background:#fff;flex-shrink:0;">${M.I('eye', 13)} View Drawings</button>`;
              })() : ''}
            </div>`).join('')}
        </div>

        <div class="card" style="background:#f8fafc;border:1px solid #cbd5e1;">
          <div class="card-title-row" style="margin-bottom:6px;">
            <strong style="font-size:14px;">Stage ${activeStageIdx + 1}: ${selStage.title} (${selStage.role})</strong>
            <span class="status-pill ${selStage.state === 'done' ? 'st-green' : selStage.state === 'active' || selStage.state === 'review' ? 'st-blue' : 'st-amber'}">${selStage.label}</span>
          </div>
          <div style="font-size:12.5px;color:var(--text-700);margin-bottom:10px;">${selStage.detail}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${activeStageIdx === 2 ? `<button type="button" class="btn-primary btn-sm" data-open-modal="custUploadDoc">${M.I('upload', 14)} Upload Documents</button>` : ''}
            ${activeStageIdx === 4 && hasApprovedDesigns && p.customerApprovalStatus !== 'Approved' ? `
              ${approvedDrawingDocs.map((doc, i) => `<button type="button" class="chip" data-cust-view-drw="${doc.storagePath || ''}">${M.I('eye', 13)} View Design ${i + 1}</button>`).join('')}
              <button type="button" class="btn-primary btn-sm" onclick="document.getElementById('custApproveDesignBtn')?.click()">✓ Approved</button>
              <button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" onclick="document.getElementById('custRejectDesignBtn')?.click()">✕ Rejected</button>
            ` : ''}
            <button type="button" class="chip" data-open-modal="raiseQuery">${M.I('queries', 14)} Raise Query</button>
          </div>
        </div>

        <div class="card">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title">Documents & Queries</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-primary btn-sm" data-open-modal="custUploadDoc">${M.I('upload', 14)} Upload Documents</button>
              <button type="button" class="chip" data-open-modal="raiseQuery">${M.I('queries', 14)} Raise Query</button>
            </div>
          </div>
          <div class="list-stack">
            ${pDocs.map((doc) => `<div class="list-row"><div class="row-icon">${M.I('documents', 15)}</div><div style="flex:1;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.kind.toUpperCase()} • ${doc.uploadDate}</div></div><button type="button" class="chip" data-dl-file="${doc.id}">${M.I('download', 13)} Download</button></div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">No documents uploaded yet.</div>'}
          </div>
          ${pComms.length ? `<div style="margin-top:10px;font-size:12.5px;background:#fffbeb;padding:10px;border-radius:10px;"><strong>Document Queries:</strong> ${pComms.map((q) => `${q.title}: ${q.desc}`).join(' | ')}</div>` : ''}
        </div>

        <div class="card" id="custApprovedDesignsCard">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title">Approved Designs — Client Approval (${approvedDrawings.length || approvedDrawingDocs.length})</h3>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              ${(st.viewedDrawings || []).length ? `<span class="status-pill st-blue">Viewed Designs (${(st.viewedDrawings || []).length})</span>` : ''}
              <span class="status-pill ${p.customerApprovalStatus === 'Approved' ? 'st-green' : p.customerApprovalStatus === 'Revision Required' ? 'st-red' : 'st-amber'}">${p.customerApprovalStatus}</span>
            </div>
          </div>
          ${hasApprovedDesigns ? `
            <div class="list-stack">
              ${approvedDrawings.map((u) => `
                <div class="list-row" style="flex-wrap:wrap;">
                  <div style="flex:1;min-width:180px;"><strong>Submission ${u.submissionNo || 1}: ${u.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${u.date} • ${u.remarks}</div></div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    ${(u.attachedFiles || []).map((sp, i) => `<button type="button" class="btn-primary btn-sm" data-cust-view-drw="${sp}">${M.I('eye', 13)} View Drawing ${i + 1}</button><button type="button" class="chip" data-dl-path="${sp}">${M.I('download', 13)} Download</button>`).join('')}
                  </div>
                </div>`).join('')}
              ${!approvedDrawings.length ? approvedDrawingDocs.map((doc, i) => `
                <div class="list-row" style="flex-wrap:wrap;">
                  <div style="flex:1;min-width:180px;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.uploadDate} • By ${doc.uploadedBy}</div></div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn-primary btn-sm" data-cust-view-drw="${doc.storagePath || ''}">${M.I('eye', 13)} View Drawing ${i + 1}</button>
                    <button type="button" class="chip" data-dl-file="${doc.id}">${M.I('download', 13)} Download</button>
                  </div>
                </div>`).join('') : ''}
            </div>
            ${p.customerApprovalStatus !== 'Approved' ? `
              <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
                <button type="button" id="custApproveDesignBtn" class="btn-primary btn-sm">✓ Approved</button>
                <button type="button" id="custRejectDesignBtn" class="chip" style="border-color:#fca5a5;color:#b91c1c;">✕ Rejected</button>
              </div>
              ${st.showCustRejectBox ? `
                <div style="margin-top:10px;padding:10px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;">
                  <div style="font-size:12px;font-weight:700;color:#b91c1c;margin-bottom:6px;">Reason for Rejection *</div>
                  <textarea id="custRejectReasonInp" class="textarea-box" placeholder="Enter why this design is rejected..." style="margin-bottom:8px;background:#fff;"></textarea>
                  <button type="button" id="custConfirmRejectBtn" class="btn-primary btn-sm" style="background:#dc2626;">Submit Rejection</button>
                </div>
              ` : ''}
              ${p.customerApprovalStatus === 'Rejected' && p.customerApprovalFeedback ? `<div style="margin-top:8px;font-size:12.5px;color:#b91c1c;font-weight:600;">Rejected Reason: ${p.customerApprovalFeedback}</div>` : ''}
            ` : `<div style="margin-top:10px;font-size:12.5px;color:#15803d;font-weight:700;">✓ Approved (${p.customerApprovalAt || ''}).</div>`}
          ` : '<div style="font-size:13px;color:var(--text-500);">No Admin-approved drawings published yet.</div>'}
        </div>

        <div class="card">
          <h3 class="card-title" style="margin-bottom:8px;">Payment Summary & History</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:10px;">
            <div style="background:#f8fafc;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:var(--text-500);">Total Value</div><strong>${S.inr(pFin.totalValue)}</strong></div>
            <div style="background:#f0fdf4;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:#15803d;">Total Received</div><strong style="color:#15803d;">${S.inr(pFin.received)}</strong></div>
            <div style="background:#fef2f2;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:#b91c1c;">Remaining Due</div><strong style="color:#b91c1c;">${S.inr(pFin.remaining)}</strong></div>
          </div>
          <div class="data-table-wrap">
            <table class="data-table"><thead><tr><th>PAYMENT</th><th>AMOUNT</th><th>DATE</th><th>STATUS</th></tr></thead><tbody>
              ${pFin.txns.map((t, i) => `<tr><td><strong>${t.label || `Payment ${i + 1}`}</strong></td><td><strong>${S.inr(t.amount)}</strong></td><td>${t.date}</td><td><span class="status-pill st-green">Received</span></td></tr>`).join('') || '<tr><td colspan="4">No payments recorded yet.</td></tr>'}
            </tbody></table>
          </div>
        </div>`;
    }

    if (st.page === 'projectDocsWorkspace') {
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
    document.querySelectorAll('[data-cust-proj]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.custProj; st.selectedCustStageIdx = null; st.page = 'projectDetail'; render(); }; });
    document.querySelectorAll('[data-cust-stage]').forEach((el) => { el.onclick = () => { st.selectedCustStageIdx = Number(el.dataset.custStage); render(); }; });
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
    document.querySelectorAll('[data-dl-path]').forEach((el) => {
      el.onclick = async () => {
        try { await S.downloadStorageFile(el.dataset.dlPath, el.dataset.dlPath.split('/').pop()); } catch (err) { S.toast(`Download error: ${err.message}`); }
      };
    });
    document.querySelectorAll('[data-cust-view-drw]').forEach((el) => {
      el.onclick = async () => {
        const sp = el.dataset.custViewDrw;
        st.viewedDrawings = st.viewedDrawings || [];
        if (!st.viewedDrawings.includes(sp)) st.viewedDrawings.push(sp);
        try {
          const { data } = await window.sb.storage.from('sanctions-files').createSignedUrl(sp, 180);
          const signedUrl = data?.signedUrl || '';
          const doc = d.documents.find((x) => x.storagePath === sp);
          if (doc) {
            st.modal = { type: 'previewDoc', docId: doc.id, signedUrl };
            render();
          } else if (signedUrl) {
            window.open(signedUrl, '_blank');
            render();
          } else {
            S.toast('Unable to preview drawing.');
          }
        } catch (err) { S.toast(`Preview error: ${err.message}`); }
      };
    });
    if (document.getElementById('custApproveDesignBtn')) document.getElementById('custApproveDesignBtn').onclick = async () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId) || d.projects[0];
      if (!p) return;
      try {
        const upds = { customer_approval_status: 'Approved', customer_approval_at: new Date().toISOString(), approval_stage_index: 5, progress: 90 };
        const { data: s } = await window.sb.auth.getSession();
        const tok = s?.session?.access_token;
        let ok = false;
        if (tok) {
          const r = await fetch('/api/update-stage', {
            method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` },
            body: JSON.stringify({ projectId: p.id, updates: upds, historyNote: { status: 'Client Approval: Approved', note: `${user.name} approved design` }, notifyAdminTitle: 'Customer Approved Design', notifyAdminMsg: `${user.name} approved the design for ${p.title}.` }),
          }).catch(() => null);
          if (r && r.ok) ok = true;
        }
        if (!ok) {
          const { error } = await window.sb.from('projects').update(upds).eq('id', p.id);
          if (error) throw error;
          await S.notify('admin', null, 'Customer Approved Design', `${user.name} approved the design for ${p.title}.`);
        }
        for (const eid of (p.employeeIds || [])) await S.notify('employee', eid, 'Customer Approved Design', `${user.name} approved the design for ${p.title}.`);
        await S.logActivity(`Customer ${user.name} approved design`, p.id);
        await S.loadAllData(); S.toast('Design approved!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('custRejectDesignBtn')) document.getElementById('custRejectDesignBtn').onclick = () => {
      st.showCustRejectBox = !st.showCustRejectBox;
      render();
    };
    if (document.getElementById('custConfirmRejectBtn')) document.getElementById('custConfirmRejectBtn').onclick = async () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId) || d.projects[0];
      if (!p) return;
      const reason = (document.getElementById('custRejectReasonInp')?.value || '').trim();
      if (!reason) return S.toast('Please enter a reason for rejection.');
      try {
        const upds = { customer_approval_status: 'Rejected', customer_approval_feedback: reason, design_status: 'Rejected', approval_stage_index: 3, progress: 65 };
        const { data: s } = await window.sb.auth.getSession();
        const tok = s?.session?.access_token;
        let ok = false;
        if (tok) {
          const r = await fetch('/api/update-stage', {
            method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` },
            body: JSON.stringify({ projectId: p.id, updates: upds, historyNote: { status: 'Client Approval: Rejected', note: `${user.name}: ${reason}` }, notifyAdminTitle: 'Client Rejected Design', notifyAdminMsg: `${p.title}: ${reason}` }),
          }).catch(() => null);
          if (r && r.ok) ok = true;
        }
        if (!ok) {
          const { error } = await window.sb.from('projects').update(upds).eq('id', p.id);
          if (error) throw error;
          await S.notify('admin', null, 'Client Rejected Design', `${p.title}: ${reason}`);
        }
        for (const eid of (p.employeeIds || [])) await S.notify('employee', eid, 'Client Rejected Design', `${p.title}: ${reason}`);
        await S.logActivity(`Customer rejected design: ${reason}`, p.id);
        st.showCustRejectBox = false;
        await S.loadAllData(); S.toast('Rejection reason sent to Admin & Employee!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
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
