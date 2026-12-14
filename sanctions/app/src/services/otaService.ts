import { Platform } from 'react-native';
import * as Updates from 'expo-updates';

export interface OtaStatusInfo {
  isEnabled: boolean;
  channel: string;
  runtimeVersion: string;
  updateId: string;
  createdAt: string;
  isEmergencyLaunch: boolean;
  lastCheckedAt: string | null;
  statusMessage: string;
  updateAvailable: boolean;
}

class OtaUpdateService {
  private lastCheckedAt: string | null = null;
  private statusMessage = 'Running latest bundle';
  private updateAvailable = false;

  getInfo(): OtaStatusInfo {
    const isNativeEnabled = Platform.OS !== 'web' && Updates.isEnabled;
    return {
      isEnabled: isNativeEnabled,
      channel: Updates.channel || 'production',
      runtimeVersion:
        typeof Updates.runtimeVersion === 'string' && Updates.runtimeVersion
          ? Updates.runtimeVersion
          : '1.0.0',
      updateId: Updates.updateId || 'embedded-1.0.0-ota',
      createdAt: Updates.createdAt ? Updates.createdAt.toISOString() : new Date().toISOString(),
      isEmergencyLaunch: Boolean(Updates.isEmergencyLaunch),
      lastCheckedAt: this.lastCheckedAt,
      statusMessage: this.statusMessage,
      updateAvailable: this.updateAvailable,
    };
  }

  async checkForUpdates(): Promise<{ available: boolean; message: string }> {
    this.lastCheckedAt = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (Platform.OS === 'web' || !Updates.isEnabled) {
      // On Web or Expo Go dev mode, provide graceful OTA check simulation
      this.updateAvailable = false;
      this.statusMessage =
        Platform.OS === 'web'
          ? 'Web bundle is live (OTA applies automatically on native iOS/Android builds)'
          : 'Expo Go / Dev client active — EAS OTA enabled on standalone builds';
      return { available: false, message: this.statusMessage };
    }

    try {
      const check = await Updates.checkForUpdateAsync();
      this.updateAvailable = check.isAvailable;
      this.statusMessage = check.isAvailable
        ? 'New Over-The-Air update is ready to install!'
        : 'You are on the latest OTA release.';
      return { available: check.isAvailable, message: this.statusMessage };
    } catch (error) {
      this.statusMessage = 'Could not reach EAS Update server (offline or unconfigured projectId).';
      return { available: false, message: this.statusMessage };
    }
  }

  async fetchAndApplyUpdate(): Promise<{ applied: boolean; message: string }> {
    if (Platform.OS === 'web' || !Updates.isEnabled) {
      return {
        applied: false,
        message: 'OTA binary reload is active on compiled iOS/Android builds via expo-updates.',
      };
    }

    try {
      const fetchResult = await Updates.fetchUpdateAsync();
      if (fetchResult.isNew) {
        this.statusMessage = 'Update downloaded. Reloading app...';
        await Updates.reloadAsync();
        return { applied: true, message: 'Reloaded with new OTA bundle.' };
      }
      return { applied: false, message: 'No new OTA update downloaded.' };
    } catch (error) {
      return { applied: false, message: 'Failed to download OTA update.' };
    }
  }
}

export const otaService = new OtaUpdateService();
