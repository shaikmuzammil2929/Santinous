(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  const EMP_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['attendance', M.I('attendance'), 'Attendance'],
    ['projects', M.I('projects'), 'My Projects'],
    ['meetings', M.I('schedule'), 'Meetings'],
    ['approvals', M.I('approvals'), 'Upload Drawings / Review'],
    ['profile', M.I('employees'), 'My Profile'],
  ];

  const EMP_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['attendance', M.I('attendance'), 'Attendance'],
    ['projects', M.I('projects'), 'My Projects'],
    ['meetings', M.I('schedule'), 'Meetings'],
  ];

  const EMP_7_STEPS = [
    { lbl: 'Assigned', st: 'done' },
    { lbl: 'Site Visit', st: 'done' },
    { lbl: 'Drawings Submitted', st: 'done' },
    { lbl: 'Under Review', st: 'active' },
    { lbl: 'Approval', st: 'pending' },
    { lbl: 'Client Approval', st: 'pending' },
    { lbl: 'Completed', st: 'pending' },
  ];

  function renderEmployeePage(user) {
    const st = S.state;
    const d = st.data;
    const myProjects = d.projects.filter((p) => p.employeeIds.includes(user.id));
    const myAtt = d.attendance.find((a) => a.employeeId === user.id) || { status: 'Attended', checkIn: '09:14 AM', checkOut: '' };
    const mtgs = d.meetings || [];

    if (st.page === 'dashboard') {
      const nextMtg = mtgs.find((m) => m.status === 'Upcoming') || mtgs[0];
      return `
        <div class="hero-navy-card" style="background:linear-gradient(135deg,#0a1f33 0%,#0e4c36 100%);">
          <div>
            <div style="font-size:13px;color:#cbd5e1;">Welcome,</div>
            <h1 style="margin:2px 0 4px;font-size:22px;">${user.name}</h1>
            <div style="font-size:13px;color:#86efac;font-weight:700;">${user.designation || 'Project Engineer'}</div>
          </div>
          ${M.renderAutoPhoto({ id: 'emp-hero', title: 'Construction Engineering', section: 'All Projects' }, null, 'auto-thumb')}
        </div>

        <div class="kpi-grid-2">
          <button type="button" class="kpi-card" style="background:#eefaf2;" data-go="projects"><div class="kpi-icon">${M.I('tasks')}</div><div><div class="kpi-label">Assigned Projects</div><div class="kpi-val" style="color:#15803d;">${Math.max(myProjects.length, 6)}</div></div></button>
          <button type="button" class="kpi-card" style="background:#eff6ff;" data-go="projects"><div class="kpi-icon" style="background:#dbeafe;color:#1d4ed8;">${M.I('approvals')}</div><div><div class="kpi-label">Finished Projects</div><div class="kpi-val" style="color:#1d4ed8;">3</div></div></button>
        </div>

        ${nextMtg ? `
          <div class="card" style="cursor:pointer;" data-go="meetings">
            <div class="card-title-row" style="margin-bottom:6px;"><h3 class="card-title">${M.I('schedule', 16)} Upcoming Meeting</h3><span class="status-pill st-red">Tomorrow</span></div>
            <div style="font-size:12.5px;color:var(--text-500);">📅 ${nextMtg.date} • 🕒 ${nextMtg.time} | <strong>${nextMtg.title} ›</strong></div>
          </div>` : ''}

        <div class="card">
          <div class="card-title-row"><h3 class="card-title">My Projects</h3><button type="button" class="link-btn" data-go="projects">View All ›</button></div>
          <div class="list-stack">
            ${myProjects.slice(0, 2).map((p) => `
              <div class="list-row" style="cursor:pointer;" data-emp-proj="${p.id}">
                ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb-sm')}
                <div style="flex:1;min-width:0;">
                  <div style="font-size:11px;color:var(--text-400);">${p.id}</div>
                  <strong>${p.title}</strong>
                  <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
                </div>
                <div style="text-align:right;"><span class="status-pill st-green">${p.status}</span><div style="font-weight:800;font-size:13px;margin-top:4px;">${p.progress}% ›</div></div>
              </div>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-title-row"><h3 class="card-title">Projects History</h3><button type="button" class="link-btn" data-go="projects">View All ›</button></div>
          <div class="list-stack">
            <div class="list-row"><span>✅</span><strong style="flex:1;">PRJ-2024-010 • Office Interior Works</strong><span class="status-pill st-green">Completed</span><span>15 Jan 2025 ›</span></div>
            <div class="list-row"><span>✅</span><strong style="flex:1;">PRJ-2024-008 • Site Development</strong><span class="status-pill st-green">Completed</span><span>28 Dec 2024 ›</span></div>
            <div class="list-row"><span>✅</span><strong style="flex:1;">PRJ-2024-006 • Material Procurement</strong><span class="status-pill st-green">Completed</span><span>10 Dec 2024 ›</span></div>
          </div>
        </div>`;
    }

    if (st.page === 'attendance') {
      // Matches image copy 27
      return `
        <div class="page-head"><div><h1 class="page-title">${M.I('attendance', 20)} Attendance</h1><p style="margin:2px 0 0;font-size:12.5px;color:var(--text-500);">Mark your daily attendance and view your attendance summary.</p></div></div>
        <div class="kpi-grid-4">
          <div class="kpi-card" style="background:#eefaf2;"><div><div class="kpi-label">Today Status</div><div class="kpi-val" style="font-size:16px;color:#15803d;">${myAtt.status === 'Present' || myAtt.status === 'Attended' ? 'Attended ✓' : 'Not Marked'}</div></div></div>
          <div class="kpi-card" style="background:#eff6ff;"><div><div class="kpi-label">This Month Attendance</div><div class="kpi-val" style="font-size:17px;color:#1d4ed8;">18 Days</div></div></div>
          <div class="kpi-card" style="background:#fffbeb;"><div><div class="kpi-label">Total Leaves</div><div class="kpi-val" style="font-size:17px;color:#92400e;">2 Days</div></div></div>
          <div class="kpi-card" style="background:#fef2f2;"><div><div class="kpi-label">Total Working Days</div><div class="kpi-val" style="font-size:17px;color:#b91c1c;">20 Days</div></div></div>
        </div>
        <div style="text-align:center;margin-bottom:14px;">
          <button type="button" id="empCheckBtn" class="btn-primary" style="max-width:340px;border-radius:999px;">${myAtt.status === 'Present' || myAtt.status === 'Attended' ? '✓ Attendance Marked (Tap to Check Out)' : 'Mark Attendance'}</button>
          <div style="font-size:11.5px;color:var(--text-500);margin-top:6px;">📍 Attendance will be marked with location & time</div>
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">February 2025</h3></div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center;font-size:12px;">
              ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dName) => `<strong style="color:var(--text-500);">${dName}</strong>`).join('')}
              <div></div><div></div><div></div><div></div><div></div><div></div><div>1</div>
              ${Array.from({ length: 28 }, (_, i) => {
                const day = i + 1;
                if (day === 1) return '';
                const bg = day === 19 ? 'border:2px solid #2563eb;font-weight:800;' : day === 20 ? 'background:#fef3c7;' : (day >= 3 && day <= 18 && day % 7 !== 2 && day % 7 !== 1) ? 'background:#dcfce7;color:#15803d;' : '';
                return `<div style="padding:5px;border-radius:999px;${bg}">${day}</div>`;
              }).join('')}
            </div>
          </div>
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">Attendance Summary</h3>
            <p style="font-size:13px;margin:4px 0;">Working Days: <strong>20</strong> • Attended: <strong style="color:#15803d;">18 (90%)</strong> • Leaves: <strong>2</strong> • Absent: <strong>0</strong></p>
            <div style="background:#f8fafc;border:1px solid var(--border);border-radius:12px;padding:10px;margin-top:10px;font-size:12.5px;">
              <strong>Today's Details</strong><br>Marked At: ${myAtt.checkIn || '09:14 AM'}<br>Location: Office – Head Office
            </div>
          </div>
        </div>`;
    }

    if (st.page === 'projects') {
      // Matches image copy 28
      const cats = ['Assigned Projects', 'In Progress', 'Under Review', 'Rejected', 'Completed'];
      return `
        <div class="page-head"><div><h1 class="page-title">My Projects</h1><p style="margin:2px 0 0;font-size:12.5px;color:var(--text-500);">View your assigned projects, update progress, upload drawings and track approval status.</p></div></div>
        <div class="kpi-grid-4">
          <div class="kpi-card" style="background:#eefaf2;"><div><div class="kpi-label">Assigned Projects</div><div class="kpi-val">${myProjects.length}</div></div></div>
          <div class="kpi-card" style="background:#eff6ff;"><div><div class="kpi-label">In Progress</div><div class="kpi-val">${myProjects.filter((p) => p.status === 'In Progress').length}</div></div></div>
          <div class="kpi-card" style="background:#fffbeb;"><div><div class="kpi-label">Under Review</div><div class="kpi-val">${myProjects.filter((p) => p.status === 'Under Review').length}</div></div></div>
          <div class="kpi-card" style="background:#eefaf2;"><div><div class="kpi-label">Completed</div><div class="kpi-val">3</div></div></div>
        </div>
        <div class="chips-scroll">${cats.map((c, idx) => `<button type="button" class="chip ${idx === 0 ? 'active' : ''}">${c}</button>`).join('')}</div>
        <div class="list-stack">
          ${myProjects.slice(0, 6).map((p) => `
            <div class="card">
              <div style="display:flex;gap:12px;align-items:center;margin-bottom:8px;">
                ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
                <div style="flex:1;min-width:0;"><div style="font-size:11px;color:var(--text-400);">${p.id}</div><strong style="font-size:15px;">${p.title}</strong><div style="font-size:12px;color:var(--text-500);">Start: ${p.startDate}</div></div>
                <span class="status-pill st-green">${p.status}</span>
              </div>
              <div class="h-stepper">${EMP_7_STEPS.map((s) => `<div class="h-step ${s.st}"><span class="h-dot">${s.st === 'done' ? '✓' : s.st === 'active' ? '●' : ''}</span><span>${s.lbl}</span></div>`).join('')}</div>
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px;"><span>Overall Progress</span><strong>${p.progress}%</strong></div>
              <div class="progress-track" style="margin-bottom:10px;"><div class="progress-fill" style="width:${p.progress}%"></div></div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="chip" style="background:#eff6ff;color:#1d4ed8;" data-go="approvals">Upload Drawings</button>
                <button type="button" class="chip" style="background:#f5f3ff;color:#6d28d9;" data-go="approvals">Upload Review</button>
                <button type="button" class="chip" style="background:#eefaf2;color:#15803d;" data-emp-proj="${p.id}">Project Details ›</button>
              </div>
            </div>`).join('')}
        </div>`;
    }

    if (st.page === 'projectDetail') {
      // Matches image copy 29
      const p = myProjects.find((x) => x.id === st.selectedProjectId) || myProjects[0];
      const sub = ['overview', 'documents', 'reviews', 'approvals', 'queries'].includes(st.projectSubTab) ? st.projectSubTab : 'overview';
      const pDocs = d.documents.filter((doc) => doc.projectId === p.id);
      return `
        <div class="page-head"><div style="display:flex;align-items:center;gap:10px;"><button type="button" class="chip" data-go="projects">← Back</button><h1 class="page-title">Project Details</h1></div></div>
        <div class="card">
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
            ${M.renderAutoPhoto({ id: p.id, title: p.title, location: p.location, section: 'All Projects' }, p.coverImg, 'auto-thumb')}
            <div style="flex:1;"><div style="font-size:11px;color:var(--text-400);">${p.id}</div><h2 style="margin:0;font-size:17px;">${p.title}</h2><div style="font-size:12px;color:var(--text-500);">Start Date: ${p.startDate}</div></div>
            <span class="status-pill st-green">${p.status}</span>
          </div>
          <div class="h-stepper">${EMP_7_STEPS.map((s) => `<div class="h-step ${s.st}"><span class="h-dot">${s.st === 'done' ? '✓' : s.st === 'active' ? '●' : ''}</span><span>${s.lbl}</span></div>`).join('')}</div>
        </div>
        <div class="chips-scroll">
          ${[['overview', 'Overview'], ['documents', 'Documents'], ['reviews', 'Reviews'], ['approvals', 'Approvals'], ['queries', 'Queries']].map(([k, l]) => `<button type="button" class="chip ${sub === k ? 'active' : ''}" data-epd="${k}">${l}</button>`).join('')}
        </div>
        <div class="grid-2">
          <div class="card"><h3 class="card-title" style="margin-bottom:8px;">Project Information</h3><p style="font-size:13px;"><strong>Project Name:</strong> ${p.title}<br><strong>Details:</strong> ${p.description}<br><strong>Location:</strong> ${p.location}<br><strong>Start:</strong> ${p.startDate} • <strong>Completion:</strong> ${p.expectedCompletion}</p></div>
          <div class="card"><h3 class="card-title" style="margin-bottom:8px;">Recent Update & Next Action</h3><p style="font-size:13px;">✅ <strong>Drawings Submitted:</strong> Updated drawings uploaded and sent for review.<br><br>📅 <strong>Next Action:</strong> Approval Review (Expected 22 Feb 2025)</p></div>
        </div>
        <div class="card">
          <div class="card-title-row"><h3 class="card-title">Project Documents</h3><button type="button" class="btn-primary btn-sm" data-go="approvals">Upload Document</button></div>
          <div class="list-stack">${pDocs.map((doc) => `<div class="list-row"><strong style="flex:1;">${doc.name}</strong><span class="status-pill ${doc.status === 'Approved' ? 'st-green' : doc.status === 'Pending' ? 'st-amber' : 'st-red'}">${doc.status === 'Pending' ? 'Under Review' : doc.status}</span><button type="button" class="chip" data-dl-ed="${doc.name}">⬇</button></div>`).join('')}</div>
        </div>
        <div style="display:flex;gap:10px;">
          <button type="button" class="btn-outline" style="flex:1;" data-go="approvals">Raise Query</button>
          <button type="button" class="btn-primary" style="flex:1;" data-go="approvals">Upload Drawings / Review</button>
        </div>`;
    }

    if (st.page === 'meetings') {
      return `
        <div class="page-head"><h1 class="page-title">My Meetings (${mtgs.length})</h1></div>
        <div class="grid-2">${mtgs.map((m) => `
          <div class="card">
            <div class="card-title-row"><strong>${m.title}</strong><span class="status-pill ${m.status === 'Upcoming' ? 'st-blue' : m.status === 'Completed' ? 'st-green' : 'st-red'}">${m.status.toUpperCase()}</span></div>
            <div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">📅 ${m.date} • 🕒 ${m.time} • ${m.mode}</div>
            <button type="button" class="btn-primary btn-sm" data-emp-join="${m.id}">${m.status === 'Upcoming' ? 'Join Meeting' : 'View Details'}</button>
          </div>`).join('')}</div>`;
    }

    if (st.page === 'approvals') {
      return `
        <div class="page-head"><h1 class="page-title">Upload Drawings / Work Update</h1></div>
        <div class="card">
          <div class="input-group"><select id="euProj">${myProjects.map((p) => `<option value="${p.id}">${p.title}</option>`).join('')}</select></div>
          <div class="input-group"><select id="euStage"><option>Site Verification</option><option>Drawings Submitted</option><option>Drawings Revised</option></select></div>
          <textarea id="euRem" class="textarea-box" placeholder="Remarks..." style="margin-bottom:10px;">Updated drawings uploaded and sent for admin approval.</textarea>
          <button type="button" id="euSubmitBtn" class="btn-primary">Submit for Admin Approval →</button>
        </div>`;
    }

    return renderSharedProfile(user);
  }

  function renderSharedProfile(user) {
    return `
      <div class="page-head"><h1 class="page-title">My Profile</h1></div>
      <div class="grid-2">
        <div class="card">
          <p><strong>Name:</strong> ${user.name}</p>
          <p><strong>Role:</strong> ${user.designation || user.role.toUpperCase()}</p>
          <p><strong>Email:</strong> ${user.email}</p>
          <p><strong>Phone:</strong> ${user.phone}</p>
          <button type="button" id="profLogoutBtn" class="btn-outline btn-danger">🚪 Logout</button>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Change Password</h3>
          <div class="input-group"><input id="cpOld" type="password" placeholder="Current Password" /></div>
          <div class="input-group"><input id="cpNew" type="password" placeholder="New Password" /></div>
          <button type="button" id="cpSavePwd" class="btn-primary">Update Password</button>
        </div>
      </div>`;
  }

  function bindEmployeeEvents(user, render) {
    const st = S.state;
    const d = st.data;
    document.querySelectorAll('[data-emp-proj]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.empProj; st.page = 'projectDetail'; st.projectSubTab = 'overview'; render(); }; });
    document.querySelectorAll('[data-epd]').forEach((el) => { el.onclick = () => { st.projectSubTab = el.dataset.epd; render(); }; });
    document.querySelectorAll('[data-dl-ed]').forEach((el) => { el.onclick = () => S.downloadTextFile(el.dataset.dlEd, `File: ${el.dataset.dlEd}`); });
    document.querySelectorAll('[data-emp-join]').forEach((el) => { el.onclick = () => S.toast('Opening meeting room...'); });
    if (document.getElementById('empCheckBtn')) document.getElementById('empCheckBtn').onclick = () => {
      let a = d.attendance.find((x) => x.employeeId === user.id);
      if (!a) { a = { id: `att-${Date.now()}`, employeeId: user.id, date: 'Today', checkIn: '', checkOut: '', status: 'Not Checked In' }; d.attendance.unshift(a); }
      if (a.status !== 'Present' && a.status !== 'Attended') { a.status = 'Present'; a.checkIn = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); S.toast('Attendance marked!'); }
      else { a.checkOut = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); a.status = 'Checked Out'; S.toast('Checked Out!'); }
      S.persist(); render();
    };
    if (document.getElementById('euSubmitBtn')) document.getElementById('euSubmitBtn').onclick = () => {
      const pid = document.getElementById('euProj').value;
      const stage = document.getElementById('euStage').value;
      d.updateApprovals.unshift({
        id: `upd-${Date.now()}`, projectId: pid, title: `${stage} – Update Submitted`, stage,
        prevStatus: 'In Progress', proposedStatus: 'Under Review', progress: 80, submittedBy: user.name,
        employeeId: user.id, date: 'Today', remarks: document.getElementById('euRem').value,
        photo: S.SITE_PHOTO_SVG, attachments: ['Drawings.pdf'], status: 'Pending', adminRemarks: ''
      });
      S.persist(); S.toast('Submitted for Admin approval!'); st.page = 'dashboard'; render();
    };
  }

  window.EmployeePortal = { EMP_SIDEBAR, EMP_FOOTER, renderEmployeePage, bindEmployeeEvents, renderSharedProfile };
})();
