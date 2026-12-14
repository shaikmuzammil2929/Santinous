import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MobileAppShell } from './src/components/MobileAppShell';
import { SanctionsBrand } from './src/components/SanctionsArtwork';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { NotificationsScreen, ProfileScreen } from './src/screens/ProfileNotificationsScreen';
import { ProjectsScreen, TasksScreen } from './src/screens/ProjectsTasksScreen';
import { ReviewTaskScreen } from './src/screens/ReviewTaskScreen';
import { ReportsScreen, UsersManagementScreen } from './src/screens/UsersAndReportsScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { otaService } from './src/services/otaService';
import { PortalProvider, usePortal } from './src/store/PortalContext';
import { COLORS } from './src/theme/tokens';

type NavTab = 'home' | 'projects' | 'tasks' | 'review' | 'reports' | 'users' | 'profile';

const AppNavigator: React.FC = () => {
  const { ready, currentUser, notifications, tasks, logout, showToast } = usePortal();

  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [reviewTaskId, setReviewTaskId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [filterProjectId, setFilterProjectId] = useState<string | null>(null);
  const [otaBanner, setOtaBanner] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    otaService.checkForUpdates().then((res) => {
      if (res.available) setOtaBanner(true);
    });
  }, []);

  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    return notifications.filter(
      (n) =>
        !n.read &&
        (n.recipientRole === 'all' ||
          n.recipientRole === currentUser.role ||
          n.recipientUserId === currentUser.id)
    ).length;
  }, [notifications, currentUser]);

  if (!ready || showSplash) {
    return (
      <MobileAppShell isSplashOrAuth statusBarDark>
        <SplashScreen onSkip={() => setShowSplash(false)} />
      </MobileAppShell>
    );
  }

  if (!currentUser) {
    return (
      <MobileAppShell isSplashOrAuth statusBarDark={false}>
        <LoginScreen />
      </MobileAppShell>
    );
  }

  const role = currentUser.role;

  const navItems: { key: NavTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] =
    role === 'admin'
      ? [
          { key: 'home', label: 'Home', icon: 'home' },
          { key: 'users', label: 'Users', icon: 'people-outline' },
          { key: 'projects', label: 'Projects', icon: 'layers-outline' },
          { key: 'reports', label: 'Reports', icon: 'bar-chart-outline' },
          { key: 'profile', label: 'Profile', icon: 'person-outline' },
        ]
      : role === 'employee'
      ? [
          { key: 'home', label: 'My Work', icon: 'clipboard-outline' },
          { key: 'tasks', label: 'Scope & Tasks', icon: 'checkbox-outline' },
          { key: 'projects', label: 'Projects', icon: 'layers-outline' },
          { key: 'profile', label: 'Profile', icon: 'person-outline' },
        ]
      : [
          { key: 'home', label: 'Home', icon: 'home' },
          { key: 'projects', label: 'Projects', icon: 'layers-outline' },
          { key: 'review', label: 'Review', icon: 'star-outline' },
          { key: 'profile', label: 'Profile', icon: 'person-outline' },
        ];

  const openTask = (taskId: string) => {
    setNotifOpen(false);
    setReviewTaskId(null);
    setSelectedTaskId(taskId);
    setActiveTab('tasks');
  };

  const openReview = (taskId: string) => {
    setNotifOpen(false);
    setReviewTaskId(taskId);
  };

  const renderMainBody = () => {
    if (notifOpen) {
      return (
        <NotificationsScreen
          onOpenTask={(id) => {
            const target = tasks.find((t) => t.id === id);
            if (role === 'customer' && target?.status === 'Under Review') {
              openReview(id);
            } else {
              openTask(id);
            }
          }}
          onBack={() => setNotifOpen(false)}
        />
      );
    }

    if (reviewTaskId) {
      return <ReviewTaskScreen taskId={reviewTaskId} onBack={() => setReviewTaskId(null)} />;
    }

    switch (activeTab) {
      case 'home':
        return (
          <DashboardScreen
            onNavigateTab={(t) => setActiveTab(t as NavTab)}
            onOpenTask={openTask}
            onOpenReview={openReview}
          />
        );
      case 'projects':
        return (
          <ProjectsScreen
            onSelectProjectTasks={(pid) => {
              setFilterProjectId(pid);
              setActiveTab('tasks');
            }}
          />
        );
      case 'tasks':
        return (
          <TasksScreen
            initialTaskId={selectedTaskId}
            filterProjectId={filterProjectId}
            onClearProjectFilter={() => setFilterProjectId(null)}
            onOpenReview={openReview}
          />
        );
      case 'review': {
        const pending =
          tasks.find((t) => t.customerId === currentUser.id && t.status === 'Under Review') ||
          tasks.find((t) => t.customerId === currentUser.id) ||
          tasks[0];
        return (
          <ReviewTaskScreen
            taskId={pending?.id || 'task-1'}
            onBack={() => setActiveTab('home')}
          />
        );
      }
      case 'users':
        return <UsersManagementScreen />;
      case 'reports':
        return <ReportsScreen />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return null;
    }
  };

  return (
    <MobileAppShell>
      <View style={styles.mobileContainer}>
        <View style={styles.navyHeader}>
          <Pressable
            onPress={() => {
              if (reviewTaskId) setReviewTaskId(null);
              else if (notifOpen) setNotifOpen(false);
              else setDrawerOpen(true);
            }}
            hitSlop={10}
          >
            <Ionicons
              name={reviewTaskId || notifOpen ? 'arrow-back' : 'menu'}
              size={24}
              color="#FFFFFF"
            />
          </Pressable>

          <SanctionsBrand dark logoSize={26} fontSize={19} />

          <Pressable onPress={() => setNotifOpen((v) => !v)} hitSlop={10} style={styles.bellWrap}>
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
            {unreadCount > 0 ? <View style={styles.bellDot} /> : null}
          </Pressable>
        </View>

        {otaBanner ? (
          <Pressable
            onPress={async () => {
              const res = await otaService.fetchAndApplyUpdate();
              showToast(res.message);
              setOtaBanner(false);
            }}
            style={styles.otaBanner}
          >
            <Ionicons name="cloud-download" size={15} color="#FFF" />
            <Text style={styles.otaBannerText}>OTA Update Available — Tap to apply</Text>
          </Pressable>
        ) : null}

        <View style={{ flex: 1 }}>{renderMainBody()}</View>

        <View style={styles.bottomBar}>
          {navItems.map((item) => {
            const active = !reviewTaskId && !notifOpen && activeTab === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => {
                  setNotifOpen(false);
                  setReviewTaskId(null);
                  setActiveTab(item.key);
                }}
                style={[styles.bottomTab, active && styles.bottomTabActive]}
              >
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={active ? '#FFFFFF' : COLORS.text500}
                />
                <Text style={[styles.bottomLabel, active && styles.bottomLabelActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Modal visible={drawerOpen} transparent animationType="fade">
          <Pressable style={styles.drawerBackdrop} onPress={() => setDrawerOpen(false)}>
            <Pressable style={styles.drawerSheet} onPress={(e) => e.stopPropagation()}>
              <View style={styles.drawerHead}>
                <SanctionsBrand dark logoSize={28} fontSize={20} />
                <Text style={styles.drawerRole}>
                  {currentUser.name} ({role.toUpperCase()})
                </Text>
              </View>
              <View style={styles.drawerLinks}>
                {role === 'admin' ? (
                  <Pressable
                    onPress={() => {
                      setDrawerOpen(false);
                      setReviewTaskId(null);
                      setActiveTab('users');
                    }}
                    style={styles.drawerItem}
                  >
                    <Ionicons name="people-outline" size={19} color={COLORS.blue600} />
                    <Text style={styles.drawerItemText}>Customers, Employees & Access</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => {
                    setDrawerOpen(false);
                    setReviewTaskId(null);
                    setActiveTab('projects');
                  }}
                  style={styles.drawerItem}
                >
                  <Ionicons name="layers-outline" size={19} color={COLORS.blue600} />
                  <Text style={styles.drawerItemText}>Projects</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setDrawerOpen(false);
                    setReviewTaskId(null);
                    setActiveTab('tasks');
                  }}
                  style={styles.drawerItem}
                >
                  <Ionicons name="checkbox-outline" size={19} color={COLORS.blue600} />
                  <Text style={styles.drawerItemText}>All Tasks</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setDrawerOpen(false);
                    setReviewTaskId(null);
                    setActiveTab('profile');
                  }}
                  style={styles.drawerItem}
                >
                  <Ionicons name="cloud-download-outline" size={19} color={COLORS.blue600} />
                  <Text style={styles.drawerItemText}>Profile & OTA Updates</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setDrawerOpen(false);
                    logout();
                  }}
                  style={[styles.drawerItem, { marginTop: 12 }]}
                >
                  <Ionicons name="log-out-outline" size={19} color="#DC2626" />
                  <Text style={[styles.drawerItemText, { color: '#DC2626' }]}>Logout</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    </MobileAppShell>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PortalProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </PortalProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  mobileContainer: { flex: 1, backgroundColor: COLORS.bgApp },
  navyHeader: {
    height: 54,
    backgroundColor: COLORS.navy900,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bellWrap: { position: 'relative', padding: 2 },
  bellDot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: COLORS.navy900,
  },
  otaBanner: {
    backgroundColor: COLORS.blue600,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  otaBannerText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  bottomBar: {
    height: 64,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    paddingBottom: 6,
  },
  bottomTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 2,
  },
  bottomTabActive: { backgroundColor: COLORS.blue600 },
  bottomLabel: { fontSize: 10.5, fontWeight: '700', color: COLORS.text500 },
  bottomLabelActive: { color: '#FFFFFF' },
  drawerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 16, 31, 0.5)',
    flexDirection: 'row',
  },
  drawerSheet: { width: 270, backgroundColor: '#FFFFFF', height: '100%' },
  drawerHead: { backgroundColor: COLORS.navy900, padding: 20, paddingTop: 36, gap: 6 },
  drawerRole: { color: '#93C5FD', fontSize: 12, fontWeight: '700' },
  drawerLinks: { padding: 14, gap: 6 },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
  },
  drawerItemText: { fontSize: 13.5, fontWeight: '700', color: COLORS.text900 },
});
