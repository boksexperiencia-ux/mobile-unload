export interface GameSession {
  id: string;
  gameId: string;
  familyId: string;
  playerId: string;
  playerName: string;
  score: number;
  level: number;
  duration: number; // in seconds
  status: 'active' | 'completed' | 'paused' | 'abandoned';
  startedAt: Date;
  completedAt?: Date;
  achievements: GameAchievement[];
  gameData: any; // Game-specific data
}

export interface GameAchievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  unlockedAt: Date;
}

export interface GameLeaderboard {
  gameId: string;
  familyId: string;
  period?: 'daily' | 'weekly' | 'monthly' | 'all-time';
  entries: LeaderboardEntry[];
  lastUpdated: string;
}

export interface LeaderboardEntry {
  rank: number;
  playerId: string;
  playerName: string;
  score: number;
  level?: number;
  achievements: number;
  lastPlayed: string;
}

export interface GameStats {
  gameId: string;
  playerId: string;
  totalSessions: number;
  totalPlayTime: number;
  highScore: number;
  averageScore: number;
  bestLevel?: number;
  totalAchievements: number;
  winRate?: number;
  lastPlayed: string;
  favoriteGame: boolean;
  completionRate?: number;
}

export interface MultiplayerSession {
  id: string;
  gameId: string;
  familyId: string;
  hostId: string;
  players: MultiplayerPlayer[];
  status: 'waiting' | 'active' | 'completed' | 'cancelled';
  maxPlayers: number;
  gameSettings: any;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface MultiplayerPlayer {
  playerId: string;
  playerName: string;
  status: 'joined' | 'ready' | 'playing' | 'finished' | 'disconnected';
  score: number;
  position: number;
  joinedAt: Date;
}

// Claw Quest Game Types
export interface ClawQuestGame {
  level: number;
  score: number;
  lives: number;
  timeRemaining: number;
  prizes: ClawPrize[];
  clawPosition: { x: number; y: number };
  isClawMoving: boolean;
  isClawGrabbing: boolean;
  grabbedPrize?: ClawPrize;
  powerUps: ClawPowerUp[];
}

export interface ClawPrize {
  id: string;
  type: 'toy' | 'candy' | 'ticket' | 'bonus';
  value: number;
  position: { x: number; y: number };
  size: 'small' | 'medium' | 'large';
  weight: number;
  isGrabbed: boolean;
  isSpecial: boolean;
}

export interface ClawPowerUp {
  id: string;
  type: 'strong_grip' | 'extra_time' | 'double_points' | 'magnet';
  duration: number;
  isActive: boolean;
  activatedAt?: Date;
}

// Family Fortune Game Types
export interface FamilyFortuneGame {
  round: number;
  score: number;
  strikes: number;
  currentQuestion: FortuneQuestion;
  revealedAnswers: number[];
  timeRemaining: number;
  multiplier: number;
  bonusRound: boolean;
}

export interface FortuneQuestion {
  id: string;
  question: string;
  answers: FortuneAnswer[];
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface FortuneAnswer {
  id: string;
  text: string;
  points: number;
  isRevealed: boolean;
  rank: number;
}

// Spin and Build Game Types
export interface SpinAndBuildGame {
  level: number;
  score: number;
  resources: BuildingResource[];
  buildings: Building[];
  spinWheel: SpinWheel;
  objectives: BuildingObjective[];
  timeRemaining: number;
  isSpinning: boolean;
}

export interface BuildingResource {
  type: 'wood' | 'stone' | 'metal' | 'gems';
  amount: number;
  maxCapacity: number;
}

export interface Building {
  id: string;
  type: 'house' | 'shop' | 'factory' | 'decoration';
  level: number;
  position: { x: number; y: number };
  isCompleted: boolean;
  requiredResources: { [resourceType: string]: number };
  points: number;
}

export interface SpinWheel {
  segments: SpinSegment[];
  currentRotation: number;
  isSpinning: boolean;
  lastResult?: SpinResult;
}

export interface SpinSegment {
  id: string;
  type: 'resource' | 'points' | 'building' | 'powerup';
  value: any;
  probability: number;
  color: string;
}

export interface SpinResult {
  segmentId: string;
  type: string;
  value: any;
  timestamp: Date;
}

export interface BuildingObjective {
  id: string;
  description: string;
  type: 'build' | 'collect' | 'upgrade';
  target: number;
  current: number;
  reward: number;
  isCompleted: boolean;
}

// Quest Dice Game Types
export interface QuestDiceGame {
  level: number;
  score: number;
  dice: GameDie[];
  currentRoll: DiceRoll;
  objectives: DiceObjective[];
  powerUps: DicePowerUp[];
  rollsRemaining: number;
  timeRemaining: number;
  combo: number;
}

export interface GameDie {
  id: string;
  faces: DieFace[];
  currentFace: number;
  isRolling: boolean;
  isLocked: boolean;
  position: { x: number; y: number };
}

export interface DieFace {
  value: number;
  type: 'number' | 'symbol' | 'special';
  icon?: string;
  color: string;
}

export interface DiceRoll {
  id: string;
  dice: number[];
  timestamp: Date;
  score: number;
  achievements: string[];
}

export interface DiceObjective {
  id: string;
  name: string;
  description: string;
  pattern: number[];
  points: number;
  isCompleted: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface DicePowerUp {
  id: string;
  type: 'extra_roll' | 'lock_dice' | 'reroll' | 'double_points';
  uses: number;
  isActive: boolean;
}

// Game Configuration Types
export interface GameConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'puzzle' | 'action' | 'strategy' | 'trivia';
  minPlayers?: number;
  maxPlayers: number;
  estimatedDuration: number; // in minutes
  difficulty: 'easy' | 'medium' | 'hard';
  ageRating?: string;
  minAge?: number;
  isMultiplayer: boolean;
  isRealTime?: boolean;
  settings?: GameSettings;
  rewards?: {
    xp: number;
    tickets: number;
  };
}

export interface GameSettings {
  [key: string]: any;
  // Common settings
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit?: number;
  // Game-specific settings
}

export interface CreateGameSessionRequest {
  gameId: string;
  familyId: string;
  playerId: string;
  gameSettings?: GameSettings;
  isMultiplayer?: boolean;
}

export interface UpdateGameSessionRequest {
  sessionId: string;
  score?: number;
  level?: number;
  gameData?: any;
  status?: GameSession['status'];
  achievements?: GameAchievement[];
}

export interface CreateMultiplayerSessionRequest {
  gameId: string;
  familyId: string;
  hostId: string;
  maxPlayers: number;
  gameSettings: GameSettings;
}

export interface JoinMultiplayerSessionRequest {
  sessionId: string;
  playerId: string;
  playerName: string;
}