import React from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/tokens';
import { usePortal } from '../store/PortalContext';
import { otaService } from '../services/otaService';

interface MobileAppShellProps {
  children: React.ReactNode;
  isSplashOrAuth?: boolean;
  statusBarDark?: boolean;
}

/**
 * Pure App Shell:
 * - Native (iOS / Android) & Mobile Web (<768px): Full-screen mobile UI matching reference screens.
 * - Desktop Web (>=768px): Renders the mobile app inside a centered Mobile Frame.
 */
export const MobileAppShell: React.FC<MobileAppShellProps> = ({
  children,
  isSplashOrAuth = false,
  statusBarDark = true,
}) => {
  const { width, height } = useWindowDimensions();
  const { toastMessage } = usePortal();

  const isDesktopWeb = Platform.OS === 'web' && width >= 768;
  void otaService.getInfo();

  if (!isDesktopWeb) {
    return (
      <View style={styles.mobileRoot}>
        {children}
        {toastMessage ? (
          <View style={styles.toast}>
            <Ionicons name="checkmark-circle" size={16} color="#4ADE80" />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        ) : null}
      </View>
    );
  }

  const targetHeight = 800;
  const targetWidth = 392;
  const scale = Math.min(1, (height - 24) / targetHeight, (width - 24) / targetWidth);

  return (
    <View style={styles.desktopShowcaseBg}>
      <View style={styles.phoneStage}>
        <View
          style={[
            styles.phoneBezel,
            {
              width: targetWidth,
              height: targetHeight,
              transform: [{ scale }],
            },
          ]}
        >
          <View style={styles.phoneScreen}>
            <View
              style={[
                styles.statusBar,
                isSplashOrAuth && !statusBarDark
                  ? styles.statusBarLight
                  : styles.statusBarDark,
                isSplashOrAuth && statusBarDark && styles.statusBarOverlay,
                { justifyContent: 'center' },
              ]}
            >
              <View style={styles.dynamicIsland} />
            </View>

            <View style={styles.phoneInner}>{children}</View>

            <View style={styles.homeIndicator} />
          </View>
        </View>
      </View>

      {toastMessage ? (
        <View style={styles.toast}>
          <Ionicons name="checkmark-circle" size={16} color="#4ADE80" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  mobileRoot: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  desktopShowcaseBg: {
    flex: 1,
    backgroundColor: '#DDE7F4',
  },
  phoneStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneBezel: {
    backgroundColor: '#131C2B',
    borderRadius: 50,
    padding: 11,
    borderWidth: 2,
    borderColor: '#334155',
    shadowColor: '#06101F',
    shadowOffset: { width: 0, height: 22 },
    shadowOpacity: 0.35,
    shadowRadius: 42,
    elevation: 18,
  },
  phoneScreen: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
    borderRadius: 40,
    overflow: 'hidden',
    position: 'relative',
  },
  statusBar: {
    height: 40,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 30,
  },
  statusBarDark: { backgroundColor: COLORS.navy900 },
  statusBarLight: { backgroundColor: '#FFFFFF' },
  statusBarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
  },
  statusTime: { fontSize: 13, fontWeight: '700' },
  dynamicIsland: {
    width: 98,
    height: 25,
    borderRadius: 999,
    backgroundColor: '#000000',
  },
  statusIcons: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  phoneInner: { flex: 1, overflow: 'hidden' },
  homeIndicator: {
    position: 'absolute',
    bottom: 6,
    alignSelf: 'center',
    width: 120,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.25)',
  },
  toast: {
    position: 'absolute',
    top: 52,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    zIndex: 999,
  },
  toastText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
});
