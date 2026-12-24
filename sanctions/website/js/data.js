(function () {
  const STORAGE_KEY = 'sanctions_arch_portal_v4';
  const M = window.SanctionsMedia;

  function hashPwd(raw) {
    const str = `sanctions_salt_2025::${String(raw || '')}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ c, 0x85ebca6b) >>> 0;
    }
    return `sha256$${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
  }

  function verifyPwd(raw, storedHash) {
    return hashPwd(raw) === storedHash;
  }

  function generatePassword(len = 8) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#';
    let out = '';
    for (let i = 0; i < len; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  const LOGO_SVG = (size = 28) => `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">
      <path d="M10 54V24L24 14V54H10Z" stroke="#ffffff" stroke-width="3.2" fill="rgba(255,255,255,0.1)"/>
      <path d="M24 54V8L42 18V54H24Z" stroke="#86efac" stroke-width="3.2" fill="rgba(134,239,172,0.16)"/>
      <path d="M42 54V26L54 32V54H42Z" stroke="#ffffff" stroke-width="3.2"/>
      <path d="M6 54H58" stroke="#86efac" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`;

  const BUILDING_IMG = (label = 'Residential', loc = 'Andhra Pradesh', id = 'proj') =>
    M.generateRelatedSectionPhoto({ id, title: label, location: loc, section: 'All Projects' });

  const SITE_PHOTO = M.generateRelatedSectionPhoto({
    id: 'sv-default', title: 'Site Inspection & Verification', location: 'Guntur, AP', section: 'Site Visits',
  });

  const APPROVAL_STAGES = [
    'Project Assigned',
    'Site Inspection',
    'Drawing Submitted',
    'Under Review',
    'Query Raised',
    'Corrections Submitted',
    'Approval Processing',
    'Approved',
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

  function createSeed() {
    const defaultHash = hashPwd('password123');
    const customers = [
      { id: 'cust-1', customerCode: 'CUST-101', name: 'Ravi Kumar', company: 'Ravi Constructions', email: 'ravi@client.com', phone: '9876543210', address: 'Brodipet, Guntur, Andhra Pradesh', passwordHash: defaultHash, role: 'customer', status: 'Active' },
      { id: 'cust-2', customerCode: 'CUST-102', name: 'Suresh Reddy', company: 'Apex Commercials', email: 'suresh@apex.com', phone: '9876543211', address: 'Benz Circle, Vijayawada', passwordHash: defaultHash, role: 'customer', status: 'Active' },
      { id: 'cust-3', customerCode: 'CUST-103', name: 'Lakshmi Narayana', company: 'Sri Sai Residency', email: 'lakshmi@srisai.in', phone: '9876543212', address: 'Gachibowli, Hyderabad', passwordHash: defaultHash, role: 'customer', status: 'Active' },
      { id: 'cust-4', customerCode: 'CUST-104', name: 'Ramesh Babu', company: 'Green Homes', email: 'ramesh@greenhomes.in', phone: '9876543213', address: 'Tenali, AP', passwordHash: defaultHash, role: 'customer', status: 'Active' },
    ];

    const employees = [
      { id: 'emp-1', empCode: 'EMP-101', name: 'Arjun', designation: 'Site Engineer', empRole: 'Site Engineer', responsibility: 'Site verification & inspection', workMode: 'Work From Office', email: 'arjun@archportal.in', phone: '9845001010', passwordHash: defaultHash, role: 'employee', status: 'Active' },
      { id: 'emp-2', empCode: 'EMP-102', name: 'Priya Sharma', designation: 'Project Architect', empRole: 'Architect', responsibility: 'Architectural designs', workMode: 'Work From Home', email: 'priya@archportal.in', phone: '9845001011', passwordHash: defaultHash, role: 'employee', status: 'Active' },
      { id: 'emp-3', empCode: 'EMP-103', name: 'Karthik Rao', designation: 'Project Manager', empRole: 'Project Manager', responsibility: 'Project coordination', workMode: 'Work From Office', email: 'karthik@archportal.in', phone: '9845001012', passwordHash: defaultHash, role: 'employee', status: 'Active' },
      { id: 'emp-4', empCode: 'EMP-104', name: 'Girish', designation: 'Civil Engineer', empRole: 'Civil Engineer', responsibility: 'Structural analysis', workMode: 'Work From Office', email: 'girish@archportal.in', phone: '9845001013', passwordHash: defaultHash, role: 'employee', status: 'Active' },
    ];

    const projects = [
      {
        id: 'PRJ-2025-001', title: 'Residential Building Approval', description: 'G+2 residential building plan & municipal approval',
        location: 'Guntur, Andhra Pradesh', assignedSite: 'Plot 14, Brodipet, Guntur', type: 'Residential',
        scope: 'Architectural Plan, Structural & Municipal Approval', createdDate: '2025-01-02',
        startDate: '2025-01-02', expectedCompletion: '2025-02-28', priority: 'High', status: 'In Progress',
        approvalStageIndex: 6, progress: 75, value: 850000, paidAmount: 550000,
        drawingStatus: 'Submitted & Revised', documentStatus: 'Verified',
        customerIds: ['cust-1'], managerId: 'emp-3', employeeIds: ['emp-1', 'emp-2', 'emp-3'],
        coverImg: BUILDING_IMG('Residential Building Approval', 'Guntur, Andhra Pradesh', 'PRJ-2025-001'),
      },
      {
        id: 'PRJ-2025-002', title: 'Commercial Building Design', description: '4-floor commercial complex design & structural plan',
        location: 'Vijayawada, AP', assignedSite: 'MG Road, Vijayawada', type: 'Commercial',
        scope: 'Design, GFC & Fire NOC', createdDate: '2025-01-05',
        startDate: '2025-01-05', expectedCompletion: '2025-03-20', priority: 'Urgent', status: 'Under Review',
        approvalStageIndex: 3, progress: 45, value: 950000, paidAmount: 610000,
        drawingStatus: 'Under Review', documentStatus: 'Pending Verification',
        customerIds: ['cust-2'], managerId: 'emp-3', employeeIds: ['emp-1', 'emp-2'],
        coverImg: BUILDING_IMG('Commercial Building Design', 'Vijayawada, AP', 'PRJ-2025-002'),
      },
      {
        id: 'PRJ-2025-003', title: 'Apartment Plan Approval', description: 'Multi-block residential apartment municipal sanction',
        location: 'Hyderabad, TS', assignedSite: 'Gachibowli Sector 2, Hyderabad', type: 'Apartment',
        scope: 'Full Building Approval & GFC', createdDate: '2024-11-15',
        startDate: '2024-11-15', expectedCompletion: '2025-02-05', priority: 'High', status: 'In Progress',
        approvalStageIndex: 7, progress: 90, value: 650000, paidAmount: 520000,
        drawingStatus: 'Approved', documentStatus: 'Approved',
        customerIds: ['cust-1', 'cust-3'], managerId: 'emp-3', employeeIds: ['emp-1', 'emp-2', 'emp-3', 'emp-4'],
        coverImg: BUILDING_IMG('Apartment Plan Approval', 'Hyderabad, TS', 'PRJ-2025-003'),
      },
      {
        id: 'PRJ-2025-004', title: 'Villa Layout Sanction', description: 'Duplex villa municipal layout approval',
        location: 'Tenali, AP', assignedSite: 'Ward 8, Tenali', type: 'Residential',
        scope: 'Layout & Elevation Approval', createdDate: '2024-12-10',
        startDate: '2024-12-10', expectedCompletion: '2025-01-25', priority: 'Medium', status: 'On Hold',
        approvalStageIndex: 4, progress: 50, value: 320000, paidAmount: 120000,
        drawingStatus: 'Query Raised', documentStatus: 'On Hold',
        customerIds: ['cust-4'], managerId: 'emp-3', employeeIds: ['emp-1', 'emp-4'],
        coverImg: BUILDING_IMG('Villa Layout Sanction', 'Tenali, AP', 'PRJ-2025-004'),
      },
      {
        id: 'PRJ-2024-010', title: 'Office Interior Works', description: 'Completed corporate office sanction & handover',
        location: 'Hyderabad, TS', assignedSite: 'Madhapur, Hyderabad', type: 'Commercial',
        scope: 'Full Sanction & Handover', createdDate: '2024-09-01',
        startDate: '2024-09-01', expectedCompletion: '2024-12-20', priority: 'Medium', status: 'Completed',
        approvalStageIndex: 8, progress: 100, value: 480000, paidAmount: 480000,
        drawingStatus: 'Approved', documentStatus: 'Approved',
        customerIds: ['cust-3'], managerId: 'emp-3', employeeIds: ['emp-1', 'emp-2'],
        coverImg: BUILDING_IMG('Office Interior Works', 'Hyderabad, TS', 'PRJ-2024-010'),
      },
    ];

    const tasks = [
      { id: 't-1', title: 'Site verification report', projectId: 'PRJ-2025-001', employeeId: 'emp-1', dueDate: '2025-02-20', status: 'In Progress', priority: 'High' },
      { id: 't-2', title: 'Revise commercial floor plan', projectId: 'PRJ-2025-002', employeeId: 'emp-2', dueDate: '2025-01-15', status: 'Overdue', priority: 'Urgent' },
      { id: 't-3', title: 'Structural column check', projectId: 'PRJ-2025-003', employeeId: 'emp-4', dueDate: '2025-02-25', status: 'Under Review', priority: 'Medium' },
    ];

    const updateApprovals = [
      { id: 'upd-1', projectId: 'PRJ-2025-001', title: 'Site Inspection – Update Submitted', stageIndex: 6, stage: 'Approval Processing', prevStatus: 'In Progress (60%)', proposedStatus: 'In Progress (75%)', progress: 75, submittedBy: 'Arjun', employeeId: 'emp-1', date: '26 Jan 2025', remarks: 'Site verification completed. Measurements match approved plan.', photo: SITE_PHOTO, status: 'Pending', adminRemarks: '' },
      { id: 'upd-2', projectId: 'PRJ-2025-002', title: 'Floor Plan Revision – Update Submitted', stageIndex: 3, stage: 'Under Review', prevStatus: 'In Progress (35%)', proposedStatus: 'Under Review (45%)', progress: 45, submittedBy: 'Priya Sharma', employeeId: 'emp-2', date: '26 Jan 2025', remarks: 'Revised commercial floor plan setbacks and fire exit.', photo: SITE_PHOTO, status: 'Pending', adminRemarks: '' },
      { id: 'upd-3', projectId: 'PRJ-2025-003', title: 'Municipal Sanction Approved', stageIndex: 7, stage: 'Approved', prevStatus: 'Approval Processing', proposedStatus: 'Approved (90%)', progress: 90, submittedBy: 'Karthik Rao', employeeId: 'emp-3', date: '20 Jan 2025', remarks: 'Municipal approval certificate issued.', photo: SITE_PHOTO, status: 'Approved', adminRemarks: 'Verified and published to customer.' },
    ];

    const documents = [
      { id: 'doc-1', projectId: 'PRJ-2025-001', customerId: 'cust-1', kind: 'document', name: 'Sale_Deed_Verified.pdf', type: 'Property Document', version: 'v1.0', uploadedBy: 'Ravi Kumar', uploadDate: '05 Jan 2025', status: 'Approved', customerVisible: true },
      { id: 'doc-2', projectId: 'PRJ-2025-001', customerId: 'cust-1', kind: 'document', name: 'Municipal_Receipt.pdf', type: 'Approval Certificate', version: 'v1.0', uploadedBy: 'Admin', uploadDate: '12 Jan 2025', status: 'Approved', customerVisible: true },
      { id: 'drw-1', projectId: 'PRJ-2025-001', customerId: 'cust-1', kind: 'drawing', name: 'Residential_Floor_Plan_v2.pdf', type: 'Architectural Drawing', version: 'v2.0', uploadedBy: 'Priya Sharma', uploadDate: '15 Jan 2025', status: 'Approved', customerVisible: true },
      { id: 'drw-2', projectId: 'PRJ-2025-001', customerId: 'cust-1', kind: 'drawing', name: 'Structural_GFC_Sheet.pdf', type: 'GFC Drawing', version: 'v1.1', uploadedBy: 'Girish', uploadDate: '18 Jan 2025', status: 'Pending', customerVisible: true },
      { id: 'doc-3', projectId: 'PRJ-2025-002', customerId: 'cust-2', kind: 'document', name: 'Commercial_Fire_NOC_App.pdf', type: 'Government Document', version: 'v1.0', uploadedBy: 'Karthik Rao', uploadDate: '10 Jan 2025', status: 'Pending', customerVisible: true },
      { id: 'drw-3', projectId: 'PRJ-2025-002', customerId: 'cust-2', kind: 'drawing', name: 'Commercial_Elevation_3D.png', type: '3D View', version: 'v1.0', uploadedBy: 'Priya Sharma', uploadDate: '14 Jan 2025', status: 'Approved', customerVisible: true },
      { id: 'doc-4', projectId: 'PRJ-2025-003', customerId: 'cust-3', kind: 'document', name: 'Apartment_Sanction_Order.pdf', type: 'Approval Certificate', version: 'v1.0', uploadedBy: 'Admin', uploadDate: '20 Jan 2025', status: 'Approved', customerVisible: true },
      { id: 'drw-4', projectId: 'PRJ-2025-003', customerId: 'cust-3', kind: 'drawing', name: 'Apartment_Typical_Floor.pdf', type: 'Building Plan', version: 'v3.0', uploadedBy: 'Priya Sharma', uploadDate: '19 Jan 2025', status: 'Approved', customerVisible: true },
    ];

    const payments = [
      { id: 'pay-1', projectId: 'PRJ-2025-001', customerId: 'cust-1', type: 'Installment 1 (Advance)', amount: 250000, date: '02 Jan 2025', method: 'Bank Transfer / NEFT', ref: 'TXN-884120', invoiceNo: 'INV-2025-001', status: 'Paid' },
      { id: 'pay-2', projectId: 'PRJ-2025-001', customerId: 'cust-1', type: 'Installment 2 (Drawings)', amount: 300000, date: '20 Jan 2025', method: 'UPI', ref: 'TXN-884599', invoiceNo: 'INV-2025-002', status: 'Paid' },
      { id: 'pay-3', projectId: 'PRJ-2025-002', customerId: 'cust-2', type: 'Initial Milestone', amount: 610000, date: '05 Jan 2025', method: 'RTGS', ref: 'TXN-884211', invoiceNo: 'INV-2025-003', status: 'Paid' },
      { id: 'pay-4', projectId: 'PRJ-2025-003', customerId: 'cust-3', type: 'Approval Milestone', amount: 520000, date: '12 Jan 2025', method: 'Bank Transfer', ref: 'TXN-884390', invoiceNo: 'INV-2025-004', status: 'Paid' },
      { id: 'pay-5', projectId: 'PRJ-2025-004', customerId: 'cust-4', type: 'Initial Payment', amount: 120000, date: '10 Dec 2024', method: 'UPI', ref: 'TXN-883901', invoiceNo: 'INV-2024-098', status: 'Paid' },
      { id: 'pay-6', projectId: 'PRJ-2024-010', customerId: 'cust-3', type: 'Final Settlement', amount: 480000, date: '20 Dec 2024', method: 'NEFT', ref: 'TXN-883955', invoiceNo: 'INV-2024-105', status: 'Paid' },
    ];

    const meetings = [
      { id: 'mtg-1', title: 'Project Review – Residential Building', projectId: 'PRJ-2025-001', customerId: 'cust-1', employeeIds: ['emp-1', 'emp-2', 'emp-3'], date: '2025-02-28', startTime: '04:00 PM', endTime: '05:00 PM', mode: 'Online (Zoom/Meet)', locationOrLink: 'https://meet.google.com/sanctions-rev', desc: 'Discuss project progress, approvals and next steps.', status: 'Upcoming' },
      { id: 'mtg-2', title: 'Design Approval Meeting', projectId: 'PRJ-2025-002', customerId: 'cust-2', employeeIds: ['emp-2', 'emp-3'], date: '2025-03-03', startTime: '11:00 AM', endTime: '12:00 PM', mode: 'Online (Zoom/Meet)', locationOrLink: 'https://meet.google.com/sanctions-des', desc: 'Review commercial elevation and setback comments.', status: 'Upcoming' },
      { id: 'mtg-3', title: 'Site Progress Discussion', projectId: 'PRJ-2025-003', customerId: 'cust-3', employeeIds: ['emp-1', 'emp-3'], date: '2025-02-20', startTime: '03:00 PM', endTime: '04:00 PM', mode: 'Office (In-Person)', locationOrLink: 'Head Office Conference Room', desc: 'Weekly site progress sync.', status: 'Completed' },
    ];

    const todayStr = new Date().toISOString().slice(0, 10);
    const attendance = [
      { id: 'att-1', employeeId: 'emp-2', date: todayStr, checkIn: '09:15 AM', checkOut: '', workingHours: 'In Progress', workMode: 'Work From Home', status: 'Present' },
      { id: 'att-2', employeeId: 'emp-3', date: todayStr, checkIn: '09:05 AM', checkOut: '', workingHours: 'In Progress', workMode: 'Work From Office', status: 'Present' },
      { id: 'att-3', employeeId: 'emp-1', date: '2025-02-18', checkIn: '09:10 AM', checkOut: '06:15 PM', workingHours: '9h 05m', workMode: 'Work From Office', status: 'Present' },
    ];

    const queries = [
      {
        id: 'q-1', projectId: 'PRJ-2025-001', customerId: 'cust-1', raisedById: 'cust-1', raisedByName: 'Ravi Kumar',
        title: 'Front setback clarification', desc: 'Please confirm if 5ft front setback meets municipal norm.', attachment: 'Setback_Ref.pdf',
        date: '12 Jan 2025', status: 'Open', unreadByAdmin: true, unreadByUser: false,
        messages: [
          { id: 'm-1', senderId: 'cust-1', senderName: 'Ravi Kumar', role: 'customer', text: 'Please confirm if 5ft front setback meets municipal norm for our 30ft road.', time: '12 Jan, 03:00 PM' },
          { id: 'm-2', senderId: 'admin-1', senderName: 'Administrator', role: 'admin', text: 'Checked with our Site Engineer. 5ft setback is compliant; revised drawing uploaded.', time: '12 Jan, 04:15 PM' },
        ],
      },
    ];

    const notifications = [
      { id: 'n1', targetRole: 'admin', targetUserId: null, title: 'New Query Raised', message: 'Ravi Kumar raised a query on Residential Building Approval.', time: '10m ago', read: false },
      { id: 'n2', targetRole: 'employee', targetUserId: 'emp-1', title: 'Meeting Scheduled', message: 'Project Review – Residential Building on 2025-02-28 at 04:00 PM.', time: '1h ago', read: false },
      { id: 'n3', targetRole: 'customer', targetUserId: 'cust-1', title: 'Drawing Revised', message: 'Residential_Floor_Plan_v2.pdf is ready for review.', time: '2h ago', read: false },
    ];

    const activities = [
      { id: 'a1', text: 'Site Inspection update submitted by Arjun (PRJ-2025-001)', time: '10:24 AM' },
      { id: 'a2', text: 'Floor Plan Revision submitted by Priya Sharma (PRJ-2025-002)', time: '09:57 AM' },
    ];

    return {
      users: [
        { id: 'admin-1', name: 'Administrator', email: 'admin@archportal.in', phone: '9900000001', passwordHash: defaultHash, role: 'admin', status: 'Active' },
        ...customers,
        ...employees,
      ],
      projects, tasks, updateApprovals, documents, payments, meetings, attendance, queries, notifications, activities,
    };
  }

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch {}

  window.SanctionsStore = {
    STORAGE_KEY, LOGO_SVG, BUILDING_IMG, SITE_PHOTO, APPROVAL_STAGES, EMPLOYEE_ROLES,
    hashPwd, verifyPwd, generatePassword,
    state: {
      data: saved?.data || createSeed(),
      userId: saved?.userId || null,
      loginRole: 'admin',
      showPwd: false,
      loginError: null,
      page: 'dashboard',
      selectedProjectId: 'PRJ-2025-001',
      projectSubTab: 'overview',
      allProjectsFilter: 'All Projects',
      projectSearch: '',
      customerSearch: '',
      customerFilter: 'All',
      empSearch: '',
      docProjectViewId: null,
      docViewKind: null, // 'document' | 'drawing'
      attDateFilter: '',
      attEmpFilter: 'All',
      attModeFilter: 'All',
      approvalFilter: 'Pending',
      selectedUpdateId: 'upd-1',
      selectedQueryId: 'q-1',
      meetingFilter: 'All',
      drawerOpen: false,
      notifOpen: false,
      modal: null,
    },
    persist() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: this.state.data, userId: this.state.userId })); } catch {}
    },
    resetDemo() {
      localStorage.removeItem(STORAGE_KEY);
      this.state.data = createSeed();
      this.persist();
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
        activeProjects: d.projects.filter((p) => p.status === 'In Progress' || p.status === 'Under Review').length,
        onHoldProjects: d.projects.filter((p) => p.status === 'On Hold').length,
        completedProjects: d.projects.filter((p) => p.status === 'Completed').length,
        totalEmployees: d.users.filter((u) => u.role === 'employee').length,
        totalCustomers: d.users.filter((u) => u.role === 'customer').length,
        pendingApprovals: d.updateApprovals.filter((u) => u.status === 'Pending').length,
        overdueTasks: d.tasks.filter((t) => t.status === 'Overdue').length,
      };
    },
    notify(targetRole, targetUserId, title, message) {
      this.state.data.notifications.unshift({
        id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        targetRole, targetUserId: targetUserId || null, title, message, time: 'Just now', read: false,
      });
    },
    toast(msg) {
      const el = document.getElementById('toastRoot');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(this._tt);
      this._tt = setTimeout(() => el.classList.add('hidden'), 2600);
    },
    inr(n) {
      return '₹' + Number(n || 0).toLocaleString('en-IN');
    },
    downloadTextFile(filename, content, mime = 'text/plain') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([content], { type: mime }));
      a.download = filename;
      a.click();
      this.toast(`Downloaded ${filename}`);
    },
    log(text) {
      this.state.data.activities.unshift({ id: `a-${Date.now()}`, text, time: 'Just now' });
      if (this.state.data.activities.length > 40) this.state.data.activities.length = 40;
    },
  };
})();
