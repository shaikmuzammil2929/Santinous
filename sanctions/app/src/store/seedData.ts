import {
  ActivityLog,
  AppNotification,
  CustomerReview,
  Project,
  RolePermissions,
  Task,
  TaskPriority,
  TaskStatus,
  User,
} from '../types/portal';

const buildCustomers = (): User[] => {
  const companies = [
    ['Aarav Mehta', 'Apex Retail Solutions', 'aarav@apexretail.com', '9876543210'],
    ['Priya Nair', 'Nova FinTech Pvt Ltd', 'priya@novafintech.in', '9876543211'],
    ['Vikram Rao', 'Orbit Logistics', 'vikram@orbitlogistics.com', '9876543212'],
    ['Sneha Reddy', 'MedCare Diagnostics', 'sneha@medcare.in', '9876543213'],
    ['Rohan Kapoor', 'CloudBridge Systems', 'rohan@cloudbridge.io', '9876543214'],
    ['Ananya Iyer', 'GreenLeaf Foods', 'ananya@greenleaf.co', '9876543215'],
    ['Karthik Verma', 'UrbanNest Realty', 'karthik@urbannest.in', '9876543216'],
    ['Divya Menon', 'EduSpark Academy', 'divya@eduspark.org', '9876543217'],
    ['Siddharth Joshi', 'Veloce Mobility', 'siddharth@veloce.io', '9876543218'],
    ['Meera Kulkarni', 'Aura Hospitality', 'meera@aurahotels.com', '9876543219'],
    ['Nikhil Bansal', 'Zenith Manufacturing', 'nikhil@zenithmfg.in', '9876543220'],
    ['Pooja Desai', 'Lumina Media Group', 'pooja@luminamedia.co', '9876543221'],
  ];

  return companies.map(([name, company, email, phone], idx) => ({
    id: `cust-${idx + 1}`,
    name,
    company,
    email,
    phone,
    password: 'password123',
    role: 'customer',
    status: 'Active',
    createdAt: `2026-10-${String((idx % 20) + 1).padStart(2, '0')}T09:00:00Z`,
  }));
};

const buildEmployees = (): User[] => {
  const staff = [
    ['Arjun Sharma', 'Lead UI/UX Designer', 'Design'],
    ['Kavya Krishnan', 'Senior Backend Engineer', 'Engineering'],
    ['Rahul Gupta', 'React Native Developer', 'Mobile'],
    ['Neha Patel', 'Full Stack Engineer', 'Engineering'],
    ['Aditya Rao', 'QA Automation Lead', 'Quality'],
    ['Shreya Das', 'Product Designer', 'Design'],
    ['Manish Tiwari', 'DevOps Engineer', 'Cloud'],
    ['Ritu Singh', 'Frontend Engineer', 'Engineering'],
    ['Varun Nair', 'API Architect', 'Engineering'],
    ['Ishita Bose', 'UI Designer', 'Design'],
    ['Deepak Choudhary', 'Mobile Engineer', 'Mobile'],
    ['Tanvi Joshi', 'Business Analyst', 'Operations'],
    ['Kunal Malhotra', 'Database Specialist', 'Data'],
    ['Swati Mishra', 'Frontend Developer', 'Engineering'],
    ['Pranav Kulkarni', 'Security Engineer', 'Cloud'],
    ['Nandini Rao', 'UX Researcher', 'Design'],
    ['Gaurav Saxena', 'Integration Engineer', 'Engineering'],
    ['Bhavna Shetty', 'QA Engineer', 'Quality'],
    ['Harsh Vardhan', 'React Native Engineer', 'Mobile'],
    ['Aishwarya Menon', 'Technical Writer', 'Operations'],
    ['Suresh Babu', 'Cloud Architect', 'Cloud'],
    ['Komal Jain', 'Data Engineer', 'Data'],
    ['Tarun Khanna', 'Backend Developer', 'Engineering'],
    ['Payal Verma', 'Release Manager', 'Operations'],
  ];

  return staff.map(([name, designation, department], idx) => {
    const slug = name.toLowerCase().replace(/\s+/g, '.');
    return {
      id: `emp-${idx + 1}`,
      name,
      designation,
      department,
      email: `${slug}@codtech.in`,
      phone: `9845001${String(idx + 10).padStart(3, '0')}`,
      password: 'password123',
      role: 'employee',
      status: 'Active',
      createdAt: `2026-09-${String((idx % 25) + 1).padStart(2, '0')}T10:00:00Z`,
    };
  });
};

