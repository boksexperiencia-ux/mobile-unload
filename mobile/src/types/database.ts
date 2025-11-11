import * as SQLite from 'expo-sqlite';

// Database migration interface
export interface DatabaseMigration {
  version: number;
  description: string;
  up: (db: SQLite.SQLiteDatabase) => Promise<void> | void;
  down?: (db: SQLite.SQLiteDatabase) => Promise<void> | void;
}

// Database schema interfaces
export interface DatabaseSchema {
  version: number;
  tables: Record<string, TableSchema>;
}

export interface TableSchema {
  name: string;
  columns: Record<string, ColumnSchema>;
  indexes?: string[];
  constraints?: string[];
}

export interface ColumnSchema {
  type: 'TEXT' | 'INTEGER' | 'REAL' | 'BLOB';
  primaryKey?: boolean;
  notNull?: boolean;
  unique?: boolean;
  defaultValue?: any;
  foreignKey?: {
    table: string;
    column: string;
    onDelete?: 'CASCADE' | 'SET NULL' | 'RESTRICT';
    onUpdate?: 'CASCADE' | 'SET NULL' | 'RESTRICT';
  };
  check?: string;
}

// Core entity interfaces matching database schema
export interface Family {
  id: string;
  name: string;
  settings: FamilySettings;
  created_at: string;
  updated_at: string;
}

export interface FamilySettings {
  timezone: string;
  currency: string;
  language: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  notifications: {
    enabled?: boolean;
    email?: boolean;
    push?: boolean;
    missions?: boolean;
    calendar?: boolean;
    budget?: boolean;
    achievements?: boolean;
  };
  privacy: {
    shareLocation?: boolean;
    shareCalendar?: boolean;
    shareBudget?: boolean;
    shareHealth?: boolean;
    allowInvites?: boolean;
  };
}

export interface FamilyMember {
  id: string;
  family_id: string;
  name: string;
  role: 'parent' | 'child';
  avatar?: string;
  preferences: UserPreferences;
  stats: UserStats;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications: {
    enabled: boolean;
    quiet_hours: {
      start: string;
      end: string;
    };
    types: {
      missions: boolean;
      calendar: boolean;
      budget: boolean;
      chat: boolean;
      achievements: boolean;
    };
  };
  privacy: {
    showOnlineStatus: boolean;
    allowDirectMessages: boolean;
  };
  accessibility: {
    fontSize: 'small' | 'medium' | 'large';
    highContrast: boolean;
    reduceMotion: boolean;
  };
}

export interface UserStats {
  xp: number;
  level: number;
  missions_completed: number;
  achievements_unlocked: number;
  streak_days: number;
  last_active: string;
}

export interface Mission {
  id: string;
  family_id: string;
  title: string;
  description?: string;
  assigned_to?: string;
  created_by: string;
  status: 'pending' | 'in_progress' | 'completed' | 'verified';
  reward?: Reward;
  due_date?: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  created_at: string;
  updated_at: string;
}

export interface Reward {
  type: 'xp' | 'points' | 'privilege' | 'item';
  value: number;
  description: string;
}

export interface CalendarEvent {
  id: string;
  family_id: string;
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  attendees: string[]; // Array of family member IDs
  type: 'appointment' | 'reminder' | 'family_event';
  recurrence?: RecurrenceRule;
  created_at: string;
  updated_at: string;
}

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  end_date?: string;
  count?: number;
  by_weekday?: number[];
  by_monthday?: number[];
}

export interface BudgetItem {
  id: string;
  family_id: string;
  name: string;
  amount: number;
  category: string;
  type: 'income' | 'expense';
  date: string;
  assigned_to?: string;
  recurring: boolean;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  family_id: string;
  title: string;
  description: string;
  icon: string;
  xp_reward: number;
  unlocked_by?: string;
  unlocked_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ChatChannel {
  id: string;
  family_id: string;
  name: string;
  description?: string;
  type: 'general' | 'private' | 'announcement';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  channel_id: string;
  sender_id: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'system';
  metadata?: MessageMetadata;
  created_at: string;
  updated_at: string;
}

export interface MessageMetadata {
  file_url?: string;
  file_name?: string;
  file_size?: number;
  image_url?: string;
  image_width?: number;
  image_height?: number;
  system_type?: 'member_joined' | 'member_left' | 'channel_created' | 'mission_completed';
}

// Database operation result types
export interface DatabaseResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  rowsAffected?: number;
}

export interface QueryOptions {
  limit?: number;
  offset?: number;
  orderBy?: string;
  orderDirection?: 'ASC' | 'DESC';
  where?: Record<string, any>;
}

// Sync-related types
export interface SyncStatus {
  last_sync: string;
  pending_changes: number;
  conflicts: number;
  status: 'idle' | 'syncing' | 'error';
}

export interface SyncConflict {
  id: string;
  entity_type: string;
  entity_id: string;
  local_data: any;
  server_data: any;
  created_at: string;
}

// Database event types
export type DatabaseEvent = 
  | { type: 'FAMILY_CREATED'; payload: Family }
  | { type: 'FAMILY_UPDATED'; payload: Family }
  | { type: 'FAMILY_DELETED'; payload: { id: string } }
  | { type: 'MEMBER_ADDED'; payload: FamilyMember }
  | { type: 'MEMBER_UPDATED'; payload: FamilyMember }
  | { type: 'MEMBER_REMOVED'; payload: { id: string } }
  | { type: 'MISSION_CREATED'; payload: Mission }
  | { type: 'MISSION_UPDATED'; payload: Mission }
  | { type: 'MISSION_DELETED'; payload: { id: string } }
  | { type: 'EVENT_CREATED'; payload: CalendarEvent }
  | { type: 'EVENT_UPDATED'; payload: CalendarEvent }
  | { type: 'EVENT_DELETED'; payload: { id: string } }
  | { type: 'BUDGET_ITEM_CREATED'; payload: BudgetItem }
  | { type: 'BUDGET_ITEM_UPDATED'; payload: BudgetItem }
  | { type: 'BUDGET_ITEM_DELETED'; payload: { id: string } }
  | { type: 'MESSAGE_SENT'; payload: ChatMessage }
  | { type: 'ACHIEVEMENT_UNLOCKED'; payload: Achievement };

export type DatabaseEventListener = (event: DatabaseEvent) => void;