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
import { SyncStatusIndicator } from '@/components/profile/SyncStatusIndicator';
import { router } from '@/utils/navigation';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { profileSyncService } from '@/services/profileSyncService';
import { useProfileSync } from '@/hooks/useProfileSync';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6B7280'];

export default function EditProfileScreen() {
  const { t, changeLanguage, currentLanguage } = useI18n();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const { displayMode, displayTheme, setDisplayMode } = useTheme();
  const { isOnline } = useProfileSync();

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
  const [quietHoursStart, setQuietHoursStart] = useState(
    user?.preferences?.notifications.quietHours?.start || '22:00'
  );
  const [quietHoursEnd, setQuietHoursEnd] = useState(
    user?.preferences?.notifications.quietHours?.end || '07:00'
  );

  // Notification categories
  const [notificationCategories, setNotificationCategories] = useState({
    tasks: user?.preferences?.notifications.categories?.tasks ?? true,
    calendar: user?.preferences?.notifications.categories?.calendar ?? true,
    budget: user?.preferences?.notifications.categories?.budget ?? true,
    health: user?.preferences?.notifications.categories?.health ?? true,
    chat: user?.preferences?.notifications.categories?.chat ?? true,
    achievements: user?.preferences?.notifications.categories?.achievements ?? true,
    family: user?.preferences?.notifications.categories?.family ?? true,
  });

  const [isAvatarPickerVisible, setIsAvatarPickerVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Validation errors
  const [nameError, setNameError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [bioError, setBioError] = useState<string | null>(null);

  // Auto-save debounce
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveSuccessTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Validation functions
  const validateName = (value: string): string | null => {
    if (!value || value.trim().length === 0) {
      return t('profile:validation.nameRequired', 'Name is required');
    }
    if (value.length < 2) {
      return t('profile:validation.nameMinLength', 'Name must be at least 2 characters');
    }
    if (value.length > 50) {
      return t('profile:validation.nameMaxLength', 'Name must be at most 50 characters');
    }
    if (!/^[a-zA-Z\s]+$/.test(value)) {
      return t('profile:validation.namePattern', 'Name must contain only letters and spaces');
    }
    return null;
  };

  const validateUsername = (value: string): string | null => {
    if (!value || value.trim().length === 0) {
      return null; // Username is optional
    }
    if (value.length < 3) {
      return t('profile:validation.usernameMinLength', 'Username must be at least 3 characters');
    }
    if (value.length > 20) {
      return t('profile:validation.usernameMaxLength', 'Username must be at most 20 characters');
    }
    if (!/^[a-zA-Z0-9_]+$/.test(value)) {
      return t('profile:validation.usernamePattern', 'Username must contain only letters, numbers, and underscores');
    }
    return null;
  };

  const validateBio = (value: string): string | null => {
    if (value.length > 200) {
      return t('profile:validation.bioMaxLength', 'Bio must be at most 200 characters');
    }
    return null;
  };

  const validateAllFields = (): boolean => {
    const nameErr = validateName(name);
    const usernameErr = validateUsername(username);
    const bioErr = validateBio(bio);

    setNameError(nameErr);
    setUsernameError(usernameErr);
    setBioError(bioErr);

    return !nameErr && !usernameErr && !bioErr;
  };

  // Track changes
  useEffect(() => {
    const hasChanges =
      name !== (user?.name || '') ||
      username !== (user?.username || '') ||
      bio !== (user?.bio || '') ||
      favoriteColor !== (user?.favoriteColor || COLORS[0]) ||
      mode !== (user?.preferences?.mode || 'play') ||
      theme !== (user?.preferences?.theme || 'system') ||
      language !== (user?.preferences?.language || currentLanguage) ||
      notificationsEnabled !== (user?.preferences?.notifications.enabled ?? true) ||
      pushEnabled !== (user?.preferences?.notifications.push ?? true) ||
      soundEnabled !== (user?.preferences?.notifications.sound ?? true) ||
      quietHoursEnabled !== (user?.preferences?.notifications.quietHours?.enabled ?? false) ||
      JSON.stringify(notificationCategories) !== JSON.stringify(user?.preferences?.notifications.categories || {});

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
  }, [name, username, bio, favoriteColor, mode, theme, language, notificationsEnabled, pushEnabled, soundEnabled, quietHoursEnabled, notificationCategories]);

  // Validate fields on change
  useEffect(() => {
    if (name !== (user?.name || '')) {
      setNameError(validateName(name));
    }
  }, [name]);

  useEffect(() => {
    if (username !== (user?.username || '')) {
      setUsernameError(validateUsername(username));
    }
  }, [username]);

  useEffect(() => {
    if (bio !== (user?.bio || '')) {
      setBioError(validateBio(bio));
    }
  }, [bio]);

  const handleSave = async () => {
    // Validate all fields before saving
    if (!validateAllFields()) {
      return;
    }

    try {
      setIsSaving(true);
      setSaveSuccess(false);

      if (!user?.id) {
        throw new Error('User ID not found');
      }

      // Queue profile update for offline sync
      await profileSyncService.queueProfileUpdate(user.id, {
        name,
        username: username || undefined,
        bio: bio || undefined,
        favoriteColor,
      });

      // Queue preferences update for offline sync
      await profileSyncService.queuePreferencesUpdate(user.id, {
        mode,
        theme: theme as 'light' | 'dark' | 'system',
        language: language as 'en' | 'es' | 'fr',
        notifications: {
          enabled: notificationsEnabled,
          push: pushEnabled,
          sound: soundEnabled,
          vibration: true,
          categories: notificationCategories,
          quietHours: quietHoursEnabled
            ? {
                enabled: true,
                start: quietHoursStart,
                end: quietHoursEnd,
              }
            : undefined,
        },
      });

      // Update language if changed
      if (language !== currentLanguage) {
        await changeLanguage(language);
      }

      setHasUnsavedChanges(false);
      setSaveSuccess(true);

      // Clear success message after 2 seconds
      if (saveSuccessTimeoutRef.current) {
        clearTimeout(saveSuccessTimeoutRef.current);
      }
      saveSuccessTimeoutRef.current = setTimeout(() => {
        setSaveSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert(
        t('profile:messages.errorUpdating', 'Error'),
        isOnline
          ? t('profile:messages.errorUpdatingDescription', 'Failed to update profile')
          : t('profile:messages.offlineQueuedDescription', 'Changes saved locally and will sync when online')
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarSelected = async (avatarUrl: string, avatarType: 'upload' | 'preset' | 'ai') => {
    try {
      if (!user?.id) {
        throw new Error('User ID not found');
      }

      // Queue avatar update for offline sync
      await profileSyncService.queueAvatarUpdate(user.id, {
        avatar: avatarUrl,
        avatarType,
      });

      setIsAvatarPickerVisible(false);
    } catch (error) {
      console.error('Error updating avatar:', error);
      Alert.alert(
        t('profile:messages.errorUpdating', 'Error'),
        isOnline
          ? t('profile:messages.errorUpdatingAvatar', 'Failed to update avatar')
          : t('profile:messages.offlineQueuedDescription', 'Changes saved locally and will sync when online')
      );
    }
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
      <View style={[
        styles.header,
        {
          backgroundColor: displayTheme.colors.surface,
          borderBottomColor: displayTheme.colors.border,
          paddingHorizontal: displayTheme.spacing.screenPadding,
          paddingVertical: displayTheme.spacing.md,
        }
      ]}>
        <TouchableOpacity 
          onPress={handleBack} 
          style={styles.backButton}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('common:buttons.back', 'Back')}
          accessibilityHint={t('profile:edit.backHint', 'Double tap to go back, will prompt to save if there are unsaved changes')}
        >
          <Ionicons 
            name="arrow-back" 
            size={displayTheme.components.icon.size.large} 
            color={displayTheme.colors.textPrimary} 
          />
        </TouchableOpacity>
        <Text style={[
          styles.headerTitle,
          {
            color: displayTheme.colors.textPrimary,
            fontSize: displayTheme.typography.headings.h3.fontSize,
            fontWeight: displayTheme.typography.headings.h3.fontWeight,
          }
        ]}>
          {t('profile:editProfile', 'Edit Profile')}
        </Text>
        <View style={styles.saveContainer}>
          {isSaving && (
            <View style={[styles.savingIndicator, { gap: displayTheme.spacing.xs }]}>
              <ActivityIndicator size="small" color={displayTheme.colors.primary} />
              <Text style={[
                styles.savingText,
                {
                  color: displayTheme.colors.textSecondary,
                  fontSize: displayTheme.typography.body.small.fontSize,
                }
              ]}>
                {t('profile:messages.saving', 'Saving...')}
              </Text>
            </View>
          )}
          {saveSuccess && !isSaving && (
            <SyncStatusIndicator variant="compact" showRetryButton={false} />
          )}
          {!isSaving && !saveSuccess && (
            <TouchableOpacity
              onPress={handleSave}
              style={[
                styles.saveButton,
                {
                  borderRadius: displayTheme.borderRadius.md,
                  paddingHorizontal: displayTheme.spacing.md,
                  paddingVertical: displayTheme.spacing.sm,
                },
                hasUnsavedChanges && { backgroundColor: displayTheme.colors.primary },
              ]}
              disabled={!hasUnsavedChanges}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={t('common:buttons.save', 'Save')}
              accessibilityHint={hasUnsavedChanges ? t('profile:edit.saveHint', 'Double tap to save your changes') : t('profile:edit.noChangesHint', 'No changes to save')}
              accessibilityState={{ disabled: !hasUnsavedChanges }}
            >
              <Text style={[
                styles.saveButtonText,
                {
                  color: hasUnsavedChanges ? '#FFFFFF' : displayTheme.colors.textSecondary,
                  fontSize: displayTheme.typography.body.regular.fontSize,
                  fontWeight: displayTheme.typography.weights.semibold,
                }
              ]}>
                {t('common:buttons.save', 'Save')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: displayTheme.spacing.screenPadding * 2 }
        ]}
      >
        {/* Avatar Section */}
        <View style={[
          styles.section,
          {
            backgroundColor: displayTheme.colors.surface,
            padding: displayTheme.components.card.padding,
            borderRadius: displayTheme.borderRadius.lg,
            marginTop: displayTheme.spacing.sectionSpacing,
            ...displayTheme.shadows.sm,
          }
        ]}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={() => setIsAvatarPickerVisible(true)}
            activeOpacity={0.7}
            accessible={true}
            accessibilityRole="imagebutton"
            accessibilityLabel={t('profile:avatar.label', 'Profile avatar for {{name}}', { name: user?.name || 'user' })}
            accessibilityHint={t('profile:avatar.changeHint', 'Double tap to change your avatar')}
          >
            {user?.avatar ? (
              <Image 
                source={{ uri: user.avatar }} 
                style={[
                  styles.avatar,
                  {
                    width: displayTheme.components.avatar.size.large,
                    height: displayTheme.components.avatar.size.large,
                    borderRadius: displayTheme.components.avatar.size.large / 2,
                  }
                ]} 
              />
            ) : (
              <View style={[
                styles.avatarPlaceholder,
                {
                  backgroundColor: displayTheme.colors.border,
                  width: displayTheme.components.avatar.size.large,
                  height: displayTheme.components.avatar.size.large,
                  borderRadius: displayTheme.components.avatar.size.large / 2,
                }
              ]}>
                <Ionicons 
                  name="person" 
                  size={displayTheme.components.avatar.size.large / 2.5} 
                  color={displayTheme.colors.textSecondary} 
                />
              </View>
            )}
            <View style={[
              styles.avatarEditBadge,
              {
                backgroundColor: displayTheme.colors.primary,
                width: displayTheme.components.avatar.size.medium,
                height: displayTheme.components.avatar.size.medium,
                borderRadius: displayTheme.components.avatar.size.medium / 2,
              }
            ]}>
              <Ionicons 
                name="camera" 
                size={displayTheme.components.icon.size.small} 
                color="#FFFFFF" 
              />
            </View>
          </TouchableOpacity>
          <Text style={[
            styles.avatarLabel,
            {
              color: displayTheme.colors.textSecondary,
              fontSize: displayTheme.typography.body.small.fontSize,
              marginTop: displayTheme.spacing.sm,
            }
          ]}>
            {t('profile:actions.tapToChange', 'Tap to change avatar')}
          </Text>
        </View>

        {/* Basic Info */}
        <View style={[
          styles.section,
          {
            backgroundColor: displayTheme.colors.surface,
            padding: displayTheme.components.card.padding,
            borderRadius: displayTheme.borderRadius.lg,
            marginTop: displayTheme.spacing.sectionSpacing,
            ...displayTheme.shadows.sm,
          }
        ]}>
          <Text style={[
            styles.sectionTitle,
            {
              color: displayTheme.colors.textPrimary,
              fontSize: displayTheme.typography.headings.h4.fontSize,
              fontWeight: displayTheme.typography.headings.h4.fontWeight,
              marginBottom: displayTheme.spacing.md,
            }
          ]}>
            {t('profile:sections.basicInfo', 'Basic Information')}
          </Text>

          <View style={[styles.inputGroup, { marginBottom: displayTheme.spacing.lg }]}>
            <Text style={[
              styles.inputLabel,
              {
                color: displayTheme.colors.textPrimary,
                fontSize: displayTheme.typography.body.regular.fontSize,
                fontWeight: displayTheme.typography.weights.semibold,
                marginBottom: displayTheme.spacing.sm,
              }
            ]}>
              {t('profile:fields.name', 'Name')} *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: nameError ? '#EF4444' : displayTheme.colors.border,
                  backgroundColor: displayTheme.colors.background,
                  color: displayTheme.colors.textPrimary,
                  borderRadius: displayTheme.borderRadius.md,
                  paddingHorizontal: displayTheme.components.input.paddingHorizontal,
                  height: displayTheme.components.input.height,
                  fontSize: displayTheme.components.input.fontSize,
                },
              ]}
              value={name}
              onChangeText={setName}
              placeholder={t('profile:placeholders.enterName', 'Enter your name')}
              placeholderTextColor={displayTheme.colors.textSecondary}
              accessible={true}
              accessibilityLabel={t('profile:fields.name', 'Name')}
              accessibilityHint={t('profile:edit.nameHint', 'Enter your full name, required field')}
              accessibilityValue={{ text: name }}
            />
            {nameError && (
              <Text style={[
                styles.errorText,
                {
                  fontSize: displayTheme.typography.body.small.fontSize,
                  marginTop: displayTheme.spacing.xs,
                }
              ]}>
                {nameError}
              </Text>
            )}
          </View>

          <View style={[styles.inputGroup, { marginBottom: displayTheme.spacing.lg }]}>
            <Text style={[
              styles.inputLabel,
              {
                color: displayTheme.colors.textPrimary,
                fontSize: displayTheme.typography.body.regular.fontSize,
                fontWeight: displayTheme.typography.weights.semibold,
                marginBottom: displayTheme.spacing.sm,
              }
            ]}>
              {t('profile:fields.username', 'Username')}
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: usernameError ? '#EF4444' : displayTheme.colors.border,
                  backgroundColor: displayTheme.colors.background,
                  color: displayTheme.colors.textPrimary,
                  borderRadius: displayTheme.borderRadius.md,
                  paddingHorizontal: displayTheme.components.input.paddingHorizontal,
                  height: displayTheme.components.input.height,
                  fontSize: displayTheme.components.input.fontSize,
                },
              ]}
              value={username}
              onChangeText={setUsername}
              placeholder={t('profile:placeholders.enterUsername', 'Enter username')}
              placeholderTextColor={displayTheme.colors.textSecondary}
              autoCapitalize="none"
              accessible={true}
              accessibilityLabel={t('profile:fields.username', 'Username')}
              accessibilityHint={t('profile:edit.usernameHint', 'Enter a unique username, optional field')}
              accessibilityValue={{ text: username }}
            />
            {usernameError && (
              <Text style={[
                styles.errorText,
                {
                  fontSize: displayTheme.typography.body.small.fontSize,
                  marginTop: displayTheme.spacing.xs,
                }
              ]}>
                {usernameError}
              </Text>
            )}
          </View>

          <View style={[styles.inputGroup, { marginBottom: displayTheme.spacing.lg }]}>
            <View style={[
              styles.labelRow,
              {
                marginBottom: displayTheme.spacing.sm,
              }
            ]}>
              <Text style={[
                styles.inputLabel,
                {
                  color: displayTheme.colors.textPrimary,
                  fontSize: displayTheme.typography.body.regular.fontSize,
                  fontWeight: displayTheme.typography.weights.semibold,
                }
              ]}>
                {t('profile:fields.bio', 'Bio')}
              </Text>
              <Text style={[
                styles.charCount,
                {
                  color: charCount > maxChars ? '#EF4444' : displayTheme.colors.textSecondary,
                  fontSize: displayTheme.typography.body.small.fontSize,
                }
              ]}>
                {charCount}/{maxChars}
              </Text>
            </View>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  borderColor: bioError ? '#EF4444' : displayTheme.colors.border,
                  backgroundColor: displayTheme.colors.background,
                  color: displayTheme.colors.textPrimary,
                  borderRadius: displayTheme.borderRadius.md,
                  paddingHorizontal: displayTheme.components.input.paddingHorizontal,
                  paddingVertical: displayTheme.spacing.md,
                  fontSize: displayTheme.components.input.fontSize,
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
              accessible={true}
              accessibilityLabel={t('profile:fields.bio', 'Bio')}
              accessibilityHint={t('profile:edit.bioHint', 'Write a short bio about yourself, maximum {{maxChars}} characters', { maxChars })}
              accessibilityValue={{ text: bio }}
            />
            {bioError && (
              <Text style={[
                styles.errorText,
                {
                  fontSize: displayTheme.typography.body.small.fontSize,
                  marginTop: displayTheme.spacing.xs,
                }
              ]}>
                {bioError}
              </Text>
            )}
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
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={t('profile:edit.colorOption', 'Color option {{color}}', { color })}
                  accessibilityHint={t('profile:edit.selectColorHint', 'Double tap to select this color as your favorite')}
                  accessibilityState={{ selected: favoriteColor === color }}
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
        <View style={[
          styles.section,
          {
            backgroundColor: displayTheme.colors.surface,
            padding: displayTheme.components.card.padding,
            borderRadius: displayTheme.borderRadius.lg,
            marginTop: displayTheme.spacing.sectionSpacing,
            ...displayTheme.shadows.sm,
          }
        ]}>
          <Text style={[
            styles.sectionTitle,
            {
              color: displayTheme.colors.textPrimary,
              fontSize: displayTheme.typography.headings.h4.fontSize,
              fontWeight: displayTheme.typography.headings.h4.fontWeight,
              marginBottom: displayTheme.spacing.md,
            }
          ]}>
            {t('profile:sections.preferences', 'Preferences')}
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {t('profile:fields.mode', 'Mode')}
            </Text>
            <View style={[styles.modeSelector, { gap: displayTheme.spacing.md }]}>
              <TouchableOpacity
                style={[
                  styles.modeButton,
                  {
                    paddingVertical: displayTheme.spacing.md,
                    borderRadius: displayTheme.borderRadius.md,
                    borderWidth: 2,
                    borderColor: mode === 'pro' ? displayTheme.colors.primary : displayTheme.colors.border,
                    backgroundColor: mode === 'pro' ? displayTheme.colors.primary : 'transparent',
                  }
                ]}
                onPress={() => {
                  setMode('pro');
                  setDisplayMode('pro'); // Update ThemeContext immediately
                }}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.modeButtonText,
                  {
                    fontSize: displayTheme.typography.body.regular.fontSize,
                    fontWeight: displayTheme.typography.weights.semibold,
                    color: mode === 'pro' ? '#FFFFFF' : displayTheme.colors.textSecondary,
                  }
                ]}>
                  Pro
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modeButton,
                  {
                    paddingVertical: displayTheme.spacing.md,
                    borderRadius: displayTheme.borderRadius.md,
                    borderWidth: 2,
                    borderColor: mode === 'play' ? displayTheme.colors.primary : displayTheme.colors.border,
                    backgroundColor: mode === 'play' ? displayTheme.colors.primary : 'transparent',
                  }
                ]}
                onPress={() => {
                  setMode('play');
                  setDisplayMode('play'); // Update ThemeContext immediately
                }}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.modeButtonText,
                  {
                    fontSize: displayTheme.typography.body.regular.fontSize,
                    fontWeight: displayTheme.typography.weights.semibold,
                    color: mode === 'play' ? '#FFFFFF' : displayTheme.colors.textSecondary,
                  }
                ]}>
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
        <View style={[
          styles.section,
          {
            backgroundColor: displayTheme.colors.surface,
            padding: displayTheme.components.card.padding,
            borderRadius: displayTheme.borderRadius.lg,
            marginTop: displayTheme.spacing.sectionSpacing,
            ...displayTheme.shadows.sm,
          }
        ]}>
          <Text style={[
            styles.sectionTitle,
            {
              color: displayTheme.colors.textPrimary,
              fontSize: displayTheme.typography.headings.h4.fontSize,
              fontWeight: displayTheme.typography.headings.h4.fontWeight,
              marginBottom: displayTheme.spacing.md,
            }
          ]}>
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
              accessible={true}
              accessibilityRole="switch"
              accessibilityLabel={t('settings:notifications.pushNotifications', 'Push Notifications')}
              accessibilityHint={t('settings:notifications.pushHint', 'Toggle to enable or disable push notifications')}
              accessibilityState={{ checked: notificationsEnabled }}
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
                  {t('settings:notifications.quietHours', 'Quiet Hours')}
                </Text>
                <Switch
                  value={quietHoursEnabled}
                  onValueChange={setQuietHoursEnabled}
                  trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {quietHoursEnabled && (
                <View style={[styles.quietHoursContainer, { backgroundColor: displayTheme.colors.background, borderRadius: isPro ? 6 : 8 }]}>
                  <Text style={[styles.quietHoursLabel, { color: displayTheme.colors.textSecondary, fontSize: isPro ? 12 : 13 }]}>
                    {t('settings:notifications.quietHoursDescription', 'Notifications will be silenced during these hours')}
                  </Text>
                  <View style={styles.timePickerRow}>
                    <View style={styles.timePickerItem}>
                      <Text style={[styles.timeLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 12 : 13 }]}>
                        {t('settings:notifications.startTime', 'Start')}
                      </Text>
                      <Text style={[styles.timeValue, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 16 : 18 }]}>
                        {quietHoursStart}
                      </Text>
                    </View>
                    <Text style={[styles.timeSeparator, { color: displayTheme.colors.textSecondary }]}>-</Text>
                    <View style={styles.timePickerItem}>
                      <Text style={[styles.timeLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 12 : 13 }]}>
                        {t('settings:notifications.endTime', 'End')}
                      </Text>
                      <Text style={[styles.timeValue, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 16 : 18 }]}>
                        {quietHoursEnd}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Notification Categories */}
              <View style={[styles.categoriesContainer, { marginTop: 16 }]}>
                <Text style={[styles.categoriesTitle, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 13 : 14, marginBottom: 12 }]}>
                  {t('settings:notifications.categories', 'Notification Categories')}
                </Text>

                <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
                  <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
                    {t('settings:notifications.tasks', 'Tasks & Missions')}
                  </Text>
                  <Switch
                    value={notificationCategories.tasks}
                    onValueChange={(value) => setNotificationCategories({ ...notificationCategories, tasks: value })}
                    trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
                  <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
                    {t('settings:notifications.calendar', 'Calendar Events')}
                  </Text>
                  <Switch
                    value={notificationCategories.calendar}
                    onValueChange={(value) => setNotificationCategories({ ...notificationCategories, calendar: value })}
                    trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
                  <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
                    {t('settings:notifications.budget', 'Budget & Spending')}
                  </Text>
                  <Switch
                    value={notificationCategories.budget}
                    onValueChange={(value) => setNotificationCategories({ ...notificationCategories, budget: value })}
                    trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
                  <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
                    {t('settings:notifications.health', 'Health & Wellness')}
                  </Text>
                  <Switch
                    value={notificationCategories.health}
                    onValueChange={(value) => setNotificationCategories({ ...notificationCategories, health: value })}
                    trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
                  <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
                    {t('settings:notifications.chat', 'Chat Messages')}
                  </Text>
                  <Switch
                    value={notificationCategories.chat}
                    onValueChange={(value) => setNotificationCategories({ ...notificationCategories, chat: value })}
                    trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
                  <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
                    {t('settings:notifications.achievements', 'Achievements & Rewards')}
                  </Text>
                  <Switch
                    value={notificationCategories.achievements}
                    onValueChange={(value) => setNotificationCategories({ ...notificationCategories, achievements: value })}
                    trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
                  <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary, fontSize: isPro ? 14 : 16 }]}>
                    {t('settings:notifications.family', 'Family Updates')}
                  </Text>
                  <Switch
                    value={notificationCategories.family}
                    onValueChange={(value) => setNotificationCategories({ ...notificationCategories, family: value })}
                    trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>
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
    width: 44,
    height: 44,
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
    width: 44,
    height: 44,
    borderRadius: 22,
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
  saveContainer: {
    minWidth: 80,
    alignItems: 'flex-end',
  },
  savingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  savingText: {
    fontSize: 14,
    color: '#6B7280',
  },
  savedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  savedText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  charCount: {
    fontSize: 12,
    color: '#6B7280',
  },
  quietHoursContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  quietHoursLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
  },
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  timePickerItem: {
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  timeSeparator: {
    fontSize: 20,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  categoriesContainer: {
    marginTop: 16,
  },
  categoriesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
});
