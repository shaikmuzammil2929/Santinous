import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { PriorityBadge, StatusPill } from '../components/StatusPill';
import { usePortal } from '../store/PortalContext';
import { COLORS } from '../theme/tokens';
import { Task, TaskPriority, TaskStatus } from '../types/portal';

const ALL_STATUSES: ('All' | TaskStatus)[] = [
  'All',
  'Assigned',
  'In Progress',
  'Submitted',
  'Under Review',
  'Approved',
  'Rework',
];

export const ProjectsScreen: React.FC<{
  onSelectProjectTasks: (projectId: string) => void;
  isDesktopWide?: boolean;
}> = ({ onSelectProjectTasks, isDesktopWide = false }) => {
  const { currentUser, projects, customers, tasks, createProject } = usePortal();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [customerId, setCustomerId] = useState(customers[0]?.id || 'cust-1');
  const [deadline, setDeadline] = useState('2027-01-20');

  const visibleProjects = useMemo(() => {
    if (currentUser?.role === 'customer') {
      return projects.filter((p) => p.customerId === currentUser.id);
    }
    if (currentUser?.role === 'employee') {
      const assignedProjIds = new Set(
        tasks
          .filter((t) => t.assigneeIds.includes(currentUser.id))
          .map((t) => t.projectId)
      );
      return projects.filter((p) => assignedProjIds.has(p.id));
    }
    return projects;
  }, [projects, tasks, currentUser]);

  const handleCreate = () => {
    if (!name.trim()) return;
    createProject({
      name: name.trim(),
      description: description.trim() || `${name.trim()} delivery project`,
      customerId,
      status: 'Active',
      deadline,
    });
    setName('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, isDesktopWide && styles.contentWide]}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.pageTitle}>Projects</Text>
          <Text style={styles.subText}>{visibleProjects.length} active & completed projects</Text>
        </View>
        {currentUser?.role === 'admin' ? (
          <Pressable onPress={() => setModalOpen(true)} style={styles.primaryBtn}>
            <Ionicons name="add" size={18} color="#FFF" />
            <Text style={styles.primaryBtnText}>New Project</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={[styles.grid, isDesktopWide && styles.gridWide]}>
        {visibleProjects.map((proj) => {
          const customer = customers.find((c) => c.id === proj.customerId);
          const projTasks = tasks.filter((t) => t.projectId === proj.id);
          const approvedCount = projTasks.filter((t) => t.status === 'Approved').length;
          return (
            <Pressable
              key={proj.id}
              onPress={() => onSelectProjectTasks(proj.id)}
              style={[styles.card, isDesktopWide && styles.cardHalf]}
            >
              <View style={styles.cardTopRow}>
                <View style={styles.projIcon}>
                  <Ionicons name="layers" size={18} color={COLORS.blue600} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{proj.name}</Text>
                  <Text style={styles.cardMeta}>
                    {customer?.company || customer?.name || 'Customer'} • Due {proj.deadline}
                  </Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{proj.status}</Text>
                </View>
              </View>
              <Text style={styles.cardDesc} numberOfLines={2}>
                {proj.description}
              </Text>
              <View style={styles.cardFooter}>
                <Text style={styles.footerStat}>
                  {projTasks.length} Tasks ({approvedCount} Approved)
                </Text>
                <Text style={styles.linkText}>Open Tasks →</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Modal visible={modalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create Project</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Project Name"
              style={styles.input}
            />
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Description"
              multiline
              style={[styles.input, { height: 74, textAlignVertical: 'top' }]}
            />
            <Text style={styles.fieldLabel}>Select Customer</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 42 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {customers.slice(0, 6).map((c) => (
                  <Pressable
                    key={c.id}
                    onPress={() => setCustomerId(c.id)}
                    style={[styles.chip, customerId === c.id && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, customerId === c.id && styles.chipTextActive]}>
                      {c.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            <TextInput
              value={deadline}
              onChangeText={setDeadline}
              placeholder="Deadline (YYYY-MM-DD)"
              style={[styles.input, { marginTop: 10 }]}
            />
            <View style={styles.modalBtns}>
              <Pressable onPress={() => setModalOpen(false)} style={styles.ghostBtn}>
                <Text style={styles.ghostBtnText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleCreate} style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Create</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export const TasksScreen: React.FC<{
  initialTaskId?: string | null;
  filterProjectId?: string | null;
  onClearProjectFilter?: () => void;
  onOpenReview: (taskId: string) => void;
  isDesktopWide?: boolean;
}> = ({
  initialTaskId,
  filterProjectId,
  onClearProjectFilter,
  onOpenReview,
  isDesktopWide = false,
}) => {
  const {
    currentUser,
    tasks,
    projects,
    customers,
    employees,
    createTask,
    submitScopeOfWork,
    reviewScopeByAdmin,
    updateEmployeeProgress,
    addTaskAttachment,
    submitWorkForReview,
    adminReviewSubmission,
  } = usePortal();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(initialTaskId || null);
  const [createOpen, setCreateOpen] = useState(false);

  // Create Task state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newProjId, setNewProjId] = useState(projects[0]?.id || 'proj-1');
  const [newAssigneeId, setNewAssigneeId] = useState(employees[0]?.id || 'emp-1');
  const [newPriority, setNewPriority] = useState<TaskPriority>('High');
  const [newDue, setNewDue] = useState('2026-12-28');

  // Detail modal inputs
  const [scopeSummary, setScopeSummary] = useState('');
  const [scopeDeliv, setScopeDeliv] = useState('');
  const [scopeHours, setScopeHours] = useState('16');
  const [progressNote, setProgressNote] = useState('');
  const [adminRemark, setAdminRemark] = useState('');

  const role = currentUser?.role || 'admin';

  const roleTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filterProjectId && t.projectId !== filterProjectId) return false;
      if (role === 'employee' && !t.assigneeIds.includes(currentUser?.id || '')) return false;
      if (role === 'customer' && t.customerId !== currentUser?.id) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (
        search.trim() &&
        !t.title.toLowerCase().includes(search.toLowerCase()) &&
        !t.description.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, filterProjectId, role, currentUser, statusFilter, search]);

  const activeTask: Task | undefined = tasks.find((t) => t.id === selectedTaskId);

  const openTaskDetail = (task: Task) => {
    setSelectedTaskId(task.id);
    setScopeSummary(task.scope.summary || '');
    setScopeDeliv(task.scope.deliverables || '');
    setScopeHours(String(task.scope.estimatedHours || 12));
    setAdminRemark(task.adminRemarks || '');
    setProgressNote('');
  };

  const handlePickDocument = async (taskId: string) => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: false });
      if (!res.canceled && res.assets && res.assets[0]) {
        const asset = res.assets[0];
        const sizeMb = asset.size
          ? `${(asset.size / (1024 * 1024)).toFixed(1)} MB`
          : '1.4 MB';
        addTaskAttachment(taskId, {
          name: asset.name,
          size: sizeMb,
          type: asset.name.endsWith('.zip') ? 'zip' : 'pdf',
          uploadedBy: currentUser?.name || 'Employee',
          uri: asset.uri,
        });
        return;
      }
    } catch {
      // Fallback simulated deliverable
    }
    addTaskAttachment(taskId, {
      name: `Deliverable_v${Math.floor(Math.random() * 9) + 1}.pdf`,
      size: '3.4 MB',
      type: 'pdf',
      uploadedBy: currentUser?.name || 'Employee',
    });
  };

  const handleCreateTask = () => {
    if (!newTitle.trim()) return;
    const proj = projects.find((p) => p.id === newProjId);
    createTask({
      title: newTitle.trim(),
      description: newDesc.trim() || `Deliver ${newTitle.trim()} on schedule.`,
      projectId: newProjId,
      customerId: proj?.customerId || customers[0]?.id || 'cust-1',
      assigneeIds: [newAssigneeId],
      priority: newPriority,
      dueDate: newDue,
    });
    setNewTitle('');
    setNewDesc('');
    setCreateOpen(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bgApp }}>
      <ScrollView
        contentContainerStyle={[styles.content, isDesktopWide && styles.contentWide]}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.pageTitle}>Tasks</Text>
            <Text style={styles.subText}>
              {roleTasks.length} tasks {filterProjectId ? '(filtered by project)' : ''}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {filterProjectId && onClearProjectFilter ? (
              <Pressable onPress={onClearProjectFilter} style={styles.ghostBtn}>
                <Text style={styles.ghostBtnText}>All Projects</Text>
              </Pressable>
            ) : null}
            {role === 'admin' ? (
              <Pressable onPress={() => setCreateOpen(true)} style={styles.primaryBtn}>
                <Ionicons name="add" size={18} color="#FFF" />
                <Text style={styles.primaryBtnText}>Assign Task</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Search & Status Filters */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={17} color={COLORS.text400} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search tasks by title or keyword..."
            placeholderTextColor={COLORS.text400}
            style={styles.searchInput}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8, paddingVertical: 2 }}>
            {ALL_STATUSES.map((st) => (
              <Pressable
                key={st}
                onPress={() => setStatusFilter(st)}
                style={[styles.chip, statusFilter === st && styles.chipActive]}
              >
                <Text style={[styles.chipText, statusFilter === st && styles.chipTextActive]}>
                  {st}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {/* Task List */}
        <View style={[styles.grid, isDesktopWide && styles.gridWide]}>
          {roleTasks.map((task) => {
            const proj = projects.find((p) => p.id === task.projectId);
            const empNames = task.assigneeIds
              .map((id) => employees.find((e) => e.id === id)?.name)
              .filter(Boolean)
              .join(', ');
            return (
              <Pressable
                key={task.id}
                onPress={() =>
                  role === 'customer' && task.status === 'Under Review'
                    ? onOpenReview(task.id)
                    : openTaskDetail(task)
                }
                style={[styles.card, isDesktopWide && styles.cardHalf]}
              >
                <View style={styles.cardTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{task.title}</Text>
                    <Text style={styles.cardMeta}>
                      {proj?.name || 'Project'} • Due {task.dueDate}
                    </Text>
                  </View>
                  <StatusPill status={task.status} compact />
                </View>

                <View style={styles.metaRow}>
                  <PriorityBadge priority={task.priority} />
                  <Text style={styles.assigneeText} numberOfLines={1}>
                    👤 {empNames || 'Unassigned'}
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${task.progress}%` }]} />
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Task Detail & Workflow Modal */}
      <Modal visible={Boolean(activeTask)} transparent animationType="slide">
        {activeTask ? (
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalCard, { maxHeight: '88%' }]}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>{activeTask.title}</Text>
                  <Text style={styles.cardMeta}>
                    {projects.find((p) => p.id === activeTask.projectId)?.name} • Due{' '}
                    {activeTask.dueDate}
                  </Text>
                </View>
                <Pressable onPress={() => setSelectedTaskId(null)}>
                  <Ionicons name="close" size={22} color={COLORS.text500} />
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                  <StatusPill status={activeTask.status} />
                  <PriorityBadge priority={activeTask.priority} />
                </View>

                <Text style={styles.descText}>{activeTask.description}</Text>

                {/* Scope of Work Section */}
                <View style={styles.sectionBox}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.sectionHeading}>Scope of Work</Text>
                    <Text style={styles.scopeBadge}>{activeTask.scope.status}</Text>
                  </View>

                  {role === 'employee' ? (
                    <>
                      <TextInput
                        value={scopeSummary}
                        onChangeText={setScopeSummary}
                        placeholder="Describe technical approach & scope..."
                        multiline
                        style={[styles.input, { height: 64 }]}
                      />
                      <TextInput
                        value={scopeDeliv}
                        onChangeText={setScopeDeliv}
                        placeholder="Key deliverables..."
                        style={styles.input}
                      />
                      <TextInput
                        value={scopeHours}
                        onChangeText={setScopeHours}
                        placeholder="Estimated hours"
                        keyboardType="numeric"
                        style={styles.input}
                      />
                      <Pressable
                        onPress={() =>
                          submitScopeOfWork(
                            activeTask.id,
                            scopeSummary,
                            scopeDeliv,
                            Number(scopeHours) || 8
                          )
                        }
                        style={styles.primaryBtn}
                      >
                        <Text style={styles.primaryBtnText}>Submit Scope of Work</Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <Text style={styles.descText}>
                        {activeTask.scope.summary || 'Employee has not submitted scope yet.'}
                      </Text>
                      {activeTask.scope.deliverables ? (
                        <Text style={styles.cardMeta}>
                          Deliverables: {activeTask.scope.deliverables} ({activeTask.scope.estimatedHours}h)
                        </Text>
                      ) : null}
                      {role === 'admin' && activeTask.scope.status === 'Submitted' ? (
                        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                          <Pressable
                            onPress={() =>
                              reviewScopeByAdmin(activeTask.id, 'Approved', 'Scope approved')
                            }
                            style={[styles.primaryBtn, { flex: 1 }]}
                          >
                            <Text style={styles.primaryBtnText}>Approve Scope</Text>
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              reviewScopeByAdmin(
                                activeTask.id,
                                'Changes Requested',
                                'Please refine deliverables'
                              )
                            }
                            style={[styles.ghostBtn, { flex: 1 }]}
                          >
                            <Text style={styles.ghostBtnText}>Request Scope Edit</Text>
                          </Pressable>
                        </View>
                      ) : null}
                    </>
                  )}
                </View>

                {/* Employee Progress & Submission */}
                {role === 'employee' ? (
                  <View style={styles.sectionBox}>
                    <Text style={styles.sectionHeading}>
                      Progress & Deliverables ({activeTask.progress}%)
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
                      {[25, 50, 75, 100].map((pct) => (
                        <Pressable
                          key={pct}
                          onPress={() =>
                            updateEmployeeProgress(
                              activeTask.id,
                              pct,
                              'In Progress',
                              progressNote
                            )
                          }
                          style={[
                            styles.chip,
                            activeTask.progress === pct && styles.chipActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              activeTask.progress === pct && styles.chipTextActive,
                            ]}
                          >
                            {pct}%
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                    <TextInput
                      value={progressNote}
                      onChangeText={setProgressNote}
                      placeholder="Add progress or submission note..."
                      style={styles.input}
                    />
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Pressable
                        onPress={() => handlePickDocument(activeTask.id)}
                        style={[styles.ghostBtn, { flex: 1 }]}
                      >
                        <Ionicons name="attach" size={16} color={COLORS.blue600} />
                        <Text style={styles.ghostBtnText}>Attach File</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          submitWorkForReview(activeTask.id, progressNote);
                          setSelectedTaskId(null);
                        }}
                        style={[styles.primaryBtn, { flex: 1 }]}
                      >
                        <Text style={styles.primaryBtnText}>Submit Work</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}

                {/* Admin Verification Gate */}
                {role === 'admin' && activeTask.status === 'Submitted' ? (
                  <View style={styles.sectionBox}>
                    <Text style={styles.sectionHeading}>Admin Verification</Text>
                    <TextInput
                      value={adminRemark}
                      onChangeText={setAdminRemark}
                      placeholder="Add remarks for customer or rework feedback..."
                      style={styles.input}
                    />
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Pressable
                        onPress={() => {
                          adminReviewSubmission(activeTask.id, 'send_to_customer', adminRemark);
                          setSelectedTaskId(null);
                        }}
                        style={[styles.primaryBtn, { flex: 1 }]}
                      >
                        <Text style={styles.primaryBtnText}>Send to Customer</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          adminReviewSubmission(activeTask.id, 'rework', adminRemark);
                          setSelectedTaskId(null);
                        }}
                        style={[styles.ghostBtn, { flex: 1 }]}
                      >
                        <Text style={styles.ghostBtnText}>Rework</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}

                {/* Customer quick review shortcut */}
                {role === 'customer' ? (
                  <Pressable
                    onPress={() => {
                      const id = activeTask.id;
                      setSelectedTaskId(null);
                      onOpenReview(id);
                    }}
                    style={[styles.primaryBtn, { marginTop: 10 }]}
                  >
                    <Text style={styles.primaryBtnText}>Open Review & Deliverables</Text>
                  </Pressable>
                ) : null}

                {/* Attachments list */}
                {activeTask.attachments.length > 0 ? (
                  <View style={styles.sectionBox}>
                    <Text style={styles.sectionHeading}>
                      Attachments ({activeTask.attachments.length})
                    </Text>
                    {activeTask.attachments.map((att) => (
                      <Text key={att.id} style={styles.cardMeta}>
                        📎 {att.name} ({att.size}) — {att.uploadedBy}
                      </Text>
                    ))}
                  </View>
                ) : null}
              </ScrollView>
            </View>
          </View>
        ) : null}
      </Modal>

      {/* Admin Create Task Modal */}
      <Modal visible={createOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create & Assign Task</Text>
            <TextInput
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="Task Title"
              style={styles.input}
            />
            <TextInput
              value={newDesc}
              onChangeText={setNewDesc}
              placeholder="Task Description"
              multiline
              style={[styles.input, { height: 64 }]}
            />
            <Text style={styles.fieldLabel}>Project</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {projects.slice(0, 6).map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => setNewProjId(p.id)}
                    style={[styles.chip, newProjId === p.id && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, newProjId === p.id && styles.chipTextActive]}>
                      {p.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <Text style={[styles.fieldLabel, { marginTop: 8 }]}>Assign Employee</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {employees.slice(0, 8).map((e) => (
                  <Pressable
                    key={e.id}
                    onPress={() => setNewAssigneeId(e.id)}
                    style={[styles.chip, newAssigneeId === e.id && styles.chipActive]}
                  >
                    <Text
                      style={[styles.chipText, newAssigneeId === e.id && styles.chipTextActive]}
                    >
                      {e.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <Text style={[styles.fieldLabel, { marginTop: 8 }]}>Priority</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}>
              {(['Low', 'Medium', 'High', 'Urgent'] as TaskPriority[]).map((p) => (
                <Pressable
                  key={p}
                  onPress={() => setNewPriority(p)}
                  style={[styles.chip, newPriority === p && styles.chipActive]}
                >
                  <Text style={[styles.chipText, newPriority === p && styles.chipTextActive]}>
                    {p}
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              value={newDue}
              onChangeText={setNewDue}
              placeholder="Due Date (YYYY-MM-DD)"
              style={styles.input}
            />

            <View style={styles.modalBtns}>
              <Pressable onPress={() => setCreateOpen(false)} style={styles.ghostBtn}>
                <Text style={styles.ghostBtnText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleCreateTask} style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Assign Task</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgApp },
  content: { padding: 16, paddingBottom: 28, gap: 12 },
  contentWide: { padding: 26, maxWidth: 1240, width: '100%', alignSelf: 'center', gap: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pageTitle: { fontSize: 21, fontWeight: '800', color: COLORS.text900 },
  subText: { fontSize: 12.5, color: COLORS.text500, marginTop: 2 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 11,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  ghostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
  },
  ghostBtnText: { color: COLORS.blue600, fontSize: 13, fontWeight: '700' },
  grid: { gap: 12 },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  cardHalf: { width: '48.8%' },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'space-between' },
  projIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text900 },
  cardMeta: { fontSize: 12, color: COLORS.text500, marginTop: 2 },
  cardDesc: { fontSize: 12.5, color: COLORS.text700, lineHeight: 18 },
  badge: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { color: '#16A34A', fontSize: 11, fontWeight: '700' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerStat: { fontSize: 12, fontWeight: '600', color: COLORS.text500 },
  linkText: { fontSize: 12, fontWeight: '700', color: COLORS.blue600 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.text900 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.blue600, borderColor: COLORS.blue600 },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.text700 },
  chipTextActive: { color: '#FFFFFF' },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  assigneeText: { fontSize: 12, color: COLORS.text500, flex: 1, textAlign: 'right' },
  progressTrack: {
    height: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.blue600 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 16, 31, 0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text900, marginBottom: 4 },
  descText: { fontSize: 13, color: COLORS.text700, lineHeight: 19, marginBottom: 10 },
  sectionBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 10,
    gap: 8,
  },
  sectionHeading: { fontSize: 14, fontWeight: '800', color: COLORS.text900 },
  scopeBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.blue600,
    backgroundColor: COLORS.blue50,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: COLORS.text900,
    marginBottom: 8,
  },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text700, marginBottom: 6 },
  modalBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 10 },
});
