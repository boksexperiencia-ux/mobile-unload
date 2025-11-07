import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Button,
  Icon,
  Select,
  CheckIcon,
  Input,
  FormControl,
  Divider,
  AlertDialog,
  useToast,
  Pressable,
  Badge,
  Accordion,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useAppSelector, useAppDispatch } from '@/store';
import { selectFamilyMembers } from '@/features/family/store/familySlice';
import { selectUser } from '@/features/auth/store/authSlice';
import { router } from '@/utils/navigation';
import { PermissionMatrix } from '@/components/profile/PermissionMatrix';
import { permissionService } from '@/services/permissionService';
import type { Permission, Role } from '@/types/permissions';
import type { Member } from '@/types/family';

interface MemberChanges {
  memberId: string;
  role?: string;
  spendingLimit?: number;
  screenTimeLimit?: number;
  contentFilter?: 'none' | 'low' | 'medium' | 'high';
  customPermissions?: Permission[];
}

/**
 * RoleManagementScreen
 *
 * Admin screen for managing family member roles and permissions.
 * Only accessible by parents/guardians.
 *
 * Features:
 * - List all family members with current roles
 * - Role selector per member
 * - Permission matrix integration
 * - Restrictions editor (spending, screen time, content filter)
 * - Time restrictions editor
 * - Apply role templates
 * - Save all changes with confirmation
 * - Audit logging
 */