const buildProjects = (customers: User[]): Project[] => {
  const names = [
    'Website Revamp',
    'Mobile App',
    'Customer CRM Portal',
    'Payment Gateway v2',
    'Inventory Sync Engine',
    'Telehealth Dashboard',
    'Cloud Migration Suite',
    'Supply Chain Tracker',
    'Property Listing App',
    'LMS Video Platform',
    'Fleet Telemetry Portal',
    'Booking Engine Refresh',
    'ERP Reporting Module',
    'OTT Streaming Web',
    'Vendor Onboarding Hub',
    'Analytics Data Lake',
    'Support Ticketing App',
    'Partner API Portal',
  ];

  return names.map((name, idx) => ({
    id: `proj-${idx + 1}`,
    name,
    description: `${name} delivery scope managed through Sanctions portal.`,
    customerId: customers[idx % customers.length].id,
    status: idx % 7 === 6 ? 'Completed' : 'Active',
    deadline: `2027-01-${String((idx % 28) + 1).padStart(2, '0')}`,
    createdAt: `2026-11-${String((idx % 20) + 1).padStart(2, '0')}T08:30:00Z`,
  }));
};

const buildTasks = (projects: Project[], employees: User[], customers: User[]): Task[] => {
  // Exact counts matching Screen 3:
  // Assigned: 8, In Progress: 15, Submitted: 10, Under Review: 7, Approved: 12, Rework: 4 => Total = 56
  const statusBuckets: TaskStatus[] = [
    ...Array<TaskStatus>(8).fill('Assigned'),
    ...Array<TaskStatus>(15).fill('In Progress'),
    ...Array<TaskStatus>(10).fill('Submitted'),
    ...Array<TaskStatus>(7).fill('Under Review'),
    ...Array<TaskStatus>(12).fill('Approved'),
    ...Array<TaskStatus>(4).fill('Rework'),
  ];

  const featuredTitles: Record<number, { title: string; projectId: string; status: TaskStatus }> = {
    0: { title: 'UI Design', projectId: 'proj-1', status: 'Under Review' }, // Screen 4 exact match
    1: { title: 'API Integration', projectId: 'proj-2', status: 'Submitted' }, // Screen 3 exact match
    2: { title: 'Design System Tokens', projectId: 'proj-1', status: 'In Progress' },
    3: { title: 'Auth & Role Guard', projectId: 'proj-2', status: 'Assigned' },
    4: { title: 'Checkout Flow QA', projectId: 'proj-4', status: 'Rework' },
    5: { title: 'Analytics Export CSV', projectId: 'proj-13', status: 'Approved' },
  };

  // Re-align statusBuckets so indices 0..5 match featured items while keeping exact totals (8, 15, 10, 7, 12, 4)
  const remainingCounts: Record<TaskStatus, number> = {
    Assigned: 7,
    'In Progress': 14,
    Submitted: 9,
    'Under Review': 6,
    Approved: 11,
    Rework: 3,
  };
  const orderedStatuses: TaskStatus[] = [
    'Under Review',
    'Submitted',
    'In Progress',
    'Assigned',
    'Rework',
    'Approved',
  ];

  Object.entries(remainingCounts).forEach(([st, count]) => {
    for (let i = 0; i < count; i++) {
      orderedStatuses.push(st as TaskStatus);
    }
  });

  const sampleTitles = [
    'Database Schema Migration',
    'Push Notification Service',
    'Responsive Header & Drawer',
    'Invoice PDF Generator',
    'OAuth2 Token Refresh',
    'Performance Audit & Caching',
    'User Profile Settings',
    'Dashboard Donut Visualization',
    'Role Permission Matrix',
    'Webhook Retry Queue',
    'Search & Filter Indexing',
    'Accessibility Compliance',
  ];

  const priorities: TaskPriority[] = ['High', 'Medium', 'Urgent', 'Low'];

  return orderedStatuses.map((status, idx) => {
    const featured = featuredTitles[idx];
    const project = featured
      ? projects.find((p) => p.id === featured.projectId) || projects[0]
      : projects[idx % projects.length];
    const customer = customers.find((c) => c.id === project.customerId) || customers[0];
    const primaryEmp = employees[idx % employees.length];
    const secondaryEmp = employees[(idx + 3) % employees.length];
    const assigneeIds = idx % 3 === 0 ? [primaryEmp.id, secondaryEmp.id] : [primaryEmp.id];

    const title = featured
      ? featured.title
      : `${sampleTitles[idx % sampleTitles.length]} #${idx + 1}`;

    const progressMap: Record<TaskStatus, number> = {
      Assigned: 10,
      'In Progress': 55,
      Submitted: 100,
      'Under Review': 100,
      Approved: 100,
      Rework: 75,
    };

    const isScreen4Featured = idx === 0;
    const hasSubmittedFiles =
      status === 'Submitted' || status === 'Under Review' || status === 'Approved' || status === 'Rework';

    const attachments = isScreen4Featured
      ? [
          {
            id: 'att-ui-1',
            name: 'UI_Design_Preview.pdf',
            size: '4.2 MB',
            type: 'pdf' as const,
            uploadedBy: primaryEmp.name,
            uploadedAt: '2026-12-12T15:30:00Z',
          },
          {
            id: 'att-ui-2',
            name: 'Design_Screens.zip',
            size: '12.6 MB',
            type: 'zip' as const,
            uploadedBy: primaryEmp.name,
            uploadedAt: '2026-12-12T15:32:00Z',
          },
        ]
      : hasSubmittedFiles
      ? [
          {
            id: `att-${idx}-1`,
            name: `${title.replace(/[^a-zA-Z0-9]+/g, '_')}_Deliverable.pdf`,
            size: `${(1.8 + (idx % 6) * 0.7).toFixed(1)} MB`,
            type: 'pdf' as const,
            uploadedBy: primaryEmp.name,
            uploadedAt: '2026-12-11T14:20:00Z',
          },
        ]
      : [];

    const scopeStatus =
      status === 'Assigned'
        ? idx % 2 === 0
          ? 'Not Submitted'
          : 'Submitted'
        : 'Approved';

    const latestReview: CustomerReview | undefined =
      status === 'Approved'
        ? {
            id: `rev-${idx}`,
            taskId: `task-${idx + 1}`,
            taskTitle: title,
            projectName: project.name,
            customerId: customer.id,
            customerName: customer.name,
            rating: 5,
            opinion: 'Clean execution and timely delivery. Approved for production release.',
            decision: 'Approved',
            createdAt: '2026-12-10T11:15:00Z',
          }
        : status === 'Rework'
        ? {
            id: `rev-${idx}`,
            taskId: `task-${idx + 1}`,
            taskTitle: title,
            projectName: project.name,
            customerId: customer.id,
            customerName: customer.name,
            rating: 3,
            opinion: 'Please refine spacing on mobile breakpoints and re-upload updated build.',
            decision: 'Rework',
            createdAt: '2026-12-11T16:45:00Z',
          }
        : undefined;

    return {
      id: `task-${idx + 1}`,
      title,
      description: isScreen4Featured
        ? 'Complete high-fidelity UI design screens for Website Revamp including responsive mobile and desktop prototypes.'
        : `Deliver ${title} for ${project.name} according to approved customer specifications and QA checklist.`,
      projectId: project.id,
      customerId: customer.id,
      assigneeIds,
      priority: priorities[idx % priorities.length],
      dueDate: `2026-12-${String(((idx + 14) % 28) + 1).padStart(2, '0')}`,
      status,
      progress: progressMap[status],
      scope: {
        summary: `End-to-end implementation, verification, and documentation for ${title}.`,
        deliverables: isScreen4Featured
          ? 'Interactive Figma screens, PDF preview deck, and zipped screen assets.'
          : 'Source module, test report, and deployment notes.',
        estimatedHours: 12 + (idx % 5) * 4,
        status: scopeStatus,
        submittedAt: scopeStatus !== 'Not Submitted' ? '2026-12-08T10:00:00Z' : undefined,
        adminRemarks:
          scopeStatus === 'Approved' ? 'Scope approved by Admin. Proceed with implementation.' : undefined,
      },
      attachments,
      notes: [
        {
          id: `note-${idx}-1`,
          authorId: primaryEmp.id,
          authorName: primaryEmp.name,
          authorRole: 'employee',
          message: `Started work on ${title}. Initial scope aligned with ${project.name} milestones.`,
          createdAt: '2026-12-09T09:30:00Z',
        },
      ],
      adminRemarks:
        status === 'Rework'
          ? 'Customer requested minor revisions. Please address feedback and re-submit.'
          : status === 'Under Review'
          ? 'Verified by Admin and forwarded to Customer for final review.'
          : undefined,
      latestReview,
      createdAt: '2026-12-05T09:00:00Z',
      updatedAt: `2026-12-${String(12 - (idx % 5)).padStart(2, '0')}T16:00:00Z`,
    };
  });
};

