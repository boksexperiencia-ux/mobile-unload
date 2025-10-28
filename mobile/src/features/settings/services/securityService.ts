import AsyncStorage from '@react-native-async-storage/async-storage';
import { SecuritySettings, ActiveSession, TrustedDevice } from '../../../types/settings';

const STORAGE_KEYS = {
  SECURITY_SETTINGS: 'security_settings',
  ACTIVE_SESSIONS: 'active_sessions',
  TRUSTED_DEVICES: 'trusted_devices',
};

// Mock data for development
const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
  twoFactorEnabled: false,
  biometricEnabled: true,
  loginAlerts: true,
  unusualActivityAlert: true,
  sessionTimeout: 30, // minutes
};

const MOCK_ACTIVE_SESSIONS: ActiveSession[] = [
  {
    id: 'session_1',
    deviceName: 'iPhone 14 Pro',
    deviceType: 'mobile',
    estimatedLocation: 'New York, NY',
    lastActive: new Date().toISOString(),
    isCurrent: true,
  },
  {
    id: 'session_2',
    deviceName: 'MacBook Pro',
    deviceType: 'desktop',
    estimatedLocation: 'New York, NY',
    lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    isCurrent: false,
  },
];

const MOCK_TRUSTED_DEVICES: TrustedDevice[] = [
  {
    id: 'device_1',
    deviceName: 'iPhone 14 Pro',
    deviceType: 'mobile',
    addedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
    lastUsed: new Date().toISOString(),
  },
];

export const getSecuritySettings = async (): Promise<{ success: boolean; data?: SecuritySettings; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.SECURITY_SETTINGS);
    const settings = stored ? JSON.parse(stored) : DEFAULT_SECURITY_SETTINGS;
    
    // Save default if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEYS.SECURITY_SETTINGS, JSON.stringify(DEFAULT_SECURITY_SETTINGS));
    }
    
    return { success: true, data: settings };
  } catch (error) {
    return { success: false, error: 'Failed to load security settings' };
  }
};

export const getActiveSessions = async (): Promise<{ success: boolean; data?: ActiveSession[]; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_SESSIONS);
    const sessions = stored ? JSON.parse(stored) : MOCK_ACTIVE_SESSIONS;
    
    // Save default if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_SESSIONS, JSON.stringify(MOCK_ACTIVE_SESSIONS));
    }
    
    return { success: true, data: sessions };
  } catch (error) {
    return { success: false, error: 'Failed to load active sessions' };
  }
};

export const closeSession = async (sessionId: string): Promise<{ success: boolean; data?: ActiveSession[]; error?: string }> => {
  try {
    const sessionsResult = await getActiveSessions();
    if (!sessionsResult.success || !sessionsResult.data) {
      return { success: false, error: 'Failed to load sessions' };
    }
    
    const sessions = sessionsResult.data.filter(session => session.id !== sessionId);
    await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_SESSIONS, JSON.stringify(sessions));
    
    return { success: true, data: sessions };
  } catch (error) {
    return { success: false, error: 'Failed to close session' };
  }
};

export const closeAllOtherSessions = async (): Promise<{ success: boolean; data?: ActiveSession[]; error?: string }> => {
  try {
    const sessionsResult = await getActiveSessions();
    if (!sessionsResult.success || !sessionsResult.data) {
      return { success: false, error: 'Failed to load sessions' };
    }
    
    const currentSession = sessionsResult.data.find(session => session.isCurrent);
    const sessions = currentSession ? [currentSession] : [];
    
    await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_SESSIONS, JSON.stringify(sessions));
    
    return { success: true, data: sessions };
  } catch (error) {
    return { success: false, error: 'Failed to close sessions' };
  }
};

export const getTrustedDevices = async (): Promise<{ success: boolean; data?: TrustedDevice[]; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.TRUSTED_DEVICES);
    const devices = stored ? JSON.parse(stored) : MOCK_TRUSTED_DEVICES;
    
    // Save default if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEYS.TRUSTED_DEVICES, JSON.stringify(MOCK_TRUSTED_DEVICES));
    }
    
    return { success: true, data: devices };
  } catch (error) {
    return { success: false, error: 'Failed to load trusted devices' };
  }
};

export const removeTrustedDevice = async (deviceId: string): Promise<{ success: boolean; data?: TrustedDevice[]; error?: string }> => {
  try {
    const devicesResult = await getTrustedDevices();
    if (!devicesResult.success || !devicesResult.data) {
      return { success: false, error: 'Failed to load devices' };
    }
    
    const devices = devicesResult.data.filter(device => device.id !== deviceId);
    await AsyncStorage.setItem(STORAGE_KEYS.TRUSTED_DEVICES, JSON.stringify(devices));
    
    return { success: true, data: devices };
  } catch (error) {
    return { success: false, error: 'Failed to remove device' };
  }
};