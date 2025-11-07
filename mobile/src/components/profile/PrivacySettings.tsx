import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Switch,
  Radio,
  FormControl,
  Divider,
  Spinner,
} from 'native-base';
import { useI18n } from '@/i18n/hooks';

interface PrivacySettings {
  profileVisibility: 'public' | 'family' | 'private';
  showActivityFeed: boolean;
  showAchievements: boolean;
  showStats: boolean;
  allowFamilyChat: boolean;
  allowDirectMessages: boolean;
}

interface PrivacySettingsProps {
  userId: string;
  privacySettings: PrivacySettings;
  onUpdate: (settings: Partial<PrivacySettings>) => void;
  mode?: 'pro' | 'play';
  editable?: boolean;
}

/**
 * PrivacySettings Component
 *
 * Allows users to control who can see their profile information and
 * how they can be contacted by other family members.
 *
 * Features:
 * - Profile visibility control (public/family/private)
 * - Toggle visibility of activity feed, achievements, and stats
 * - Control family chat and direct message permissions
 * - Auto-save with visual feedback
 * - Support for Pro and Play modes
 * - Full i18n support
 */
export function PrivacySettings({
  privacySettings,
  onUpdate,
  mode = 'pro',
  editable = true,
}: PrivacySettingsProps) {
  const { t } = useI18n();
  const [isSaving, setIsSaving] = useState(false);

  // Styling based on mode
  const cardPadding = mode === 'play' ? 5 : 4;
  const borderRadius = mode === 'play' ? 16 : 8;
  const spacing = mode === 'play' ? 4 : 3;

  /**
   * Handle setting updates with auto-save
   */
  const handleUpdate = async (updates: Partial<PrivacySettings>) => {
    if (!editable) return;

    setIsSaving(true);
    try {
      await onUpdate(updates);
      // Show success feedback after short delay
      setTimeout(() => {
        setIsSaving(false);
      }, 300);
    } catch (error) {
      console.error('Failed to update privacy settings:', error);
      setIsSaving(false);
    }
  };

  /**
   * Handle profile visibility change
   */
  const handleVisibilityChange = (value: string) => {
    handleUpdate({
      profileVisibility: value as 'public' | 'family' | 'private',
    });
  };

  /**
   * Handle toggle switch changes
   */
  const handleToggle = (key: keyof PrivacySettings, value: boolean) => {
    handleUpdate({ [key]: value });
  };

  return (
    <Box
      bg="white"
      borderRadius={borderRadius}
      p={cardPadding}
      shadow={mode === 'play' ? 2 : 1}
    >
      <VStack space={spacing}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center">
          <Text
            fontSize={mode === 'play' ? 'xl' : 'lg'}
            fontWeight="bold"
            color="gray.800"
          >
            {t('profile:privacy.title', 'Privacy Settings')}
          </Text>
          {isSaving && <Spinner size="sm" color="primary.500" />}
        </HStack>

        <Text fontSize="sm" color="gray.600">
          {t(
            'profile:privacy.description',
            'Control who can see your information and interact with you'
          )}
        </Text>

        <Divider my={2} />

        {/* Profile Visibility */}
        <FormControl>
          <FormControl.Label>
            <Text fontWeight="600" color="gray.700">
              {t('profile:privacy.profileVisibility', 'Profile Visibility')}
            </Text>
          </FormControl.Label>
          <Radio.Group
            name="profileVisibility"
            value={privacySettings.profileVisibility}
            onChange={handleVisibilityChange}
            isDisabled={!editable}
          >
            <VStack space={2}>
              <Radio value="public" my={1}>
                <VStack ml={2}>
                  <Text fontWeight="500">
                    {t('profile:privacy.public', 'Public')}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {t(
                      'profile:privacy.publicDescription',
                      'Everyone can see your profile'
                    )}
                  </Text>
                </VStack>
              </Radio>
              <Radio value="family" my={1}>
                <VStack ml={2}>
                  <Text fontWeight="500">
                    {t('profile:privacy.family', 'Family Only')}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {t(
                      'profile:privacy.familyDescription',
                      'Only family members can see your profile'
                    )}
                  </Text>
                </VStack>
              </Radio>
              <Radio value="private" my={1}>
                <VStack ml={2}>
                  <Text fontWeight="500">
                    {t('profile:privacy.private', 'Private')}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {t(
                      'profile:privacy.privateDescription',
                      'Only you can see your profile'
                    )}
                  </Text>
                </VStack>
              </Radio>
            </VStack>
          </Radio.Group>
        </FormControl>

        <Divider my={2} />

        {/* What Others Can See */}
        <Text fontWeight="600" color="gray.700" mb={2}>
          {t('profile:privacy.whatOthersCanSee', 'What Others Can See')}
        </Text>

        {/* Show Activity Feed */}
        <FormControl>
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1} mr={4}>
              <Text fontWeight="500">
                {t('profile:privacy.showActivityFeed', 'Activity Feed')}
              </Text>
              <Text fontSize="xs" color="gray.500">
                {t(
                  'profile:privacy.showActivityFeedDescription',
                  'Show your recent activities and updates'
                )}
              </Text>
            </VStack>
            <Switch
              isChecked={privacySettings.showActivityFeed}
              onToggle={(value) => handleToggle('showActivityFeed', value)}
              isDisabled={!editable}
              colorScheme="primary"
            />
          </HStack>
        </FormControl>

        {/* Show Achievements */}
        <FormControl mt={3}>
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1} mr={4}>
              <Text fontWeight="500">
                {t('profile:privacy.showAchievements', 'Achievements')}
              </Text>
              <Text fontSize="xs" color="gray.500">
                {t(
                  'profile:privacy.showAchievementsDescription',
                  'Display your earned achievements and badges'
                )}
              </Text>
            </VStack>
            <Switch
              isChecked={privacySettings.showAchievements}
              onToggle={(value) => handleToggle('showAchievements', value)}
              isDisabled={!editable}
              colorScheme="primary"
            />
          </HStack>
        </FormControl>

        {/* Show Stats */}
        <FormControl mt={3}>
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1} mr={4}>
              <Text fontWeight="500">
                {t('profile:privacy.showStats', 'Statistics')}
              </Text>
              <Text fontSize="xs" color="gray.500">
                {t(
                  'profile:privacy.showStatsDescription',
                  'Show your XP, level, and progress statistics'
                )}
              </Text>
            </VStack>
            <Switch
              isChecked={privacySettings.showStats}
              onToggle={(value) => handleToggle('showStats', value)}
              isDisabled={!editable}
              colorScheme="primary"
            />
          </HStack>
        </FormControl>

        <Divider my={2} />

        {/* Communication Settings */}
        <Text fontWeight="600" color="gray.700" mb={2}>
          {t('profile:privacy.communication', 'Communication')}
        </Text>

        {/* Allow Family Chat */}
        <FormControl>
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1} mr={4}>
              <Text fontWeight="500">
                {t('profile:privacy.allowFamilyChat', 'Family Chat')}
              </Text>
              <Text fontSize="xs" color="gray.500">
                {t(
                  'profile:privacy.allowFamilyChatDescription',
                  'Participate in family group conversations'
                )}
              </Text>
            </VStack>
            <Switch
              isChecked={privacySettings.allowFamilyChat}
              onToggle={(value) => handleToggle('allowFamilyChat', value)}
              isDisabled={!editable}
              colorScheme="primary"
            />
          </HStack>
        </FormControl>

        {/* Allow Direct Messages */}
        <FormControl mt={3}>
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1} mr={4}>
              <Text fontWeight="500">
                {t('profile:privacy.allowDirectMessages', 'Direct Messages')}
              </Text>
              <Text fontSize="xs" color="gray.500">
                {t(
                  'profile:privacy.allowDirectMessagesDescription',
                  'Allow family members to send you private messages'
                )}
              </Text>
            </VStack>
            <Switch
              isChecked={privacySettings.allowDirectMessages}
              onToggle={(value) => handleToggle('allowDirectMessages', value)}
              isDisabled={!editable}
              colorScheme="primary"
            />
          </HStack>
        </FormControl>
      </VStack>
    </Box>
  );
}

export default PrivacySettings;
