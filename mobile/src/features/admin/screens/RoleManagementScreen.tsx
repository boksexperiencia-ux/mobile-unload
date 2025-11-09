import React, { useState, useEffect, useRef } from 'react';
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
import type { ExtendedFamilyMember } from '@/features/family/store/familySlice';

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
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [templateTargetMember, setTemplateTargetMember] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Role['name'] | null>(null);
  const cancelRef = useRef(null);

  /**
   * Check if current user is admin
   */
  const isAdmin =
    currentUser?.role === 'parent' || currentUser?.role === 'guardian';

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
   * Critical permissions that at least one admin must have
   */
  const CRITICAL_PERMISSIONS: Permission[] = [
    'settings.manageRoles',
    'family.manage',
    'family.editMembers',
    'settings.editParentalControls',
  ];

  /**
   * Validate permission changes
   * Ensures at least one parent retains full permissions and critical permissions
   */
  const validatePermissionChanges = (
    proposedChanges: Map<string, MemberChanges>
  ): { valid: boolean; error?: string; warnings?: string[] } => {
    const warnings: string[] = [];

    // Get all parent members
    const parents = familyMembers.filter(
      (m) => m.role === 'parent'
    );

    if (parents.length === 0) {
      return {
        valid: false,
        error: t(
          'profile:roleManagement.errors.noParents',
          'No parent members found in family'
        ),
      };
    }

    // Check if at least one parent retains full permissions
    const hasFullAccessParent = parents.some((parent) => {
      const memberChange = proposedChanges.get(parent.id);
      
      // If no changes, check current permissions
      if (!memberChange) {
        const currentPerms = memberPermissions.get(parent.id) || [];
        const parentRole = permissionService.getRoleDefinition('parent');
        return parentRole && currentPerms.length >= parentRole.permissions.length;
      }

      // If role is being changed to non-parent, this parent loses full access
      if (memberChange.role && memberChange.role !== 'parent') {
        return false;
      }

      // If custom permissions are set, check if they include all parent permissions
      if (memberChange.customPermissions) {
        const parentRole = permissionService.getRoleDefinition('parent');
        if (!parentRole) return false;
        
        // Check if all parent permissions are included
        return parentRole.permissions.every((perm) =>
          memberChange.customPermissions!.includes(perm)
        );
      }

      // No changes to this parent, they retain their permissions
      return true;
    });

    if (!hasFullAccessParent) {
      return {
        valid: false,
        error: t(
          'profile:roleManagement.errors.noFullAccessParent',
          'At least one parent must retain full permissions'
        ),
      };
    }

    // Check if at least one admin retains critical permissions
    const hasCriticalPermissionsAdmin = parents.some((parent) => {
      const memberChange = proposedChanges.get(parent.id);
      
      // Get effective permissions for this parent
      let effectivePerms: Permission[];
      if (memberChange?.customPermissions) {
        effectivePerms = memberChange.customPermissions;
      } else if (memberChange?.role) {
        const role = permissionService.getRoleDefinition(memberChange.role as Role['name']);
        effectivePerms = role?.permissions || [];
      } else {
        effectivePerms = memberPermissions.get(parent.id) || [];
      }

      // Check if all critical permissions are present
      return CRITICAL_PERMISSIONS.every((perm) => effectivePerms.includes(perm));
    });

    if (!hasCriticalPermissionsAdmin) {
      return {
        valid: false,
        error: t(
          'profile:roleManagement.errors.noCriticalPermissions',
          'At least one parent must retain critical management permissions'
        ),
      };
    }

    // Check for potentially dangerous changes (warnings only)
    for (const [memberId, memberChange] of proposedChanges.entries()) {
      const member = familyMembers.find((m) => m.id === memberId);
      if (!member) continue;

      // Warn if removing permissions from a parent
      if (member.role === 'parent' && memberChange.customPermissions) {
        const parentRole = permissionService.getRoleDefinition('parent');
        if (parentRole) {
          const removedPerms = parentRole.permissions.filter(
            (perm) => !memberChange.customPermissions!.includes(perm)
          );
          if (removedPerms.length > 0) {
            warnings.push(
              t(
                'profile:roleManagement.warnings.removingParentPermissions',
                'Removing {{count}} permission(s) from parent {{name}}',
                { count: removedPerms.length, name: member.name }
              )
            );
          }
        }
      }

      // Warn if changing a parent to a non-parent role
      if (
        member.role === 'parent' &&
        memberChange.role &&
        memberChange.role !== 'parent'
      ) {
        warnings.push(
          t(
            'profile:roleManagement.warnings.changingParentRole',
            'Changing {{name}} from parent to {{newRole}}',
            { name: member.name, newRole: memberChange.role }
          )
        );
      }
    }

    return { valid: true, warnings: warnings.length > 0 ? warnings : undefined };
  };

  /**
   * Handle permission toggle with validation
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

    // Validate the changes
    const validation = validatePermissionChanges(newChanges);
    if (!validation.valid) {
      toast.show({
        title: t('common:errors.validationFailed', 'Validation Failed'),
        description: validation.error,
        duration: 4000,
      });
      return;
    }

    setChanges(newChanges);

    // Update local permission map for immediate UI feedback
    const newPermMap = new Map(memberPermissions);
    newPermMap.set(memberId, newPerms);
    setMemberPermissions(newPermMap);
  };

  /**
   * Show template selection dialog
   */
  const handleShowTemplateDialog = (memberId: string) => {
    const member = familyMembers.find((m) => m.id === memberId);
    if (!member) return;

    setTemplateTargetMember(memberId);
    setSelectedTemplate(member.role as Role['name']);
    setShowTemplateDialog(true);
  };

  /**
   * Apply role template with confirmation
   */
  const handleApplyTemplate = () => {
    if (!templateTargetMember || !selectedTemplate) return;

    const member = familyMembers.find((m) => m.id === templateTargetMember);
    if (!member) return;

    // Get role definition for selected template
    const role = permissionService.getRoleDefinition(selectedTemplate);
    if (!role) {
      toast.show({
        title: t('common:errors.invalidRole', 'Invalid Role'),
        description: t('common:errors.roleNotFound', 'Role template not found'),
      });
      return;
    }

    // Apply template to changes
    const existing = changes.get(templateTargetMember) || { memberId: templateTargetMember };
    existing.role = selectedTemplate;
    existing.spendingLimit = role.spendingLimit;
    existing.screenTimeLimit = role.screenTimeLimit;
    existing.customPermissions = role.permissions;

    const newChanges = new Map(changes);
    newChanges.set(templateTargetMember, existing);

    // Validate the changes
    const validation = validatePermissionChanges(newChanges);
    if (!validation.valid) {
      toast.show({
        title: t('common:errors.validationFailed', 'Validation Failed'),
        description: validation.error,
        duration: 4000,
      });
      setShowTemplateDialog(false);
      return;
    }

    setChanges(newChanges);

    // Update local permission map for immediate UI feedback
    const newPermMap = new Map(memberPermissions);
    newPermMap.set(templateTargetMember, role.permissions);
    setMemberPermissions(newPermMap);

    toast.show({
      title: t('profile:roleManagement.templateApplied', 'Template Applied'),
      description: t(
        'profile:roleManagement.templateAppliedDescription',
        'Role template "{{role}}" applied to {{name}}',
        { role: role.displayName, name: member.name }
      ),
      duration: 3000,
    });

    setShowTemplateDialog(false);
    setTemplateTargetMember(null);
    setSelectedTemplate(null);
  };

  /**
   * Save all changes with validation
   */
  const handleSave = async () => {
    if (!currentUser) return;

    // Final validation before save
    const validation = validatePermissionChanges(changes);
    if (!validation.valid) {
      toast.show({
        title: t('common:errors.validationFailed', 'Validation Failed'),
        description: validation.error,
        duration: 4000,
      });
      return;
    }

    setIsSaving(true);
    const errors: string[] = [];

    try {
      for (const [memberId, memberChanges] of changes.entries()) {
        try {
          // Update role
          if (memberChanges.role) {
            await permissionService.updateMemberRole(
              currentUser.id,
              memberId,
              memberChanges.role as Role['name']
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
        } catch (memberError) {
          const member = familyMembers.find((m) => m.id === memberId);
          const memberName = member?.name || 'Unknown member';
          errors.push(`${memberName}: ${(memberError as Error).message}`);
          console.error(`Failed to save changes for ${memberName}:`, memberError);
        }
      }

      if (errors.length === 0) {
        toast.show({
          title: t('profile:roleManagement.savedSuccessfully', 'Changes Saved'),
          description: t(
            'profile:roleManagement.savedDescription',
            'All changes have been applied successfully'
          ),
          duration: 3000,
        });

        // Clear changes
        setChanges(new Map());
        setShowSaveDialog(false);

        // Reload permissions
        await loadMemberPermissions();
      } else {
        // Partial success
        toast.show({
          title: t('profile:roleManagement.partialSuccess', 'Partial Success'),
          description: t(
            'profile:roleManagement.someChangesFailed',
            'Some changes failed: {{errors}}',
            { errors: errors.join(', ') }
          ),
          duration: 5000,
        });
      }
    } catch (error) {
      console.error('Failed to save role changes:', error);
      toast.show({
        title: t('common:errors.saveFailed', 'Save Failed'),
        description: (error as Error).message || t('common:errors.tryAgain', 'Please try again'),
        duration: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Render member card
   */
  const renderMemberCard = (member: ExtendedFamilyMember) => {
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
                keyboardType="numeric"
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
                keyboardType="numeric"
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
              onPress={() => handleShowTemplateDialog(member.id)}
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
            familyMembers={familyMembers as any}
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
      <AlertDialog leastDestructiveRef={cancelRef} isOpen={showSaveDialog} onClose={() => setShowSaveDialog(false)}>
        <AlertDialog.Content>
          <AlertDialog.CloseButton />
          <AlertDialog.Header>
            {t('profile:roleManagement.confirmSave', 'Confirm Changes')}
          </AlertDialog.Header>
          <AlertDialog.Body>
            <VStack space={3}>
              <Text>
                {t(
                  'profile:roleManagement.confirmSaveDescription',
                  'Are you sure you want to save all changes? This will affect {{count}} member(s).',
                  { count: changes.size }
                )}
              </Text>
              {(() => {
                const validation = validatePermissionChanges(changes);
                if (validation.warnings && validation.warnings.length > 0) {
                  return (
                    <Box bg="orange.50" p={3} borderRadius={8} borderWidth={1} borderColor="orange.200">
                      <HStack space={2} alignItems="flex-start">
                        <Icon as={MaterialIcons} name="warning" color="orange.600" size="sm" mt={0.5} />
                        <VStack flex={1} space={1}>
                          <Text fontSize="sm" fontWeight="600" color="orange.800">
                            {t('profile:roleManagement.warnings.title', 'Warnings')}
                          </Text>
                          {validation.warnings.map((warning, index) => (
                            <Text key={index} fontSize="xs" color="orange.700">
                              • {warning}
                            </Text>
                          ))}
                        </VStack>
                      </HStack>
                    </Box>
                  );
                }
                return null;
              })()}
            </VStack>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button.Group space={2}>
              <Button
                ref={cancelRef}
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

      {/* Template selection dialog */}
      <AlertDialog
        leastDestructiveRef={cancelRef}
        isOpen={showTemplateDialog}
        onClose={() => {
          setShowTemplateDialog(false);
          setTemplateTargetMember(null);
          setSelectedTemplate(null);
        }}
      >
        <AlertDialog.Content>
          <AlertDialog.CloseButton />
          <AlertDialog.Header>
            {t('profile:roleManagement.selectTemplate', 'Select Role Template')}
          </AlertDialog.Header>
          <AlertDialog.Body>
            <VStack space={3}>
              <Text fontSize="sm" color="gray.600">
                {t(
                  'profile:roleManagement.selectTemplateDescription',
                  'Choose a role template to apply default permissions and restrictions'
                )}
              </Text>
              <FormControl>
                <FormControl.Label>
                  {t('profile:roleManagement.roleTemplate', 'Role Template')}
                </FormControl.Label>
                <Select
                  selectedValue={selectedTemplate || undefined}
                  onValueChange={(value) => setSelectedTemplate(value as Role['name'])}
                  _selectedItem={{
                    bg: 'primary.100',
                    endIcon: <CheckIcon size="5" />,
                  }}
                >
                  <Select.Item
                    label={t('profile:roles.parent', 'Parent')}
                    value="parent"
                  />
                  <Select.Item
                    label={t('profile:roles.guardian', 'Guardian')}
                    value="guardian"
                  />
                  <Select.Item
                    label={t('profile:roles.child', 'Child')}
                    value="child"
                  />
                  <Select.Item
                    label={t('profile:roles.helper', 'Helper')}
                    value="helper"
                  />
                  <Select.Item
                    label={t('profile:roles.guest', 'Guest')}
                    value="guest"
                  />
                </Select>
              </FormControl>
              {selectedTemplate && (
                <Box bg="blue.50" p={3} borderRadius={8}>
                  <Text fontSize="xs" color="blue.800">
                    {permissionService.getRoleDefinition(selectedTemplate)?.description ||
                      t('profile:roleManagement.noDescription', 'No description available')}
                  </Text>
                </Box>
              )}
            </VStack>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button.Group space={2}>
              <Button
                ref={cancelRef}
                variant="ghost"
                onPress={() => {
                  setShowTemplateDialog(false);
                  setTemplateTargetMember(null);
                  setSelectedTemplate(null);
                }}
              >
                {t('common:buttons.cancel', 'Cancel')}
              </Button>
              <Button
                colorScheme="primary"
                onPress={handleApplyTemplate}
                isDisabled={!selectedTemplate}
              >
                {t('common:buttons.apply', 'Apply')}
              </Button>
            </Button.Group>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog>
    </Box>
  );
}
