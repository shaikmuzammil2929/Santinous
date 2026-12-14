import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaskDonutChart } from '../components/SanctionsArtwork';
import { StatusPill } from '../components/StatusPill';
import { usePortal } from '../store/PortalContext';
import { COLORS, STATUS_THEME } from '../theme/tokens';
import { Task, TaskStatus } from '../types/portal';

const STATUS_ORDER: TaskStatus[] = [
  'Assigned',
  'In Progress',
  'Submitted',
  'Under Review',
  'Approved',
  'Rework',
];

export const DashboardScreen: React.FC<{
  onNavigateTab: (tab: string) => void;
  onOpenTask: (taskId: string) => void;
  onOpenReview: (taskId: string) => void;
  isDesktopWide?: boolean;
}> = ({ onNavigateTab, onOpenTask, onOpenReview, isDesktopWide = false }) => {
  const { currentUser, customers, employees, projects, tasks } = usePortal();
  const role = currentUser?.role || 'admin';

  // Role-filtered tasks for Employee & Customer
  const visibleTasks: Task[] =
    role === 'admin'
      ? tasks
      : role === 'employee'
      ? tasks.filter((t) => t.assigneeIds.includes(currentUser?.id || ''))
      : tasks.filter((t) => t.customerId === currentUser?.id);

  const countByStatus = (status: TaskStatus) =>
    visibleTasks.filter((t) => t.status === status).length;

  const slices = STATUS_ORDER.map((status) => ({
    label: STATUS_THEME[status].label,
    count: countByStatus(status),
    color: STATUS_THEME[status].chartColor,
  }));

  const recentTasks =
    role === 'admin'
      ? [
          visibleTasks.find((t) => t.id === 'task-3') || visibleTasks[0],
          visibleTasks.find((t) => t.id === 'task-2') || visibleTasks[1],
          visibleTasks.find((t) => t.id === 'task-1') || visibleTasks[2],
        ].filter(Boolean)
      : visibleTasks.slice(0, 4);

  const summaryCards =
    role === 'admin'
      ? [
          {
            label: 'Customers',
            value: customers.length,
            icon: 'people-outline' as const,
            tint: '#2563EB',
            bg: '#EFF6FF',
            target: 'users',
          },
          {
            label: 'Employees',
            value: employees.length,
            icon: 'person-outline' as const,
            tint: '#0EA5E9',
            bg: '#E0F2FE',
            target: 'users',
          },
          {
            label: 'Projects',
            value: projects.length,
            icon: 'layers-outline' as const,
            tint: '#1D4ED8',
            bg: '#DBEAFE',
            target: 'projects',
          },
          {
            label: 'Tasks',
            value: tasks.length,
            icon: 'checkbox-outline' as const,
            tint: '#2563EB',
            bg: '#EFF6FF',
            target: 'tasks',
          },
        ]
      : role === 'employee'
      ? [
          {
            label: 'Assigned',
            value: countByStatus('Assigned'),
            icon: 'clipboard-outline' as const,
            tint: '#2563EB',
            bg: '#EFF6FF',
            target: 'tasks',
          },
          {
            label: 'In Progress',
            value: countByStatus('In Progress'),
            icon: 'time-outline' as const,
            tint: '#0EA5E9',
            bg: '#E0F2FE',
            target: 'tasks',
          },
          {
            label: 'Submitted',
            value: countByStatus('Submitted') + countByStatus('Under Review'),
            icon: 'cloud-upload-outline' as const,
            tint: '#10B981',
            bg: '#D1FAE5',
            target: 'tasks',
          },
          {
            label: 'Rework',
            value: countByStatus('Rework'),
            icon: 'refresh-circle-outline' as const,
            tint: '#EF4444',
            bg: '#FEE2E2',
            target: 'tasks',
          },
        ]
      : [
          {
            label: 'Projects',
            value: projects.filter((p) => p.customerId === currentUser?.id).length,
            icon: 'layers-outline' as const,
            tint: '#2563EB',
            bg: '#EFF6FF',
            target: 'projects',
          },
          {
            label: 'To Review',
            value: countByStatus('Under Review'),
            icon: 'star-half-outline' as const,
            tint: '#D97706',
            bg: '#FEF3C7',
            target: 'tasks',
          },
          {
            label: 'Approved',
            value: countByStatus('Approved'),
            icon: 'checkmark-done-outline' as const,
            tint: '#16A34A',
            bg: '#DCFCE7',
            target: 'tasks',
          },
          {
            label: 'Rework',
            value: countByStatus('Rework'),
            icon: 'refresh-outline' as const,
            tint: '#EF4444',
            bg: '#FEE2E2',
            target: 'tasks',
          },
        ];

  const getProjectName = (projectId: string) =>
    projects.find((p) => p.id === projectId)?.name || 'Project';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, isDesktopWide && styles.contentWide]}
      showsVerticalScrollIndicator={false}
    >
      {/* Greeting Header */}
      <View style={styles.greetingRow}>
        <View>
          <Text style={styles.greeting}>Hello, {currentUser?.name || 'Admin'} 👋</Text>
          <Text style={styles.subGreeting}>
            {role === 'admin'
              ? "Here's your platform overview"
              : role === 'employee'
              ? 'Track assigned tasks, scope of work & submissions'
              : 'Review delivered work and share your opinion'}
          </Text>
        </View>
      </View>

      {/* Summary Grid (2x2 on Mobile/App, 4-col on Website Desktop) */}
      <View style={[styles.kpiGrid, isDesktopWide && styles.kpiGridWide]}>
        {summaryCards.map((card) => (
          <Pressable
            key={card.label}
            onPress={() => onNavigateTab(card.target)}
            style={[styles.kpiCard, isDesktopWide && styles.kpiCardWide]}
          >
            <View style={[styles.kpiIconBox, { backgroundColor: card.bg }]}>
              <Ionicons name={card.icon} size={22} color={card.tint} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.kpiLabel}>{card.label}</Text>
              <Text style={styles.kpiValue}>{card.value}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      {/* Main Analytics + Recent Tasks Row (stacked on Mobile/App, 2-col on Website Desktop) */}
      <View style={[styles.mainSection, isDesktopWide && styles.mainSectionWide]}>
        {/* Task Status Donut Chart Card (matches Screen 3) */}
        <View style={[styles.card, isDesktopWide && styles.chartCardWide]}>
          <Text style={styles.cardTitle}>Task Status</Text>
          <View style={styles.chartRow}>
            <TaskDonutChart slices={slices} total={visibleTasks.length} size={132} />
            <View style={styles.legendCol}>
              {STATUS_ORDER.map((st) => {
                const theme = STATUS_THEME[st];
                const cnt = countByStatus(st);
                return (
                  <View key={st} style={styles.legendItem}>
                    <View style={styles.legendLeft}>
                      <View style={[styles.legendDot, { backgroundColor: theme.chartColor }]} />
                      <Text style={styles.legendLabel}>{theme.label}</Text>
                    </View>
                    <Text style={styles.legendCount}>{cnt}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Recent Tasks Card (matches Screen 3) */}
        <View style={[styles.card, isDesktopWide && styles.recentCardWide]}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>
              {role === 'customer' ? 'Tasks Ready & Recent' : 'Recent Tasks'}
            </Text>
            <Pressable onPress={() => onNavigateTab('tasks')}>
              <Text style={styles.viewAll}>View All</Text>
            </Pressable>
          </View>

          <View style={{ gap: 10 }}>
            {recentTasks.map((task) => {
              const isCustomerReview = role === 'customer' && task.status === 'Under Review';
              return (
                <Pressable
                  key={task.id}
                  onPress={() =>
                    isCustomerReview ? onOpenReview(task.id) : onOpenTask(task.id)
                  }
                  style={styles.taskRow}
                >
                  <View style={styles.taskIconBox}>
                    <Ionicons
                      name={task.title.includes('UI') ? 'layers-outline' : 'document-text-outline'}
                      size={18}
                      color={COLORS.blue600}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.taskTitle} numberOfLines={1}>
                      {task.title}
                    </Text>
                    <Text style={styles.taskSub} numberOfLines={1}>
                      {getProjectName(task.projectId)}
                    </Text>
                  </View>
                  <StatusPill status={task.status} compact />
                </Pressable>
              );
            })}
          </View>

          {role === 'customer' && countByStatus('Under Review') > 0 ? (
            <Pressable
              onPress={() => {
                const pending = visibleTasks.find((t) => t.status === 'Under Review');
                if (pending) onOpenReview(pending.id);
              }}
              style={styles.ctaBanner}
            >
              <Ionicons name="star" size={16} color="#FFFFFF" />
              <Text style={styles.ctaBannerText}>
                Review & Approve Pending Work ({countByStatus('Under Review')})
              </Text>
              <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
            </Pressable>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
    gap: 14,
  },
  contentWide: {
    padding: 26,
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    gap: 20,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text900,
    letterSpacing: -0.4,
  },
  subGreeting: {
    fontSize: 13,
    color: COLORS.text500,
    marginTop: 2,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiGridWide: {
    flexWrap: 'nowrap',
    gap: 16,
  },
  kpiCard: {
    width: '48.4%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  kpiCardWide: {
    width: undefined,
    flex: 1,
    padding: 18,
  },
  kpiIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text500,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text900,
    marginTop: 1,
  },
  mainSection: {
    gap: 14,
  },
  mainSectionWide: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  chartCardWide: {
    flex: 1.05,
    padding: 22,
  },
  recentCardWide: {
    flex: 1.15,
    padding: 22,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text900,
    marginBottom: 12,
  },
  viewAll: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.blue600,
    marginBottom: 12,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  legendCol: {
    flex: 1,
    gap: 7,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendLabel: {
    fontSize: 12.5,
    color: COLORS.text700,
    fontWeight: '600',
  },
  legendCount: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text900,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 11,
    borderRadius: 13,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  taskIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.text900,
  },
  taskSub: {
    fontSize: 11.5,
    color: COLORS.text500,
    marginTop: 1,
  },
  ctaBanner: {
    marginTop: 14,
    backgroundColor: COLORS.blue600,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaBannerText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
