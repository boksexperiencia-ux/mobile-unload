// Avatar domain types

export interface Avatar {
  id: string;
  userId: string;
  type: 'upload' | 'preset' | 'ai';
  url: string;
  presetId?: string; // if type === 'preset'
  aiPrompt?: string; // if type === 'ai'
  accessories?: AvatarAccessory[];
  createdAt: string;
  updatedAt?: string;
}

export interface AvatarAccessory {
  id: string;
  type: 'hat' | 'glasses' | 'background' | 'effect' | 'frame' | 'badge' | 'clothing' | 'pet';
  name: string;
  description?: string;
  assetUrl: string;
  thumbnailUrl?: string;
  unlockCondition: UnlockCondition;
  isUnlocked: boolean;
  unlockedAt?: string;
  equippedAt?: string;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  layerOrder?: number;
  tags?: string[];
  isLimitedEdition?: boolean;
  expiresAt?: string;
}

export type UnlockCondition =
  | { type: 'level'; value: number }
  | { type: 'achievement'; value: string }
  | { type: 'streak'; value: number }
  | { type: 'profileCompletion'; value: number }
  | { type: 'purchase'; value: number; currency: 'tickets' | 'gems' }
  | { type: 'event'; value: string }
  | { type: 'missionCount'; value: number }
  | { type: 'xpTotal'; value: number };

export interface PresetAvatar {
  id: string;
  name: string;
  category: 'animals' | 'heroes' | 'space' | 'fantasy' | 'sports' | 'food' | 'general';
  url: string;
  thumbnailUrl: string;
  unlockLevel?: number;
  isLocked: boolean;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface AvatarUploadRequest {
  userId: string;
  imageUri: string;
  cropData?: CropData;
}

export interface CropData {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AvatarUploadResponse {
  avatar: Avatar;
  url: string;
}

export interface AIAvatarGenerationRequest {
  userId: string;
  prompt: string;
  style?: 'realistic' | 'cartoon' | 'anime' | 'pixel';
  character?: 'superhero' | 'scientist' | 'artist' | 'athlete' | 'custom';
  colors?: string[];
}

export interface AIAvatarGenerationResponse {
  avatar: Avatar;
  url: string;
  generationTime: number;
}

/**
 * Extended Avatar System Types
 */

export interface AccessoryInventory {
  userId: string;
  accessories: AvatarAccessory[];
  equipped: Record<string, string | null>; // type -> accessoryId
  totalUnlocked: number;
  countByRarity: Record<string, number>;
}

export interface AvatarEvolution {
  id: string;
  name: string;
  description: string;
  levelRequired: number;
  theme: 'basic' | 'advanced' | 'expert' | 'master' | 'legendary';
  styleModifiers: string[];
  effects: string[];
  badgeUrl?: string;
}

export interface AvatarGenerationParams {
  basePrompt: string;
  style?: string;
  colorScheme?: string[];
  mood?: string;
  background?: string;
  modifiers?: string[];
  negativePrompt?: string;
  width?: number;
  height?: number;
  steps?: number;
  guidanceScale?: number;
  seed?: number;
}

export interface AvatarGenerationResult {
  id: string;
  userId: string;
  imageUrl: string;
  thumbnailUrl?: string;
  params: AvatarGenerationParams;
  createdAt: Date;
  isActive: boolean;
  model?: string;
  generationTime?: number;
}

export interface AvatarHistoryEntry {
  id: string;
  userId: string;
  avatarUrl: string;
  thumbnailUrl?: string;
  setAt: Date;
  activeUntil?: Date;
  isAIGenerated: boolean;
  generationParams?: AvatarGenerationParams;
}

export interface AvatarPromptTemplate {
  id: string;
  name: string;
  description: string;
  category: 'portrait' | 'action' | 'fantasy' | 'realistic' | 'artistic' | 'custom';
  promptTemplate: string;
  exampleUrl?: string;
  variables: {
    name: string;
    description: string;
    defaultValue?: string;
    options?: string[];
  }[];
  isPublic: boolean;
  requirements?: UnlockCondition[];
}

export interface AvatarCustomization {
  userId: string;
  currentAvatarUrl: string;
  equippedAccessories: string[];
  evolutionStage: string;
  aiPreferences: {
    preferredStyle?: string;
    preferredColorScheme?: string[];
    defaultModifiers?: string[];
  };
  history: AvatarHistoryEntry[];
  lastGeneratedAt?: Date;
  generationCount: number;
}
