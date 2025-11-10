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
  useToast,
  AlertDialog,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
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
  const toast = useToast();
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(Object.keys(PERMISSION_GROUPS))
  );
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importData, setImportData] = useState<any>(null);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const cancelRef = React.useRef(null);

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
   * Export permissions to JSON file
   */
  const handleExportPermissions = async () => {
    try {
      setIsExporting(true);

      // Build export data
      const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        permissions: Array.from(memberPermissions.entries()).map(([memberId, perms]) => {
          const member = familyMembers.find(m => m.id === memberId);
          return {
            memberId,
            memberName: member?.name || 'Unknown',
            memberRole: member?.role || 'UNKNOWN',
            permissions: perms,
          };
        }),
      };

      // Create file
      const fileName = `permissions_${new Date().getTime()}.json`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(exportData, null, 2));

      // Share file
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: t('settings:permissions.exportPermissions'),
        });
      }

      toast.show({
        description: t('settings:permissions.exportSuccess'),
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      console.error('Export permissions error:', error);
      toast.show({
        description: t('settings:permissions.exportFailure'),
        status: 'error',
        duration: 3000,
      });
    } finally {
      setIsExporting(false);
    }
  };

  /**
   * Import permissions from JSON file
   */
  const handleImportPermissions = async () => {
    try {
      setIsImporting(true);

      // Pick file
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        setIsImporting(false);
        return;
      }

      // Read file
      const fileContent = await FileSystem.readAsStringAsync(result.assets[0].uri);
      const data = JSON.parse(fileContent);

      // Validate structure
      if (!data.permissions || !Array.isArray(data.permissions)) {
        throw new Error('Invalid file structure');
      }

      // Store import data and show confirmation
      setImportData(data);
      setShowImportConfirm(true);
    } catch (error) {
      console.error('Import permissions error:', error);
      toast.show({
        description: t('settings:permissions.invalidFile'),
        status: 'error',
        duration: 3000,
      });
    } finally {
      setIsImporting(false);
    }
  };

  /**
   * Confirm and apply imported permissions
   */
  const confirmImport = () => {
    try {
      if (!importData || !onPermissionToggle) return;

      // Apply permissions from import
      importData.permissions.forEach((memberData: any) => {
        const { memberId, permissions: perms } = memberData;

        // Find member
        const member = familyMembers.find(m => m.id === memberId);
        if (!member) return;

        // Apply each permission
        perms.forEach((perm: Permission) => {
          const currentHas = hasPermission(memberId, perm);
          const shouldHave = true; // From import, we assume true

          if (currentHas !== shouldHave) {
            onPermissionToggle(memberId, perm, shouldHave);
          }
        });
      });

      toast.show({
        description: t('settings:permissions.importSuccess'),
        status: 'success',
        duration: 3000,
      });

      setShowImportConfirm(false);
      setImportData(null);
    } catch (error) {
      console.error('Apply import error:', error);
      toast.show({
        description: t('settings:permissions.importFailure'),
        status: 'error',
        duration: 3000,
      });
    }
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
              onPress={handleExportPermissions}
              isLoading={isExporting}
              isDisabled={isExporting || isImporting}
            >
              {t('settings:permissions.export', 'Export')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Icon as={MaterialIcons} name="upload" />}
              onPress={handleImportPermissions}
              isLoading={isImporting}
              isDisabled={isExporting || isImporting}
            >
              {t('settings:permissions.import', 'Import')}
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

      {/* Import confirmation dialog */}
      <AlertDialog
        leastDestructiveRef={cancelRef}
        isOpen={showImportConfirm}
        onClose={() => setShowImportConfirm(false)}
      >
        <AlertDialog.Content>
          <AlertDialog.CloseButton />
          <AlertDialog.Header>{t('settings:permissions.importPermissions')}</AlertDialog.Header>
          <AlertDialog.Body>
            <Text>
              {t('settings:permissions.confirmImport', {
                count: importData?.permissions?.length || 0,
              })}
            </Text>
            {importData && (
              <VStack space={2} mt={3}>
                {importData.permissions.map((p: any, idx: number) => (
                  <Text key={idx} fontSize="sm" color="gray.600">
                    • {p.memberName}: {p.permissions.length} permissions
                  </Text>
                ))}
              </VStack>
            )}
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button.Group space={2}>
              <Button
                variant="unstyled"
                colorScheme="coolGray"
                onPress={() => setShowImportConfirm(false)}
                ref={cancelRef}
              >
                {t('common:buttons.cancel')}
              </Button>
              <Button colorScheme="primary" onPress={confirmImport}>
                {t('settings:permissions.import')}
              </Button>
            </Button.Group>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog>
    </Box>
  );
}

export default PermissionMatrix;
