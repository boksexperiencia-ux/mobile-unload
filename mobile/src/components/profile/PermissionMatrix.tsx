import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Pressable,
  ScrollView,
  Badge,
  Icon,
  Tooltip,
  Button,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import type { Permission } from '@/types/permissions';
import type { Member } from '@/types/family';
import { PERMISSION_GROUPS } from '@/services/permissionService';

interface PermissionMatrixProps {
  familyMembers: Member[];
  permissions: Permission[];
  memberPermissions: Map<string, Permission[]>; // memberId -> permissions array
  onPermissionToggle?: (
    memberId: string,
    permission: Permission,
    enabled: boolean
  ) => void;
  editable?: boolean;
  mode?: 'pro' | 'play';
}

/**
 * PermissionMatrix Component
 *
 * Visual grid showing permissions for all family members in a table format.
 * Allows admins to view and manage permissions with visual feedback.
 *
 * Features:
 * - Table layout with members as rows, permissions as columns
 * - Color-coded cells (green=allowed, red=denied, gray=disabled)
 * - Permission grouping with collapse/expand
 * - Tap to toggle permissions (if editable)
 * - Role badges for each member
 * - Export/import functionality (placeholder)
 * - Full i18n support
 * - Responsive design for different screen sizes
 */
export function PermissionMatrix({
  familyMembers,
  permissions,
  memberPermissions,
  onPermissionToggle,
  editable = false,
  mode = 'pro',
}: PermissionMatrixProps) {
  const { t } = useI18n();
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(Object.keys(PERMISSION_GROUPS))
  );

  /**
   * Toggle group expansion
   */
  const toggleGroup = (groupName: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupName)) {
      newExpanded.delete(groupName);
    } else {
      newExpanded.add(groupName);
    }
    setExpandedGroups(newExpanded);
  };

  /**
   * Check if member has permission
   */
  const hasPermission = (memberId: string, permission: Permission): boolean => {
    const perms = memberPermissions.get(memberId) || [];
    return perms.includes(permission);
  };

  /**
   * Handle permission toggle
   */
  const handleToggle = (
    memberId: string,
    permission: Permission,
    currentValue: boolean
  ) => {
    if (!editable || !onPermissionToggle) return;
    onPermissionToggle(memberId, permission, !currentValue);
  };

  /**
   * Get role badge color
   */
  const getRoleBadgeColor = (role: string): string => {
    const colors: Record<string, string> = {
      parent: 'purple.500',
      guardian: 'blue.500',
      child: 'green.500',
      helper: 'orange.500',
      guest: 'gray.500',
    };
    return colors[role.toLowerCase()] || 'gray.500';
  };

  /**
   * Get permission display name
   */
  const getPermissionName = (permission: Permission): string => {
    const key = permission.replace(/\./g, '_');
    return t(`profile:permissions.${key}`, permission);
  };

  /**
   * Render permission cell
   */
  const renderCell = (
    memberId: string,
    permission: Permission,
    hasAccess: boolean
  ) => {
    const bgColor = hasAccess ? 'green.100' : 'red.50';
    const iconColor = hasAccess ? 'green.600' : 'red.500';
    const iconName = hasAccess ? 'check-circle' : 'cancel';

    return (
      <Pressable
        key={`${memberId}-${permission}`}
        onPress={() => handleToggle(memberId, permission, hasAccess)}
        disabled={!editable}
      >
        <Box
          w="40px"
          h="40px"
          bg={bgColor}
          borderWidth={1}
          borderColor={hasAccess ? 'green.300' : 'red.200'}
          alignItems="center"
          justifyContent="center"
          borderRadius={4}
          opacity={editable ? 1 : 0.7}
        >
          <Icon
            as={MaterialIcons}
            name={iconName}
            size="sm"
            color={iconColor}
          />
        </Box>
      </Pressable>
    );
  };

  /**
   * Render member row
   */
  const renderMemberRow = (member: Member) => {
    return (
      <VStack key={member.id} space={2} mb={4}>
        {/* Member info */}
        <HStack space={3} alignItems="center" bg="gray.50" p={3} borderRadius={8}>
          <Box
            w="40px"
            h="40px"
            borderRadius="full"
            bg={getRoleBadgeColor(member.role)}
            alignItems="center"
            justifyContent="center"
          >
            <Text color="white" fontWeight="bold">
              {member.name.charAt(0).toUpperCase()}
            </Text>
          </Box>
          <VStack flex={1}>
            <Text fontWeight="600" fontSize="md">
              {member.name}
            </Text>
            <Badge
              colorScheme={
                member.role === 'PARENT'
                  ? 'purple'
                  : member.role === 'GUARDIAN'
                  ? 'blue'
                  : 'green'
              }
              alignSelf="flex-start"
            >
              {t(`profile:roles.${member.role.toLowerCase()}`, member.role)}
            </Badge>
          </VStack>
        </HStack>

        {/* Permission groups */}
        {Object.entries(PERMISSION_GROUPS).map(([groupName, groupPerms]) => {
          const isExpanded = expandedGroups.has(groupName);

          return (
            <Box key={groupName} ml={4}>
              {/* Group header */}
              <Pressable onPress={() => toggleGroup(groupName)}>
                <HStack
                  space={2}
                  alignItems="center"
                  bg="gray.100"
                  p={2}
                  borderRadius={6}
                  mb={1}
                >
                  <Icon
                    as={MaterialIcons}
                    name={isExpanded ? 'expand-more' : 'chevron-right'}
                    size="sm"
                  />
                  <Text fontWeight="600" fontSize="sm">
                    {t(`profile:permissionGroups.${groupName}`, groupName)}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    ({groupPerms.length})
                  </Text>
                </HStack>
              </Pressable>

              {/* Group permissions */}
              {isExpanded && (
                <HStack flexWrap="wrap" space={2} ml={4} mt={2}>
                  {groupPerms.map((permission) => {
                    const hasAccess = hasPermission(member.id, permission);
                    return (
                      <Tooltip
                        key={permission}
                        label={getPermissionName(permission)}
                        placement="top"
                      >
                        {renderCell(member.id, permission, hasAccess)}
                      </Tooltip>
                    );
                  })}
                </HStack>
              )}
            </Box>
          );
        })}
      </VStack>
    );
  };

  /**
   * Render legend
   */
  const renderLegend = () => (
    <HStack space={4} p={3} bg="gray.50" borderRadius={8} mb={4}>
      <HStack space={2} alignItems="center">
        <Icon as={MaterialIcons} name="check-circle" color="green.600" size="sm" />
        <Text fontSize="sm">{t('profile:permissions.allowed', 'Allowed')}</Text>
      </HStack>
      <HStack space={2} alignItems="center">
        <Icon as={MaterialIcons} name="cancel" color="red.500" size="sm" />
        <Text fontSize="sm">{t('profile:permissions.denied', 'Denied')}</Text>
      </HStack>
      {editable && (
        <Text fontSize="xs" color="gray.600" flex={1} textAlign="right">
          {t('profile:permissions.tapToToggle', 'Tap to toggle')}
        </Text>
      )}
    </HStack>
  );

  return (
    <Box bg="white" borderRadius={mode === 'play' ? 16 : 8} p={mode === 'play' ? 5 : 4} shadow={1}>
      <VStack space={4}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center">
          <VStack>
            <Text
              fontSize={mode === 'play' ? 'xl' : 'lg'}
              fontWeight="bold"
              color="gray.800"
            >
              {t('profile:permissions.matrix', 'Permission Matrix')}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {t(
                'profile:permissions.matrixDescription',
                'Manage family member permissions'
              )}
            </Text>
          </VStack>
        </HStack>

        {/* Legend */}
        {renderLegend()}

        {/* Action buttons */}
        {editable && (
          <HStack space={2}>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Icon as={MaterialIcons} name="download" />}
              onPress={() => {
                // TODO: Implement export
                console.log('Export permissions');
              }}
            >
              {t('profile:permissions.export', 'Export')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Icon as={MaterialIcons} name="upload" />}
              onPress={() => {
                // TODO: Implement import
                console.log('Import permissions');
              }}
            >
              {t('profile:permissions.import', 'Import')}
            </Button>
          </HStack>
        )}

        {/* Member rows */}
        <ScrollView maxH="600">
          <VStack space={4}>
            {familyMembers.map((member) => renderMemberRow(member))}
          </VStack>
        </ScrollView>

        {/* Summary */}
        <Box bg="blue.50" p={3} borderRadius={8}>
          <Text fontSize="sm" color="blue.800">
            {t('profile:permissions.memberCount', {
              count: familyMembers.length,
            })}
          </Text>
        </Box>
      </VStack>
    </Box>
  );
}

export default PermissionMatrix;
