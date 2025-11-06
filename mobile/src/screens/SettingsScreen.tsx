import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@/utils/navigation';
import { Card, CardContent } from '../components/ui/Card';
import { useTheme } from '../../app/contexts/ThemeContext';
import { useAppSelector } from '../store/hooks';
import { useI18n } from '@/i18n/hooks';

interface SettingItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  colors: {
    foreground: string;
    mutedForeground: string;
  };
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  rightElement,
  colors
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

const SettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, theme, setTheme } = useTheme();
  const { t } = useI18n();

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
      t('settings:alerts.languageTitle', 'Language Settings'),
      t('settings:language.changeAlert', 'Language selection will be available in a future update.'),
      [{ text: t('common:ok', 'OK') }]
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
      t('settings:alerts.aboutTitle', 'About NestQuest'),
      `${t('settings:about.version', 'Version 1.0.0')}\n${t('settings:about.info', 'Family gamification platform')}\n\n${t('settings:about.copyright', '© 2024 NestQuest')}`,
      [{ text: t('common:ok', 'OK') }]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      t('settings:logout.title', 'Logout'),
      t('settings:logout.confirm', 'Are you sure you want to logout?'),
      [
        { text: t('settings:logout.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('settings:logout.confirmButton', 'Logout'), style: 'destructive', onPress: () => {
            // TODO: Implement logout logic
            Alert.alert(t('settings:logout.title', 'Logout'), t('settings:logout.message', 'Logout functionality will be implemented.'));
          }
        },
      ]
    );
  };

  const getThemeDisplayName = (themeValue: string) => {
    switch (themeValue) {
      case 'light': return t('settings:appearance.themes.light', 'Light');
      case 'dark': return t('settings:appearance.themes.dark', 'Dark');
      case 'system': return t('settings:appearance.themes.system', 'System');
      default: return t('settings:appearance.themes.system', 'System');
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
              {t('settings:sections.appearance', 'Appearance')}
            </Text>

            <SettingItem
              icon="🎨"
              title={t('settings:appearance.theme', 'Theme')}
              subtitle={t('settings:appearance.themeDescription', 'Currently using {{theme}} theme', { theme: getThemeDisplayName(theme) })}
              onPress={handleThemeChange}
              colors={colors}
            />

            <SettingItem
              icon="🌐"
              title={t('settings:language.title', 'Language')}
              subtitle={t('settings:language.current', 'English (US)')}
              onPress={handleLanguageChange}
              colors={colors}
            />
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card style={styles.sectionCard}>
          <CardContent style={styles.sectionContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('settings:sections.notifications', 'Notifications')}
            </Text>

            <SettingItem
              icon="🔔"
              title={t('settings:notifications.pushNotifications', 'Push Notifications')}
              subtitle={t('settings:notifications.pushDescription', 'Receive notifications for missions and updates')}
              colors={colors}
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
              title={t('settings:notifications.sound', 'Sound')}
              subtitle={t('settings:notifications.soundDescription', 'Play sounds for notifications')}
              colors={colors}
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
              title={t('settings:notifications.vibration', 'Vibration')}
              subtitle={t('settings:notifications.vibrationDescription', 'Vibrate for notifications')}
              colors={colors}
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
              {t('settings:sections.privacy', 'Privacy & Security')}
            </Text>

            <SettingItem
              icon="🔒"
              title={t('settings:privacy.privacySettings', 'Privacy Settings')}
              subtitle={t('settings:privacy.privacyDescription', 'Control your data and privacy')}
              onPress={handlePrivacySettings}
              colors={colors}
            />

            <SettingItem
              icon="🛡️"
              title={t('settings:security.title', 'Security')}
              subtitle={t('settings:security.description', 'Password and authentication settings')}
              onPress={handleSecuritySettings}
              colors={colors}
            />

            {currentUser?.role === 'parent' && (
              <SettingItem
                icon="👨‍👩‍👧‍👦"
                title={t('settings:parentalControls.controls', 'Parental Controls')}
                subtitle={t('settings:parentalControls.controlsDescription', 'Manage family safety settings')}
                onPress={handleParentalControls}
                colors={colors}
              />
            )}
          </CardContent>
        </Card>

        {/* Accessibility */}
        <Card style={styles.sectionCard}>
          <CardContent style={styles.sectionContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('settings:sections.accessibility', 'Accessibility')}
            </Text>

            <SettingItem
              icon="♿"
              title={t('settings:accessibility.title', 'Accessibility Settings')}
              subtitle={t('settings:accessibility.description', 'Screen reader and accessibility options')}
              onPress={handleAccessibilitySettings}
              colors={colors}
            />
          </CardContent>
        </Card>

        {/* About */}
        <Card style={styles.sectionCard}>
          <CardContent style={styles.sectionContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('settings:sections.about', 'About')}
            </Text>

            <SettingItem
              icon="ℹ️"
              title={t('settings:about.title', 'About NestQuest')}
              subtitle={t('settings:about.description', 'Version and app information')}
              onPress={handleAbout}
              colors={colors}
            />

            <SettingItem
              icon="📞"
              title={t('settings:about.support', 'Support')}
              subtitle={t('settings:about.supportDescription', 'Get help and contact support')}
              onPress={() => Alert.alert(t('settings:about.support', 'Support'), t('settings:about.supportMessage', 'Support contact will be available soon.'))}
              colors={colors}
            />
          </CardContent>
        </Card>

        {/* Logout */}
        <Card style={styles.logoutCard}>
          <CardContent style={styles.sectionContent}>
            <SettingItem
              icon="🚪"
              title={t('settings:logout.title', 'Logout')}
              subtitle={t('settings:logout.description', 'Sign out of your account')}
              onPress={handleLogout}
              colors={colors}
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