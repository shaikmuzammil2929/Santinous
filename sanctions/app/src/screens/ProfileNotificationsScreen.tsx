import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { otaService } from '../services/otaService';
import { usePortal } from '../store/PortalContext';
import { COLORS } from '../theme/tokens';

export const ProfileScreen: React.FC<{ isDesktopWide?: boolean }> = ({
  isDesktopWide = false,
}) => {
  const { currentUser, updateProfile, changePassword, logout, resetDemoData, showToast } =
    usePortal();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [otaInfo, setOtaInfo] = useState(() => otaService.getInfo());
  const [checkingOta, setCheckingOta] = useState(false);

  const handleOtaCheck = async () => {
    setCheckingOta(true);
    const res = await otaService.checkForUpdates();
    setOtaInfo(otaService.getInfo());
    setCheckingOta(false);
    showToast(res.message);
  };

  const handleOtaApply = async () => {
    const res = await otaService.fetchAndApplyUpdate();
    showToast(res.message);
  };

  const handlePwdUpdate = () => {
    if (newPwd.length < 6) {
      setPwdMsg('New password must be at least 6 characters.');
      return;
    }
    const res = changePassword(curPwd, newPwd);
    setPwdMsg(res.message);
    if (res.ok) {
      setCurPwd('');
      setNewPwd('');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, isDesktopWide && styles.contentWide]}
    >
      <Text style={styles.pageTitle}>Profile & Settings</Text>

      <View style={[styles.grid, isDesktopWide && styles.gridWide]}>
        {/* Account Profile */}
        <View style={[styles.card, isDesktopWide && styles.cardHalf]}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(currentUser?.name || 'U').slice(0, 2).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.cardTitle}>{currentUser?.name}</Text>
              <Text style={styles.cardMeta}>
                {currentUser?.role.toUpperCase()} • {currentUser?.email}
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Display Name</Text>
          <TextInput value={name} onChangeText={setName} style={styles.input} />

          <Text style={styles.label}>Mobile Number</Text>
          <TextInput value={phone} onChangeText={setPhone} style={styles.input} />

          <Pressable onPress={() => updateProfile({ name, phone })} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Save Profile</Text>
          </Pressable>
        </View>

        {/* Change Password */}
        <View style={[styles.card, isDesktopWide && styles.cardHalf]}>
          <Text style={styles.cardTitle}>Security & Password</Text>
          <TextInput
            value={curPwd}
            onChangeText={setCurPwd}
            placeholder="Current Password"
            secureTextEntry
            style={styles.input}
          />
          <TextInput
            value={newPwd}
            onChangeText={setNewPwd}
            placeholder="New Password"
            secureTextEntry
            style={styles.input}
          />
          {pwdMsg ? <Text style={styles.infoMsg}>{pwdMsg}</Text> : null}
          <Pressable onPress={handlePwdUpdate} style={styles.ghostBtn}>
            <Text style={styles.ghostBtnText}>Change Password</Text>
          </Pressable>
        </View>

        {/* Expo OTA Updates Card */}
        <View style={[styles.card, isDesktopWide && styles.cardHalf]}>
          <View style={styles.otaHeader}>
            <Ionicons name="cloud-download-outline" size={20} color={COLORS.blue600} />
            <Text style={styles.cardTitle}>Over-The-Air (OTA) Updates</Text>
          </View>
          <Text style={styles.cardMeta}>
            Channel: {otaInfo.channel} • Runtime: v{otaInfo.runtimeVersion}
          </Text>
          <Text style={styles.cardMeta}>Bundle ID: {otaInfo.updateId}</Text>
          <Text style={styles.otaStatusText}>{otaInfo.statusMessage}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              onPress={handleOtaCheck}
              style={[styles.primaryBtn, { flex: 1 }]}
              disabled={checkingOta}
            >
              <Text style={styles.primaryBtnText}>
                {checkingOta ? 'Checking...' : 'Check OTA Update'}
              </Text>
            </Pressable>
            {otaInfo.updateAvailable ? (
              <Pressable onPress={handleOtaApply} style={[styles.ghostBtn, { flex: 1 }]}>
                <Text style={styles.ghostBtnText}>Install & Reload</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Session & Reset */}
        <View style={[styles.card, isDesktopWide && styles.cardHalf]}>
          <Text style={styles.cardTitle}>Portal Session</Text>
          <Pressable onPress={resetDemoData} style={styles.ghostBtn}>
            <Ionicons name="refresh-outline" size={16} color={COLORS.blue600} />
            <Text style={styles.ghostBtnText}>Restore Initial Demo Data</Text>
          </Pressable>
          <Pressable onPress={logout} style={styles.dangerBtn}>
            <Ionicons name="log-out-outline" size={16} color="#FFFFFF" />
            <Text style={styles.dangerBtnText}>Logout</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
};

export const NotificationsScreen: React.FC<{
  onOpenTask: (taskId: string) => void;
  onBack: () => void;
}> = ({ onOpenTask, onBack }) => {
  const { currentUser, notifications, markNotificationRead, markAllNotificationsRead } =
    usePortal();

  const visible = notifications.filter(
    (n) =>
      n.recipientRole === 'all' ||
      n.recipientRole === currentUser?.role ||
      n.recipientUserId === currentUser?.id
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.notifHeader}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={18} color={COLORS.text900} />
        </Pressable>
        <Text style={[styles.pageTitle, { flex: 1 }]}>Notifications</Text>
        <Pressable onPress={markAllNotificationsRead}>
          <Text style={styles.markAll}>Mark all read</Text>
        </Pressable>
      </View>

      {visible.map((n) => (
        <Pressable
          key={n.id}
          onPress={() => {
            markNotificationRead(n.id);
            if (n.taskId) onOpenTask(n.taskId);
          }}
          style={[styles.card, !n.read && styles.unreadCard]}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.cardTitle}>{n.title}</Text>
            <Text style={styles.cardMeta}>{n.createdAt}</Text>
          </View>
          <Text style={{ fontSize: 13, color: COLORS.text700 }}>{n.message}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgApp },
  content: { padding: 16, paddingBottom: 28, gap: 12 },
  contentWide: { padding: 26, maxWidth: 1120, width: '100%', alignSelf: 'center', gap: 16 },
  pageTitle: { fontSize: 21, fontWeight: '800', color: COLORS.text900 },
  grid: { gap: 12 },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 9,
  },
  unreadCard: { borderColor: COLORS.blue400, backgroundColor: '#F5F9FF' },
  cardHalf: { width: '49%' },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.blue600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  cardTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.text900 },
  cardMeta: { fontSize: 12, color: COLORS.text500 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.text700 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: COLORS.text900,
  },
  primaryBtn: {
    backgroundColor: COLORS.blue600,
    borderRadius: 11,
    paddingVertical: 11,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  ghostBtn: {
    flexDirection: 'row',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.blue600,
    borderRadius: 11,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostBtnText: { color: COLORS.blue600, fontSize: 13, fontWeight: '700' },
  dangerBtn: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: '#EF4444',
    borderRadius: 11,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  infoMsg: { fontSize: 12.5, color: COLORS.blue600, fontWeight: '600' },
  otaHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  otaStatusText: {
    fontSize: 12.5,
    color: COLORS.blue700,
    backgroundColor: COLORS.blue50,
    padding: 9,
    borderRadius: 10,
    fontWeight: '600',
  },
  notifHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markAll: { fontSize: 12.5, fontWeight: '700', color: COLORS.blue600 },
});
