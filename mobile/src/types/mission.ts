// Mission domain types

import {
  BaseEntity,
  AuditableEntity,
  EntityId,
  DifficultyLevel,
  MissionStatus,
  RecurrenceFrequency,
} from './common';

export interface MissionReward {
  xp: number;
  tickets: number;
  bonusMultiplier: number;
}

export interface RecurrenceSettings {
  frequency: RecurrenceFrequency;
  endDate?: Date;
  nextDueDate?: Date;
}

export interface MissionCompletion {
  memberId: EntityId;
  completedAt: Date;
  completionNotes?: string;
  evidenceUrls?: string[];
  approvedBy?: EntityId;
  approvedAt?: Date;
}

export interface Mission extends AuditableEntity {
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  reward: MissionReward;
  status: MissionStatus;
  assignedMembers: EntityId[];
  familyId: EntityId;
  dueDate?: Date;
  completions: MissionCompletion[];
  recurring?: RecurrenceSettings;
  tags?: string[];
  estimatedDuration?: number; // in minutes
  location?: string;
  parentApprovalRequired: boolean;
}

export interface MissionTemplate extends BaseEntity {
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  reward: MissionReward;
  category: string;
  tags: string[];
  estimatedDuration?: number;
  isPublic: boolean;
  usageCount: number;
}

export interface MissionProgress {
  missionId: EntityId;
  memberId: EntityId;
  startedAt: Date;
  progressNotes?: string;
  percentComplete: number;
  lastUpdated: Date;
}

export interface MissionAssignment {
  missionId: EntityId;
  memberId: EntityId;
  assignedAt: Date;
  assignedBy: EntityId;
  acceptedAt?: Date;
  declinedAt?: Date;
  declineReason?: string;
}