export interface SeedBundle {
  users: User[];
  projects: Project[];
  tasks: Task[];
  reviews: CustomerReview[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
  permissions: RolePermissions;
}

export const createSeedData = (): SeedBundle => {
  const adminUser: User = {
    id: 'admin-1',
    name: 'Admin',
    email: 'admin@sanctions.app',
    phone: '9900000001',
    password: 'password123',
    role: 'admin',
    status: 'Active',
    designation: 'Portal Administrator',
    department: 'Management',
    createdAt: '2026-09-01T08:00:00Z',
  };

  const customers = buildCustomers();
  const employees = buildEmployees();
  const projects = buildProjects(customers);
  const tasks = buildTasks(projects, employees, customers);

  const reviews: CustomerReview[] = tasks
    .filter((t) => Boolean(t.latestReview))
    .map((t) => t.latestReview as CustomerReview);

  const notifications: AppNotification[] = [
    {
      id: 'notif-1',
      recipientRole: 'admin',
      title: 'Work Submitted for Admin Check',
      message: 'Kavya Krishnan submitted API Integration (Mobile App) for verification.',
      taskId: 'task-2',
      read: false,
      createdAt: '10 mins ago',
    },
    {
      id: 'notif-2',
      recipientRole: 'customer',
      recipientUserId: 'cust-1',
      title: 'Work Ready for Review',
      message: 'UI Design (Project: Website Revamp) is ready for your review and approval.',
      taskId: 'task-1',
      read: false,
      createdAt: '25 mins ago',
    },
    {
      id: 'notif-3',
      recipientRole: 'employee',
      recipientUserId: 'emp-1',
      title: 'Scope of Work Approved',
      message: 'Admin approved your scope of work for UI Design.',
      taskId: 'task-1',
      read: false,
      createdAt: '2 hours ago',
    },
    {
      id: 'notif-4',
      recipientRole: 'employee',
      recipientUserId: 'emp-5',
      title: 'Rework Requested',
      message: 'Customer requested changes on Checkout Flow QA. View feedback notes.',
      taskId: 'task-5',
      read: true,
      createdAt: 'Yesterday',
    },
  ];

  const activityLogs: ActivityLog[] = [
    {
      id: 'act-1',
      actorName: 'Admin',
      actorRole: 'admin',
      action: 'Sent task to Customer Review',
      target: 'UI Design (Website Revamp)',
      createdAt: '2026-12-13 11:20',
    },
    {
      id: 'act-2',
      actorName: 'Kavya Krishnan',
      actorRole: 'employee',
      action: 'Submitted completed work',
      target: 'API Integration (Mobile App)',
      createdAt: '2026-12-13 10:45',
    },
    {
      id: 'act-3',
      actorName: 'Aarav Mehta',
      actorRole: 'customer',
      action: 'Requested rework (3★)',
      target: 'Checkout Flow QA',
      createdAt: '2026-12-12 16:45',
    },
    {
      id: 'act-4',
      actorName: 'Admin',
      actorRole: 'admin',
      action: 'Approved Scope of Work',
      target: 'Design System Tokens',
      createdAt: '2026-12-12 14:10',
    },
  ];

  const permissions: RolePermissions = {
    admin: {
      manageUsers: true,
      manageProjects: true,
      approveScope: true,
      dispatchToCustomer: true,
      viewReports: true,
    },
    employee: {
      submitScope: true,
      updateProgress: true,
      uploadDeliverables: true,
      submitForReview: true,
    },
    customer: {
      viewProjectTasks: true,
      downloadDeliverables: true,
      submitReview: true,
      approveOrRequestChanges: true,
    },
  };

  return {
    users: [adminUser, ...customers, ...employees],
    projects,
    tasks,
    reviews,
    notifications,
    activityLogs,
    permissions,
  };
};
