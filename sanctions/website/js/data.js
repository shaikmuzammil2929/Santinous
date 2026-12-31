(function () {
  const M = window.SanctionsMedia;

  const LOGO_SVG = (size = 28) => `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">
      <path d="M10 54V24L24 14V54H10Z" stroke="#ffffff" stroke-width="3.2" fill="rgba(255,255,255,0.1)"/>
      <path d="M24 54V8L42 18V54H24Z" stroke="#86efac" stroke-width="3.2" fill="rgba(134,239,172,0.16)"/>
      <path d="M42 54V26L54 32V54H42Z" stroke="#ffffff" stroke-width="3.2"/>
      <path d="M6 54H58" stroke="#86efac" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`;

  const BUILDING_IMG = (label = 'Project', loc = '', id = 'proj') =>
    M.generateRelatedSectionPhoto({ id, title: label, location: loc, section: 'All Projects' });

  const COMMON_STATUSES = ['Pending', 'Ongoing', 'On Hold', 'Completed'];

  const APPROVAL_STAGES = [
    'Deal Won',
    'Site Visit',
    'Documents Received',
    'Design in Progress',
    'Client Approval',
    'Completed',
  ];

  const EMPLOYEE_ROLES = [
    { role: 'Site Engineer', resp: 'Site verification & inspection' },
    { role: 'Project Manager', resp: 'Project coordination' },
    { role: 'Architect', resp: 'Architectural designs' },
    { role: 'Civil Engineer', resp: 'Technical & structural work' },
    { role: 'Draftsman', resp: 'Drawings and modifications' },
    { role: 'Approval Executive', resp: 'Application and approval follow-ups' },
    { role: 'Accountant', resp: 'Payment records' },
  ];

  function emptyData() {
    return {
      users: [],
      projects: [],
      tasks: [],
      updateApprovals: [],
      documents: [],
      siteVisits: [],
      payments: [],
      meetings: [],
      attendance: [],
      queries: [],
      expenses: [],
      notifications: [],
      activities: [],
    };
  }

  function validateEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
  }

  function validateMobile(v) {
    const digits = String(v || '').replace(/[\s\-+()]/g, '');
    return digits.length >= 10 && digits.length <= 15 && /^\d+$/.test(digits);
  }

  function generatePassword(len = 10) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#';
    let out = '';
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  window.SanctionsStore = {
    LOGO_SVG,
    BUILDING_IMG,
    COMMON_STATUSES,
    APPROVAL_STAGES,
    EMPLOYEE_ROLES,
    generatePassword,
    validateEmail,
    validateMobile,
    state: {
      data: emptyData(),
      userId: null,
      currentUser: null,
      loading: false,
      dbError: null,
      loginRole: 'admin',
      showPwd: false,
      loginError: null,
      page: 'dashboard',
      selectedProjectId: null,
      selectedCustomerId: null,
      selectedEmployeeId: null,
      waRecipientPhone: '',
      allProjectsFilter: 'All',
      projectSearch: '',
      customerSearch: '',
      customerFilter: 'All',
      empSearch: '',
      docSearch: '',
      docStatusFilter: 'All',
      approvalSearch: '',
      approvalFilter: 'All',
      selectedSubmissionId: null,
      attDateFilter: '',
      attEmpFilter: 'All',
      attModeFilter: 'All',
      selectedQueryId: null,
      meetingFilter: 'All',
      drawerOpen: false,
      notifOpen: false,
      modal: null,
      submittingProject: false,
    },

    async loadAllData() {
      const sb = window.sb;
      if (!sb) throw new Error('Supabase client is not initialized.');
      this.state.loading = true;
      this.state.dbError = null;
      try {
        const [
          profRes, empRes, custRes, projRes, assignRes, pCustRes,
          docRes, subRes, svRes, commRes, mtgRes, attRes, payRes, notifRes, actRes, histRes, expRes,
        ] = await Promise.all([
          sb.from('profiles').select('*'),
          sb.from('employees').select('*').order('created_at', { ascending: false }),
          sb.from('customers').select('*').order('created_at', { ascending: false }),
          sb.from('projects').select('*').order('created_at', { ascending: false }),
          sb.from('project_assignments').select('*'),
          sb.from('project_customers').select('*'),
          sb.from('documents').select('*').order('created_at', { ascending: false }),
          sb.from('task_submissions').select('*').order('created_at', { ascending: false }),
          sb.from('site_visits').select('*').order('created_at', { ascending: false }),
          sb.from('communications').select('*').order('created_at', { ascending: true }),
          sb.from('meetings').select('*').order('meeting_date', { ascending: true }),
          sb.from('attendance').select('*').order('attendance_date', { ascending: false }),
          sb.from('payments').select('*').order('payment_date', { ascending: false }),
          sb.from('notifications').select('*').order('created_at', { ascending: false }),
          sb.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(60),
          sb.from('project_history').select('*').order('created_at', { ascending: true }),
          sb.from('expenses').select('*').order('created_at', { ascending: false }).then((r) => r, () => ({ data: [], error: null })),
        ]);

        const firstErr = [profRes, empRes, custRes, projRes].find((r) => r.error)?.error;
        if (firstErr) throw firstErr;

        const employees = (empRes.data || []).map((e) => ({
          id: e.id,
          profileId: e.profile_id,
          empCode: e.emp_code,
          name: e.name,
          username: e.email,
          email: e.email,
          phone: e.phone,
          designation: e.designation,
          department: e.department,
          empRole: e.role_title,
          workMode: e.work_mode,
          role: 'employee',
          status: e.status,
          photo: M.generateRelatedSectionPhoto({ id: e.id, title: `${e.name} ${e.designation}`, section: 'Employees' }),
        }));

        const customers = (custRes.data || []).map((c) => ({
          id: c.id,
          profileId: c.profile_id,
          customerCode: c.customer_code,
          name: c.name,
          username: c.email,
          company: c.company || '',
          clientDetails: c.details || '',
          email: c.email,
          phone: c.phone,
          address: c.address || '',
          role: 'customer',
          status: c.status,
          photo: M.generateRelatedSectionPhoto({ id: c.id, title: `${c.name} ${c.company || ''}`, section: 'Customers' }),
        }));

        const admins = (profRes.data || [])
          .filter((p) => p.role === 'admin' || p.role === 'employer')
          .map((p) => ({
            id: p.id,
            profileId: p.id,
            name: p.name,
            username: p.email,
            email: p.email,
            phone: p.phone || '',
            role: p.role,
            status: p.status,
          }));

        const assigns = assignRes.data || [];
        const pCusts = pCustRes.data || [];
        const histRows = histRes.data || [];

        const projects = (projRes.data || []).map((p) => ({
          id: p.id,
          title: p.title,
          location: p.address,
          assignedSite: p.address,
          description: p.description || '',
          scope: p.scope || '',
          type: p.project_type || 'Residential',
          value: Number(p.value || 0),
          advanceReceived: Number(p.advance_received || 0),
          status: p.status,
          approvalStageIndex: p.approval_stage_index || 0,
          progress: p.progress || 0,
          siteVisitStatus: p.site_visit_status || 'Pending',
          siteVisitBy: p.site_visit_by || '',
          siteVisitDate: p.site_visit_date ? p.site_visit_date.slice(0, 16).replace('T', ' ') : '',
          siteVisitRemarks: p.site_visit_remarks || '',
          docsReceivedStatus: p.docs_received_status || 'Pending',
          docsReceivedAt: p.docs_received_at ? p.docs_received_at.slice(0, 16).replace('T', ' ') : '',
          designStatus: p.design_status || 'Pending',
          customerApprovalStatus: p.customer_approval_status || 'Pending',
          customerApprovalAt: p.customer_approval_at ? p.customer_approval_at.slice(0, 16).replace('T', ' ') : '',
          customerApprovalFeedback: p.customer_approval_feedback || '',
          completedAt: p.completed_at ? p.completed_at.slice(0, 16).replace('T', ' ') : '',
          startDate: p.start_date || '',
          expectedCompletion: p.expected_completion || '',
          createdDate: (p.created_at || '').slice(0, 10),
          customerIds: pCusts.filter((pc) => pc.project_id === p.id).map((pc) => pc.customer_id),
          employeeIds: assigns.filter((pa) => pa.project_id === p.id).map((pa) => pa.employee_id),
          coverImg: BUILDING_IMG(p.title, p.address, p.id),
          statusHistory: histRows
            .filter((h) => h.project_id === p.id)
            .map((h) => ({ status: h.status, by: h.changed_by, date: (h.created_at || '').slice(0, 16).replace('T', ' '), note: h.note })),
        }));

        const documents = (docRes.data || []).map((doc) => ({
          id: doc.id,
          projectId: doc.project_id,
          name: doc.name,
          kind: doc.kind,
          type: doc.category,
          drawingNumber: doc.drawing_number || '',
          revision: doc.revision || 'Rev 1',
          fileType: doc.file_type || '',
          fileSize: doc.file_size || 0,
          storagePath: doc.storage_path,
          description: doc.description || '',
          version: doc.version || 'v1.0',
          uploadedBy: doc.uploaded_by_name,
          uploadDate: (doc.created_at || '').slice(0, 10),
          uploadTime: (doc.created_at || '').slice(11, 16),
          customerVisible: doc.customer_visible !== false,
        }));

        const updateApprovals = (subRes.data || []).map((u) => ({
          id: u.id,
          projectId: u.project_id,
          submitterId: u.submitter_id,
          submittedBy: u.submitted_by_name,
          submittedByRole: u.submitter_role,
          submissionType: u.submission_type,
          submissionNo: Number(u.submission_no || 1),
          customerVisible: Boolean(u.customer_visible),
          title: u.title,
          remarks: u.description,
          attachedFiles: Array.isArray(u.attached_paths) ? u.attached_paths : [],
          status: u.status,
          reviewerName: u.reviewer_name || '',
          reviewedAt: u.reviewed_at ? u.reviewed_at.slice(0, 16).replace('T', ' ') : '',
          adminRemarks: u.feedback || '',
          date: (u.created_at || '').slice(0, 10),
          time: (u.created_at || '').slice(11, 16),
          comments: [],
          history: [],
        }));

        const siteVisits = (svRes.data || []).map((v) => ({
          id: v.id,
          projectId: v.project_id,
          submittedBy: v.submitted_by,
          date: v.visit_date,
          time: v.visit_time || '',
          notes: v.notes,
          photoPath: v.photo_path || '',
          fileName: v.file_path || '',
        }));

        const queryMap = new Map();
        (commRes.data || []).forEach((c) => {
          const key = `${c.project_id}::${c.subject}`;
          const msg = {
            id: c.id,
            senderId: c.sender_id,
            senderName: c.sender_name,
            role: c.sender_role,
            text: c.message,
            time: (c.created_at || '').slice(0, 16).replace('T', ' '),
          };
          if (!queryMap.has(key)) {
            queryMap.set(key, {
              id: c.id,
              projectId: c.project_id,
              raisedById: c.sender_id,
              raisedByName: c.sender_name,
              title: c.subject,
              desc: c.message,
              date: (c.created_at || '').slice(0, 10),
              status: c.status,
              messages: [msg],
            });
          } else {
            const qObj = queryMap.get(key);
            qObj.messages.push(msg);
            if (c.status === 'Resolved') qObj.status = 'Resolved';
          }
        });
        const queries = Array.from(queryMap.values());

        const meetings = (mtgRes.data || []).map((m) => ({
          id: m.id,
          projectId: m.project_id,
          customerId: m.customer_id,
          title: m.title,
          desc: m.description || '',
          date: m.meeting_date,
          startTime: m.start_time,
          endTime: m.end_time,
          mode: m.mode,
          locationOrLink: m.google_meet_link || m.location_or_link || '',
          googleEventId: m.google_event_id || '',
          googleMeetLink: m.google_meet_link || '',
          status: m.status,
          employeeIds: Array.isArray(m.participant_ids) ? m.participant_ids : [],
        }));

        const attendance = (attRes.data || []).map((a) => ({
          id: a.id,
          employeeId: a.employee_id,
          date: a.attendance_date,
          checkIn: a.check_in || '',
          checkOut: a.check_out || '',
          workingHours: a.working_hours || '',
          workMode: a.work_mode,
          status: a.status,
        }));

        const payments = (payRes.data || []).map((p) => ({
          id: p.id,
          projectId: p.project_id,
          customerId: p.customer_id,
          invoiceNo: p.invoice_no,
          label: p.payment_label || 'Payment',
          remarks: p.remarks || '',
          amount: Number(p.amount || 0),
          method: p.payment_method,
          ref: p.transaction_ref || '',
          date: p.payment_date,
          status: p.status,
        }));

        const notifications = (notifRes.data || []).map((n) => ({
          id: n.id,
          targetRole: n.target_role,
          targetUserId: n.target_user_id,
          title: n.title,
          message: n.message,
          read: n.is_read,
          time: (n.created_at || '').slice(0, 16).replace('T', ' '),
        }));

        const activities = (actRes.data || []).map((a) => ({
          id: a.id,
          projectId: a.project_id,
          text: `${a.actor_name}: ${a.action}`,
          date: (a.created_at || '').slice(0, 10),
          time: (a.created_at || '').slice(11, 16),
        }));

        const expenses = (expRes?.data || []).map((ex) => ({
          id: ex.id,
          projectId: ex.project_id,
          employeeId: ex.employee_id,
          submittedById: ex.submitted_by_id,
          submittedByName: ex.submitted_by_name,
          title: ex.title,
          category: ex.category,
          amount: Number(ex.amount || 0),
          description: ex.description || '',
          receiptPath: ex.receipt_path || '',
          status: ex.status,
          reviewedBy: ex.reviewed_by || '',
          reviewedAt: ex.reviewed_at ? ex.reviewed_at.slice(0, 16).replace('T', ' ') : '',
          feedback: ex.feedback || '',
          date: (ex.created_at || '').slice(0, 10),
        }));

        this.state.data = {
          users: [...admins, ...customers, ...employees],
          projects,
          tasks: [],
          updateApprovals,
          documents,
          siteVisits,
          payments,
          meetings,
          attendance,
          queries,
          expenses,
          notifications,
          activities,
        };
      } catch (err) {
        this.state.dbError = err?.message || 'Failed to load data from Supabase.';
        throw err;
      } finally {
        this.state.loading = false;
      }
    },

    subscribeRealtime(onUpdate) {
      const sb = window.sb;
      if (!sb || this._rtChannel) return;
      this._rtChannel = sb
        .channel('sanctions-realtime')
        .on('postgres_changes', { event: '*', schema: 'public' }, () => {
          this.loadAllData().then(() => onUpdate && onUpdate()).catch(() => {});
        })
        .subscribe();
    },

    async callAdminUserApi(payload) {
      let { data: sess } = await window.sb.auth.getSession();
      let token = sess?.session?.access_token;
      if (!token) {
        const refreshed = await window.sb.auth.refreshSession().catch(() => ({ data: null }));
        token = refreshed?.data?.session?.access_token;
      }
      if (!token) throw new Error('No active session token. Please log out and log in again.');

      const postWithToken = async (jwt) => {
        const resp = await fetch('/api/admin-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
          body: JSON.stringify(payload),
        });
        const json = await resp.json().catch(() => ({}));
        return { resp, json };
      };

      let { resp, json } = await postWithToken(token);
      if (resp.status === 401) {
        const refreshed = await window.sb.auth.refreshSession().catch(() => ({ data: null }));
        const freshToken = refreshed?.data?.session?.access_token;
        if (freshToken && freshToken !== token) {
          ({ resp, json } = await postWithToken(freshToken));
        }
      }
      if (!resp.ok) throw new Error(json.error || `Server error (${resp.status})`);
      return json;
    },

    async callGoogleMeetApi(payload) {
      let { data: sess } = await window.sb.auth.getSession();
      let token = sess?.session?.access_token;
      if (!token) {
        const refreshed = await window.sb.auth.refreshSession().catch(() => ({ data: null }));
        token = refreshed?.data?.session?.access_token;
      }
      if (!token) throw new Error('No active session token. Please log out and log in again.');
      const resp = await fetch('/api/google-meet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(json.error || `Google Meet API error (${resp.status})`);
      return json;
    },

    getProjectFinancials(p) {
      if (!p) return { totalValue: 0, received: 0, remaining: 0, isPaidFull: false, txns: [] };
      const txns = this.state.data.payments.filter((pay) => pay.projectId === p.id);
      const totalValue = Number(p.value || 0);
      const received = txns.filter((t) => t.status === 'Paid' || t.status === 'Received').reduce((s, t) => s + Number(t.amount || 0), 0);
      const remaining = Math.max(0, totalValue - received);
      const isPaidFull = totalValue > 0 ? remaining <= 0 : true;
      return { totalValue, received, remaining, isPaidFull, txns };
    },

    async uploadFileToStorage(file, projectId) {
      const ALLOWED = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png', 'dwg'];
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (!ALLOWED.includes(ext)) {
        throw new Error(`Unsupported file type .${ext}. Allowed: ${ALLOWED.join(', ')}`);
      }
      if (file.size > 25 * 1024 * 1024) {
        throw new Error('File exceeds 25 MB limit.');
      }
      const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${projectId}/${Date.now()}_${cleanName}`;
      const { error } = await window.sb.storage.from('sanctions-files').upload(path, file, { upsert: false });
      if (error) throw error;
      return path;
    },

    async downloadStorageFile(storagePath, fallbackName) {
      const { data, error } = await window.sb.storage.from('sanctions-files').createSignedUrl(storagePath, 120);
      if (error) throw error;
      const a = document.createElement('a');
      a.href = data.signedUrl;
      a.download = fallbackName || storagePath.split('/').pop();
      a.target = '_blank';
      a.click();
    },

    async logActivity(action, projectId = null) {
      const u = this.state.currentUser;
      if (!u || !window.sb) return;
      await window.sb.from('activity_logs').insert({
        project_id: projectId,
        actor_id: u.id,
        actor_name: u.name,
        action,
      });
    },

    async notify(targetRole, targetUserId, title, message) {
      if (!window.sb) return;
      await window.sb.from('notifications').insert({
        target_role: targetRole,
        target_user_id: targetUserId || null,
        title,
        message,
      });
    },

    getLoginUrl() {
      return `${window.location.origin}/`;
    },

    saveSessionPwd(uid, pw) {
      if (!uid || !pw) return;
      this.state.lastSetPasswords = this.state.lastSetPasswords || {};
      this.state.lastSetPasswords[uid] = pw;
      try {
        const map = JSON.parse(sessionStorage.getItem('sanctions_session_pwds') || '{}');
        map[uid] = pw;
        sessionStorage.setItem('sanctions_session_pwds', JSON.stringify(map));
      } catch {}
    },

    getSessionPwd(uid) {
      if (!uid) return '';
      if (this.state.lastSetPasswords?.[uid]) return this.state.lastSetPasswords[uid];
      try {
        const map = JSON.parse(sessionStorage.getItem('sanctions_session_pwds') || '{}');
        return map[uid] || '';
      } catch {
        return '';
      }
    },

    buildWhatsAppMessage(u, loginPassword) {
      const loginUrl = this.getLoginUrl();
      const lines = ['Welcome to Sanctions Project!', '', `Name: ${u.name}`];
      if (u.role === 'employee') {
        lines.push(`Employee ID: ${u.empCode || u.id}`);
        lines.push(`Role: ${u.designation || u.empRole || 'Employee'}`);
      }
      lines.push(
        `Login URL: ${loginUrl}`,
        `Login Email: ${u.email || '—'}`,
        `Login Mobile: ${u.phone || '—'}`,
      );
      if (loginPassword) {
        lines.push(`Login Password: ${loginPassword}`);
      }
      lines.push(
        '',
        'Your account has been created successfully.',
        '',
        'Thank you,',
        'Sanctions Project Team'
      );
      return lines.join('\n');
    },

    getFinancials() {
      const d = this.state.data;
      const totalValue = d.projects.reduce((sum, p) => sum + Number(p.value || 0), 0);
      const received = d.payments.filter((p) => p.status === 'Paid').reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const pending = Math.max(0, totalValue - received);
      const pct = totalValue > 0 ? Math.round((received / totalValue) * 100) : 0;
      return { totalValue, received, pending, pct };
    },

    getProjectStats() {
      const d = this.state.data;
      return {
        totalProjects: d.projects.length,
        ongoingProjects: d.projects.filter((p) => p.status === 'Ongoing').length,
        pendingProjects: d.projects.filter((p) => p.status === 'Pending').length,
        onHoldProjects: d.projects.filter((p) => p.status === 'On Hold').length,
        completedProjects: d.projects.filter((p) => p.status === 'Completed').length,
        totalEmployees: d.users.filter((u) => u.role === 'employee').length,
        totalCustomers: d.users.filter((u) => u.role === 'customer').length,
        pendingApprovals: d.updateApprovals.filter((u) => u.status === 'Pending').length,
        approvedSubmissions: d.updateApprovals.filter((u) => u.status === 'Approved').length,
        totalDocuments: d.documents.length,
      };
    },

    toast(msg) {
      const el = document.getElementById('toastRoot');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(this._tt);
      this._tt = setTimeout(() => el.classList.add('hidden'), 3000);
    },

    inr(n) {
      return '₹' + Number(n || 0).toLocaleString('en-IN');
    },

    downloadTextFile(filename, content, mime = 'text/plain') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([content], { type: mime }));
      a.download = filename;
      a.click();
    },
  };
})();
