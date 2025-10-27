// Common domain types

export type EntityId = string;

export interface BaseEntity {
  id: EntityId;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditableEntity extends BaseEntity {
  createdBy: EntityId;
  updatedBy: EntityId;
}

export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';

export type UserRole = 'PARENT' | 'CHILD' | 'GUARDIAN';

export type MissionStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export type AchievementCategory =
  | 'MISSION'
  | 'STREAK'
  | 'MILESTONE'
  | 'COLLABORATION'
  | 'SEASONAL';

export type RewardCategory = 'PRIVILEGE' | 'ITEM' | 'EXPERIENCE' | 'DIGITAL';

export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export type Theme = 'LIGHT' | 'DARK' | 'AUTO';

export type RecurrenceFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export type XPSource =
  | 'MISSION_COMPLETION'
  | 'BONUS'
  | 'ACHIEVEMENT'
  | 'MANUAL';

export type ActivityType =
  | 'MISSION_COMPLETED'
  | 'ACHIEVEMENT_UNLOCKED'
  | 'LEVEL_UP'
  | 'MEMBER_JOINED'
  | 'REWARD_PURCHASED';

export type PurchaseStatus = 'PENDING' | 'APPROVED' | 'REDEEMED' | 'EXPIRED';

export interface DateRange {
  from: Date;
  to: Date;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface ContactInfo {
  email: string;
  phone?: string;
  address?: Address;
}

export interface Notification {
  id: EntityId;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
  expiresAt?: Date;
}