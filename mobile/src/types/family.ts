// Family domain types

import { BaseEntity, EntityId, UserRole, Theme, ContactInfo } from './common';

export interface FamilySettings {
  allowChildrenToCreateMissions: boolean;
  requireParentApproval: boolean;
  maxMissionsPerChild: number;
  xpMultiplier: number;
  timezone: string;
  currency: string;
  language: string;
}

export interface Family extends BaseEntity {
  name: string;
  description?: string;
  settings: FamilySettings;
  members: EntityId[];
  inviteCodes: FamilyInviteCode[];
  totalXP: number;
  level: number;
  isActive: boolean;
}

export interface FamilyInviteCode extends BaseEntity {
  code: string;
  familyId: EntityId;
  createdBy: EntityId;
  expiresAt: Date;
  maxUses: number;
  currentUses: number;
  isActive: boolean;
}

export interface MemberSettings {
  allowNotifications: boolean;
  theme: Theme;
  language: string;
  timezone: string;
  parentalControls?: {
    maxDailyScreenTime?: number;
    allowedApps?: string[];
    bedtime?: string;
    wakeupTime?: string;
  };
}

export interface Member extends BaseEntity {
  familyId: EntityId;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  xp: number;
  level: number;
  tickets: number;
  dateOfBirth?: Date;
  joinedAt: Date;
  lastActiveAt?: Date;
  settings: MemberSettings;
  achievements: EntityId[];
  avatar?: string;
  bio?: string;
  contactInfo?: ContactInfo;
}

export interface FamilyStats {
  totalMembers: number;
  activeMembers: number;
  totalXP: number;
  totalMissionsCompleted: number;
  totalAchievementsUnlocked: number;
  averageLevel: number;
  mostActiveMember: EntityId;
  topPerformer: EntityId;
}

export interface LeaderboardEntry {
  memberId: EntityId;
  memberName: string;
  xp: number;
  level: number;
  rank: number;
  change: number; // position change from previous period
}

export interface FamilyActivity {
  id: EntityId;
  type:
    | 'MISSION_COMPLETED'
    | 'ACHIEVEMENT_UNLOCKED'
    | 'LEVEL_UP'
    | 'MEMBER_JOINED'
    | 'REWARD_PURCHASED';
  memberId: EntityId;
  memberName: string;
  description: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface FamilyMilestone {
  id: EntityId;
  familyId: EntityId;
  type:
    | 'TOTAL_XP'
    | 'MISSIONS_COMPLETED'
    | 'MEMBERS_JOINED'
    | 'ACHIEVEMENTS_UNLOCKED';
  threshold: number;
  achievedAt?: Date;
  reward?: {
    xp: number;
    tickets: number;
    description: string;
  };
}