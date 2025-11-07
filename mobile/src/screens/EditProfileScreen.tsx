import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useAppDispatch, useAppSelector } from '@/store';
import { selectCurrentUser, updateUser, updateAvatar, updatePreferences } from '@/features/auth/store/authSlice';
import { AvatarPicker } from '@/components/profile/AvatarPicker';
import { router } from '@/utils/navigation';
import { useTheme } from '../../app/contexts/ThemeContext';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6B7280'];

export default function EditProfileScreen() {
  const { t, changeLanguage, currentLanguage } = useI18n();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const { displayMode, displayTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [favoriteColor, setFavoriteColor] = useState(user?.favoriteColor || COLORS[0]);
  const [mode, setMode] = useState<'pro' | 'play'>(user?.preferences?.mode || 'play');
  const [theme, setTheme] = useState(user?.preferences?.theme || 'system');
  const [language, setLanguage] = useState(user?.preferences?.language || currentLanguage);
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    user?.preferences?.notifications.enabled ?? true
  );
  const [pushEnabled, setPushEnabled] = useState(
    user?.preferences?.notifications.push ?? true
  );
  const [soundEnabled, setSoundEnabled] = useState(
    user?.preferences?.notifications.sound ?? true
  );
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(
    user?.preferences?.notifications.quietHours?.enabled ?? false
  );

  const [isAvatarPickerVisible, setIsAvatarPickerVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Auto-save debounce
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Track changes
  useEffect(() => {
    const hasChanges =
      name !== (user?.name || '') ||
      username !== (user?.username || '') ||
      bio !== (user?.bio || '') ||
      favoriteColor !== (user?.favoriteColor || COLORS[0]) ||
      mode !== (user?.preferences?.mode || 'play') ||
      theme !== (user?.preferences?.theme || 'system') ||
      language !== (user?.preferences?.language || currentLanguage);

    setHasUnsavedChanges(hasChanges);

    // Auto-save after 3 seconds of inactivity
    if (hasChanges) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        handleSave();
      }, 3000);
    }

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [name, username, bio, favoriteColor, mode, theme, language]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      // Update user profile
      dispatch(
        updateUser({
          name,
          username: username || undefined,
          bio: bio || undefined,
          favoriteColor,
        })
      );

      // Update preferences
      dispatch(
        updatePreferences({
          mode,
          theme: theme as 'light' | 'dark' | 'system',
          language: language as 'en' | 'es' | 'fr',
          notifications: {
            enabled: notificationsEnabled,
            push: pushEnabled,
            sound: soundEnabled,
            vibration: true,
            categories: user?.preferences?.notifications.categories || {
              tasks: true,
              calendar: true,
              budget: true,
              health: true,
              chat: true,
              achievements: true,
              family: true,
            },
            quietHours: quietHoursEnabled
              ? {
                  enabled: true,
                  start: '22:00',
                  end: '07:00',
                }
              : undefined,
          },
        })
      );

      // Update language if changed
      if (language !== currentLanguage) {
        await changeLanguage(language);
      }

      setHasUnsavedChanges(false);
      // Show subtle success feedback
      // TODO: Add toast notification
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert(
        t('profile:messages.errorUpdating', 'Error'),
        t('profile:messages.errorUpdatingDescription', 'Failed to update profile')
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarSelected = (avatarUrl: string, avatarType: 'upload' | 'preset' | 'ai') => {
    dispatch(updateAvatar({ avatar: avatarUrl, avatarType }));
    setIsAvatarPickerVisible(false);
  };

  const handleBack = () => {
    if (hasUnsavedChanges) {
      Alert.alert(
        t('profile:messages.unsavedChanges', 'Unsaved Changes'),
        t('profile:messages.unsavedChangesDescription', 'Do you want to save your changes?'),
        [
          {
            text: t('common:buttons.discard', 'Discard'),
            style: 'destructive',
            onPress: () => router.back(),
          },
          {
            text: t('common:buttons.save', 'Save'),
            onPress: async () => {
              await handleSave();
              router.back();
            },
          },
        ]
      );
    } else {
      router.back();
    }
  };

  const charCount = bio.length;
  const maxChars = 200;

  const isPro = displayMode === 'pro';

  return (
    <View style={[styles.container, { backgroundColor: displayTheme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: displayTheme.colors.surface, borderBottomColor: displayTheme.colors.border }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={displayTheme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 16 : 18 }]}>
          {t('profile:editProfile', 'Edit Profile')}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          style={[
            styles.saveButton,
            { borderRadius: isPro ? 6 : 8 },
            hasUnsavedChanges && { backgroundColor: displayTheme.colors.primary },
          ]}
          disabled={isSaving || !hasUnsavedChanges}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={displayTheme.colors.primary} />
          ) : (
            <Text style={[styles.saveButtonText, hasUnsavedChanges && { color: '#FFFFFF' }, { color: hasUnsavedChanges ? '#FFFFFF' : displayTheme.colors.textSecondary }]}>
              {t('common:buttons.save', 'Save')}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Avatar Section */}
        <View style={[styles.section, { backgroundColor: displayTheme.colors.surface, padding: isPro ? 16 : 20, borderRadius: isPro ? 8 : 12 }]}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={() => setIsAvatarPickerVisible(true)}
            activeOpacity={0.7}
          >
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={[styles.avatar, { width: isPro ? 100 : 120, height: isPro ? 100 : 120, borderRadius: isPro ? 50 : 60 }]} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: displayTheme.colors.muted, width: isPro ? 100 : 120, height: isPro ? 100 : 120, borderRadius: isPro ? 50 : 60 }]}>
                <Ionicons name="person" size={isPro ? 40 : 48} color={displayTheme.colors.textSecondary} />
              </View>
            )}
            <View style={[styles.avatarEditBadge, { backgroundColor: displayTheme.colors.primary }]}>
              <Ionicons name="camera" size={16} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
          <Text style={[styles.avatarLabel, { color: displayTheme.colors.textSecondary, fontSize: isPro ? 12 : 14 }]}>
            {t('profile:actions.tapToChange', 'Tap to change avatar')}
          </Text>
        </View>

        {/* Basic Info */}
        <View style={[styles.section, { backgroundColor: displayTheme.colors.surface, padding: isPro ? 16 : 20, borderRadius: isPro ? 8 : 12 }]}>
          <Text style={[styles.sectionTitle, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
            {t('profile:sections.basicInfo', 'Basic Information')}
          </Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 13 : 14 }]}>
              {t('profile:fields.name', 'Name')} *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: displayTheme.colors.border,
                  backgroundColor: displayTheme.colors.background,
                  color: displayTheme.colors.textPrimary,
                  borderRadius: isPro ? 6 : 8,
                  padding: isPro ? 10 : 12,
                  fontSize: isPro ? 14 : 16,
                },
              ]}
              value={name}
              onChangeText={setName}
              placeholder={t('profile:placeholders.enterName', 'Enter your name')}
              placeholderTextColor={displayTheme.colors.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 13 : 14 }]}>
              {t('profile:fields.username', 'Username')}
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: displayTheme.colors.border,
                  backgroundColor: displayTheme.colors.background,
                  color: displayTheme.colors.textPrimary,
                  borderRadius: isPro ? 6 : 8,
                  padding: isPro ? 10 : 12,
                  fontSize: isPro ? 14 : 16,
                },
              ]}
              value={username}
              onChangeText={setUsername}
              placeholder={t('profile:placeholders.enterUsername', 'Enter username')}
              placeholderTextColor={displayTheme.colors.textSecondary}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 13 : 14 }]}>
              {t('profile:fields.bio', 'Bio')} ({charCount}/{maxChars})
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  borderColor: displayTheme.colors.border,
                  backgroundColor: displayTheme.colors.background,
                  color: displayTheme.colors.textPrimary,
                  borderRadius: isPro ? 6 : 8,
                  padding: isPro ? 10 : 12,
                  fontSize: isPro ? 14 : 16,
                  height: isPro ? 80 : 100,
                },
              ]}
              value={bio}
              onChangeText={(text) => text.length <= maxChars && setBio(text)}
              placeholder={t('profile:placeholders.enterBio', 'Write about yourself...')}
              placeholderTextColor={displayTheme.colors.textSecondary}
              multiline
              numberOfLines={4}
              maxLength={maxChars}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {t('profile:fields.favoriteColor', 'Favorite Color')}
            </Text>
            <View style={styles.colorPicker}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    favoriteColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setFavoriteColor(color)}
                  activeOpacity={0.7}
                >
                  {favoriteColor === color && (
                    <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Preferences */}
        <View style={[styles.section, { backgroundColor: displayTheme.colors.surface, padding: isPro ? 16 : 20, borderRadius: isPro ? 8 : 12 }]}>
          <Text style={[styles.sectionTitle, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
            {t('profile:sections.preferences', 'Preferences')}
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {t('profile:fields.mode', 'Mode')}
            </Text>
            <View style={styles.modeSelector}>
              <TouchableOpacity
                style={[styles.modeButton, mode === 'pro' && styles.modeButtonActive]}
                onPress={() => setMode('pro')}
                activeOpacity={0.7}
              >
                <Text style={[styles.modeButtonText, mode === 'pro' && styles.modeButtonTextActive]}>
                  Pro
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeButton, mode === 'play' && styles.modeButtonActive]}
                onPress={() => setMode('play')}
                activeOpacity={0.7}
              >
                <Text style={[styles.modeButtonText, mode === 'play' && styles.modeButtonTextActive]}>
                  Play
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {t('profile:fields.theme', 'Theme')}
            </Text>
            <View style={styles.themeSelector}>
              {(['light', 'dark', 'system'] as const).map((themeOption) => (
                <TouchableOpacity
                  key={themeOption}
                  style={[styles.themeButton, theme === themeOption && styles.themeButtonActive]}
                  onPress={() => setTheme(themeOption)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.themeButtonText, theme === themeOption && styles.themeButtonTextActive]}>
                    {t(`common:theme.${themeOption}`, themeOption)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {t('profile:fields.language', 'Language')}
            </Text>
            <View style={styles.languageSelector}>
              {(['en', 'es', 'fr'] as const).map((lang) => (
                <TouchableOpacity
                  key={lang}
                  style={[styles.languageButton, language === lang && styles.languageButtonActive]}
                  onPress={() => setLanguage(lang)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.languageButtonText, language === lang && styles.languageButtonTextActive]}>
                    {t(`common:languages.${lang}`, lang.toUpperCase())}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Notifications */}
        <View style={[styles.section, { backgroundColor: displayTheme.colors.surface, padding: isPro ? 16 : 20, borderRadius: isPro ? 8 : 12 }]}>
          <Text style={[styles.sectionTitle, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
            {t('profile:sections.notifications', 'Notifications')}
          </Text>

          <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
            <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
              {t('settings:notifications.pushNotifications', 'Push Notifications')}
            </Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {notificationsEnabled && (
            <>
              <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
                <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
                  {t('settings:notifications.sound', 'Sound')}
                </Text>
                <Switch
                  value={soundEnabled}
                  onValueChange={setSoundEnabled}
                  trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
                <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
                  {t('settings:notifications.quietHours', 'Quiet Hours (10PM-7AM)')}
                </Text>
                <Switch
                  value={quietHoursEnabled}
                  onValueChange={setQuietHoursEnabled}
                  trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Avatar Picker Modal */}
      <AvatarPicker
        isVisible={isAvatarPickerVisible}
        currentAvatarUrl={user?.avatar}
        userId={user?.id || ''}
        userLevel={user?.level}
        onClose={() => setIsAvatarPickerVisible(false)}
        onSelect={handleAvatarSelected}
        mode={mode}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonActive: {
    backgroundColor: '#3B82F6',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  saveButtonTextActive: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 32,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  avatarContainer: {
    alignSelf: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  avatarLabel: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  colorPicker: {
    flexDirection: 'row',
    gap: 12,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  modeSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  modeButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#8B5CF6',
  },
  modeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  modeButtonTextActive: {
    color: '#FFFFFF',
  },
  themeSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  themeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  themeButtonActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  themeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  themeButtonTextActive: {
    color: '#3B82F6',
  },
  languageSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  languageButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  languageButtonActive: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  languageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  languageButtonTextActive: {
    color: '#10B981',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLabel: {
    fontSize: 16,
    color: '#374151',
  },
});
