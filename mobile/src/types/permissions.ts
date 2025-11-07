/**
 * Permission and Role-Based Access Control (RBAC) Type Definitions
 *
 * This file defines the types for the permission system including:
 * - Permissions: Granular actions users can perform
 * - Roles: Pre-defined sets of permissions
 * - Member Permission Overrides: Custom permissions per user
 * - Time Restrictions: Temporal access controls
 */

/**
 * Granular permissions for different features in the app
 */
export type Permission =
  // Mission permissions
  | 'missions.create'
  | 'missions.edit'
  | 'missions.delete'
  | 'missions.complete'
  | 'missions.assign'
  | 'missions.view'

  // Budget permissions
  | 'budget.view'
  | 'budget.edit'
  | 'budget.create'
  | 'budget.delete'
  | 'budget.approve'
  | 'budget.export'

  // Calendar permissions
  | 'calendar.view'
  | 'calendar.edit'
  | 'calendar.create'
  | 'calendar.delete'

  // Chat permissions
  | 'chat.send'
  | 'chat.view'
  | 'chat.delete'
  | 'chat.createChannel'

  // Store permissions
  | 'store.view'
  | 'store.purchase'
  | 'store.redeem'

  // Arcade permissions
  | 'arcade.play'
  | 'arcade.viewScores'

  // Health permissions
  | 'health.view'
  | 'health.edit'
  | 'health.viewMedication'
  | 'health.editMedication'

  // Family permissions
  | 'family.invite'
  | 'family.manage'
  | 'family.viewMembers'
  | 'family.editMembers'
  | 'family.removeMembers'

  // Settings permissions
  | 'settings.edit'
  | 'settings.viewParentalControls'
  | 'settings.editParentalControls'
  | 'settings.manageRoles'

  // Profile permissions
  | 'profile.edit'
  | 'profile.viewStats'
  | 'profile.viewAchievements';

/**
 * Role definition with associated permissions and limits
 */
export interface Role {
  name: 'parent' | 'child' | 'guardian' | 'helper' | 'guest';
  displayName: string;
  permissions: Permission[];
  canManageMembers: boolean;
  canAssignRoles: boolean;
  spendingLimit?: number; // tickets per week
  screenTimeLimit?: number; // minutes per day
  description?: string;
}

/**
 * Content filter levels for child protection
 */
export type ContentFilterLevel = 'none' | 'low' | 'medium' | 'high';

/**
 * Time restriction for limiting feature access by time of day
 */
export interface TimeRestriction {
  id: string;
  days: number[]; // 0-6 (Sunday-Saturday)
  startTime: string; // "08:00"
  endTime: string; // "20:00"
  allowedFeatures?: string[]; // only these features during this time
  blockedFeatures?: string[]; // block these features during this time
  description?: string;
}

/**
 * Approval request when a child requests access to a restricted action
 */
export interface ApprovalRequest {
  id: string;
  childId: string;
  action: string;
  feature: string;
  data?: any;
  reason?: string;
  status: 'pending' | 'approved' | 'denied';
  requestedAt: string;
  respondedAt?: string;
  respondedBy?: string;
  response?: string;
}

/**
 * Custom permission configuration for a specific family member
 * Overrides the default role permissions
 */
export interface MemberPermissionOverride {
  userId: string;
  role: Role;
  customPermissions?: Permission[]; // override role defaults
  restrictions?: {
    contentFilter?: ContentFilterLevel;
    timeRestrictions?: TimeRestriction[];
    requireApprovalFor?: string[]; // features requiring parent approval
    spendingLimit?: number; // override role default
    screenTimeLimit?: number; // override role default
  };
  appliedBy?: string; // admin who applied these settings
  appliedAt?: string;
  notes?: string; // admin notes about why these settings were applied
}

/**
 * Permission audit log entry for tracking permission changes
 */
export interface PermissionAuditLog {
  id: string;
  adminId: string;
  targetUserId: string;
  action: 'role_changed' | 'permission_added' | 'permission_removed' | 'restriction_added' | 'restriction_removed';
  previousValue?: string;
  newValue?: string;
  timestamp: string;
  reason?: string;
}

/**
 * Pre-defined role configurations
 * These serve as templates for quick assignment
 */
