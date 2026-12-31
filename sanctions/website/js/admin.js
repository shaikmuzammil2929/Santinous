(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  const ADMIN_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'Projects'],
    ['customers', M.I('customers'), 'Customers'],
    ['employees', M.I('employees'), 'Employees'],
    ['documents', M.I('documents'), 'Documents & Drawings'],
    ['approvals', M.I('approvals'), 'Tasks Approval'],
    ['meetings', M.I('schedule'), 'Meetings'],
    ['payments', M.I('payments'), 'Payments'],
    ['accounts', M.I('accounts'), 'Accounts'],
    ['attendance', M.I('attendance'), 'Attendance'],
    ['settings', M.I('settings'), 'Settings'],
  ];

  const ADMIN_MOBILE_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'Projects'],
    ['approvals', M.I('approvals'), 'Approvals'],
    ['employees', M.I('employees'), 'Employees'],
    ['meetings', M.I('schedule'), 'Meetings'],
  ];

  function statusPillClass(st) {
    if (st === 'Completed') return 'st-green';
    if (st === 'On Hold') return 'st-amber';
    if (st === 'Pending') return 'st-slate';
    return 'st-blue';
  }

  function renderTimeline(stageIdx, isOnHold) {
    return `
      <div class="timeline">
        ${S.APPROVAL_STAGES.map((label, idx) => {
          const cls = idx < stageIdx ? 'done' : idx === stageIdx ? 'active' : 'pending';
          const badge = cls === 'done' ? 'Completed' : cls === 'active' ? (isOnHold ? 'On Hold' : 'In Progress') : 'Pending';
          const pillCls = cls === 'done' ? 'st-green' : cls === 'active' ? (isOnHold ? 'st-amber' : 'st-blue') : 'st-slate';
          return `
            <div class="tl-item ${cls}">
              <div class="tl-line"></div>
              <div class="tl-dot ${cls}">${cls === 'done' ? '✓' : cls === 'active' ? (isOnHold ? '⏸' : '●') : idx + 1}</div>
              <div style="flex:1;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;min-width:0;">
                <strong style="font-size:13.5px;color:${cls === 'pending' ? 'var(--text-500)' : 'var(--text-900)'};">${idx + 1}. ${label}</strong>
                <span class="status-pill ${pillCls}">${badge}</span>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  async function downloadProjectZip(projectId, mode, user) {
    const d = S.state.data;
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    S.toast('Preparing ZIP archive...');
    const safeProj = p.title.replace(/[^a-z0-9]+/gi, '_');
    const canSeeHidden = user.role !== 'customer';
    const docs = d.documents.filter((x) => x.projectId === p.id && x.kind === 'document' && (canSeeHidden || x.customerVisible));
    const drws = d.documents.filter((x) => x.projectId === p.id && x.kind === 'drawing' && (canSeeHidden || x.customerVisible));
    const visits = d.siteVisits.filter((x) => x.projectId === p.id);
    const comms = d.queries.filter((x) => x.projectId === p.id);
    const logs = d.activities.filter((x) => x.projectId === p.id);

    const entries = [];
    const fetchStorageBytes = async (storagePath) => {
      try {
        const { data, error } = await window.sb.storage.from('sanctions-files').createSignedUrl(storagePath, 120);
        if (error || !data?.signedUrl) return null;
        const resp = await fetch(data.signedUrl);
        if (!resp.ok) return null;
        return new Uint8Array(await resp.arrayBuffer());
      } catch {
        return null;
      }
    };

    if (mode === 'docs' || mode === 'all') {
      for (const doc of docs) {
        const bytes = doc.storagePath ? await fetchStorageBytes(doc.storagePath) : null;
        entries.push(bytes
          ? { path: `${safeProj}/Documents/${doc.name}`, bytes }
          : { path: `${safeProj}/Documents/${doc.name}.txt`, content: `Document: ${doc.name}\nType: ${doc.type}\nUploaded By: ${doc.uploadedBy}\nDate: ${doc.uploadDate}` });
      }
    }
    if (mode === 'drws' || mode === 'all') {
      for (const drw of drws) {
        const bytes = drw.storagePath ? await fetchStorageBytes(drw.storagePath) : null;
        entries.push(bytes
          ? { path: `${safeProj}/Drawings/${drw.name}`, bytes }
          : { path: `${safeProj}/Drawings/${drw.name}.txt`, content: `Drawing: ${drw.name}\nNo: ${drw.drawingNumber}\nRevision: ${drw.revision}` });
      }
    }
    if (mode === 'all') {
      visits.forEach((v, i) => {
        entries.push({
          path: `${safeProj}/Site_Visits/Site_Visit_${i + 1}_${v.date}.txt`,
          content: `Site Visit #${i + 1}\nSubmitted By: ${v.submittedBy}\nDate: ${v.date} ${v.time}\nNotes: ${v.notes}`,
        });
      });
      comms.forEach((q, i) => {
        entries.push({
          path: `${safeProj}/Communication_History/Comm_${i + 1}.txt`,
          content: `Subject: ${q.title}\nBy: ${q.raisedByName}\nDate: ${q.date}\nMessage: ${q.desc}`,
        });
      });
      entries.push({
        path: `${safeProj}/Project_History_Report.txt`,
        content: [
          `SANCTIONS PROJECT — PROJECT HISTORY REPORT`,
          `Project: ${p.title} (${p.id})`,
          `Address: ${p.location}`,
          `Status: ${p.status}`,
          ``,
          `--- STATUS HISTORY ---`,
          ...(p.statusHistory || []).map((h) => `${h.date} | ${h.status} | ${h.by} | ${h.note || ''}`),
          ``,
          `--- ACTIVITY LOG ---`,
          ...logs.map((l) => `${l.date} ${l.time} | ${l.text}`),
        ].join('\n'),
      });
    }

    if (!entries.length) {
      entries.push({ path: `${safeProj}/README.txt`, content: `No files available for ${p.title}.` });
    }
    const zipName = mode === 'docs' ? `${safeProj}_Documents.zip` : mode === 'drws' ? `${safeProj}_Drawings.zip` : `${safeProj}_Complete_Files.zip`;
    window.SanctionsZip.downloadZip(zipName, entries);
    S.toast(`Downloaded ${zipName}`);
  }

  function renderProjectDocsWorkspace(user) {
    const st = S.state;
    const d = st.data;
    const p = d.projects.find((x) => x.id === st.selectedProjectId) || d.projects[0];
    if (!p) return '<div class="card">Project not found.</div>';
    const client = d.users.find((u) => (p.customerIds || []).includes(u.id));
    const canSeeHidden = user.role !== 'customer';
    const docs = d.documents.filter((x) => x.projectId === p.id && x.kind === 'document' && (canSeeHidden || x.customerVisible));
    const drws = d.documents.filter((x) => x.projectId === p.id && x.kind === 'drawing' && (canSeeHidden || x.customerVisible));
    const visits = d.siteVisits.filter((x) => x.projectId === p.id);
    const comms = d.queries.filter((x) => x.projectId === p.id);
    const logs = d.activities.filter((x) => x.projectId === p.id);

    return `
      <div class="page-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <button type="button" class="chip" data-go="${user.role === 'admin' ? 'documents' : 'projects'}">← Back</button>
          <h1 class="page-title">${p.title} — Workspace</h1>
        </div>
        <span class="status-pill ${statusPillClass(p.status)}">${p.status}</span>
      </div>

      <div class="card">
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
          ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
          <div style="flex:1;min-width:200px;">
            <div style="font-size:11.5px;color:var(--text-400);font-weight:700;">${p.id} • Client: ${client?.name || 'Client'}</div>
            <div style="font-size:13px;color:var(--text-700);margin:2px 0;">📍 ${p.location}</div>
            <div style="font-size:12.5px;color:var(--text-500);">${p.description}</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="chip" id="dlCompleteZipBtn">${M.I('download', 14)} Download All</button>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:10px;">1. Documents (${docs.length})</h3>
        <div class="list-stack">
          ${docs.map((doc) => `
            <div class="list-row" style="flex-wrap:wrap;">
              <div class="row-icon">${M.I('documents', 16)}</div>
              <div style="flex:1;min-width:180px;">
                <strong>${doc.name}</strong>
                <div style="font-size:11.5px;color:var(--text-500);">${doc.type} • By ${doc.uploadedBy} • ${doc.uploadDate} ${doc.uploadTime || ''}<br>${doc.description || ''}</div>
              </div>
              ${user.role === 'admin' ? `<button type="button" class="chip" data-toggle-doc-vis="${doc.id}" title="Toggle Customer Visibility">${doc.customerVisible ? '👁️ Visible' : '🙈 Hidden'}</button>` : ''}
              <button type="button" class="chip" data-prev-file="${doc.id}">${M.I('eye', 13)} View</button>
              <button type="button" class="chip" data-dl-file="${doc.id}">${M.I('download', 13)} Download</button>
              ${user.role === 'admin' ? `<button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-doc="${doc.id}">${M.I('trash', 13)}</button>` : ''}
            </div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">No documents uploaded for this project.</div>'}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:10px;">2. Drawings (${drws.length})</h3>
        <div class="list-stack">
          ${drws.map((drw) => `
            <div class="list-row" style="flex-wrap:wrap;">
              <div class="row-icon">${M.I('drawings', 16)}</div>
              <div style="flex:1;min-width:180px;">
                <strong>${drw.name}</strong> <span class="status-pill st-blue">${drw.drawingNumber || 'DRW'} • ${drw.revision || 'Rev 1'}</span>
                <div style="font-size:11.5px;color:var(--text-500);">${drw.type} • By ${drw.uploadedBy} • ${drw.uploadDate} ${drw.uploadTime || ''}<br>${drw.description || ''}</div>
              </div>
              ${user.role === 'admin' ? `<button type="button" class="chip" data-toggle-doc-vis="${drw.id}" title="Toggle Customer Visibility">${drw.customerVisible ? '👁️ Visible' : '🙈 Hidden'}</button>` : ''}
              <button type="button" class="chip" data-prev-file="${drw.id}">${M.I('eye', 13)} View</button>
              <button type="button" class="chip" data-dl-file="${drw.id}">${M.I('download', 13)} Download</button>
              ${user.role === 'admin' ? `<button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-doc="${drw.id}">${M.I('trash', 13)}</button>` : ''}
            </div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">No drawings uploaded for this project.</div>'}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:10px;">3. Site Visits (${visits.length})</h3>
        <div class="list-stack">
          ${visits.map((v) => `
            <div class="list-row">
              ${v.photo ? `<img src="${v.photo}" alt="Site Visit" style="width:68px;height:52px;border-radius:8px;object-fit:cover;" />` : `<div class="row-icon">${M.I('siteVisits', 16)}</div>`}
              <div style="flex:1;min-width:0;">
                <strong>Site Inspection by ${v.submittedBy}</strong>
                <div style="font-size:11.5px;color:var(--text-500);">${v.date} ${v.time} • ${v.notes}</div>
              </div>
              ${v.fileName ? `<button type="button" class="chip" data-dl-file="${v.fileName}">${M.I('download', 13)} ${v.fileName}</button>` : ''}
            </div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">No site visits recorded.</div>'}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">4. Communication Timeline (${comms.length})</h3>
          <div class="list-stack">
            ${comms.flatMap((q) => (q.messages || []).map((m) => `
              <div class="list-row">
                <div style="flex:1;"><strong>${m.senderName} (${m.role})</strong> <span style="font-size:11px;color:var(--text-400);">• ${q.title}</span><div style="font-size:12.5px;color:var(--text-700);">${m.text}</div></div>
                <span style="font-size:11px;color:var(--text-400);">${m.time}</span>
              </div>`)).join('') || '<div style="font-size:13px;color:var(--text-500);">No communication history yet.</div>'}
          </div>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">5. Complete Project History</h3>
          <div class="list-stack">
            ${(p.statusHistory || []).map((h) => `<div class="list-row"><strong style="flex:1;">Status → ${h.status} (${h.by})</strong><span style="font-size:11px;color:var(--text-400);">${h.date}</span></div>`).join('')}
            ${logs.map((l) => `<div class="list-row"><span style="flex:1;font-size:12.5px;">${l.text}</span><span style="font-size:11px;color:var(--text-400);">${l.date} ${l.time}</span></div>`).join('')}
          </div>
        </div>
      </div>`;
  }

  function renderAdminPage(user) {
    const st = S.state;
    const d = st.data;
    const stats = S.getProjectStats();
    const fin = S.getFinancials();
    const upcomingMtgs = d.meetings.filter((m) => m.status === 'Upcoming');

    if (st.page === 'dashboard') {
      const range = st.dashRange || 'All';
      const now = new Date();
      const todayIso = now.toISOString().slice(0, 10);
      const inRange = (dateStr) => {
        if (!dateStr || range === 'All') return true;
        if (range === 'Today') return dateStr.slice(0, 10) === todayIso;
        const dt = new Date(dateStr);
        if (Number.isNaN(dt.getTime())) return true;
        const diffDays = (now - dt) / (1000 * 60 * 60 * 24);
        if (range === 'Week') return diffDays >= -1 && diffDays <= 7;
        if (range === 'Month') return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear();
        if (range === 'Year') return dt.getFullYear() === now.getFullYear();
        return true;
      };
      const rProjs = d.projects.filter((p) => inRange(p.createdDate || p.startDate));
      const rPays = d.payments.filter((p) => p.status === 'Paid' && inRange(p.date));
      const rTotalVal = rProjs.reduce((s, p) => s + Number(p.value || 0), 0);
      const rRecVal = rPays.reduce((s, p) => s + Number(p.amount || 0), 0);
      const rPendVal = Math.max(0, rTotalVal - rRecVal);
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
          <div class="input-group" style="width:auto;margin:0;padding:6px 12px;height:38px;">
            ${M.I('schedule', 15)}
            <select id="dashRangeSelect" style="font-weight:700;font-size:13px;">
              ${[['All', 'All Time'], ['Today', 'Today'], ['Week', 'This Week'], ['Month', 'This Month'], ['Year', 'This Year']].map(([v, lbl]) => `<option value="${v}" ${range === v ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;background:#fff;border:1px solid var(--border);border-radius:12px;padding:4px;">
            ${[['All', 'All'], ['Today', 'Today'], ['Week', 'Week'], ['Month', 'Month'], ['Year', 'Year']].map(([v, lbl]) => `<button type="button" class="chip ${range === v ? 'active' : ''}" style="padding:5px 12px;border-radius:8px;border:none;" data-dash-range="${v}">${lbl}</button>`).join('')}
          </div>
        </div>

        <div class="kpi-grid-3" style="margin-bottom:16px;">
          <div class="kpi-card-col" style="background:#eefaf2;border:1px solid #bbf7d0;border-bottom:3px solid #16a34a;text-align:center;align-items:center;"><div class="kpi-icon" style="background:#dcfce7;color:#15803d;">${M.I('projects', 16)}</div><div class="kpi-label" style="margin:6px 0 2px;">Total Payment</div><div class="kpi-val-num" style="color:#15803d;">${S.inr(rTotalVal)}</div></div>
          <div class="kpi-card-col" style="background:#eff6ff;border:1px solid #bfdbfe;border-bottom:3px solid #2563eb;text-align:center;align-items:center;"><div class="kpi-icon" style="background:#dbeafe;color:#1d4ed8;">${M.I('payments', 16)}</div><div class="kpi-label" style="margin:6px 0 2px;">Total Payment Received</div><div class="kpi-val-num" style="color:#15803d;">${S.inr(rRecVal)}</div></div>
          <div class="kpi-card-col" style="background:#fff7ed;border:1px solid #fed7aa;border-bottom:3px solid #d97706;text-align:center;align-items:center;"><div class="kpi-icon" style="background:#ffedd5;color:#c2410c;">${M.I('attendance', 16)}</div><div class="kpi-label" style="margin:6px 0 2px;">Total Payment Pending</div><div class="kpi-val-num" style="color:#c2410c;">${S.inr(rPendVal)}</div></div>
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
                <div class="meeting-item">
                  <div class="meeting-item-top">
                    <div class="row-icon">${M.I('video', 16)}</div>
                    <div class="meeting-item-body">
                      <strong style="display:block;font-size:13.5px;line-height:1.3;margin-bottom:2px;">${m.title}</strong>
                      <div style="font-size:12px;color:var(--text-500);line-height:1.45;">${pr?.title || ''} • ${m.date} (${m.startTime} - ${m.endTime})<br>Participants: ${names || 'Team'} • ${m.mode}</div>
                    </div>
                  </div>
                  <div class="meeting-item-actions">
                    ${m.locationOrLink ? `<a href="${m.locationOrLink}" target="_blank" class="btn-primary btn-sm">Join Google Meet</a>` : `<span class="status-pill st-blue">${m.status}</span>`}
                  </div>
                </div>`;
            }).join('') || '<div style="font-size:13px;color:var(--text-500);">No upcoming meetings scheduled.</div>'}
          </div>
        </div>

        <div class="kpi-grid-4">
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('projects')}</div><div><div class="kpi-val">${stats.totalProjects}</div><div class="kpi-label">Total Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('resume')}</div><div><div class="kpi-val">${stats.ongoingProjects}</div><div class="kpi-label">Active Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('tasks')}</div><div><div class="kpi-val">${stats.completedProjects}</div><div class="kpi-label">Completed Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon" style="background:#fef3c7;color:#b45309;">${M.I('hold')}</div><div><div class="kpi-val">${stats.onHoldProjects}</div><div class="kpi-label">On Hold Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="customers"><div class="kpi-icon">${M.I('customers')}</div><div><div class="kpi-val">${stats.totalCustomers}</div><div class="kpi-label">Total Customers</div></div></button>
          <button type="button" class="kpi-card" data-go="employees"><div class="kpi-icon">${M.I('employees')}</div><div><div class="kpi-val">${stats.totalEmployees}</div><div class="kpi-label">Total Employees</div></div></button>
          <button type="button" class="kpi-card" data-go="approvals"><div class="kpi-icon">${M.I('approvals')}</div><div><div class="kpi-val">${stats.pendingApprovals}</div><div class="kpi-label">Pending Approvals</div></div></button>
          <button type="button" class="kpi-card" data-go="documents"><div class="kpi-icon">${M.I('documents')}</div><div><div class="kpi-val">${stats.totalDocuments}</div><div class="kpi-label">Total Documents</div></div></button>
        </div>`;
    }

    if (st.page === 'projects') {
      const cats = ['All', ...S.COMMON_STATUSES];
      const list = d.projects.filter((p) => {
        const mc = st.allProjectsFilter === 'All' || p.status === st.allProjectsFilter;
        const mq = !st.projectSearch || p.title.toLowerCase().includes(st.projectSearch.toLowerCase()) || p.id.toLowerCase().includes(st.projectSearch.toLowerCase());
        return mc && mq;
      });
      const viewMode = st.projViewMode || 'list';
      const stageCounts = S.APPROVAL_STAGES.map((stg, idx) => ({
        stg, idx,
        items: list.filter((p) => (p.status === 'Completed' ? 5 : Math.min(5, p.approvalStageIndex || 0)) === idx),
      }));
      return `
        <div class="page-head">
          <div>
            <h1 class="page-title">Our Projects (${list.length})</h1>
            <div style="font-size:12.5px;color:var(--text-500);">Track and manage customer projects from deal to completion.</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="chip ${viewMode === 'pipeline' ? 'active' : ''}" data-pview="pipeline">Pipeline View</button>
            <button type="button" class="chip ${viewMode === 'list' ? 'active' : ''}" data-pview="list">List View</button>
            <button type="button" class="btn-primary btn-sm hanging-action" data-go="createProject">${M.I('plus', 15)} Create Project</button>
          </div>
        </div>
        <div class="search-bar">${M.I('search', 16)}<input id="projSearchInp" value="${st.projectSearch}" placeholder="Search projects by name or ID..." /></div>
        <div class="chips-scroll">${cats.map((c) => `<button type="button" class="chip ${st.allProjectsFilter === c ? 'active' : ''}" data-pf="${c}">${c}</button>`).join('')}</div>

        ${viewMode === 'pipeline' ? (() => {
          const STAGE_META = [
            { bg: '#eefaf2', border: '#bbf7d0', color: '#15803d', badge: '#16a34a', icon: M.I('tasks', 15) },
            { bg: '#eff6ff', border: '#bfdbfe', color: '#1d4ed8', badge: '#2563eb', icon: M.I('siteVisits', 15) },
            { bg: '#f5f3ff', border: '#ddd6fe', color: '#6d28d9', badge: '#7c3aed', icon: M.I('documents', 15) },
            { bg: '#fff7ed', border: '#fed7aa', color: '#c2410c', badge: '#ea580c', icon: M.I('drawings', 15) },
            { bg: '#ecfeff', border: '#a5f3fc', color: '#0e7490', badge: '#0891b2', icon: M.I('customers', 15) },
            { bg: '#eefaf2', border: '#bbf7d0', color: '#15803d', badge: '#16a34a', icon: M.I('approvals', 15) },
          ];
          return `
          <div class="pipeline-stepper">
            ${S.APPROVAL_STAGES.map((stg, idx) => `
              <div class="step-node ${idx === 0 ? 'done' : ''}">
                <div class="step-circle">${idx === 0 ? '✓' : idx + 1}</div>
                <div class="step-meta"><span class="step-title">${stg}</span><span class="step-sub">${stageCounts[idx].items.length} projects</span></div>
              </div>`).join('')}
          </div>
          <div class="pipeline-board">
            ${stageCounts.map((col) => {
              const meta = STAGE_META[col.idx] || STAGE_META[0];
              return `
              <div class="pipeline-col" data-drop-stage="${col.idx}" style="background:${meta.bg};border-color:${meta.border};">
                <div class="pipeline-col-head" style="border-color:${meta.border};color:${meta.color};">
                  <span style="display:inline-flex;align-items:center;gap:6px;">${meta.icon}<span>${col.stg}</span></span>
                  <span class="pipeline-count-badge" style="background:${meta.badge};">${col.items.length}</span>
                </div>
                ${col.items.map((p) => {
                  const client = d.users.find((u) => (p.customerIds || []).includes(u.id));
                  return `
                    <div class="pipeline-card" draggable="true" data-drag-proj="${p.id}" data-open-project="${p.id}">
                      <strong style="font-size:13px;display:block;color:#0f172a;">${p.title}</strong>
                      <div style="font-size:11px;color:#64748b;">${client?.name || 'Client'} • ${p.type}</div>
                    </div>`;
                }).join('') || '<div style="font-size:11.5px;color:#94a3b8;padding:6px 0;">Empty</div>'}
              </div>`;
            }).join('')}
          </div>
          <div class="pipeline-summary-grid">
            ${stageCounts.map((col) => {
              const meta = STAGE_META[col.idx] || STAGE_META[0];
              return `
              <div class="card" style="margin-bottom:0;padding:12px;display:flex;align-items:center;gap:10px;border-color:${meta.border};">
                <div style="width:36px;height:36px;border-radius:10px;background:${meta.bg};color:${meta.color};display:flex;align-items:center;justify-content:center;flex-shrink:0;">${meta.icon}</div>
                <div>
                  <div style="font-size:19px;font-weight:800;line-height:1.1;">${col.items.length}</div>
                  <div style="font-size:11.5px;color:var(--text-500);">${col.stg}</div>
                </div>
              </div>`;
            }).join('')}
          </div>`;
        })() : `
          <div class="list-stack">
            ${list.map((p) => {
              const client = d.users.find((u) => (p.customerIds || []).includes(u.id));
              const pFin = S.getProjectFinancials(p);
              return `
                <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-bottom:0;">
                  <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
                    ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, category: p.type, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
                    <div style="flex:1;min-width:200px;">
                      <div style="font-size:11px;color:var(--text-400);font-weight:700;">${p.id} • Stage: ${S.APPROVAL_STAGES[p.approvalStageIndex || 0] || 'Deal Won'}</div>
                      <strong style="font-size:15.5px;">${p.title}</strong>
                      <div style="font-size:12px;color:var(--text-500);">Client: <strong>${client?.name || 'Client'}</strong> • 📍 ${p.location}</div>
                      <div style="font-size:12.5px;color:var(--text-700);margin-top:3px;">${p.description}</div>
                    </div>
                    <span class="status-pill ${statusPillClass(p.status)}">${p.status}</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <span style="font-size:12px;color:var(--text-500);">Value: <strong>${S.inr(pFin.totalValue)}</strong> • Received: <strong style="color:#15803d;">${S.inr(pFin.received)}</strong> • Due: <strong style="color:#b91c1c;">${S.inr(pFin.remaining)}</strong></span>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      <button type="button" class="chip" data-open-pay="${p.id}">${M.I('payments', 14)} Record Payment</button>
                      <button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-proj="${p.id}">${M.I('trash', 13)} Delete</button>
                      <button type="button" class="btn-primary btn-sm" data-open-project="${p.id}">Open Workspace ${M.I('arrow', 14)}</button>
                    </div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        `}`;
    }

    if (st.page === 'createProject') {
      const emps = d.users.filter((u) => u.role === 'employee');
      const custs = d.users.filter((u) => u.role === 'customer');
      const isExisting = st.cpClientMode === 'existing';
      const selectedCust = isExisting ? custs.find((c) => c.id === st.cpSelectedCustomerId) : null;
      const clientQ = (st.cpClientSearch || '').toLowerCase().trim();
      const filteredCusts = custs.filter((c) => !clientQ || `${c.name} ${c.email} ${c.phone} ${c.company || ''} ${c.customerCode || ''}`.toLowerCase().includes(clientQ));
      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="projects">← Back</button><h1 class="page-title">Create Project</h1></div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="cpModeNewBtn" class="chip ${!isExisting ? 'active' : ''}">New Client</button>
            <button type="button" id="cpModeExistBtn" class="chip ${isExisting ? 'active' : ''}">${M.I('customers', 14)} Existing Client</button>
          </div>
        </div>
        <div class="card">
          ${isExisting ? `
            <div style="padding:12px;border:1px solid var(--border);border-radius:12px;background:#f8fafc;margin-bottom:14px;">
              <div style="font-size:13px;font-weight:700;margin-bottom:6px;">Select Existing Client (${custs.length})</div>
              <div class="input-group" style="margin-bottom:8px;">${M.I('search', 14)}<input id="cpExistClientSearch" value="${st.cpClientSearch || ''}" placeholder="Search registered clients by name, email, mobile or company..." /></div>
              <div id="cpExistClientList" style="max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
                ${filteredCusts.map((c) => `
                  <button type="button" class="list-row" data-pick-existing-client="${c.id}" style="text-align:left;cursor:pointer;${selectedCust?.id === c.id ? 'border-color:var(--green-600);background:var(--green-50);' : 'background:#fff;'}">
                    <div style="flex:1;min-width:0;">
                      <strong>${c.name}</strong> <span style="font-size:11.5px;color:var(--text-500);">(${c.customerCode || 'Client'})</span>
                      <div style="font-size:11.5px;color:var(--text-500);">📧 ${c.email} • 📱 ${c.phone}${c.company ? ` • 🏢 ${c.company}` : ''}</div>
                    </div>
                    ${selectedCust?.id === c.id ? '<span class="status-pill st-green">Selected</span>' : '<span class="chip">Select</span>'}
                  </button>`).join('') || '<div style="font-size:12.5px;color:var(--text-500);">No matching registered clients found.</div>'}
              </div>
            </div>
          ` : ''}

          <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Full Project Name *</div>
          <div class="input-group"><input id="cpFullName" value="${st.cpDraftTitle || ''}" placeholder="Enter full project name" /></div>

          <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Project Address *</div>
          <div class="input-group"><input id="cpAddress" value="${st.cpDraftAddr || ''}" placeholder="Single-line project site address" /></div>

          <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Project Description / Scope *</div>
          <textarea id="cpScope" class="textarea-box" placeholder="Enter project description & scope..." style="margin-bottom:10px;">${st.cpDraftScope || ''}</textarea>

          <div class="form-grid-2">
            <div><div style="font-size:13px;font-weight:700;margin-bottom:5px;">Client Name *</div><div class="input-group"><input id="cpClientName" value="${selectedCust ? selectedCust.name : (st.cpDraftCName || '')}" ${selectedCust ? 'readonly' : ''} placeholder="Enter client name" /></div></div>
            <div><div style="font-size:13px;font-weight:700;margin-bottom:5px;">Client Email Address *</div><div class="input-group"><input id="cpClientEmail" type="email" value="${selectedCust ? selectedCust.email : (st.cpDraftCEmail || '')}" ${selectedCust ? 'readonly' : ''} placeholder="client@example.com" /></div></div>
            <div><div style="font-size:13px;font-weight:700;margin-bottom:5px;">Client Mobile Number *</div><div class="input-group"><input id="cpClientMobile" value="${selectedCust ? selectedCust.phone : (st.cpDraftCPhone || '')}" ${selectedCust ? 'readonly' : ''} placeholder="10-digit mobile number" /></div></div>
            ${!isExisting ? `<div><div style="font-size:13px;font-weight:700;margin-bottom:5px;">Customer Login Password *</div><div class="input-group"><input id="cpClientPwd" type="text" value="${st.cpDraftCPwd || ''}" placeholder="Create password (min 6 chars)" /></div><div style="font-size:11px;color:var(--text-500);margin-top:-6px;">Customer can log in on the Login page using Email or Mobile & this Password.</div></div>` : ''}
          </div>

          <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Assign Employees (Searchable Multi-Select)</div>
          <div class="input-group">${M.I('search', 14)}<input id="cpEmpFilterInp" placeholder="Filter employees by name or role..." /></div>
          <div id="cpEmpMultiBox" style="display:flex;gap:8px;flex-wrap:wrap;padding:10px;border:1px solid var(--border);border-radius:12px;margin-bottom:12px;background:#fafcff;">
            ${emps.map((e) => `<label class="chip cp-emp-item" data-emp-label="${e.name.toLowerCase()} ${(e.designation || '').toLowerCase()}"><input type="checkbox" class="cp-emp-chk" value="${e.id}" /> ${e.name} (${e.designation})</label>`).join('')}
          </div>

          <div class="form-grid-2" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));margin-bottom:10px;">
            <div>
              <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Total Project Value (INR) *</div>
              <div class="input-group"><span style="font-weight:800;">₹</span><input id="cpVal" type="number" min="0" value="${st.cpDraftVal || ''}" placeholder="e.g. 20000" /></div>
            </div>
            <div>
              <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Advance Received (INR)</div>
              <div class="input-group"><span style="font-weight:800;">₹</span><input id="cpAdv" type="number" min="0" value="${st.cpDraftAdv || '0'}" placeholder="e.g. 5000" /></div>
            </div>
            <div>
              <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Remaining Payment Due</div>
              <div class="input-group"><span style="font-weight:800;">₹</span><input id="cpRemDue" type="number" readonly value="${Math.max(0, Number(st.cpDraftVal || 0) - Number(st.cpDraftAdv || 0))}" /></div>
            </div>
          </div>

          <div style="display:flex;gap:10px;margin-top:8px;">
            <button type="button" class="btn-outline" style="flex:1;border-color:var(--border-strong);color:var(--text-700);" data-go="projects">Cancel</button>
            <button type="button" id="cpSubmitFullBtn" class="btn-primary" style="flex:1;">Create Project</button>
          </div>
        </div>`;
    }

    if (st.page === 'editProject') {
      const p = d.projects.find((x) => x.id === st.selectedProjectId);
      if (!p) return '<div class="card">Project not found.</div>';
      const emps = d.users.filter((u) => u.role === 'employee');
      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-open-project="${p.id}">← Back</button><h1 class="page-title">Edit Project — ${p.id}</h1></div>
        </div>
        <div class="card">
          <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Full Project Name *</div>
          <div class="input-group"><input id="epTitle" value="${p.title}" placeholder="Enter full project name" /></div>
          <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Project Address *</div>
          <div class="input-group"><input id="epAddr" value="${p.location}" placeholder="Single-line project site address" /></div>
          <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Project Description / Scope *</div>
          <textarea id="epScope" class="textarea-box" style="margin-bottom:10px;">${p.scope || p.description || ''}</textarea>
          <div class="form-grid-2">
            <div><div style="font-size:13px;font-weight:700;margin-bottom:5px;">Project Value (INR)</div><div class="input-group"><input id="epVal" type="number" value="${p.value || 0}" /></div></div>
            <div><div style="font-size:13px;font-weight:700;margin-bottom:5px;">Status</div><div class="input-group"><select id="epStatus">${S.COMMON_STATUSES.map((cs) => `<option value="${cs}" ${p.status === cs ? 'selected' : ''}>${cs}</option>`).join('')}</select></div></div>
          </div>
          <div style="font-size:13px;font-weight:700;margin-bottom:5px;">Assigned Employees</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;padding:10px;border:1px solid var(--border);border-radius:12px;margin-bottom:12px;background:#fafcff;">
            ${emps.map((e) => `<label class="chip"><input type="checkbox" class="ep-emp-chk" value="${e.id}" ${(p.employeeIds || []).includes(e.id) ? 'checked' : ''} /> ${e.name} (${e.designation})</label>`).join('') || '<span style="font-size:12px;color:var(--text-400);">No employees yet.</span>'}
          </div>
          <div style="display:flex;gap:10px;">
            <button type="button" class="btn-outline" style="flex:1;border-color:var(--border-strong);color:var(--text-700);" data-open-project="${p.id}">Cancel</button>
            <button type="button" id="epSaveBtn" class="btn-primary" style="flex:1;">Save Project Changes</button>
          </div>
        </div>`;
    }

    if (st.page === 'projectDetail') return renderProjectWorkspace();
    if (st.page === 'projectDocsWorkspace') return renderProjectDocsWorkspace(user);

    if (st.page === 'documents') {
      const q = (st.docSearch || '').toLowerCase().trim();
      const filteredProjects = d.projects.filter((p) => {
        const client = d.users.find((u) => (p.customerIds || []).includes(u.id));
        const pDocs = d.documents.filter((x) => x.projectId === p.id);
        const matchesStatus = st.docStatusFilter === 'All' || p.status === st.docStatusFilter;
        const hay = [
          p.title, p.id, p.description, client?.name || '',
          ...pDocs.map((x) => `${x.name} ${x.drawingNumber || ''} ${x.type} ${x.uploadedBy}`),
        ].join(' ').toLowerCase();
        return matchesStatus && (!q || hay.includes(q));
      });

      return `
        <div class="page-head"><h1 class="page-title">Documents & Drawings</h1></div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">
          <div class="search-bar" style="flex:1;min-width:220px;margin-bottom:0;">${M.I('search', 16)}<input id="docSearchInp" value="${st.docSearch}" placeholder="Search Projects, Documents or Drawings" /></div>
          <select id="docStatusSelect" class="chip" style="height:42px;border-radius:12px;padding:0 12px;">
            ${['All', 'Pending', 'Ongoing', 'Completed', 'On Hold'].map((sf) => `<option value="${sf}" ${st.docStatusFilter === sf ? 'selected' : ''}>${sf}</option>`).join('')}
          </select>
        </div>
        <div class="list-stack">
          ${filteredProjects.map((p) => {
            const client = d.users.find((u) => (p.customerIds || []).includes(u.id));
            const pDocs = d.documents.filter((x) => x.projectId === p.id && x.kind === 'document');
            const pDrws = d.documents.filter((x) => x.projectId === p.id && x.kind === 'drawing');
            const allFiles = [...pDocs, ...pDrws].sort((a, b) => (b.uploadDate || '').localeCompare(a.uploadDate || ''));
            const last = allFiles[0];
            return `
              <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-bottom:0;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div>
                    <div style="font-size:11px;color:var(--text-400);font-weight:700;">${p.id}</div>
                    <strong style="font-size:15.5px;">${p.title}</strong>
                  </div>
                  <span class="status-pill ${statusPillClass(p.status)}">${p.status}</span>
                </div>
                <div style="font-size:12.5px;color:var(--text-500);">
                  Client: <strong>${client?.name || 'Client'}</strong> • ${p.description}
                </div>
                <div style="font-size:12px;color:var(--text-700);background:#f8fafc;padding:8px 10px;border-radius:8px;border:1px solid var(--border);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                  <span>Documents: <strong>${pDocs.length}</strong> • Drawings: <strong>${pDrws.length}</strong></span>
                  <span>Submitted By: <strong>${last?.uploadedBy || '—'}</strong></span>
                </div>
                <div>
                  <button type="button" class="btn-primary btn-sm" data-view-docs-ws="${p.id}">${M.I('documents', 14)} View Documents</button>
                </div>
              </div>`;
          }).join('') || '<div class="card">No projects match your search or filter.</div>'}
        </div>`;
    }

    if (st.page === 'customers') {
      let custs = d.users.filter((u) => u.role === 'customer');
      if (st.customerSearch) {
        const q = st.customerSearch.toLowerCase();
        custs = custs.filter((c) => `${c.name} ${c.customerCode} ${c.company} ${c.email} ${c.phone}`.toLowerCase().includes(q));
      }
      if (st.customerFilter === 'Ongoing') custs = custs.filter((c) => d.projects.some((p) => p.customerIds.includes(c.id) && p.status === 'Ongoing'));
      else if (st.customerFilter === 'Completed') custs = custs.filter((c) => d.projects.some((p) => p.customerIds.includes(c.id) && p.status === 'Completed'));
      return `
        <div class="page-head">
          <h1 class="page-title">Customers (${custs.length})</h1>
        </div>
        <div class="search-bar">${M.I('search', 16)}<input id="custSearchInp" value="${st.customerSearch}" placeholder="Search customers by name, ID, mobile, email..." /></div>
        <div class="chips-scroll">${['All', 'Ongoing', 'Completed'].map((f) => `<button type="button" class="chip ${st.customerFilter === f ? 'active' : ''}" data-cflt="${f}">${f}</button>`).join('')}</div>
        <div class="grid-3">
          ${custs.map((c) => {
            const relProjs = d.projects.filter((p) => p.customerIds.includes(c.id));
            return `
              <div class="card">
                <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
                  ${M.renderAutoPhoto({ id: c.id, title: `${c.name} ${c.company}`, section: 'Customers' }, c.photo, 'auto-thumb-sm')}
                  <div style="flex:1;min-width:0;">
                    <div class="card-title-row" style="margin-bottom:2px;"><strong>${c.name}</strong><button type="button" class="status-pill ${c.status === 'Active' ? 'st-green' : 'st-red'}" style="border:none;cursor:pointer;" title="Click to toggle Active / Inactive" data-toggle-cust-status="${c.id}">${c.status}</button></div>
                    <div style="font-size:11.5px;color:var(--text-500);">${c.customerCode || c.id}</div>
                  </div>
                </div>
                <div style="font-size:12px;color:var(--text-500);margin-bottom:10px;">
                  📱 ${c.phone} • 📧 ${c.email}<br>
                  📚 Projects: ${relProjs.map((p) => p.title).join(', ') || 'None'}
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn-primary btn-sm" data-open-cust-page="${c.id}">${M.I('eye', 13)} View Customer / Credentials</button>
                  <button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-cust="${c.id}">${M.I('trash', 13)} Delete</button>
                </div>
              </div>`;
          }).join('')}
        </div>`;
    }

    if (st.page === 'addCustomer') {
      return `
        <div class="page-head"><div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="customers">← Back</button><h1 class="page-title">Add Customer</h1></div></div>
        <div class="card">
          <div class="form-grid-2">
            <div class="input-group"><input id="acName" placeholder="Customer Name *" /></div>
            <div class="input-group"><input id="acCompany" placeholder="Company / Details" /></div>
            <div class="input-group"><input id="acPhone" placeholder="Registered Mobile Number *" /></div>
            <div class="input-group"><input id="acEmail" placeholder="Email Address *" /></div>
          </div>
          <div class="input-group"><input id="acAddr" placeholder="Address" /></div>
          <button type="button" id="acSaveBtn" class="btn-primary">Create Customer & Open Credentials</button>
        </div>`;
    }

    if (st.page === 'customerDetail') {
      const c = d.users.find((u) => u.id === st.selectedCustomerId);
      if (!c) return '<div class="card">Customer not found.</div>';
      const projs = d.projects.filter((p) => p.customerIds.includes(c.id));
      const salesTotal = projs.reduce((s, p) => s + Number(p.value || 0), 0);
      const paidTotal = d.payments.filter((x) => x.customerId === c.id && x.status === 'Paid').reduce((s, x) => s + Number(x.amount || 0), 0);
      const recip = st.waRecipientPhone || c.phone || '';
      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="customers">← Back</button><h1 class="page-title">Customer Details — ${c.name}</h1></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-primary btn-sm" data-cust-new-proj="${c.id}">${M.I('plus', 14)} Create New Project</button>
            <button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-cust="${c.id}">${M.I('trash', 13)} Delete</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="card">
            <h3 class="card-title" style="margin-bottom:8px;">Profile & Sales Details</h3>
            <p style="font-size:13px;margin:4px 0;"><strong>Name:</strong> ${c.name} (${c.customerCode})</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Username:</strong> ${c.username || c.email}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Email:</strong> ${c.email}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Mobile:</strong> ${c.phone}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Login URL:</strong> ${S.getLoginUrl()}</p>
            <hr style="border:none;border-top:1px solid var(--border);margin:10px 0;" />
            <p style="font-size:13px;margin:4px 0;"><strong>Total Sales Value:</strong> ${S.inr(salesTotal)} • <strong>Paid:</strong> ${S.inr(paidTotal)} • <strong>Pending:</strong> ${S.inr(Math.max(0, salesTotal - paidTotal))}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Projects:</strong> ${projs.map((p) => `${p.title} (${p.status})`).join(', ') || 'None'}</p>
          </div>
          <div class="card">
            <h3 class="card-title" style="margin-bottom:8px;">Create Password & Share via WhatsApp</h3>
            <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">Passwords are stored as secure cryptographic hashes. Use the setup link or set a password below.</div>
            <div class="input-group"><input id="credPwdInp" value="${S.getSessionPwd(c.id)}" placeholder="Enter new password (min 6 chars)" /></div>
            <button type="button" id="credSetBtn" class="btn-primary btn-sm" style="margin-bottom:12px;">${M.I('key', 14)} Set / Reset Password</button>
            <div style="font-size:12px;font-weight:700;margin-bottom:4px;">WhatsApp Recipient Mobile Number (Editable)</div>
            <div class="input-group"><input id="waRecipInp" value="${recip}" placeholder="Recipient mobile number" /></div>
            <button type="button" id="shareWaBtn" class="btn-primary" style="background:#16a34a;">${M.I('share', 15)} Share via WhatsApp</button>
          </div>
        </div>`;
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
          <button type="button" class="btn-primary btn-sm hanging-action" data-go="addEmployee">${M.I('plus', 15)} Add Employee</button>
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
                    <div class="card-title-row" style="margin-bottom:2px;"><strong>${e.name}</strong><button type="button" class="status-pill ${e.status === 'Active' ? 'st-green' : 'st-red'}" style="border:none;cursor:pointer;" title="Click to toggle Active / Inactive" data-toggle-emp-status="${e.id}">${e.status}</button></div>
                    <div style="font-size:11.5px;color:var(--text-500);">${e.empCode} • ${e.designation}</div>
                  </div>
                </div>
                <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">
                  📧 ${e.email} • 📱 ${e.phone}<br>
                  🏢 ${e.workMode || 'Work From Office'} • Projects: ${assigned.length}
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn-primary btn-sm" style="flex:1;" data-open-emp-page="${e.id}">${M.I('eye', 13)} View Employee / Credentials</button>
                  <button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-emp="${e.id}">${M.I('trash', 13)} Delete</button>
                </div>
              </div>`;
          }).join('')}
        </div>`;
    }

    if (st.page === 'addEmployee') {
      return `
        <div class="page-head"><div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="employees">← Back</button><h1 class="page-title">Add Employee</h1></div></div>
        <div class="card">
          <div class="form-grid-2">
            <div class="input-group"><input id="aeName" placeholder="Full Name *" /></div>
            <div class="input-group"><input id="aeCode" placeholder="Employee ID *" /></div>
            <div class="input-group"><input id="aeDesig" placeholder="Employee Designation *" /></div>
            <div class="input-group"><input id="aeEmail" type="email" placeholder="Email Address *" /></div>
            <div class="input-group"><input id="aePhone" placeholder="Mobile Number *" /></div>
            <div class="input-group"><select id="aeStatus"><option>Active</option><option>Inactive</option></select></div>
          </div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Work Mode *</div>
          <div class="input-group"><select id="aeMode"><option value="Work From Office">Work From Office</option><option value="Work From Home">Work From Home</option></select></div>
          <div class="input-group"><input id="aePwd" type="password" placeholder="Initial Password (min 6 chars) *" autocomplete="new-password" /></div>
          <button type="button" id="aeSaveBtn" class="btn-primary">Create Employee &amp; Open Credentials</button>
        </div>`;
    }

    if (st.page === 'employeeDetail') {
      const e = d.users.find((u) => u.id === st.selectedEmployeeId);
      if (!e) return '<div class="card">Employee not found.</div>';
      const recip = st.waRecipientPhone || e.phone || '';
      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="employees">← Back</button><h1 class="page-title">Employee Details — ${e.name}</h1></div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="chip" id="openEditEmpBtn">${M.I('edit', 14)} Edit</button>
            <button type="button" class="chip" id="delEmpBtn" style="border-color:#fca5a5;color:#b91c1c;">${M.I('trash', 14)} Delete</button>
          </div>
        </div>
        <div class="grid-2">
          <div class="card">
            <h3 class="card-title" style="margin-bottom:8px;">Employee Credentials Profile</h3>
            <p style="font-size:13px;margin:4px 0;"><strong>Employee Name:</strong> ${e.name}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Employee ID:</strong> ${e.empCode}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Designation:</strong> ${e.designation}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Username:</strong> ${e.username || e.email}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Email Address:</strong> ${e.email}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Mobile Number:</strong> ${e.phone}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Work Mode:</strong> ${e.workMode || 'Work From Office'}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Status:</strong> ${e.status}</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Login URL:</strong> ${S.getLoginUrl()}</p>
          </div>
          <div class="card">
            <h3 class="card-title" style="margin-bottom:8px;">Create Password & Share via WhatsApp</h3>
            <div class="input-group"><input id="credPwdInp" value="${S.getSessionPwd(e.id)}" placeholder="Enter new password (min 6 chars)" /></div>
            <button type="button" id="credSetBtn" class="btn-primary btn-sm" style="margin-bottom:12px;">${M.I('key', 14)} Set / Reset Password</button>
            <div style="font-size:12px;font-weight:700;margin-bottom:4px;">WhatsApp Recipient Mobile Number (Editable)</div>
            <div class="input-group"><input id="waRecipInp" value="${recip}" placeholder="Recipient mobile number" /></div>
            <button type="button" id="shareWaBtn" class="btn-primary" style="background:#16a34a;">${M.I('share', 15)} Share via WhatsApp</button>
          </div>
        </div>`;
    }

    if (st.page === 'editEmployee') {
      const e = d.users.find((u) => u.id === st.selectedEmployeeId);
      if (!e) return '<div class="card">Employee not found.</div>';
      return `
        <div class="page-head"><div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-open-emp-page="${e.id}">← Back</button><h1 class="page-title">Edit Employee — ${e.name}</h1></div></div>
        <div class="card">
          <div class="form-grid-2">
            <div class="input-group"><input id="eeName" value="${e.name}" placeholder="Full Name *" /></div>
            <div class="input-group"><input id="eeCode" value="${e.empCode || ''}" placeholder="Employee ID *" /></div>
            <div class="input-group"><input id="eeDesig" value="${e.designation || ''}" placeholder="Employee Designation *" /></div>
            <div class="input-group"><input id="eePhone" value="${e.phone || ''}" placeholder="Mobile Number *" /></div>
            <div class="input-group"><select id="eeMode"><option value="Work From Office" ${e.workMode === 'Work From Office' ? 'selected' : ''}>Work From Office</option><option value="Work From Home" ${e.workMode === 'Work From Home' ? 'selected' : ''}>Work From Home</option></select></div>
            <div class="input-group"><select id="eeStatus"><option value="Active" ${e.status === 'Active' ? 'selected' : ''}>Active</option><option value="Inactive" ${e.status === 'Inactive' ? 'selected' : ''}>Inactive</option></select></div>
          </div>
          <button type="button" id="eeSaveBtn" class="btn-primary">Save Employee Changes</button>
        </div>`;
    }

    if (st.page === 'meetings') {
      const mtgs = d.meetings;
      const list = mtgs.filter((m) => st.meetingFilter === 'All' || m.status === st.meetingFilter);
      const gm = st.googleMeetStatus || {};
      return `
        <div class="page-head">
          <h1 class="page-title">My Meetings (${mtgs.length})</h1>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="connectGmeetBtn" class="chip" style="${gm.connected ? 'border-color:#16a34a;color:#15803d;background:#f0fdf4;' : ''}">${M.I('video', 14)} ${gm.connected ? `Google Meet: ${gm.email || 'Connected'}` : 'Connect Google Meet'}</button>
            <button type="button" class="btn-primary btn-sm hanging-action" data-open-modal="scheduleMeeting">${M.I('plus', 15)} Schedule Meeting</button>
          </div>
        </div>
        ${st.gmeetError ? `<div class="error-banner">Google Meet Connection Error: ${st.gmeetError}</div>` : ''}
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
                  📅 ${m.date} • 🕒 ${m.startTime} – ${m.endTime} • ${m.mode}
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${m.status === 'Upcoming' ? `<button type="button" class="chip" data-mtg-cancel="${m.id}" style="color:#dc2626;">Cancel</button>` : ''}
                  ${m.mode.includes('Online') && m.locationOrLink && m.status === 'Upcoming' ? `<a href="${m.locationOrLink}" target="_blank" class="btn-primary btn-sm" style="text-decoration:none;">Join Meeting</a>` : ''}
                  <button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-mtg="${m.id}">${M.I('trash', 13)} Delete</button>
                </div>
              </div>`;
          }).join('')}
        </div>`;
    }

    if (st.page === 'approvals') {
      const q = (st.approvalSearch || '').toLowerCase().trim();
      const subs = d.updateApprovals.filter((u) => {
        const pr = d.projects.find((p) => p.id === u.projectId);
        const client = pr ? d.users.find((x) => (pr.customerIds || []).includes(x.id)) : null;
        const matchesStatus = st.approvalFilter === 'All' || u.status === st.approvalFilter;
        const hay = `${pr?.title || ''} ${pr?.id || ''} ${u.submittedBy || ''} ${client?.name || ''} ${u.title || ''}`.toLowerCase();
        return matchesStatus && (!q || hay.includes(q));
      });
      return `
        <div class="page-head"><h1 class="page-title">TASKS APPROVAL</h1></div>
        <div class="search-bar">${M.I('search', 16)}<input id="appSearchInp" value="${st.approvalSearch}" placeholder="Search by Project, Employee, Customer or Submission Title..." /></div>
        <div class="chips-scroll">
          ${['All', 'Pending', 'Approved', 'Rejected', 'Modification Requested'].map((f) => `<button type="button" class="chip ${st.approvalFilter === f ? 'active' : ''}" data-af="${f}">${f} (${f === 'All' ? d.updateApprovals.length : d.updateApprovals.filter((x) => x.status === f).length})</button>`).join('')}
        </div>
        <div class="list-stack">
          ${subs.map((u) => {
            const pr = d.projects.find((p) => p.id === u.projectId);
            const pillCls = u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' ? 'st-red' : u.status === 'Modification Requested' ? 'st-blue' : 'st-amber';
            return `
              <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-bottom:0;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
                  <div>
                    <div style="font-size:11.5px;color:var(--green-700);font-weight:700;">Latest Update from: ${u.submittedBy} • ${u.submissionType || 'Update'}</div>
                    <strong style="font-size:15.5px;">${u.title}</strong>
                    <div style="font-size:12px;color:var(--text-500);">Project: <strong>${pr?.title || u.projectId}</strong> (${u.projectId}) • Submitted: ${u.date} ${u.time || ''}</div>
                  </div>
                  <span class="status-pill ${pillCls}">${u.status}</span>
                </div>
                <div style="font-size:12.5px;color:var(--text-700);">${u.remarks}</div>
                ${(u.attachedFiles || []).length ? `<div style="font-size:12px;color:var(--text-500);">📎 Files: ${(u.attachedFiles || []).join(', ')}</div>` : ''}
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="btn-primary btn-sm" data-view-sub="${u.id}">View Submission ›</button>
                  <button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-sub="${u.id}">${M.I('trash', 13)} Delete</button>
                </div>
              </div>`;
          }).join('') || '<div class="card">No submissions match your search or filter.</div>'}
        </div>
        <div class="card" style="margin-top:16px;">
          <h3 class="card-title" style="margin-bottom:10px;">Expense Requests (${(d.expenses || []).length})</h3>
          <div class="list-stack">
            ${(d.expenses || []).map((ex) => {
              const pr = d.projects.find((p) => p.id === ex.projectId);
              const pill = ex.status === 'Approved' ? 'st-green' : ex.status === 'Rejected' ? 'st-red' : 'st-amber';
              return `
                <div class="list-row" style="flex-wrap:wrap;">
                  <div style="flex:1;min-width:200px;">
                    <strong>${ex.title}</strong> — <span style="color:var(--green-700);font-weight:700;">${S.inr(ex.amount)}</span>
                    <div style="font-size:11.5px;color:var(--text-500);">${ex.category} • By ${ex.submittedByName} • Project: ${pr?.title || ex.projectId} • ${ex.date}</div>
                    ${ex.description ? `<div style="font-size:12px;color:var(--text-700);">${ex.description}</div>` : ''}
                  </div>
                  <span class="status-pill ${pill}">${ex.status}</span>
                  ${ex.status === 'Pending' ? `
                    <button type="button" class="btn-primary btn-sm" data-exp-approve="${ex.id}">Approve</button>
                    <button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-exp-reject="${ex.id}">Reject</button>
                  ` : ''}
                </div>`;
            }).join('') || '<div style="font-size:13px;color:var(--text-500);">No expense requests submitted yet.</div>'}
          </div>
        </div>`;
    }

    if (st.page === 'submissionDetail') {
      const u = d.updateApprovals.find((x) => x.id === st.selectedSubmissionId) || d.updateApprovals[0];
      if (!u) return '<div class="card">Submission not found.</div>';
      const pr = d.projects.find((p) => p.id === u.projectId);
      const pDocs = d.documents.filter((doc) => doc.projectId === u.projectId && doc.kind === 'document');
      const pDrws = d.documents.filter((doc) => doc.projectId === u.projectId && doc.kind === 'drawing');
      const pVisits = d.siteVisits.filter((v) => v.projectId === u.projectId);
      const pillCls = u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' ? 'st-red' : u.status === 'Modification Requested' ? 'st-blue' : 'st-amber';

      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="approvals">← Back to Tasks Approval</button><h1 class="page-title">Submission Details</h1></div>
          <span class="status-pill ${pillCls}">${u.status}</span>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:6px;">${u.title}</h3>
          <p style="font-size:13px;margin:4px 0;"><strong>Project:</strong> ${pr?.title || u.projectId} (${u.projectId}) • <strong>Submitted By:</strong> ${u.submittedBy} (${u.date} ${u.time || ''})</p>
          <p style="font-size:13px;margin:4px 0;"><strong>Submission Description:</strong> ${u.remarks}</p>
          ${u.reviewerName ? `<p style="font-size:12.5px;color:var(--text-500);margin:4px 0;">Reviewed by <strong>${u.reviewerName}</strong> at ${u.reviewedAt}</p>` : ''}
        </div>
        <div class="grid-2">
          <div class="card"><h3 class="card-title" style="margin-bottom:8px;">Documents (${pDocs.length})</h3><div class="list-stack">${pDocs.map((doc) => `<div class="list-row"><strong style="flex:1;">${doc.name}</strong><button type="button" class="chip" data-dl-doc="${doc.id}">Download</button></div>`).join('') || 'No documents.'}</div></div>
          <div class="card"><h3 class="card-title" style="margin-bottom:8px;">Drawings (${pDrws.length || (u.attachedFiles || []).length})</h3><div class="list-stack">${pDrws.map((drw) => `<div class="list-row"><strong style="flex:1;">${drw.name} ${drw.drawingNumber ? `(${drw.drawingNumber})` : ''}</strong><button type="button" class="chip" data-prev-file="${drw.id}">${M.I('eye', 13)} View Design</button><button type="button" class="btn-primary btn-sm" data-dl-doc="${drw.id}">${M.I('download', 13)} Download</button></div>`).join('') || (u.attachedFiles || []).map((sp, i) => `<div class="list-row"><strong style="flex:1;">Drawing ${i + 1}: ${sp.split('/').pop()}</strong><button type="button" class="btn-primary btn-sm" data-dl-path="${sp}">${M.I('download', 13)} Download</button></div>`).join('') || 'No drawings.'}</div></div>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:8px;">Site Visit Details (${pVisits.length})</h3>
          <div class="list-stack">${pVisits.map((v) => `<div class="list-row"><div style="flex:1;"><strong>${v.submittedBy}</strong> (${v.date} ${v.time})<div style="font-size:12px;color:var(--text-500);">${v.notes}</div></div></div>`).join('') || 'No site visits recorded.'}</div>
        </div>
        <div class="grid-2">
          <div class="card"><h3 class="card-title" style="margin-bottom:8px;">Previous Comments</h3><div class="list-stack">${(u.comments || []).map((c) => `<div class="list-row"><div style="flex:1;"><strong>${c.by} (${c.role})</strong><div>${c.text}</div></div><span style="font-size:11px;color:var(--text-400);">${c.time}</span></div>`).join('') || 'No comments yet.'}</div></div>
          <div class="card"><h3 class="card-title" style="margin-bottom:8px;">Submission History</h3><div class="list-stack">${(u.history || []).map((h) => `<div class="list-row"><strong style="flex:1;">${h.action} (${h.by})</strong><span style="font-size:11px;color:var(--text-400);">${h.time}</span></div>`).join('') || 'Submitted'}</div></div>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:8px;">Review Decision</h3>
          ${u.status === 'Pending' ? `
            <textarea id="subReviewNote" class="textarea-box" placeholder="Enter rejection reason or modification instructions (required for Reject / Request Modification)..." style="margin-bottom:10px;">${u.adminRemarks || ''}</textarea>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" id="subApproveBtn" class="btn-primary" style="flex:1;">Approve</button>
              <button type="button" id="subRejectBtn" class="btn-outline btn-danger" style="flex:1;">Reject</button>
              <button type="button" id="subModBtn" class="btn-outline" style="flex:1;border-color:#2563eb;color:#1d4ed8;">Request Modification</button>
            </div>
          ` : `
            <div style="padding:12px;border-radius:10px;font-size:13px;font-weight:700;${u.status === 'Approved' ? 'background:#f0fdf4;color:#15803d;border:1px solid #bbf7d0;' : u.status === 'Rejected' ? 'background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;' : 'background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;'}">
              ${u.status === 'Approved' ? '✓' : u.status === 'Rejected' ? '✕' : '↻'} Decision Already Recorded: <strong>${u.status}</strong>
              ${u.reviewerName ? ` by ${u.reviewerName}` : ''}${u.reviewedAt ? ` at ${u.reviewedAt}` : ''}
              ${u.adminRemarks ? `<div style="font-weight:500;margin-top:4px;">Remarks: ${u.adminRemarks}</div>` : ''}
            </div>
          `}
        </div>`;
    }

    if (st.page === 'payments') {
      return `
        <div class="page-head">
          <div>
            <h1 class="page-title">Payments</h1>
            <div style="font-size:12.5px;color:var(--text-500);">Track project payments, receipts and pending amounts.</div>
          </div>
          <button type="button" class="btn-primary btn-sm hanging-action" data-open-pay="${d.projects[0]?.id || ''}">${M.I('plus', 15)} Record Payment</button>
        </div>
        <div class="kpi-grid-3" style="margin-bottom:14px;">
          <div class="kpi-card-col" style="background:#eefaf2;border:1px solid #bbf7d0;"><div class="kpi-card-col-top"><div class="kpi-icon">${M.I('projects', 15)}</div><div class="kpi-label" style="margin:0;">Total Payment</div></div><div class="kpi-val-num" style="color:#15803d;">${S.inr(fin.totalValue)}</div></div>
          <div class="kpi-card-col" style="background:#eff6ff;border:1px solid #bfdbfe;"><div class="kpi-card-col-top"><div class="kpi-icon" style="background:#dbeafe;color:#1d4ed8;">${M.I('payments', 15)}</div><div class="kpi-label" style="margin:0;">Total Payment Received</div></div><div class="kpi-val-num" style="color:#1d4ed8;">${S.inr(fin.received)}</div></div>
          <div class="kpi-card-col" style="background:#fff7ed;border:1px solid #fed7aa;"><div class="kpi-card-col-top"><div class="kpi-icon danger" style="background:#ffedd5;color:#c2410c;">${M.I('attendance', 15)}</div><div class="kpi-label" style="margin:0;">Total Payment Pending</div></div><div class="kpi-val-num" style="color:#c2410c;">${S.inr(fin.pending)}</div></div>
        </div>
        <div class="card data-table-wrap">
          <div class="card-title-row" style="margin-bottom:10px;"><h3 class="card-title">${M.I('documents', 16)} Payment Records (${d.payments.length})</h3></div>
          <table class="data-table"><thead><tr><th>INVOICE NO</th><th>CUSTOMER</th><th>PROJECT</th><th>DATE</th><th>METHOD</th><th>AMOUNT</th><th>INVOICE</th><th>DELETE</th></tr></thead><tbody>
            ${d.payments.map((p) => {
              const pr = d.projects.find((x) => x.id === p.projectId);
              const cust = d.users.find((u) => u.id === p.customerId);
              return `<tr><td><strong>${p.invoiceNo}</strong></td><td>${cust?.name || ''}</td><td>${pr?.title || p.projectId}</td><td>${p.date}</td><td>${p.method || 'UPI'}</td><td style="color:#15803d;font-weight:700;">${S.inr(p.amount)}</td><td><button type="button" class="chip" data-view-inv="${p.id}">View Invoice</button></td><td><button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-pay="${p.id}">${M.I('trash', 13)} Delete</button></td></tr>`;
            }).join('') || '<tr><td colspan="8">No payments recorded yet.</td></tr>'}
          </tbody></table>
        </div>`;
    }

    if (st.page === 'accounts') {
      const accTab = st.accTab || 'ledger';
      const credits = d.payments.map((p) => {
        const pr = d.projects.find((x) => x.id === p.projectId);
        const cust = d.users.find((u) => u.id === p.customerId);
        return { date: p.date, title: pr?.title || p.projectId, code: p.projectId, desc: `${p.label || 'Payment'} from ${cust?.name || 'Client'}`, type: 'Credit', amount: Number(p.amount || 0) };
      });
      const debits = (d.expenses || []).filter((e) => e.status === 'Approved').map((e) => {
        const pr = d.projects.find((x) => x.id === e.projectId);
        return { date: e.date, title: pr?.title || e.projectId, code: e.projectId, desc: `${e.title} (${e.category})`, type: 'Debit', amount: Number(e.amount || 0) };
      });
      const txns = [...credits, ...debits].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      return `
        <div class="page-head">
          <div>
            <h1 class="page-title">Accounts</h1>
            <div style="font-size:12.5px;color:var(--text-500);">Track all project payments, receipts, and transactions.</div>
          </div>
          <button type="button" id="accDlReportBtn" class="chip">${M.I('download', 14)} Download Reports</button>
        </div>
        <div class="kpi-grid-3" style="margin-bottom:14px;">
          <div class="kpi-card-col" style="background:#eefaf2;border:1px solid #bbf7d0;"><div class="kpi-card-col-top"><div class="kpi-icon">${M.I('projects', 15)}</div><div class="kpi-label" style="margin:0;">Total Payments</div></div><div class="kpi-val-num" style="color:#15803d;">${S.inr(fin.totalValue)}</div></div>
          <div class="kpi-card-col" style="background:#eff6ff;border:1px solid #bfdbfe;"><div class="kpi-card-col-top"><div class="kpi-icon" style="background:#dbeafe;color:#1d4ed8;">${M.I('payments', 15)}</div><div class="kpi-label" style="margin:0;">Total Received</div></div><div class="kpi-val-num" style="color:#1d4ed8;">${S.inr(fin.received)}</div></div>
          <div class="kpi-card-col" style="background:#fff7ed;border:1px solid #fed7aa;"><div class="kpi-card-col-top"><div class="kpi-icon danger" style="background:#ffedd5;color:#c2410c;">${M.I('attendance', 15)}</div><div class="kpi-label" style="margin:0;">Total Pending</div></div><div class="kpi-val-num" style="color:#c2410c;">${S.inr(fin.pending)}</div></div>
        </div>
        <div class="chips-scroll">
          <button type="button" class="chip ${accTab === 'ledger' ? 'active' : ''}" data-acc-tab="ledger">Transaction Ledger</button>
          <button type="button" class="chip ${accTab === 'projectwise' ? 'active' : ''}" data-acc-tab="projectwise">Project Wise</button>
        </div>
        ${accTab === 'projectwise' ? `
          <div class="card data-table-wrap">
            <table class="data-table"><thead><tr><th>PROJECT</th><th>CLIENT</th><th>TOTAL VALUE</th><th>RECEIVED</th><th>PENDING</th><th>PROGRESS</th></tr></thead><tbody>
              ${d.projects.map((p) => {
                const cust = d.users.find((u) => p.customerIds.includes(u.id));
                const rec = d.payments.filter((x) => x.projectId === p.id && x.status === 'Paid').reduce((s, x) => s + Number(x.amount || 0), 0);
                const pend = Math.max(0, Number(p.value || 0) - rec);
                const pct = p.value ? Math.round((rec / p.value) * 100) : 0;
                return `<tr><td><strong>${p.title}</strong></td><td>${cust?.name || ''}</td><td>${S.inr(p.value)}</td><td style="color:#15803d;font-weight:700;">${S.inr(rec)}</td><td style="color:#b91c1c;font-weight:700;">${S.inr(pend)}</td><td>${pct}%</td></tr>`;
              }).join('') || '<tr><td colspan="6">No projects created yet.</td></tr>'}
            </tbody></table>
          </div>
        ` : `
          <div class="card data-table-wrap">
            <h3 class="card-title" style="margin-bottom:10px;">Account Transactions (${txns.length})</h3>
            <table class="data-table"><thead><tr><th>DATE</th><th>PROJECT / DESCRIPTION</th><th>TYPE</th><th>AMOUNT (₹)</th></tr></thead><tbody>
              ${txns.map((t) => `<tr><td>${t.date}</td><td><strong>${t.title}</strong> (${t.code})<div style="font-size:11.5px;color:var(--text-500);">${t.desc}</div></td><td><span class="status-pill ${t.type === 'Credit' ? 'st-green' : 'st-red'}">${t.type}</span></td><td style="font-weight:700;color:${t.type === 'Credit' ? '#15803d' : '#b91c1c'};">${t.type === 'Credit' ? '+' : '-'}${S.inr(t.amount)}</td></tr>`).join('') || '<tr><td colspan="4">No account transactions yet.</td></tr>'}
            </tbody></table>
          </div>
        `}`;
    }

    if (st.page === 'attendance') {
      const emps = d.users.filter((u) => u.role === 'employee');
      const todayStr = new Date().toISOString().slice(0, 10);
      const presentCount = d.attendance.filter((a) => (!st.attDateFilter ? a.date === todayStr : a.date === st.attDateFilter) && a.status === 'Present').length;
      const leaveCount = d.attendance.filter((a) => (!st.attDateFilter ? a.date === todayStr : a.date === st.attDateFilter) && a.status === 'Leave').length;
      const absentCount = Math.max(0, emps.length - presentCount - leaveCount);
      const filteredAtt = d.attendance.filter((a) => (!st.attDateFilter || a.date === st.attDateFilter) && (st.attEmpFilter === 'All' || a.employeeId === st.attEmpFilter) && (st.attModeFilter === 'All' || a.workMode === st.attModeFilter));
      return `
        <div class="page-head">
          <div>
            <h1 class="page-title">Employees Attendance</h1>
            <div style="font-size:12.5px;color:var(--text-500);">Track employee attendance, leaves, and login/logout activities.</div>
          </div>
        </div>
        <div class="kpi-grid-4" style="margin-bottom:14px;">
          <div class="kpi-card-col" style="background:#f8fafc;border:1px solid var(--border);"><div class="kpi-label">Total Employees</div><div class="kpi-val-num">${emps.length}</div></div>
          <div class="kpi-card-col" style="background:#eefaf2;border:1px solid #bbf7d0;"><div class="kpi-label">Present</div><div class="kpi-val-num" style="color:#15803d;">${presentCount}</div></div>
          <div class="kpi-card-col" style="background:#fff7ed;border:1px solid #fed7aa;"><div class="kpi-label">Leave</div><div class="kpi-val-num" style="color:#d97706;">${leaveCount}</div></div>
          <div class="kpi-card-col" style="background:#fef2f2;border:1px solid #fecaca;"><div class="kpi-label">Absent</div><div class="kpi-val-num" style="color:#b91c1c;">${absentCount}</div></div>
        </div>
        <div class="card"><div class="form-grid-2" style="margin-bottom:0;">
          <div class="input-group"><input id="attDateFlt" type="date" value="${st.attDateFilter}" /></div>
          <div class="input-group"><select id="attEmpFlt"><option value="All">All Employees</option>${emps.map((e) => `<option value="${e.id}" ${st.attEmpFilter === e.id ? 'selected' : ''}>${e.name}</option>`).join('')}</select></div>
          <div class="input-group"><select id="attModeFlt"><option value="All">All Work Modes</option><option ${st.attModeFilter === 'Work From Office' ? 'selected' : ''}>Work From Office</option><option ${st.attModeFilter === 'Work From Home' ? 'selected' : ''}>Work From Home</option></select></div>
          <button type="button" id="attClearFlt" class="chip">Clear Filters</button>
        </div></div>
        <div class="card data-table-wrap">
          <div class="card-title-row" style="margin-bottom:10px;"><h3 class="card-title">Staff Login / Logout Transactions</h3><button type="button" id="attDlReportBtn" class="chip">${M.I('download', 14)} Download Report</button></div>
          <table class="data-table"><thead><tr><th>EMPLOYEE</th><th>DATE</th><th>WORK MODE</th><th>LOGIN TIME</th><th>LOGOUT TIME</th><th>TOTAL HOURS</th><th>STATUS</th><th>DELETE</th></tr></thead><tbody>
            ${filteredAtt.map((a) => { const emp = d.users.find((u) => u.id === a.employeeId); return `<tr><td><strong>${emp?.name || a.employeeId}</strong><div style="font-size:11px;color:var(--text-400);">${emp?.empCode || ''} • ${emp?.designation || ''}</div></td><td>${a.date}</td><td>${a.workMode || 'Office'}</td><td>${a.checkIn || '—'}</td><td>${a.checkOut || '—'}</td><td>${a.workingHours || '—'}</td><td><span class="status-pill st-green">${a.status}</span></td><td><button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;" data-del-att="${a.id}">${M.I('trash', 13)} Delete</button></td></tr>`; }).join('') || '<tr><td colspan="8">No attendance records yet.</td></tr>'}
          </tbody></table>
        </div>`;
    }

    const emps = d.users.filter((u) => u.role === 'employee');
    return `
      <div class="page-head">
        <h1 class="page-title">Settings</h1>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Admin Profile & Account Settings</h3>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Display Name *</div>
          <div class="input-group"><input id="setAdmName" value="${user.name || ''}" placeholder="Admin Name" /></div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Mobile Number</div>
          <div class="input-group"><input id="setAdmPhone" value="${user.phone || ''}" placeholder="Admin Mobile" /></div>
          <div style="font-size:12px;color:var(--text-500);margin-bottom:10px;">Email: <strong>${user.email}</strong> • Role: <strong>${String(user.role || 'admin').toUpperCase()}</strong></div>
          <button type="button" id="setSaveAdmBtn" class="btn-primary btn-sm">Save Admin Profile</button>
        </div>

        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Change Admin Password</h3>
          <div class="input-group"><input id="setNewPwd" type="password" placeholder="New Password (min 6 chars)" autocomplete="new-password" /></div>
          <div class="input-group"><input id="setConfPwd" type="password" placeholder="Confirm New Password" autocomplete="new-password" /></div>
          <button type="button" id="setSavePwdBtn" class="btn-primary btn-sm" style="margin-bottom:12px;">Update Password</button>
          <div style="padding-top:10px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12.5px;color:var(--text-700);">Google Meet: <strong>${st.googleMeetStatus?.connected ? `Connected (${st.googleMeetStatus.email || 'Active'})` : 'Not Connected'}</strong></span>
            <button type="button" id="connectGmeetBtn" class="chip">${st.googleMeetStatus?.connected ? 'Reconnect' : 'Connect Google Meet'}</button>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <h3 class="card-title" style="margin-bottom:10px;">Employee Work Settings (${emps.length})</h3>
        <div class="data-table-wrap">
          <table class="data-table"><thead><tr><th>EMPLOYEE</th><th>DESIGNATION</th><th>WORK MODE</th><th>ACCOUNT STATUS</th></tr></thead><tbody>
            ${emps.map((e) => `
              <tr>
                <td><strong>${e.name}</strong> <span style="font-size:11px;color:var(--text-400);">(${e.empCode})</span></td>
                <td>${e.designation || '—'}</td>
                <td>
                  <select class="chip" data-set-emp-mode="${e.id}" style="padding:4px 10px;font-size:12px;">
                    <option value="Work From Office" ${e.workMode === 'Work From Office' ? 'selected' : ''}>Work From Office</option>
                    <option value="Work From Home" ${e.workMode === 'Work From Home' ? 'selected' : ''}>Work From Home</option>
                  </select>
                </td>
                <td>
                  <button type="button" class="status-pill ${e.status === 'Active' ? 'st-green' : 'st-red'}" style="border:none;cursor:pointer;" data-toggle-emp-status="${e.id}">${e.status}</button>
                </td>
              </tr>`).join('') || '<tr><td colspan="4">No employees yet.</td></tr>'}
          </tbody></table>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <h3 class="card-title" style="margin-bottom:8px;">System & Database Sync Summary</h3>
        <p style="font-size:13px;color:var(--text-700);margin:0;">Projects: <strong>${d.projects.length}</strong> • Customers: <strong>${d.users.filter((u) => u.role === 'customer').length}</strong> • Employees: <strong>${emps.length}</strong> • Documents: <strong>${d.documents.length}</strong> • Payments: <strong>${d.payments.length}</strong> • Meetings: <strong>${d.meetings.length}</strong></p>
        <button type="button" id="clearAllDataBtn" class="chip" style="margin-top:10px;border-color:#fca5a5;color:#b91c1c;font-weight:700;">${M.I('trash', 14)} Clear All Existing / Demo Data</button>
      </div>`;
  }

  function renderQueriesPage(user) {
    const st = S.state;
    const d = st.data;
    const q = d.queries.find((x) => x.id === st.selectedQueryId) || d.queries[0];
    return `
      <div class="page-head">
        <h1 class="page-title">Queries & Conversations (${d.queries.length})</h1>
        <button type="button" class="btn-primary btn-sm" data-open-modal="raiseQuery">${M.I('plus', 14)} New Query</button>
      </div>
      <div class="grid-2">
        <div class="card"><div class="list-stack">${d.queries.map((item) => {
          const pr = d.projects.find((p) => p.id === item.projectId);
          return `<div class="list-row" style="cursor:pointer;${q?.id === item.id ? 'border-color:var(--green-600);background:var(--green-50);' : ''}" data-pick-q="${item.id}"><div style="flex:1;"><strong>${item.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${pr?.title || item.projectId} • By ${item.raisedByName} • ${item.date}</div></div><span class="status-pill ${item.status === 'Resolved' ? 'st-green' : 'st-amber'}">${item.status}</span><button type="button" class="chip" style="border-color:#fca5a5;color:#b91c1c;padding:4px 8px;" data-del-q="${item.id}" onclick="event.stopPropagation()">${M.I('trash', 12)}</button></div>`;
        }).join('') || '<div style="font-size:13px;color:var(--text-500);">No queries raised yet.</div>'}</div></div>
        <div class="card">
          ${q ? `<div class="card-title-row"><strong>${q.title}</strong>${q.status !== 'Resolved' ? `<button type="button" class="btn-primary btn-sm" data-resolve-q="${q.id}">Mark Resolved</button>` : '<span class="status-pill st-green">Resolved</span>'}</div>
            <div class="chat-thread">${(q.messages || []).map((m) => `<div class="chat-bubble ${m.role === 'admin' ? 'me' : 'other'}"><strong>${m.senderName}</strong><div>${m.text}</div><div class="chat-meta">${m.time}</div></div>`).join('')}</div>
            <div style="display:flex;gap:8px;"><input id="admChatInp" class="input-group" style="margin:0;flex:1;" placeholder="Reply..." /><button type="button" id="admChatSend" class="btn-primary btn-sm">${M.I('send', 14)} Send</button></div>` : '<div style="font-size:13px;color:var(--text-500);">Select a query or click "+ New Query" to start a project conversation.</div>'}
        </div>
      </div>`;
  }

  function renderProjectWorkspace() {
    const st = S.state;
    const d = st.data;
    const p = d.projects.find((x) => x.id === st.selectedProjectId) || d.projects[0];
    if (!p) return '<div class="card">No project selected.</div>';
    const cust = d.users.find((u) => p.customerIds.includes(u.id));
    const emps = (p.employeeIds || []).map((eid) => d.users.find((u) => u.id === eid)).filter(Boolean);
    const pDocs = d.documents.filter((x) => x.projectId === p.id);
    const pSubs = d.updateApprovals.filter((u) => u.projectId === p.id);
    const pVisits = d.siteVisits.filter((x) => x.projectId === p.id);
    const pComms = d.queries.filter((x) => x.projectId === p.id);
    const pLogs = d.activities.filter((x) => x.projectId === p.id);
    const pFin = S.getProjectFinancials(p);
    const isOnHold = p.status === 'On Hold';

    const custDocs = pDocs.filter((doc) => doc.kind !== 'drawing');
    const siteDrawings = pDocs.filter((doc) => doc.kind === 'drawing');
    const hasDocs = p.docsReceivedStatus === 'Completed' || custDocs.length > 0;
    const stageStates = [
      { title: 'Deal Won', role: 'Admin / System', state: 'done', label: 'Completed', date: p.createdDate },
      { title: 'Site Visit', role: 'Employee', state: p.siteVisitStatus === 'Completed' ? 'done' : 'pending', label: p.siteVisitStatus === 'Completed' ? 'Completed' : 'Pending', date: p.siteVisitDate || '—' },
      { title: 'Documents', role: 'Customer', state: hasDocs ? 'done' : (p.siteVisitStatus === 'Completed' ? 'active' : 'pending'), label: hasDocs ? 'Received' : 'Pending', date: p.docsReceivedAt || '—' },
      {
        title: 'Site Designs', role: 'Employee & Admin',
        state: p.designStatus === 'Approved' ? 'done' : p.designStatus === 'Revision Required' ? 'revision' : p.designStatus === 'Awaiting Approval' ? 'review' : p.designStatus === 'In Progress' ? 'active' : 'pending',
        label: p.designStatus || 'Pending', date: pSubs[0]?.date || '—',
      },
      {
        title: 'Client Approval', role: 'Customer',
        state: p.customerApprovalStatus === 'Approved' ? 'done' : (p.customerApprovalStatus === 'Rejected' || p.customerApprovalStatus === 'Revision Required') ? 'revision' : p.designStatus === 'Approved' ? 'review' : 'pending',
        label: p.customerApprovalStatus === 'Approved' ? 'Approved' : (p.customerApprovalStatus === 'Rejected' ? 'Rejected' : p.designStatus === 'Approved' ? 'Awaiting Customer' : p.customerApprovalStatus || 'Pending'), date: p.customerApprovalAt || '—',
      },
      {
        title: 'Finished', role: 'Admin',
        state: (p.status === 'Completed' || pFin.isPaidFull) ? 'done' : 'pending',
        label: (p.status === 'Completed' || pFin.isPaidFull) ? 'Completed' : 'Payment Due', date: p.completedAt || '—',
      },
    ];

    const canComplete = p.siteVisitStatus === 'Completed' && p.docsReceivedStatus === 'Completed' && p.designStatus === 'Approved' && p.customerApprovalStatus === 'Approved' && pFin.isPaidFull && p.status !== 'Completed';

    return `
      <div class="page-head">
        <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="projects">← Back</button><h1 class="page-title">${p.title}</h1></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <button type="button" class="chip" data-open-pay="${p.id}">${M.I('payments', 14)} Record Payment</button>
          <button type="button" class="chip" id="openEditProjBtn">${M.I('edit', 14)} Edit Project</button>
          <select class="chip" id="wsStatusSelect">${S.COMMON_STATUSES.map((cs) => `<option value="${cs}" ${p.status === cs ? 'selected' : ''}>${cs}</option>`).join('')}</select>
          ${isOnHold ? `<button type="button" id="resumeProjBtn" class="btn-primary btn-sm">${M.I('resume', 15)} Resume</button>` : `<button type="button" id="holdProjBtn" class="btn-outline btn-sm" style="border-color:#d97706;color:#b45309;width:auto;">${M.I('hold', 15)} Hold</button>`}
        </div>
      </div>

      <div class="pipeline-stepper">
        ${stageStates.map((s, idx) => `
          <div class="step-node ${s.state}">
            <div class="step-circle">${s.state === 'done' ? '✓' : idx + 1}</div>
            <div class="step-meta" style="flex:1;min-width:0;">
              <span class="step-title">${s.title}</span>
              <span class="step-sub">${s.role} • <strong>${s.label}</strong></span>
            </div>
            ${idx === 2 && custDocs.length ? `<button type="button" class="chip" data-prev-file="${custDocs[0].id}" style="border-color:var(--green-600);color:var(--green-700);background:#fff;flex-shrink:0;">${M.I('documents', 13)} View Documents</button>` : ''}
            ${idx === 3 && siteDrawings.length ? `<button type="button" class="chip" data-prev-file="${siteDrawings[0].id}" style="border-color:var(--green-600);color:var(--green-700);background:#fff;flex-shrink:0;">${M.I('eye', 13)} View Drawings</button>` : (idx === 3 && pSubs.length ? `<button type="button" class="chip" data-view-sub="${pSubs[0].id}" style="border-color:var(--green-600);color:var(--green-700);background:#fff;flex-shrink:0;">${M.I('eye', 13)} View Drawings</button>` : '')}
          </div>`).join('')}
      </div>
      ${p.customerApprovalStatus === 'Rejected' && p.customerApprovalFeedback ? `
        <div class="card" style="background:#fef2f2;border:1px solid #fecaca;margin-bottom:14px;">
          <strong style="font-size:13.5px;color:#b91c1c;">✕ Client Approval Rejected</strong>
          <div style="font-size:12.5px;color:#991b1b;margin-top:4px;"><strong>Customer Reason:</strong> ${p.customerApprovalFeedback}</div>
        </div>
      ` : ''}
      ${custDocs.length ? `
        <div class="card" id="admDocsRecCard" style="background:#f0fdf4;border:1px solid #bbf7d0;margin-bottom:14px;">
          <div class="card-title-row" style="margin-bottom:8px;">
            <strong style="font-size:13.5px;color:#15803d;">${M.I('documents', 15)} Documents Received (${custDocs.length})</strong>
            <span class="status-pill st-green">Received</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${custDocs.map((doc) => `<button type="button" class="chip" style="border-color:var(--green-600);color:var(--green-700);background:#fff;" data-prev-file="${doc.id}">${M.I('eye', 13)} View ${doc.name}</button><button type="button" class="btn-primary btn-sm" data-dl-doc="${doc.id}">${M.I('download', 13)} Download</button>`).join('')}
          </div>
        </div>
      ` : ''}

      ${(pSubs.length || siteDrawings.length) ? `
        <div class="card" id="admSiteDesignsCard" style="background:#eff6ff;border:1px solid #bfdbfe;margin-bottom:14px;">
          <div class="card-title-row" style="margin-bottom:8px;">
            <strong style="font-size:13.5px;color:#1d4ed8;">${M.I('drawings', 15)} Site Designs (${pSubs.length})</strong>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              ${siteDrawings[0] ? `<button type="button" class="btn-primary btn-sm" data-prev-file="${siteDrawings[0].id}">${M.I('eye', 13)} View Designs</button>` : ''}
              <span class="status-pill ${p.designStatus === 'Approved' ? 'st-green' : p.designStatus === 'Rejected' ? 'st-red' : 'st-blue'}">${p.designStatus || 'Pending'}</span>
            </div>
          </div>
          ${siteDrawings.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">${siteDrawings.map((doc) => `<button type="button" class="chip" style="border-color:#2563eb;color:#1d4ed8;background:#fff;" data-prev-file="${doc.id}">${M.I('eye', 13)} View Design: ${doc.name}</button><button type="button" class="chip" style="border-color:#2563eb;color:#1d4ed8;background:#fff;" data-dl-doc="${doc.id}">${M.I('download', 13)} Download</button>`).join('')}</div>` : ''}
          <div class="list-stack">
            ${pSubs.map((u) => {
              const pill = u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' || u.status === 'Modification Requested' ? 'st-red' : 'st-amber';
              return `
                <div class="list-row" style="background:#fff;flex-wrap:wrap;">
                  <div style="flex:1;min-width:180px;">
                    <strong>Submission ${u.submissionNo || 1}: ${u.title}</strong>
                    <div style="font-size:11.5px;color:var(--text-500);">By ${u.submittedBy} • ${u.date} ${u.time || ''} • ${u.remarks}</div>
                  </div>
                  <span class="status-pill ${pill}">${u.status}</span>
                  <button type="button" class="btn-primary btn-sm" data-view-sub="${u.id}">View Submissions</button>
                </div>`;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <div class="card">
        <div class="card-title-row" style="margin-bottom:8px;">
          <h3 class="card-title">Project Overview & Completion Control</h3>
          <button type="button" id="wsCompleteProjBtn" class="btn-primary btn-sm" ${canComplete ? '' : 'disabled style="opacity:0.5;cursor:not-allowed;"'}>${p.status === 'Completed' ? '✓ Project Completed' : 'Mark Project as Completed'}</button>
        </div>
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;flex-wrap:wrap;">
          ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
          <div style="flex:1;min-width:200px;"><div style="font-size:11.5px;color:var(--text-400);font-weight:700;">${p.id} • ${p.type}</div><div style="font-size:13px;color:var(--text-700);">${p.description}</div><div style="font-size:12px;color:var(--text-500);">📍 ${p.location}</div></div>
        </div>
        ${!canComplete && p.status !== 'Completed' ? `<div style="font-size:12px;color:#b45309;background:#fffbeb;padding:8px 12px;border-radius:10px;">Completion requires: Site Visit (${p.siteVisitStatus}), Documents (${p.docsReceivedStatus}), Admin Design (${p.designStatus}), Customer Approval (${p.customerApprovalStatus}), Full Payment (${pFin.isPaidFull ? 'Paid' : `Due ${S.inr(pFin.remaining)}`}).</div>` : ''}
      </div>

      <div class="card">
        <div class="card-title-row" style="margin-bottom:8px;">
          <h3 class="card-title">Payment Summary & History</h3>
          <button type="button" class="btn-primary btn-sm" data-open-pay="${p.id}">${M.I('plus', 14)} Record Payment</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:12px;">
          <div style="background:#f8fafc;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:var(--text-500);">Total Value</div><strong>${S.inr(pFin.totalValue)}</strong></div>
          <div style="background:#f0fdf4;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:#15803d;">Total Received</div><strong style="color:#15803d;">${S.inr(pFin.received)}</strong></div>
          <div style="background:#fef2f2;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:#b91c1c;">Remaining Due</div><strong style="color:#b91c1c;">${S.inr(pFin.remaining)}</strong></div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table"><thead><tr><th>PAYMENT</th><th>AMOUNT</th><th>DATE</th><th>METHOD / REF</th><th>STATUS</th></tr></thead><tbody>
            ${pFin.txns.map((t, i) => `<tr><td><strong>${t.label || `Payment ${i + 1}`}</strong></td><td><strong>${S.inr(t.amount)}</strong></td><td>${t.date}</td><td>${t.method} ${t.ref ? `• ${t.ref}` : ''}</td><td><span class="status-pill st-green">Received</span></td></tr>`).join('') || '<tr><td colspan="5">No payments recorded yet.</td></tr>'}
          </tbody></table>
        </div>
      </div>

      <div class="card">
        <div class="card-title-row" style="margin-bottom:8px;">
          <h3 class="card-title">Site Designs — Drawing Submissions & Approvals (${pSubs.length})</h3>
        </div>
        ${siteDrawings.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">${siteDrawings.map((doc) => `<button type="button" class="chip" style="border-color:#2563eb;color:#1d4ed8;background:#eff6ff;" data-dl-doc="${doc.id}">${M.I('download', 13)} Download ${doc.name}</button>`).join('')}</div>` : ''}
        <div class="list-stack">
          ${pSubs.map((u) => {
            const pill = u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' || u.status === 'Modification Requested' ? 'st-red' : 'st-amber';
            return `
              <div class="list-row" style="flex-wrap:wrap;">
                <div style="flex:1;min-width:200px;">
                  <strong>Submission ${u.submissionNo || 1}: ${u.title}</strong>
                  <div style="font-size:11.5px;color:var(--text-500);">By ${u.submittedBy} • ${u.date} ${u.time || ''} • ${u.remarks}</div>
                  ${u.adminRemarks ? `<div style="font-size:11.5px;color:#b91c1c;">Feedback: ${u.adminRemarks}</div>` : ''}
                </div>
                <span class="status-pill ${pill}">${u.status}</span>
                <button type="button" class="chip" data-view-sub="${u.id}">Review</button>
              </div>`;
          }).join('') || '<div style="font-size:13px;color:var(--text-500);">No drawing submissions yet.</div>'}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:8px;">Customer Details</h3>
        <p style="font-size:13px;margin:0;"><strong>${cust?.name || 'Client'}</strong> (${cust?.customerCode || ''}) • 📱 ${cust?.phone || ''} • 📧 ${cust?.email || ''}</p>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:8px;">Assigned Team (${emps.length})</h3>
        <div class="list-stack">${emps.map((e) => `<div class="list-row"><strong style="flex:1;">${e.name}</strong><span style="font-size:12px;color:var(--text-500);">${e.designation} • ${e.workMode || 'Office'}</span></div>`).join('') || 'No employees assigned.'}</div>
      </div>

      <div class="card">
        <div class="card-title-row"><h3 class="card-title">Documents & Drawings (${pDocs.length})</h3>
          <div style="display:flex;gap:8px;">
            <button type="button" class="chip" id="wsRaiseDocQueryBtn">${M.I('queries', 14)} Raise Query</button>
            <button type="button" class="btn-primary btn-sm" id="dlCompleteZipBtn">${M.I('download', 14)} Download All</button>
          </div>
        </div>
        <div class="list-stack">${pDocs.map((doc) => `<div class="list-row"><strong style="flex:1;">${doc.name}</strong><span class="status-pill st-blue">${doc.kind}</span><button type="button" class="chip" data-prev-file="${doc.id}">View</button><button type="button" class="chip" data-dl-file="${doc.id}">Download</button></div>`).join('') || 'No documents or drawings yet.'}</div>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:8px;">Site Visits (${pVisits.length})</h3>
        <div class="list-stack">${pVisits.map((v) => `<div class="list-row"><div style="flex:1;"><strong>${v.submittedBy}</strong> • ${v.date} ${v.time}<div style="font-size:12px;color:var(--text-500);">${v.notes}</div></div></div>`).join('') || 'No site visits recorded.'}</div>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:8px;">Communication History (${pComms.length})</h3>
        <div class="list-stack">${pComms.flatMap((q) => (q.messages || []).map((m) => `<div class="list-row"><div style="flex:1;"><strong>${m.senderName}</strong>: ${m.text}</div><span style="font-size:11px;color:var(--text-400);">${m.time}</span></div>`)).join('') || 'No communication history.'}</div>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:8px;">Project History</h3>
        <div class="list-stack">
          ${(p.statusHistory || []).map((h) => `<div class="list-row"><strong style="flex:1;">Status → ${h.status} (${h.by})</strong><span style="font-size:11px;color:var(--text-400);">${h.date}</span></div>`).join('')}
          ${pLogs.map((l) => `<div class="list-row"><span style="flex:1;">${l.text}</span><span style="font-size:11px;color:var(--text-400);">${l.date} ${l.time}</span></div>`).join('')}
        </div>
      </div>`;
  }

  async function updateProjectStatus(p, newStatus, byName, note) {
    const updates = { status: newStatus };
    if (newStatus === 'Completed') updates.progress = 100;
    await window.sb.from('projects').update(updates).eq('id', p.id);
    await window.sb.from('project_history').insert({
      project_id: p.id, status: newStatus, changed_by: byName, note: note || `Status changed to ${newStatus}`,
    });
    for (const eid of (p.employeeIds || [])) await S.notify('employee', eid, `Project ${newStatus}`, `${p.title} is now ${newStatus}.`);
    for (const cid of (p.customerIds || [])) await S.notify('customer', cid, `Project ${newStatus}`, `${p.title} is now ${newStatus}.`);
    await S.logActivity(`Project ${p.title} status changed to ${newStatus}`, p.id);
  }

  function bindAdminEvents(render) {
    const st = S.state;
    const d = st.data;
    if (document.getElementById('dashRangeSelect')) document.getElementById('dashRangeSelect').onchange = (e) => { st.dashRange = e.target.value; render(); };
    document.querySelectorAll('[data-dash-range]').forEach((el) => { el.onclick = () => { st.dashRange = el.dataset.dashRange; render(); }; });
    document.querySelectorAll('[data-open-project]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.openProject; st.page = 'projectDetail'; render(); }; });
    document.querySelectorAll('[data-view-docs-ws]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.viewDocsWs; st.page = 'projectDocsWorkspace'; render(); }; });
    document.querySelectorAll('[data-pf]').forEach((el) => { el.onclick = () => { st.allProjectsFilter = el.dataset.pf; render(); }; });
    document.querySelectorAll('[data-pview]').forEach((el) => { el.onclick = () => { st.projViewMode = el.dataset.pview; render(); }; });
    document.querySelectorAll('[data-drag-proj]').forEach((el) => {
      el.ondragstart = (e) => { e.dataTransfer?.setData('text/plain', el.dataset.dragProj); };
    });
    document.querySelectorAll('[data-drop-stage]').forEach((col) => {
      col.ondragover = (e) => { e.preventDefault(); };
      col.ondrop = async (e) => {
        e.preventDefault();
        const pid = e.dataTransfer?.getData('text/plain');
        const idx = Number(col.dataset.dropStage);
        if (!pid || Number.isNaN(idx)) return;
        const p = d.projects.find((x) => x.id === pid);
        if (!p) return;
        const newProgress = Math.round(((idx + 1) / S.APPROVAL_STAGES.length) * 100);
        const updates = { approval_stage_index: idx, progress: newProgress };
        if (idx === 5) updates.status = 'Completed';
        try {
          const { error } = await window.sb.from('projects').update(updates).eq('id', p.id);
          if (error) throw error;
          await S.logActivity(`Moved ${p.title} to ${S.APPROVAL_STAGES[idx]}`, p.id);
          await S.loadAllData();
          S.toast(`Moved to ${S.APPROVAL_STAGES[idx]}`);
          render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });
    document.querySelectorAll('[data-open-pay]').forEach((el) => { el.onclick = () => { st.modal = { type: 'updatePayment', projectId: el.dataset.openPay }; render(); }; });
    const updateRemDue = () => {
      const v = Number(document.getElementById('cpVal')?.value || 0);
      const a = Number(document.getElementById('cpAdv')?.value || 0);
      if (document.getElementById('cpRemDue')) document.getElementById('cpRemDue').value = Math.max(0, v - a);
    };
    if (document.getElementById('cpVal')) document.getElementById('cpVal').oninput = updateRemDue;
    if (document.getElementById('cpAdv')) document.getElementById('cpAdv').oninput = updateRemDue;
    if (document.getElementById('projSearchInp')) document.getElementById('projSearchInp').oninput = (e) => { st.projectSearch = e.target.value; render(); };
    if (document.getElementById('empSearchInp')) document.getElementById('empSearchInp').oninput = (e) => { st.empSearch = e.target.value; render(); };
    if (document.getElementById('custSearchInp')) document.getElementById('custSearchInp').oninput = (e) => { st.customerSearch = e.target.value; render(); };
    document.querySelectorAll('[data-cflt]').forEach((el) => { el.onclick = () => { st.customerFilter = el.dataset.cflt; render(); }; });

    if (document.getElementById('docSearchInp')) document.getElementById('docSearchInp').oninput = (e) => { st.docSearch = e.target.value; render(); };
    if (document.getElementById('docStatusSelect')) document.getElementById('docStatusSelect').onchange = (e) => { st.docStatusFilter = e.target.value; render(); };
    if (document.getElementById('appSearchInp')) document.getElementById('appSearchInp').oninput = (e) => { st.approvalSearch = e.target.value; render(); };
    if (document.getElementById('appFilterSelect')) document.getElementById('appFilterSelect').onchange = (e) => { st.approvalFilter = e.target.value; render(); };
    document.querySelectorAll('[data-view-sub]').forEach((el) => { el.onclick = () => { st.selectedSubmissionId = el.dataset.viewSub; st.page = 'submissionDetail'; render(); }; });

    const handleSubmissionDecision = async (decision) => {
      const u = d.updateApprovals.find((x) => x.id === st.selectedSubmissionId);
      if (!u) return;
      const note = (document.getElementById('subReviewNote')?.value || '').trim();
      if ((decision === 'Rejected' || decision === 'Modification Requested') && !note) {
        return S.toast(`Please enter a ${decision === 'Rejected' ? 'rejection reason' : 'modification instruction'}.`);
      }
      try {
        const { error } = await window.sb.from('task_submissions').update({
          status: decision,
          customer_visible: decision === 'Approved',
          reviewer_id: st.userId,
          reviewer_name: st.currentUser?.name || 'Administrator',
          reviewed_at: new Date().toISOString(),
          feedback: note || 'Approved by Administrator',
        }).eq('id', u.id);
        if (error) throw error;
        if (u.submissionType !== 'Stage Approval') {
          await window.sb.from('projects').update({
            design_status: decision === 'Approved' ? 'Approved' : decision === 'Rejected' ? 'Rejected' : 'Revision Required',
            approval_stage_index: decision === 'Approved' ? 4 : 3,
            progress: decision === 'Approved' ? 80 : 60,
          }).eq('id', u.projectId);
        }
        if (decision === 'Approved') {
          for (const sp of (u.attachedFiles || [])) {
            await window.sb.from('documents').update({ customer_visible: true }).eq('storage_path', sp);
          }
          const pr = d.projects.find((p) => p.id === u.projectId);
          for (const cid of (pr?.customerIds || [])) {
            await S.notify('customer', cid, 'Approved Designs Ready', `${u.title} has been approved by Admin and is ready for your review.`);
          }
        }
        if (error) throw error;
        await window.sb.from('task_reviews').insert({
          submission_id: u.id,
          reviewer_id: st.userId,
          reviewer_name: st.currentUser?.name || 'Administrator',
          decision,
          comment: note || 'Approved',
        });
        await S.notify(u.submittedByRole || 'employee', u.submitterId, `Submission ${decision}`, `${u.title}: ${note || 'Approved'}`);
        await S.logActivity(`Submission "${u.title}" marked ${decision}`, u.projectId);
        await S.loadAllData();
        S.toast(`Submission ${decision}!`);
        render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
      }
    };
    if (document.getElementById('subApproveBtn')) document.getElementById('subApproveBtn').onclick = () => handleSubmissionDecision('Approved');
    if (document.getElementById('subRejectBtn')) document.getElementById('subRejectBtn').onclick = () => handleSubmissionDecision('Rejected');
    if (document.getElementById('subModBtn')) document.getElementById('subModBtn').onclick = () => handleSubmissionDecision('Modification Requested');

    if (document.getElementById('cpEmpFilterInp')) document.getElementById('cpEmpFilterInp').oninput = (e) => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('.cp-emp-item').forEach((el) => { el.style.display = el.dataset.empLabel.includes(q) ? '' : 'none'; });
    };

    const saveCpDraft = () => {
      if (document.getElementById('cpFullName')) st.cpDraftTitle = document.getElementById('cpFullName').value;
      if (document.getElementById('cpAddress')) st.cpDraftAddr = document.getElementById('cpAddress').value;
      if (document.getElementById('cpScope')) st.cpDraftScope = document.getElementById('cpScope').value;
      if (document.getElementById('cpVal')) st.cpDraftVal = document.getElementById('cpVal').value;
      if (st.cpClientMode !== 'existing') {
        if (document.getElementById('cpClientName')) st.cpDraftCName = document.getElementById('cpClientName').value;
        if (document.getElementById('cpClientEmail')) st.cpDraftCEmail = document.getElementById('cpClientEmail').value;
        if (document.getElementById('cpClientMobile')) st.cpDraftCPhone = document.getElementById('cpClientMobile').value;
        if (document.getElementById('cpClientCompany')) st.cpDraftCCompany = document.getElementById('cpClientCompany').value;
        if (document.getElementById('cpClientAddr')) st.cpDraftCAddr = document.getElementById('cpClientAddr').value;
        if (document.getElementById('cpClientPwd')) st.cpDraftCPwd = document.getElementById('cpClientPwd').value;
      }
    };
    if (document.getElementById('cpGenPwdBtn')) document.getElementById('cpGenPwdBtn').onclick = () => {
      const pwd = S.generatePassword(10);
      st.cpDraftCPwd = pwd;
      const inp = document.getElementById('cpClientPwd');
      if (inp) inp.value = pwd;
    };
    if (document.getElementById('cpModeNewBtn')) document.getElementById('cpModeNewBtn').onclick = () => {
      saveCpDraft(); st.cpClientMode = 'new'; st.cpSelectedCustomerId = null; render();
    };
    if (document.getElementById('cpModeExistBtn')) document.getElementById('cpModeExistBtn').onclick = () => {
      saveCpDraft(); st.cpClientMode = 'existing'; render();
    };
    if (document.getElementById('cpExistClientSearch')) document.getElementById('cpExistClientSearch').oninput = (e) => {
      saveCpDraft(); st.cpClientSearch = e.target.value; render();
      const inp = document.getElementById('cpExistClientSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    };
    document.querySelectorAll('[data-pick-existing-client]').forEach((el) => {
      el.onclick = () => {
        saveCpDraft();
        st.cpSelectedCustomerId = el.dataset.pickExistingClient;
        S.toast('Existing client selected & populated!');
        render();
      };
    });

    if (document.getElementById('cpSubmitFullBtn')) document.getElementById('cpSubmitFullBtn').onclick = async () => {
      if (st.submittingProject) return;
      const title = document.getElementById('cpFullName').value.trim();
      const addr = document.getElementById('cpAddress').value.trim();
      const scope = document.getElementById('cpScope').value.trim();
      const cName = document.getElementById('cpClientName').value.trim();
      const cEmail = document.getElementById('cpClientEmail').value.trim();
      const cPhone = document.getElementById('cpClientMobile').value.trim();
      const cCompany = (document.getElementById('cpClientCompany')?.value || '').trim();
      const cAddr = (document.getElementById('cpClientAddr')?.value || '').trim();
      const cPwd = (document.getElementById('cpClientPwd')?.value || '').trim();
      const val = Number(document.getElementById('cpVal').value || 0);
      const adv = Number(document.getElementById('cpAdv')?.value || 0);

      if (st.cpClientMode === 'existing' && !st.cpSelectedCustomerId) {
        return S.toast('Please select an existing client from the list or switch to New Client.');
      }
      if (!title || !addr || !cName || !cPhone || !cEmail) return S.toast('Please fill Project Name, Address, Client Name, Email and Mobile Number');
      if (val <= 0) return S.toast('Please enter Total Project Value');
      if (adv < 0 || adv > val) return S.toast('Advance Received cannot be negative or exceed Total Project Value');
      if (!S.validateEmail(cEmail)) return S.toast('Please enter a valid Client Email Address');
      if (!S.validateMobile(cPhone)) return S.toast('Please enter a valid 10-15 digit Client Mobile Number');
      if (d.projects.some((p) => p.title.toLowerCase() === title.toLowerCase() && p.location.toLowerCase() === addr.toLowerCase())) {
        return S.toast('Duplicate project detected with same name and address.');
      }

      const btn = document.getElementById('cpSubmitFullBtn');
      st.submittingProject = true;
      btn.disabled = true;
      btn.textContent = 'Saving to Supabase...';
      try {
        let customerId = st.cpClientMode === 'existing' ? st.cpSelectedCustomerId : null;
        if (!customerId) {
          const existingCust = d.users.find((u) => u.role === 'customer' && (u.phone === cPhone || u.email.toLowerCase() === cEmail.toLowerCase()));
          if (existingCust) {
            customerId = existingCust.id;
          } else {
            const otherUser = d.users.find((u) => u.email.toLowerCase() === cEmail.toLowerCase());
            if (otherUser) throw new Error(`Email ${cEmail} is already registered as ${otherUser.role}. Use a different client email.`);
            if (!cPwd || cPwd.length < 6) throw new Error('Please enter a Customer Login Password (min 6 characters) or click Generate.');
            const authRes = await S.callAdminUserApi({
              action: 'create', email: cEmail, password: cPwd,
              name: cName, phone: cPhone, role: 'customer',
            });
            const custCode = `CUST-${101 + d.users.filter((u) => u.role === 'customer').length}`;
            const { data: newCust, error: cErr } = await window.sb.from('customers').upsert({
              profile_id: authRes.userId, customer_code: custCode, name: cName,
              company: cCompany || cName, email: cEmail, phone: cPhone, address: cAddr || addr, details: '',
            }, { onConflict: 'profile_id' }).select().single();
            if (cErr) throw cErr;
            customerId = newCust.id;
            S.saveSessionPwd(customerId, cPwd);
          }
        }

        const pid = `PRJ-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
        const isPaidZero = adv >= val;
        const { error: pErr } = await window.sb.from('projects').insert({
          id: pid, title, address: addr, description: scope || title, scope,
          project_type: 'Residential', value: val, advance_received: adv, status: isPaidZero ? 'Completed' : 'Ongoing',
          approval_stage_index: isPaidZero ? 5 : 1, progress: isPaidZero ? 100 : 17, site_visit_status: 'Pending',
          docs_received_status: 'Pending', design_status: 'Pending', customer_approval_status: 'Pending',
          start_date: new Date().toISOString().slice(0, 10),
          completed_at: isPaidZero ? new Date().toISOString() : null,
          created_by: st.userId,
        });
        if (pErr) throw pErr;

        if (adv > 0) {
          await window.sb.from('payments').insert({
            project_id: pid, customer_id: customerId,
            invoice_no: `INV-${Date.now().toString().slice(-6)}`,
            payment_label: 'Advance Payment',
            amount: adv, payment_method: 'Advance',
            transaction_ref: `ADV-${Date.now().toString().slice(-6)}`,
            remarks: 'Initial advance received on project creation',
            status: 'Paid',
          });
        }

        await window.sb.from('project_customers').insert({ project_id: pid, customer_id: customerId });
        const empIds = Array.from(document.querySelectorAll('.cp-emp-chk:checked')).map((x) => x.value);
        if (empIds.length) {
          await window.sb.from('project_assignments').insert(empIds.map((eid) => ({ project_id: pid, employee_id: eid })));
        }
        await window.sb.from('project_history').insert({ project_id: pid, status: 'Deal Won (Completed)', changed_by: st.currentUser?.name || 'Admin', note: 'Project created — Deal Won completed automatically' });
        await S.logActivity(`Created project ${title} (${pid})`, pid);
        await S.loadAllData();
        st.cpClientMode = 'new';
        st.cpSelectedCustomerId = null;
        st.cpClientSearch = '';
        st.cpDraftTitle = ''; st.cpDraftAddr = ''; st.cpDraftScope = ''; st.cpDraftVal = '';
        st.cpDraftCName = ''; st.cpDraftCEmail = ''; st.cpDraftCPhone = ''; st.cpDraftCCompany = ''; st.cpDraftCAddr = ''; st.cpDraftCPwd = '';
        st.selectedProjectId = pid;
        S.toast(`Project ${pid} saved in Supabase!`);
        st.page = 'projectDetail';
        render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false;
        btn.textContent = 'Create Project';
      } finally {
        st.submittingProject = false;
      }
    };

    const persistProjectStatus = async (p, newStatus, note) => {
      try {
        const { error } = await window.sb.from('projects').update({ status: newStatus, progress: newStatus === 'Completed' ? 100 : p.progress }).eq('id', p.id);
        if (error) throw error;
        await window.sb.from('project_history').insert({ project_id: p.id, status: newStatus, changed_by: st.currentUser?.name || 'Admin', note });
        await S.logActivity(`Updated ${p.title} status to ${newStatus}`, p.id);
        await S.loadAllData();
        S.toast(`Status updated to ${newStatus}`);
        render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
      }
    };

    if (document.getElementById('wsStatusSelect')) document.getElementById('wsStatusSelect').onchange = (e) => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId);
      if (p) persistProjectStatus(p, e.target.value, `Status changed to ${e.target.value}`);
    };
    if (document.getElementById('holdProjBtn')) document.getElementById('holdProjBtn').onclick = () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId);
      if (p) persistProjectStatus(p, 'On Hold', 'Put On Hold by Admin');
    };
    if (document.getElementById('resumeProjBtn')) document.getElementById('resumeProjBtn').onclick = () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId);
      if (p) persistProjectStatus(p, 'Ongoing', 'Resumed by Admin');
    };

    document.querySelectorAll('[data-open-cust-page]').forEach((el) => { el.onclick = () => { st.selectedCustomerId = el.dataset.openCustPage; st.waRecipientPhone = ''; st.page = 'customerDetail'; render(); }; });
    document.querySelectorAll('[data-cust-new-proj]').forEach((el) => {
      el.onclick = () => {
        st.cpClientMode = 'existing';
        st.cpSelectedCustomerId = el.dataset.custNewProj;
        st.page = 'createProject';
        render();
      };
    });
    document.querySelectorAll('[data-toggle-cust-status]').forEach((el) => {
      el.onclick = async (ev) => {
        ev.stopPropagation();
        const cust = d.users.find((u) => u.id === el.dataset.toggleCustStatus);
        if (!cust) return;
        const nextStatus = cust.status === 'Active' ? 'Inactive' : 'Active';
        try {
          const { error } = await window.sb.from('customers').update({ status: nextStatus }).eq('id', cust.id);
          if (error) throw error;
          if (cust.profileId) await window.sb.from('profiles').update({ status: nextStatus }).eq('id', cust.profileId);
          await S.loadAllData(); S.toast(`${cust.name} is now ${nextStatus}`); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });
    if (document.getElementById('custAssignProjBtn')) document.getElementById('custAssignProjBtn').onclick = async () => {
      const custId = st.selectedCustomerId;
      if (!custId) return;
      const selectedProjIds = Array.from(document.querySelectorAll('.cust-assign-proj-chk:checked')).map((x) => x.value);
      const btn = document.getElementById('custAssignProjBtn');
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        await window.sb.from('project_customers').delete().eq('customer_id', custId);
        if (selectedProjIds.length) {
          const { error } = await window.sb.from('project_customers').insert(selectedProjIds.map((pid) => ({ project_id: pid, customer_id: custId })));
          if (error) throw error;
        }
        await S.notify('customer', custId, 'Projects Updated', `${selectedProjIds.length} project(s) assigned to your account.`);
        await S.loadAllData();
        S.toast('Assigned projects saved & synced to Customer Panel!');
        render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false; btn.textContent = 'Save Assigned Projects';
      }
    };
    document.querySelectorAll('[data-open-emp-page]').forEach((el) => { el.onclick = () => { st.selectedEmployeeId = el.dataset.openEmpPage; st.waRecipientPhone = ''; st.page = 'employeeDetail'; render(); }; });

    if (document.getElementById('acSaveBtn')) document.getElementById('acSaveBtn').onclick = async () => {
      const name = document.getElementById('acName').value.trim();
      const phone = document.getElementById('acPhone').value.trim();
      const email = document.getElementById('acEmail').value.trim();
      if (!name || !phone || !email) return S.toast('Enter customer name, email and mobile number');
      if (!S.validateEmail(email)) return S.toast('Please enter a valid Customer Email Address');
      if (!S.validateMobile(phone)) return S.toast('Please enter a valid 10-15 digit Mobile Number');
      const existing = d.users.find((u) => u.email.toLowerCase() === email.toLowerCase() || (u.role === 'customer' && u.phone === phone));
      if (existing) {
        if (existing.role === 'customer') {
          S.toast('Customer already exists! Opening existing profile.');
          st.selectedCustomerId = existing.id; st.page = 'customerDetail'; render();
          return;
        }
        return S.toast(`Email ${email} is already registered as ${existing.role}. Use a different email.`);
      }
      const btn = document.getElementById('acSaveBtn');
      btn.disabled = true; btn.textContent = 'Creating Customer...';
      try {
        const authRes = await S.callAdminUserApi({
          action: 'create', email, password: S.generatePassword(12), name, phone, role: 'customer',
        });
        const custCode = `CUST-${101 + d.users.filter((u) => u.role === 'customer').length}`;
        const { data: newCust, error } = await window.sb.from('customers').upsert({
          profile_id: authRes.userId, customer_code: custCode, name,
          company: document.getElementById('acCompany').value.trim() || name,
          email, phone, address: document.getElementById('acAddr').value.trim(),
        }, { onConflict: 'profile_id' }).select().single();
        if (error) throw error;
        await S.loadAllData();
        st.selectedCustomerId = newCust.id;
        st.waRecipientPhone = phone;
        st.lastSetupLink = authRes.setupLink;
        S.toast('Customer created in Supabase!');
        st.page = 'customerDetail';
        render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false; btn.textContent = 'Create Customer & Open Credentials';
      }
    };

    if (document.getElementById('aeSaveBtn')) document.getElementById('aeSaveBtn').onclick = async () => {
      const name = document.getElementById('aeName').value.trim();
      const empCode = document.getElementById('aeCode').value.trim();
      const designation = document.getElementById('aeDesig').value.trim();
      const phone = document.getElementById('aePhone').value.trim();
      const email = document.getElementById('aeEmail').value.trim();
      const pwd = document.getElementById('aePwd').value.trim();
      if (!name || !empCode || !designation || !phone || !email || pwd.length < 6) {
        return S.toast('Enter Full Name, Employee ID, Designation, Email, Mobile and Password (min 6 chars)');
      }
      if (!S.validateEmail(email)) return S.toast('Please enter a valid Employee Email Address');
      if (!S.validateMobile(phone)) return S.toast('Please enter a valid 10-15 digit Mobile Number');
      const existingEmp = d.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existingEmp) return S.toast(`Email ${email} is already registered (${existingEmp.role}). Use a different email.`);
      const workMode = document.getElementById('aeMode').value;
      const btn = document.getElementById('aeSaveBtn');
      btn.disabled = true; btn.textContent = 'Creating Employee...';
      try {
        const authRes = await S.callAdminUserApi({
          action: 'create', email, password: pwd, name, phone, role: 'employee', workMode,
        });
        const { data: newEmp, error } = await window.sb.from('employees').insert({
          profile_id: authRes.userId, emp_code: empCode,
          name, email, phone, designation, role_title: designation,
          work_mode: workMode, status: document.getElementById('aeStatus').value,
        }).select().single();
        if (error) throw error;
        await S.loadAllData();
        S.saveSessionPwd(newEmp.id, pwd);
        st.selectedEmployeeId = newEmp.id;
        st.waRecipientPhone = phone;
        st.lastSetupLink = authRes.setupLink;
        S.toast('Employee created in Supabase!');
        st.page = 'employeeDetail';
        render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false; btn.textContent = 'Create Employee & Open Credentials';
      }
    };

    const targetUser = st.page === 'customerDetail' ? d.users.find((u) => u.id === st.selectedCustomerId) : st.page === 'employeeDetail' ? d.users.find((u) => u.id === st.selectedEmployeeId) : null;
    if (targetUser) {
      if (document.getElementById('credSetBtn')) document.getElementById('credSetBtn').onclick = async () => {
        const pw = document.getElementById('credPwdInp').value.trim();
        if (pw.length < 6) return S.toast('Password must be at least 6 characters');
        try {
          await S.callAdminUserApi({ action: 'reset_password', userId: targetUser.profileId, newPassword: pw });
          S.saveSessionPwd(targetUser.id, pw);
          S.toast(`Password updated in Supabase Auth for ${targetUser.name}!`);
        } catch (err) {
          S.toast(`Error: ${err.message}`);
        }
      };
      if (document.getElementById('waRecipInp')) document.getElementById('waRecipInp').oninput = (e) => { st.waRecipientPhone = e.target.value; };
      if (document.getElementById('shareWaBtn')) document.getElementById('shareWaBtn').onclick = () => {
        const rawPhone = (document.getElementById('waRecipInp').value || targetUser.phone || '').replace(/\D/g, '');
        if (!rawPhone) return S.toast('Enter a valid WhatsApp recipient number');
        const waPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
        let pwdToShare = document.getElementById('credPwdInp')?.value.trim() || S.getSessionPwd(targetUser.id) || '';
        if (!pwdToShare) {
          const entered = window.prompt(`Enter Login Password for ${targetUser.name} to include in WhatsApp:`, '');
          if (entered && entered.trim()) {
            pwdToShare = entered.trim();
            S.saveSessionPwd(targetUser.id, pwdToShare);
            if (document.getElementById('credPwdInp')) document.getElementById('credPwdInp').value = pwdToShare;
          }
        }
        const msg = encodeURIComponent(S.buildWhatsAppMessage(targetUser, pwdToShare));
        window.open(`https://wa.me/${waPhone}?text=${msg}`, '_blank');
      };
    }

    if (document.getElementById('dlAllDocsBtn')) document.getElementById('dlAllDocsBtn').onclick = () => downloadProjectZip(st.selectedProjectId, 'docs', d.users.find((u) => u.id === st.userId));
    if (document.getElementById('dlAllDrwsBtn')) document.getElementById('dlAllDrwsBtn').onclick = () => downloadProjectZip(st.selectedProjectId, 'drws', d.users.find((u) => u.id === st.userId));
    if (document.getElementById('dlCompleteZipBtn')) document.getElementById('dlCompleteZipBtn').onclick = () => downloadProjectZip(st.selectedProjectId, 'all', d.users.find((u) => u.id === st.userId));
    document.querySelectorAll('[data-prev-file]').forEach((el) => {
      el.onclick = async () => {
        const doc = d.documents.find((x) => x.id === el.dataset.prevFile);
        let signedUrl = '';
        if (doc?.storagePath) {
          const { data } = await window.sb.storage.from('sanctions-files').createSignedUrl(doc.storagePath, 180).catch(() => ({ data: null }));
          signedUrl = data?.signedUrl || '';
        }
        st.modal = { type: 'previewDoc', docId: el.dataset.prevFile, signedUrl };
        render();
      };
    });
    document.querySelectorAll('[data-toggle-doc-vis]').forEach((el) => {
      el.onclick = async () => {
        const doc = d.documents.find((x) => x.id === el.dataset.toggleDocVis);
        if (!doc) return;
        try {
          const nextVis = !doc.customerVisible;
          const { error } = await window.sb.from('documents').update({ customer_visible: nextVis }).eq('id', doc.id);
          if (error) throw error;
          await S.loadAllData(); S.toast(nextVis ? 'Visible to Customer' : 'Hidden from Customer'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });
    document.querySelectorAll('[data-del-doc]').forEach((el) => {
      el.onclick = async () => {
        const doc = d.documents.find((x) => x.id === el.dataset.delDoc);
        if (!doc || !window.confirm(`Delete "${doc.name}" permanently?`)) return;
        try {
          if (doc.storagePath) await window.sb.storage.from('sanctions-files').remove([doc.storagePath]).catch(() => {});
          const { error } = await window.sb.from('documents').delete().eq('id', doc.id);
          if (error) throw error;
          await S.loadAllData(); S.toast('File deleted'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });
    document.querySelectorAll('[data-dl-file]').forEach((el) => {
      el.onclick = async () => {
        const doc = d.documents.find((x) => x.id === el.dataset.dlFile || x.name === el.dataset.dlFile);
        if (doc?.storagePath) {
          try { await S.downloadStorageFile(doc.storagePath, doc.name); return; } catch (err) { S.toast(`Download error: ${err.message}`); return; }
        }
        S.downloadTextFile(el.dataset.dlFile, `Sanctions File: ${el.dataset.dlFile}`);
      };
    });

    if (document.getElementById('connectGmeetBtn')) document.getElementById('connectGmeetBtn').onclick = async () => {
      try {
        const res = await S.callGoogleMeetApi({ action: 'auth_url', redirectUri: window.location.origin });
        if (res?.url) window.location.href = res.url;
      } catch (err) { S.toast(`Google Meet Setup: ${err.message}`); }
    };
    if (document.getElementById('wsCompleteProjBtn')) document.getElementById('wsCompleteProjBtn').onclick = async () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId);
      if (!p) return;
      try {
        const { error } = await window.sb.from('projects').update({
          status: 'Completed', approval_stage_index: 5, progress: 100, completed_at: new Date().toISOString(),
        }).eq('id', p.id);
        if (error) throw error;
        await window.sb.from('project_history').insert({ project_id: p.id, status: 'Completed', changed_by: st.currentUser?.name || 'Admin', note: 'All stages & full payment verified' });
        await S.logActivity(`Finalized project completion for ${p.title}`, p.id);
        for (const cid of (p.customerIds || [])) await S.notify('customer', cid, 'Project Completed', `${p.title} is now marked Completed.`);
        for (const eid of (p.employeeIds || [])) await S.notify('employee', eid, 'Project Completed', `${p.title} is now marked Completed.`);
        await S.loadAllData(); S.toast('Project marked as Completed!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('wsRaiseDocQueryBtn')) document.getElementById('wsRaiseDocQueryBtn').onclick = async () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId);
      if (!p) return;
      const msg = window.prompt('Enter document query / missing document request for customer:');
      if (!msg || !msg.trim()) return;
      try {
        const { error } = await window.sb.from('communications').insert({
          project_id: p.id, sender_id: st.userId, sender_name: st.currentUser?.name || 'Administrator',
          sender_role: 'admin', subject: 'Document Query / Modification Request', message: msg.trim(), status: 'Open',
        });
        if (error) throw error;
        for (const cid of (p.customerIds || [])) await S.notify('customer', cid, 'Document Query', `${p.title}: ${msg.trim()}`);
        await S.loadAllData(); S.toast('Query sent to customer!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };

    document.querySelectorAll('[data-mflt]').forEach((el) => { el.onclick = () => { st.meetingFilter = el.dataset.mflt; render(); }; });
    document.querySelectorAll('[data-mtg-cancel]').forEach((el) => {
      el.onclick = async () => {
        try {
          const { error } = await window.sb.from('meetings').update({ status: 'Cancelled' }).eq('id', el.dataset.mtgCancel);
          if (error) throw error;
          await S.loadAllData(); S.toast('Meeting cancelled'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });
    document.querySelectorAll('[data-upd-proj-stage]').forEach((el) => {
      el.onchange = async () => {
        const p = d.projects.find((x) => x.id === el.dataset.updProjStage);
        if (!p) return;
        const idx = Number(el.value);
        const newProgress = Math.round(((idx + 1) / S.APPROVAL_STAGES.length) * 100);
        const updates = { approval_stage_index: idx, progress: newProgress };
        if (idx === S.APPROVAL_STAGES.length - 1) updates.status = 'Completed';
        try {
          const { error } = await window.sb.from('projects').update(updates).eq('id', p.id);
          if (error) throw error;
          await S.logActivity(`Updated approval stage to ${S.APPROVAL_STAGES[idx]}`, p.id);
          await S.loadAllData();
          S.toast(`Stage updated to ${S.APPROVAL_STAGES[idx]}`); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });
    document.querySelectorAll('[data-af]').forEach((el) => { el.onclick = () => { st.approvalFilter = el.dataset.af; render(); }; });
    document.querySelectorAll('[data-open-review]').forEach((el) => { el.onclick = () => { st.modal = { type: 'reviewUpdate', updateId: el.dataset.openReview }; render(); }; });
    if (document.getElementById('attDateFlt')) document.getElementById('attDateFlt').onchange = (e) => { st.attDateFilter = e.target.value; render(); };
    if (document.getElementById('attEmpFlt')) document.getElementById('attEmpFlt').onchange = (e) => { st.attEmpFilter = e.target.value; render(); };
    if (document.getElementById('attModeFlt')) document.getElementById('attModeFlt').onchange = (e) => { st.attModeFilter = e.target.value; render(); };
    if (document.getElementById('attClearFlt')) document.getElementById('attClearFlt').onclick = () => { st.attDateFilter = ''; st.attEmpFilter = 'All'; st.attModeFilter = 'All'; render(); };
    document.querySelectorAll('[data-view-inv]').forEach((el) => { el.onclick = () => { st.modal = { type: 'invoice', paymentId: el.dataset.viewInv }; render(); }; });
    document.querySelectorAll('[data-pick-q]').forEach((el) => { el.onclick = () => { st.selectedQueryId = el.dataset.pickQ; render(); }; });
    document.querySelectorAll('[data-resolve-q]').forEach((el) => {
      el.onclick = async () => {
        try {
          const { error } = await window.sb.from('communications').update({ status: 'Resolved' }).eq('id', el.dataset.resolveQ);
          if (error) throw error;
          await S.loadAllData(); S.toast('Query marked resolved'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });
    if (document.getElementById('admChatSend')) document.getElementById('admChatSend').onclick = async () => {
      const q = d.queries.find((x) => x.id === st.selectedQueryId);
      const txt = document.getElementById('admChatInp').value.trim();
      if (!q || !txt) return;
      try {
        const { error } = await window.sb.from('communications').insert({
          project_id: q.projectId, sender_id: st.userId, sender_name: st.currentUser?.name || 'Administrator',
          sender_role: 'admin', subject: q.title, message: txt, status: q.status || 'Open',
        });
        if (error) throw error;
        await S.notify('customer', q.raisedById, 'Admin Replied', `${q.title}: ${txt}`);
        await S.loadAllData(); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('openEditProjBtn')) document.getElementById('openEditProjBtn').onclick = () => { st.page = 'editProject'; render(); };
    if (document.getElementById('epSaveBtn')) document.getElementById('epSaveBtn').onclick = async () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId);
      if (!p) return;
      const title = document.getElementById('epTitle').value.trim();
      const addr = document.getElementById('epAddr').value.trim();
      const scope = document.getElementById('epScope').value.trim();
      const val = Number(document.getElementById('epVal').value || 0);
      const status = document.getElementById('epStatus').value;
      if (!title || !addr) return S.toast('Project Name and Address are required');
      const btn = document.getElementById('epSaveBtn');
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        const { error } = await window.sb.from('projects').update({
          title, address: addr, description: scope || title, scope, value: val, status,
        }).eq('id', p.id);
        if (error) throw error;
        const empIds = Array.from(document.querySelectorAll('.ep-emp-chk:checked')).map((x) => x.value);
        await window.sb.from('project_assignments').delete().eq('project_id', p.id);
        if (empIds.length) {
          await window.sb.from('project_assignments').insert(empIds.map((eid) => ({ project_id: p.id, employee_id: eid })));
        }
        await S.logActivity(`Updated project ${title} (${p.id})`, p.id);
        await S.loadAllData();
        S.toast('Project updated in Supabase!');
        st.page = 'projectDetail'; render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false; btn.textContent = 'Save Project Changes';
      }
    };

    if (document.getElementById('openEditEmpBtn')) document.getElementById('openEditEmpBtn').onclick = () => { st.page = 'editEmployee'; render(); };
    document.querySelectorAll('[data-toggle-emp-status]').forEach((el) => {
      el.onclick = async (ev) => {
        ev.stopPropagation();
        const emp = d.users.find((u) => u.id === el.dataset.toggleEmpStatus);
        if (!emp) return;
        const nextStatus = emp.status === 'Active' ? 'Inactive' : 'Active';
        try {
          const { error } = await window.sb.from('employees').update({ status: nextStatus }).eq('id', emp.id);
          if (error) throw error;
          if (emp.profileId) {
            await window.sb.from('profiles').update({ status: nextStatus }).eq('id', emp.profileId);
          }
          await S.logActivity(`Changed ${emp.name} status to ${nextStatus}`);
          await S.loadAllData();
          S.toast(`${emp.name} is now ${nextStatus}`);
          render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });
    if (document.getElementById('eeSaveBtn')) document.getElementById('eeSaveBtn').onclick = async () => {
      const e = d.users.find((u) => u.id === st.selectedEmployeeId);
      if (!e) return;
      const name = document.getElementById('eeName').value.trim();
      const empCode = document.getElementById('eeCode').value.trim();
      const designation = document.getElementById('eeDesig').value.trim();
      const phone = document.getElementById('eePhone').value.trim();
      const workMode = document.getElementById('eeMode').value;
      const status = document.getElementById('eeStatus').value;
      if (!name || !empCode || !designation || !S.validateMobile(phone)) {
        return S.toast('Enter valid Full Name, Employee ID, Designation and Mobile Number');
      }
      const btn = document.getElementById('eeSaveBtn');
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        const { error } = await window.sb.from('employees').update({
          name, emp_code: empCode, designation, role_title: designation, phone, work_mode: workMode, status,
        }).eq('id', e.id);
        if (error) throw error;
        if (e.profileId) {
          await window.sb.from('profiles').update({ name, phone, work_mode: workMode, status }).eq('id', e.profileId);
        }
        await S.loadAllData();
        S.toast('Employee updated in Supabase!');
        st.page = 'employeeDetail'; render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false; btn.textContent = 'Save Employee Changes';
      }
    };
    if (document.getElementById('delEmpBtn')) document.getElementById('delEmpBtn').onclick = async () => {
      const e = d.users.find((u) => u.id === st.selectedEmployeeId);
      if (!e) return;
      if (!window.confirm(`Delete employee ${e.name} (${e.empCode}) permanently?`)) return;
      try {
        const { error } = await window.sb.from('employees').delete().eq('id', e.id);
        if (error) throw error;
        if (e.profileId) await S.callAdminUserApi({ action: 'delete', userId: e.profileId }).catch(() => {});
        await S.loadAllData();
        S.toast('Employee deleted');
        st.page = 'employees'; render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };

    document.querySelectorAll('[data-exp-approve]').forEach((el) => {
      el.onclick = async () => {
        const ex = (d.expenses || []).find((x) => x.id === el.dataset.expApprove);
        if (!ex) return;
        try {
          const { error } = await window.sb.from('expenses').update({
            status: 'Approved', reviewed_by: st.currentUser?.name || 'Admin', reviewed_at: new Date().toISOString(),
          }).eq('id', ex.id);
          if (error) throw error;
          await S.notify('employee', ex.submittedById, 'Expense Approved', `${ex.title} (${S.inr(ex.amount)}) approved.`);
          await S.loadAllData(); S.toast('Expense approved!'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });
    document.querySelectorAll('[data-exp-reject]').forEach((el) => {
      el.onclick = async () => {
        const ex = (d.expenses || []).find((x) => x.id === el.dataset.expReject);
        if (!ex) return;
        const reason = window.prompt('Enter rejection reason:');
        if (!reason || !reason.trim()) return S.toast('Rejection reason is required');
        try {
          const { error } = await window.sb.from('expenses').update({
            status: 'Rejected', reviewed_by: st.currentUser?.name || 'Admin', reviewed_at: new Date().toISOString(), feedback: reason.trim(),
          }).eq('id', ex.id);
          if (error) throw error;
          await S.notify('employee', ex.submittedById, 'Expense Rejected', `${ex.title}: ${reason.trim()}`);
          await S.loadAllData(); S.toast('Expense rejected'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    if (document.getElementById('syncRefreshBtn')) document.getElementById('syncRefreshBtn').onclick = async () => {
      await S.loadAllData(); S.toast('Live data refreshed from Supabase!'); render();
    };
    if (document.getElementById('setSaveAdmBtn')) document.getElementById('setSaveAdmBtn').onclick = async () => {
      const name = document.getElementById('setAdmName').value.trim();
      const phone = document.getElementById('setAdmPhone').value.trim();
      if (!name) return S.toast('Admin display name is required');
      try {
        const { error } = await window.sb.from('profiles').update({ name, phone }).eq('id', st.userId);
        if (error) throw error;
        st.currentUser.name = name; st.currentUser.phone = phone;
        await S.loadAllData(); S.toast('Admin profile saved!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('setSavePwdBtn')) document.getElementById('setSavePwdBtn').onclick = async () => {
      const p1 = document.getElementById('setNewPwd').value;
      const p2 = document.getElementById('setConfPwd').value;
      if (p1.length < 6) return S.toast('Password must be at least 6 characters');
      if (p1 !== p2) return S.toast('Passwords do not match');
      try {
        const { error } = await window.sb.auth.updateUser({ password: p1 });
        if (error) throw error;
        S.toast('Admin password updated!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    document.querySelectorAll('[data-set-emp-mode]').forEach((el) => {
      el.onchange = async () => {
        const emp = d.users.find((u) => u.id === el.dataset.setEmpMode);
        if (!emp) return;
        const mode = el.value;
        try {
          const { error } = await window.sb.from('employees').update({ work_mode: mode }).eq('id', emp.id);
          if (error) throw error;
          if (emp.profileId) await window.sb.from('profiles').update({ work_mode: mode }).eq('id', emp.profileId);
          await S.loadAllData(); S.toast(`${emp.name} work mode set to ${mode}`); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    document.querySelectorAll('[data-acc-tab]').forEach((el) => { el.onclick = () => { st.accTab = el.dataset.accTab; render(); }; });
    if (document.getElementById('accDlReportBtn')) document.getElementById('accDlReportBtn').onclick = () => {
      const rows = ['Date,Project,Type,Amount,Method,Ref', ...d.payments.map((p) => `${p.date},"${p.projectId}",Credit,${p.amount},${p.method},${p.ref}`)];
      S.downloadTextFile('sanctions-accounts-report.csv', rows.join('\n'), 'text/csv');
    };
    if (document.getElementById('attDlReportBtn')) document.getElementById('attDlReportBtn').onclick = () => {
      const rows = ['Employee,Date,WorkMode,CheckIn,CheckOut,Hours,Status', ...d.attendance.map((a) => {
        const emp = d.users.find((u) => u.id === a.employeeId);
        return `"${emp?.name || a.employeeId}",${a.date},"${a.workMode}",${a.checkIn},${a.checkOut},"${a.workingHours}",${a.status}`;
      })];
      S.downloadTextFile('sanctions-attendance-report.csv', rows.join('\n'), 'text/csv');
    };
    if (document.getElementById('backupJsonBtn')) document.getElementById('backupJsonBtn').onclick = () => S.downloadTextFile('sanctions-project-backup.json', JSON.stringify(d, null, 2), 'application/json');

    document.querySelectorAll('[data-del-proj]').forEach((el) => {
      el.onclick = async (ev) => {
        ev.stopPropagation();
        const pid = el.dataset.delProj;
        const p = d.projects.find((x) => x.id === pid);
        if (!p || !window.confirm(`Delete project "${p.title}" (${p.id}) and all its related records permanently?`)) return;
        try {
          for (const tbl of ['project_history', 'communications', 'activity_logs', 'task_submissions', 'site_visits', 'documents', 'payments', 'expenses', 'meetings', 'project_assignments', 'project_customers']) {
            await window.sb.from(tbl).delete().eq('project_id', pid);
          }
          const { error } = await window.sb.from('projects').delete().eq('id', pid);
          if (error) throw error;
          if (st.selectedProjectId === pid) { st.selectedProjectId = null; st.page = 'projects'; }
          await S.loadAllData(); S.toast('Project deleted'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    document.querySelectorAll('[data-del-cust]').forEach((el) => {
      el.onclick = async (ev) => {
        ev.stopPropagation();
        const cid = el.dataset.delCust;
        const c = d.users.find((x) => x.id === cid && x.role === 'customer');
        if (!c || !window.confirm(`Delete customer "${c.name}" permanently?`)) return;
        try {
          await window.sb.from('project_customers').delete().eq('customer_id', cid);
          await window.sb.from('payments').delete().eq('customer_id', cid);
          await window.sb.from('meetings').delete().eq('customer_id', cid);
          const { error } = await window.sb.from('customers').delete().eq('id', cid);
          if (error) throw error;
          if (c.profileId) await S.callAdminUserApi({ action: 'delete', userId: c.profileId }).catch(() => {});
          if (st.selectedCustomerId === cid) { st.selectedCustomerId = null; st.page = 'customers'; }
          await S.loadAllData(); S.toast('Customer deleted'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    document.querySelectorAll('[data-del-emp]').forEach((el) => {
      el.onclick = async (ev) => {
        ev.stopPropagation();
        const eid = el.dataset.delEmp;
        const e = d.users.find((x) => x.id === eid && x.role === 'employee');
        if (!e || !window.confirm(`Delete employee "${e.name}" (${e.empCode || e.id}) permanently?`)) return;
        try {
          await window.sb.from('project_assignments').delete().eq('employee_id', eid);
          await window.sb.from('attendance').delete().eq('employee_id', eid);
          const { error } = await window.sb.from('employees').delete().eq('id', eid);
          if (error) throw error;
          if (e.profileId) await S.callAdminUserApi({ action: 'delete', userId: e.profileId }).catch(() => {});
          await S.loadAllData(); S.toast('Employee deleted'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    document.querySelectorAll('[data-del-mtg]').forEach((el) => {
      el.onclick = async () => {
        const mid = el.dataset.delMtg;
        if (!window.confirm('Delete this meeting permanently?')) return;
        try {
          const { error } = await window.sb.from('meetings').delete().eq('id', mid);
          if (error) throw error;
          await S.loadAllData(); S.toast('Meeting deleted'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    document.querySelectorAll('[data-del-sub]').forEach((el) => {
      el.onclick = async () => {
        const sid = el.dataset.delSub;
        if (!window.confirm('Delete this submission permanently?')) return;
        try {
          const { error } = await window.sb.from('task_submissions').delete().eq('id', sid);
          if (error) throw error;
          await S.loadAllData(); S.toast('Submission deleted'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    document.querySelectorAll('[data-del-pay]').forEach((el) => {
      el.onclick = async () => {
        const pid = el.dataset.delPay;
        if (!window.confirm('Delete this payment record permanently?')) return;
        try {
          const { error } = await window.sb.from('payments').delete().eq('id', pid);
          if (error) throw error;
          await S.loadAllData(); S.toast('Payment deleted'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    document.querySelectorAll('[data-del-att]').forEach((el) => {
      el.onclick = async () => {
        const aid = el.dataset.delAtt;
        if (!window.confirm('Delete this attendance record permanently?')) return;
        try {
          const { error } = await window.sb.from('attendance').delete().eq('id', aid);
          if (error) throw error;
          await S.loadAllData(); S.toast('Attendance deleted'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    document.querySelectorAll('[data-del-q]').forEach((el) => {
      el.onclick = async (ev) => {
        ev.stopPropagation();
        const qid = el.dataset.delQ;
        const item = d.queries.find((x) => x.id === qid);
        if (!window.confirm('Delete this query/conversation permanently?')) return;
        try {
          if (item?.projectId) {
            await window.sb.from('communications').delete().eq('project_id', item.projectId).eq('subject', item.title);
          } else {
            await window.sb.from('communications').delete().eq('id', qid);
          }
          if (st.selectedQueryId === qid) st.selectedQueryId = null;
          await S.loadAllData(); S.toast('Query deleted'); render();
        } catch (err) { S.toast(`Error: ${err.message}`); }
      };
    });

    if (document.getElementById('clearAllDataBtn')) document.getElementById('clearAllDataBtn').onclick = async () => {
      if (!window.confirm('WARNING: This will permanently delete ALL existing projects, customers, employees, documents, meetings, payments, attendance, and queries. Continue?')) return;
      const btn = document.getElementById('clearAllDataBtn');
      btn.disabled = true; btn.textContent = 'Clearing all data...';
      try {
        for (const tbl of ['project_history', 'communications', 'notifications', 'activity_logs', 'task_submissions', 'site_visits', 'documents', 'payments', 'expenses', 'meetings', 'attendance', 'project_assignments', 'project_customers', 'projects']) {
          await window.sb.from(tbl).delete().neq('id', '00000000-0000-0000-0000-000000000000');
        }
        const nonAdmins = d.users.filter((u) => u.role === 'customer' || u.role === 'employee');
        for (const c of d.users.filter((u) => u.role === 'customer')) await window.sb.from('customers').delete().eq('id', c.id);
        for (const e of d.users.filter((u) => u.role === 'employee')) await window.sb.from('employees').delete().eq('id', e.id);
        for (const u of nonAdmins) {
          if (u.profileId) await S.callAdminUserApi({ action: 'delete', userId: u.profileId }).catch(() => {});
        }
        await S.loadAllData();
        S.toast('All existing & demo data cleared!');
        render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false; btn.textContent = 'Clear All Existing / Demo Data';
      }
    };
  }

  window.AdminPortal = { ADMIN_SIDEBAR, ADMIN_MOBILE_FOOTER, renderTimeline, renderProjectDocsWorkspace, downloadProjectZip, renderAdminPage, bindAdminEvents };
})();
