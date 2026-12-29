(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;
  const st = S.state;

  const pathRole = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (['admin', 'employee', 'customer'].includes(pathRole)) st.loginRole = pathRole;
  const setupParam = new URLSearchParams(window.location.search).get('setup');
  let showSplash = !st.userId && !setupParam;

  const SANCTIONS_LOGO_SVG = (size = 44) => `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">
      <path d="M32 6L52 16.5V25L32 14.5L21 20.5L38 29.5L12 16.5L32 6Z" fill="#38BDF8"/>
      <path d="M12 16.5L43 32.5L52 27.5V36.5L32 47L12 36.5V27.5L23 33.2L12 27.5V16.5Z" fill="#2563EB"/>
      <path d="M52 36.5V47.5L32 58L12 47.5V39L32 49.5L43 43.5L28 35.8L52 36.5Z" fill="#1D4ED8"/>
    </svg>`;

  const LAPTOP_ILLUS_SVG = `
    <svg width="210" height="128" viewBox="0 0 240 148" fill="none">
      <circle cx="120" cy="76" r="56" fill="#E8F1FF"/>
      <path d="M188 112 C188 94, 204 82, 210 72 C202 88, 198 102, 196 112 Z" fill="#93C5FD"/>
      <path d="M196 112 C198 98, 212 92, 222 88 C212 100, 206 106, 202 112 Z" fill="#2563EB"/>
      <rect x="62" y="28" width="116" height="76" rx="8" fill="#1E3A8A"/>
      <rect x="68" y="34" width="104" height="64" rx="4" fill="#FFFFFF"/>
      <rect x="78" y="44" width="12" height="12" rx="3" fill="#2563EB"/>
      <path d="M81 50L83.5 52.5L87.5 47.5" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="96" y="47" width="60" height="6" rx="3" fill="#CBD5E1"/>
      <rect x="78" y="62" width="12" height="12" rx="3" fill="#2563EB"/>
      <path d="M81 68L83.5 70.5L87.5 65.5" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="96" y="65" width="48" height="6" rx="3" fill="#CBD5E1"/>
      <rect x="78" y="80" width="12" height="12" rx="3" fill="#DBEAFE"/>
      <path d="M81 86L83.5 88.5L87.5 83.5" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="96" y="83" width="54" height="6" rx="3" fill="#E2E8F0"/>
      <path d="M44 106H196L186 116H54L44 106Z" fill="#1D4ED8"/>
      <rect x="104" y="106" width="32" height="4" rx="2" fill="#93C5FD"/>
    </svg>`;

  const ROLE_SVG = {
    admin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>',
    employee: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    customer: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  };

  function renderModal(user) {
    const m = st.modal;
    if (!m) return '';
    const d = st.data;
    const isAdmin = user.role === 'admin';

    if (m === 'createProject' && isAdmin) {
      const custs = d.users.filter((u) => u.role === 'customer');
      const emps = d.users.filter((u) => u.role === 'employee');
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Create Project</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="cpTitle" placeholder="Project Name *" /></div>
          <div class="form-grid-2">
            <div class="input-group"><select id="cpType"><option>Residential</option><option>Commercial</option><option>Apartment</option><option>Industrial</option></select></div>
            <div class="input-group"><input id="cpLoc" placeholder="Location / Site *" /></div>
          </div>
          <div class="form-grid-2">
            <div class="input-group"><select id="cpCust">${custs.map((c) => `<option value="${c.id}">Client: ${c.name}</option>`).join('')}</select></div>
            <div class="input-group"><input id="cpVal" type="number" placeholder="Project Value (₹) *" value="500000" /></div>
          </div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Assign Employees:</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            ${emps.map((e, i) => `<label class="chip"><input type="checkbox" class="cp-emp-chk" value="${e.id}" ${i === 0 ? 'checked' : ''} /> ${e.name}</label>`).join('')}
          </div>
          <textarea id="cpDesc" class="textarea-box" placeholder="Project description & scope..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Create Project</button>
        </div></div>`;
    }

    if (m === 'addEmployee' && isAdmin) {
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Add Employee</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="form-grid-2">
            <div class="input-group"><input id="mName" placeholder="Full Name *" /></div>
            <div class="input-group"><input id="mEmpCode" value="EMP-${101 + d.users.filter((u) => u.role === 'employee').length}" placeholder="Employee ID *" /></div>
          </div>
          <div class="input-group"><input id="mEmail" placeholder="Email Address *" /></div>
          <div class="input-group"><input id="mPhone" placeholder="Mobile Number *" /></div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Work Mode *</div>
          <div class="input-group"><select id="mWorkMode"><option value="Work From Office">Work From Office</option><option value="Work From Home">Work From Home</option></select></div>
          <div class="form-grid-2">
            <div class="input-group"><select id="mRole">${S.EMPLOYEE_ROLES.map((r) => `<option value="${r.role}">${r.role}</option>`).join('')}</select></div>
            <div class="input-group"><select id="mStatus"><option>Active</option><option>Inactive</option></select></div>
          </div>
          <div class="input-group"><input id="mPwd" value="password123" placeholder="Password *" /></div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Assign Projects:</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            ${d.projects.map((p) => `<label class="chip"><input type="checkbox" class="ae-proj-chk" value="${p.id}" /> ${p.title}</label>`).join('')}
          </div>
          <button type="button" id="mSaveBtn" class="btn-primary">Create Employee Account</button>
        </div></div>`;
    }

    if (m === 'addCustomer' && isAdmin) {
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Add Customer</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="mName" placeholder="Customer Name *" /></div>
          <div class="input-group"><input id="mOrg" placeholder="Company / Organization" /></div>
          <div class="input-group"><input id="mPhone" placeholder="Mobile Number *" /></div>
          <div class="input-group"><input id="mEmail" placeholder="Email Address" /></div>
          <div class="input-group"><input id="mPwd" value="password123" placeholder="Initial Password *" /></div>
          <button type="button" id="mSaveBtn" class="btn-primary">Create Customer</button>
        </div></div>`;
    }

    if (typeof m === 'object' && m.type === 'viewCustomer' && isAdmin) {
      const c = d.users.find((x) => x.id === m.userId); if (!c) return '';
      const projs = d.projects.filter((p) => p.customerIds.includes(c.id));
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>${c.name} (${c.customerCode || c.id})</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <p style="font-size:13px;"><strong>Company:</strong> ${c.company}<br><strong>Mobile:</strong> ${c.phone}<br><strong>Email:</strong> ${c.email}<br><strong>Address:</strong> ${c.address || '—'}</p>
          <p style="font-size:13px;"><strong>Related Projects (${projs.length}):</strong> ${projs.map((p) => `${p.title} (${p.status})`).join(', ') || 'None'}</p>
          <button type="button" class="btn-primary btn-sm" id="mClose2">Close</button>
        </div></div>`;
    }

    if (typeof m === 'object' && m.type === 'custPassword' && isAdmin) {
      const c = d.users.find((x) => x.id === m.userId); if (!c) return '';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Customer Login Credentials — ${c.name}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div style="font-size:12.5px;color:var(--text-500);margin-bottom:10px;">Registered Mobile Number: <strong>${c.phone}</strong> (Passwords are stored securely as hashes)</div>
          <div class="input-group"><input id="cpwInp" value="${m.tempPwd || ''}" placeholder="Enter or Generate Password" /><button type="button" id="genPwdBtn" class="chip">Generate Password</button></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <button type="button" id="setPwdBtn" class="btn-primary btn-sm" style="flex:1;">Set / Reset Password</button>
            <button type="button" id="copyCredBtn" class="chip">Copy Login Details</button>
            <button type="button" id="shareCredBtn" class="chip">Share Login Details</button>
          </div>
        </div></div>`;
    }

    if (m === 'scheduleMeeting' && isAdmin) {
      const custs = d.users.filter((u) => u.role === 'customer');
      const emps = d.users.filter((u) => u.role === 'employee');
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Schedule Meeting</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="smTitle" placeholder="Meeting Title *" value="Project Review Meeting" /></div>
          <div class="form-grid-2">
            <div class="input-group"><select id="smProj">${d.projects.map((p) => `<option value="${p.id}">${p.title}</option>`).join('')}</select></div>
            <div class="input-group"><select id="smCust">${custs.map((c) => `<option value="${c.id}">Client: ${c.name}</option>`).join('')}</select></div>
          </div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Assigned Employees:</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            ${emps.map((e, i) => `<label class="chip"><input type="checkbox" class="sm-emp-chk" value="${e.id}" ${i === 0 ? 'checked' : ''} /> ${e.name}</label>`).join('')}
          </div>
          <div class="form-grid-2">
            <div class="input-group"><input id="smDate" type="date" value="2025-03-05" /></div>
            <div class="input-group"><select id="smMode"><option>Online (Zoom/Meet)</option><option>Office (In-Person)</option><option>Phone Meeting</option></select></div>
            <div class="input-group"><input id="smStart" value="11:00 AM" placeholder="Start Time" /></div>
            <div class="input-group"><input id="smEnd" value="12:00 PM" placeholder="End Time" /></div>
          </div>
          <div class="input-group"><input id="smLoc" placeholder="Location or Online Meeting Link" value="https://meet.google.com/sanctions-sync" /></div>
          <textarea id="smDesc" class="textarea-box" placeholder="Meeting description..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Schedule Meeting</button>
        </div></div>`;
    }

    if (typeof m === 'object' && m.type === 'reviewUpdate' && isAdmin) {
      const u = d.updateApprovals.find((x) => x.id === m.updateId); if (!u) return '';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Review Submission</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <p style="font-size:13px;"><strong>${u.title}</strong> • By ${u.submittedBy} (${u.date})</p>
          ${u.photo ? `<img src="${u.photo}" alt="Proof" style="width:100%;max-height:160px;object-fit:cover;border-radius:10px;margin-bottom:10px;" />` : ''}
          <textarea id="ruRem" class="textarea-box" style="margin-bottom:10px;">${u.remarks}</textarea>
          <div class="input-group"><input id="ruNote" placeholder="Admin decision note..." /></div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="ruAppBtn" class="btn-primary" style="flex:1;">Approve & Publish</button>
            <button type="button" id="ruRejBtn" class="btn-outline btn-danger" style="flex:1;">Reject</button>
          </div>
        </div></div>`;
    }

    if (m === 'addPayment' && isAdmin) {
      const custs = d.users.filter((u) => u.role === 'customer');
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Record Payment</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><select id="pmProj">${d.projects.map((p) => `<option value="${p.id}">${p.title}</option>`).join('')}</select></div>
          <div class="input-group"><select id="pmCust">${custs.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
          <div class="form-grid-2">
            <div class="input-group"><input id="pmAmt" type="number" placeholder="Amount (₹)" value="100000" /></div>
            <div class="input-group"><select id="pmMethod"><option>UPI</option><option>NEFT / RTGS</option><option>Bank Transfer</option><option>Cheque</option></select></div>
          </div>
          <div class="input-group"><input id="pmRef" value="TXN-${Date.now().toString().slice(-6)}" placeholder="Transaction Ref" /></div>
          <button type="button" id="mSaveBtn" class="btn-primary">Save Payment & Generate Invoice</button>
        </div></div>`;
    }

    if (typeof m === 'object' && m.type === 'invoice') {
      const pay = d.payments.find((x) => x.id === m.paymentId); if (!pay) return '';
      const pr = d.projects.find((p) => p.id === pay.projectId);
      const cust = d.users.find((u) => u.id === pay.customerId);
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Invoice — ${pay.invoiceNo}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="invoice-sheet" id="invPrintable">
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);padding-bottom:10px;margin-bottom:10px;">
              <div><strong style="font-size:17px;">SANCTIONS PROJECT</strong><div style="font-size:11.5px;color:var(--text-500);">Architecture & Building Approval Management</div></div>
              <div style="text-align:right;"><strong>${pay.invoiceNo}</strong><div style="font-size:11.5px;color:var(--text-500);">Date: ${pay.date}</div></div>
            </div>
            <p style="font-size:13px;margin:4px 0;"><strong>Billed To:</strong> ${cust?.name || 'Customer'} (${cust?.phone || ''})</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Project:</strong> ${pr?.title || pay.projectId} (${pay.projectId})</p>
            <p style="font-size:13px;margin:4px 0;"><strong>Payment Method:</strong> ${pay.method || 'Bank Transfer'} • <strong>Ref:</strong> ${pay.ref}</p>
            <div style="background:var(--green-50);padding:12px;border-radius:10px;margin-top:10px;display:flex;justify-content:space-between;align-items:center;">
              <strong>Amount Paid (${pay.status})</strong>
              <strong style="font-size:20px;color:#15803d;">${S.inr(pay.amount)}</strong>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <button type="button" id="dlInvPdfBtn" class="btn-primary" style="flex:1;">${M.I('download', 15)} Download Invoice PDF</button>
          </div>
        </div></div>`;
    }

    if (typeof m === 'object' && m.type === 'previewDoc') {
      const doc = d.documents.find((x) => x.id === m.docId); if (!doc) return '';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Preview: ${doc.name}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <p style="font-size:13px;color:var(--text-500);">Type: ${doc.type} • Version: ${doc.version} • Uploaded By: ${doc.uploadedBy} (${doc.uploadDate})</p>
          <img src="${M.generateRelatedSectionPhoto({ id: doc.id, title: doc.name, category: doc.type, section: 'Documents & Drawings' })}" alt="${doc.name}" style="width:100%;max-height:220px;object-fit:cover;border-radius:10px;margin-bottom:12px;" />
          <button type="button" class="btn-primary" onclick="window.SanctionsStore.downloadTextFile('${doc.name}', 'Sanctions File: ${doc.name}')">${M.I('download', 15)} Download</button>
        </div></div>`;
    }

    if (m === 'empUploadDoc' || m === 'empUploadDrw' || m === 'custUploadDoc') {
      const isDrw = m === 'empUploadDrw';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Upload ${isDrw ? 'Drawing' : 'Document'}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="udName" placeholder="${isDrw ? 'Drawing Name (e.g. Floor_Plan_v3.pdf)' : 'Document Name (e.g. Tax_Receipt.pdf)'}" /></div>
          <div class="input-group"><input id="udType" value="${isDrw ? 'Architectural Drawing' : 'Property Document'}" placeholder="Type" /></div>
          ${isDrw ? '<div class="form-grid-2"><div class="input-group"><input id="udDrwNo" value="DRW-A-105" placeholder="Drawing Number" /></div><div class="input-group"><input id="udVer" value="Rev 1" placeholder="Revision" /></div></div>' : ''}
          <textarea id="udDesc" class="textarea-box" placeholder="Description..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Upload to Project</button>
        </div></div>`;
    }

    if (m === 'empSubmitUpdate') {
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Submit Project Update</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="suTitle" placeholder="Submission Title *" /></div>
          <div class="form-grid-2">
            <div class="input-group"><select id="suType"><option>Document</option><option>Drawing</option><option>Site Visit</option></select></div>
            <div class="input-group"><input id="suFile" placeholder="Attached File Name (e.g. Plan_v2.pdf)" /></div>
          </div>
          <textarea id="suRem" class="textarea-box" placeholder="Describe completed work..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Submit for Tasks Approval</button>
        </div></div>`;
    }

    if (typeof m === 'object' && m.type === 'resubmitUpdate') {
      const u = d.updateApprovals.find((x) => x.id === m.updateId); if (!u) return '';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Revise & Resubmit</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div style="font-size:12px;background:#eff6ff;color:#1d4ed8;padding:8px;border-radius:8px;margin-bottom:10px;"><strong>Reviewer Instructions:</strong> ${u.adminRemarks}</div>
          <div class="input-group"><input id="rsFile" value="${(u.attachedFiles || [])[0] || ''}" placeholder="Updated File Name" /></div>
          <textarea id="rsRem" class="textarea-box" style="margin-bottom:10px;">${u.remarks}</textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Resubmit Update</button>
        </div></div>`;
    }

    if (m === 'raiseQuery') {
      const myProjs = user.role === 'customer' ? d.projects.filter((p) => p.customerIds.includes(user.id)) : d.projects.filter((p) => p.employeeIds.includes(user.id));
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Raise Query</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><select id="rqProj">${myProjs.map((p) => `<option value="${p.id}">${p.title}</option>`).join('')}</select></div>
          <div class="input-group"><input id="rqTitle" placeholder="Query Title *" /></div>
          <textarea id="rqDesc" class="textarea-box" placeholder="Query description..." style="margin-bottom:10px;"></textarea>
          <div class="input-group"><input id="rqAtt" placeholder="Attachment filename (optional)" /></div>
          <button type="button" id="mSaveBtn" class="btn-primary">Submit Query</button>
        </div></div>`;
    }

    return '';
  }

  function render() {
    const root = document.getElementById('siteRoot');

    if (setupParam) {
      const setupUser = st.data.users.find((u) => u.setupToken === setupParam);
      root.innerHTML = `
        <div class="login-page">
          <div class="login-container" style="max-width:440px;display:block;">
            <div class="login-form-pane">
              <div style="display:flex;align-items:center;gap:9px;margin-bottom:8px;">${SANCTIONS_LOGO_SVG(36)}<span style="font-size:24px;font-weight:800;color:#0f172a;">Sanctions Project</span></div>
              ${setupUser ? `
                <h2 class="login-heading">Set Your Password</h2>
                <p style="font-size:13px;color:var(--text-500);margin:0 0 14px;text-align:center;">Account: <strong>${setupUser.name}</strong> (${setupUser.phone})</p>
                <div class="input-group"><input id="stpNew" type="password" placeholder="Enter new password (min 6 chars)" /></div>
                <div class="input-group"><input id="stpConf" type="password" placeholder="Confirm password" /></div>
                <button type="button" id="stpSaveBtn" class="btn-login-blue">Save Password & Go to Login</button>
              ` : `
                <h2 class="login-heading">Invalid or Expired Link</h2>
                <p style="font-size:13px;color:var(--text-500);text-align:center;">Please request a new password setup link from Sanctions Project Admin.</p>
                <a href="/" class="btn-login-blue" style="text-decoration:none;">Back to Login</a>
              `}
            </div>
          </div>
        </div>`;
      if (document.getElementById('stpSaveBtn')) document.getElementById('stpSaveBtn').onclick = () => {
        const p1 = document.getElementById('stpNew').value;
        const p2 = document.getElementById('stpConf').value;
        if (p1.length < 6) return S.toast('Password must be at least 6 characters');
        if (p1 !== p2) return S.toast('Passwords do not match');
        setupUser.passwordHash = S.hashPwd(p1);
        setupUser.setupToken = S.generateToken();
        S.persist(); S.toast('Password set! Redirecting to login...');
        window.location.href = '/';
      };
      return;
    }

    const user = st.data.users.find((u) => u.id === st.userId);

    if (!user && showSplash) {
      root.innerHTML = `
        <div class="splash-screen" id="skipSplash">
          <svg class="splash-waves" viewBox="0 0 390 844" preserveAspectRatio="none">
            <path d="M-40 180 C 90 120, 220 260, 420 140 L 420 0 L -40 0 Z" fill="#0B2247" opacity="0.55"/>
            <path d="M-20 670 C 90 610, 190 780, 320 860 L -20 860 Z" fill="#2563EB"/>
            <path d="M-20 735 C 100 685, 220 810, 360 860 L -20 860 Z" fill="#38BDF8" opacity="0.72"/>
          </svg>
          <div class="splash-content">
            ${SANCTIONS_LOGO_SVG(84)}
            <h1 class="splash-title">Sanctions</h1>
            <p class="splash-tagline">Work • Assign • Review • Approve</p>
          </div>
        </div>`;
      document.getElementById('skipSplash').onclick = () => { showSplash = false; render(); };
      return;
    }

    if (!user) {
      const roles = [
        { role: 'admin', label: 'Admin', demo: 'admin@sanctionsproject.in' },
        { role: 'employee', label: 'Employee', demo: 'arjun@sanctionsproject.in' },
        { role: 'customer', label: 'Customer', demo: '9876543210' },
      ];
      const active = roles.find((r) => r.role === st.loginRole) || roles[0];
      root.innerHTML = `
        <div class="login-page">
          <div class="login-container">
            <div class="login-hero">
              <div style="display:flex;align-items:center;gap:10px;">${SANCTIONS_LOGO_SVG(40)}<span style="font-size:26px;font-weight:800;">Sanctions</span></div>
              <div class="login-hero-tagline">Work • Assign • Review • Approve</div>
              <p class="login-hero-desc">Role-separated portal for Admin, Employees, and Customers — synchronized in real time.</p>
              <div class="login-hero-list">
                <div>✅ Admin: Projects, Employees, Customers, Meetings, Payments & Approvals</div>
                <div>✅ Employee: Assigned Projects, Attendance, Meetings, Drawings & Updates</div>
                <div>✅ Customer: Project Tracking, Invoices, Meetings, Documents & Queries</div>
              </div>
            </div>
            <div class="login-form-pane">
              <div style="display:flex;align-items:center;gap:9px;margin-bottom:4px;">${SANCTIONS_LOGO_SVG(38)}<span style="font-size:28px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;">Sanctions</span></div>
              ${LAPTOP_ILLUS_SVG}
              <h2 class="login-heading">Login to Your Account</h2>
              <div class="role-tabs-grid">
                ${roles.map((r) => `<button type="button" class="role-tab-card ${st.loginRole === r.role ? 'active' : ''}" data-pick-role="${r.role}">${ROLE_SVG[r.role]}<span>${r.label}</span></button>`).join('')}
              </div>
              <div class="input-group"><span>✉️</span><input id="lId" placeholder="Registered Email / Mobile Number" /></div>
              <div class="input-group"><span>🔒</span><input id="lPwd" type="${st.showPwd ? 'text' : 'password'}" placeholder="Password" /><button type="button" id="eyeBtn" class="eye-btn">${st.showPwd ? '🙈' : '👁️'}</button></div>
              ${st.loginError ? `<div class="error-banner">${st.loginError}</div>` : ''}
              <button type="button" id="loginBtn" class="btn-login-blue">Login</button>
              <button type="button" id="forgotBtn" class="forgot-link">Forgot Password?</button>
              <button type="button" id="fillDemoBtn" class="demo-pill">Tap to fill demo (${active.label}): ${active.demo} / password123</button>
            </div>
          </div>
        </div>`;

      root.querySelectorAll('[data-pick-role]').forEach((b) => { b.onclick = () => { st.loginRole = b.dataset.pickRole; st.loginError = null; render(); }; });
      if (document.getElementById('eyeBtn')) document.getElementById('eyeBtn').onclick = () => { st.showPwd = !st.showPwd; render(); };
      document.getElementById('forgotBtn').onclick = () => S.toast('Contact Admin to reset your password.');
      document.getElementById('fillDemoBtn').onclick = () => {
        document.getElementById('lId').value = active.demo;
        document.getElementById('lPwd').value = 'password123';
      };
      document.getElementById('loginBtn').onclick = () => {
        const idv = document.getElementById('lId').value.trim().toLowerCase();
        const pwd = document.getElementById('lPwd').value;
        const found = st.data.users.find((u) => u.role === st.loginRole && ((u.email && u.email.toLowerCase() === idv) || u.phone === idv));
        if (!found) { st.loginError = `No ${st.loginRole} account found.`; render(); return; }
        if (found.status !== 'Active') { st.loginError = 'Account deactivated by Admin.'; render(); return; }
        if (!S.verifyPwd(pwd, found.passwordHash)) { st.loginError = 'Incorrect password.'; render(); return; }
        st.userId = found.id; st.page = 'dashboard'; st.loginError = null; st.notifOpen = false; S.persist(); S.toast(`Welcome, ${found.name}!`); render();
      };
      return;
    }

    const role = user.role;
    const brandTitle = role === 'admin' ? 'Sanctions Project' : role === 'employee' ? 'Sanctions Project' : 'Sanctions Project';
    const sideNav = role === 'admin' ? window.AdminPortal.ADMIN_SIDEBAR : role === 'employee' ? window.EmployeePortal.EMP_SIDEBAR : window.CustomerPortal.CUST_SIDEBAR;
    const footNav = role === 'admin' ? window.AdminPortal.ADMIN_MOBILE_FOOTER : role === 'employee' ? window.EmployeePortal.EMP_FOOTER : window.CustomerPortal.CUST_FOOTER;
    const pendingBadge = st.data.updateApprovals.filter((u) => u.status === 'Pending').length;
    const myNotifs = st.data.notifications.filter((n) => n.targetRole === role && (!n.targetUserId || n.targetUserId === user.id));
    const unread = myNotifs.filter((n) => !n.read).length;

    let mainHtml = '';
    if (st.notifOpen) {
      mainHtml = `<div class="page-head"><h1 class="page-title">Notifications</h1><button type="button" id="markReadBtn" class="link-btn">Mark all read</button></div><div class="list-stack">${myNotifs.map((n) => `<div class="card" style="${!n.read ? 'border-color:var(--green-500);background:var(--green-50);' : ''}"><div class="card-title-row"><strong>${n.title}</strong><span style="font-size:11.5px;color:var(--text-400);">${n.time}</span></div><div style="font-size:13px;color:var(--text-700);">${n.message}</div></div>`).join('') || '<div class="card">No notifications.</div>'}</div>`;
    } else if (role === 'admin') {
      mainHtml = window.AdminPortal.renderAdminPage(user);
    } else if (role === 'employee') {
      mainHtml = window.EmployeePortal.renderEmployeePage(user);
    } else {
      mainHtml = window.CustomerPortal.renderCustomerPage(user);
    }

    root.innerHTML = `
      <div class="portal-layout">
        <aside class="site-sidebar">
          <div class="sidebar-brand">${S.LOGO_SVG(28)}<strong style="font-size:18px;">${brandTitle}</strong></div>
          <div class="sidebar-nav">
            ${sideNav.map(([k, ic, lbl]) => `
              <button type="button" class="sidebar-link ${!st.notifOpen && st.page === k ? 'active' : ''}" data-go="${k}">
                <span>${ic} ${lbl}</span>
                ${role === 'admin' && k === 'approvals' && pendingBadge ? `<span class="sidebar-badge">${pendingBadge}</span>` : ''}
              </button>`).join('')}
          </div>
          <button type="button" id="sideLogoutBtn" class="sidebar-logout">${M.I('logout', 16)} Logout</button>
        </aside>
        <div class="site-main">
          <header class="mobile-header">
            <button type="button" id="mobMenuBtn" class="icon-btn" style="font-size:20px;">${st.notifOpen ? '←' : '☰'}</button>
            <div style="display:flex;align-items:center;gap:8px;">${S.LOGO_SVG(24)}<strong style="font-size:16.5px;">${brandTitle}</strong></div>
            <button type="button" id="mobBellBtn" class="icon-btn">${M.I('bell', 18)}${unread ? '<span class="bell-dot"></span>' : ''}</button>
          </header>
          <header class="site-topbar">
            <strong style="font-size:17px;">${st.notifOpen ? 'Notifications' : (sideNav.find((x) => x[0] === st.page)?.[2] || brandTitle)}</strong>
            <div style="display:flex;align-items:center;gap:12px;">
              <button type="button" id="webBellBtn" class="icon-btn" style="border:1px solid var(--border);background:#f8fafc;width:36px;height:36px;">${M.I('bell', 18)}${unread ? '<span class="bell-dot"></span>' : ''}</button>
              <button type="button" class="chip active" data-go="${role === 'admin' ? 'settings' : 'profile'}">${user.name}</button>
            </div>
          </header>
          <main class="site-content">${mainHtml}</main>
          <nav class="mobile-bottom-nav">
            ${footNav.map(([k, ic, lbl]) => `<button type="button" class="bottom-tab ${!st.notifOpen && st.page === k ? 'active' : ''}" data-go="${k}"><span>${ic}</span><span>${lbl}</span></button>`).join('')}
          </nav>
        </div>
        ${st.drawerOpen ? `
          <div class="drawer-overlay" id="drawerOv"><div class="drawer-panel" onclick="event.stopPropagation()">
            <div class="sidebar-brand" style="padding:18px 14px;">${S.LOGO_SVG(26)}<strong>${brandTitle}</strong></div>
            <div class="sidebar-nav" style="padding:10px;">${sideNav.map(([k, ic, lbl]) => `<button type="button" class="sidebar-link ${st.page === k ? 'active' : ''}" data-go="${k}"><span>${ic} ${lbl}</span></button>`).join('')}</div>
            <button type="button" id="drawerLogoutBtn" class="sidebar-logout" style="margin:12px;">${M.I('logout', 16)} Logout</button>
          </div></div>` : ''}
        ${renderModal(user)}
      </div>`;

    document.querySelectorAll('[data-go]').forEach((el) => { el.onclick = () => { st.page = el.dataset.go; st.notifOpen = false; st.drawerOpen = false; st.docProjectViewId = null; render(); }; });
    const doLogout = () => { st.userId = null; st.drawerOpen = false; S.persist(); S.toast('Logged out'); render(); };
    if (document.getElementById('sideLogoutBtn')) document.getElementById('sideLogoutBtn').onclick = doLogout;
    if (document.getElementById('drawerLogoutBtn')) document.getElementById('drawerLogoutBtn').onclick = doLogout;
    if (document.getElementById('profLogoutBtn')) document.getElementById('profLogoutBtn').onclick = doLogout;
    if (document.getElementById('mobMenuBtn')) document.getElementById('mobMenuBtn').onclick = () => { if (st.notifOpen) st.notifOpen = false; else st.drawerOpen = true; render(); };
    if (document.getElementById('drawerOv')) document.getElementById('drawerOv').onclick = () => { st.drawerOpen = false; render(); };
    if (document.getElementById('mobBellBtn')) document.getElementById('mobBellBtn').onclick = () => { st.notifOpen = !st.notifOpen; render(); };
    if (document.getElementById('webBellBtn')) document.getElementById('webBellBtn').onclick = () => { st.notifOpen = !st.notifOpen; render(); };
    if (document.getElementById('markReadBtn')) document.getElementById('markReadBtn').onclick = () => { myNotifs.forEach((n) => { n.read = true; }); S.persist(); render(); };
    if (document.getElementById('cpSavePwd')) document.getElementById('cpSavePwd').onclick = () => {
      if (!S.verifyPwd(document.getElementById('cpOld').value, user.passwordHash)) return S.toast('Incorrect current password');
      const np = document.getElementById('cpNew').value; if (np.length < 6) return S.toast('Min 6 characters');
      user.passwordHash = S.hashPwd(np); S.persist(); S.toast('Password updated!'); render();
    };

    document.querySelectorAll('[data-open-modal]').forEach((el) => { el.onclick = () => { st.modal = el.dataset.openModal; render(); }; });
    if (document.getElementById('mOv')) document.getElementById('mOv').onclick = () => { st.modal = null; render(); };
    if (document.getElementById('mClose')) document.getElementById('mClose').onclick = () => { st.modal = null; render(); };
    if (document.getElementById('mClose2')) document.getElementById('mClose2').onclick = () => { st.modal = null; render(); };

    if (document.getElementById('genPwdBtn')) document.getElementById('genPwdBtn').onclick = () => { document.getElementById('cpwInp').value = S.generatePassword(8); };
    if (document.getElementById('setPwdBtn')) document.getElementById('setPwdBtn').onclick = () => {
      const c = st.data.users.find((x) => x.id === st.modal.userId);
      const pw = document.getElementById('cpwInp').value.trim();
      if (!c || pw.length < 6) return S.toast('Password must be at least 6 characters');
      c.passwordHash = S.hashPwd(pw);
      st.modal.tempPwd = pw;
      S.persist(); S.toast(`Password updated for ${c.name}!`);
    };
    if (document.getElementById('copyCredBtn')) document.getElementById('copyCredBtn').onclick = () => {
      const c = st.data.users.find((x) => x.id === st.modal.userId);
      const pw = document.getElementById('cpwInp').value.trim() || '(set password first)';
      const txt = `Sanctions Customer Portal Login\nMobile: ${c.phone}\nPassword: ${pw}`;
      navigator.clipboard?.writeText(txt).catch(() => {});
      S.toast('Login details copied!');
    };
    if (document.getElementById('shareCredBtn')) document.getElementById('shareCredBtn').onclick = () => {
      const c = st.data.users.find((x) => x.id === st.modal.userId);
      const pw = document.getElementById('cpwInp').value.trim() || '(set password first)';
      const txt = encodeURIComponent(`Sanctions Customer Login\nMobile: ${c.phone}\nPassword: ${pw}`);
      window.open(`https://wa.me/91${c.phone}?text=${txt}`, '_blank');
    };
    if (document.getElementById('dlInvPdfBtn')) document.getElementById('dlInvPdfBtn').onclick = () => { window.print(); };
    if (document.getElementById('ruAppBtn')) document.getElementById('ruAppBtn').onclick = () => {
      const u = st.data.updateApprovals.find((x) => x.id === st.modal.updateId);
      if (u) {
        u.status = 'Approved'; u.remarks = document.getElementById('ruRem').value; u.adminRemarks = document.getElementById('ruNote').value || 'Approved';
        const pr = st.data.projects.find((p) => p.id === u.projectId);
        if (pr) { pr.progress = u.progress; if (typeof u.stageIndex === 'number') pr.approvalStageIndex = u.stageIndex; }
        S.notify('employee', u.employeeId, 'Update Approved', `${u.title} approved by Admin.`);
        st.modal = null; S.persist(); S.toast('Approved & Published!'); render();
      }
    };
    if (document.getElementById('ruRejBtn')) document.getElementById('ruRejBtn').onclick = () => {
      const u = st.data.updateApprovals.find((x) => x.id === st.modal.updateId);
      if (u) { u.status = 'Rejected'; u.adminRemarks = document.getElementById('ruNote').value || 'Corrections requested'; st.modal = null; S.persist(); S.toast('Rejected'); render(); }
    };

    if (document.getElementById('mSaveBtn')) document.getElementById('mSaveBtn').onclick = () => {
      const m = st.modal;
      const d = st.data;
      if (m === 'createProject' && role === 'admin') {
        const title = document.getElementById('cpTitle').value.trim(); if (!title) return S.toast('Enter project name');
        const pid = `PRJ-2025-${String(d.projects.length + 1).padStart(3, '0')}`;
        const empIds = Array.from(document.querySelectorAll('.cp-emp-chk:checked')).map((x) => x.value);
        const custId = document.getElementById('cpCust').value;
        const loc = document.getElementById('cpLoc').value.trim() || 'Andhra Pradesh';
        d.projects.unshift({
          id: pid, title, description: document.getElementById('cpDesc').value || title, location: loc, assignedSite: loc,
          type: document.getElementById('cpType').value, createdDate: new Date().toISOString().slice(0, 10),
          startDate: new Date().toISOString().slice(0, 10), expectedCompletion: '2025-06-30',
          status: 'In Progress', approvalStageIndex: 0, progress: 10, value: Number(document.getElementById('cpVal').value || 0),
          drawingStatus: 'Pending', documentStatus: 'Pending', customerIds: [custId], employeeIds: empIds,
          coverImg: S.BUILDING_IMG(title, loc, pid),
        });
        empIds.forEach((eid) => S.notify('employee', eid, 'New Project Assigned', `You were assigned to ${title}.`));
        S.notify('customer', custId, 'New Project Created', `${title} is now active in your portal.`);
      } else if (m === 'addEmployee' && role === 'admin') {
        const name = document.getElementById('mName').value.trim(); if (!name) return S.toast('Enter employee name');
        const rInfo = S.EMPLOYEE_ROLES.find((x) => x.role === document.getElementById('mRole').value);
        const eid = `emp-${Date.now()}`;
        d.users.unshift({
          id: eid, empCode: document.getElementById('mEmpCode').value.trim(), name,
          designation: rInfo?.role || 'Staff', empRole: rInfo?.role || 'Staff', responsibility: rInfo?.resp || '',
          workMode: document.getElementById('mWorkMode').value, email: document.getElementById('mEmail').value.trim(),
          phone: document.getElementById('mPhone').value.trim(), passwordHash: S.hashPwd(document.getElementById('mPwd').value || 'password123'),
          role: 'employee', status: document.getElementById('mStatus').value,
          photo: M.generateRelatedSectionPhoto({ id: eid, title: name, section: 'Employees' }),
        });
        Array.from(document.querySelectorAll('.ae-proj-chk:checked')).forEach((chk) => {
          const pr = d.projects.find((p) => p.id === chk.value);
          if (pr && !pr.employeeIds.includes(eid)) pr.employeeIds.push(eid);
        });
      } else if (m === 'addCustomer' && role === 'admin') {
        const name = document.getElementById('mName').value.trim(); if (!name) return S.toast('Enter customer name');
        const cid = `cust-${Date.now()}`;
        d.users.unshift({
          id: cid, customerCode: `CUST-${101 + d.users.filter((u) => u.role === 'customer').length}`, name,
          company: document.getElementById('mOrg').value.trim() || 'Client', phone: document.getElementById('mPhone').value.trim(),
          email: document.getElementById('mEmail').value.trim(), passwordHash: S.hashPwd(document.getElementById('mPwd').value || 'password123'),
          role: 'customer', status: 'Active', photo: M.generateRelatedSectionPhoto({ id: cid, title: name, section: 'Customers' }),
        });
      } else if (m === 'scheduleMeeting' && role === 'admin') {
        const title = document.getElementById('smTitle').value.trim(); if (!title) return S.toast('Enter meeting title');
        const empIds = Array.from(document.querySelectorAll('.sm-emp-chk:checked')).map((x) => x.value);
        const custId = document.getElementById('smCust').value;
        d.meetings.unshift({
          id: `mtg-${Date.now()}`, title, projectId: document.getElementById('smProj').value, customerId: custId,
          employeeIds: empIds, date: document.getElementById('smDate').value, startTime: document.getElementById('smStart').value,
          endTime: document.getElementById('smEnd').value, mode: document.getElementById('smMode').value,
          locationOrLink: document.getElementById('smLoc').value, desc: document.getElementById('smDesc').value, status: 'Upcoming',
        });
        empIds.forEach((eid) => S.notify('employee', eid, 'Meeting Scheduled', `${title} on ${document.getElementById('smDate').value}`));
        S.notify('customer', custId, 'Meeting Scheduled', `${title} on ${document.getElementById('smDate').value}`);
      } else if (m === 'addPayment' && role === 'admin') {
        const amt = Number(document.getElementById('pmAmt').value || 0);
        d.payments.unshift({
          id: `pay-${Date.now()}`, projectId: document.getElementById('pmProj').value, customerId: document.getElementById('pmCust').value,
          type: 'Milestone Payment', amount: amt, date: new Date().toISOString().slice(0, 10),
          method: document.getElementById('pmMethod').value, ref: document.getElementById('pmRef').value,
          invoiceNo: `INV-2025-${String(d.payments.length + 1).padStart(3, '0')}`, status: 'Paid',
        });
      } else if (m === 'empUploadDoc' || m === 'empUploadDrw' || m === 'custUploadDoc') {
        const name = document.getElementById('udName').value.trim(); if (!name) return S.toast('Enter file name');
        const pr = d.projects.find((p) => p.id === st.selectedProjectId) || d.projects[0];
        const now = new Date();
        d.documents.unshift({
          id: `doc-${Date.now()}`, projectId: pr.id, customerId: pr.customerIds[0],
          kind: m === 'empUploadDrw' ? 'drawing' : 'document', name, type: document.getElementById('udType').value,
          drawingNumber: document.getElementById('udDrwNo')?.value || '',
          revision: document.getElementById('udVer')?.value || 'Rev 1',
          description: document.getElementById('udDesc')?.value || '',
          uploadedBy: user.name, uploadDate: now.toISOString().slice(0, 10),
          uploadTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          customerVisible: true,
        });
        S.log(`${m === 'empUploadDrw' ? 'Drawing' : 'Document'} ${name} uploaded by ${user.name}`, pr.id);
      } else if (m === 'empSubmitUpdate') {
        const pr = d.projects.find((p) => p.id === st.selectedProjectId) || d.projects[0];
        const title = document.getElementById('suTitle').value.trim() || 'Project Update';
        const subType = document.getElementById('suType').value;
        const fileName = document.getElementById('suFile').value.trim();
        const rem = document.getElementById('suRem').value.trim();
        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10);
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (fileName) {
          d.documents.unshift({
            id: `doc-${Date.now()}`, projectId: pr.id, customerId: pr.customerIds[0],
            kind: subType === 'Drawing' ? 'drawing' : 'document', name: fileName,
            type: subType, description: rem, uploadedBy: user.name,
            uploadDate: dateStr, uploadTime: timeStr, customerVisible: true,
          });
        }
        d.updateApprovals.unshift({
          id: `upd-${Date.now()}`, projectId: pr.id, submissionType: subType, title,
          submittedByRole: user.role, submittedBy: user.name, employeeId: user.id,
          date: dateStr, time: timeStr, remarks: rem,
          attachedFiles: fileName ? [fileName] : [], photo: S.SITE_PHOTO, status: 'Pending',
          reviewerName: '', reviewedAt: '', adminRemarks: '',
          comments: [{ by: user.name, role: user.role, text: rem || title, time: `${dateStr} ${timeStr}` }],
          history: [{ action: 'Submitted', by: user.name, time: `${dateStr} ${timeStr}` }],
        });
        S.notify('admin', null, 'New Task Approval Submission', `${user.name} submitted "${title}" for ${pr.title}.`);
        S.log(`Submission "${title}" by ${user.name}`, pr.id);
      } else if (typeof m === 'object' && m.type === 'resubmitUpdate') {
        const u = d.updateApprovals.find((x) => x.id === m.updateId);
        if (u) {
          const nowStr = new Date().toLocaleString();
          const newFile = document.getElementById('rsFile').value.trim();
          u.remarks = document.getElementById('rsRem').value.trim();
          if (newFile) u.attachedFiles = [newFile];
          u.status = 'Pending';
          u.comments = u.comments || [];
          u.comments.push({ by: user.name, role: user.role, text: `Resubmitted: ${u.remarks}`, time: nowStr });
          u.history = u.history || [];
          u.history.push({ action: 'Resubmitted', by: user.name, time: nowStr });
          S.notify('admin', null, 'Update Resubmitted', `${user.name} resubmitted "${u.title}".`);
        }
      } else if (m === 'raiseQuery') {
        const title = document.getElementById('rqTitle').value.trim(); if (!title) return S.toast('Enter query title');
        const pid = document.getElementById('rqProj').value;
        const pr = d.projects.find((p) => p.id === pid);
        const desc = document.getElementById('rqDesc').value.trim();
        const qid = `q-${Date.now()}`;
        d.queries.unshift({
          id: qid, projectId: pid, customerId: pr?.customerIds[0] || user.id, raisedById: user.id, raisedByName: user.name,
          title, desc, attachment: document.getElementById('rqAtt').value.trim(), date: new Date().toISOString().slice(0, 10),
          status: 'Open', unreadByAdmin: true, unreadByUser: false,
          messages: [{ id: `m-${Date.now()}`, senderId: user.id, senderName: user.name, role: user.role, text: desc || title, time: 'Just now' }],
        });
        st.selectedQueryId = qid;
        S.notify('admin', null, 'New Query Raised', `${user.name}: ${title}`);
      }
      st.modal = null; S.persist(); S.toast('Saved!'); render();
    };

    if (role === 'admin') window.AdminPortal.bindAdminEvents(render);
    else if (role === 'employee') window.EmployeePortal.bindEmployeeEvents(user, render);
    else window.CustomerPortal.bindCustomerEvents(user, render);
  }

  render();
  if (showSplash) {
    setTimeout(() => { if (showSplash) { showSplash = false; render(); } }, 1250);
  }
})();
