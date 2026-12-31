(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  const EMP_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'My Projects'],
    ['attendance', M.I('attendance'), 'Attendance'],
    ['meetings', M.I('schedule'), 'Meetings'],
    ['documents', M.I('documents'), 'Documents'],
    ['queries', M.I('queries'), 'Queries'],
    ['profile', M.I('employees'), 'Profile'],
  ];

  const EMP_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'My Projects'],
    ['attendance', M.I('attendance'), 'Attendance'],
    ['meetings', M.I('schedule'), 'Meetings'],
    ['documents', M.I('documents'), 'Documents'],
  ];

  function renderEmployeePage(user) {
    const st = S.state;
    const d = st.data;
    const empRec = d.users.find((u) => u.role === 'employee' && (u.profileId === user.id || u.id === user.id));
    const empId = empRec?.id || user.id;
    const empCode = empRec?.empCode || user.empCode || '';
    const empDesig = empRec?.designation || user.designation || 'Team Member';
    const empWorkMode = empRec?.workMode || user.work_mode || user.workMode || 'Work From Office';
    const empPhoto = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=85';

    const myProjects = d.projects.filter((p) => (p.employeeIds || []).includes(empId) || (p.employeeIds || []).includes(user.id));
    const myMeetings = d.meetings.filter((m) => (m.employeeIds || []).includes(empId) || (m.employeeIds || []).includes(user.id));
    const upcomingMtgs = myMeetings.filter((m) => m.status === 'Upcoming');
    const todayStr = new Date().toISOString().slice(0, 10);
    const myAttList = d.attendance.filter((a) => a.employeeId === empId || a.employeeId === user.id);
    const todayAtt = myAttList.find((a) => a.date === todayStr);
    const myUpdates = d.updateApprovals.filter((u) => u.submitterId === user.id || u.employeeId === empId);

    if (st.page === 'dashboard') {
      const myExpenses = (d.expenses || []).filter((ex) => ex.submittedById === user.id);
      return `
        <div style="background:linear-gradient(135deg,#14532d 0%,#15803d 55%,#16a34a 100%);display:flex;flex-direction:row;align-items:center;text-align:left;gap:16px;padding:18px 20px;border-radius:18px;color:#fff;margin-bottom:16px;box-shadow:0 10px 26px rgba(21,128,61,0.22);">
          <div style="position:relative;flex-shrink:0;">
            <img src="${empPhoto}" alt="${user.name}" style="width:82px;height:82px;border-radius:50%;object-fit:cover;border:3px solid rgba(255,255,255,0.92);box-shadow:0 6px 18px rgba(0,0,0,0.22);" />
            <span style="position:absolute;right:3px;bottom:4px;width:15px;height:15px;border-radius:50%;background:#22c55e;border:2.5px solid #fff;"></span>
          </div>
          <div style="width:1px;height:78px;background:rgba(255,255,255,0.28);flex-shrink:0;"></div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:13px;color:rgba(255,255,255,0.88);font-weight:500;">Welcome,</div>
            <h1 style="margin:2px 0 6px;font-size:21px;color:#fff;font-weight:800;line-height:1.15;">${user.name}</h1>
            <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.95);color:#14532d;padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:800;margin-bottom:6px;">🪪 ID: ${empCode}</div>
            <div style="font-size:12.5px;color:#f0fdf4;display:flex;flex-direction:column;gap:2px;">
              <span>👤 ${empDesig}</span>
              <span>💼 ${empWorkMode}</span>
            </div>
          </div>
        </div>

        <div class="kpi-grid-4">
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('projects')}</div><div><div class="kpi-val">${myProjects.length}</div><div class="kpi-label">Assigned Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('resume')}</div><div><div class="kpi-val">${myProjects.filter((p) => p.status === 'Ongoing' || p.status === 'In Progress').length}</div><div class="kpi-label">In Progress</div></div></button>
          <button type="button" class="kpi-card" data-go="documents"><div class="kpi-icon" style="background:#eff6ff;color:#1d4ed8;">${M.I('documents')}</div><div><div class="kpi-val">${d.documents.filter((doc) => myProjects.some((p) => p.id === doc.projectId)).length}</div><div class="kpi-label">Project Files</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon" style="background:#fef3c7;color:#b45309;">${M.I('hold')}</div><div><div class="kpi-val">${myProjects.filter((p) => p.status === 'On Hold').length}</div><div class="kpi-label">On Hold</div></div></button>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">${M.I('schedule', 16)} Upcoming Meetings (${upcomingMtgs.length})</h3><button type="button" class="link-btn" data-go="meetings">View All ›</button></div>
            <div class="list-stack">
              ${upcomingMtgs.map((m) => {
                const pr = d.projects.find((p) => p.id === m.projectId);
                return `
                  <div class="meeting-item">
                    <div class="meeting-item-top">
                      <div class="row-icon">${M.I('video', 16)}</div>
                      <div class="meeting-item-body">
                        <strong style="display:block;font-size:13.5px;line-height:1.3;margin-bottom:2px;">${m.title}</strong>
                        <div style="font-size:12px;color:var(--text-500);line-height:1.45;">${pr?.title || ''} • ${m.date} (${m.startTime} - ${m.endTime})</div>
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
            <div class="card-title-row"><h3 class="card-title">${M.I('attendance', 16)} Attendance Summary</h3><button type="button" class="link-btn" data-go="attendance">Mark / View ›</button></div>
            <p style="font-size:13px;margin:4px 0;">Today: <strong style="color:${todayAtt ? '#15803d' : '#b45309'};">${todayAtt ? `Present (${todayAtt.checkIn})` : 'Not Marked Yet'}</strong></p>
            <p style="font-size:13px;margin:4px 0;">Work Mode: <strong>${empWorkMode}</strong></p>
            <p style="font-size:13px;margin:4px 0;">Total Present Days: <strong>${myAttList.filter((a) => a.status === 'Present').length}</strong></p>
          </div>
        </div>`;
    }

    if (st.page === 'projects') {
      return `
        <div class="page-head"><h1 class="page-title">My Projects (${myProjects.length})</h1></div>
        <div class="grid-3">
          ${myProjects.map((p) => {
            const client = d.users.find((u) => p.customerIds.includes(u.id));
            return `
              <div class="card" style="display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;gap:12px;align-items:center;">
                  ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:11px;color:var(--text-400);font-weight:700;">${p.id} • ${p.type}</div>
                    <strong style="font-size:14.5px;">${p.title}</strong>
                    <div style="font-size:11.5px;color:var(--text-500);">Client: ${client?.name || 'Client'}</div>
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:12px;">
                  <span>Progress: <strong>${p.progress}%</strong></span>
                  <span class="status-pill ${p.status === 'On Hold' ? 'st-amber' : p.status === 'Completed' ? 'st-green' : 'st-blue'}">${p.status}</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
                <button type="button" class="btn-primary btn-sm" data-emp-proj="${p.id}">View Project Details</button>
              </div>`;
          }).join('') || '<div class="card">No projects assigned yet.</div>'}
        </div>`;
    }

    if (st.page === 'projectDetail') {
      const p = myProjects.find((x) => x.id === st.selectedProjectId) || myProjects[0];
      if (!p) return '<div class="card">Project not found or not assigned to you.</div>';
      const client = d.users.find((u) => p.customerIds.includes(u.id));
      const pDocs = d.documents.filter((doc) => doc.projectId === p.id);
      const pSubs = d.updateApprovals.filter((u) => u.projectId === p.id);
      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="projects">← Back</button><h1 class="page-title">${p.title}</h1></div>
          <span class="status-pill ${p.status === 'On Hold' ? 'st-amber' : p.status === 'Completed' ? 'st-green' : 'st-blue'}">${p.status}</span>
        </div>

        <div class="card">
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
            ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
            <div style="flex:1;min-width:0;">
              <div style="font-size:11.5px;color:var(--text-400);font-weight:700;">${p.id} • ${p.type}</div>
              <div style="font-size:13px;color:var(--text-700);">Site: <strong>${p.assignedSite || p.location}</strong> • Client: <strong>${client?.name || 'Client'}</strong></div>
              <div style="font-size:12px;color:var(--text-500);">Site Visit: <strong>${p.siteVisitStatus}</strong> • Docs: <strong>${p.docsReceivedStatus}</strong> • Design: <strong>${p.designStatus}</strong></div>
            </div>
          </div>
          ${(() => {
            const custDocs = pDocs.filter((doc) => doc.kind !== 'drawing');
            const siteDrawings = pDocs.filter((doc) => doc.kind === 'drawing');
            const hasDocs = p.docsReceivedStatus === 'Completed' || custDocs.length > 0;
            const empStages = [
              { idx: 0, label: 'Deal Won', val: 'Completed', editable: false },
              { idx: 1, label: 'Site Visit', val: p.siteVisitStatus || 'Pending', editable: true },
              { idx: 2, label: 'Documents', val: hasDocs ? 'Received' : 'Pending', editable: false },
              { idx: 3, label: 'Site Designs', val: p.designStatus || 'Pending', editable: true },
              { idx: 4, label: 'Client Approval', val: p.customerApprovalStatus || 'Pending', editable: false },
              { idx: 5, label: 'Finished', val: (p.status === 'Completed' || S.getProjectFinancials(p).isPaidFull) ? 'Completed' : 'Pending', editable: false },
            ];
            return `
              <div class="timeline">
                ${empStages.map((s) => {
                  const isDone = s.val === 'Completed' || s.val === 'Received' || s.val === 'Approved';
                  const isErr = s.val === 'Rejected' || s.val === 'Revision Required';
                  const cls = isDone ? 'done' : (s.val === 'In Progress' || s.val === 'Awaiting Approval') ? 'active' : 'pending';
                  const pillCls = isDone ? 'st-green' : isErr ? 'st-red' : (s.val === 'In Progress' || s.val === 'Awaiting Approval') ? 'st-blue' : 'st-amber';
                  return `
                    <div class="tl-item ${cls}">
                      <div class="tl-line"></div>
                      <div class="tl-dot">${cls === 'done' ? '✓' : cls === 'active' ? '•' : s.idx + 1}</div>
                      <div class="tl-body" style="align-items:center;flex-wrap:wrap;gap:6px;">
                        <span class="tl-title">${s.idx + 1}. ${s.label}</span>
                        ${s.idx === 3 ? `<span class="status-pill ${pillCls}">${s.val}</span><button type="button" class="btn-primary btn-sm" data-open-modal="empSubmitUpdate" style="padding:4px 10px;font-size:12px;">${M.I('upload', 12)} Upload Drawings</button>${siteDrawings.length ? `<button type="button" class="chip" data-dl-ed="${siteDrawings[0].id}" style="padding:4px 10px;font-size:12px;">${M.I('eye', 12)} View Designs</button>` : ''}`
                          : s.editable ? `<select class="chip" data-emp-stage="${s.idx}" data-proj-id="${p.id}" style="padding:4px 10px;font-size:12px;">
                          ${['Completed', 'In Progress', 'Pending'].map((opt) => `<option value="${opt}" ${s.val === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                        </select>` : `<span class="status-pill ${pillCls}">${s.val}</span>`}
                        ${s.idx === 2 && custDocs.length ? `<div style="width:100%;display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">${custDocs.map((doc) => `<button type="button" class="chip" style="border-color:var(--green-600);color:var(--green-700);background:var(--green-50);" data-dl-ed="${doc.id}">${M.I('download', 12)} Download ${doc.name}</button>`).join('')}</div>` : ''}
                        ${s.idx === 3 && siteDrawings.length ? `<div style="width:100%;display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">${siteDrawings.map((doc) => `<button type="button" class="chip" style="border-color:#2563eb;color:#1d4ed8;background:#eff6ff;" data-dl-ed="${doc.id}">${M.I('drawings', 12)} ${doc.name}</button>`).join('')}</div>` : ''}
                        ${s.idx === 4 && p.customerApprovalFeedback ? `<div style="width:100%;font-size:12px;color:#b91c1c;background:#fef2f2;padding:6px 10px;border-radius:8px;margin-top:4px;"><strong>Client Rejection Reason:</strong> ${p.customerApprovalFeedback}</div>` : ''}
                      </div>
                    </div>`;
                }).join('')}
              </div>`;
          })()}
        </div>

        <div class="card">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title">Stage 2: Update Site Visit Status</h3>
            <span class="status-pill ${p.siteVisitStatus === 'Completed' ? 'st-green' : 'st-amber'}">${p.siteVisitStatus}</span>
          </div>
          ${p.siteVisitStatus === 'Completed' ? `
            <p style="font-size:13px;margin:0;color:#15803d;">✓ Site Visit Completed by <strong>${p.siteVisitBy || user.name}</strong> (${p.siteVisitDate || ''}) — ${p.siteVisitRemarks || ''}</p>
          ` : `
            <div class="form-grid-2">
              <div class="input-group"><select id="svStatusSel"><option value="Completed">Completed</option><option value="Not Completed">Not Completed</option></select></div>
              <div class="input-group"><input id="svDateInp" type="date" value="${todayStr}" /></div>
            </div>
            <textarea id="svRemInp" class="textarea-box" placeholder="Visit remarks & observations..." style="margin-bottom:10px;"></textarea>
            <button type="button" id="empSaveSiteVisitBtn" class="btn-primary btn-sm">Save Site Visit Update</button>
          `}
        </div>

        <div class="card">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title">Design & Drawing Submissions (${pSubs.length})</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-primary btn-sm" data-open-modal="empSubmitUpdate">${M.I('drawings', 14)} Upload Drawings</button>
              <button type="button" class="chip" data-open-modal="raiseQuery">${M.I('queries', 14)} Raise Document Query</button>
            </div>
          </div>
          <div class="list-stack">
            ${pSubs.map((u) => {
              const pill = u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' || u.status === 'Modification Requested' ? 'st-red' : 'st-amber';
              return `
                <div class="list-row" style="flex-wrap:wrap;">
                  <div style="flex:1;min-width:200px;">
                    <strong>Submission ${u.submissionNo || 1}: ${u.title}</strong>
                    <div style="font-size:11.5px;color:var(--text-500);">${u.date} ${u.time || ''} • ${u.remarks}</div>
                    ${u.adminRemarks ? `<div style="font-size:12px;color:#b91c1c;margin-top:4px;"><strong>Admin Rejection / Feedback:</strong> ${u.adminRemarks}</div>` : ''}
                  </div>
                  <span class="status-pill ${pill}">${u.status}</span>
                  ${u.status === 'Rejected' || u.status === 'Modification Requested' ? `<button type="button" class="btn-primary btn-sm" data-resub-upd="${u.id}">${M.I('upload', 13)} Upload Drawings (Submission ${u.submissionNo || 1} Revised)</button>` : ''}
                </div>`;
            }).join('') || '<div style="font-size:13px;color:var(--text-500);">No drawing submissions yet.</div>'}
          </div>
        </div>

        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Project Documents & Drawings (${pDocs.length})</h3>
          <div class="list-stack">
            ${pDocs.map((doc) => `
              <div class="list-row">
                <div class="row-icon">${doc.kind === 'drawing' ? M.I('drawings', 15) : M.I('documents', 15)}</div>
                <div style="flex:1;min-width:0;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.kind.toUpperCase()} • ${doc.type} • By ${doc.uploadedBy}</div></div>
                <button type="button" class="btn-primary btn-sm" data-dl-ed="${doc.id}">${M.I('download', 13)} Download</button>
              </div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">Awaiting customer documents. Download will appear here once uploaded.</div>'}
          </div>
        </div>`;
    }

    if (st.page === 'attendance') {
      const presentDays = myAttList.filter((a) => a.status === 'Present').length;
      return `
        <div class="page-head"><h1 class="page-title">Attendance</h1></div>
        <div class="kpi-grid-4">
          <div class="kpi-card"><div class="kpi-icon">${M.I('attendance')}</div><div><div class="kpi-val">${presentDays}</div><div class="kpi-label">Present Days</div></div></div>
          <div class="kpi-card"><div class="kpi-icon danger">${M.I('alert')}</div><div><div class="kpi-val">0</div><div class="kpi-label">Absent Days</div></div></div>
          <div class="kpi-card"><div class="kpi-icon">${M.I('employees')}</div><div><div class="kpi-val" style="font-size:14px;">${user.workMode || 'Work From Office'}</div><div class="kpi-label">Work Mode</div></div></div>
          <div class="kpi-card"><div class="kpi-icon">${M.I('schedule')}</div><div><div class="kpi-val" style="font-size:15px;">${todayAtt ? (todayAtt.checkOut ? todayAtt.workingHours : 'Active') : '—'}</div><div class="kpi-label">Today Hours</div></div></div>
        </div>
        <div class="card" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <strong>Today's Attendance (${todayStr})</strong>
            <div style="font-size:12.5px;color:var(--text-500);">${todayAtt ? `Checked in at ${todayAtt.checkIn}${todayAtt.checkOut ? ` • Checked out at ${todayAtt.checkOut}` : ''}` : 'You have not marked attendance today.'}</div>
          </div>
          ${!todayAtt
            ? `<button type="button" id="empCheckInBtn" class="btn-primary btn-sm">Mark Attendance (Check In)</button>`
            : !todayAtt.checkOut
            ? `<button type="button" id="empCheckOutBtn" class="btn-outline btn-sm" style="width:auto;">Check Out</button>`
            : `<span class="status-pill st-green">Completed for Today</span>`}
        </div>
        <div class="card data-table-wrap">
          <h3 class="card-title" style="margin-bottom:10px;">Attendance History</h3>
          <table class="data-table"><thead><tr><th>DATE</th><th>WORK MODE</th><th>CHECK-IN</th><th>CHECK-OUT</th><th>HOURS</th><th>STATUS</th></tr></thead><tbody>
            ${myAttList.map((a) => `<tr><td>${a.date}</td><td>${a.workMode}</td><td>${a.checkIn || '—'}</td><td>${a.checkOut || '—'}</td><td>${a.workingHours || '—'}</td><td><span class="status-pill st-green">${a.status}</span></td></tr>`).join('')}
          </tbody></table>
        </div>`;
    }

    if (st.page === 'meetings') {
      return `
        <div class="page-head"><h1 class="page-title">My Meetings (${myMeetings.length})</h1></div>
        <div class="grid-2">
          ${myMeetings.map((m) => {
            const pr = d.projects.find((p) => p.id === m.projectId);
            return `
              <div class="card">
                <div class="card-title-row"><strong>${m.title}</strong><span class="status-pill ${m.status === 'Upcoming' ? 'st-blue' : m.status === 'Completed' ? 'st-green' : 'st-red'}">${m.status}</span></div>
                <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">Project: <strong>${pr?.title || ''}</strong><br>📅 ${m.date} • 🕒 ${m.startTime} – ${m.endTime}<br>📍 ${m.mode}: ${m.locationOrLink || ''}</div>
                ${m.mode.includes('Online') && m.locationOrLink && m.status === 'Upcoming' ? `<a href="${m.locationOrLink}" target="_blank" class="btn-primary btn-sm" style="text-decoration:none;">Join Meeting</a>` : ''}
              </div>`;
          }).join('') || '<div class="card">No meetings scheduled for you.</div>'}
        </div>`;
    }

    if (st.page === 'documents') {
      const q = (st.docSearch || '').toLowerCase().trim();
      const filtered = myProjects.filter((p) => {
        const client = d.users.find((u) => (p.customerIds || []).includes(u.id));
        const pDocs = d.documents.filter((x) => x.projectId === p.id);
        const matchesStatus = (st.docStatusFilter || 'All') === 'All' || p.status === st.docStatusFilter;
        const hay = [p.title, p.id, p.location, client?.name || '', ...pDocs.map((x) => `${x.name} ${x.drawingNumber || ''}`)].join(' ').toLowerCase();
        return matchesStatus && (!q || hay.includes(q));
      });
      return `
        <div class="page-head">
          <h1 class="page-title">Documents & Drawings</h1>
          <button type="button" class="btn-primary btn-sm" data-open-modal="empUploadDoc">${M.I('upload', 14)} Upload File</button>
        </div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">
          <div class="search-bar" style="flex:1;min-width:220px;margin-bottom:0;">${M.I('search', 16)}<input id="empDocSearchInp" value="${st.docSearch || ''}" placeholder="Search Projects, Documents or Drawings" /></div>
          <select id="empDocStatusSel" class="chip" style="height:42px;border-radius:12px;padding:0 12px;">
            ${['All', 'Pending', 'Ongoing', 'Completed', 'On Hold'].map((s) => `<option value="${s}" ${(st.docStatusFilter || 'All') === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="list-stack">
          ${filtered.map((p) => {
            const client = d.users.find((u) => (p.customerIds || []).includes(u.id));
            const pDocs = d.documents.filter((x) => x.projectId === p.id);
            const docCount = pDocs.filter((x) => x.kind === 'document').length;
            const drwCount = pDocs.filter((x) => x.kind === 'drawing').length;
            return `
              <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-bottom:0;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                  <div>
                    <div style="font-size:11px;color:var(--text-400);font-weight:700;">${p.id}</div>
                    <strong style="font-size:15.5px;">${p.title}</strong>
                    <div style="font-size:12px;color:var(--text-500);">Client: <strong>${client?.name || 'Client'}</strong> • ${p.location}</div>
                  </div>
                  <span class="status-pill st-blue">${p.status}</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;background:#f8fafc;padding:8px 12px;border-radius:10px;flex-wrap:wrap;gap:8px;">
                  <span>Documents: <strong>${docCount}</strong> • Drawings: <strong>${drwCount}</strong></span>
                  <span>Submitted By: <strong>${pDocs[0]?.uploadedBy || '—'}</strong></span>
                </div>
                <div>
                  <button type="button" class="btn-primary btn-sm" data-emp-view-docs="${p.id}">${M.I('documents', 14)} View Documents</button>
                </div>
              </div>`;
          }).join('') || '<div class="card">No assigned projects with documents yet.</div>'}
        </div>`;
    }

    if (st.page === 'empProjectDocs') {
      const p = myProjects.find((x) => x.id === st.selectedProjectId) || myProjects[0];
      if (!p) return '<div class="card">Project not found.</div>';
      const pDocs = d.documents.filter((x) => x.projectId === p.id);
      return `
        <div class="page-head">
          <div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="documents">← Back</button><h1 class="page-title">${p.title} — Files</h1></div>
          <button type="button" class="btn-primary btn-sm" data-open-modal="empUploadDoc">${M.I('upload', 14)} Upload File</button>
        </div>
        <div class="card">
          <div class="list-stack">
            ${pDocs.map((doc) => `
              <div class="list-row">
                <div class="row-icon">${doc.kind === 'drawing' ? M.I('drawings', 15) : M.I('documents', 15)}</div>
                <div style="flex:1;min-width:0;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.kind.toUpperCase()} • ${doc.type} • By ${doc.uploadedBy} • ${doc.uploadDate}</div></div>
                <button type="button" class="chip" data-dl-ed="${doc.id}">${M.I('download', 13)} Download</button>
              </div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">No documents or drawings uploaded for this project yet.</div>'}
          </div>
        </div>`;
    }

    if (st.page === 'queries') {
      const assignedIds = myProjects.map((p) => p.id);
      const myQs = d.queries.filter((q) => assignedIds.includes(q.projectId));
      const activeQ = myQs.find((x) => x.id === st.selectedQueryId) || myQs[0];
      return `
        <div class="page-head">
          <h1 class="page-title">Project Queries</h1>
          <button type="button" class="btn-primary btn-sm" data-open-modal="raiseQuery">${M.I('plus', 14)} Raise Query</button>
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="list-stack">
              ${myQs.map((q) => `<div class="list-row" style="cursor:pointer;" data-pick-eq="${q.id}"><div style="flex:1;"><strong>${q.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${q.date}</div></div><span class="status-pill ${q.status === 'Resolved' ? 'st-green' : 'st-amber'}">${q.status}</span></div>`).join('') || 'No queries yet.'}
            </div>
          </div>
          <div class="card">
            ${activeQ ? `
              <h3 class="card-title" style="margin-bottom:8px;">${activeQ.title}</h3>
              <div class="chat-thread">
                ${(activeQ.messages || []).map((m) => `<div class="chat-bubble ${m.senderId === user.id ? 'me' : 'other'}"><strong>${m.senderName}</strong><div>${m.text}</div><div class="chat-meta">${m.time}</div></div>`).join('')}
              </div>
              <div style="display:flex;gap:8px;"><input id="empChatInp" class="input-group" style="margin:0;flex:1;" placeholder="Reply..." /><button type="button" id="empChatSend" class="btn-primary btn-sm">${M.I('send', 14)} Send</button></div>` : 'Select a query'}
          </div>
        </div>`;
    }

    return renderSharedProfile(user);
  }

  function renderSharedProfile(user) {
    return `
      <div class="page-head"><h1 class="page-title">Profile & Settings</h1></div>
      <div class="grid-2">
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Account Details</h3>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Full Name</div>
          <div class="input-group"><input id="profNameInp" value="${user.name || ''}" placeholder="Full Name" /></div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Mobile Number</div>
          <div class="input-group"><input id="profPhoneInp" value="${user.phone || ''}" placeholder="Mobile Number" /></div>
          <p style="font-size:12.5px;margin:4px 0;"><strong>Role:</strong> ${user.designation || user.role.toUpperCase()} ${user.empCode ? `(${user.empCode})` : user.customerCode ? `(${user.customerCode})` : ''}</p>
          <p style="font-size:12.5px;margin:4px 0;"><strong>Email:</strong> ${user.email}</p>
          ${user.workMode || user.work_mode ? `<p style="font-size:12.5px;margin:4px 0;"><strong>Work Mode:</strong> ${user.workMode || user.work_mode}</p>` : ''}
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
            <button type="button" id="profSaveBtn" class="btn-primary btn-sm">Save Profile</button>
            <button type="button" id="profLogoutBtn" class="btn-outline btn-danger btn-sm" style="width:auto;">${M.I('logout', 15)} Logout</button>
          </div>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Change Password</h3>
          <div class="input-group"><input id="cpOld" type="password" placeholder="Current Password" /></div>
          <div class="input-group"><input id="cpNew" type="password" placeholder="New Password (min 6 chars)" /></div>
          <button type="button" id="cpSavePwd" class="btn-primary">Update Password</button>
        </div>
      </div>`;
  }

  function bindEmployeeEvents(user, render) {
    const st = S.state;
    const d = st.data;
    document.querySelectorAll('[data-emp-stage]').forEach((el) => {
      el.onchange = async () => {
        const idx = Number(el.dataset.empStage);
        const projId = el.dataset.projId;
        const val = el.value;
        const p = d.projects.find((x) => x.id === projId);
        if (!p) return;
        const stageNames = ['Deal Won', 'Site Visit', 'Documents Received', 'Design in Progress', 'Client Approval', 'Completed'];
        const stageName = stageNames[idx] || 'Stage';
        const updates = {};
        if (idx === 1) {
          updates.site_visit_status = val;
          if (val === 'Completed') { updates.site_visit_by = user.name; updates.site_visit_date = new Date().toISOString(); }
        } else if (idx === 2) {
          updates.docs_received_status = val;
          if (val === 'Completed') updates.docs_received_at = new Date().toISOString();
        } else if (idx === 3) {
          updates.design_status = val === 'Completed' ? 'Approved' : val;
        } else if (idx === 4) {
          updates.customer_approval_status = val === 'Completed' ? 'Approved' : val;
        } else if (idx === 5 && val === 'Completed') {
          updates.status = 'Completed';
          updates.completed_at = new Date().toISOString();
        }
        if (val === 'Completed') {
          updates.approval_stage_index = Math.max(p.approvalStageIndex || 0, Math.min(5, idx + 1));
          updates.progress = Math.max(p.progress || 0, Math.round(((idx + 1) / 6) * 100));
        } else if (val === 'In Progress') {
          updates.approval_stage_index = idx;
          updates.progress = Math.max(p.progress || 0, Math.round(((idx + 0.5) / 6) * 100));
        }
        const needApprovalSub = val === 'Completed' && (idx === 1 || idx === 3);
        const nextNo = d.updateApprovals.filter((x) => x.projectId === p.id).length + 1;
        const subPayload = needApprovalSub ? {
          project_id: p.id,
          submitter_id: user.id,
          submitted_by_name: user.name,
          submitter_role: user.role,
          submission_type: 'Stage Approval',
          submission_no: nextNo,
          customer_visible: false,
          title: `${stageName} Completed — Approval Needed`,
          description: `${user.name} marked ${stageName} as Completed for ${p.title}.`,
          attached_paths: [],
          status: 'Pending',
        } : null;
        try {
          const { data: sess } = await window.sb.auth.getSession();
          const token = sess?.session?.access_token;
          let synced = false;
          if (token) {
            const resp = await fetch('/api/update-stage', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                projectId: p.id,
                updates,
                historyNote: { status: `${stageName}: ${val}`, note: `${user.name} updated ${stageName} to ${val}` },
                submission: subPayload,
                notifyAdminTitle: `${stageName} ${val}`,
                notifyAdminMsg: `${user.name} updated ${stageName} to ${val} for ${p.title}.`,
              }),
            }).catch(() => null);
            if (resp && resp.ok) synced = true;
          }
          if (!synced) {
            if (Object.keys(updates).length) {
              const { error } = await window.sb.from('projects').update(updates).eq('id', p.id);
              if (error) throw error;
            }
            if (subPayload) {
              const { error: subErr } = await window.sb.from('task_submissions').insert(subPayload);
              if (subErr) throw subErr;
            }
            await S.notify('admin', null, `${stageName} ${val}`, `${user.name} updated ${stageName} to ${val} for ${p.title}.`);
          }
          await S.logActivity(`${stageName} updated to ${val} by ${user.name}`, p.id);
          await S.loadAllData();
          S.toast(`${stageName} updated to ${val} & synced with Admin!`);
          render();
        } catch (err) {
          S.toast(`Error: ${err.message}`);
        }
      };
    });
    document.querySelectorAll('[data-emp-proj]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.empProj; st.page = 'projectDetail'; render(); }; });
    document.querySelectorAll('[data-emp-view-docs]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.empViewDocs; st.page = 'empProjectDocs'; render(); }; });
    if (document.getElementById('empDocSearchInp')) document.getElementById('empDocSearchInp').oninput = (e) => { st.docSearch = e.target.value; render(); };
    if (document.getElementById('empDocStatusSel')) document.getElementById('empDocStatusSel').onchange = (e) => { st.docStatusFilter = e.target.value; render(); };
    document.querySelectorAll('[data-resub-upd]').forEach((el) => { el.onclick = () => { st.modal = { type: 'resubmitUpdate', updateId: el.dataset.resubUpd }; render(); }; });
    document.querySelectorAll('[data-dl-ed]').forEach((el) => {
      el.onclick = async () => {
        const doc = d.documents.find((x) => x.id === el.dataset.dlEd || x.name === el.dataset.dlEd);
        if (doc?.storagePath) {
          try { await S.downloadStorageFile(doc.storagePath, doc.name); return; } catch (err) { S.toast(`Download error: ${err.message}`); return; }
        }
        S.downloadTextFile(el.dataset.dlEd, `File: ${el.dataset.dlEd}`);
      };
    });
    document.querySelectorAll('[data-pick-eq]').forEach((el) => { el.onclick = () => { st.selectedQueryId = el.dataset.pickEq; render(); }; });
    if (document.getElementById('empChatSend')) document.getElementById('empChatSend').onclick = async () => {
      const q = d.queries.find((x) => x.id === st.selectedQueryId);
      const txt = document.getElementById('empChatInp').value.trim();
      if (!q || !txt) return;
      try {
        const { error } = await window.sb.from('communications').insert({
          project_id: q.projectId, sender_id: user.id, sender_name: user.name,
          sender_role: 'employee', subject: q.title, message: txt,
        });
        if (error) throw error;
        await S.loadAllData(); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    const todayStr = new Date().toISOString().slice(0, 10);
    if (document.getElementById('empCheckInBtn')) document.getElementById('empCheckInBtn').onclick = async () => {
      const empRec = d.users.find((u) => u.role === 'employee' && (u.profileId === user.id || u.id === user.id));
      if (!empRec) return S.toast('Employee record not found.');
      try {
        const { error } = await window.sb.from('attendance').insert({
          employee_id: empRec.id, attendance_date: todayStr,
          check_in: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          working_hours: 'In Progress', work_mode: empRec.workMode || 'Work From Office', status: 'Present',
        });
        if (error) throw error;
        await S.loadAllData(); S.toast('Attendance marked!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('empCheckOutBtn')) document.getElementById('empCheckOutBtn').onclick = async () => {
      const empRec = d.users.find((u) => u.role === 'employee' && (u.profileId === user.id || u.id === user.id));
      if (!empRec) return;
      try {
        const { error } = await window.sb.from('attendance').update({
          check_out: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          working_hours: '8h 30m',
        }).eq('employee_id', empRec.id).eq('attendance_date', todayStr);
        if (error) throw error;
        await S.loadAllData(); S.toast('Checked Out!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('empSaveSiteVisitBtn')) document.getElementById('empSaveSiteVisitBtn').onclick = async () => {
      const p = d.projects.find((x) => x.id === st.selectedProjectId) || d.projects[0];
      if (!p) return;
      const svStatus = document.getElementById('svStatusSel').value;
      const svDate = document.getElementById('svDateInp').value;
      const svRem = document.getElementById('svRemInp').value.trim();
      if (!svRem) return S.toast('Please enter visit remarks');
      const btn = document.getElementById('empSaveSiteVisitBtn');
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        await window.sb.from('site_visits').insert({
          project_id: p.id, submitted_by: user.name, visit_date: svDate,
          visit_time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), notes: svRem,
        });
        const updates = {
          site_visit_status: svStatus, site_visit_by: user.name,
          site_visit_date: new Date().toISOString(), site_visit_remarks: svRem,
        };
        if (svStatus === 'Completed') {
          updates.approval_stage_index = Math.max(p.approvalStageIndex || 0, 2);
          updates.progress = Math.max(p.progress || 0, 34);
        }
        const { data: sess } = await window.sb.auth.getSession();
        const token = sess?.session?.access_token;
        let synced = false;
        if (token) {
          const resp = await fetch('/api/update-stage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              projectId: p.id,
              updates,
              historyNote: { status: `Site Visit: ${svStatus}`, note: `${user.name}: ${svRem}` },
              notifyAdminTitle: `Site Visit ${svStatus}`,
              notifyAdminMsg: `${p.title}: ${svRem}`,
            }),
          }).catch(() => null);
          if (resp && resp.ok) synced = true;
        }
        if (!synced) {
          const { error } = await window.sb.from('projects').update(updates).eq('id', p.id);
          if (error) throw error;
          await S.notify('admin', null, `Site Visit ${svStatus}`, `${p.title}: ${svRem}`);
        }
        await S.logActivity(`Site Visit marked ${svStatus} by ${user.name}`, p.id);
        for (const cid of (p.customerIds || [])) await S.notify('customer', cid, `Site Visit ${svStatus}`, `${p.title}: Please upload required documents.`);
        await S.loadAllData(); S.toast('Site visit status saved!'); render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false; btn.textContent = 'Save Site Visit Update';
      }
    };
    if (document.getElementById('empExpSubmitBtn')) document.getElementById('empExpSubmitBtn').onclick = async () => {
      const projectId = document.getElementById('expProj').value;
      const title = document.getElementById('expTitle').value.trim();
      const category = document.getElementById('expCat').value;
      const amount = Number(document.getElementById('expAmt').value || 0);
      const description = document.getElementById('expDesc').value.trim();
      if (!projectId) return S.toast('Select an assigned project');
      if (!title || amount <= 0) return S.toast('Enter Expense Title and valid Amount');
      const empRec = d.users.find((u) => u.role === 'employee' && (u.profileId === user.id || u.id === user.id));
      const btn = document.getElementById('empExpSubmitBtn');
      btn.disabled = true; btn.textContent = 'Submitting...';
      try {
        const { error } = await window.sb.from('expenses').insert({
          project_id: projectId,
          employee_id: empRec?.id || null,
          submitted_by_id: user.id,
          submitted_by_name: user.name,
          title,
          category,
          amount,
          description,
          status: 'Pending',
        });
        if (error) throw error;
        await S.notify('admin', null, 'New Expense Request', `${user.name} submitted ${title} (${S.inr(amount)})`);
        await S.loadAllData(); S.toast('Expense request submitted!'); render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false; btn.textContent = 'Submit Expense Request';
      }
    };
  }

  window.EmployeePortal = { EMP_SIDEBAR, EMP_FOOTER, renderEmployeePage, bindEmployeeEvents, renderSharedProfile };
})();
