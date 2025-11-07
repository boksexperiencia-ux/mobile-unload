import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Switch,
  Select,
  CheckIcon,
  Input,
  FormControl,
  Slider,
  Button,
  Icon,
  Divider,
  useToast,
  Badge,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useAppSelector } from '@/store';
import { selectFamilyMembers } from '@/features/family/store/familySlice';
import { selectUser } from '@/features/auth/store/authSlice';
import { permissionService } from '@/services/permissionService';
import type { Member } from '@/types/family';

/**
 * Enhanced ParentalControlSettingsScreen
 *
 * Allows parents to configure per-member parental controls including:
 * - Content filtering level
 * - Spending limits
 * - Screen time limits
 * - Time restrictions
 * - Approval requirements
 */
export const ParentalControlSettingsScreen: React.FC = () => {
  const { t } = useI18n();
  const toast = useToast();

  const currentUser = useAppSelector(selectUser);
  const familyMembers = useAppSelector(selectFamilyMembers);

  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [parentalControlsEnabled, setParentalControlsEnabled] = useState(false);
  const [contentFilterLevel, setContentFilterLevel] = useState<
    'none' | 'low' | 'medium' | 'high'
  >('none');
  const [spendingLimit, setSpendingLimit] = useState(50);
  const [screenTimeLimit, setScreenTimeLimit] = useState(120);
  const [approvalRequired, setApprovalRequired] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Get child members (exclude parents/guardians)
  const childMembers = familyMembers.filter(
    (member) => member.role === 'CHILD' || member.role === 'HELPER' || member.role === 'GUEST'
  );

  // Set default selected member
  useEffect(() => {
    if (childMembers.length > 0 && !selectedMemberId) {
      setSelectedMemberId(childMembers[0].id);
    }
  }, [childMembers]);

  // Load settings for selected member
  useEffect(() => {
    if (selectedMemberId) {
      loadMemberSettings(selectedMemberId);
    }
  }, [selectedMemberId]);

  /**
   * Load settings for a member
   */
  const loadMemberSettings = async (memberId: string) => {
    try {
      const role = permissionService.getRoleDefinition('child'); // Default to child role
      if (role) {
        setSpendingLimit(role.spendingLimit || 50);
        setScreenTimeLimit(role.screenTimeLimit || 120);
      }
      // TODO: Load actual member-specific settings from API
    } catch (error) {
      console.error('Failed to load member settings:', error);
    }
  };

  /**
   * Save settings for selected member
   */
  const handleSave = async () => {
    if (!currentUser || !selectedMemberId) return;

    setIsSaving(true);
    try {
      // Save content filter
      if (parentalControlsEnabled) {
        await permissionService.setContentFilter(
          currentUser.id,
          selectedMemberId,
          contentFilterLevel
        );
      }

      // TODO: Save spending and screen time limits via API

      toast.show({
        title: t('settings:parentalControl.saved', 'Settings Saved'),
        description: t(
          'settings:parentalControl.savedDescription',
          'Parental control settings updated successfully'
        ),
        status: 'success',
      });
    } catch (error) {
      console.error('Failed to save parental control settings:', error);
      toast.show({
        title: t('common:errors.saveFailed', 'Save Failed'),
        description: t('common:errors.tryAgain', 'Please try again'),
        status: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Get selected member
   */
  const selectedMember = childMembers.find((m) => m.id === selectedMemberId);

  /**
   * Get content filter label
   */
  const getFilterLabel = (level: string): string => {
    return t(`profile:restrictions.${level}`, level);
  };

  /**
   * Get filter color
   */
  const getFilterColor = (level: string): string => {
    const colors: Record<string, string> = {
      none: 'gray.500',
      low: 'green.500',
      medium: 'orange.500',
      high: 'red.500',
    };
    return colors[level] || 'gray.500';
  };

  return (
    <Box flex={1} bg="gray.50" safeArea>
      <ScrollView>
        <VStack space={4} p={4}>
          {/* Header */}
          <VStack space={2}>
            <Text fontSize="2xl" fontWeight="bold">
              {t('settings:parentalControl.title', 'Parental Control Settings')}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {t(
                'settings:parentalControl.description',
                'Manage safety and restrictions for family members'
              )}
            </Text>
          </VStack>

          {/* Member Selector */}
          <FormControl>
            <FormControl.Label>
              <Text fontWeight="600">
                {t('settings:parentalControl.selectMember', 'Select Family Member')}
              </Text>
            </FormControl.Label>
            <Select
              selectedValue={selectedMemberId}
              onValueChange={setSelectedMemberId}
              _selectedItem={{
                bg: 'primary.100',
                endIcon: <CheckIcon size="5" />,
              }}
              placeholder={t('settings:parentalControl.chooseMember', 'Choose a member')}
            >
              {childMembers.map((member) => (
                <Select.Item
                  key={member.id}
                  label={`${member.name} (${member.role})`}
                  value={member.id}
                />
              ))}
            </Select>
          </FormControl>

          {/* Selected Member Card */}
          {selectedMember && (
            <Box bg="white" p={4} borderRadius={8} shadow={1}>
              <HStack space={3} alignItems="center">
                <Box
                  w="50px"
                  h="50px"
                  borderRadius="full"
                  bg="primary.500"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Text color="white" fontWeight="bold" fontSize="lg">
                    {selectedMember.name.charAt(0).toUpperCase()}
                  </Text>
                </Box>
                <VStack flex={1}>
                  <Text fontWeight="600" fontSize="md">
                    {selectedMember.name}
                  </Text>
                  <Badge colorScheme="purple" alignSelf="flex-start">
                    {t(`profile:roles.${selectedMember.role.toLowerCase()}`, selectedMember.role)}
                  </Badge>
                </VStack>
              </HStack>
            </Box>
          )}

          {/* Enable Parental Controls */}
          <Box bg="white" p={4} borderRadius={8} shadow={1}>
            <HStack justifyContent="space-between" alignItems="center">
              <VStack flex={1} mr={4}>
                <Text fontWeight="600" fontSize="md">
                  {t('settings:parentalControl.enable', 'Enable Parental Controls')}
                </Text>
                <Text fontSize="sm" color="gray.600">
                  {t(
                    'settings:parentalControl.enableDescription',
                    'Activate safety features and restrictions'
                  )}
                </Text>
              </VStack>
              <Switch
                isChecked={parentalControlsEnabled}
                onToggle={setParentalControlsEnabled}
                colorScheme="primary"
                size="lg"
              />
            </HStack>
          </Box>

          {/* Settings (only shown when enabled) */}
          {parentalControlsEnabled && selectedMember && (
            <VStack space={4}>
              {/* Content Filter */}
              <Box bg="white" p={4} borderRadius={8} shadow={1}>
                <VStack space={3}>
                  <HStack justifyContent="space-between" alignItems="center">
                    <Text fontWeight="600" fontSize="md">
                      {t('profile:restrictions.contentFilter', 'Content Filter')}
                    </Text>
                    <Badge colorScheme={getFilterColor(contentFilterLevel).split('.')[0]}>
                      {getFilterLabel(contentFilterLevel)}
                    </Badge>
                  </HStack>
                  <Text fontSize="sm" color="gray.600">
                    {t(
                      'settings:parentalControl.contentFilterDescription',
                      'Filter inappropriate content based on level'
                    )}
                  </Text>
                  <Slider
                    value={['none', 'low', 'medium', 'high'].indexOf(contentFilterLevel)}
                    minValue={0}
                    maxValue={3}
                    step={1}
                    onChange={(value) => {
                      const levels: Array<'none' | 'low' | 'medium' | 'high'> = [
                        'none',
                        'low',
                        'medium',
                        'high',
                      ];
                      setContentFilterLevel(levels[value]);
                    }}
                    colorScheme="primary"
                  >
                    <Slider.Track>
                      <Slider.FilledTrack />
                    </Slider.Track>
                    <Slider.Thumb />
                  </Slider>
                  <HStack justifyContent="space-between">
                    <Text fontSize="xs" color="gray.500">
                      {t('profile:restrictions.none', 'None')}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      {t('profile:restrictions.high', 'High')}
                    </Text>
                  </HStack>
                </VStack>
              </Box>

              {/* Spending Limit */}
              <Box bg="white" p={4} borderRadius={8} shadow={1}>
                <VStack space={3}>
                  <Text fontWeight="600" fontSize="md">
                    {t('profile:restrictions.spendingLimit', 'Spending Limit')}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    {t(
                      'settings:parentalControl.spendingLimitDescription',
                      'Maximum tickets per week: {{limit}}',
                      { limit: spendingLimit }
                    )}
                  </Text>
                  <FormControl>
                    <Input
                      keyboardType="numeric"
                      value={String(spendingLimit)}
                      onChangeText={(value) => setSpendingLimit(parseInt(value) || 0)}
                      placeholder="50"
                      InputRightElement={
                        <Text fontSize="sm" color="gray.500" mr={3}>
                          {t('common:ticketsPerWeek', 'tickets/week')}
                        </Text>
                      }
                    />
                  </FormControl>
                </VStack>
              </Box>

              {/* Screen Time Limit */}
              <Box bg="white" p={4} borderRadius={8} shadow={1}>
                <VStack space={3}>
                  <Text fontWeight="600" fontSize="md">
                    {t('profile:restrictions.screenTimeLimit', 'Screen Time Limit')}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    {t(
                      'settings:parentalControl.screenTimeLimitDescription',
                      'Maximum minutes per day: {{limit}}',
                      { limit: screenTimeLimit }
                    )}
                  </Text>
                  <FormControl>
                    <Input
                      keyboardType="numeric"
                      value={String(screenTimeLimit)}
                      onChangeText={(value) => setScreenTimeLimit(parseInt(value) || 0)}
                      placeholder="120"
                      InputRightElement={
                        <Text fontSize="sm" color="gray.500" mr={3}>
                          {t('common:minutesPerDay', 'min/day')}
                        </Text>
                      }
                    />
                  </FormControl>
                </VStack>
              </Box>

              {/* Approval Required */}
              <Box bg="white" p={4} borderRadius={8} shadow={1}>
                <HStack justifyContent="space-between" alignItems="center">
                  <VStack flex={1} mr={4}>
                    <Text fontWeight="600" fontSize="md">
                      {t(
                        'settings:parentalControl.approvalRequired',
                        'Approval Required'
                      )}
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      {t(
                        'settings:parentalControl.approvalDescription',
                        'Require parent approval for purchases and actions'
                      )}
                    </Text>
                  </VStack>
                  <Switch
                    isChecked={approvalRequired}
                    onToggle={setApprovalRequired}
                    colorScheme="primary"
                  />
                </HStack>
              </Box>

              <Divider />

              {/* Save Button */}
              <Button
                size="lg"
                colorScheme="primary"
                onPress={handleSave}
                isLoading={isSaving}
                leftIcon={<Icon as={MaterialIcons} name="save" />}
              >
                {t('common:buttons.saveChanges', 'Save Changes')}
              </Button>
            </VStack>
          )}
        </VStack>
      </ScrollView>
    </Box>
  );
};

export default ParentalControlSettingsScreen;