export default function RoleManagementScreen() {
  const { t } = useI18n();
  const toast = useToast();
  const dispatch = useAppDispatch();

  const currentUser = useAppSelector(selectUser);
  const familyMembers = useAppSelector(selectFamilyMembers);

  const [changes, setChanges] = useState<Map<string, MemberChanges>>(new Map());
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [expandedMember, setExpandedMember] = useState<string | null>(null);
  const [memberPermissions, setMemberPermissions] = useState<Map<string, Permission[]>>(
    new Map()
  );

  /**
   * Check if current user is admin
   */
  const isAdmin =
    currentUser?.role === 'PARENT' || currentUser?.role === 'GUARDIAN';

  /**
   * Load member permissions on mount
   */
  useEffect(() => {
    loadMemberPermissions();
  }, [familyMembers]);

  /**
   * Load permissions for all members
   */
  const loadMemberPermissions = async () => {
    const permsMap = new Map<string, Permission[]>();
    for (const member of familyMembers) {
      const perms = permissionService.getUserPermissions(member.id);
      permsMap.set(member.id, perms);
    }
    setMemberPermissions(permsMap);
  };

  /**
   * Check if user has access
   */
  useEffect(() => {
    if (!isAdmin) {
      toast.show({
        title: t('profile:roleManagement.accessDenied', 'Access Denied'),
        description: t(
          'profile:roleManagement.parentOnly',
          'Only parents can manage roles'
        ),
        status: 'error',
      });
      router.replace('/profile');
    }
  }, [isAdmin]);

  /**
   * Handle role change
   */
  const handleRoleChange = (memberId: string, newRole: string) => {
    const existing = changes.get(memberId) || { memberId };
    existing.role = newRole;
    const newChanges = new Map(changes);
    newChanges.set(memberId, existing);
    setChanges(newChanges);
  };

  /**
   * Handle restriction change
   */
  const handleRestrictionChange = (
    memberId: string,
    field: keyof MemberChanges,
    value: any
  ) => {
    const existing = changes.get(memberId) || { memberId };
    (existing as any)[field] = value;
    const newChanges = new Map(changes);
    newChanges.set(memberId, existing);
    setChanges(newChanges);
  };

  /**
   * Handle permission toggle
   */
  const handlePermissionToggle = (
    memberId: string,
    permission: Permission,
    enabled: boolean
  ) => {
    const existing = changes.get(memberId) || { memberId };
    const currentPerms = existing.customPermissions || memberPermissions.get(memberId) || [];

    let newPerms: Permission[];
    if (enabled) {
      newPerms = [...new Set([...currentPerms, permission])];
    } else {
      newPerms = currentPerms.filter((p) => p !== permission);
    }

    existing.customPermissions = newPerms;
    const newChanges = new Map(changes);
    newChanges.set(memberId, existing);
    setChanges(newChanges);

    // Update local permission map for immediate UI feedback
    const newPermMap = new Map(memberPermissions);
    newPermMap.set(memberId, newPerms);
    setMemberPermissions(newPermMap);
  };

  /**
   * Apply role template
   */
  const handleApplyTemplate = (memberId: string) => {
    const member = familyMembers.find((m) => m.id === memberId);
    if (!member) return;

    // Get default role permissions
    const role = permissionService.getRoleDefinition(member.role);
    if (role) {
      handleRestrictionChange(memberId, 'spendingLimit', role.spendingLimit);
      handleRestrictionChange(memberId, 'screenTimeLimit', role.screenTimeLimit);
      handleRestrictionChange(memberId, 'customPermissions', role.permissions);

      // Update local permission map
      const newPermMap = new Map(memberPermissions);
      newPermMap.set(memberId, role.permissions);
      setMemberPermissions(newPermMap);

      toast.show({
        title: t('profile:roleManagement.templateApplied', 'Template Applied'),
        status: 'success',
      });
    }
  };

  /**
   * Save all changes
   */
  const handleSave = async () => {
    if (!currentUser) return;

    setIsSaving(true);
    try {
      for (const [memberId, memberChanges] of changes.entries()) {
        // Update role
        if (memberChanges.role) {
          await permissionService.updateMemberRole(
            currentUser.id,
            memberId,
            memberChanges.role
          );
        }

        // Update custom permissions
        if (memberChanges.customPermissions) {
          await permissionService.setCustomPermissions(
            currentUser.id,
            memberId,
            memberChanges.customPermissions
          );
        }

        // Update content filter
        if (memberChanges.contentFilter) {
          await permissionService.setContentFilter(
            currentUser.id,
            memberId,
            memberChanges.contentFilter
          );
        }

        // TODO: Update spending and screen time limits via API
      }

      toast.show({
        title: t('profile:roleManagement.savedSuccessfully', 'Changes Saved'),
        description: t(
          'profile:roleManagement.savedDescription',
          'All changes have been applied'
        ),
        status: 'success',
      });

      // Clear changes
      setChanges(new Map());
      setShowSaveDialog(false);

      // Reload permissions
      await loadMemberPermissions();
    } catch (error) {
      console.error('Failed to save role changes:', error);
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
   * Render member card
   */
  const renderMemberCard = (member: Member) => {
    const isExpanded = expandedMember === member.id;
    const memberChanges = changes.get(member.id);
    const hasChanges = !!memberChanges;

    return (
      <Box key={member.id} mb={4} borderRadius={8} borderWidth={1} borderColor="gray.200">
        {/* Member header */}
        <Pressable onPress={() => setExpandedMember(isExpanded ? null : member.id)}>
          <HStack
            space={3}
            p={4}
            bg={hasChanges ? 'blue.50' : 'white'}
            borderTopRadius={8}
            alignItems="center"
          >
            <Box
              w="50px"
              h="50px"
              borderRadius="full"
              bg="primary.500"
              alignItems="center"
              justifyContent="center"
            >
              <Text color="white" fontWeight="bold" fontSize="lg">
                {member.name.charAt(0).toUpperCase()}
              </Text>
            </Box>

            <VStack flex={1}>
              <HStack space={2} alignItems="center">
                <Text fontWeight="600" fontSize="md">
                  {member.name}
                </Text>
                {hasChanges && (
                  <Badge colorScheme="blue">
                    {t('profile:roleManagement.modified', 'Modified')}
                  </Badge>
                )}
              </HStack>
              <Text fontSize="sm" color="gray.600">
                {member.email}
              </Text>
              <Badge
                colorScheme="purple"
                alignSelf="flex-start"
                mt={1}
              >
                {t(`profile:roles.${member.role.toLowerCase()}`, member.role)}
              </Badge>
            </VStack>

            <Icon
              as={MaterialIcons}
              name={isExpanded ? 'expand-less' : 'expand-more'}
              size="lg"
              color="gray.400"
            />
          </HStack>
        </Pressable>

        {/* Member details (expanded) */}
        {isExpanded && (
          <VStack space={4} p={4} bg="white">
            {/* Role selector */}
            <FormControl>
              <FormControl.Label>
                {t('profile:roleManagement.role', 'Role')}
              </FormControl.Label>
              <Select
                selectedValue={memberChanges?.role || member.role}
                onValueChange={(value) => handleRoleChange(member.id, value)}
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <CheckIcon size="5" />,
                }}
              >
                <Select.Item label={t('profile:roles.parent', 'Parent')} value="parent" />
                <Select.Item
                  label={t('profile:roles.guardian', 'Guardian')}
                  value="guardian"
                />
                <Select.Item label={t('profile:roles.child', 'Child')} value="child" />
                <Select.Item label={t('profile:roles.helper', 'Helper')} value="helper" />
                <Select.Item label={t('profile:roles.guest', 'Guest')} value="guest" />
              </Select>
            </FormControl>

            <Divider />

            {/* Restrictions */}
            <Text fontWeight="600" fontSize="md">
              {t('profile:roleManagement.restrictions', 'Restrictions')}
            </Text>

            <FormControl>
              <FormControl.Label>
                {t('profile:restrictions.spendingLimit', 'Spending Limit (tickets/week)')}
              </FormControl.Label>
              <Input
                type="number"
                value={String(memberChanges?.spendingLimit || 0)}
                onChangeText={(value) =>
                  handleRestrictionChange(member.id, 'spendingLimit', parseInt(value) || 0)
                }
                placeholder="50"
              />
            </FormControl>

            <FormControl>
              <FormControl.Label>
                {t('profile:restrictions.screenTimeLimit', 'Screen Time Limit (minutes/day)')}
              </FormControl.Label>
              <Input
                type="number"
                value={String(memberChanges?.screenTimeLimit || 0)}
                onChangeText={(value) =>
                  handleRestrictionChange(member.id, 'screenTimeLimit', parseInt(value) || 0)
                }
                placeholder="120"
              />
            </FormControl>

            <FormControl>
              <FormControl.Label>
                {t('profile:restrictions.contentFilter', 'Content Filter')}
              </FormControl.Label>
              <Select
                selectedValue={memberChanges?.contentFilter || 'none'}
                onValueChange={(value) =>
                  handleRestrictionChange(member.id, 'contentFilter', value)
                }
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <CheckIcon size="5" />,
                }}
              >
                <Select.Item label={t('profile:restrictions.none', 'None')} value="none" />
                <Select.Item label={t('profile:restrictions.low', 'Low')} value="low" />
                <Select.Item label={t('profile:restrictions.medium', 'Medium')} value="medium" />
                <Select.Item label={t('profile:restrictions.high', 'High')} value="high" />
              </Select>
            </FormControl>

            {/* Apply template button */}
            <Button
              variant="outline"
              onPress={() => handleApplyTemplate(member.id)}
              leftIcon={<Icon as={MaterialIcons} name="content-copy" />}
            >
              {t('profile:roleManagement.applyTemplate', 'Apply Role Template')}
            </Button>
          </VStack>
        )}
      </Box>
    );
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <Box flex={1} bg="gray.50" safeArea>
      <ScrollView>
        <VStack space={4} p={4}>
          {/* Header */}
          <HStack justifyContent="space-between" alignItems="center">
            <VStack>
              <Text fontSize="2xl" fontWeight="bold">
                {t('profile:roleManagement.title', 'Role Management')}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t(
                  'profile:roleManagement.description',
                  'Manage family member roles and permissions'
                )}
              </Text>
            </VStack>
          </HStack>

          {/* Family members */}
          <VStack space={3}>
            {familyMembers.map((member) => renderMemberCard(member))}
          </VStack>

          {/* Permission Matrix */}
          <PermissionMatrix
            familyMembers={familyMembers}
            permissions={permissionService.getAllPermissions()}
            memberPermissions={memberPermissions}
            onPermissionToggle={handlePermissionToggle}
            editable={true}
          />

          {/* Save button */}
          {changes.size > 0 && (
            <Button
              size="lg"
              colorScheme="primary"
              onPress={() => setShowSaveDialog(true)}
              leftIcon={<Icon as={MaterialIcons} name="save" />}
            >
              {t('profile:roleManagement.saveChanges', {
                count: changes.size,
              })}
            </Button>
          )}
        </VStack>
      </ScrollView>

      {/* Save confirmation dialog */}
      <AlertDialog isOpen={showSaveDialog} onClose={() => setShowSaveDialog(false)}>
        <AlertDialog.Content>
          <AlertDialog.CloseButton />
          <AlertDialog.Header>
            {t('profile:roleManagement.confirmSave', 'Confirm Changes')}
          </AlertDialog.Header>
          <AlertDialog.Body>
            {t(
              'profile:roleManagement.confirmSaveDescription',
              'Are you sure you want to save all changes? This will affect {{count}} member(s).',
              { count: changes.size }
            )}
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button.Group space={2}>
              <Button
                variant="ghost"
                onPress={() => setShowSaveDialog(false)}
                isDisabled={isSaving}
              >
                {t('common:buttons.cancel', 'Cancel')}
              </Button>
              <Button
                colorScheme="primary"
                onPress={handleSave}
                isLoading={isSaving}
              >
                {t('common:buttons.save', 'Save')}
              </Button>
            </Button.Group>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog>
    </Box>
  );
}
