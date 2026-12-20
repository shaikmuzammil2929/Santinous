(function () {
  const STORAGE_KEY = 'sanctions_arch_portal_v3';
  const M = window.SanctionsMedia;

  const LOGO_SVG = (size = 28) => `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">
      <path d="M10 54V24L24 14V54H10Z" stroke="#ffffff" stroke-width="3.2" fill="rgba(255,255,255,0.1)"/>
      <path d="M24 54V8L42 18V54H24Z" stroke="#86efac" stroke-width="3.2" fill="rgba(134,239,172,0.16)"/>
      <path d="M42 54V26L54 32V54H42Z" stroke="#ffffff" stroke-width="3.2"/>
      <path d="M6 54H58" stroke="#86efac" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`;

  const BUILDING_IMG_SVG = (label = 'Residential', loc = 'Andhra Pradesh', id = 'proj') =>
    M.generateRelatedSectionPhoto({ id, title: label, location: loc, section: 'All Projects' });

  const SITE_PHOTO_SVG = M.generateRelatedSectionPhoto({
    id: 'sv-default', title: 'Site Inspection & Verification', location: 'Guntur, AP', section: 'Site Visits',
  });

  const PIPELINE_STAGES = [
    'Deal Won / Advance Received',
    'Site Visit / Verification',
    'Documents Received',
    'Design & Drawings in Progress',
    'Client Approval of Drawings',
    'Application Submitted',
    'Query / Objection Raised',
    'Query Resolved & Resubmitted',
    'Approval Granted',
    'Authority Payment Received',
    'Final Payment Received',
    'Closed Won',
    'Closed Lost / Cancelled',
  ];

  const EMPLOYEE_ROLES = [
    { role: 'Project Manager', resp: 'Project coordination' },
    { role: 'Architect', resp: 'Architectural designs' },
    { role: 'Civil Engineer', resp: 'Technical work' },
    { role: 'Site Supervisor', resp: 'Site verification' },
    { role: 'Draftsman', resp: 'Drawings and modifications' },
    { role: 'Approval Executive', resp: 'Application and approval follow-ups' },
    { role: 'Accountant', resp: 'Payment records' },
    { role: 'Office Staff', resp: 'Documentation and assigned work' },
  ];

  function createSeed() {
    const customers = [
      { id: 'cust-1', name: 'Ravi Kumar', company: 'Ravi Constructions', email: 'ravi@client.com', phone: '9876543210', whatsapp: '9876543210', address: 'Brodipet, Guntur, Andhra Pradesh', password: 'password123', role: 'customer', status: 'Active', loginAccess: true, docs: ['Sale_Deed.pdf', 'Tax_Receipt.pdf'] },
      { id: 'cust-2', name: 'Suresh Reddy', company: 'Apex Commercials', email: 'suresh@apex.com', phone: '9876543211', whatsapp: '9876543211', address: 'Benz Circle, Vijayawada', password: 'password123', role: 'customer', status: 'Active', loginAccess: true, docs: ['Land_Survey.pdf'] },
      { id: 'cust-3', name: 'Lakshmi Narayana', company: 'Sri Sai Residency', email: 'lakshmi@srisai.in', phone: '9876543212', whatsapp: '9876543212', address: 'Gachibowli, Hyderabad', password: 'password123', role: 'customer', status: 'Active', loginAccess: true, docs: ['Agreement.pdf'] },
      ...Array.from({ length: 39 }, (_, i) => ({
        id: `cust-${i + 4}`, name: `Customer ${i + 4}`, company: `Client Org ${i + 4}`,
        email: `cust${i + 4}@client.com`, phone: `987654${String(3213 + i)}`, whatsapp: `987654${String(3213 + i)}`,
        address: 'Andhra Pradesh', password: 'password123', role: 'customer', status: 'Active', loginAccess: true, docs: []
      }))
    ];

    const employees = [
      { id: 'emp-1', empCode: 'EMP-101', name: 'Arjun', designation: 'Site Engineer', empRole: 'Site Supervisor', responsibility: 'Site verification', email: 'arjun@archportal.in', phone: '9845001010', password: 'password123', role: 'employee', status: 'Active', rating: 4.8 },
      { id: 'emp-2', empCode: 'EMP-102', name: 'Priya Sharma', designation: 'Project Architect', empRole: 'Architect', responsibility: 'Architectural designs', email: 'priya@archportal.in', phone: '9845001011', password: 'password123', role: 'employee', status: 'Active', rating: 4.9 },
      { id: 'emp-3', empCode: 'EMP-103', name: 'Karthik Rao', designation: 'Project Manager', empRole: 'Project Manager', responsibility: 'Project coordination', email: 'karthik@archportal.in', phone: '9845001012', password: 'password123', role: 'employee', status: 'Active', rating: 4.7 },
      ...Array.from({ length: 13 }, (_, i) => {
        const er = EMPLOYEE_ROLES[(i + 3) % EMPLOYEE_ROLES.length];
        return {
          id: `emp-${i + 4}`, empCode: `EMP-${104 + i}`, name: `Staff ${i + 4}`, designation: er.role,
          empRole: er.role, responsibility: er.resp, email: `emp${i + 4}@archportal.in`,
          phone: `984500${String(1013 + i)}`, password: 'password123', role: 'employee', status: 'Active', rating: 4.5
        };
      })
    ];

    const projects = [
      {
        id: 'PRJ-2025-001', title: 'Residential Building Approval', description: 'G+2 residential building plan & municipal approval',
        location: 'Guntur, Andhra Pradesh', type: 'Residential', scope: 'Architectural Plan, Structural & Municipal Approval',
        startDate: '2025-01-02', expectedCompletion: '2025-02-28', priority: 'High', status: 'In Progress',
        pipelineStage: 'Client Approval of Drawings', progress: 75, fee: 180000, value: 180000,
        advanceReceived: 50000, paidAmount: 135000, pendingAmount: 45000, authorityCharges: 25000, additionalCharges: 0,
        sitePlanType: 'Single Building', siteArea: '2400 sq.ft', builtUpArea: '4800 sq.ft', floors: 'G+2', blocks: 1,
        floorPlanType: 'Duplex + Typical', stiltFloor: 'Parking', typicalFloors: '2 Floors', basement: 'No',
        constructionNotes: 'Setback 5ft front, 3ft sides.', customerIds: ['cust-1'], managerId: 'emp-3',
        employeeIds: ['emp-1', 'emp-2', 'emp-3'], coverImg: BUILDING_IMG_SVG('Residential Building Approval', 'Guntur, Andhra Pradesh', 'PRJ-2025-001'),
        milestones: [
          { name: 'Site Verification', date: '20 Jan 2025', state: 'done', assignee: 'Arjun' },
          { name: 'Documents Received', date: '22 Jan 2025', state: 'done', assignee: 'Karthik Rao' },
          { name: 'Design & Drawings', date: '25 Jan 2025', state: 'done', assignee: 'Priya Sharma' },
          { name: 'Client Approval', date: 'In Progress', state: 'active', assignee: 'Ravi Kumar' },
          { name: 'Application Submitted', date: 'Upcoming', state: 'pending', assignee: 'Approval Executive' },
          { name: 'Final Approval', date: 'Upcoming', state: 'pending', assignee: 'Karthik Rao' },
        ],
        snagList: ['Verify north boundary wall dimension on sheet A-02'],
        mom: ['22 Jan 2025: Client confirmed G+2 elevation & stilt parking.'],
        changeRequests: ['Add solar pergola on terrace level'],
      },
      {
        id: 'PRJ-2025-002', title: 'Commercial Building Design', description: '4-floor commercial complex design & structural plan',
        location: 'Vijayawada, AP', type: 'Commercial', scope: 'Design, GFC & Fire NOC',
        startDate: '2025-01-05', expectedCompletion: '2025-03-20', priority: 'Urgent', status: 'Under Review',
        pipelineStage: 'Design & Drawings in Progress', progress: 45, fee: 450000, value: 450000,
        advanceReceived: 150000, paidAmount: 250000, pendingAmount: 200000, authorityCharges: 60000, additionalCharges: 15000,
        sitePlanType: 'Single Building', siteArea: '6000 sq.ft', builtUpArea: '18000 sq.ft', floors: 'G+4', blocks: 1,
        floorPlanType: 'Open Commercial', stiltFloor: 'Yes', typicalFloors: '4 Floors', basement: 'Yes',
        constructionNotes: 'Basement parking + fire staircase.', customerIds: ['cust-2'], managerId: 'emp-3',
        employeeIds: ['emp-1', 'emp-2'], coverImg: BUILDING_IMG_SVG('Commercial Building Design', 'Vijayawada, AP', 'PRJ-2025-002'),
        milestones: [
          { name: 'Site Verification', date: '10 Jan 2025', state: 'done', assignee: 'Arjun' },
          { name: 'Design & Drawings', date: '30 Jan 2025', state: 'active', assignee: 'Priya Sharma' },
        ],
        snagList: [], mom: [], changeRequests: [],
      },
      {
        id: 'PRJ-2025-003', title: 'Apartment Plan Approval', description: 'Multi-block residential apartment municipal sanction',
        location: 'Hyderabad, TS', type: 'Apartment', scope: 'Full Building Approval & GFC',
        startDate: '2024-11-15', expectedCompletion: '2025-02-05', priority: 'High', status: 'In Progress',
        pipelineStage: 'Approval Granted', progress: 90, fee: 620000, value: 620000,
        advanceReceived: 200000, paidAmount: 520000, pendingAmount: 100000, authorityCharges: 80000, additionalCharges: 20000,
        sitePlanType: 'Multiple Blocks', siteArea: '15000 sq.ft', builtUpArea: '42000 sq.ft', floors: 'S+5', blocks: 2,
        floorPlanType: '3BHK Typical', stiltFloor: 'Yes', typicalFloors: '5 Floors', basement: 'Yes',
        constructionNotes: 'Dual block layout with 12m road.', customerIds: ['cust-1', 'cust-3'], managerId: 'emp-3',
        employeeIds: ['emp-1', 'emp-2', 'emp-3'], coverImg: BUILDING_IMG_SVG('Apartment Plan Approval', 'Hyderabad, TS', 'PRJ-2025-003'),
        milestones: [{ name: 'Drawing Submission', date: '02 Feb 2025', state: 'done', assignee: 'Priya Sharma' }],
        snagList: [], mom: [], changeRequests: [],
      },
      ...Array.from({ length: 45 }, (_, i) => {
        const st = i < 23 ? 'In Progress' : i < 41 ? 'Completed' : 'On Hold';
        return {
          id: `PRJ-2025-${String(i + 4).padStart(3, '0')}`,
          title: st === 'Completed' ? `Villa Approval #${i + 1}` : st === 'On Hold' ? `Layout Hold #${i + 1}` : `Building Project #${i + 4}`,
          description: 'Architecture & building approval scope.', location: 'Andhra Pradesh', type: 'Residential',
          scope: 'Plan & Approval', startDate: '2025-01-10', expectedCompletion: '2025-04-15',
          priority: i % 3 === 0 ? 'High' : 'Medium', status: st,
          pipelineStage: st === 'Completed' ? 'Closed Won' : PIPELINE_STAGES[i % 9],
          progress: st === 'Completed' ? 100 : st === 'On Hold' ? 30 : 60,
          fee: 25000, value: 26666, advanceReceived: 2666, paidAmount: 17333, pendingAmount: 9333,
          authorityCharges: 5000, additionalCharges: 0, sitePlanType: 'Single Building',
          siteArea: '2000 sq.ft', builtUpArea: '3500 sq.ft', floors: 'G+1', blocks: 1,
          floorPlanType: 'Standard', stiltFloor: 'No', typicalFloors: '1', basement: 'No',
          constructionNotes: '', customerIds: [i === 3 ? 'cust-1' : `cust-${(i % 40) + 2}`],
          managerId: 'emp-3', employeeIds: i < 2 ? ['emp-1'] : [`emp-${(i % 15) + 2}`],
          coverImg: BUILDING_IMG_SVG(st === 'Completed' ? `Villa Approval #${i + 1}` : st === 'On Hold' ? `Layout Hold #${i + 1}` : `Building Project #${i + 4}`, 'Andhra Pradesh', `PRJ-2025-${String(i + 4).padStart(3, '0')}`), milestones: [], snagList: [], mom: [], changeRequests: [],
        };
      })
    ];

    const tasks = [
      { id: 't-1', title: 'Site verification report', projectId: 'PRJ-2025-001', employeeId: 'emp-1', desc: 'Prepare and submit the site verification report with latest site photos, measurements and observations.', instructions: 'Verify plot dimensions and existing structures.', startDate: '2025-01-25', dueDate: 'Today, 4:00 PM', category: 'Today', priority: 'High', status: 'In Progress', proofReq: 'Site Photos & Report' },
      { id: 't-2', title: 'Revise floor plan', projectId: 'PRJ-2025-002', employeeId: 'emp-1', desc: 'Revise the floor plan as per the latest review comments (setback, circulation and utility layout) and resubmit.', instructions: 'Update setback dimensions.', startDate: '2025-01-24', dueDate: 'Today, 6:00 PM', category: 'Urgent', priority: 'High', status: 'In Progress', proofReq: 'Revised CAD / PDF' },
      { id: 't-3', title: 'Structural detail check', projectId: 'PRJ-2025-003', employeeId: 'emp-1', desc: 'Verify the updated structural drawings and ensure compliance with building approval requirements.', instructions: 'Check column grid alignment.', startDate: '2025-01-25', dueDate: 'Tomorrow, 5:00 PM', category: 'Upcoming', priority: 'Medium', status: 'Under Review', proofReq: 'Checklist PDF' },
      { id: 't-4', title: 'Review site inspection update (Residential)', projectId: 'PRJ-2025-001', employeeId: 'emp-1', desc: 'Confirm site boundaries and road width.', instructions: 'Submit measurements.', startDate: '2025-01-18', dueDate: 'Overdue', category: 'Overdue', priority: 'High', status: 'Overdue', proofReq: 'Photo' },
      { id: 't-5', title: 'Approve floor plan revision (Commercial)', projectId: 'PRJ-2025-002', employeeId: 'emp-2', desc: 'Commercial floor plan revision.', instructions: 'Upload PDF.', startDate: '2025-01-20', dueDate: 'Today', category: 'Today', priority: 'Urgent', status: 'Completed', proofReq: 'PDF' },
      ...Array.from({ length: 4 }, (_, i) => ({
        id: `t-od-${i}`, title: `Overdue Compliance Check #${i + 1}`, projectId: 'PRJ-2025-002', employeeId: 'emp-2',
        desc: 'Pending municipal document verification.', instructions: 'Verify & upload.', startDate: '2025-01-10',
        dueDate: 'Overdue', category: 'Overdue', priority: 'Urgent', status: 'Overdue', proofReq: 'Document'
      }))
    ];

    const updateApprovals = [
      { id: 'upd-1', projectId: 'PRJ-2025-001', title: 'Site Inspection – Update Submitted', stage: 'Site Verification', prevStatus: 'In Progress (60%)', proposedStatus: 'In Progress (75%)', progress: 75, submittedBy: 'Site Engineer', employeeId: 'emp-1', date: 'Jan 26, 2025', remarks: 'Site verification completed. Site conditions and measurements are as per the submitted plan.', photo: SITE_PHOTO_SVG, attachments: ['Site_Photos_Set1.pdf'], status: 'Pending', adminRemarks: '' },
      { id: 'upd-2', projectId: 'PRJ-2025-002', title: 'Floor Plan Revision – Update Submitted', stage: 'Design & Drawings', prevStatus: 'In Progress (35%)', proposedStatus: 'Under Review (45%)', progress: 45, submittedBy: 'Project Architect', employeeId: 'emp-2', date: 'Jan 26, 2025', remarks: 'Revised commercial floor plan setbacks and fire exit.', photo: SITE_PHOTO_SVG, attachments: ['Commercial_Rev2.pdf'], status: 'Pending', adminRemarks: '' },
      { id: 'upd-0', projectId: 'PRJ-2025-001', title: 'Site verification completed', stage: 'Site Verification', prevStatus: 'In Progress (50%)', proposedStatus: 'In Progress (75%)', progress: 75, submittedBy: 'Arjun', employeeId: 'emp-1', date: '20 Jan 2025', remarks: 'Site verification completed. Site conditions and measurements are as per the submitted plan.', photo: SITE_PHOTO_SVG, attachments: ['Verification_Report.pdf'], status: 'Approved', adminRemarks: 'Verified and published to customer.' },
      ...Array.from({ length: 10 }, (_, i) => ({
        id: `upd-p-${i}`, projectId: 'PRJ-2025-003', title: `Drawing Submission #${i + 3}`, stage: 'Design & Drawings',
        prevStatus: 'In Progress', proposedStatus: 'Completed', progress: 90, submittedBy: 'Draftsman', employeeId: 'emp-2',
        date: 'Jan 25, 2025', remarks: 'Updated elevation & structural sheets.', photo: '', attachments: [`Sheet_A${i + 3}.pdf`], status: 'Pending', adminRemarks: ''
      }))
    ];

    const documents = [
      { id: 'doc-1', projectId: 'PRJ-2025-001', name: 'Building Plan.pdf', category: 'Building Plans', size: '2.8 MB', version: 'v2.1', uploadedBy: 'Priya Sharma', status: 'Approved', customerVisible: true },
      { id: 'doc-2', projectId: 'PRJ-2025-001', name: 'Approval Certificate.pdf', category: 'Approval Certificates', size: '1.4 MB', version: 'v1.0', uploadedBy: 'Admin', status: 'Approved', customerVisible: true },
      { id: 'doc-3', projectId: 'PRJ-2025-001', name: 'Concept_Elevation_3D.png', category: '3D Views', size: '4.1 MB', version: 'v1.2', uploadedBy: 'Priya Sharma', status: 'Approved', customerVisible: true },
      { id: 'doc-4', projectId: 'PRJ-2025-001', name: 'Structural_GFC_Sheet.pdf', category: 'GFC Drawings', size: '3.6 MB', version: 'v1.0', uploadedBy: 'Civil Engineer', status: 'Pending', customerVisible: false },
      { id: 'doc-5', projectId: 'PRJ-2025-002', name: 'Commercial_Concept.pdf', category: 'Concept Designs', size: '2.2 MB', version: 'v1.0', uploadedBy: 'Priya Sharma', status: 'Approved', customerVisible: true },
    ];

    const payments = [
      { id: 'pay-1', projectId: 'PRJ-2025-001', customerId: 'cust-1', type: 'Advance Payment', amount: 50000, date: '02 Jan 2025', ref: 'TXN-884120', status: 'Received' },
      { id: 'pay-2', projectId: 'PRJ-2025-001', customerId: 'cust-1', type: 'Partial Payment', amount: 85000, date: '20 Jan 2025', ref: 'TXN-884599', status: 'Received' },
      { id: 'pay-3', projectId: 'PRJ-2025-002', customerId: 'cust-2', type: 'Advance Payment', amount: 150000, date: '05 Jan 2025', ref: 'TXN-884211', status: 'Received' },
      { id: 'pay-4', projectId: 'PRJ-2025-003', customerId: 'cust-3', type: 'Authority Charges', amount: 80000, date: '12 Jan 2025', ref: 'TXN-884390', status: 'Received' },
    ];

    const siteVisits = [
      { id: 'sv-1', projectId: 'PRJ-2025-001', employeeId: 'emp-1', date: '20 Jan 2025', location: 'Guntur, AP', purpose: 'Boundary & Setback Measurement', observations: 'Plot dimensions match sale deed.', status: 'Approved', photo: SITE_PHOTO_SVG },
      { id: 'sv-2', projectId: 'PRJ-2025-002', employeeId: 'emp-1', date: '28 Jan 2025', location: 'Vijayawada, AP', purpose: 'Soil & Foundation Inspection', observations: 'Scheduled for morning inspection.', status: 'Scheduled', photo: '' },
    ];

    const queries = [
      { id: 'q-1', projectId: 'PRJ-2025-001', raisedBy: 'Ravi Kumar', assignedTo: 'emp-1', title: 'Front setback clarification', desc: 'Please confirm if 5ft front setback meets municipal norm.', deadline: '30 Jan 2025', response: 'Yes, 5ft front setback is compliant for 30ft road.', status: 'Resolved' },
      { id: 'q-2', projectId: 'PRJ-2025-002', raisedBy: 'Municipal Authority', assignedTo: 'emp-2', title: 'Fire NOC staircase width', desc: 'Increase staircase width to 1.5m on floor plan.', deadline: '02 Feb 2025', response: '', status: 'Open' },
    ];

    const attendance = [
      { id: 'att-1', employeeId: 'emp-1', date: 'Today', checkIn: '', checkOut: '', status: 'Not Checked In', note: '' },
      { id: 'att-2', employeeId: 'emp-2', date: 'Today', checkIn: '09:15 AM', checkOut: '', status: 'Present', note: 'Office' },
      { id: 'att-3', employeeId: 'emp-3', date: 'Today', checkIn: '09:05 AM', checkOut: '', status: 'Present', note: 'Site & Office' },
    ];

    const notifications = [
      { id: 'n1', role: 'admin', title: 'Update Submitted', message: 'Site Inspection – Update Submitted by Site Engineer.', time: '10:24 AM', read: false },
      { id: 'n2', role: 'admin', title: 'Floor Plan Revision', message: 'Floor Plan Revision submitted by Project Architect.', time: '09:57 AM', read: false },
      { id: 'n3', role: 'employee', title: 'New Task Assigned', message: 'Site verification report due Today, 4:00 PM.', time: '09:15 AM', read: false },
      { id: 'n4', role: 'customer', title: 'Work Update Approved', message: 'Site verification completed for Residential Building Approval.', time: '20 Jan 2025', read: false },
    ];

    const activities = [
      { id: 'a1', text: 'Update submitted: Site inspection (Residential)', time: '10:24 AM' },
      { id: 'a2', text: 'Update submitted: Floor plan revision (Commercial)', time: '09:57 AM' },
      { id: 'a3', text: 'Task assigned: Design update (Apartment)', time: '09:15 AM' },
    ];

    const permissions = {
      'Create Projects': { admin: true, employee: false, customer: false },
      'Assign Employees': { admin: true, employee: false, customer: false },
      'Create Tasks': { admin: true, employee: false, customer: false },
      'View Assigned Projects': { admin: true, employee: true, customer: true },
      'Submit Work Updates': { admin: true, employee: true, customer: false },
      'Approve Updates': { admin: true, employee: false, customer: false },
      'View Approved Progress': { admin: true, employee: true, customer: true },
      'Upload Work Documents': { admin: true, employee: true, customer: false },
      'Publish Documents': { admin: true, employee: false, customer: false },
      'Manage Payments': { admin: true, employee: false, customer: false },
      'View Own Payment History': { admin: true, employee: false, customer: true },
      'Manage Permissions': { admin: true, employee: false, customer: false },
    };

    const meetings = [
      { id: 'mtg-1', title: 'Project Review – Residential Building', desc: 'Discuss project progress, approvals and next steps.', employees: ['Ramesh Kumar', 'Girish', 'Praveen'], date: '28 Feb 2025', time: '04:00 PM', mode: 'Online (Zoom/Meet)', status: 'Upcoming' },
      { id: 'mtg-2', title: 'Design Approval Meeting', desc: 'Review commercial elevation and setback comments.', employees: ['Lakshman', 'Harish'], date: '03 Mar 2025', time: '11:00 AM', mode: 'Online (Zoom/Meet)', status: 'Upcoming' },
      { id: 'mtg-3', title: 'Site Progress Discussion', desc: 'Weekly site progress sync.', employees: ['Ramesh Kumar', 'Girish'], date: '20 Feb 2025', time: '03:00 PM', mode: 'Office (In-Person)', status: 'Completed' },
      { id: 'mtg-4', title: 'Client Kickoff Call', desc: 'Initial scope alignment.', employees: ['Arjun', 'Priya Sharma'], date: '18 Feb 2025', time: '10:30 AM', mode: 'Phone Meeting', status: 'Completed' },
      { id: 'mtg-5', title: 'Material Planning Meeting', desc: 'Rescheduled due to site visit.', employees: ['Praveen', 'Lakshman'], date: '15 Feb 2025', time: '02:00 PM', mode: 'Office (In-Person)', status: 'Cancelled' },
    ];

    const loginHistory = [
      { id: 'lh-1', initials: 'PS', color: '#ede9fe', text: '#6d28d9', name: 'Priya Sharma', time: '19 Dec 2026, 09:15 AM', type: 'Web', ip: '192.168.1.12' },
      { id: 'lh-2', initials: 'KR', color: '#dcfce7', text: '#15803d', name: 'Karthik Rao', time: '19 Dec 2026, 09:05 AM', type: 'Mobile', ip: '192.168.1.18' },
      { id: 'lh-3', initials: 'AR', color: '#dbeafe', text: '#1d4ed8', name: 'Arjun', time: '18 Dec 2026, 06:32 PM', type: 'Mobile', ip: '192.168.1.24' },
      { id: 'lh-4', initials: 'RK', color: '#fce7f3', text: '#be185d', name: 'Ravi Kumar', time: '18 Dec 2026, 05:48 PM', type: 'Web', ip: '192.168.1.21' },
    ];

    const paymentSchedule = [
      { id: 'ps-1', stage: 'Advance Payment', amount: 520000, status: 'Paid', date: '02 Jan 2025', txnId: 'PAY-001245' },
      { id: 'ps-2', stage: 'Site Visit & Documentation', amount: 300000, status: 'Paid', date: '05 Jan 2025', txnId: 'PAY-001389' },
      { id: 'ps-3', stage: 'Drawings Submission', amount: 460000, status: 'Paid', date: '10 Jan 2025', txnId: 'PAY-001467' },
      { id: 'ps-4', stage: 'Approval & Revisions', amount: 500000, status: 'Pending', date: '-', txnId: '-' },
      { id: 'ps-5', stage: 'Final Approval & Handover', amount: 670000, status: 'Upcoming', date: '-', txnId: '-' },
    ];

    return {
      users: [
        { id: 'admin-1', name: 'Administrator', email: 'admin@archportal.in', phone: '9900000001', password: 'password123', role: 'admin', status: 'Active' },
        ...customers,
        ...employees,
      ],
      projects, tasks, updateApprovals, documents, payments, siteVisits, queries, attendance, notifications, activities, permissions,
      meetings, loginHistory, paymentSchedule,
      pipelineStages: [...PIPELINE_STAGES],
      paymentTotals: { totalValue: 2450000, received: 1680000, pending: 770000, advance: 520000 },
    };
  }

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch {}

  window.SanctionsStore = {
    STORAGE_KEY, LOGO_SVG, BUILDING_IMG_SVG, SITE_PHOTO_SVG, EMPLOYEE_ROLES,
    state: {
      data: saved?.data || createSeed(),
      userId: saved?.userId || null,
      loginRole: 'admin',
      loginMode: 'password',
      showPwd: false,
      loginError: null,
      page: 'dashboard',
      selectedProjectId: 'PRJ-2025-001',
      projectSubTab: 'overview',
      allProjectsView: 'card',
      allProjectsFilter: 'All Projects',
      projectSearch: '',
      customerSearch: '',
      customerFilter: 'All',
      approvalReviewOpen: false,
      taskFilter: 'All',
      taskSearch: '',
      approvalFilter: 'Pending',
      selectedUpdateId: 'upd-1',
      reportType: 'Project Progress Report',
      reportRange: 'Monthly',
      payRange: 'Today',
      payDlOpen: false,
      meetingTab: 'schedule',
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
      if (this.state.data.activities.length > 30) this.state.data.activities.length = 30;
    },
  };
})();
