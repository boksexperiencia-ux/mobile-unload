/**
 * Permission Service - Role-Based Access Control (RBAC)
 *
 * This service manages user permissions, roles, and access control throughout the app.
 * It provides methods for checking permissions, managing roles, applying content filters,
 * and enforcing time restrictions.
 *
 * Key Features:
 * - Permission checking with role-based defaults
 * - Custom permission overrides per user
 * - Content filtering for child safety
 * - Time-based feature restrictions
 * - Approval request system for restricted actions
 * - Audit logging for permission changes
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Permission,
  Role,
  MemberPermissionOverride,
  TimeRestriction,
  ApprovalRequest,
  PermissionAuditLog,
  ROLE_DEFINITIONS,
  ContentFilterLevel,
  PERMISSION_GROUPS,
} from '@/types/permissions';

// Re-export for convenience
export { PERMISSION_GROUPS };

const STORAGE_KEYS = {
  MEMBER_PERMISSIONS: '@permissions:member_overrides',
  APPROVAL_REQUESTS: '@permissions:approval_requests',
  AUDIT_LOG: '@permissions:audit_log',
};

/**
 * Permission Service Class
 * Singleton service for managing permissions across the app
 */
class PermissionService {
  private memberPermissions: Map<string, MemberPermissionOverride> = new Map();
  private approvalRequests: ApprovalRequest[] = [];
  private auditLog: PermissionAuditLog[] = [];
  private initialized: boolean = false;

  /**
   * Initialize the permission service
   * Loads cached permissions from AsyncStorage
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Load member permissions
      const permissionsData = await AsyncStorage.getItem(STORAGE_KEYS.MEMBER_PERMISSIONS);
      if (permissionsData) {
        const permissions: MemberPermissionOverride[] = JSON.parse(permissionsData);
        this.memberPermissions = new Map(permissions.map(p => [p.userId, p]));
      }

      // Load approval requests
      const requestsData = await AsyncStorage.getItem(STORAGE_KEYS.APPROVAL_REQUESTS);
      if (requestsData) {
        this.approvalRequests = JSON.parse(requestsData);
      }

      // Load audit log
      const logData = await AsyncStorage.getItem(STORAGE_KEYS.AUDIT_LOG);
      if (logData) {
        this.auditLog = JSON.parse(logData);
      }

      this.initialized = true;
    } catch (error) {
      console.error('[PermissionService] Failed to initialize:', error);
      // Continue with empty state
      this.initialized = true;
    }
  }

  /**
   * Save permissions to AsyncStorage
   */
  private async savePermissions(): Promise<void> {
    try {
      const permissions = Array.from(this.memberPermissions.values());
      await AsyncStorage.setItem(
        STORAGE_KEYS.MEMBER_PERMISSIONS,
        JSON.stringify(permissions)
      );
    } catch (error) {
      console.error('[PermissionService] Failed to save permissions:', error);
    }
  }

