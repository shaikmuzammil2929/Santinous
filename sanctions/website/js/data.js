(function () {
  const STORAGE_KEY = 'sanctions_project_v5';
  const M = window.SanctionsMedia;

  function hashPwd(raw) {
    const str = `sanctions_project_salt_2025::${String(raw || '')}`;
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

  function generatePassword(len = 10) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#';
    let out = '';
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function generateToken() {
    return 'stp_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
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

  const COMMON_STATUSES = ['Pending', 'Ongoing', 'On Hold', 'Completed'];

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
    const todayIso = new Date().toISOString().slice(0, 10);
    const yestIso = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    const customers = [
      { id: 'cust-1', customerCode: 'CUST-101', name: 'Ravi Kumar', username: 'ravi@client.com', company: 'Ravi Constructions', clientDetails: 'Primary owner for Brodipet residential plot', email: 'ravi@client.com', phone: '9876543210', address: 'Brodipet, Guntur, Andhra Pradesh', passwordHash: defaultHash, role: 'customer', status: 'Active', setupToken: generateToken() },
      { id: 'cust-2', customerCode: 'CUST-102', name: 'Suresh Reddy', username: 'suresh@apex.com', company: 'Apex Commercials', clientDetails: 'Commercial complex developer', email: 'suresh@apex.com', phone: '9876543211', address: 'Benz Circle, Vijayawada', passwordHash: defaultHash, role: 'customer', status: 'Active', setupToken: generateToken() },
      { id: 'cust-3', customerCode: 'CUST-103', name: 'Lakshmi Narayana', username: 'lakshmi@srisai.in', company: 'Sri Sai Residency', clientDetails: 'Apartment project managing partner', email: 'lakshmi@srisai.in', phone: '9876543212', address: 'Gachibowli, Hyderabad', passwordHash: defaultHash, role: 'customer', status: 'Active', setupToken: generateToken() },
      { id: 'cust-4', customerCode: 'CUST-104', name: 'Ramesh Babu', username: 'ramesh@greenhomes.in', company: 'Green Homes', clientDetails: 'Villa layout client', email: 'ramesh@greenhomes.in', phone: '9876543213', address: 'Tenali, AP', passwordHash: defaultHash, role: 'customer', status: 'Active', setupToken: generateToken() },
    ];

    const employees = [
      { id: 'emp-1', empCode: 'EMP-101', name: 'Arjun', username: 'arjun@sanctionsproject.in', designation: 'Site Engineer', empRole: 'Site Engineer', responsibility: 'Site verification & inspection', workMode: 'Work From Office', email: 'arjun@sanctionsproject.in', phone: '9845001010', passwordHash: defaultHash, role: 'employee', status: 'Active', setupToken: generateToken() },
      { id: 'emp-2', empCode: 'EMP-102', name: 'Priya Sharma', username: 'priya@sanctionsproject.in', designation: 'Project Architect', empRole: 'Architect', responsibility: 'Architectural designs', workMode: 'Work From Home', email: 'priya@sanctionsproject.in', phone: '9845001011', passwordHash: defaultHash, role: 'employee', status: 'Active', setupToken: generateToken() },
      { id: 'emp-3', empCode: 'EMP-103', name: 'Karthik Rao', username: 'karthik@sanctionsproject.in', designation: 'Project Manager', empRole: 'Project Manager', responsibility: 'Project coordination', workMode: 'Work From Office', email: 'karthik@sanctionsproject.in', phone: '9845001012', passwordHash: defaultHash, role: 'employee', status: 'Active', setupToken: generateToken() },
      { id: 'emp-4', empCode: 'EMP-104', name: 'Girish', username: 'girish@sanctionsproject.in', designation: 'Civil Engineer', empRole: 'Civil Engineer', responsibility: 'Structural analysis', workMode: 'Work From Office', email: 'girish@sanctionsproject.in', phone: '9845001013', passwordHash: defaultHash, role: 'employee', status: 'Active', setupToken: generateToken() },
    ];

    const projects = [
      {
        id: 'PRJ-2025-001', title: 'Residential Building Approval', description: 'G+2 residential building plan & municipal approval',
        location: 'Plot 14, Brodipet, Guntur, Andhra Pradesh', assignedSite: 'Plot 14, Brodipet, Guntur', type: 'Residential',
        createdDate: todayIso, startDate: '2025-01-02', expectedCompletion: '2025-02-28', status: 'Ongoing',
        approvalStageIndex: 6, progress: 75, value: 850000, drawingStatus: 'Submitted & Revised', documentStatus: 'Verified',
        customerIds: ['cust-1'], employeeIds: ['emp-1', 'emp-2', 'emp-3'],
        coverImg: BUILDING_IMG('Residential Building Approval', 'Guntur, Andhra Pradesh', 'PRJ-2025-001'),
        statusHistory: [
          { status: 'Pending', by: 'Administrator', date: '2025-01-02 09:30 AM', note: 'Project created' },
          { status: 'Ongoing', by: 'Administrator', date: '2025-01-03 10:15 AM', note: 'Site inspection & drawings started' },
        ],
      },
      {
        id: 'PRJ-2025-002', title: 'Commercial Building Design', description: '4-floor commercial complex design & structural plan',
        location: 'MG Road, Vijayawada, AP', assignedSite: 'MG Road, Vijayawada', type: 'Commercial',
        createdDate: yestIso, startDate: '2025-01-05', expectedCompletion: '2025-03-20', status: 'Pending',
        approvalStageIndex: 3, progress: 45, value: 950000, drawingStatus: 'Under Review', documentStatus: 'Pending Verification',
        customerIds: ['cust-2'], employeeIds: ['emp-1', 'emp-2'],
        coverImg: BUILDING_IMG('Commercial Building Design', 'Vijayawada, AP', 'PRJ-2025-002'),
        statusHistory: [{ status: 'Pending', by: 'Administrator', date: '2025-01-05 11:00 AM', note: 'Awaiting initial authority check' }],
      },
      {
        id: 'PRJ-2025-003', title: 'Apartment Plan Approval', description: 'Multi-block residential apartment municipal sanction',
        location: 'Gachibowli Sector 2, Hyderabad, TS', assignedSite: 'Gachibowli Sector 2, Hyderabad', type: 'Apartment',
        createdDate: '2025-01-15', startDate: '2024-11-15', expectedCompletion: '2025-02-05', status: 'Ongoing',
        approvalStageIndex: 7, progress: 90, value: 650000, drawingStatus: 'Approved', documentStatus: 'Approved',
        customerIds: ['cust-1', 'cust-3'], employeeIds: ['emp-1', 'emp-2', 'emp-3', 'emp-4'],
        coverImg: BUILDING_IMG('Apartment Plan Approval', 'Hyderabad, TS', 'PRJ-2025-003'),
        statusHistory: [{ status: 'Ongoing', by: 'Administrator', date: '2025-01-15 02:00 PM', note: 'Municipal sanction in progress' }],
      },
      {
        id: 'PRJ-2025-004', title: 'Villa Layout Sanction', description: 'Duplex villa municipal layout approval',
        location: 'Ward 8, Tenali, AP', assignedSite: 'Ward 8, Tenali', type: 'Residential',
        createdDate: '2024-12-10', startDate: '2024-12-10', expectedCompletion: '2025-01-25', status: 'On Hold',
        approvalStageIndex: 4, progress: 50, value: 320000, drawingStatus: 'Query Raised', documentStatus: 'On Hold',
        customerIds: ['cust-4'], employeeIds: ['emp-1', 'emp-4'],
        coverImg: BUILDING_IMG('Villa Layout Sanction', 'Tenali, AP', 'PRJ-2025-004'),
        statusHistory: [{ status: 'On Hold', by: 'Administrator', date: '2025-01-12 04:00 PM', note: 'Client requested setback revision' }],
      },
      {
        id: 'PRJ-2024-010', title: 'Office Interior Works', description: 'Completed corporate office sanction & handover',
        location: 'Madhapur, Hyderabad, TS', assignedSite: 'Madhapur, Hyderabad', type: 'Commercial',
        createdDate: '2024-09-01', startDate: '2024-09-01', expectedCompletion: '2024-12-20', status: 'Completed',
        approvalStageIndex: 8, progress: 100, value: 480000, drawingStatus: 'Approved', documentStatus: 'Approved',
        customerIds: ['cust-3'], employeeIds: ['emp-1', 'emp-2'],
        coverImg: BUILDING_IMG('Office Interior Works', 'Hyderabad, TS', 'PRJ-2024-010'),
        statusHistory: [{ status: 'Completed', by: 'Administrator', date: '2024-12-20 05:30 PM', note: 'Final handover completed' }],
      },
    ];

    const tasks = [
      { id: 't-1', title: 'Site verification report', projectId: 'PRJ-2025-001', employeeId: 'emp-1', dueDate: '2025-02-20', status: 'Ongoing', priority: 'High' },
      { id: 't-2', title: 'Revise commercial floor plan', projectId: 'PRJ-2025-002', employeeId: 'emp-2', dueDate: '2025-01-15', status: 'Overdue', priority: 'Urgent' },
    ];

    const updateApprovals = [
      {
        id: 'upd-1', projectId: 'PRJ-2025-001', submissionType: 'Document',
        title: 'Site Verification & Municipal Receipt',
        submittedByRole: 'employee', submittedBy: 'Arjun', employeeId: 'emp-1',
        date: todayIso, time: '10:30 AM',
        remarks: 'Site verification completed. Measurements match approved plan.',
        attachedFiles: ['Site_Visit_Measurements_01.pdf', 'Municipal_Receipt.pdf'],
        photo: SITE_PHOTO, status: 'Pending',
        reviewerName: '', reviewedAt: '', adminRemarks: '',
        comments: [{ by: 'Arjun', role: 'employee', text: 'Uploaded site measurements and receipt for review.', time: `${todayIso} 10:30 AM` }],
        history: [{ action: 'Submitted', by: 'Arjun', time: `${todayIso} 10:30 AM` }],
      },
      {
        id: 'upd-2', projectId: 'PRJ-2025-002', submissionType: 'Drawing',
        title: 'Commercial Floor Plan Revision (DRW-E-301)',
        submittedByRole: 'employee', submittedBy: 'Priya Sharma', employeeId: 'emp-2',
        date: yestIso, time: '03:15 PM',
        remarks: 'Revised commercial floor plan setbacks and fire exit.',
        attachedFiles: ['Commercial_Elevation_3D.png'],
        photo: SITE_PHOTO, status: 'Modification Requested',
        reviewerName: 'Administrator', reviewedAt: `${yestIso} 05:00 PM`,
        adminRemarks: 'Please add 1.5m staircase width dimension on Ground Floor sheet.',
        comments: [
          { by: 'Priya Sharma', role: 'employee', text: 'Submitted revised elevation and floor plan.', time: `${yestIso} 03:15 PM` },
          { by: 'Administrator', role: 'admin', text: 'Please add 1.5m staircase width dimension on Ground Floor sheet.', time: `${yestIso} 05:00 PM` },
        ],
        history: [
          { action: 'Submitted', by: 'Priya Sharma', time: `${yestIso} 03:15 PM` },
          { action: 'Modification Requested', by: 'Administrator', time: `${yestIso} 05:00 PM` },
        ],
      },
    ];

    const documents = [
      { id: 'doc-1', projectId: 'PRJ-2025-001', customerId: 'cust-1', kind: 'document', name: 'Sale_Deed_Verified.pdf', type: 'Property Document', description: 'Verified registered sale deed copy', uploadedBy: 'Ravi Kumar', uploadDate: todayIso, uploadTime: '10:15 AM', customerVisible: true },
      { id: 'doc-2', projectId: 'PRJ-2025-001', customerId: 'cust-1', kind: 'document', name: 'Municipal_Receipt.pdf', type: 'Approval Receipt', description: 'Municipal application fee receipt', uploadedBy: 'Administrator', uploadDate: yestIso, uploadTime: '04:20 PM', customerVisible: true },
      { id: 'drw-1', projectId: 'PRJ-2025-001', customerId: 'cust-1', kind: 'drawing', name: 'Residential_Floor_Plan_v2.pdf', drawingNumber: 'DRW-A-101', revision: 'Rev 2', type: 'Architectural Drawing', description: 'G+2 floor plan with updated setbacks', uploadedBy: 'Priya Sharma', uploadDate: todayIso, uploadTime: '11:30 AM', customerVisible: true },
      { id: 'drw-2', projectId: 'PRJ-2025-001', customerId: 'cust-1', kind: 'drawing', name: 'Structural_GFC_Sheet.pdf', drawingNumber: 'DRW-S-204', revision: 'Rev 1', type: 'GFC Drawing', description: 'Column and footing reinforcement schedule', uploadedBy: 'Girish', uploadDate: yestIso, uploadTime: '02:45 PM', customerVisible: true },
      { id: 'doc-3', projectId: 'PRJ-2025-002', customerId: 'cust-2', kind: 'document', name: 'Commercial_Fire_NOC_App.pdf', type: 'Government Document', description: 'Fire NOC submission dossier', uploadedBy: 'Karthik Rao', uploadDate: yestIso, uploadTime: '01:10 PM', customerVisible: true },
      { id: 'drw-3', projectId: 'PRJ-2025-002', customerId: 'cust-2', kind: 'drawing', name: 'Commercial_Elevation_3D.png', drawingNumber: 'DRW-E-301', revision: 'Rev 1', type: '3D View', description: 'Front glass facade 3D elevation', uploadedBy: 'Priya Sharma', uploadDate: yestIso, uploadTime: '03:00 PM', customerVisible: true },
      { id: 'doc-4', projectId: 'PRJ-2025-003', customerId: 'cust-3', kind: 'document', name: 'Apartment_Sanction_Order.pdf', type: 'Approval Certificate', description: 'Sanction order from municipal authority', uploadedBy: 'Administrator', uploadDate: '2025-01-20', uploadTime: '05:00 PM', customerVisible: true },
      { id: 'drw-4', projectId: 'PRJ-2025-003', customerId: 'cust-3', kind: 'drawing', name: 'Apartment_Typical_Floor.pdf', drawingNumber: 'DRW-A-402', revision: 'Rev 3', type: 'Building Plan', description: 'Typical 3BHK floor plan layout', uploadedBy: 'Priya Sharma', uploadDate: '2025-01-19', uploadTime: '12:05 PM', customerVisible: true },
    ];

    const siteVisits = [
      { id: 'sv-1', projectId: 'PRJ-2025-001', submittedBy: 'Arjun', date: todayIso, time: '09:45 AM', notes: 'Plot boundaries and 30ft road width verified against sale deed.', photo: SITE_PHOTO, fileName: 'Site_Visit_Measurements_01.pdf' },
      { id: 'sv-2', projectId: 'PRJ-2025-002', submittedBy: 'Arjun', date: yestIso, time: '04:10 PM', notes: 'Soil bearing check and neighboring setback survey completed.', photo: SITE_PHOTO, fileName: 'Commercial_Site_Survey.pdf' },
    ];

    const payments = [
      { id: 'pay-1', projectId: 'PRJ-2025-001', customerId: 'cust-1', type: 'Installment 1', amount: 250000, date: '2025-01-02', method: 'Bank Transfer / NEFT', ref: 'TXN-884120', invoiceNo: 'INV-2025-001', status: 'Paid' },
      { id: 'pay-2', projectId: 'PRJ-2025-001', customerId: 'cust-1', type: 'Installment 2', amount: 300000, date: '2025-01-20', method: 'UPI', ref: 'TXN-884599', invoiceNo: 'INV-2025-002', status: 'Paid' },
      { id: 'pay-3', projectId: 'PRJ-2025-002', customerId: 'cust-2', type: 'Initial Milestone', amount: 610000, date: '2025-01-05', method: 'RTGS', ref: 'TXN-884211', invoiceNo: 'INV-2025-003', status: 'Paid' },
      { id: 'pay-4', projectId: 'PRJ-2025-003', customerId: 'cust-3', type: 'Approval Milestone', amount: 520000, date: '2025-01-12', method: 'Bank Transfer', ref: 'TXN-884390', invoiceNo: 'INV-2025-004', status: 'Paid' },
      { id: 'pay-5', projectId: 'PRJ-2025-004', customerId: 'cust-4', type: 'Initial Payment', amount: 120000, date: '2024-12-10', method: 'UPI', ref: 'TXN-883901', invoiceNo: 'INV-2024-098', status: 'Paid' },
      { id: 'pay-6', projectId: 'PRJ-2024-010', customerId: 'cust-3', type: 'Final Settlement', amount: 480000, date: '2024-12-20', method: 'NEFT', ref: 'TXN-883955', invoiceNo: 'INV-2024-105', status: 'Paid' },
    ];

    const meetings = [
      { id: 'mtg-1', title: 'Project Review – Residential Building', projectId: 'PRJ-2025-001', customerId: 'cust-1', employeeIds: ['emp-1', 'emp-2', 'emp-3'], date: '2025-02-28', startTime: '04:00 PM', endTime: '05:00 PM', mode: 'Online (Zoom/Meet)', locationOrLink: 'https://meet.google.com/sanctions-rev', desc: 'Discuss project progress, approvals and next steps.', status: 'Upcoming' },
      { id: 'mtg-2', title: 'Design Approval Meeting', projectId: 'PRJ-2025-002', customerId: 'cust-2', employeeIds: ['emp-2', 'emp-3'], date: '2025-03-03', startTime: '11:00 AM', endTime: '12:00 PM', mode: 'Online (Zoom/Meet)', locationOrLink: 'https://meet.google.com/sanctions-des', desc: 'Review commercial elevation and setback comments.', status: 'Upcoming' },
    ];

    const attendance = [
      { id: 'att-1', employeeId: 'emp-2', date: todayIso, checkIn: '09:15 AM', checkOut: '', workingHours: 'In Progress', workMode: 'Work From Home', status: 'Present' },
      { id: 'att-2', employeeId: 'emp-3', date: todayIso, checkIn: '09:05 AM', checkOut: '', workingHours: 'In Progress', workMode: 'Work From Office', status: 'Present' },
    ];

    const queries = [
      {
        id: 'q-1', projectId: 'PRJ-2025-001', customerId: 'cust-1', raisedById: 'cust-1', raisedByName: 'Ravi Kumar',
        title: 'Front setback clarification', desc: 'Please confirm if 5ft front setback meets municipal norm.', attachment: 'Setback_Ref.pdf',
        date: todayIso, status: 'Open', unreadByAdmin: true, unreadByUser: false,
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
      { id: 'a1', projectId: 'PRJ-2025-001', text: 'Drawing DRW-A-101 (Rev 2) uploaded by Priya Sharma', date: todayIso, time: '11:30 AM' },
      { id: 'a2', projectId: 'PRJ-2025-001', text: 'Site Visit report submitted by Arjun', date: todayIso, time: '09:45 AM' },
      { id: 'a3', projectId: 'PRJ-2025-002', text: 'Commercial_Fire_NOC_App.pdf uploaded by Karthik Rao', date: yestIso, time: '01:10 PM' },
    ];

    return {
      users: [
        { id: 'admin-1', name: 'Administrator', username: 'admin@sanctionsproject.in', email: 'admin@sanctionsproject.in', phone: '9900000001', passwordHash: defaultHash, role: 'admin', status: 'Active' },
        ...customers,
        ...employees,
      ],
      projects, tasks, updateApprovals, documents, siteVisits, payments, meetings, attendance, queries, notifications, activities,
    };
  }

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch {}

  window.SanctionsStore = {
    STORAGE_KEY, LOGO_SVG, BUILDING_IMG, SITE_PHOTO, COMMON_STATUSES, APPROVAL_STAGES, EMPLOYEE_ROLES,
    hashPwd, verifyPwd, generatePassword, generateToken,
    state: {
      data: saved?.data || createSeed(),
      userId: saved?.userId || null,
      loginRole: 'admin',
      showPwd: false,
      loginError: null,
      page: 'dashboard',
      selectedProjectId: 'PRJ-2025-001',
      selectedCustomerId: 'cust-1',
      selectedEmployeeId: 'emp-1',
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
      selectedSubmissionId: 'upd-1',
      attDateFilter: '',
      attEmpFilter: 'All',
      attModeFilter: 'All',
      selectedQueryId: 'q-1',
      meetingFilter: 'All',
      drawerOpen: false,
      notifOpen: false,
      modal: null,
      submittingProject: false,
    },
    persist() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: this.state.data, userId: this.state.userId })); } catch {}
    },
    resetDemo() {
      localStorage.removeItem(STORAGE_KEY);
      this.state.data = createSeed();
      this.persist();
    },
    getLoginUrl() {
      return `${window.location.origin}/`;
    },
    getSetupLink(u) {
      if (!u.setupToken) { u.setupToken = generateToken(); this.persist(); }
      return `${window.location.origin}/?setup=${encodeURIComponent(u.setupToken)}`;
    },
    buildWhatsAppMessage(u) {
      const setupLink = this.getSetupLink(u);
      const loginUrl = this.getLoginUrl();
      const lines = [
        'Welcome to Sanctions Project!',
        '',
        `Name: ${u.name}`,
      ];
      if (u.role === 'employee') {
        lines.push(`Employee ID: ${u.empCode || u.id}`);
        lines.push(`Role: ${u.designation || u.empRole || 'Employee'}`);
      }
      lines.push(
        `Username: ${u.username || u.email || u.phone}`,
        `Mobile: ${u.phone}`,
        `Email: ${u.email || '—'}`,
        `Login URL: ${loginUrl}`,
        '',
        'Your account has been created successfully.',
        '',
        `Password Setup: ${setupLink}`,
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
    log(text, projectId = null) {
      const now = new Date();
      this.state.data.activities.unshift({
        id: `a-${Date.now()}`,
        projectId,
        text,
        date: now.toISOString().slice(0, 10),
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      if (this.state.data.activities.length > 60) this.state.data.activities.length = 60;
    },
  };
})();
