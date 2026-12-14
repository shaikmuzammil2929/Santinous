import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { COLORS } from '../theme/tokens';

export const SanctionsLogoMark: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Defs>
      <LinearGradient id="sTop" x1="12" y1="6" x2="52" y2="30" gradientUnits="userSpaceOnUse">
        <Stop offset="0" stopColor="#38BDF8" />
        <Stop offset="1" stopColor="#155EEF" />
      </LinearGradient>
      <LinearGradient id="sMid" x1="14" y1="22" x2="50" y2="42" gradientUnits="userSpaceOnUse">
        <Stop offset="0" stopColor="#2563EB" />
        <Stop offset="1" stopColor="#0EA5E9" />
      </LinearGradient>
      <LinearGradient id="sBot" x1="14" y1="36" x2="52" y2="58" gradientUnits="userSpaceOnUse">
        <Stop offset="0" stopColor="#1D4ED8" />
        <Stop offset="1" stopColor="#38BDF8" />
      </LinearGradient>
    </Defs>
    {/* Top geometric S ribbon */}
    <Path
      d="M32 6L52 16.5V25L32 14.5L21 20.5L38 29.5L12 16.5L32 6Z"
      fill="url(#sTop)"
    />
    {/* Middle diagonal S fold */}
    <Path
      d="M12 16.5L43 32.5L52 27.5V36.5L32 47L12 36.5V27.5L23 33.2L12 27.5V16.5Z"
      fill="url(#sMid)"
      opacity={0.95}
    />
    {/* Bottom ribbon fold */}
    <Path
      d="M52 36.5V47.5L32 58L12 47.5V39L32 49.5L43 43.5L28 35.8L52 36.5Z"
      fill="url(#sBot)"
    />
  </Svg>
);

export const SanctionsBrand: React.FC<{
  dark?: boolean;
  logoSize?: number;
  fontSize?: number;
}> = ({ dark = false, logoSize = 30, fontSize = 20 }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <SanctionsLogoMark size={logoSize} />
    <Text
      style={{
        fontSize,
        fontWeight: '800',
        letterSpacing: -0.4,
        color: dark ? COLORS.white : COLORS.text900,
      }}
    >
      Sanctions
    </Text>
  </View>
);

export const SplashWaves: React.FC = () => (
  <Svg
    width="100%"
    height="100%"
    viewBox="0 0 390 844"
    preserveAspectRatio="none"
    style={StyleSheet.absoluteFill}
  >
    <Defs>
      <LinearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#040C18" />
        <Stop offset="0.55" stopColor="#081A36" />
        <Stop offset="1" stopColor="#0C2A5A" />
      </LinearGradient>
      <LinearGradient id="wave1" x1="0" y1="0" x2="1" y2="0.4">
        <Stop offset="0" stopColor="#2563EB" />
        <Stop offset="0.6" stopColor="#1D4ED8" />
        <Stop offset="1" stopColor="#38BDF8" />
      </LinearGradient>
      <LinearGradient id="wave2" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#1E40AF" stopOpacity="0.6" />
        <Stop offset="1" stopColor="#38BDF8" stopOpacity="0.85" />
      </LinearGradient>
    </Defs>
    <Rect width="390" height="844" fill="url(#bgGrad)" />
    <Path
      d="M-40 180 C 90 120, 220 260, 420 140 L 420 0 L -40 0 Z"
      fill="#0B2247"
      opacity={0.55}
    />
    <Path
      d="M-20 620 C 90 545, 225 710, 410 620 L 410 860 L -20 860 Z"
      fill="url(#wave1)"
    />
    <Path
      d="M-20 695 C 120 630, 240 770, 410 690 L 410 860 L -20 860 Z"
      fill="url(#wave2)"
    />
    <Path
      d="M-20 755 C 110 710, 270 810, 410 745 L 410 860 L -20 860 Z"
      fill="#071833"
      opacity={0.75}
    />
  </Svg>
);

export const LoginIllustration: React.FC = () => (
  <Svg width={210} height={130} viewBox="0 0 240 148" fill="none">
    {/* Soft circular backdrop */}
    <Circle cx="120" cy="76" r="56" fill="#E8F1FF" />
    {/* Decorative leaves */}
    <Path d="M188 112 C188 94, 204 82, 210 72 C202 88, 198 102, 196 112 Z" fill="#93C5FD" />
    <Path d="M196 112 C198 98, 212 92, 222 88 C212 100, 206 106, 202 112 Z" fill="#3B82F6" />
    {/* Laptop screen */}
    <Rect x="62" y="28" width="116" height="76" rx="8" fill="#1E3A8A" />
    <Rect x="68" y="34" width="104" height="64" rx="4" fill="#FFFFFF" />
    {/* Checklist rows */}
    <Rect x="78" y="44" width="12" height="12" rx="3" fill="#2563EB" />
    <Path d="M81 50L83.5 52.5L87.5 47.5" stroke="#FFF" strokeWidth="1.8" strokeLinecap="round" />
    <Rect x="96" y="47" width="60" height="6" rx="3" fill="#CBD5E1" />

    <Rect x="78" y="62" width="12" height="12" rx="3" fill="#2563EB" />
    <Path d="M81 68L83.5 70.5L87.5 65.5" stroke="#FFF" strokeWidth="1.8" strokeLinecap="round" />
    <Rect x="96" y="65" width="48" height="6" rx="3" fill="#CBD5E1" />

    <Rect x="78" y="80" width="12" height="12" rx="3" fill="#DBEAFE" />
    <Path d="M81 86L83.5 88.5L87.5 83.5" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" />
    <Rect x="96" y="83" width="54" height="6" rx="3" fill="#E2E8F0" />

    {/* Laptop base */}
    <Path d="M44 106H196L186 116H54L44 106Z" fill="#1D4ED8" />
    <Rect x="104" y="106" width="32" height="4" rx="2" fill="#93C5FD" />
  </Svg>
);

export interface DonutSlice {
  label: string;
  count: number;
  color: string;
}

export const TaskDonutChart: React.FC<{
  slices: DonutSlice[];
  total: number;
  size?: number;
}> = ({ slices, total, size = 132 }) => {
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const safeTotal = total > 0 ? total : 1;

  let cumulative = 0;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#EEF2F6"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <G rotation="-90" origin={`${center}, ${center}`}>
          {slices.map((slice) => {
            if (slice.count <= 0) return null;
            const fraction = slice.count / safeTotal;
            const dash = fraction * circumference;
            const gap = circumference - dash;
            const offset = -cumulative * circumference;
            cumulative += fraction;

            return (
              <Circle
                key={slice.label}
                cx={center}
                cy={center}
                r={radius}
                stroke={slice.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${Math.max(dash - 1.5, 0)} ${gap + 1.5}`}
                strokeDashoffset={offset}
                strokeLinecap="butt"
                fill="none"
              />
            );
          })}
        </G>
      </Svg>
      <View style={styles.donutCenter}>
        <Text style={styles.donutCount}>{total}</Text>
        <Text style={styles.donutLabel}>Tasks</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutCount: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text900,
    lineHeight: 26,
  },
  donutLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.text500,
  },
});
