(function () {
  const S = window.SanctionsStore;
  const M = window.SanctionsMedia;
  const st = S.state;

  const pathRole = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (['admin', 'employee', 'customer'].includes(pathRole)) st.loginRole = pathRole;
  let recoveryMode = window.location.hash.includes('type=recovery') || new URLSearchParams(window.location.search).get('type') === 'recovery';
  let showSplash = !st.userId && !recoveryMode;
  const escAttr = (v) => String(v || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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
      const todayIso = new Date().toISOString().slice(0, 10);
      const gm = st.googleMeetStatus || {};
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Schedule Meeting</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-radius:10px;margin-bottom:10px;${gm.connected ? 'background:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;' : 'background:#fffbeb;border:1px solid #fde68a;color:#92400e;'}">
            <span style="font-size:12px;font-weight:700;">${gm.connected ? `✓ Google Meet Connected (${gm.email || 'Active'})` : '⚠ Google Calendar not connected yet'}</span>
            <button type="button" id="modalConnectGmeetBtn" class="chip" style="padding:4px 10px;font-size:11.5px;">${gm.connected ? 'Reconnect' : 'Connect Google Meet Now'}</button>
          </div>
          <div class="input-group"><input id="smTitle" placeholder="Meeting Title *" value="" /></div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Select Created Project *</div>
          <div class="input-group"><select id="smProj"><option value="">-- Select Project to Discuss * --</option>${d.projects.map((p) => `<option value="${p.id}">${p.title} (${p.id})</option>`).join('')}</select></div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Existing Customer (Optional)</div>
          <div class="input-group"><select id="smCust"><option value="">-- Optional: Select Existing Customer --</option>${custs.map((c) => `<option value="${c.id}">${c.name} (${c.phone || c.email})</option>`).join('')}</select></div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Select Available Employees:</div>
          <div class="input-group"><select id="smEmpDrop"><option value="">-- Select Employee --</option>${emps.map((e) => `<option value="${e.id}">${e.name} (${e.designation || 'Employee'})</option>`).join('')}</select></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            ${emps.map((e) => `<label class="chip"><input type="checkbox" class="sm-emp-chk" value="${e.id}" /> ${e.name}</label>`).join('') || '<span style="font-size:12px;color:var(--text-400);">No employees available.</span>'}
          </div>
          <div class="form-grid-2">
            <div class="input-group"><input id="smDate" type="date" value="${todayIso}" /></div>
            <div class="input-group"><select id="smMode"><option>Online (Zoom/Meet)</option><option>Office (In-Person)</option><option>Phone Meeting</option></select></div>
            <div class="input-group"><input id="smStart" value="11:00 AM" placeholder="Start Time" /></div>
            <div class="input-group"><input id="smEnd" value="12:00 PM" placeholder="End Time" /></div>
          </div>
          <div class="input-group"><input id="smLoc" placeholder="Office Location (for In-Person) — Google Meet link auto-generated for Online" /></div>
          <textarea id="smDesc" class="textarea-box" placeholder="Meeting description..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Schedule Meeting & Generate Google Meet</button>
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

    if (typeof m === 'object' && m.type === 'updatePayment' && isAdmin) {
      const pr = d.projects.find((p) => p.id === m.projectId) || d.projects[0];
      if (!pr) return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Record Payment</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <p style="font-size:13px;color:var(--text-500);">Create a project first before recording a payment.</p>
        </div></div>`;
      const pFin = S.getProjectFinancials(pr);
      return `
        <div class="modal-overlay" id="mOv" style="padding:10px;"><div class="modal-box" onclick="event.stopPropagation()" style="padding:0;overflow:hidden;max-height:92dvh;display:flex;flex-direction:column;">
          <div style="background:#15803d;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
            <strong style="font-size:15.5px;display:inline-flex;align-items:center;gap:8px;white-space:nowrap;">${M.I('payments', 16)}<span>Record Payment</span></strong>
            <button type="button" id="mClose" class="icon-btn" style="color:#fff;width:30px;height:30px;">✕</button>
          </div>
          <div style="padding:14px 16px;overflow-y:auto;flex:1;">
            <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Select Project *</div>
            <div class="input-group"><select id="upProjSel">${d.projects.map((p) => `<option value="${p.id}" ${p.id === pr.id ? 'selected' : ''}>${p.id} — ${p.title}</option>`).join('')}</select></div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">
              <div style="background:#eefaf2;border:1px solid #bbf7d0;border-radius:10px;padding:10px;text-align:center;"><div style="font-size:11px;color:#15803d;font-weight:700;">Total Payment</div><strong style="color:#15803d;font-size:15px;">${S.inr(pFin.totalValue)}</strong></div>
              <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px;text-align:center;"><div style="font-size:11px;color:#1d4ed8;font-weight:700;">Total Received</div><strong style="color:#1d4ed8;font-size:15px;">${S.inr(pFin.received)}</strong></div>
              <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:10px;text-align:center;"><div style="font-size:11px;color:#c2410c;font-weight:700;">Total Due</div><strong style="color:#c2410c;font-size:15px;">${S.inr(pFin.remaining)}</strong></div>
            </div>
            <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Today's Payment Amount *</div>
            <div class="input-group"><span style="font-weight:800;">₹</span><input id="upAmt" type="number" min="1" max="${pFin.remaining}" placeholder="Enter amount e.g. 5000" /></div>
            <div style="background:#eefaf2;border:1px solid #bbf7d0;border-radius:10px;padding:10px;margin-bottom:12px;">
              <div style="font-size:11.5px;font-weight:800;color:#15803d;margin-bottom:6px;">After This Payment</div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:12px;">
                <div><div style="color:var(--text-500);">Total Payment</div><strong>${S.inr(pFin.totalValue)}</strong></div>
                <div><div style="color:var(--text-500);">Total Received</div><strong id="upRecAfter" style="color:#15803d;">${S.inr(pFin.received)}</strong></div>
                <div><div style="color:var(--text-500);">Remaining Due</div><strong id="upRemAfter" style="color:#b91c1c;">${S.inr(pFin.remaining)}</strong></div>
              </div>
            </div>
            <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Payment Date *</div>
            <div class="input-group"><input id="upDate" type="date" value="${new Date().toISOString().slice(0, 10)}" /></div>
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;">Payment Method *</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              ${['Bank Transfer', 'UPI', 'Cash', 'Other'].map((pm, idx) => `<label class="chip"><input type="radio" name="upMethodRad" value="${pm}" ${idx === 0 ? 'checked' : ''} /> ${pm}</label>`).join('')}
            </div>
            <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Transaction / Reference No.</div>
            <div class="input-group"><input id="upRef" value="TXN-${Date.now().toString().slice(-6)}" placeholder="Enter transaction or reference number" /></div>
            <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Notes (Optional)</div>
            <div class="input-group"><input id="upRem" placeholder="Add payment notes..." /></div>
            <div style="display:flex;gap:10px;margin-top:8px;">
              <button type="button" id="mClose2" class="btn-outline" style="flex:1;border-color:var(--border-strong);color:var(--text-700);">Cancel</button>
              <button type="button" id="mSaveBtn" class="btn-primary" style="flex:1;" ${pFin.remaining <= 0 ? 'disabled' : ''}>${pFin.remaining <= 0 ? 'Fully Paid' : '✓ Record Payment'}</button>
            </div>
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
            <div class="input-group"><input id="pmAmt" type="number" placeholder="Amount (₹) *" value="" /></div>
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
      const ext = (doc.name.split('.').pop() || '').toLowerCase();
      const isImg = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
      const isPdf = ext === 'pdf';
      const pr = d.projects.find((x) => x.id === doc.projectId);
      const canCustReview = user.role === 'customer' && doc.kind === 'drawing' && pr && pr.customerApprovalStatus !== 'Approved';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Preview: ${doc.name}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <p style="font-size:12.5px;color:var(--text-500);margin-bottom:10px;">${doc.kind.toUpperCase()} • ${doc.type} • ${doc.drawingNumber ? `${doc.drawingNumber} • ` : ''}${doc.revision || doc.version} • By ${doc.uploadedBy} (${doc.uploadDate})</p>
          ${m.signedUrl && isImg ? `<img src="${m.signedUrl}" alt="${doc.name}" style="width:100%;max-height:320px;object-fit:contain;border-radius:10px;margin-bottom:12px;background:#f8fafc;" />`
            : m.signedUrl && isPdf ? `<iframe src="${m.signedUrl}" style="width:100%;height:360px;border:1px solid var(--border);border-radius:10px;margin-bottom:12px;"></iframe>`
            : `<div style="padding:18px;text-align:center;background:#f8fafc;border-radius:10px;margin-bottom:12px;font-size:13px;color:var(--text-500);">Preview not available for .${ext} files — click Download below to open.</div>`}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <button type="button" class="chip" onclick="window.SanctionsStore.downloadStorageFile('${doc.storagePath || ''}', '${doc.name}')">${M.I('download', 14)} Download</button>
            ${canCustReview ? `
              <button type="button" id="modalCustApproveBtn" data-proj-id="${pr.id}" class="btn-primary btn-sm" style="flex:1;">✓ Approved</button>
              <button type="button" id="modalCustRejectBtn" class="chip" style="border-color:#fca5a5;color:#b91c1c;">✕ Rejected</button>
            ` : ''}
          </div>
          ${canCustReview && m.showRejectBox ? `
            <div style="margin-top:8px;padding:10px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;">
              <div style="font-size:12px;font-weight:700;color:#b91c1c;margin-bottom:6px;">Reason for Rejection *</div>
              <textarea id="modalCustRejReason" class="textarea-box" placeholder="Enter why this drawing is rejected..." style="margin-bottom:8px;background:#fff;"></textarea>
              <button type="button" id="modalCustConfirmRejBtn" data-proj-id="${pr.id}" class="btn-primary btn-sm" style="background:#dc2626;">Submit Rejection</button>
            </div>
          ` : ''}
        </div></div>`;
    }

    if (m === 'admUploadDoc' || m === 'admUploadDrw' || m === 'empUploadDoc' || m === 'empUploadDrw' || m === 'custUploadDoc') {
      const isDrw = m === 'admUploadDrw' || m === 'empUploadDrw';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Upload ${isDrw ? 'Drawing(s)' : 'Document(s)'}</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="udFileInp" type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.dwg" /></div>
          <div class="input-group"><input id="udName" placeholder="${isDrw ? 'Drawing Name (optional, defaults to file name)' : 'Document Name (optional)'}" /></div>
          <div class="input-group"><input id="udType" value="${isDrw ? 'Architectural Drawing' : 'Project Document'}" placeholder="Category / Type" /></div>
          ${isDrw ? '<div class="form-grid-2"><div class="input-group"><input id="udDrwNo" value="DRW-A-101" placeholder="Drawing Number" /></div><div class="input-group"><input id="udVer" value="Rev 1" placeholder="Revision" /></div></div>' : ''}
          <textarea id="udDesc" class="textarea-box" placeholder="Description / Remarks..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Upload to Supabase Storage</button>
        </div></div>`;
    }

    if (m === 'empSubmitUpdate') {
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Submit Drawing / Design for Admin Approval</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div class="input-group"><input id="suTitle" placeholder="Drawing / Submission Title *" /></div>
          <div class="form-grid-2">
            <div class="input-group"><select id="suType"><option>Drawing</option><option>Design</option><option>Document</option></select></div>
            <div class="input-group"><input id="suFileInp" type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.dwg" /></div>
          </div>
          <textarea id="suRem" class="textarea-box" placeholder="Submission remarks..." style="margin-bottom:10px;"></textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Submit for Admin Approval</button>
        </div></div>`;
    }

    if (typeof m === 'object' && m.type === 'resubmitUpdate') {
      const u = d.updateApprovals.find((x) => x.id === m.updateId); if (!u) return '';
      return `
        <div class="modal-overlay" id="mOv"><div class="modal-box" onclick="event.stopPropagation()">
          <div class="card-title-row"><strong>Upload Revised Drawing (Next Submission)</strong><button type="button" id="mClose" class="icon-btn">✕</button></div>
          <div style="font-size:12px;background:#eff6ff;color:#1d4ed8;padding:8px;border-radius:8px;margin-bottom:10px;"><strong>Admin Feedback:</strong> ${u.adminRemarks}</div>
          <div class="input-group"><input id="rsFileInp" type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.dwg" /></div>
          <textarea id="rsRem" class="textarea-box" placeholder="Revision remarks..." style="margin-bottom:10px;">${u.remarks}</textarea>
          <button type="button" id="mSaveBtn" class="btn-primary">Submit Revised Drawing</button>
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

    if (recoveryMode) {
      root.innerHTML = `
        <div class="login-page">
          <div class="login-container" style="max-width:440px;display:block;">
            <div class="login-form-pane">
              <div style="display:flex;align-items:center;gap:9px;margin-bottom:8px;">${SANCTIONS_LOGO_SVG(36)}<span style="font-size:24px;font-weight:800;color:#0f172a;">Sanctions</span></div>
              <h2 class="login-heading">Set New Password</h2>
              <p style="font-size:13px;color:var(--text-500);margin:0 0 14px;text-align:center;">Enter a new password for your Sanctions Project account.</p>
              <div class="input-group"><input id="stpNew" type="password" placeholder="Enter new password (min 6 chars)" /></div>
              <div class="input-group"><input id="stpConf" type="password" placeholder="Confirm password" /></div>
              ${st.loginError ? `<div class="error-banner">${st.loginError}</div>` : ''}
              <button type="button" id="stpSaveBtn" class="btn-login-blue">Save Password &amp; Go to Login</button>
              <button type="button" id="stpBackBtn" class="forgot-link">Back to Login</button>
            </div>
          </div>
        </div>`;
      if (document.getElementById('stpBackBtn')) document.getElementById('stpBackBtn').onclick = () => { recoveryMode = false; st.loginError = null; window.history.replaceState({}, '', '/'); render(); };
      if (document.getElementById('stpSaveBtn')) document.getElementById('stpSaveBtn').onclick = async () => {
        const p1 = document.getElementById('stpNew').value;
        const p2 = document.getElementById('stpConf').value;
        if (p1.length < 6) { st.loginError = 'Password must be at least 6 characters.'; render(); return; }
        if (p1 !== p2) { st.loginError = 'Passwords do not match.'; render(); return; }
        const btn = document.getElementById('stpSaveBtn');
        btn.disabled = true; btn.textContent = 'Saving...';
        const { error } = await window.sb.auth.updateUser({ password: p1 });
        if (error) { st.loginError = error.message; render(); return; }
        await window.sb.auth.signOut().catch(() => {});
        recoveryMode = false; st.loginError = null;
        st.loginInfo = 'Password updated! You can now log in.';
        window.history.replaceState({}, '', '/');
        render();
      };
      return;
    }

    const user = st.currentUser;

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
        { role: 'admin', label: 'Admin' },
        { role: 'employee', label: 'Employee' },
        { role: 'customer', label: 'Customer' },
      ];
      root.innerHTML = `
        <div class="login-page">
          <div class="login-container">
            <div class="login-hero">
              <div style="display:flex;align-items:center;gap:10px;">${SANCTIONS_LOGO_SVG(40)}<span style="font-size:26px;font-weight:800;">Sanctions</span></div>
              <div class="login-hero-tagline">Work • Assign • Review • Approve</div>
              <p class="login-hero-desc">Role-separated portal for Admin, Employees, and Customers — backed by Supabase Authentication, PostgreSQL & Private Storage.</p>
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
              <div class="input-group"><span>✉️</span><input id="lId" type="text" value="${escAttr(st.loginEmail)}" placeholder="Email Address or Mobile Number" autocomplete="username" /></div>
              <div class="input-group"><span>🔒</span><input id="lPwd" type="${st.showPwd ? 'text' : 'password'}" value="${escAttr(st.loginPwd)}" placeholder="Password" autocomplete="current-password" /><button type="button" id="eyeBtn" class="eye-btn" aria-label="Toggle password visibility">${st.showPwd ? '🙈' : '👁️'}</button></div>
              ${st.loginError ? `<div class="error-banner">${st.loginError}</div>` : ''}
              ${st.loginInfo ? `<div style="width:100%;background:#dcfce7;color:#166534;border-radius:10px;padding:8px 12px;font-size:12.5px;font-weight:600;margin-bottom:10px;">${st.loginInfo}</div>` : ''}
              <button type="button" id="loginBtn" class="btn-login-blue">Login</button>
              <button type="button" id="forgotBtn" class="forgot-link">Forgot Password?</button>
              <div style="width:100%;margin-top:12px;padding-top:12px;border-top:1px dashed #cbd5e1;text-align:center;">
                <div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:8px;">⚡ One-Tap Fill Details</div>
                <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
                  <button type="button" class="chip" data-one-tap="admin">Admin</button>
                  <button type="button" class="chip" data-one-tap="employee">Employee</button>
                  <button type="button" class="chip" data-one-tap="customer">Customer</button>
                </div>
              </div>
            </div>
          </div>
        </div>`;

      const lIdEl = document.getElementById('lId');
      const lPwdEl = document.getElementById('lPwd');
      const eyeBtnEl = document.getElementById('eyeBtn');
      const forgotBtnEl = document.getElementById('forgotBtn');
      const loginBtnEl = document.getElementById('loginBtn');

      if (lIdEl) lIdEl.oninput = (e) => { st.loginEmail = e.target.value; };
      if (lPwdEl) lPwdEl.oninput = (e) => { st.loginPwd = e.target.value; };

      root.querySelectorAll('[data-pick-role]').forEach((b) => { b.onclick = () => { st.loginRole = b.dataset.pickRole; st.loginError = null; st.loginInfo = null; render(); }; });
      const ONE_TAP_CREDS = {
        admin: { email: 'admin@user.com', pwd: 'Admin@1208' },
        employee: { email: 'employee@user.com', pwd: 'Employee@1208' },
        customer: { email: 'customer@user.com', pwd: 'Customer@1208' },
      };
      root.querySelectorAll('[data-one-tap]').forEach((b) => {
        b.onclick = () => {
          const roleKey = b.dataset.oneTap;
          const cred = ONE_TAP_CREDS[roleKey];
          if (!cred) return;
          st.loginRole = roleKey;
          st.loginEmail = cred.email;
          st.loginPwd = cred.pwd;
          st.loginError = null;
          st.loginInfo = `Filled ${roleKey.toUpperCase()} details (${cred.email}). Tap Login to sign in.`;
          render();
        };
      });
      if (eyeBtnEl && lPwdEl) {
        eyeBtnEl.onclick = (e) => {
          e.preventDefault();
          st.showPwd = !st.showPwd;
          lPwdEl.type = st.showPwd ? 'text' : 'password';
          eyeBtnEl.textContent = st.showPwd ? '🙈' : '👁️';
        };
      }
      if (forgotBtnEl) forgotBtnEl.onclick = async () => {
        const email = (lIdEl?.value || st.loginEmail || '').trim();
        st.loginEmail = email;
        st.loginError = null;
        st.loginInfo = null;
        if (!email) {
          st.loginError = 'Enter your registered email address first, then click Forgot Password.';
          render();
          return;
        }
        if (!window.sb) {
          st.loginError = 'Supabase client failed to initialize. Please refresh the page.';
          render();
          return;
        }
        forgotBtnEl.disabled = true;
        forgotBtnEl.textContent = 'Sending reset link...';
        const { error } = await window.sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
        if (error) {
          st.loginError = error.message;
        } else {
          st.loginInfo = `Password reset link sent to ${email}. Please check your inbox.`;
          S.toast('Password reset link sent!');
        }
        render();
      };
      const doSubmitLogin = async () => {
        const identifier = (lIdEl?.value || st.loginEmail || '').trim();
        const password = lPwdEl?.value || st.loginPwd || '';
        st.loginEmail = identifier;
        st.loginPwd = password;
        st.loginError = null;
        st.loginInfo = null;
        if (!identifier || !password) { st.loginError = 'Enter email or mobile number and password.'; render(); return; }
        if (!window.sb) { st.loginError = 'Supabase client failed to initialize. Please refresh.'; render(); return; }
        loginBtnEl.disabled = true; loginBtnEl.textContent = 'Signing in...';
        try {
          let email = identifier;
          if (!identifier.includes('@')) {
            const resp = await fetch('/api/resolve-login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ identifier, role: st.loginRole }),
            });
            const json = await resp.json().catch(() => ({}));
            if (!resp.ok || !json.email) throw new Error(json.error || 'No account found with that mobile number.');
            email = json.email;
          }
          const { data: authData, error: authErr } = await window.sb.auth.signInWithPassword({ email, password });
          if (authErr) throw authErr;
          const uid = authData?.user?.id;
          if (!uid) throw new Error('Authentication succeeded but no user ID returned.');
          const { data: prof, error: profErr } = await window.sb.from('profiles').select('*').eq('id', uid).maybeSingle();
          if (profErr) throw new Error(`Profile lookup error: ${profErr.message}`);
          if (!prof) throw new Error('User profile not found in public.profiles. Run the profile SQL insert in Supabase.');
          if (prof.status !== 'Active') {
            await window.sb.auth.signOut().catch(() => {});
            throw new Error('Account is deactivated by Administrator.');
          }
          if (prof.role === 'employee') {
            const { data: empRow } = await window.sb.from('employees').select('status').eq('profile_id', uid).maybeSingle();
            if (empRow && empRow.status !== 'Active') {
              await window.sb.auth.signOut().catch(() => {});
              throw new Error('Employee account is Inactive. Contact Administrator.');
            }
          }
          if (prof.role === 'customer') {
            const { data: custRow } = await window.sb.from('customers').select('status').eq('profile_id', uid).maybeSingle();
            if (custRow && custRow.status !== 'Active') {
              await window.sb.auth.signOut().catch(() => {});
              throw new Error('Customer account is Inactive. Contact Administrator.');
            }
          }
          st.userId = uid;
          st.currentUser = prof;
          st.loginError = null;
          st.loginInfo = null;
          st.loginPwd = '';
          st.page = 'dashboard';
          await S.loadAllData();
          S.subscribeRealtime(render);
          S.toast(`Welcome, ${prof.name}!`);
          render();
        } catch (err) {
          st.userId = null;
          st.currentUser = null;
          st.loginError = err.message || 'Login failed.';
          render();
        }
      };
      if (loginBtnEl) loginBtnEl.onclick = doSubmitLogin;
      if (lIdEl) lIdEl.onkeydown = (e) => { if (e.key === 'Enter') doSubmitLogin(); };
      if (lPwdEl) lPwdEl.onkeydown = (e) => { if (e.key === 'Enter') doSubmitLogin(); };
      return;
    }

    const role = user.role;
    if (role === 'employee' || role === 'customer') {
      const liveRec = (st.data.users || []).find((u) => u.role === role && (u.profileId === user.id || u.id === user.id));
      if (liveRec && liveRec.status !== 'Active') {
        window.sb?.auth.signOut().catch(() => {});
        st.userId = null;
        st.currentUser = null;
        st.loginError = 'Your account is Inactive. Contact Administrator.';
        render();
        return;
      }
    }
    const brandTitle = 'Sanctions';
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
    const doLogout = async () => {
      await window.sb.auth.signOut().catch(() => {});
      st.userId = null; st.currentUser = null; st.drawerOpen = false;
      S.toast('Logged out'); render();
    };
    if (document.getElementById('sideLogoutBtn')) document.getElementById('sideLogoutBtn').onclick = doLogout;
    if (document.getElementById('drawerLogoutBtn')) document.getElementById('drawerLogoutBtn').onclick = doLogout;
    if (document.getElementById('profLogoutBtn')) document.getElementById('profLogoutBtn').onclick = doLogout;
    if (document.getElementById('mobMenuBtn')) document.getElementById('mobMenuBtn').onclick = () => { if (st.notifOpen) st.notifOpen = false; else st.drawerOpen = true; render(); };
    if (document.getElementById('drawerOv')) document.getElementById('drawerOv').onclick = () => { st.drawerOpen = false; render(); };
    if (document.getElementById('mobBellBtn')) document.getElementById('mobBellBtn').onclick = () => { st.notifOpen = !st.notifOpen; render(); };
    if (document.getElementById('webBellBtn')) document.getElementById('webBellBtn').onclick = () => { st.notifOpen = !st.notifOpen; render(); };
    if (document.getElementById('markReadBtn')) document.getElementById('markReadBtn').onclick = async () => {
      try {
        const ids = myNotifs.map((n) => n.id);
        if (ids.length) await window.sb.from('notifications').update({ is_read: true }).in('id', ids);
        await S.loadAllData(); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('profSaveBtn')) document.getElementById('profSaveBtn').onclick = async () => {
      const name = (document.getElementById('profNameInp')?.value || '').trim();
      const phone = (document.getElementById('profPhoneInp')?.value || '').trim();
      if (!name) return S.toast('Name is required');
      try {
        const { error } = await window.sb.from('profiles').update({ name, phone }).eq('id', user.id);
        if (error) throw error;
        if (role === 'employee') await window.sb.from('employees').update({ name, phone }).eq('profile_id', user.id);
        if (role === 'customer') await window.sb.from('customers').update({ name, phone }).eq('profile_id', user.id);
        st.currentUser.name = name; st.currentUser.phone = phone;
        await S.loadAllData(); S.toast('Profile updated in Supabase!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('cpSavePwd')) document.getElementById('cpSavePwd').onclick = async () => {
      const np = document.getElementById('cpNew').value; if (np.length < 6) return S.toast('Min 6 characters');
      try {
        const { error } = await window.sb.auth.updateUser({ password: np });
        if (error) throw error;
        S.toast('Password updated in Supabase!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };

    document.querySelectorAll('[data-open-modal]').forEach((el) => { el.onclick = () => { st.modal = el.dataset.openModal; render(); }; });
    if (document.getElementById('mOv')) document.getElementById('mOv').onclick = () => { st.modal = null; render(); };
    if (document.getElementById('mClose')) document.getElementById('mClose').onclick = () => { st.modal = null; render(); };
    if (document.getElementById('mClose2')) document.getElementById('mClose2').onclick = () => { st.modal = null; render(); };

    if (document.getElementById('genPwdBtn')) document.getElementById('genPwdBtn').onclick = () => { document.getElementById('cpwInp').value = S.generatePassword(8); };
    if (document.getElementById('setPwdBtn')) document.getElementById('setPwdBtn').onclick = async () => {
      const c = st.data.users.find((x) => x.id === st.modal.userId);
      const pw = document.getElementById('cpwInp').value.trim();
      if (!c || pw.length < 6) return S.toast('Password must be at least 6 characters');
      try {
        await S.callAdminUserApi({ action: 'reset_password', userId: c.profileId || c.id, password: pw });
        st.modal.tempPwd = pw;
        S.toast(`Password updated in Supabase Auth for ${c.name}!`);
      } catch (err) { S.toast(`Error: ${err.message}`); }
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
    if (document.getElementById('ruAppBtn')) document.getElementById('ruAppBtn').onclick = async () => {
      const u = st.data.updateApprovals.find((x) => x.id === st.modal.updateId);
      if (!u) return;
      try {
        const note = document.getElementById('ruNote').value || 'Approved';
        const { error } = await window.sb.from('task_submissions').update({
          status: 'Approved', reviewer_id: st.userId, reviewer_name: user.name,
          reviewed_at: new Date().toISOString(), feedback: note,
        }).eq('id', u.id);
        if (error) throw error;
        await window.sb.from('task_reviews').insert({
          submission_id: u.id, reviewer_id: st.userId, reviewer_name: user.name, decision: 'Approved', comment: note,
        });
        await S.notify('employee', u.submitterId, 'Update Approved', `${u.title} approved by Admin.`);
        st.modal = null; await S.loadAllData(); S.toast('Approved & Published!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('ruRejBtn')) document.getElementById('ruRejBtn').onclick = async () => {
      const u = st.data.updateApprovals.find((x) => x.id === st.modal.updateId);
      if (!u) return;
      const note = (document.getElementById('ruNote').value || '').trim();
      if (!note) return S.toast('Please enter a rejection reason.');
      try {
        const { error } = await window.sb.from('task_submissions').update({
          status: 'Rejected', reviewer_id: st.userId, reviewer_name: user.name,
          reviewed_at: new Date().toISOString(), feedback: note,
        }).eq('id', u.id);
        if (error) throw error;
        await window.sb.from('task_reviews').insert({
          submission_id: u.id, reviewer_id: st.userId, reviewer_name: user.name, decision: 'Rejected', comment: note,
        });
        await S.notify('employee', u.submitterId, 'Update Rejected', `${u.title}: ${note}`);
        st.modal = null; await S.loadAllData(); S.toast('Rejected'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };

    if (document.getElementById('modalConnectGmeetBtn')) document.getElementById('modalConnectGmeetBtn').onclick = async () => {
      try {
        const res = await S.callGoogleMeetApi({ action: 'auth_url', redirectUri: window.location.origin });
        if (res?.url) window.location.href = res.url;
      } catch (err) { S.toast(`Google Meet Setup: ${err.message}`); }
    };
    if (document.getElementById('upProjSel')) document.getElementById('upProjSel').onchange = (e) => {
      st.modal = { type: 'updatePayment', projectId: e.target.value };
      render();
    };
    if (document.getElementById('upAmt')) document.getElementById('upAmt').oninput = (e) => {
      const pr = st.data.projects.find((p) => p.id === st.modal?.projectId) || st.data.projects[0];
      const pFin = S.getProjectFinancials(pr);
      const val = Math.max(0, Number(e.target.value || 0));
      if (document.getElementById('upRecAfter')) document.getElementById('upRecAfter').textContent = S.inr(pFin.received + val);
      if (document.getElementById('upRemAfter')) document.getElementById('upRemAfter').textContent = S.inr(Math.max(0, pFin.remaining - val));
    };

    if (document.getElementById('modalCustRejectBtn')) document.getElementById('modalCustRejectBtn').onclick = () => {
      if (st.modal && typeof st.modal === 'object') { st.modal.showRejectBox = !st.modal.showRejectBox; render(); }
    };
    if (document.getElementById('modalCustApproveBtn')) document.getElementById('modalCustApproveBtn').onclick = async () => {
      const pid = document.getElementById('modalCustApproveBtn').dataset.projId;
      const p = st.data.projects.find((x) => x.id === pid);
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
        st.modal = null;
        await S.loadAllData(); S.toast('Design Approved!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };
    if (document.getElementById('modalCustConfirmRejBtn')) document.getElementById('modalCustConfirmRejBtn').onclick = async () => {
      const pid = document.getElementById('modalCustConfirmRejBtn').dataset.projId;
      const p = st.data.projects.find((x) => x.id === pid);
      const reason = (document.getElementById('modalCustRejReason')?.value || '').trim();
      if (!p) return;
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
        st.modal = null;
        await S.loadAllData(); S.toast('Rejection reason sent to Admin & Employee!'); render();
      } catch (err) { S.toast(`Error: ${err.message}`); }
    };

    if (document.getElementById('mSaveBtn')) document.getElementById('mSaveBtn').onclick = async () => {
      const m = st.modal;
      const d = st.data;
      const btn = document.getElementById('mSaveBtn');
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        if (m === 'scheduleMeeting' && role === 'admin') {
          const title = document.getElementById('smTitle').value.trim(); if (!title) throw new Error('Enter meeting title');
          const projId = document.getElementById('smProj').value; if (!projId) throw new Error('Select a project to discuss');
          const custId = document.getElementById('smCust').value || null;
          const checkedEmps = Array.from(document.querySelectorAll('.sm-emp-chk:checked')).map((x) => x.value);
          const dropEmp = document.getElementById('smEmpDrop')?.value;
          const empIds = Array.from(new Set([...checkedEmps, ...(dropEmp ? [dropEmp] : [])]));
          const mode = document.getElementById('smMode').value;
          const meetingDate = document.getElementById('smDate').value;
          const startTime = document.getElementById('smStart').value;
          const endTime = document.getElementById('smEnd').value;
          const desc = document.getElementById('smDesc').value;
          let locOrLink = document.getElementById('smLoc').value.trim();
          let googleEventId = null;
          let googleMeetLink = null;

          if (mode.includes('Online')) {
            const attendeeEmails = [
              custId ? d.users.find((u) => u.id === custId)?.email : null,
              ...empIds.map((eid) => d.users.find((u) => u.id === eid)?.email),
            ].filter(Boolean);
            const gm = await S.callGoogleMeetApi({
              action: 'create_event', title, description: desc, meetingDate, startTime, endTime, attendeeEmails,
            });
            googleEventId = gm.eventId;
            googleMeetLink = gm.meetLink;
            locOrLink = gm.meetLink;
          }

          const { error } = await window.sb.from('meetings').insert({
            project_id: projId, customer_id: custId, title, description: desc,
            meeting_date: meetingDate, start_time: startTime, end_time: endTime,
            mode, location_or_link: locOrLink, google_event_id: googleEventId, google_meet_link: googleMeetLink,
            participant_ids: empIds,
          });
          if (error) throw error;
        } else if (typeof m === 'object' && m.type === 'updatePayment' && role === 'admin') {
          const pr = d.projects.find((p) => p.id === m.projectId); if (!pr) throw new Error('Project not found');
          const pFin = S.getProjectFinancials(pr);
          const amt = Number(document.getElementById('upAmt').value || 0);
          const ref = document.getElementById('upRef').value.trim();
          if (amt <= 0) throw new Error('Payment amount must be greater than 0.');
          if (amt > pFin.remaining) throw new Error(`Amount exceeds remaining due (${S.inr(pFin.remaining)}).`);
          if (ref && d.payments.some((x) => x.ref && x.ref.toLowerCase() === ref.toLowerCase())) {
            throw new Error(`Duplicate transaction reference: ${ref}`);
          }
          const custId = (pr.customerIds || [])[0] || null;
          const label = `Payment ${pFin.txns.length + 1}`;
          const methodVal = document.querySelector('input[name="upMethodRad"]:checked')?.value || document.getElementById('upMethod')?.value || 'Bank Transfer';
          const { error } = await window.sb.from('payments').insert({
            project_id: pr.id, customer_id: custId,
            invoice_no: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
            payment_label: label,
            amount: amt,
            payment_date: document.getElementById('upDate').value,
            payment_method: methodVal,
            transaction_ref: ref,
            remarks: document.getElementById('upRem').value.trim(),
            status: 'Paid',
          });
          if (error) throw error;
          if (pFin.remaining - amt <= 0) {
            await window.sb.from('projects').update({
              status: 'Completed',
              completed_at: new Date().toISOString(),
              approval_stage_index: 5,
              progress: 100,
            }).eq('id', pr.id);
            await window.sb.from('project_history').insert({
              project_id: pr.id,
              status: 'Finished (Completed)',
              changed_by: st.currentUser?.name || 'Admin',
              note: 'Remaining payment reached ₹0 — Finished marked Completed',
            });
          }
          if (custId) await S.notify('customer', custId, 'Payment Recorded', `${label} of ${S.inr(amt)} received for ${pr.title}.`);
          await S.logActivity(`Recorded ${label} (${S.inr(amt)})`, pr.id);
        } else if (m === 'addPayment' && role === 'admin') {
          const { error } = await window.sb.from('payments').insert({
            project_id: document.getElementById('pmProj').value,
            customer_id: document.getElementById('pmCust').value || null,
            invoice_no: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
            payment_label: 'Payment',
            amount: Number(document.getElementById('pmAmt').value || 0),
            payment_method: document.getElementById('pmMethod').value,
            transaction_ref: document.getElementById('pmRef').value,
          });
          if (error) throw error;
        } else if (m === 'admUploadDoc' || m === 'admUploadDrw' || m === 'empUploadDoc' || m === 'empUploadDrw' || m === 'custUploadDoc') {
          const files = Array.from(document.getElementById('udFileInp')?.files || []);
          if (!files.length) throw new Error('Please select at least one file to upload.');
          const pr = d.projects.find((p) => p.id === st.selectedProjectId) || d.projects[0];
          if (!pr) throw new Error('No project selected.');
          for (const file of files) {
            const storagePath = await S.uploadFileToStorage(file, pr.id);
            const docName = files.length === 1 && document.getElementById('udName').value.trim() ? document.getElementById('udName').value.trim() : file.name;
            const { error } = await window.sb.from('documents').insert({
              project_id: pr.id, name: docName, kind: (m === 'admUploadDrw' || m === 'empUploadDrw') ? 'drawing' : 'document',
              category: document.getElementById('udType').value,
              drawing_number: document.getElementById('udDrwNo')?.value || null,
              revision: document.getElementById('udVer')?.value || 'Rev 1',
              file_type: file.type || file.name.split('.').pop(),
              file_size: file.size, storage_path: storagePath,
              description: document.getElementById('udDesc')?.value || '',
              uploaded_by: user.id, uploaded_by_name: user.name, customer_visible: true,
            });
            if (error) throw error;
            await S.logActivity(`Uploaded ${docName}`, pr.id);
          }
          if (m === 'custUploadDoc') {
            const docUpdates = {
              docs_received_status: 'Completed',
              docs_received_at: new Date().toISOString(),
              approval_stage_index: Math.max(pr.approvalStageIndex || 0, 2),
              progress: Math.max(pr.progress || 0, 50),
            };
            const { data: sess } = await window.sb.auth.getSession();
            const token = sess?.session?.access_token;
            let synced = false;
            if (token) {
              const resp = await fetch('/api/update-stage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                  projectId: pr.id,
                  updates: docUpdates,
                  historyNote: { status: 'Documents: Received', note: `${user.name} uploaded documents` },
                  notifyAdminTitle: 'Customer Documents Received',
                  notifyAdminMsg: `${user.name} uploaded documents for ${pr.title}.`,
                }),
              }).catch(() => null);
              if (resp && resp.ok) synced = true;
            }
            if (!synced) {
              await window.sb.from('projects').update(docUpdates).eq('id', pr.id);
              await S.notify('admin', null, 'Customer Documents Received', `${user.name} uploaded documents for ${pr.title}.`);
            }
            for (const eid of (pr.employeeIds || [])) await S.notify('employee', eid, 'Documents Received', `Customer uploaded documents for ${pr.title}.`);
          }
        } else if (m === 'empSubmitUpdate') {
          const pr = d.projects.find((p) => p.id === st.selectedProjectId) || d.projects[0];
          if (!pr) throw new Error('No project selected.');
          const title = document.getElementById('suTitle').value.trim() || 'Drawing Submission';
          const files = Array.from(document.getElementById('suFileInp')?.files || []);
          const paths = [];
          for (const f of files) {
            const sp = await S.uploadFileToStorage(f, pr.id);
            paths.push(sp);
            await window.sb.from('documents').insert({
              project_id: pr.id, name: f.name, kind: 'drawing', category: 'Design Submission',
              file_type: f.type || f.name.split('.').pop(), file_size: f.size, storage_path: sp,
              uploaded_by: user.id, uploaded_by_name: user.name, customer_visible: false,
            });
          }
          const nextNo = d.updateApprovals.filter((x) => x.projectId === pr.id).length + 1;
          const subPayload = {
            project_id: pr.id, submitter_id: user.id, submitted_by_name: user.name, submitter_role: user.role,
            submission_type: document.getElementById('suType').value, submission_no: nextNo,
            customer_visible: false, title, description: document.getElementById('suRem').value.trim(),
            attached_paths: paths, status: 'Pending',
          };
          const designUpd = { design_status: 'Awaiting Approval', approval_stage_index: 3, progress: Math.max(pr.progress || 0, 65) };
          const { data: s1 } = await window.sb.auth.getSession();
          const t1 = s1?.session?.access_token;
          let synced1 = false;
          if (t1) {
            const r1 = await fetch('/api/update-stage', {
              method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t1}` },
              body: JSON.stringify({
                projectId: pr.id, updates: designUpd, submission: subPayload,
                historyNote: { status: 'Site Designs: Awaiting Approval', note: `${user.name} submitted ${title}` },
                notifyAdminTitle: `Submission ${nextNo} Awaiting Approval`,
                notifyAdminMsg: `${user.name} submitted "${title}" for ${pr.title}.`,
              }),
            }).catch(() => null);
            if (r1 && r1.ok) synced1 = true;
          }
          if (!synced1) {
            const { error } = await window.sb.from('task_submissions').insert(subPayload);
            if (error) throw error;
            await window.sb.from('projects').update(designUpd).eq('id', pr.id);
            await S.notify('admin', null, `Submission ${nextNo} Awaiting Approval`, `${user.name} submitted "${title}" for ${pr.title}.`);
          }
        } else if (typeof m === 'object' && m.type === 'resubmitUpdate') {
          const orig = d.updateApprovals.find((x) => x.id === m.updateId);
          const pr = d.projects.find((p) => p.id === orig?.projectId) || d.projects[0];
          const files = Array.from(document.getElementById('rsFileInp')?.files || []);
          const paths = [];
          for (const f of files) {
            const sp = await S.uploadFileToStorage(f, pr.id);
            paths.push(sp);
            await window.sb.from('documents').insert({
              project_id: pr.id, name: f.name, kind: 'drawing', category: 'Revised Design Submission',
              file_type: f.type || f.name.split('.').pop(), file_size: f.size, storage_path: sp,
              uploaded_by: user.id, uploaded_by_name: user.name, customer_visible: false,
            });
          }
          const nextNo = d.updateApprovals.filter((x) => x.projectId === pr.id).length + 1;
          const baseTitle = (orig?.title || 'Drawing').replace(/\s*\(Submission \d+ Revised\)$/i, '');
          const revSubPayload = {
            project_id: pr.id, submitter_id: user.id, submitted_by_name: user.name, submitter_role: user.role,
            submission_type: orig?.submissionType || 'Drawing', submission_no: nextNo,
            customer_visible: false, title: `${baseTitle} (Submission ${orig?.submissionNo || 1} Revised)`,
            description: document.getElementById('rsRem').value.trim(),
            attached_paths: paths, status: 'Pending',
          };
          const revUpd = { design_status: 'Awaiting Approval', approval_stage_index: 3 };
          const { data: s2 } = await window.sb.auth.getSession();
          const t2 = s2?.session?.access_token;
          let synced2 = false;
          if (t2) {
            const r2 = await fetch('/api/update-stage', {
              method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t2}` },
              body: JSON.stringify({
                projectId: pr.id, updates: revUpd, submission: revSubPayload,
                historyNote: { status: 'Site Designs: Revised Submission', note: `${user.name} uploaded revised submission ${nextNo}` },
                notifyAdminTitle: `Submission ${orig?.submissionNo || 1} Revised`,
                notifyAdminMsg: `${user.name} uploaded revised drawing for ${pr.title}.`,
              }),
            }).catch(() => null);
            if (r2 && r2.ok) synced2 = true;
          }
          if (!synced2) {
            const { error } = await window.sb.from('task_submissions').insert(revSubPayload);
            if (error) throw error;
            await window.sb.from('projects').update(revUpd).eq('id', pr.id);
            await S.notify('admin', null, `Submission ${orig?.submissionNo || 1} Revised`, `${user.name} uploaded revised drawing for ${pr.title}.`);
          }
        } else if (m === 'raiseQuery') {
          const title = document.getElementById('rqTitle').value.trim(); if (!title) throw new Error('Enter query title');
          const { error } = await window.sb.from('communications').insert({
            project_id: document.getElementById('rqProj').value,
            sender_id: user.id,
            sender_name: user.name,
            sender_role: user.role,
            subject: title,
            message: document.getElementById('rqDesc').value.trim(),
          });
          if (error) throw error;
        }
        st.modal = null;
        await S.loadAllData();
        S.toast('Saved to Supabase!');
        render();
      } catch (err) {
        S.toast(`Error: ${err.message}`);
        btn.disabled = false; btn.textContent = 'Retry Save';
      }
    };

    if (role === 'admin') window.AdminPortal.bindAdminEvents(render);
    else if (role === 'employee') window.EmployeePortal.bindEmployeeEvents(user, render);
    else window.CustomerPortal.bindCustomerEvents(user, render);
  }

  (async function bootstrapSession() {
    if (window.sb) {
      window.sb.auth.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') {
          recoveryMode = true;
          showSplash = false;
          render();
        }
      });
      if (!recoveryMode) {
        const { data } = await window.sb.auth.getSession();
        const uid = data?.session?.user?.id;
        if (uid) {
          const { data: prof } = await window.sb.from('profiles').select('*').eq('id', uid).maybeSingle();
          let isAccountActive = Boolean(prof && prof.status === 'Active');
          if (isAccountActive && prof.role === 'employee') {
            const { data: empRow } = await window.sb.from('employees').select('status').eq('profile_id', uid).maybeSingle();
            if (empRow && empRow.status !== 'Active') isAccountActive = false;
          }
          if (isAccountActive && prof.role === 'customer') {
            const { data: custRow } = await window.sb.from('customers').select('status').eq('profile_id', uid).maybeSingle();
            if (custRow && custRow.status !== 'Active') isAccountActive = false;
          }
          if (!isAccountActive && prof) {
            await window.sb.auth.signOut().catch(() => {});
            st.loginError = 'Account is Inactive. Contact Administrator.';
          }
          if (isAccountActive) {
            st.userId = uid;
            st.currentUser = prof;
            showSplash = false;
            const qs = new URLSearchParams(window.location.search);
            if (qs.get('state') === 'gmeet_oauth' && qs.get('code') && ['admin', 'employer'].includes(prof.role)) {
              await S.callGoogleMeetApi({ action: 'exchange_code', code: qs.get('code'), redirectUri: window.location.origin })
                .then((r) => {
                  st.gmeetError = null;
                  st.googleMeetStatus = { connected: true, email: r.email || 'Connected' };
                  S.toast(`Google Meet connected (${r.email || 'OK'})!`);
                })
                .catch((err) => { st.gmeetError = err.message; S.toast(`Google Meet Error: ${err.message}`); });
              window.history.replaceState({}, '', '/');
              st.page = 'meetings';
            }
            if (['admin', 'employer'].includes(prof.role)) {
              S.callGoogleMeetApi({ action: 'status' }).then((s) => {
                st.googleMeetStatus = s;
                if (st.page === 'meetings') render();
              }).catch(() => {});
            }
            await S.loadAllData().catch((err) => S.toast(err.message));
            S.subscribeRealtime(render);
          }
        }
      }
    }
    render();
    if (showSplash) {
      setTimeout(() => { if (showSplash) { showSplash = false; render(); } }, 1250);
    }
  })();
})();
