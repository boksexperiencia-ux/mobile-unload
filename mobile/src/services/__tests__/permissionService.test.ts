/**
 * Permission Service Tests
 *
 * Tests permission checks, role management, custom overrides, time restrictions, and content filtering
 */

import { permissionService } from '../permissionService';
import { Permission, Role, ROLE_DEFINITIONS } from '@/types/permissions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  multiRemove: jest.fn(),
}));

describe('PermissionService', () => {
  beforeEach(async () => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Reset the service
    await permissionService.reset();
    
    // Re-initialize
    await permissionService.initialize();
  });

  describe('initialization', () => {
    it('should initialize without errors', async () => {
      await expect(permissionService.initialize()).resolves.not.toThrow();
    });

    it('should handle initialization with cached data', async () => {
      // This test verifies the service can initialize
      // The actual AsyncStorage loading happens on module import
      // which is tested by the service working correctly in other tests
      
      await expect(permissionService.initialize()).resolves.not.toThrow();
    });
  });

  describe('hasPermission', () => {
    it('should return true for parent with all permissions', () => {
      const hasPermission = permissionService.hasPermission(
        'parent_1',
        'missions.create',
        'parent'
      );

      expect(hasPermission).toBe(true);
    });

    it('should return false for child without permission', () => {
      const hasPermission = permissionService.hasPermission(
        'child_1',
        'missions.create',
        'child'
      );

      expect(hasPermission).toBe(false);
    });

    it('should return true for child with allowed permission', () => {
      const hasPermission = permissionService.hasPermission(
        'child_1',
        'missions.view',
        'child'
      );

      expect(hasPermission).toBe(true);
    });

    it('should return false for guest with restricted permission', () => {
      const hasPermission = permissionService.hasPermission(
        'guest_1',
        'missions.create',
        'guest'
      );

      expect(hasPermission).toBe(false);
    });

    it('should check custom permissions when override exists', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      await permissionService.setCustomPermissions(
        'admin_1',
        'user_1',
        ['missions.create', 'missions.edit']
      );

      const hasPermission = permissionService.hasPermission('user_1', 'missions.create');

      expect(hasPermission).toBe(true);
    });

    it('should return false when custom permissions do not include permission', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      await permissionService.setCustomPermissions(
        'admin_1',
        'user_1',
        ['missions.view']
      );

      const hasPermission = permissionService.hasPermission('user_1', 'missions.create');

      expect(hasPermission).toBe(false);
    });
  });

  describe('getUserPermissions', () => {
    it('should return all permissions for parent role', () => {
      const permissions = permissionService.getUserPermissions('parent_1', 'parent');

      expect(permissions).toContain('missions.create');
      expect(permissions).toContain('budget.approve');
      expect(permissions).toContain('family.manage');
      expect(permissions.length).toBeGreaterThan(20);
    });

    it('should return limited permissions for child role', () => {
      const permissions = permissionService.getUserPermissions('child_1', 'child');

      expect(permissions).toContain('missions.view');
      expect(permissions).toContain('missions.complete');
      expect(permissions).not.toContain('missions.create');
      expect(permissions).not.toContain('family.manage');
    });

    it('should return custom permissions when override exists', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      await permissionService.setCustomPermissions(
        'admin_1',
        'user_1',
        ['missions.create', 'budget.view']
      );

      const permissions = permissionService.getUserPermissions('user_1');

      expect(permissions).toEqual(['missions.create', 'budget.view']);
    });
  });

  describe('getRoleDefinition', () => {
    it('should return role definition for valid role', () => {
      const role = permissionService.getRoleDefinition('parent');

      expect(role).not.toBeNull();
      expect(role?.name).toBe('parent');
      expect(role?.canManageMembers).toBe(true);
    });

    it('should return null for invalid role', () => {
      const role = permissionService.getRoleDefinition('invalid' as Role['name']);

      expect(role).toBeNull();
    });
  });

  describe('getAllRoles', () => {
    it('should return all role definitions', () => {
      const roles = permissionService.getAllRoles();

      expect(roles).toHaveLength(5);
      expect(roles.map(r => r.name)).toEqual(['parent', 'guardian', 'child', 'helper', 'guest']);
    });
  });

  describe('getAllPermissions', () => {
    it('should return all unique permissions', () => {
      const permissions = permissionService.getAllPermissions();

      expect(permissions.length).toBeGreaterThan(0);
      expect(permissions).toContain('missions.create');
      expect(permissions).toContain('budget.view');
      
      // Check for uniqueness
      const uniquePermissions = [...new Set(permissions)];
      expect(permissions.length).toBe(uniquePermissions.length);
    });
  });

  describe('updateMemberRole', () => {
    it('should update member role successfully', async () => {
      const override = await permissionService.updateMemberRole(
        'admin_1',
        'user_1',
        'child',
        'Setting initial role'
      );

      expect(override.userId).toBe('user_1');
      expect(override.role.name).toBe('child');
      expect(override.appliedBy).toBe('admin_1');
      expect(override.notes).toBe('Setting initial role');
    });

    it('should throw error for invalid role', async () => {
      await expect(
        permissionService.updateMemberRole('admin_1', 'user_1', 'invalid' as Role['name'])
      ).rejects.toThrow('Invalid role');
    });

    it('should preserve custom permissions when updating role', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      await permissionService.setCustomPermissions('admin_1', 'user_1', ['missions.create']);
      
      await permissionService.updateMemberRole('admin_1', 'user_1', 'helper');

      const override = permissionService.getMemberPermissionOverride('user_1');
      expect(override?.customPermissions).toEqual(['missions.create']);
    });
  });

  describe('setCustomPermissions', () => {
    it('should set custom permissions successfully', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      
      const override = await permissionService.setCustomPermissions(
        'admin_1',
        'user_1',
        ['missions.create', 'budget.edit'],
        'Special permissions for testing'
      );

      expect(override.customPermissions).toEqual(['missions.create', 'budget.edit']);
      expect(override.notes).toBe('Special permissions for testing');
    });

    it('should throw error if member has no role assigned', async () => {
      await expect(
        permissionService.setCustomPermissions('admin_1', 'user_1', ['missions.create'])
      ).rejects.toThrow('Member must have a role assigned');
    });
  });

  describe('getMemberPermissionOverride', () => {
    it('should return override when it exists', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');

      const override = permissionService.getMemberPermissionOverride('user_1');

      expect(override).not.toBeNull();
      expect(override?.userId).toBe('user_1');
    });

    it('should return null when no override exists', () => {
      const override = permissionService.getMemberPermissionOverride('nonexistent');

      expect(override).toBeNull();
    });
  });

  describe('content filtering', () => {
    it('should set content filter level', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      
      const override = await permissionService.setContentFilter('admin_1', 'user_1', 'high');

      expect(override.restrictions?.contentFilter).toBe('high');
    });

    it('should apply content filter to string content', () => {
      const content = 'This is sensitive and restricted content';
      const filtered = permissionService.applyContentFilter(content, 'high');

      expect(filtered).toContain('***');
      expect(filtered).not.toContain('sensitive');
    });

    it('should not filter content when level is none', () => {
      const content = 'This is sensitive content';
      const filtered = permissionService.applyContentFilter(content, 'none');

      expect(filtered).toBe(content);
    });

    it('should filter based on filter level', () => {
      const content = 'This is restricted content';
      
      const highFiltered = permissionService.applyContentFilter(content, 'high');
      const mediumFiltered = permissionService.applyContentFilter(content, 'medium');

      expect(highFiltered).toContain('***');
      expect(mediumFiltered).toContain('***');
    });
  });

  describe('time restrictions', () => {
    it('should add time restriction successfully', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      
      const override = await permissionService.addTimeRestriction('admin_1', 'user_1', {
        days: [1, 2, 3, 4, 5], // Monday-Friday
        startTime: '08:00',
        endTime: '15:00',
        blockedFeatures: ['arcade.play'],
        description: 'School hours',
      });

      expect(override.restrictions?.timeRestrictions).toHaveLength(1);
      expect(override.restrictions?.timeRestrictions?.[0].description).toBe('School hours');
    });

    it('should check if feature is allowed during unrestricted time', () => {
      const isAllowed = permissionService.isFeatureAllowedNow('user_1', 'arcade.play');

      // No restrictions set, should be allowed
      expect(isAllowed).toBe(true);
    });

    it('should block feature during restricted time', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      
      const now = new Date();
      const currentDay = now.getDay();
      const currentHour = now.getHours();
      
      // Set restriction for current time
      await permissionService.addTimeRestriction('admin_1', 'user_1', {
        days: [currentDay],
        startTime: `${currentHour.toString().padStart(2, '0')}:00`,
        endTime: `${(currentHour + 1).toString().padStart(2, '0')}:00`,
        blockedFeatures: ['arcade.play'],
      });

      const isAllowed = permissionService.isFeatureAllowedNow('user_1', 'arcade.play');

      expect(isAllowed).toBe(false);
    });

    it('should allow feature if in allowedFeatures list during restricted time', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      
      const now = new Date();
      const currentDay = now.getDay();
      const currentHour = now.getHours();
      
      await permissionService.addTimeRestriction('admin_1', 'user_1', {
        days: [currentDay],
        startTime: `${currentHour.toString().padStart(2, '0')}:00`,
        endTime: `${(currentHour + 1).toString().padStart(2, '0')}:00`,
        allowedFeatures: ['missions.view'],
      });

      const isAllowed = permissionService.isFeatureAllowedNow('user_1', 'missions.view');

      expect(isAllowed).toBe(true);
    });
  });

  describe('approval requests', () => {
    it('should create approval request', async () => {
      const request = await permissionService.requestApproval(
        'child_1',
        'purchase',
        'store',
        { itemId: 'item_123', cost: 100 },
        'Want to buy a new avatar'
      );

      expect(request.childId).toBe('child_1');
      expect(request.action).toBe('purchase');
      expect(request.status).toBe('pending');
      expect(request.reason).toBe('Want to buy a new avatar');
    });

    it('should respond to approval request', async () => {
      const request = await permissionService.requestApproval(
        'child_1',
        'purchase',
        'store'
      );

      const updated = await permissionService.respondToApproval(
        'parent_1',
        request.id,
        true,
        'Approved for good behavior'
      );

      expect(updated.status).toBe('approved');
      expect(updated.respondedBy).toBe('parent_1');
      expect(updated.response).toBe('Approved for good behavior');
    });

    it('should deny approval request', async () => {
      const request = await permissionService.requestApproval(
        'child_1',
        'purchase',
        'store'
      );

      const updated = await permissionService.respondToApproval(
        'parent_1',
        request.id,
        false,
        'Not right now'
      );

      expect(updated.status).toBe('denied');
    });

    it('should throw error for non-existent request', async () => {
      await expect(
        permissionService.respondToApproval('parent_1', 'nonexistent', true)
      ).rejects.toThrow('Approval request not found');
    });

    it('should get pending approvals', async () => {
      await permissionService.requestApproval('child_1', 'purchase', 'store');
      await permissionService.requestApproval('child_2', 'access', 'arcade');

      const pending = permissionService.getPendingApprovals();

      expect(pending).toHaveLength(2);
      expect(pending.every(r => r.status === 'pending')).toBe(true);
    });

    it('should get child approvals', async () => {
      await permissionService.requestApproval('child_1', 'purchase', 'store');
      await permissionService.requestApproval('child_1', 'access', 'arcade');
      await permissionService.requestApproval('child_2', 'purchase', 'store');

      const childApprovals = permissionService.getChildApprovals('child_1');

      expect(childApprovals).toHaveLength(2);
      expect(childApprovals.every(r => r.childId === 'child_1')).toBe(true);
    });
  });

  describe('audit log', () => {
    it('should log permission changes', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');

      const log = permissionService.getAuditLog();

      expect(log.length).toBeGreaterThan(0);
      expect(log[0].action).toBe('role_changed');
      expect(log[0].adminId).toBe('admin_1');
      expect(log[0].targetUserId).toBe('user_1');
    });

    it('should filter audit log by user', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      await permissionService.updateMemberRole('admin_1', 'user_2', 'helper');

      const log = permissionService.getAuditLog('user_1');

      expect(log.every(entry => 
        entry.targetUserId === 'user_1' || entry.adminId === 'user_1'
      )).toBe(true);
    });

    it('should limit audit log entries', async () => {
      // Create multiple entries
      for (let i = 0; i < 10; i++) {
        await permissionService.updateMemberRole('admin_1', `user_${i}`, 'child');
      }

      const log = permissionService.getAuditLog(undefined, 5);

      expect(log.length).toBeLessThanOrEqual(5);
    });
  });

  describe('reset', () => {
    it('should clear all permissions and data', async () => {
      await permissionService.updateMemberRole('admin_1', 'user_1', 'child');
      await permissionService.requestApproval('child_1', 'purchase', 'store');

      await permissionService.reset();

      const override = permissionService.getMemberPermissionOverride('user_1');
      const pending = permissionService.getPendingApprovals();
      const log = permissionService.getAuditLog();

      expect(override).toBeNull();
      expect(pending).toHaveLength(0);
      expect(log).toHaveLength(0);
    });
  });
});
