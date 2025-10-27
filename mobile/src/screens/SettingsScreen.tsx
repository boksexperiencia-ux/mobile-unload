import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Card, CardContent } from '../components/ui/Card';
import { useTheme } from '../contexts/ThemeContext';
import { useAppSelector } from '../store/hooks';

const SettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, theme, setTheme } = useTheme();
  
  const currentUser = useAppSelector(state => state.family.members[0]); // Assuming first member is current user
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  const handleThemeChange = () => {
    const themes = ['light', 'dark', 'system'] as const;
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const handleLanguageChange = () => {
    Alert.alert(
      'Language Settings',
      'Language selection will be available in a future update.',
      [{ text: 'OK' }]
    );
  };

  const handlePrivacySettings = () => {
    (navigation as any).navigate('PrivacySettings');
  };

  const handleSecuritySettings = () => {
    (navigation as any).navigate('SecuritySettings');
  };

  const handleAccessibilitySettings = () => {
    (navigation as any).navigate('AccessibilitySettings');
  };

  const handleParentalControls = () => {
    (navigation as any).navigate('ParentalControls');
  };

  const handleAbout = () => {
    Alert.alert(
      'About NestQuest',
      'Version 1.0.0\nFamily gamification platform\n\n© 2024 NestQuest',
      [{ text: 'OK' }]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => {
          // TODO: Implement logout logic
          Alert.alert('Logout', 'Logout functionality will be implemented.');
        }},
      ]
    );
  };

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    rightElement 
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity 
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <Text style={styles.settingIcon}>{icon}</Text>
      <View style={styles.settingInfo}>
        <Text style={[styles.settingTitle, { color: colors.foreground }]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: colors.mutedForeground }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {rightElement || (
        onPress && (
          <Text style={[styles.settingArrow, { color: colors.mutedForeground }]}>
            →
          </Text>
        )
      )}
    </TouchableOpacity>
  );

  const getThemeDisplayName = (themeValue: string) => {
    switch (themeValue) {
      case 'light': return 'Light';
      case 'dark': return 'Dark';
      case 'system': return 'System';
      default: return 'System';
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* User Info */}
        {currentUser && (
          <Card style={styles.userCard}>
            <CardContent style={styles.userContent}>
              <View style={[styles.userAvatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.userAvatarText}>
                  {currentUser.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={[styles.userName, { color: colors.foreground }]}>
                  {currentUser.name}
                </Text>
                <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>
                  {currentUser.email}
                </Text>
              </View>
            </CardContent>
          </Card>
        )}

        {/* Appearance */}
        <Card style={styles.sectionCard}>
          <CardContent style={styles.sectionContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Appearance
            </Text>
            
            <SettingItem
              icon="🎨"
              title="Theme"
              subtitle={`Currently using ${getThemeDisplayName(theme)} theme`}
              onPress={handleThemeChange}
            />
            
            <SettingItem
              icon="🌐"
              title="Language"
              subtitle="English (US)"
              onPress={handleLanguageChange}
            />
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card style={styles.sectionCard}>
          <CardContent style={styles.sectionContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Notifications
            </Text>
            
            <SettingItem
              icon="🔔"
              title="Push Notifications"
              subtitle="Receive notifications for missions and updates"
              rightElement={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              }
            />
            
            <SettingItem
              icon="🔊"
              title="Sound"
              subtitle="Play sounds for notifications"
              rightElement={
                <Switch
                  value={soundEnabled}
                  onValueChange={setSoundEnabled}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              }
            />
            
            <SettingItem
              icon="📳"
              title="Vibration"
              subtitle="Vibrate for notifications"
              rightElement={
                <Switch
                  value={vibrationEnabled}
                  onValueChange={setVibrationEnabled}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              }
            />
          </CardContent>
        </Card>

        {/* Privacy & Security */}
        <Card style={styles.sectionCard}>
          <CardContent style={styles.sectionContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Privacy & Security
            </Text>
            
            <SettingItem
              icon="🔒"
              title="Privacy Settings"
              subtitle="Control your data and privacy"
              onPress={handlePrivacySettings}
            />
            
            <SettingItem
              icon="🛡️"
              title="Security"
              subtitle="Password and authentication settings"
              onPress={handleSecuritySettings}
            />
            
            {currentUser?.role === 'parent' && (
              <SettingItem
                icon="👨‍👩‍👧‍👦"
                title="Parental Controls"
                subtitle="Manage family safety settings"
                onPress={handleParentalControls}
              />
            )}
          </CardContent>
        </Card>

        {/* Accessibility */}
        <Card style={styles.sectionCard}>
          <CardContent style={styles.sectionContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Accessibility
            </Text>
            
            <SettingItem
              icon="♿"
              title="Accessibility Settings"
              subtitle="Screen reader and accessibility options"
              onPress={handleAccessibilitySettings}
            />
          </CardContent>
        </Card>

        {/* About */}
        <Card style={styles.sectionCard}>
          <CardContent style={styles.sectionContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              About
            </Text>
            
            <SettingItem
              icon="ℹ️"
              title="About NestQuest"
              subtitle="Version and app information"
              onPress={handleAbout}
            />
            
            <SettingItem
              icon="📞"
              title="Support"
              subtitle="Get help and contact support"
              onPress={() => Alert.alert('Support', 'Support contact will be available soon.')}
            />
          </CardContent>
        </Card>

        {/* Logout */}
        <Card style={styles.logoutCard}>
          <CardContent style={styles.sectionContent}>
            <SettingItem
              icon="🚪"
              title="Logout"
              subtitle="Sign out of your account"
              onPress={handleLogout}
            />
          </CardContent>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  userCard: {
    margin: 16,
    marginBottom: 8,
  },
  userContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userAvatarText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
  },
  sectionCard: {
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  sectionContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  settingIcon: {
    fontSize: 20,
    marginRight: 16,
    width: 24,
    textAlign: 'center',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
  settingArrow: {
    fontSize: 16,
  },
  logoutCard: {
    margin: 16,
    marginTop: 8,
    marginBottom: 32,
  },
});

export default SettingsScreen;