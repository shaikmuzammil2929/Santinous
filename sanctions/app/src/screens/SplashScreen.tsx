import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SanctionsLogoMark, SplashWaves } from '../components/SanctionsArtwork';

export const SplashScreen: React.FC<{ onSkip: () => void }> = ({ onSkip }) => {
  return (
    <Pressable onPress={onSkip} style={styles.container}>
      <SplashWaves />
      <View style={styles.center}>
        <View style={styles.logoGlow}>
          <SanctionsLogoMark size={78} />
        </View>
        <Text style={styles.title}>Sanctions</Text>
        <Text style={styles.tagline}>Work • Assign • Review • Approve</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#06101F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 42,
  },
  logoGlow: {
    marginBottom: 14,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.6,
  },
  tagline: {
    marginTop: 8,
    fontSize: 13.5,
    fontWeight: '500',
    color: '#CBD5E1',
    letterSpacing: 0.2,
  },
});
