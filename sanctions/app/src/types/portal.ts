export type UserRole = 'admin' | 'employee' | 'customer';

export type AccountStatus = 'Active' | 'Inactive';

export type TaskStatus =
  | 'Assigned'
  | 'In Progress'
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Rework';

export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type ScopeStatus = 'Not Submitted' | 'Submitted' | 'Approved' | 'Changes Requested';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  status: AccountStatus;
  company?: string;
  designation?: string;
  department?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  customerId: string;
  status: 'Active' | 'Completed' | 'On Hold';
  deadline: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'zip' | 'image' | 'doc';
  uploadedBy: string;
  uploadedAt: string;
  uri?: string;
}

export interface TaskNote {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  createdAt: string;
}

export interface ScopeOfWork {
  summary: string;
  deliverables: string;
  estimatedHours: number;
  status: ScopeStatus;
  submittedAt?: string;
  adminRemarks?: string;
}

export interface CustomerReview {
  id: string;
  taskId: string;
  taskTitle: string;
  projectName: string;
  customerId: string;
  customerName: string;
  rating: number;
  opinion: string;
  decision: 'Approved' | 'Rework';
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  customerId: string;
  assigneeIds: string[];
  priority: TaskPriority;
  dueDate: string;
  status: TaskStatus;
  progress: number;
  scope: ScopeOfWork;
  attachments: Attachment[];
  notes: TaskNote[];
  adminRemarks?: string;
  latestReview?: CustomerReview;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  recipientRole: UserRole | 'all';
  recipientUserId?: string;
  title: string;
  message: string;
  taskId?: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  createdAt: string;
}

export interface RolePermissions {
  admin: {
    manageUsers: boolean;
    manageProjects: boolean;
    approveScope: boolean;
    dispatchToCustomer: boolean;
    viewReports: boolean;
  };
  employee: {
    submitScope: boolean;
    updateProgress: boolean;
    uploadDeliverables: boolean;
    submitForReview: boolean;
  };
  customer: {
    viewProjectTasks: boolean;
    downloadDeliverables: boolean;
    submitReview: boolean;
    approveOrRequestChanges: boolean;
  };
}
