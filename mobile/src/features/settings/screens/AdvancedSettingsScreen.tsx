import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppSettings } from '../types/settings';
import { useI18n } from '@/i18n/hooks';

interface AdvancedSettingsScreenProps {
  userId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface SettingsSectionProps {
  title: string;
  icon: string;
  description: string;
  onPress: () => void;
  badge?: string;
  isEnabled?: boolean;
  onToggle?: (enabled: boolean) => void;
}

const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  icon,
  description,
  onPress,
  badge,
  isEnabled,
  onToggle,
}) => {
  return (
    <TouchableOpacity style={styles.settingsSection} onPress={onPress}>
      <View style={styles.sectionIcon}>
        <Ionicons name={icon as any} size={24} color="#2196F3" />
      </View>

      <View style={styles.sectionContent}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.sectionDescription}>{description}</Text>
      </View>

      <View style={styles.sectionActions}>
        {onToggle && (
          <Switch
            value={isEnabled}
            onValueChange={onToggle}
            trackColor={{ false: '#ccc', true: '#2196F3' }}
            thumbColor={isEnabled ? '#fff' : '#f4f3f4'}
          />
        )}
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      </View>
    </TouchableOpacity>
  );
};

export const AdvancedSettingsScreen: React.FC<AdvancedSettingsScreenProps> = ({
  userId,
  onNavigate,
}) => {
  const { t } = useI18n();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      // Load user settings from API
      // For now, we'll use mock data
      const mockSettings: AppSettings = {
        id: '1',
        userId,
        familyId: 'family-1',
        theme: {
          mode: 'auto',
          primaryColor: '#2196F3',
          accentColor: '#FF9800',
          fontFamily: 'System',
          fontSize: 'medium',
          compactMode: false,
          familyTheme: true,
          corporateTheme: false,
        },
        notifications: {
          enabled: true,
          pushNotifications: true,
          emailNotifications: false,
          smsNotifications: false,
          inAppNotifications: true,
          sound: true,
          vibration: true,
          quietHours: {
            enabled: true,
            startTime: '22:00',
            endTime: '07:00',
          },
          categories: {
            missions: true,
            calendar: true,
            chat: true,
            budget: true,
            health: true,
            family: true,
            achievements: true,
            reminders: true,
            system: false,
          },
          frequency: {
            immediate: true,
            daily: false,
            weekly: false,
          },
        },
        privacy: {
          profileVisibility: 'family',
          activitySharing: true,
          locationSharing: false,
          dataCollection: true,
          analytics: true,
          crashReporting: true,
          personalizedAds: false,
          thirdPartySharing: false,
          dataRetention: '2years',
          downloadData: false,
          deleteAccount: false,
        },
        accessibility: {
          screenReader: false,
          highContrast: false,
          largeText: false,
          boldText: false,
          reduceMotion: false,
          voiceOver: false,
          hapticFeedback: true,
          colorBlindSupport: 'none',
          keyboardNavigation: false,
          focusIndicators: true,
          alternativeText: true,
          captionsEnabled: false,
        },
        parental: {
          enabled: false,
          childProfiles: [],
          contentFiltering: {
            enabled: false,
            level: 'moderate',
            blockedCategories: [],
            allowedDomains: [],
            blockedDomains: [],
          },
          timeRestrictions: {
            enabled: false,
            dailyLimit: 120,
            bedtime: '21:00',
            wakeTime: '07:00',
            weekendDifferent: false,
          },
          appRestrictions: {
            enabled: false,
            allowedApps: [],
            blockedApps: [],
            requireApproval: false,
          },
          spendingLimits: {
            enabled: false,
            dailyLimit: 10,
            weeklyLimit: 50,
            monthlyLimit: 200,
            requireApproval: true,
            approvalAmount: 5,
          },
          monitoring: {
            activityReports: false,
            locationTracking: false,
            screenTimeReports: false,
            appUsageReports: false,
          },
        },
        security: {
          twoFactorAuth: false,
          biometricAuth: true,
          pinCode: false,
          autoLock: true,
          autoLockTime: 5,
          sessionTimeout: 30,
          deviceTrust: true,
          loginAlerts: true,
          suspiciousActivityAlerts: true,
          dataEncryption: true,
          secureBackup: true,
          trustedDevices: [],
          loginHistory: [],
        },
        language: {
          primary: 'en',
          region: 'US',
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12h',
          currency: 'USD',
          numberFormat: 'US',
          rtlSupport: false,
          autoDetect: true,
          translationEnabled: false,
        },
        sync: {
          enabled: true,
          autoSync: true,
          syncFrequency: 'realtime',
          wifiOnly: false,
          backgroundSync: true,
          conflictResolution: 'server',
          syncCategories: {
            missions: true,
            calendar: true,
            chat: true,
            budget: true,
            health: true,
            family: true,
            settings: true,
          },
          offlineMode: true,
          storageLimit: 500,
          autoCleanup: true,
          cleanupDays: 30,
        },
        updatedAt: new Date(),
      };

      setSettings(mockSettings);
    } catch (error) {
      console.error('Error loading settings:', error);
      Alert.alert(t('common:errors.title', 'Error'), t('settings:advanced.loadingError', 'Failed to load settings'));
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSetting = async (category: string, setting: string, value: boolean) => {
    if (!settings) return;

    try {
      // Update settings locally
      const categorySettings = settings[category as keyof AppSettings];
      const updatedSettings = {
        ...settings,
        [category]: {
          ...(typeof categorySettings === 'object' && categorySettings !== null ? categorySettings : {}),
          [setting]: value,
        },
      };
      setSettings(updatedSettings);

      // Update settings on server
      // await SettingsApi.updateSettings(userId, category, { [setting]: value });
    } catch (error) {
      console.error('Error updating setting:', error);
      Alert.alert(t('common:errors.title', 'Error'), t('settings:advanced.messages.updateError', 'Failed to update setting'));
    }
  };

  const getNotificationBadge = () => {
    if (!settings) return undefined;
    const enabledCount = Object.values(settings.notifications.categories).filter(Boolean).length;
    return `${enabledCount}/9`;
  };

  const getAccessibilityBadge = () => {
    if (!settings) return undefined;
    const enabledFeatures = Object.values(settings.accessibility).filter(Boolean).length;
    return enabledFeatures > 0 ? `${enabledFeatures} enabled` : undefined;
  };

  const getSecurityBadge = () => {
    if (!settings) return undefined;
    const securityFeatures = [
      settings.security.twoFactorAuth,
      settings.security.biometricAuth,
      settings.security.pinCode,
      settings.security.dataEncryption,
    ].filter(Boolean).length;
    return `${securityFeatures}/4`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          {t('settings:advanced.loading', 'Loading settings...')}
        </Text>
      </View>
    );
  }

  if (!settings) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          {t('settings:advanced.loadingError', 'Failed to load settings')}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Appearance & Theme */}
      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>
          {t('settings:advanced.appearancePersonalization.title', 'Appearance & Personalization')}
        </Text>

        <SettingsSection
          title={t('settings:advanced.appearancePersonalization.themeDisplay.title', 'Theme & Display')}
          icon="color-palette"
          description={t('settings:advanced.appearancePersonalization.themeDisplay.description', 'Customize colors, fonts, and visual appearance')}
          onPress={() => onNavigate('ThemeSettings')}
          badge={settings.theme.mode}
        />

        <SettingsSection
          title={t('settings:advanced.appearancePersonalization.familyTheme.title', 'Family Theme')}
          icon="people"
          description={t('settings:advanced.appearancePersonalization.familyTheme.description', 'Use shared family theme and customizations')}
          onPress={() => onNavigate('FamilyThemeSettings')}
          isEnabled={settings.theme.familyTheme}
          onToggle={(value) => handleToggleSetting('theme', 'familyTheme', value)}
        />

        <SettingsSection
          title={t('settings:advanced.appearancePersonalization.corporateTheme.title', 'Corporate Theme')}
          icon="business"
          description={t('settings:advanced.appearancePersonalization.corporateTheme.description', 'Apply corporate branding and theme')}
          onPress={() => onNavigate('CorporateThemeSettings')}
          isEnabled={settings.theme.corporateTheme}
          onToggle={(value) => handleToggleSetting('theme', 'corporateTheme', value)}
        />
      </View>

      {/* Notifications */}
      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>
          {t('settings:advanced.notificationsAlerts.title', 'Notifications & Alerts')}
        </Text>

        <SettingsSection
          title={t('settings:advanced.notificationsAlerts.notificationPreferences.title', 'Notification Preferences')}
          icon="notifications"
          description={t('settings:advanced.notificationsAlerts.notificationPreferences.description', 'Manage push notifications, sounds, and timing')}
          onPress={() => onNavigate('NotificationSettings')}
          badge={getNotificationBadge()}
          isEnabled={settings.notifications.enabled}
          onToggle={(value) => handleToggleSetting('notifications', 'enabled', value)}
        />

        <SettingsSection
          title={t('settings:advanced.notificationsAlerts.quietHours.title', 'Quiet Hours')}
          icon="moon"
          description={t('settings:advanced.notificationsAlerts.quietHours.description', 'Set do not disturb schedule')}
          onPress={() => onNavigate('QuietHoursSettings')}
          badge={settings.notifications.quietHours.enabled ? t('settings:advanced.notificationsAlerts.quietHours.badgeOn', 'On') : t('settings:advanced.notificationsAlerts.quietHours.badgeOff', 'Off')}
        />
      </View>

      {/* Privacy & Security */}
      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>
          {t('settings:advanced.privacySecurity.title', 'Privacy & Security')}
        </Text>

        <SettingsSection
          title={t('settings:advanced.privacySecurity.privacyControls.title', 'Privacy Controls')}
          icon="shield-checkmark"
          description={t('settings:advanced.privacySecurity.privacyControls.description', 'Manage data sharing and visibility settings')}
          onPress={() => onNavigate('PrivacySettings')}
          badge={settings.privacy.profileVisibility}
        />

        <SettingsSection
          title={t('settings:advanced.privacySecurity.securitySettings.title', 'Security Settings')}
          icon="lock-closed"
          description={t('settings:advanced.privacySecurity.securitySettings.description', 'Two-factor auth, biometrics, and device security')}
          onPress={() => onNavigate('SecuritySettings')}
          badge={getSecurityBadge()}
        />

        <SettingsSection
          title={t('settings:advanced.privacySecurity.parentalControls.title', 'Parental Controls')}
          icon="people-circle"
          description={t('settings:advanced.privacySecurity.parentalControls.description', 'Child safety features and content filtering')}
          onPress={() => onNavigate('ParentalControlSettings')}
          badge={settings.parental.enabled ? t('settings:advanced.privacySecurity.parentalControls.badgeActive', 'Active') : t('settings:advanced.privacySecurity.parentalControls.badgeOff', 'Off')}
          isEnabled={settings.parental.enabled}
          onToggle={(value) => handleToggleSetting('parental', 'enabled', value)}
        />
      </View>

      {/* Accessibility */}
      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>
          {t('settings:advanced.accessibility.title', 'Accessibility')}
        </Text>

        <SettingsSection
          title={t('settings:advanced.accessibility.accessibilityFeatures.title', 'Accessibility Features')}
          icon="accessibility"
          description={t('settings:advanced.accessibility.accessibilityFeatures.description', 'Screen reader, high contrast, and assistive features')}
          onPress={() => onNavigate('AccessibilitySettings')}
          badge={getAccessibilityBadge()}
        />

        <SettingsSection
          title={t('settings:advanced.accessibility.textDisplay.title', 'Text & Display')}
          icon="text"
          description={t('settings:advanced.accessibility.textDisplay.description', 'Font size, contrast, and visual adjustments')}
          onPress={() => onNavigate('TextDisplaySettings')}
          badge={settings.accessibility.largeText ? t('settings:advanced.accessibility.textDisplay.badgeLarge', 'Large') : t('settings:advanced.accessibility.textDisplay.badgeNormal', 'Normal')}
        />
      </View>

      {/* Language & Region */}
      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>
          {t('settings:advanced.languageRegion.title', 'Language & Region')}
        </Text>

        <SettingsSection
          title={t('settings:advanced.languageRegion.languageSettings.title', 'Language Settings')}
          icon="language"
          description={t('settings:advanced.languageRegion.languageSettings.description', 'App language, region, and localization')}
          onPress={() => onNavigate('LanguageSettings')}
          badge={settings.language.primary.toUpperCase()}
        />

        <SettingsSection
          title={t('settings:advanced.languageRegion.dateTimeFormat.title', 'Date & Time Format')}
          icon="calendar"
          description={t('settings:advanced.languageRegion.dateTimeFormat.description', 'Date format, time zone, and number formatting')}
          onPress={() => onNavigate('DateTimeSettings')}
          badge={settings.language.timeFormat}
        />
      </View>

      {/* Data & Sync */}
      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>
          {t('settings:advanced.dataSync.title', 'Data & Synchronization')}
        </Text>

        <SettingsSection
          title={t('settings:advanced.dataSync.syncSettings.title', 'Sync Settings')}
          icon="sync"
          description={t('settings:advanced.dataSync.syncSettings.description', 'Data synchronization and offline access')}
          onPress={() => onNavigate('SyncSettings')}
          badge={settings.sync.syncFrequency}
          isEnabled={settings.sync.enabled}
          onToggle={(value) => handleToggleSetting('sync', 'enabled', value)}
        />

        <SettingsSection
          title={t('settings:advanced.dataSync.storageBackup.title', 'Storage & Backup')}
          icon="cloud"
          description={t('settings:advanced.dataSync.storageBackup.description', 'Local storage, backup, and data management')}
          onPress={() => onNavigate('StorageSettings')}
          badge={t('settings:advanced.dataSync.storageBackup.storageBadge', '{{limit}}MB', { limit: settings.sync.storageLimit })}
        />

        <SettingsSection
          title={t('settings:advanced.dataSync.dataExport.title', 'Data Export')}
          icon="download"
          description={t('settings:advanced.dataSync.dataExport.description', 'Export your data and settings')}
          onPress={() => onNavigate('DataExportSettings')}
        />
      </View>

      {/* Advanced */}
      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>
          {t('settings:advanced.advancedSection.title', 'Advanced')}
        </Text>

        <SettingsSection
          title={t('settings:advanced.advancedSection.featureFlags.title', 'Feature Flags')}
          icon="flag"
          description={t('settings:advanced.advancedSection.featureFlags.description', 'Enable experimental and beta features')}
          onPress={() => onNavigate('FeatureFlagsSettings')}
        />

        <SettingsSection
          title={t('settings:advanced.advancedSection.developerOptions.title', 'Developer Options')}
          icon="code-slash"
          description={t('settings:advanced.advancedSection.developerOptions.description', 'Debug mode and development tools')}
          onPress={() => onNavigate('DeveloperSettings')}
        />

        <SettingsSection
          title={t('settings:advanced.advancedSection.resetSettings.title', 'Reset Settings')}
          icon="refresh"
          description={t('settings:advanced.advancedSection.resetSettings.description', 'Reset app to default settings')}
          onPress={() => {
            Alert.alert(
              t('settings:advanced.advancedSection.resetSettings.alert.title', 'Reset Settings'),
              t('settings:advanced.advancedSection.resetSettings.alert.message', 'Are you sure you want to reset all settings to default? This cannot be undone.'),
              [
                { text: t('settings:advanced.advancedSection.resetSettings.alert.cancel', 'Cancel'), style: 'cancel' },
                { text: t('settings:advanced.advancedSection.resetSettings.alert.reset', 'Reset'), style: 'destructive', onPress: () => {
                  // Handle reset
                }},
              ]
            );
          }}
        />
      </View>

      {/* Settings Management */}
      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>
          {t('settings:advanced.settingsManagement.title', 'Settings Management')}
        </Text>

        <SettingsSection
          title={t('settings:advanced.settingsManagement.importExport.title', 'Import/Export Settings')}
          icon="swap-horizontal"
          description={t('settings:advanced.settingsManagement.importExport.description', 'Backup and restore your settings')}
          onPress={() => onNavigate('ImportExportSettings')}
        />

        <SettingsSection
          title={t('settings:advanced.settingsManagement.templates.title', 'Settings Templates')}
          icon="document-text"
          description={t('settings:advanced.settingsManagement.templates.description', 'Apply predefined settings configurations')}
          onPress={() => onNavigate('SettingsTemplates')}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
  },
  settingsGroup: {
    marginBottom: 24,
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  settingsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  sectionContent: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  badge: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    color: '#1976d2',
    fontWeight: '500',
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  sectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
export default AdvancedSettingsScreen;
