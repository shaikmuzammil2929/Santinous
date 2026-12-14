import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LoginIllustration, SanctionsBrand } from '../components/SanctionsArtwork';
import { usePortal } from '../store/PortalContext';
import { COLORS } from '../theme/tokens';
import { UserRole } from '../types/portal';

const ROLE_CARDS: {
  role: UserRole;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  demoId: string;
}[] = [
  {
    role: 'admin',
    title: 'Admin Portal',
    subtitle: 'Manage customers, employees, tasks & reports',
    icon: 'ribbon-outline',
    demoId: 'admin@sanctions.app',
  },
  {
    role: 'employee',
    title: 'Employee Login',
    subtitle: 'View assigned tasks, scope of work & submit',
    icon: 'person-outline',
    demoId: 'arjun.sharma@codtech.in',
  },
  {
    role: 'customer',
    title: 'Customer Login',
    subtitle: 'Review submitted work & share feedback',
    icon: 'people-outline',
    demoId: 'aarav@apexretail.com',
  },
];

export const LoginScreen: React.FC = () => {
  const { login, resetPassword } = usePortal();

  // null = Step 1 (3 stacked role buttons); UserRole = Step 2 (dedicated role login form)
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetId, setResetId] = useState('');
  const [resetNewPwd, setResetNewPwd] = useState('');
  const [resetFeedback, setResetFeedback] = useState<string | null>(null);

  const openRoleLogin = (role: UserRole) => {
    setSelectedRole(role);
    setIdentifier('');
    setPassword('');
    setShowPwd(false);
    setError(null);
  };

  const handleLogin = () => {
    if (!selectedRole) return;
    if (!identifier.trim() || !password) {
      setError('Please enter your email/mobile and password.');
      return;
    }
    const res = login(selectedRole, identifier, password);
    if (!res.ok) {
      setError(res.error || 'Invalid credentials');
    } else {
      setError(null);
    }
  };

  const handleReset = () => {
    if (!resetId.trim() || resetNewPwd.length < 6) {
      setResetFeedback('Enter a valid email/mobile and a password of at least 6 characters.');
      return;
    }
    const res = resetPassword(resetId, resetNewPwd);
    setResetFeedback(res.message);
    if (res.ok) {
      setTimeout(() => {
        setForgotOpen(false);
        setResetFeedback(null);
      }, 900);
    }
  };

  const activeCard = ROLE_CARDS.find((c) => c.role === selectedRole);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.mobileWrap}>
        <View style={styles.logoWrap}>
          <SanctionsBrand logoSize={34} fontSize={24} />
        </View>

        <View style={styles.illustrationWrap}>
          <LoginIllustration />
        </View>

        {!selectedRole ? (
          /* STEP 1: Three stacked buttons one by one */
          <View style={styles.roleStack}>
            <Text style={styles.heading}>Select Your Portal</Text>
            <Text style={styles.subHint}>
              Admin creates Customer & Employee login credentials
            </Text>

            {ROLE_CARDS.map((card, index) => (
              <Pressable
                key={card.role}
                onPress={() => openRoleLogin(card.role)}
                style={[styles.portalBtn, index === 0 && styles.portalBtnPrimary]}
              >
                <View
                  style={[
                    styles.portalIconBox,
                    index === 0 && styles.portalIconBoxPrimary,
                  ]}
                >
                  <Ionicons
                    name={card.icon}
                    size={21}
                    color={index === 0 ? '#FFFFFF' : COLORS.blue600}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.portalBtnTitle,
                      index === 0 && { color: '#FFFFFF' },
                    ]}
                  >
                    {card.title}
                  </Text>
                  <Text
                    style={[
                      styles.portalBtnSub,
                      index === 0 && { color: '#DBEAFE' },
                    ]}
                  >
                    {card.subtitle}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={index === 0 ? '#FFFFFF' : COLORS.text400}
                />
              </Pressable>
            ))}
          </View>
        ) : (
          /* STEP 2: Dedicated Role Login Page */
          <View style={styles.formWrap}>
            <View style={styles.formTopRow}>
              <Pressable onPress={() => setSelectedRole(null)} style={styles.backPill}>
                <Ionicons name="arrow-back" size={16} color={COLORS.text700} />
                <Text style={styles.backText}>Back</Text>
              </Pressable>
              <View style={styles.roleTag}>
                <Ionicons
                  name={activeCard?.icon || 'person-outline'}
                  size={14}
                  color={COLORS.blue600}
                />
                <Text style={styles.roleTagText}>{activeCard?.title}</Text>
              </View>
            </View>

            <Text style={styles.heading}>{activeCard?.title}</Text>
            <Text style={styles.subHint}>
              {selectedRole === 'admin'
                ? 'Sign in to manage customers, employees & projects'
                : 'Enter credentials created by your Admin'}
            </Text>

            <View style={styles.inputBox}>
              <Ionicons name="mail-outline" size={18} color={COLORS.text400} />
              <TextInput
                value={identifier}
                onChangeText={setIdentifier}
                placeholder="Email / Mobile Number"
                placeholderTextColor={COLORS.text400}
                autoCapitalize="none"
                style={styles.input}
              />
            </View>

            <View style={styles.inputBox}>
              <Ionicons name="lock-closed-outline" size={18} color={COLORS.text400} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                placeholderTextColor={COLORS.text400}
                secureTextEntry={!showPwd}
                style={styles.input}
              />
              <Pressable onPress={() => setShowPwd((v) => !v)} hitSlop={8}>
                <Ionicons
                  name={showPwd ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={COLORS.text400}
                />
              </Pressable>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={15} color="#DC2626" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable onPress={handleLogin} style={styles.loginBtn}>
              <Text style={styles.loginBtnText}>Login</Text>
            </Pressable>

            <Pressable onPress={() => setForgotOpen(true)} style={styles.forgotWrap}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                if (activeCard) {
                  setIdentifier(activeCard.demoId);
                  setPassword('password123');
                  setError(null);
                }
              }}
              style={styles.demoHint}
            >
              <Text style={styles.demoHintText}>
                Tap to fill demo: {activeCard?.demoId} / password123
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      <Modal visible={forgotOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reset Password</Text>
              <Pressable onPress={() => setForgotOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.text500} />
              </Pressable>
            </View>
            <Text style={styles.modalSubtitle}>
              Enter your registered email or mobile number and choose a new password.
            </Text>
            <View style={styles.inputBox}>
              <Ionicons name="mail-outline" size={18} color={COLORS.text400} />
              <TextInput
                value={resetId}
                onChangeText={setResetId}
                placeholder="Email or Mobile Number"
                placeholderTextColor={COLORS.text400}
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
            <View style={styles.inputBox}>
              <Ionicons name="key-outline" size={18} color={COLORS.text400} />
              <TextInput
                value={resetNewPwd}
                onChangeText={setResetNewPwd}
                placeholder="New Password (min 6 chars)"
                placeholderTextColor={COLORS.text400}
                secureTextEntry
                style={styles.input}
              />
            </View>
            {resetFeedback ? <Text style={styles.resetMsg}>{resetFeedback}</Text> : null}
            <Pressable onPress={handleReset} style={styles.loginBtn}>
              <Text style={styles.loginBtnText}>Update Password</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 20,
  },
  mobileWrap: {
    width: '100%',
    alignItems: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 4,
  },
  illustrationWrap: {
    alignItems: 'center',
    marginVertical: 4,
  },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text900,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subHint: {
    fontSize: 12,
    color: COLORS.text500,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 14,
  },
  roleStack: {
    width: '100%',
    gap: 10,
  },
  portalBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  portalBtnPrimary: {
    backgroundColor: COLORS.blue600,
    borderColor: COLORS.blue600,
    shadowColor: COLORS.blue600,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  portalIconBox: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalIconBoxPrimary: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  portalBtnTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text900,
  },
  portalBtnSub: {
    fontSize: 11.5,
    color: COLORS.text500,
    marginTop: 2,
  },
  formWrap: {
    width: '100%',
  },
  formTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  backText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text700,
  },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.blue50,
  },
  roleTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.blue600,
  },
  inputBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text900,
  },
  errorBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 12.5,
    color: '#B91C1C',
    fontWeight: '600',
    flex: 1,
  },
  loginBtn: {
    width: '100%',
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.blue600,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  forgotWrap: {
    marginTop: 12,
    alignItems: 'center',
  },
  forgotText: {
    color: COLORS.blue600,
    fontSize: 13.5,
    fontWeight: '700',
  },
  demoHint: {
    marginTop: 12,
    backgroundColor: COLORS.blue50,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    width: '100%',
  },
  demoHintText: {
    fontSize: 11.5,
    color: COLORS.blue700,
    textAlign: 'center',
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 16, 31, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text900,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.text500,
    marginBottom: 14,
    lineHeight: 19,
  },
  resetMsg: {
    fontSize: 12.5,
    color: COLORS.blue600,
    fontWeight: '600',
    marginBottom: 8,
  },
});
