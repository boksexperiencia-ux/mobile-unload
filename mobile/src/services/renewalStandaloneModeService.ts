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

// Alias for disabling standalone mode
export const disableStandaloneMode = async (): Promise<{ success: boolean; error?: string }> => {
  return enableStandaloneMode(false);
};

// Save renewals locally
export const saveRenewalsLocally = async (renewals: any[]): Promise<{ success: boolean; error?: string }> => {
  try {
    await AsyncStorage.setItem('renewals', JSON.stringify(renewals));
    await AsyncStorage.setItem(STORAGE_KEYS.RENEWALS_CACHE, JSON.stringify({
      data: renewals,
      cachedAt: new Date().toISOString(),
    }));

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to save renewals locally' };
  }
};

// Export renewals as JSON
export const exportRenewalsAsJSON = async (): Promise<{ success: boolean; data?: string; error?: string }> => {
  try {
    const renewalsData = await AsyncStorage.getItem('renewals');
    const renewals = renewalsData ? JSON.parse(renewalsData) : [];

    const exportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      count: renewals.length,
      renewals,
    };

    return { success: true, data: JSON.stringify(exportData, null, 2) };
  } catch (error) {
    return { success: false, error: 'Failed to export renewals as JSON' };
  }
};

// Export renewals as CSV
export const exportRenewalsAsCSV = async (): Promise<{ success: boolean; data?: string; error?: string }> => {
  try {
    const renewalsData = await AsyncStorage.getItem('renewals');
    const renewals = renewalsData ? JSON.parse(renewalsData) : [];

    if (renewals.length === 0) {
      return { success: true, data: 'No renewals to export' };
    }

    // CSV Header
    const headers = ['ID', 'Name', 'Amount', 'Frequency', 'Category', 'Next Billing Date', 'Status'];
    let csv = headers.join(',') + '\n';

    // CSV Rows
    renewals.forEach((renewal: any) => {
      const row = [
        renewal.id || '',
        `"${renewal.name || ''}"`, // Quote to handle commas in name
        renewal.amount || '0',
        renewal.frequency || '',
        renewal.category || '',
        renewal.nextBillingDate || '',
        renewal.status || 'active',
      ];
      csv += row.join(',') + '\n';
    });

    return { success: true, data: csv };
  } catch (error) {
    return { success: false, error: 'Failed to export renewals as CSV' };
  }
};

// Import renewals from JSON
export const importRenewalsFromJSON = async (jsonData: string): Promise<{ success: boolean; data?: number; error?: string }> => {
  try {
    const importData = JSON.parse(jsonData);

    // Validate structure
    if (!importData.renewals || !Array.isArray(importData.renewals)) {
      return { success: false, error: 'Invalid JSON format: missing renewals array' };
    }

    // Save to storage
    await AsyncStorage.setItem('renewals', JSON.stringify(importData.renewals));

    return { success: true, data: importData.renewals.length };
  } catch (error) {
    return { success: false, error: 'Failed to import renewals from JSON: Invalid format' };
  }
};

// Import renewals from CSV
export const importRenewalsFromCSV = async (csvData: string): Promise<{ success: boolean; data?: number; error?: string }> => {
  try {
    const lines = csvData.trim().split('\n');

    if (lines.length < 2) {
      return { success: false, error: 'CSV file is empty or has no data rows' };
    }

    // Skip header row
    const dataLines = lines.slice(1);
    const renewals: any[] = [];

    dataLines.forEach((line, index) => {
      // Simple CSV parsing (doesn't handle complex cases with quoted commas)
      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));

      if (values.length >= 7) {
        renewals.push({
          id: values[0] || `imported_${Date.now()}_${index}`,
          name: values[1],
          amount: parseFloat(values[2]) || 0,
          frequency: values[3],
          category: values[4],
          nextBillingDate: values[5],
          status: values[6] || 'active',
        });
      }
    });

    if (renewals.length === 0) {
      return { success: false, error: 'No valid renewal data found in CSV' };
    }

    // Merge with existing renewals
    const existingData = await AsyncStorage.getItem('renewals');
    const existingRenewals = existingData ? JSON.parse(existingData) : [];
    const mergedRenewals = [...existingRenewals, ...renewals];

    await AsyncStorage.setItem('renewals', JSON.stringify(mergedRenewals));

    return { success: true, data: renewals.length };
  } catch (error) {
    return { success: false, error: 'Failed to import renewals from CSV: Invalid format' };
  }
};