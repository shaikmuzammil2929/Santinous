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
    ['approvals', M.I('approvals'), 'Approvals'],
  ];

  function renderEmployeePage(user) {
    const st = S.state;
    const d = st.data;
    const myProjects = d.projects.filter((p) => (p.employeeIds || []).includes(user.id));
    const myMeetings = d.meetings.filter((m) => (m.employeeIds || []).includes(user.id));
    const upcomingMtgs = myMeetings.filter((m) => m.status === 'Upcoming');
    const todayStr = new Date().toISOString().slice(0, 10);
    const myAttList = d.attendance.filter((a) => a.employeeId === user.id);
    const todayAtt = myAttList.find((a) => a.date === todayStr);
    const myUpdates = d.updateApprovals.filter((u) => u.employeeId === user.id);

    if (st.page === 'dashboard') {
      return `
        <div class="hero-navy-card" style="background:linear-gradient(135deg,#0a1f33 0%,#0e4c36 100%);">
          <div>
            <div style="font-size:13px;color:#cbd5e1;">Welcome,</div>
            <h1 style="margin:2px 0 4px;font-size:22px;">${user.name}</h1>
            <div style="font-size:13px;color:#86efac;font-weight:700;">${user.designation || user.empRole || 'Team Member'} • ${user.workMode || 'Work From Office'}</div>
          </div>
          ${M.renderAutoPhoto({ id: user.id, title: `${user.name} ${user.designation}`, section: 'Employees' }, user.photo, 'auto-thumb')}
        </div>

        <div class="kpi-grid-4">
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('projects')}</div><div><div class="kpi-val">${myProjects.length}</div><div class="kpi-label">Assigned Projects</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon">${M.I('resume')}</div><div><div class="kpi-val">${myProjects.filter((p) => p.status === 'In Progress').length}</div><div class="kpi-label">In Progress</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon" style="background:#eff6ff;color:#1d4ed8;">${M.I('approvals')}</div><div><div class="kpi-val">${myProjects.filter((p) => p.status === 'Under Review').length}</div><div class="kpi-label">Under Review</div></div></button>
          <button type="button" class="kpi-card" data-go="projects"><div class="kpi-icon" style="background:#fef3c7;color:#b45309;">${M.I('hold')}</div><div><div class="kpi-val">${myProjects.filter((p) => p.status === 'On Hold').length}</div><div class="kpi-label">On Hold</div></div></button>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-title-row"><h3 class="card-title">${M.I('schedule', 16)} Upcoming Meetings (${upcomingMtgs.length})</h3><button type="button" class="link-btn" data-go="meetings">View All ›</button></div>
            <div class="list-stack">
              ${upcomingMtgs.map((m) => {
                const pr = d.projects.find((p) => p.id === m.projectId);
                return `
                  <div class="list-row">
                    <div class="row-icon">${M.I('video', 16)}</div>
                    <div style="flex:1;"><strong>${m.title}</strong><div style="font-size:11.5px;color:var(--text-500);">${pr?.title || ''} • ${m.date} (${m.startTime} - ${m.endTime})</div></div>
                    ${m.mode.includes('Online') && m.locationOrLink ? `<a href="${m.locationOrLink}" target="_blank" class="btn-primary btn-sm" style="text-decoration:none;">Join Meeting</a>` : `<span class="status-pill st-blue">${m.mode}</span>`}
                  </div>`;
              }).join('') || '<div style="font-size:13px;color:var(--text-500);">No upcoming meetings.</div>'}
            </div>
          </div>

          <div class="card">
            <div class="card-title-row"><h3 class="card-title">${M.I('attendance', 16)} Attendance Summary</h3><button type="button" class="link-btn" data-go="attendance">Mark / View ›</button></div>
            <p style="font-size:13px;margin:4px 0;">Today: <strong style="color:${todayAtt ? '#15803d' : '#b45309'};">${todayAtt ? `Present (${todayAtt.checkIn})` : 'Not Marked Yet'}</strong></p>
            <p style="font-size:13px;margin:4px 0;">Work Mode: <strong>${user.workMode || 'Work From Office'}</strong></p>
            <p style="font-size:13px;margin:4px 0;">Total Present Days: <strong>${myAttList.filter((a) => a.status === 'Present').length}</strong></p>
          </div>
        </div>

        <div class="card">
          <div class="card-title-row"><h3 class="card-title">My Submitted Updates (${myUpdates.length})</h3><button type="button" class="link-btn" data-go="projects">My Projects ›</button></div>
          <div class="list-stack">
            ${myUpdates.map((u) => {
              const pillCls = u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' ? 'st-red' : u.status === 'Modification Requested' ? 'st-blue' : 'st-amber';
              return `
                <div class="list-row" style="flex-wrap:wrap;">
                  <div class="row-icon">${M.I('approvals', 16)}</div>
                  <div style="flex:1;min-width:180px;">
                    <strong>${u.title}</strong>
                    <div style="font-size:11.5px;color:var(--text-500);">${u.date} ${u.time || ''} • ${u.remarks}</div>
                    ${u.adminRemarks ? `<div style="font-size:11.5px;color:#1d4ed8;margin-top:3px;"><strong>Reviewer Feedback:</strong> ${u.adminRemarks}</div>` : ''}
                  </div>
                  <span class="status-pill ${pillCls}">${u.status}</span>
                  ${u.status === 'Modification Requested' ? `<button type="button" class="btn-primary btn-sm" data-resub-upd="${u.id}">Revise & Resubmit</button>` : ''}
                </div>`;
            }).join('') || '<div style="font-size:13px;color:var(--text-500);">No project updates submitted yet.</div>'}
          </div>
        </div>`;
    }

    if (st.page === 'approvals') {
      const myExpenses = (d.expenses || []).filter((ex) => ex.submittedById === user.id);
      return `
        <div class="page-head"><h1 class="page-title">My Update Submissions (${myUpdates.length})</h1></div>
        <div class="list-stack">
          ${myUpdates.map((u) => {
            const pillCls = u.status === 'Approved' ? 'st-green' : u.status === 'Rejected' ? 'st-red' : u.status === 'Modification Requested' ? 'st-blue' : 'st-amber';
            return `
              <div class="card">
                <div class="card-title-row"><strong>${u.title}</strong><span class="status-pill ${pillCls}">${u.status}</span></div>
                <div style="font-size:12.5px;color:var(--text-700);margin-bottom:6px;">${u.remarks}</div>
                ${u.adminRemarks ? `<div style="font-size:12px;background:#eff6ff;color:#1d4ed8;padding:8px;border-radius:8px;margin-bottom:8px;"><strong>Reviewer Comment:</strong> ${u.adminRemarks}</div>` : ''}
                ${u.status === 'Modification Requested' ? `<button type="button" class="btn-primary btn-sm" data-resub-upd="${u.id}">Revise &amp; Resubmit</button>` : ''}
              </div>`;
          }).join('') || '<div class="card">No submissions yet.</div>'}
        </div>

        <div class="card" style="margin-top:16px;">
          <h3 class="card-title" style="margin-bottom:10px;">Submit Expense Request</h3>
          <div class="form-grid-2">
            <div class="input-group"><select id="expProj">${myProjects.map((p) => `<option value="${p.id}">${p.title}</option>`).join('') || '<option value="">No assigned projects</option>'}</select></div>
            <div class="input-group"><input id="expTitle" placeholder="Expense Title *" /></div>
            <div class="input-group"><select id="expCat"><option>Site Expense</option><option>Travel</option><option>Approval Fee</option><option>Material / Printing</option></select></div>
            <div class="input-group"><input id="expAmt" type="number" placeholder="Amount (INR) *" /></div>
          </div>
          <textarea id="expDesc" class="textarea-box" placeholder="Expense details / notes..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="empExpSubmitBtn" class="btn-primary btn-sm">Submit Expense Request</button>
        </div>

        <div class="card" style="margin-top:14px;">
          <h3 class="card-title" style="margin-bottom:10px;">My Expense Requests (${myExpenses.length})</h3>
          <div class="list-stack">
            ${myExpenses.map((ex) => {
              const pill = ex.status === 'Approved' ? 'st-green' : ex.status === 'Rejected' ? 'st-red' : 'st-amber';
              return `
                <div class="list-row">
                  <div style="flex:1;">
                    <strong>${ex.title}</strong> — <span style="color:var(--green-700);font-weight:700;">${S.inr(ex.amount)}</span>
                    <div style="font-size:11.5px;color:var(--text-500);">${ex.category} • ${ex.date} ${ex.feedback ? `• Admin: ${ex.feedback}` : ''}</div>
                  </div>
                  <span class="status-pill ${pill}">${ex.status}</span>
                </div>`;
            }).join('') || '<div style="font-size:13px;color:var(--text-500);">No expense requests submitted yet.</div>'}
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
              <div style="font-size:12px;color:var(--text-500);">Responsibility: <strong>${user.responsibility || user.designation}</strong> • Drawings: ${p.drawingStatus} • Docs: ${p.documentStatus}</div>
            </div>
          </div>
          <div style="font-size:13px;font-weight:800;margin-bottom:6px;">Project Progress Timeline (${p.progress}%)</div>
          ${window.AdminPortal.renderTimeline(p.approvalStageIndex || 0, p.status === 'On Hold')}
        </div>

        <div class="card">
          <div class="card-title-row"><h3 class="card-title">Project Actions</h3></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-primary btn-sm" data-open-modal="empUploadDoc">${M.I('upload', 14)} Upload Document</button>
            <button type="button" class="btn-primary btn-sm" data-open-modal="empUploadDrw">${M.I('drawings', 14)} Upload Drawing</button>
            <button type="button" class="chip" data-open-modal="empSubmitUpdate">${M.I('approvals', 14)} Submit Project Update</button>
            <button type="button" class="chip" data-open-modal="raiseQuery">${M.I('queries', 14)} Raise Query</button>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">Uploaded Documents & Drawings (${pDocs.length})</h3>
          <div class="list-stack">
            ${pDocs.map((doc) => `
              <div class="list-row">
                <div class="row-icon">${doc.kind === 'drawing' ? M.I('drawings', 15) : M.I('documents', 15)}</div>
                <div style="flex:1;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${doc.kind.toUpperCase()} • ${doc.type} • ${doc.version} • By ${doc.uploadedBy}</div></div>
                <span class="status-pill ${doc.status === 'Approved' ? 'st-green' : 'st-amber'}">${doc.status}</span>
                <button type="button" class="chip" data-dl-ed="${doc.name}">${M.I('download', 13)} Download</button>
              </div>`).join('') || '<div style="font-size:13px;color:var(--text-500);">No files uploaded for this project yet.</div>'}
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
      const assignedIds = myProjects.map((p) => p.id);
      const myDocs = d.documents.filter((doc) => assignedIds.includes(doc.projectId));
      return `
        <div class="page-head">
          <h1 class="page-title">Project Documents & Drawings</h1>
          <button type="button" class="btn-primary btn-sm" data-open-modal="empUploadDoc">${M.I('upload', 14)} Upload File</button>
        </div>
        <div class="list-stack">
          ${myDocs.map((doc) => {
            const pr = d.projects.find((p) => p.id === doc.projectId);
            return `
              <div class="list-row">
                <div class="row-icon">${doc.kind === 'drawing' ? M.I('drawings', 15) : M.I('documents', 15)}</div>
                <div style="flex:1;"><strong>${doc.name}</strong><div style="font-size:11.5px;color:var(--text-500);">${pr?.title || ''} • ${doc.kind.toUpperCase()} • ${doc.version}</div></div>
                <span class="status-pill ${doc.status === 'Approved' ? 'st-green' : 'st-amber'}">${doc.status}</span>
                <button type="button" class="chip" data-dl-ed="${doc.name}">${M.I('download', 13)} Download</button>
              </div>`;
          }).join('')}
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
      <div class="page-head"><h1 class="page-title">My Profile</h1></div>
      <div class="grid-2">
        <div class="card">
          <p><strong>Name:</strong> ${user.name}</p>
          <p><strong>Role:</strong> ${user.designation || user.role.toUpperCase()} ${user.empCode ? `(${user.empCode})` : user.customerCode ? `(${user.customerCode})` : ''}</p>
          <p><strong>Email:</strong> ${user.email}</p>
          <p><strong>Phone:</strong> ${user.phone}</p>
          ${user.workMode ? `<p><strong>Work Mode:</strong> ${user.workMode}</p>` : ''}
          <button type="button" id="profLogoutBtn" class="btn-outline btn-danger">${M.I('logout', 15)} Logout</button>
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
    document.querySelectorAll('[data-emp-proj]').forEach((el) => { el.onclick = () => { st.selectedProjectId = el.dataset.empProj; st.page = 'projectDetail'; render(); }; });
    document.querySelectorAll('[data-resub-upd]').forEach((el) => { el.onclick = () => { st.modal = { type: 'resubmitUpdate', updateId: el.dataset.resubUpd }; render(); }; });
    document.querySelectorAll('[data-dl-ed]').forEach((el) => { el.onclick = () => S.downloadTextFile(el.dataset.dlEd, `File: ${el.dataset.dlEd}`); });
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