export const ROLE_DEFINITIONS: Record<Role['name'], Role> = {
  parent: {
    name: 'parent',
    displayName: 'Parent',
    description: 'Full access to all features and family management',
    permissions: [
      // All permissions
      'missions.create', 'missions.edit', 'missions.delete', 'missions.complete', 'missions.assign', 'missions.view',
      'budget.view', 'budget.edit', 'budget.create', 'budget.delete', 'budget.approve', 'budget.export',
      'calendar.view', 'calendar.edit', 'calendar.create', 'calendar.delete',
      'chat.send', 'chat.view', 'chat.delete', 'chat.createChannel',
      'store.view', 'store.purchase', 'store.redeem',
      'arcade.play', 'arcade.viewScores',
      'health.view', 'health.edit', 'health.viewMedication', 'health.editMedication',
      'family.invite', 'family.manage', 'family.viewMembers', 'family.editMembers', 'family.removeMembers',
      'settings.edit', 'settings.viewParentalControls', 'settings.editParentalControls', 'settings.manageRoles',
      'profile.edit', 'profile.viewStats', 'profile.viewAchievements',
    ],
    canManageMembers: true,
    canAssignRoles: true,
    spendingLimit: undefined, // unlimited
    screenTimeLimit: undefined, // unlimited
  },

  guardian: {
    name: 'guardian',
    displayName: 'Guardian',
    description: 'Most features accessible, limited family management',
    permissions: [
      'missions.create', 'missions.edit', 'missions.complete', 'missions.assign', 'missions.view',
      'budget.view', 'budget.edit', 'budget.create', 'budget.approve',
      'calendar.view', 'calendar.edit', 'calendar.create',
      'chat.send', 'chat.view', 'chat.createChannel',
      'store.view', 'store.purchase', 'store.redeem',
      'arcade.play', 'arcade.viewScores',
      'health.view', 'health.edit', 'health.viewMedication', 'health.editMedication',
      'family.viewMembers',
      'settings.edit', 'settings.viewParentalControls',
      'profile.edit', 'profile.viewStats', 'profile.viewAchievements',
    ],
    canManageMembers: false,
    canAssignRoles: false,
    spendingLimit: undefined,
    screenTimeLimit: undefined,
  },

  child: {
    name: 'child',
    displayName: 'Child',
    description: 'Basic access with parental controls',
    permissions: [
      'missions.view', 'missions.complete',
      'budget.view',
      'calendar.view',
      'chat.send', 'chat.view',
      'store.view', 'store.purchase',
      'arcade.play', 'arcade.viewScores',
      'health.view',
      'family.viewMembers',
      'profile.edit', 'profile.viewStats', 'profile.viewAchievements',
    ],
    canManageMembers: false,
    canAssignRoles: false,
    spendingLimit: 50, // 50 tickets per week
    screenTimeLimit: 120, // 2 hours per day
  },

  helper: {
    name: 'helper',
    displayName: 'Helper',
    description: 'Limited access for extended family or helpers',
    permissions: [
      'missions.view', 'missions.complete',
      'calendar.view',
      'chat.send', 'chat.view',
      'family.viewMembers',
      'profile.edit', 'profile.viewStats',
    ],
    canManageMembers: false,
    canAssignRoles: false,
    spendingLimit: 25, // 25 tickets per week
    screenTimeLimit: 60, // 1 hour per day
  },

  guest: {
    name: 'guest',
    displayName: 'Guest',
    description: 'View-only access to basic features',
    permissions: [
      'missions.view',
      'calendar.view',
      'chat.view',
      'family.viewMembers',
      'profile.viewStats',
    ],
    canManageMembers: false,
    canAssignRoles: false,
    spendingLimit: 0,
    screenTimeLimit: 30, // 30 minutes per day
  },
};

/**
 * Permission groups for easier management in UI
 */
export const PERMISSION_GROUPS = {
  missions: {
    label: 'Missions',
    permissions: [
      'missions.view',
      'missions.create',
      'missions.edit',
      'missions.delete',
      'missions.complete',
      'missions.assign',
    ] as Permission[],
  },
  budget: {
    label: 'Budget',
    permissions: [
      'budget.view',
      'budget.edit',
      'budget.create',
      'budget.delete',
      'budget.approve',
      'budget.export',
    ] as Permission[],
  },
  calendar: {
    label: 'Calendar',
    permissions: [
      'calendar.view',
      'calendar.edit',
      'calendar.create',
      'calendar.delete',
    ] as Permission[],
  },
  chat: {
    label: 'Chat',
    permissions: [
      'chat.view',
      'chat.send',
      'chat.delete',
      'chat.createChannel',
    ] as Permission[],
  },
  store: {
    label: 'Store',
    permissions: [
      'store.view',
      'store.purchase',
      'store.redeem',
    ] as Permission[],
  },
  arcade: {
    label: 'Arcade',
    permissions: [
      'arcade.play',
      'arcade.viewScores',
    ] as Permission[],
  },
  health: {
    label: 'Health',
    permissions: [
      'health.view',
      'health.edit',
      'health.viewMedication',
      'health.editMedication',
    ] as Permission[],
  },
  family: {
    label: 'Family',
    permissions: [
      'family.viewMembers',
      'family.invite',
      'family.manage',
      'family.editMembers',
      'family.removeMembers',
    ] as Permission[],
  },
  settings: {
    label: 'Settings',
    permissions: [
      'settings.edit',
      'settings.viewParentalControls',
      'settings.editParentalControls',
      'settings.manageRoles',
    ] as Permission[],
  },
} as const;