  /**
   * Save approval requests to AsyncStorage
   */
  private async saveApprovalRequests(): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.APPROVAL_REQUESTS,
        JSON.stringify(this.approvalRequests)
      );
    } catch (error) {
      console.error('[PermissionService] Failed to save approval requests:', error);
    }
  }

  /**
   * Save audit log to AsyncStorage
   */
  private async saveAuditLog(): Promise<void> {
    try {
      // Keep only last 1000 entries to prevent storage bloat
      const recentLog = this.auditLog.slice(-1000);
      await AsyncStorage.setItem(
        STORAGE_KEYS.AUDIT_LOG,
        JSON.stringify(recentLog)
      );
    } catch (error) {
      console.error('[PermissionService] Failed to save audit log:', error);
    }
  }

  /**
   * Add an entry to the audit log
   */
  private async logPermissionChange(
    adminId: string,
    targetUserId: string,
    action: PermissionAuditLog['action'],
    previousValue?: string,
    newValue?: string,
    reason?: string
  ): Promise<void> {
    const entry: PermissionAuditLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      adminId,
      targetUserId,
      action,
      previousValue,
      newValue,
      timestamp: new Date().toISOString(),
      reason,
    };

    this.auditLog.push(entry);
    await this.saveAuditLog();
  }

  /**
   * Check if a user has a specific permission
   *
   * @param userId - The user to check
   * @param permission - The permission to check for
   * @param userRole - The user's role (if known, avoids lookup)
   * @returns true if user has the permission
   */
  hasPermission(
    userId: string,
    permission: Permission,
    userRole?: Role['name']
  ): boolean {
    // Check for custom permissions first
    const override = this.memberPermissions.get(userId);

    if (override) {
      // If custom permissions are set, use those instead of role defaults
      if (override.customPermissions) {
        return override.customPermissions.includes(permission);
      }
      // Otherwise use the role from the override
      return override.role.permissions.includes(permission);
    }

    // Fall back to role-based permissions
    if (userRole) {
      const roleDefinition = ROLE_DEFINITIONS[userRole];
      return roleDefinition ? roleDefinition.permissions.includes(permission) : false;
    }

    // No permission found
    return false;
  }

  /**
   * Get all permissions for a user
   *
   * @param userId - The user to get permissions for
   * @param userRole - The user's role (if known)
   * @returns Array of permissions
   */
  getUserPermissions(userId: string, userRole?: Role['name']): Permission[] {
    const override = this.memberPermissions.get(userId);

    if (override) {
      return override.customPermissions || override.role.permissions;
    }

    if (userRole) {
      const roleDefinition = ROLE_DEFINITIONS[userRole];
      return roleDefinition ? roleDefinition.permissions : [];
    }

    return [];
  }

  /**
   * Get role definition by name
   *
   * @param roleName - The role name to get
   * @returns Role definition or null if not found
   */
  getRoleDefinition(roleName: Role['name']): Role | null {
    return ROLE_DEFINITIONS[roleName] || null;
  }

  /**
   * Get all available roles
   *
   * @returns Array of all role definitions
   */
  getAllRoles(): Role[] {
    return Object.values(ROLE_DEFINITIONS);
  }

  /**
   * Get all available permissions
   *
   * @returns Array of all permissions
   */
  getAllPermissions(): Permission[] {
    const allPermissions: Permission[] = [];
    Object.values(PERMISSION_GROUPS).forEach(group => {
      allPermissions.push(...group.permissions);
    });
    return [...new Set(allPermissions)]; // Remove duplicates
  }

  /**
   * Update a member's role (admin only)
   *
   * @param adminId - The admin making the change
   * @param memberId - The member whose role is being changed
   * @param newRole - The new role to assign
   * @param reason - Optional reason for the change
   * @returns Promise resolving to the updated override
   */
  async updateMemberRole(
    adminId: string,
    memberId: string,
    newRole: Role['name'],
    reason?: string
  ): Promise<MemberPermissionOverride> {
    const roleDefinition = ROLE_DEFINITIONS[newRole];
    if (!roleDefinition) {
      throw new Error(`Invalid role: ${newRole}`);
    }

    const existingOverride = this.memberPermissions.get(memberId);
    const previousRole = existingOverride?.role.name;

    const override: MemberPermissionOverride = {
      userId: memberId,
      role: roleDefinition,
      customPermissions: existingOverride?.customPermissions,
      restrictions: existingOverride?.restrictions,
      appliedBy: adminId,
      appliedAt: new Date().toISOString(),
      notes: reason,
    };

    this.memberPermissions.set(memberId, override);
    await this.savePermissions();

    // Log the change
    await this.logPermissionChange(
      adminId,
      memberId,
      'role_changed',
      previousRole,
      newRole,
      reason
    );

    return override;
  }

  /**
   * Set custom permissions for a member (admin only)
   *
   * @param adminId - The admin making the change
   * @param memberId - The member whose permissions are being set
   * @param permissions - The custom permissions to set
   * @param reason - Optional reason for the change
   * @returns Promise resolving to the updated override
   */
  async setCustomPermissions(
    adminId: string,
    memberId: string,
    permissions: Permission[],
    reason?: string
  ): Promise<MemberPermissionOverride> {
    const existingOverride = this.memberPermissions.get(memberId);

    if (!existingOverride) {
      throw new Error('Member must have a role assigned before setting custom permissions');
    }

    const override: MemberPermissionOverride = {
      ...existingOverride,
      customPermissions: permissions,
      appliedBy: adminId,
      appliedAt: new Date().toISOString(),
      notes: reason,
    };

    this.memberPermissions.set(memberId, override);
    await this.savePermissions();

    // Log the change
    await this.logPermissionChange(
      adminId,
      memberId,
      'permission_added',
      existingOverride.customPermissions?.join(', '),
      permissions.join(', '),
      reason
    );

    return override;
  }

  /**
   * Get member permission override
   *
   * @param userId - The user to get overrides for
   * @returns MemberPermissionOverride or null
   */
  getMemberPermissionOverride(userId: string): MemberPermissionOverride | null {
    return this.memberPermissions.get(userId) || null;
  }

  /**
   * Set content filter level for a member
   *
   * @param adminId - The admin making the change
   * @param memberId - The member whose filter is being set
   * @param filterLevel - The content filter level
   * @returns Promise resolving to the updated override
   */
  async setContentFilter(
    adminId: string,
    memberId: string,
    filterLevel: ContentFilterLevel
  ): Promise<MemberPermissionOverride> {
    const existingOverride = this.memberPermissions.get(memberId);

    if (!existingOverride) {
      throw new Error('Member must have a role assigned before setting content filter');
    }

    const override: MemberPermissionOverride = {
      ...existingOverride,
      restrictions: {
        ...existingOverride.restrictions,
        contentFilter: filterLevel,
      },
      appliedBy: adminId,
      appliedAt: new Date().toISOString(),
    };

    this.memberPermissions.set(memberId, override);
    await this.savePermissions();

    return override;
  }

  /**
   * Apply content filter to content based on filter level
   *
   * @param content - The content to filter
   * @param filterLevel - The filter level to apply
   * @returns Filtered content
   */
  applyContentFilter(content: any, filterLevel: ContentFilterLevel): any {
    // In a real implementation, this would apply various filters
    // For now, we'll just mark the content as filtered
    if (filterLevel === 'none') {
      return content;
    }

    // Simple example: filter certain keywords or content types
    if (typeof content === 'string') {
      // This is a placeholder - in production, use a proper content filtering library
      const sensitiveWords = filterLevel === 'high'
        ? ['sensitive', 'restricted']
        : filterLevel === 'medium'
        ? ['restricted']
        : [];

      let filtered = content;
      sensitiveWords.forEach(word => {
        const regex = new RegExp(word, 'gi');
        filtered = filtered.replace(regex, '***');
      });

      return filtered;
    }

    return content;
  }

  /**
   * Add time restriction for a member
   *
   * @param adminId - The admin making the change
   * @param memberId - The member to restrict
   * @param restriction - The time restriction to add
   * @returns Promise resolving to the updated override
   */
  async addTimeRestriction(
    adminId: string,
    memberId: string,
    restriction: Omit<TimeRestriction, 'id'>
  ): Promise<MemberPermissionOverride> {
    const existingOverride = this.memberPermissions.get(memberId);

    if (!existingOverride) {
      throw new Error('Member must have a role assigned before adding time restrictions');
    }

    const newRestriction: TimeRestriction = {
      ...restriction,
      id: `restriction_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    const override: MemberPermissionOverride = {
      ...existingOverride,
      restrictions: {
        ...existingOverride.restrictions,
        timeRestrictions: [
          ...(existingOverride.restrictions?.timeRestrictions || []),
          newRestriction,
        ],
      },
      appliedBy: adminId,
      appliedAt: new Date().toISOString(),
    };

    this.memberPermissions.set(memberId, override);
    await this.savePermissions();

    return override;
  }

  /**
   * Check if a feature is allowed for a user at the current time
   *
   * @param userId - The user to check
   * @param feature - The feature to check access for
   * @returns true if feature is allowed now
   */
  isFeatureAllowedNow(userId: string, feature: string): boolean {
    const override = this.memberPermissions.get(userId);

    if (!override || !override.restrictions?.timeRestrictions) {
      return true; // No restrictions
    }

    const now = new Date();
    const currentDay = now.getDay(); // 0-6 (Sunday-Saturday)
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    for (const restriction of override.restrictions.timeRestrictions) {
      // Check if today is restricted
      if (!restriction.days.includes(currentDay)) {
        continue;
      }

      // Check if current time is within restriction
      if (currentTime >= restriction.startTime && currentTime <= restriction.endTime) {
        // Within restricted time - check if feature is specifically allowed or blocked
        if (restriction.allowedFeatures && restriction.allowedFeatures.includes(feature)) {
          return true;
        }
        if (restriction.blockedFeatures && restriction.blockedFeatures.includes(feature)) {
          return false;
        }
        // If no specific allow/block list, default to blocked during restricted time
        return false;
      }
    }

    // Not in any restricted time period
    return true;
  }

  /**
   * Request parent approval for an action
   *
   * @param childId - The child requesting approval
   * @param action - The action being requested
   * @param feature - The feature the action is for
   * @param data - Optional data about the request
   * @param reason - Optional reason for the request
   * @returns Promise resolving to the approval request
   */
  async requestApproval(
    childId: string,
    action: string,
    feature: string,
    data?: any,
    reason?: string
  ): Promise<ApprovalRequest> {
    const request: ApprovalRequest = {
      id: `approval_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      childId,
      action,
      feature,
      data,
      reason,
      status: 'pending',
      requestedAt: new Date().toISOString(),
    };

    this.approvalRequests.push(request);
    await this.saveApprovalRequests();

    // In a real app, send push notification to parents here

    return request;
  }

  /**
   * Respond to an approval request
   *
   * @param parentId - The parent responding to the request
   * @param requestId - The request ID
   * @param approved - Whether the request is approved
   * @param response - Optional response message
   * @returns Promise resolving to the updated request
   */
  async respondToApproval(
    parentId: string,
    requestId: string,
    approved: boolean,
    response?: string
  ): Promise<ApprovalRequest> {
    const request = this.approvalRequests.find(r => r.id === requestId);

    if (!request) {
      throw new Error('Approval request not found');
    }

    request.status = approved ? 'approved' : 'denied';
    request.respondedAt = new Date().toISOString();
    request.respondedBy = parentId;
    request.response = response;

    await this.saveApprovalRequests();

    // In a real app, send push notification to child here

    return request;
  }

  /**
   * Get pending approval requests for a family
   *
   * @param familyId - Optional family ID to filter by
   * @returns Array of pending approval requests
   */
  getPendingApprovals(familyId?: string): ApprovalRequest[] {
    return this.approvalRequests.filter(r => r.status === 'pending');
  }

  /**
   * Get approval requests for a specific child
   *
   * @param childId - The child's user ID
   * @returns Array of approval requests
   */
  getChildApprovals(childId: string): ApprovalRequest[] {
    return this.approvalRequests.filter(r => r.childId === childId);
  }

  /**
   * Get audit log entries
   *
   * @param userId - Optional user ID to filter by
   * @param limit - Maximum number of entries to return
   * @returns Array of audit log entries
   */
  getAuditLog(userId?: string, limit: number = 100): PermissionAuditLog[] {
    let log = this.auditLog;

    if (userId) {
      log = log.filter(entry => entry.targetUserId === userId || entry.adminId === userId);
    }

    return log.slice(-limit).reverse(); // Return most recent first
  }

  /**
   * Clear all permissions and reset to defaults
   * Use with caution!
   */
  async reset(): Promise<void> {
    this.memberPermissions.clear();
    this.approvalRequests = [];
    this.auditLog = [];

    await AsyncStorage.multiRemove([
      STORAGE_KEYS.MEMBER_PERMISSIONS,
      STORAGE_KEYS.APPROVAL_REQUESTS,
      STORAGE_KEYS.AUDIT_LOG,
    ]);
  }
}

// Export singleton instance
export const permissionService = new PermissionService();

// Auto-initialize on import
permissionService.initialize().catch(error => {
  console.error('[PermissionService] Failed to auto-initialize:', error);
});

export default permissionService;
