(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;

  const EMP_SIDEBAR = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'My Projects'],
    ['tasks', M.I('tasks'), 'My Tasks'],
    ['approvals', M.I('approvals'), 'Approvals & Updates'],
    ['siteVisits', M.I('siteVisits'), 'Site Visits'],
    ['documents', M.I('documents'), 'Documents & Drawings'],
    ['queries', M.I('queries'), 'Queries & Objections'],
    ['attendance', M.I('attendance'), 'Attendance'],
    ['profile', M.I('employees'), 'My Profile'],
  ];

  const EMP_FOOTER = [
    ['dashboard', M.I('dashboard'), 'Home'],
    ['projects', M.I('projects'), 'Projects'],
    ['tasks', M.I('tasks'), 'Tasks'],
    ['approvals', M.I('approvals'), 'Approvals'],
    ['profile', M.I('employees'), 'Profile'],
  ];

  function renderEmployeePage(user) {
    const st = S.state;
    const d = st.data;
    const myProjects = d.projects.filter((p) => p.employeeIds.includes(user.id));
    const myTasks = d.tasks.filter((t) => t.employeeId === user.id);
    const myUpdates = d.updateApprovals.filter((u) => u.employeeId === user.id);
    const myAtt = d.attendance.find((a) => a.employeeId === user.id) || { status: 'Not Checked In', checkIn: '', checkOut: '' };

    if (st.page === 'dashboard') {
      const activeProj = myProjects[0];
      return `
        <div class="card" style="display:flex;align-items:center;gap:12px;">
          <div class="row-icon" style="width:52px;height:52px;border-radius:999px;font-size:24px;">👷</div>
          <div style="flex:1;">
            <h2 style="margin:0;font-size:19px;">Good morning, ${user.name}</h2>
            <span class="status-pill st-green" style="margin-top:4px;">🪖 ${user.designation || user.empRole}</span>
          </div>
        </div>

        <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="row-icon">📅</div>
            <div><strong>Attendance</strong><div style="font-size:12px;color:var(--text-500);">Today's Status: <span style="color:${myAtt.status === 'Present' ? 'var(--green-600)' : 'var(--amber-700)'};font-weight:700;">${myAtt.status}</span></div></div>
          </div>
          <button type="button" id="empCheckBtn" class="btn-primary btn-sm">${myAtt.status === 'Present' ? 'Check Out' : '↪ Check In'}</button>
        </div>

        <div class="kpi-grid-4">
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">📚</div><div><div class="kpi-val">${myProjects.length}</div><div class="kpi-label">Assigned Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">👷</div><div><div class="kpi-val">${myProjects.filter((p) => p.status === 'In Progress').length}</div><div class="kpi-label">Ongoing Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="tasks"><div class="kpi-icon">☑️</div><div><div class="kpi-val">${myTasks.filter((t) => t.category === 'Today').length}</div><div class="kpi-label">Today's Tasks</div></div></button>
          <button type="button" class="kpi-card" data-go="tasks"><div class="kpi-icon danger">⚠️</div><div><div class="kpi-val">${myTasks.filter((t) => t.priority === 'High').length}</div><div class="kpi-label">Urgent Tasks</div></div></button>
          <button type="button" class="kpi-card" data-go="tasks"><div class="kpi-icon danger">🕒</div><div><div class="kpi-val">${myTasks.filter((t) => t.status === 'Overdue').length}</div><div class="kpi-label">Overdue Task</div></div></button>
          <button type="button" class="kpi-card" data-go="approvals"><div class="kpi-icon">📋</div><div><div class="kpi-val">${myUpdates.filter((u) => u.status === 'Pending').length}</div><div class="kpi-label">Pending Approvals</div></div></button>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">Today's Tasks</h3><button type="button" class="link-btn" data-go="tasks">View All →</button></div>
            <div class="list-stack">
              ${myTasks.slice(0, 2).map((t) => {
                const pr = d.projects.find((p) => p.id === t.projectId);
                return `
                  <div class="list-row">
                    <div class="row-icon">📄</div>
                    <div style="flex:1;min-width:0;"><strong>${t.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${pr?.title || ''}<br>📅 Due ${t.dueDate}</div></div>
                    <div style="text-align:right;">
                      <span class="status-pill ${t.priority === 'High' ? 'st-red' : 'st-green'}">${t.priority === 'High' ? 'Urgent' : t.status}</span>
                      <div><button type="button" class="link-btn" data-emp-upd-task="${t.id}" style="margin-top:4px;">View Task →</button></div>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>
          ${activeProj ? `
            <div class="card">
              <div class="card-title-row"><h3 class="card-title">Active Project</h3><button type="button" class="link-btn" data-go="projects">View All →</button></div>
              <div style="display:flex;gap:12px;align-items:center;">
                <img src="${activeProj.coverImg}" alt="${activeProj.title}" style="width:100px;height:74px;border-radius:10px;object-fit:cover;border:1px solid var(--border);" />
                <div style="flex:1;">
                  <strong>${activeProj.title}</strong>
                  <div style="font-size:12px;color:var(--green-600);font-weight:700;margin:3px 0;">${activeProj.progress}% Approved</div>
                  <div class="progress-track"><div class="progress-fill" style="width:${activeProj.progress}%"></div></div>
                  <button type="button" class="chip" style="margin-top:8px;" data-go="projects">View Project →</button>
                </div>
              </div>
            </div>` : ''}
        </div>

        <div style="font-size:14.5px;font-weight:800;margin-bottom:8px;">Quick Links</div>
        <div class="kpi-grid-4">
          <button type="button" class="qa-btn" data-go="siteVisits">📍 Site Visits</button>
          <button type="button" class="qa-btn" data-go="documents">📄 Documents</button>
          <button type="button" class="qa-btn" data-go="queries">💬 Queries</button>
          <button type="button" class="qa-btn" data-go="attendance">📅 Attendance</button>
        </div>`;
    }

    if (st.page === 'projects') {
      return `
        <div class="page-head"><h1 class="page-title">My Assigned Projects (${myProjects.length})</h1></div>
        <div class="grid-2">${myProjects.map((p) => `
          <div class="card">
            <div style="display:flex;gap:12px;align-items:center;margin-bottom:8px;">
              <img src="${p.coverImg}" alt="${p.title}" style="width:82px;height:62px;border-radius:10px;object-fit:cover;border:1px solid var(--border);" />
              <div style="flex:1;"><strong>${p.title}</strong><div style="font-size:12px;color:var(--text-500);">📍 ${p.location} • ${p.floors} (${p.builtUpArea})</div><span class="status-pill st-green" style="margin-top:4px;">${p.status} • ${p.progress}% Approved</span></div>
            </div>
            <div style="font-size:12.5px;color:var(--text-700);"><strong>Scope:</strong> ${p.scope}<br><strong>Responsibility:</strong> ${user.responsibility || 'Assigned execution'} • <strong>Deadline:</strong> ${p.expectedCompletion}</div>
          </div>`).join('')}</div>`;
    }

    if (st.page === 'tasks') {
      const cats = ['All', 'Today', 'Urgent', 'Upcoming', 'Overdue', 'In Progress', 'Under Review', 'Completed'];
      const list = myTasks.filter((t) => {
        const mc = st.taskFilter === 'All' || t.category === st.taskFilter || t.status === st.taskFilter;
        const mq = !st.taskSearch || t.title.toLowerCase().includes(st.taskSearch.toLowerCase());
        return mc && mq;
      });
      return `
        <div class="page-head"><h1 class="page-title">My Tasks</h1></div>
        <div class="search-bar"><span>🔍</span><input id="empTaskSearch" value="${st.taskSearch}" placeholder="Search assigned tasks..." /></div>
        <div class="chips-scroll">${cats.map((c) => `<button type="button" class="chip ${st.taskFilter === c ? 'active' : ''}" data-etf="${c}">${c}</button>`).join('')}</div>
        <div class="grid-2">${list.map((t) => {
          const pr = d.projects.find((p) => p.id === t.projectId);
          return `
            <div class="card">
              <div class="card-title-row"><strong>📄 ${t.title}</strong><span class="status-pill ${t.priority === 'High' ? 'st-red' : 'st-blue'}">${t.status}</span></div>
              <div style="font-size:12px;color:var(--text-500);margin-bottom:6px;">${pr?.title || ''} • 📅 Due: ${t.dueDate} • 🚩 ${t.priority}</div>
              <div style="font-size:12.5px;color:var(--text-700);margin-bottom:10px;">${t.desc}</div>
              <button type="button" class="btn-primary btn-sm" data-emp-upd-task="${t.id}">Update Status →</button>
            </div>`;
        }).join('')}</div>`;
    }

    if (st.page === 'approvals') {
      const pend = myUpdates.filter((u) => u.status === 'Pending');
      const appr = myUpdates.filter((u) => u.status === 'Approved');
      const rej = myUpdates.filter((u) => u.status === 'Rejected');
      return `
        <div class="page-head"><h1 class="page-title">Submit Work Update</h1></div>
        <div class="grid-2">
          <div class="card">
            <div class="input-group"><select id="euProj">${myProjects.map((p) => `<option value="${p.id}">${p.title}</option>`).join('')}</select></div>
            <div class="input-group"><select id="euStage"><option>Site Verification</option><option>Design & Drawings</option><option>Client Approval</option><option>Application Submitted</option></select></div>
            <div class="input-group"><select id="euStatus"><option>Completed</option><option>In Progress</option><option>Delayed / Postponed</option></select></div>
            <div style="font-size:12.5px;font-weight:700;margin-bottom:4px;">Completion: <span id="euPctLbl">100</span>%</div>
            <input id="euPct" type="range" min="10" max="100" value="100" style="width:100%;margin-bottom:10px;accent-color:var(--green-600);" />
            <textarea id="euRem" class="textarea-box" placeholder="Remarks & work description..." style="margin-bottom:10px;">Site verification completed. Site conditions, plot dimensions and existing structures verified as per the approved plan.</textarea>
            <input type="file" id="euFile" class="hidden" />
            <button type="button" id="euAttachBtn" class="btn-outline" style="margin-bottom:10px;">☁️ Upload Photo / Video / Document</button>
            <div class="info-banner">ℹ️ Updates are published only after admin approval.</div>
            <button type="button" id="euSubmitBtn" class="btn-primary">Submit for Approval →</button>
          </div>
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">My Submissions</h3>
            <div class="kpi-grid-3">
              <div class="kpi-card" style="padding:10px;"><div><div class="kpi-val">${pend.length}</div><div class="kpi-label">Pending</div></div></div>
              <div class="kpi-card" style="padding:10px;"><div><div class="kpi-val">${appr.length}</div><div class="kpi-label">Approved</div></div></div>
              <div class="kpi-card" style="padding:10px;"><div><div class="kpi-val">${rej.length}</div><div class="kpi-label">Rejected</div></div></div>
            </div>
            <div class="list-stack">
              ${myUpdates.map((u) => `<div class="list-row"><div style="flex:1;"><strong>${u.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${u.date} • ${u.progress}% ${u.adminRemarks ? '• ' + u.adminRemarks : ''}</div></div><span class="status-pill ${u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' ? 'st-red' : 'st-amber'}">${u.status}</span></div>`).join('')}
            </div>
          </div>
        </div>`;
    }

    if (st.page === 'siteVisits') {
      const visits = d.siteVisits.filter((v) => v.employeeId === user.id);
      return `
        <div class="page-head"><h1 class="page-title">Assigned Site Visits</h1></div>
        <div class="grid-2">${visits.map((v) => `<div class="card"><div class="card-title-row"><strong>${v.purpose}</strong><span class="status-pill ${v.status === 'Approved' ? 'st-green' : 'st-amber'}">${v.status}</span></div><div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">📅 ${v.date} • 📍 ${v.location}</div><p style="font-size:13px;">${v.observations}</p>${v.status === 'Scheduled' ? `<button type="button" class="btn-primary btn-sm" data-comp-visit="${v.id}">Submit Inspection Report</button>` : ''}</div>`).join('')}</div>`;
    }

    if (st.page === 'documents') {
      return `
        <div class="page-head"><h1 class="page-title">Documents & Drawings</h1><button type="button" id="empUpDocBtn" class="btn-primary btn-sm">+ Upload Plan / Drawing</button></div>
        <div class="list-stack">${d.documents.map((doc) => `<div class="list-row"><div class="row-icon">📄</div><div style="flex:1;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.category} • ${doc.size} • ${doc.status}</div></div><button type="button" class="chip" data-dl-ed="${doc.name}">⬇ Download</button></div>`).join('')}</div>`;
    }

    if (st.page === 'queries') {
      const qs = d.queries.filter((q) => q.assignedTo === user.id);
      return `
        <div class="page-head"><h1 class="page-title">Queries & Objections</h1></div>
        <div class="grid-2">${qs.map((q) => `<div class="card"><div class="card-title-row"><strong>${q.title}</strong><span class="status-pill ${q.status === 'Resolved' ? 'st-green' : 'st-amber'}">${q.status}</span></div><p style="font-size:13px;">${q.desc}</p><div style="font-size:12px;color:var(--text-500);margin-bottom:8px;">Deadline: ${q.deadline}</div>${q.status !== 'Resolved' ? `<button type="button" class="btn-primary btn-sm" data-ans-q="${q.id}">Submit Resolution</button>` : ''}</div>`).join('')}</div>`;
    }

    if (st.page === 'attendance') {
      return `
        <div class="page-head"><h1 class="page-title">Attendance</h1><button type="button" id="empCheckBtn" class="btn-primary btn-sm">${myAtt.status === 'Present' ? 'Check Out' : 'Check In'}</button></div>
        <div class="card"><strong>Today:</strong> ${myAtt.status} ${myAtt.checkIn ? `(In: ${myAtt.checkIn})` : ''} ${myAtt.checkOut ? `(Out: ${myAtt.checkOut})` : ''}</div>`;
    }

    return renderSharedProfile(user);
  }

  function renderSharedProfile(user) {
    return `
      <div class="page-head"><h1 class="page-title">My Profile</h1></div>
      <div class="grid-2">
        <div class="card">
          <p><strong>Name:</strong> ${user.name}</p>
          <p><strong>Role:</strong> ${user.designation || user.role.toUpperCase()} ${user.empCode ? `(${user.empCode})` : ''}</p>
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
    if (document.getElementById('empCheckBtn')) document.getElementById('empCheckBtn').onclick = () => {
      let a = d.attendance.find((x) => x.employeeId === user.id);
      if (!a) { a = { id: `att-${Date.now()}`, employeeId: user.id, date: 'Today', checkIn: '', checkOut: '', status: 'Not Checked In', note: '' }; d.attendance.unshift(a); }
      if (a.status !== 'Present') { a.status = 'Present'; a.checkIn = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); S.toast('Checked In!'); }
      else { a.checkOut = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); a.status = 'Checked Out'; S.toast('Checked Out!'); }
      S.persist(); render();
    };
    document.querySelectorAll('[data-emp-upd-task]').forEach((el) => { el.onclick = () => { st.page = 'approvals'; render(); }; });
    document.querySelectorAll('[data-etf]').forEach((el) => { el.onclick = () => { st.taskFilter = el.dataset.etf; render(); }; });
    if (document.getElementById('empTaskSearch')) document.getElementById('empTaskSearch').oninput = (e) => { st.taskSearch = e.target.value; render(); };
    if (document.getElementById('euPct')) document.getElementById('euPct').oninput = (e) => { document.getElementById('euPctLbl').textContent = e.target.value; };
    if (document.getElementById('euAttachBtn')) document.getElementById('euAttachBtn').onclick = () => document.getElementById('euFile').click();
    if (document.getElementById('euSubmitBtn')) document.getElementById('euSubmitBtn').onclick = () => {
      const pid = document.getElementById('euProj').value;
      const stage = document.getElementById('euStage').value;
      const pct = Number(document.getElementById('euPct').value);
      const rem = document.getElementById('euRem').value.trim();
      d.updateApprovals.unshift({
        id: `upd-${Date.now()}`, projectId: pid, title: `${stage} – Update Submitted`, stage,
        prevStatus: 'In Progress', proposedStatus: `${document.getElementById('euStatus').value} (${pct}%)`,
        progress: pct, submittedBy: user.name, employeeId: user.id, date: 'Today', remarks: rem,
        photo: S.SITE_PHOTO_SVG, attachments: ['Work_Proof.pdf'], status: 'Pending', adminRemarks: ''
      });
      S.log(`Update submitted by ${user.name} (${stage})`);
      S.persist(); S.toast('Submitted for Admin approval!'); render();
    };
    document.querySelectorAll('[data-comp-visit]').forEach((el) => { el.onclick = () => { const v = d.siteVisits.find((x) => x.id === el.dataset.compVisit); if (v) { v.status = 'Under Review'; S.persist(); S.toast('Inspection report submitted'); render(); } }; });
    document.querySelectorAll('[data-dl-ed]').forEach((el) => { el.onclick = () => S.downloadTextFile(el.dataset.dlEd, `File: ${el.dataset.dlEd}`); });
    document.querySelectorAll('[data-ans-q]').forEach((el) => { el.onclick = () => { const q = d.queries.find((x) => x.id === el.dataset.ansQ); if (q) { q.response = 'Resolved and updated in drawings.'; q.status = 'Resolved'; S.persist(); render(); } }; });
    if (document.getElementById('empUpDocBtn')) document.getElementById('empUpDocBtn').onclick = () => {
      d.documents.unshift({ id: `doc-${Date.now()}`, projectId: 'PRJ-2025-001', name: 'Revised_Plan_v3.pdf', category: 'Building Plans', size: '2.1 MB', version: 'v3.0', uploadedBy: user.name, status: 'Pending', customerVisible: false });
      S.persist(); S.toast('Drawing submitted for Admin approval'); render();
    };
  }

  window.EmployeePortal = { EMP_SIDEBAR, EMP_FOOTER, renderEmployeePage, bindEmployeeEvents, renderSharedProfile };
})();
