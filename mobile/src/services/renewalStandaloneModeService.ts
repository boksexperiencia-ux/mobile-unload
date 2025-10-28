import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  STANDALONE_MODE: 'standalone_mode_enabled',
  STORAGE_STATS: 'storage_stats',
  RENEWALS_CACHE: 'renewals_cache',
};

export const enableStandaloneMode = async (enabled: boolean): Promise<{ success: boolean; error?: string }> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.STANDALONE_MODE, JSON.stringify(enabled));
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to update standalone mode' };
  }
};

export const isStandaloneModeEnabled = async (): Promise<{ success: boolean; data?: boolean; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.STANDALONE_MODE);
    const enabled = stored ? JSON.parse(stored) : false;
    return { success: true, data: enabled };
  } catch (error) {
    return { success: false, error: 'Failed to check standalone mode' };
  }
};

export const getStorageStats = async (): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    // Calculate storage usage for renewals and related data
    const renewalsData = await AsyncStorage.getItem('renewals');
    const alertsData = await AsyncStorage.getItem('renewal_alerts');
    
    const renewalsSize = renewalsData ? new Blob([renewalsData]).size : 0;
    const alertsSize = alertsData ? new Blob([alertsData]).size : 0;
    
    const stats = {
      totalSize: renewalsSize + alertsSize,
      renewalsSize,
      alertsSize,
      itemCount: renewalsData ? JSON.parse(renewalsData).length : 0,
      lastUpdated: new Date().toISOString(),
    };
    
    return { success: true, data: stats };
  } catch (error) {
    return { success: false, error: 'Failed to get storage stats' };
  }
};

export const clearLocalRenewalsCache = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    await AsyncStorage.multiRemove([
      'renewals',
      'renewal_alerts',
      STORAGE_KEYS.RENEWALS_CACHE,
    ]);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to clear renewals cache' };
  }
};

export const exportRenewalsData = async (): Promise<{ success: boolean; data?: string; error?: string }> => {
  try {
    const renewalsData = await AsyncStorage.getItem('renewals');
    const alertsData = await AsyncStorage.getItem('renewal_alerts');
    
    const exportData = {
      renewals: renewalsData ? JSON.parse(renewalsData) : [],
      alerts: alertsData ? JSON.parse(alertsData) : [],
      exportedAt: new Date().toISOString(),
    };
    
    return { success: true, data: JSON.stringify(exportData, null, 2) };
  } catch (error) {
    return { success: false, error: 'Failed to export renewals data' };
  }
};

export const importRenewalsData = async (data: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const importData = JSON.parse(data);
    
    if (importData.renewals) {
      await AsyncStorage.setItem('renewals', JSON.stringify(importData.renewals));
    }
    
    if (importData.alerts) {
      await AsyncStorage.setItem('renewal_alerts', JSON.stringify(importData.alerts));
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to import renewals data' };
  }
};