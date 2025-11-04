import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';

interface SecuritySettingsProps {
  onSecurityChange?: (settings: any) => void;
}

export const SecuritySettings: React.FC<SecuritySettingsProps> = ({ onSecurityChange }) => {
  const { colors } = useTheme();
  
  const [settings, setSettings] = useState({
    biometricAuth: false,
    twoFactorAuth: false,
    autoLock: true,
    autoLockTime: 5, // minutes
    requirePasswordForSensitive: true,
    encryptLocalData: true,
    allowScreenshots: false,
    sessionTimeout: 30, // minutes
    loginNotifications: true,
    deviceTrust: {
      trustThisDevice: true,
      rememberDevices: false,
    },
    privacy: {
      shareAnalytics: false,
      shareUsageData: false,
      allowPersonalization: true,
    }
  });

  const updateSetting = (key: string, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    onSecurityChange?.(newSettings);
  };

  const updateNestedSetting = (parent: string, key: string, value: any) => {
    const parentSettings = settings[parent as keyof typeof settings];
    const newSettings = {
      ...settings,
      [parent]: { ...(typeof parentSettings === 'object' ? parentSettings : {}), [key]: value }
    };
    setSettings(newSettings);
    onSecurityChange?.(newSettings);
  };

  const handleChangePassword = () => {
    Alert.alert(
      'Change Password',
      'You will be redirected to change your password securely.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Continue', onPress: () => console.log('Navigate to password change') }
      ]
    );
  };

  const handleSetupBiometric = () => {
    Alert.alert(
      'Biometric Authentication',
      'Enable fingerprint or face recognition for quick and secure access.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Setup', onPress: () => updateSetting('biometricAuth', true) }
      ]
    );
  };

  const handleSetup2FA = () => {
    Alert.alert(
      'Two-Factor Authentication',
      'Add an extra layer of security with SMS or authenticator app verification.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Setup', onPress: () => updateSetting('twoFactorAuth', true) }
      ]
    );
  };

  const handleViewLoginHistory = () => {
    Alert.alert(
      'Login History',
      'Recent logins:\n• Today 2:30 PM - iPhone\n• Yesterday 8:15 AM - iPhone\n• Oct 25 6:45 PM - iPad',
      [{ text: 'OK' }]
    );
  };

  const handleDataExport = () => {
    Alert.alert(
      'Export Data',
      'Download a copy of your personal data. This may take a few minutes.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Export', onPress: () => console.log('Start data export') }
      ]
    );
  };

  const autoLockOptions = [
    { label: 'Immediately', value: 0 },
    { label: '1 minute', value: 1 },
    { label: '5 minutes', value: 5 },
    { label: '15 minutes', value: 15 },
    { label: '30 minutes', value: 30 },
    { label: 'Never', value: -1 },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>Security Settings</Text>
      
      {/* Authentication */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🔐 Authentication</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Biometric Authentication</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              Use fingerprint or face recognition to unlock
            </Text>
          </View>
          <Switch
            value={settings.biometricAuth}
            onValueChange={settings.biometricAuth ? 
              (value) => updateSetting('biometricAuth', value) : 
              handleSetupBiometric
            }
            trackColor={{ false: '#767577', true: '#10B981' }}
            thumbColor={settings.biometricAuth ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Two-Factor Authentication</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              Add extra security with SMS or authenticator app
            </Text>
          </View>
          <Switch
            value={settings.twoFactorAuth}
            onValueChange={settings.twoFactorAuth ? 
              (value) => updateSetting('twoFactorAuth', value) : 
              handleSetup2FA
            }
            trackColor={{ false: '#767577', true: '#10B981' }}
            thumbColor={settings.twoFactorAuth ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={handleChangePassword}>
          <Text style={[styles.actionButtonText, { color: colors.text }]}>
            🔑 Change Password
          </Text>
          <Text style={styles.actionButtonArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* App Security */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>📱 App Security</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Auto-Lock</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              Automatically lock the app when inactive
            </Text>
          </View>
          <Switch
            value={settings.autoLock}
            onValueChange={(value) => updateSetting('autoLock', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.autoLock ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        {settings.autoLock && (
          <View style={styles.subSetting}>
            <Text style={[styles.subSettingLabel, { color: colors.text }]}>Auto-lock after:</Text>
            <View style={styles.optionsContainer}>
              {autoLockOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: settings.autoLockTime === option.value ? '#8B5CF6' : colors.background,
                      borderColor: colors.border
                    }
                  ]}
                  onPress={() => updateSetting('autoLockTime', option.value)}
                >
                  <Text style={[
                    styles.optionText,
                    { color: settings.autoLockTime === option.value ? 'white' : colors.text }
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Require Password for Sensitive Data</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              Ask for password when viewing financial or personal info
            </Text>
          </View>
          <Switch
            value={settings.requirePasswordForSensitive}
            onValueChange={(value) => updateSetting('requirePasswordForSensitive', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.requirePasswordForSensitive ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Allow Screenshots</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              Prevent screenshots of sensitive information
            </Text>
          </View>
          <Switch
            value={settings.allowScreenshots}
            onValueChange={(value) => updateSetting('allowScreenshots', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.allowScreenshots ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Data Protection */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🛡️ Data Protection</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Encrypt Local Data</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              Encrypt data stored on your device
            </Text>
          </View>
          <Switch
            value={settings.encryptLocalData}
            onValueChange={(value) => updateSetting('encryptLocalData', value)}
            trackColor={{ false: '#767577', true: '#10B981' }}
            thumbColor={settings.encryptLocalData ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Login Notifications</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              Get notified of new login attempts
            </Text>
          </View>
          <Switch
            value={settings.loginNotifications}
            onValueChange={(value) => updateSetting('loginNotifications', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.loginNotifications ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={handleViewLoginHistory}>
          <Text style={[styles.actionButtonText, { color: colors.text }]}>
            📊 View Login History
          </Text>
          <Text style={styles.actionButtonArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Privacy */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🔒 Privacy</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Share Analytics</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              Help improve the app by sharing anonymous usage data
            </Text>
          </View>
          <Switch
            value={settings.privacy.shareAnalytics}
            onValueChange={(value) => updateNestedSetting('privacy', 'shareAnalytics', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.privacy.shareAnalytics ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Personalization</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              Allow personalized recommendations and content
            </Text>
          </View>
          <Switch
            value={settings.privacy.allowPersonalization}
            onValueChange={(value) => updateNestedSetting('privacy', 'allowPersonalization', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.privacy.allowPersonalization ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={handleDataExport}>
          <Text style={[styles.actionButtonText, { color: colors.text }]}>
            📥 Export My Data
          </Text>
          <Text style={styles.actionButtonArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Security Status */}
      <View style={styles.section}>
        <View style={[styles.statusContainer, { backgroundColor: colors.background }]}>
          <Text style={[styles.statusTitle, { color: colors.text }]}>🛡️ Security Status</Text>
          <View style={styles.statusGrid}>
            <View style={styles.statusItem}>
              <Text style={styles.statusIcon}>
                {settings.biometricAuth ? '✅' : '⚠️'}
              </Text>
              <Text style={[styles.statusText, { color: colors.text }]}>
                Biometric Auth
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusIcon}>
                {settings.twoFactorAuth ? '✅' : '⚠️'}
              </Text>
              <Text style={[styles.statusText, { color: colors.text }]}>
                Two-Factor Auth
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusIcon}>
                {settings.encryptLocalData ? '✅' : '⚠️'}
              </Text>
              <Text style={[styles.statusText, { color: colors.text }]}>
                Data Encryption
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusIcon}>
                {settings.autoLock ? '✅' : '⚠️'}
              </Text>
              <Text style={[styles.statusText, { color: colors.text }]}>
                Auto-Lock
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    maxHeight: 600,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    opacity: 0.7,
    lineHeight: 16,
  },
  subSetting: {
    paddingLeft: 16,
    paddingVertical: 12,
  },
  subSettingLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  actionButtonArrow: {
    fontSize: 18,
    color: '#8B5CF6',
    fontWeight: 'bold',
  },
  statusContainer: {
    padding: 16,
    borderRadius: 8,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  statusItem: {
    alignItems: 'center',
    width: '45%',
    marginBottom: 12,
  },
  statusIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default SecuritySettings;