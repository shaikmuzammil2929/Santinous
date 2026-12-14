import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusPill } from '../components/StatusPill';
import { usePortal } from '../store/PortalContext';
import { COLORS } from '../theme/tokens';
import { User, UserRole } from '../types/portal';

export const UsersManagementScreen: React.FC<{ isDesktopWide?: boolean }> = ({
  isDesktopWide = false,
}) => {
  const {
    customers,
    employees,
    permissions,
    upsertUser,
    toggleUserStatus,
    deleteUser,
    updatePermissions,
  } = usePortal();

  const [tab, setTab] = useState<'customer' | 'employee' | 'roles'>('customer');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyOrDept, setCompanyOrDept] = useState('');
  const [password, setPassword] = useState('password123');

  const list = (tab === 'customer' ? customers : employees).filter(
    (u) =>
      !search.trim() ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingId(undefined);
    setName('');
    setEmail('');
    setPhone('');
    setCompanyOrDept('');
    setPassword('password123');
    setModalOpen(true);
  };

  const openEdit = (u: User) => {
    setEditingId(u.id);
    setName(u.name);
    setEmail(u.email);
    setPhone(u.phone);
    setCompanyOrDept(u.company || u.designation || '');
    setPassword(u.password);
    setModalOpen(true);
  };

  const saveUser = () => {
    if (!name.trim() || !email.trim()) return;
    const role: UserRole = tab === 'customer' ? 'customer' : 'employee';
    upsertUser({
      id: editingId,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '9800000000',
      password: password || 'password123',
      role,
      status: 'Active',
      ...(role === 'customer'
        ? { company: companyOrDept.trim() || 'Client Org' }
        : { designation: companyOrDept.trim() || 'Specialist', department: 'Delivery' }),
    });
    setModalOpen(false);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, isDesktopWide && styles.contentWide]}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.pageTitle}>Users & Access</Text>
          <Text style={styles.subText}>
            {customers.length} Customers • {employees.length} Employees
          </Text>
        </View>
        {tab !== 'roles' ? (
          <Pressable onPress={openCreate} style={styles.primaryBtn}>
            <Ionicons name="person-add-outline" size={16} color="#FFF" />
            <Text style={styles.primaryBtnText}>
              Add {tab === 'customer' ? 'Customer' : 'Employee'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.segmentRow}>
        {(
          [
            { key: 'customer', label: `Customers (${customers.length})` },
            { key: 'employee', label: `Employees (${employees.length})` },
            { key: 'roles', label: 'Role Access' },
          ] as const
        ).map((item) => (
          <Pressable
            key={item.key}
            onPress={() => setTab(item.key)}
            style={[styles.segmentBtn, tab === item.key && styles.segmentBtnActive]}
          >
            <Text
              style={[styles.segmentText, tab === item.key && styles.segmentTextActive]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === 'roles' ? (
        <View style={{ gap: 12 }}>
          {(['admin', 'employee', 'customer'] as UserRole[]).map((roleKey) => (
            <View key={roleKey} style={styles.card}>
              <Text style={styles.cardTitle}>{roleKey.toUpperCase()} Permissions</Text>
              {Object.entries(permissions[roleKey]).map(([permKey, val]) => (
                <View key={permKey} style={styles.permRow}>
                  <Text style={styles.permLabel}>
                    {permKey.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                  </Text>
                  <Switch
                    value={val}
                    onValueChange={(next) => updatePermissions(roleKey, permKey, next)}
                    trackColor={{ true: COLORS.blue600, false: '#CBD5E1' }}
                  />
                </View>
              ))}
            </View>
          ))}
        </View>
      ) : (
        <>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={17} color={COLORS.text400} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={`Search ${tab}s...`}
              placeholderTextColor={COLORS.text400}
              style={styles.searchInput}
            />
          </View>

          <View style={[styles.grid, isDesktopWide && styles.gridWide]}>
            {list.map((u) => (
              <View key={u.id} style={[styles.card, isDesktopWide && styles.cardHalf]}>
                <View style={styles.cardTopRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{u.name.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{u.name}</Text>
                    <Text style={styles.cardMeta}>
                      {u.company || u.designation} • {u.email}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusDotPill,
                      { backgroundColor: u.status === 'Active' ? '#DCFCE7' : '#FEE2E2' },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: u.status === 'Active' ? '#16A34A' : '#DC2626',
                      }}
                    >
                      {u.status}
                    </Text>
                  </View>
                </View>
                <View style={styles.actionRow}>
                  <Pressable onPress={() => openEdit(u)} style={styles.smallBtn}>
                    <Text style={styles.smallBtnText}>Edit</Text>
                  </Pressable>
                  <Pressable onPress={() => toggleUserStatus(u.id)} style={styles.smallBtn}>
                    <Text style={styles.smallBtnText}>
                      {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => deleteUser(u.id)}
                    style={[styles.smallBtn, { borderColor: '#FCA5A5' }]}
                  >
                    <Text style={[styles.smallBtnText, { color: '#DC2626' }]}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </>
      )}

      <Modal visible={modalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit' : 'Create'} {tab === 'customer' ? 'Customer' : 'Employee'}
            </Text>
            <TextInput value={name} onChangeText={setName} placeholder="Full Name" style={styles.input} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email Address"
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput value={phone} onChangeText={setPhone} placeholder="Mobile Number" style={styles.input} />
            <TextInput
              value={companyOrDept}
              onChangeText={setCompanyOrDept}
              placeholder={tab === 'customer' ? 'Company Name' : 'Designation / Role'}
              style={styles.input}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Initial Password"
              style={styles.input}
            />
            <View style={styles.modalBtns}>
              <Pressable onPress={() => setModalOpen(false)} style={styles.ghostBtn}>
                <Text style={styles.ghostBtnText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={saveUser} style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Save Account</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export const ReportsScreen: React.FC<{ isDesktopWide?: boolean }> = ({
  isDesktopWide = false,
}) => {
  const { tasks, employees, reviews, activityLogs, projects, showToast } = usePortal();
  const [reportTab, setReportTab] = useState<'tasks' | 'employees' | 'reviews' | 'activity'>('tasks');
  const [search, setSearch] = useState('');

  const employeeStats = useMemo(() => {
    return employees.slice(0, 12).map((emp) => {
      const assigned = tasks.filter((t) => t.assigneeIds.includes(emp.id));
      const approved = assigned.filter((t) => t.status === 'Approved').length;
      const rework = assigned.filter((t) => t.status === 'Rework').length;
      return { emp, total: assigned.length, approved, rework };
    });
  }, [employees, tasks]);

  const exportCsv = () => {
    const header = 'Task,Project,Status,Priority,Due Date\n';
    const rows = tasks
      .map((t) => {
        const pName = projects.find((p) => p.id === t.projectId)?.name || 'Project';
        return `"${t.title}","${pName}","${t.status}","${t.priority}","${t.dueDate}"`;
      })
      .join('\n');
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sanctions-report.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
    showToast('Exported sanctions-report.csv');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, isDesktopWide && styles.contentWide]}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.pageTitle}>Reports & Activity</Text>
          <Text style={styles.subText}>Workforce progress, task status & customer opinions</Text>
        </View>
        <Pressable onPress={exportCsv} style={styles.primaryBtn}>
          <Ionicons name="download-outline" size={16} color="#FFF" />
          <Text style={styles.primaryBtnText}>Export CSV</Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(
            [
              { key: 'tasks', label: 'Task Status' },
              { key: 'employees', label: 'Employee Work' },
              { key: 'reviews', label: 'Customer Feedback' },
              { key: 'activity', label: 'Activity History' },
            ] as const
          ).map((t) => (
            <Pressable
              key={t.key}
              onPress={() => setReportTab(t.key)}
              style={[styles.segmentBtn, reportTab === t.key && styles.segmentBtnActive]}
            >
              <Text style={[styles.segmentText, reportTab === t.key && styles.segmentTextActive]}>
                {t.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={17} color={COLORS.text400} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Filter report entries..."
          placeholderTextColor={COLORS.text400}
          style={styles.searchInput}
        />
      </View>

      {reportTab === 'tasks' ? (
        <View style={{ gap: 10 }}>
          {tasks
            .filter((t) => !search.trim() || t.title.toLowerCase().includes(search.toLowerCase()))
            .slice(0, 18)
            .map((t) => (
              <View key={t.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{t.title}</Text>
                    <Text style={styles.cardMeta}>
                      {projects.find((p) => p.id === t.projectId)?.name} • {t.priority} • Due{' '}
                      {t.dueDate}
                    </Text>
                  </View>
                  <StatusPill status={t.status} compact />
                </View>
              </View>
            ))}
        </View>
      ) : null}

      {reportTab === 'employees' ? (
        <View style={{ gap: 10 }}>
          {employeeStats
            .filter(
              (s) => !search.trim() || s.emp.name.toLowerCase().includes(search.toLowerCase())
            )
            .map(({ emp, total, approved, rework }) => (
              <View key={emp.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{emp.name}</Text>
                    <Text style={styles.cardMeta}>{emp.designation}</Text>
                  </View>
                  <Text style={styles.statSummary}>
                    {total} Tasks • {approved} Approved • {rework} Rework
                  </Text>
                </View>
              </View>
            ))}
        </View>
      ) : null}

      {reportTab === 'reviews' ? (
        <View style={{ gap: 10 }}>
          {reviews
            .filter(
              (r) =>
                !search.trim() ||
                r.taskTitle.toLowerCase().includes(search.toLowerCase()) ||
                r.opinion.toLowerCase().includes(search.toLowerCase())
            )
            .map((rev) => (
              <View key={rev.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <Text style={styles.cardTitle}>{rev.taskTitle}</Text>
                  <Text style={{ color: '#F59E0B', fontWeight: '800' }}>
                    {'★'.repeat(rev.rating)}
                  </Text>
                </View>
                <Text style={{ fontSize: 13, color: COLORS.text700 }}>{rev.opinion}</Text>
                <Text style={styles.cardMeta}>
                  {rev.customerName} ({rev.projectName}) • {rev.decision}
                </Text>
              </View>
            ))}
        </View>
      ) : null}

      {reportTab === 'activity' ? (
        <View style={{ gap: 10 }}>
          {activityLogs.map((log) => (
            <View key={log.id} style={styles.card}>
              <View style={styles.cardTopRow}>
                <Text style={styles.cardTitle}>{log.action}</Text>
                <Text style={styles.cardMeta}>{log.createdAt}</Text>
              </View>
              <Text style={styles.cardMeta}>
                {log.actorName} ({log.actorRole}) → {log.target}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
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
    gap: 6,
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
  },
  primaryBtnText: { color: '#FFF', fontSize: 12.5, fontWeight: '700' },
  ghostBtn: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  ghostBtnText: { color: COLORS.text700, fontSize: 12.5, fontWeight: '700' },
  segmentRow: { flexDirection: 'row', gap: 8 },
  segmentBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  segmentBtnActive: { backgroundColor: COLORS.blue600, borderColor: COLORS.blue600 },
  segmentText: { fontSize: 12.5, fontWeight: '700', color: COLORS.text700 },
  segmentTextActive: { color: '#FFFFFF' },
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
  grid: { gap: 10 },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  cardHalf: { width: '49%' },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.text900 },
  cardMeta: { fontSize: 12, color: COLORS.text500 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 13, fontWeight: '800', color: COLORS.blue600 },
  statusDotPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  smallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  smallBtnText: { fontSize: 11.5, fontWeight: '700', color: COLORS.text700 },
  permRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  permLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text700 },
  statSummary: { fontSize: 12, fontWeight: '700', color: COLORS.blue600 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 16, 31, 0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: { width: '100%', maxWidth: 420, backgroundColor: '#FFF', borderRadius: 20, padding: 18 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text900, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: COLORS.text900,
    marginBottom: 10,
  },
  modalBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 6 },
});
