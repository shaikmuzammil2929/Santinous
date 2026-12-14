import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AccountStatus,
  ActivityLog,
  AppNotification,
  Attachment,
  CustomerReview,
  Project,
  RolePermissions,
  ScopeStatus,
  Task,
  TaskPriority,
  TaskStatus,
  User,
  UserRole,
} from '../types/portal';
import { createSeedData, SeedBundle } from './seedData';

const STORAGE_KEY = 'sanctions_portal_state_v1';

interface PortalContextValue {
  ready: boolean;
  currentUser: User | null;
  users: User[];
  customers: User[];
  employees: User[];
  projects: Project[];
  tasks: Task[];
  reviews: CustomerReview[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
  permissions: RolePermissions;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Auth
  login: (role: UserRole, identifier: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  resetPassword: (identifier: string, newPassword: string) => { ok: boolean; message: string };
  updateProfile: (updates: Partial<User>) => void;
  changePassword: (currentPwd: string, newPwd: string) => { ok: boolean; message: string };

  // Admin: Users & Permissions
  upsertUser: (user: Omit<User, 'id' | 'createdAt'> & { id?: string }) => void;
  toggleUserStatus: (userId: string) => void;
  deleteUser: (userId: string) => void;
  updatePermissions: (role: UserRole, key: string, value: boolean) => void;

  // Projects & Tasks
  createProject: (data: Omit<Project, 'id' | 'createdAt'>) => void;
  createTask: (data: {
    title: string;
    description: string;
    projectId: string;
    customerId: string;
    assigneeIds: string[];
    priority: TaskPriority;
    dueDate: string;
  }) => void;
  updateTaskMeta: (taskId: string, updates: Partial<Task>) => void;

  // Workflow Actions
  submitScopeOfWork: (
    taskId: string,
    summary: string,
    deliverables: string,
    estimatedHours: number
  ) => void;
  reviewScopeByAdmin: (taskId: string, decision: ScopeStatus, remarks: string) => void;
  updateEmployeeProgress: (taskId: string, progress: number, status: TaskStatus, note?: string) => void;
  addTaskAttachment: (taskId: string, attachment: Omit<Attachment, 'id' | 'uploadedAt'>) => void;
  submitWorkForReview: (taskId: string, submissionNote?: string) => void;
  adminReviewSubmission: (taskId: string, action: 'send_to_customer' | 'rework', remarks: string) => void;
  submitCustomerReview: (
    taskId: string,
    rating: number,
    opinion: string,
    decision: 'Approved' | 'Rework'
  ) => void;

  // Notifications & Reset
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => Promise<void>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<SeedBundle>(() => createSeedData());
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.data) setData(parsed.data);
          if (parsed?.currentUserId) setCurrentUserId(parsed.currentUserId);
        }
      } catch {
        // fallback to default seed
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ data, currentUserId })
    ).catch(() => {});
  }, [data, currentUserId, ready]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const currentUser = useMemo(
    () => data.users.find((u) => u.id === currentUserId) || null,
    [data.users, currentUserId]
  );

  const customers = useMemo(
    () => data.users.filter((u) => u.role === 'customer'),
    [data.users]
  );

  const employees = useMemo(
    () => data.users.filter((u) => u.role === 'employee'),
    [data.users]
  );

  const pushActivity = (
    prev: SeedBundle,
    action: string,
    target: string,
    actor?: User | null
  ): ActivityLog[] => {
    const actorUser = actor || currentUser;
    const entry: ActivityLog = {
      id: `act-${Date.now()}`,
      actorName: actorUser?.name || 'System',
      actorRole: actorUser?.role || 'admin',
      action,
      target,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    return [entry, ...prev.activityLogs].slice(0, 80);
  };

  const pushNotification = (
    prev: SeedBundle,
    recipientRole: UserRole | 'all',
    title: string,
    message: string,
    taskId?: string,
    recipientUserId?: string
  ): AppNotification[] => {
    const notif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recipientRole,
      recipientUserId,
      title,
      message,
      taskId,
      read: false,
      createdAt: 'Just now',
    };
    return [notif, ...prev.notifications].slice(0, 60);
  };

  const login = (role: UserRole, identifier: string, password: string) => {
    const query = identifier.trim().toLowerCase();
    const matched = data.users.find(
      (u) =>
        u.role === role &&
        (u.email.toLowerCase() === query || u.phone === query)
    );

    if (!matched) {
      return { ok: false, error: `No ${role} account found for "${identifier}".` };
    }
    if (matched.status !== 'Active') {
      return { ok: false, error: 'This account is deactivated. Contact Admin.' };
    }
    if (matched.password !== password) {
      return { ok: false, error: 'Incorrect password. Try "password123".' };
    }

    setCurrentUserId(matched.id);
    setData((prev) => ({
      ...prev,
      activityLogs: pushActivity(prev, 'Signed in', `${matched.role.toUpperCase()} portal`, matched),
    }));
    showToast(`Welcome back, ${matched.name}!`);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUserId(null);
    showToast('Signed out safely');
  };

  const resetPassword = (identifier: string, newPassword: string) => {
    const q = identifier.trim().toLowerCase();
    const user = data.users.find((u) => u.email.toLowerCase() === q || u.phone === q);
    if (!user) {
      return { ok: false, message: 'No matching account found for that email or mobile number.' };
    }
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === user.id ? { ...u, password: newPassword } : u)),
      activityLogs: pushActivity(prev, 'Reset password', user.email, user),
    }));
    showToast('Password updated successfully');
    return { ok: true, message: 'Password reset successful. You can now sign in.' };
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)),
      activityLogs: pushActivity(prev, 'Updated profile', currentUser.name),
    }));
    showToast('Profile saved');
  };

  const changePassword = (currentPwd: string, newPwd: string) => {
    if (!currentUser) return { ok: false, message: 'Not signed in' };
    if (currentUser.password !== currentPwd) {
      return { ok: false, message: 'Current password does not match.' };
    }
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, password: newPwd } : u)),
      activityLogs: pushActivity(prev, 'Changed password', currentUser.email),
    }));
    showToast('Password changed');
    return { ok: true, message: 'Password updated successfully.' };
  };

  const upsertUser = (payload: Omit<User, 'id' | 'createdAt'> & { id?: string }) => {
    setData((prev) => {
      if (payload.id) {
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === payload.id ? { ...u, ...payload } : u)),
          activityLogs: pushActivity(prev, `Updated ${payload.role} account`, payload.name),
        };
      }
      const newUser: User = {
        ...payload,
        id: `${payload.role === 'customer' ? 'cust' : 'emp'}-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        users: [newUser, ...prev.users],
        activityLogs: pushActivity(prev, `Created ${payload.role} account`, newUser.name),
      };
    });
    showToast(payload.id ? 'Account updated' : 'Account created');
  };

  const toggleUserStatus = (userId: string) => {
    setData((prev) => {
      const target = prev.users.find((u) => u.id === userId);
      const nextStatus: AccountStatus = target?.status === 'Active' ? 'Inactive' : 'Active';
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
        activityLogs: pushActivity(
          prev,
          `${nextStatus === 'Active' ? 'Activated' : 'Deactivated'} user`,
          target?.name || userId
        ),
      };
    });
    showToast('User status updated');
  };

  const deleteUser = (userId: string) => {
    setData((prev) => {
      const target = prev.users.find((u) => u.id === userId);
      return {
        ...prev,
        users: prev.users.filter((u) => u.id !== userId),
        activityLogs: pushActivity(prev, 'Deleted account', target?.name || userId),
      };
    });
    showToast('Account deleted');
  };

  const updatePermissions = (role: UserRole, key: string, value: boolean) => {
    setData((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [role]: {
          ...prev.permissions[role],
          [key]: value,
        },
      },
      activityLogs: pushActivity(prev, `Updated ${role} permission`, `${key} = ${value}`),
    }));
    showToast('Permissions updated');
  };

  const createProject = (proj: Omit<Project, 'id' | 'createdAt'>) => {
    setData((prev) => {
      const newProj: Project = {
        ...proj,
        id: `proj-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        projects: [newProj, ...prev.projects],
        activityLogs: pushActivity(prev, 'Created project', newProj.name),
      };
    });
    showToast('Project created');
  };

  const createTask = (payload: {
    title: string;
    description: string;
    projectId: string;
    customerId: string;
    assigneeIds: string[];
    priority: TaskPriority;
    dueDate: string;
  }) => {
    setData((prev) => {
      const newTask: Task = {
        id: `task-${Date.now()}`,
        ...payload,
        status: 'Assigned',
        progress: 0,
        scope: {
          summary: '',
          deliverables: '',
          estimatedHours: 8,
          status: 'Not Submitted',
        },
        attachments: [],
        notes: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      let nextNotifs = prev.notifications;
      payload.assigneeIds.forEach((empId) => {
        nextNotifs = pushNotification(
          { ...prev, notifications: nextNotifs },
          'employee',
          'New Task Assigned',
          `Admin assigned "${payload.title}" to you (Due ${payload.dueDate}).`,
          newTask.id,
          empId
        );
      });
      return {
        ...prev,
        tasks: [newTask, ...prev.tasks],
        notifications: nextNotifs,
        activityLogs: pushActivity(prev, 'Created & assigned task', newTask.title),
      };
    });
    showToast('Task created & assigned');
  };

  const updateTaskMeta = (taskId: string, updates: Partial<Task>) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      ),
    }));
  };

  const submitScopeOfWork = (
    taskId: string,
    summary: string,
    deliverables: string,
    estimatedHours: number
  ) => {
    setData((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                scope: {
                  ...t.scope,
                  summary,
                  deliverables,
                  estimatedHours,
                  status: 'Submitted',
                  submittedAt: new Date().toISOString(),
                },
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
        notifications: pushNotification(
          prev,
          'admin',
          'Scope of Work Submitted',
          `${currentUser?.name || 'Employee'} submitted scope for "${task?.title}".`,
          taskId
        ),
        activityLogs: pushActivity(prev, 'Submitted Scope of Work', task?.title || taskId),
      };
    });
    showToast('Scope of Work submitted to Admin');
  };

  const reviewScopeByAdmin = (taskId: string, decision: ScopeStatus, remarks: string) => {
    setData((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                scope: {
                  ...t.scope,
                  status: decision,
                  adminRemarks: remarks,
                },
                status: decision === 'Approved' && t.status === 'Assigned' ? 'In Progress' : t.status,
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
        notifications: pushNotification(
          prev,
          'employee',
          `Scope ${decision}`,
          `Admin marked scope as ${decision} for "${task?.title}".`,
          taskId,
          task?.assigneeIds[0]
        ),
        activityLogs: pushActivity(prev, `Scope ${decision}`, task?.title || taskId),
      };
    });
    showToast(`Scope ${decision}`);
  };

  const updateEmployeeProgress = (
    taskId: string,
    progress: number,
    status: TaskStatus,
    note?: string
  ) => {
    setData((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      const nextNotes = note?.trim()
        ? [
            ...(task?.notes || []),
            {
              id: `note-${Date.now()}`,
              authorId: currentUser?.id || 'emp-1',
              authorName: currentUser?.name || 'Employee',
              authorRole: currentUser?.role || 'employee',
              message: note.trim(),
              createdAt: new Date().toISOString(),
            },
          ]
        : task?.notes || [];
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? { ...t, progress, status, notes: nextNotes, updatedAt: new Date().toISOString() }
            : t
        ),
        activityLogs: pushActivity(prev, `Updated progress (${progress}%)`, task?.title || taskId),
      };
    });
    showToast('Progress saved');
  };

  const addTaskAttachment = (taskId: string, attachment: Omit<Attachment, 'id' | 'uploadedAt'>) => {
    setData((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      const item: Attachment = {
        ...attachment,
        id: `att-${Date.now()}`,
        uploadedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, attachments: [...t.attachments, item] } : t
        ),
        activityLogs: pushActivity(prev, 'Attached deliverable', `${item.name} -> ${task?.title}`),
      };
    });
    showToast('Deliverable attached');
  };

  const submitWorkForReview = (taskId: string, submissionNote?: string) => {
    setData((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      const nextNotes = submissionNote?.trim()
        ? [
            ...(task?.notes || []),
            {
              id: `note-${Date.now()}`,
              authorId: currentUser?.id || 'emp-1',
              authorName: currentUser?.name || 'Employee',
              authorRole: 'employee' as UserRole,
              message: `Submission note: ${submissionNote.trim()}`,
              createdAt: new Date().toISOString(),
            },
          ]
        : task?.notes || [];

      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'Submitted',
                progress: 100,
                notes: nextNotes,
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
        notifications: pushNotification(
          prev,
          'admin',
          'Task Submitted for Review',
          `${currentUser?.name || 'Employee'} submitted "${task?.title}" for Admin check.`,
          taskId
        ),
        activityLogs: pushActivity(prev, 'Submitted work for review', task?.title || taskId),
      };
    });
    showToast('Work submitted to Admin for check');
  };

  const adminReviewSubmission = (
    taskId: string,
    action: 'send_to_customer' | 'rework',
    remarks: string
  ) => {
    setData((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      const nextStatus: TaskStatus = action === 'send_to_customer' ? 'Under Review' : 'Rework';
      const notifRole: UserRole = action === 'send_to_customer' ? 'customer' : 'employee';
      const notifTitle =
        action === 'send_to_customer' ? 'Work Ready for Review' : 'Rework Requested by Admin';
      const notifMsg =
        action === 'send_to_customer'
          ? `"${task?.title}" has been verified by Admin and is ready for your review.`
          : `Admin requested rework on "${task?.title}": ${remarks || 'See remarks'}`;

      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: nextStatus,
                adminRemarks: remarks || t.adminRemarks,
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
        notifications: pushNotification(
          prev,
          notifRole,
          notifTitle,
          notifMsg,
          taskId,
          action === 'send_to_customer' ? task?.customerId : task?.assigneeIds[0]
        ),
        activityLogs: pushActivity(
          prev,
          action === 'send_to_customer' ? 'Forwarded to Customer Review' : 'Returned for Rework',
          task?.title || taskId
        ),
      };
    });
    showToast(
      action === 'send_to_customer' ? 'Sent to Customer for review' : 'Returned to Employee for rework'
    );
  };

  const submitCustomerReview = (
    taskId: string,
    rating: number,
    opinion: string,
    decision: 'Approved' | 'Rework'
  ) => {
    setData((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      const project = prev.projects.find((p) => p.id === task?.projectId);
      const review: CustomerReview = {
        id: `rev-${Date.now()}`,
        taskId,
        taskTitle: task?.title || 'Task',
        projectName: project?.name || 'Project',
        customerId: currentUser?.id || task?.customerId || 'cust-1',
        customerName: currentUser?.name || 'Customer',
        rating,
        opinion: opinion.trim() || (decision === 'Approved' ? 'Approved!' : 'Changes requested.'),
        decision,
        createdAt: new Date().toISOString(),
      };

      let nextNotifs = pushNotification(
        prev,
        'admin',
        `Customer ${decision} Work (${rating}★)`,
        `${review.customerName} ${decision === 'Approved' ? 'approved' : 'requested changes on'} "${review.taskTitle}".`,
        taskId
      );
      if (task?.assigneeIds[0]) {
        nextNotifs = pushNotification(
          { ...prev, notifications: nextNotifs },
          'employee',
          `Customer Feedback: ${decision}`,
          `${review.customerName} rated "${review.taskTitle}" ${rating}★: "${review.opinion}"`,
          taskId,
          task.assigneeIds[0]
        );
      }

      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: decision,
                latestReview: review,
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
        reviews: [review, ...prev.reviews],
        notifications: nextNotifs,
        activityLogs: pushActivity(
          prev,
          `Customer ${decision} (${rating}★)`,
          review.taskTitle
        ),
      };
    });
    showToast(decision === 'Approved' ? 'Work approved and closed!' : 'Change request sent!');
  };

  const markNotificationRead = (id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked read');
  };

  const resetDemoData = async () => {
    const fresh = createSeedData();
    setData(fresh);
    await AsyncStorage.removeItem(STORAGE_KEY);
    showToast('Demo dataset restored');
  };

  return (
    <PortalContext.Provider
      value={{
        ready,
        currentUser,
        users: data.users,
        customers,
        employees,
        projects: data.projects,
        tasks: data.tasks,
        reviews: data.reviews,
        notifications: data.notifications,
        activityLogs: data.activityLogs,
        permissions: data.permissions,
        toastMessage,
        showToast,
        login,
        logout,
        resetPassword,
        updateProfile,
        changePassword,
        upsertUser,
        toggleUserStatus,
        deleteUser,
        updatePermissions,
        createProject,
        createTask,
        updateTaskMeta,
        submitScopeOfWork,
        reviewScopeByAdmin,
        updateEmployeeProgress,
        addTaskAttachment,
        submitWorkForReview,
        adminReviewSubmission,
        submitCustomerReview,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export const usePortal = () => {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
};
