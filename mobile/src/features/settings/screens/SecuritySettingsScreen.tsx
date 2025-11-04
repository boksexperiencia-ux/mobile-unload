import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';

export const SecuritySettingsScreen: React.FC = () => {
  const { colors } = useTheme();
  const [biometricAuth, setBiometricAuth] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [autoLock, setAutoLock] = useState(true);

  const handleChangePassword = () => {
    Alert.alert('Change Password', 'Password change functionality coming soon');
  };

  const handlePrivacySettings = () => {
    Alert.alert('Privacy Settings', 'Privacy settings coming soon');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Security Settings</Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          Manage your account security and privacy
        </Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Biometric Authentication</Text>
          <Switch
            value={biometricAuth}
            onValueChange={setBiometricAuth}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={biometricAuth ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Two-Factor Authentication</Text>
          <Switch
            value={twoFactorAuth}
            onValueChange={setTwoFactorAuth}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={twoFactorAuth ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Auto-Lock</Text>
          <Switch
            value={autoLock}
            onValueChange={setAutoLock}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={autoLock ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={handleChangePassword}>
          <Text style={[styles.actionButtonText, { color: colors.text }]}>Change Password</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handlePrivacySettings}>
          <Text style={[styles.actionButtonText, { color: colors.text }]}>Privacy Settings</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  content: {
    padding: 20,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  settingLabel: {
    fontSize: 16,
    flex: 1,
  },
  actionButton: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  actionButtonText: {
    fontSize: 16,
  },
});

export default SecuritySettingsScreen;