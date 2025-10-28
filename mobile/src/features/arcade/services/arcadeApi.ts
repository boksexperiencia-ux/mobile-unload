import { GameConfig, GameStats, GameLeaderboard, GameSession, CreateGameSessionRequest, UpdateGameSessionRequest } from '../types/games';

// Mock data for development - replace with actual API calls
const mockGameConfigs: GameConfig[] = [
  {
    id: 'claw-quest',
    name: 'Claw Quest',
    description: 'Navigate through challenges using strategy and skill',
    icon: 'game-controller',
    category: 'puzzle',
    difficulty: 'medium',
    estimatedDuration: 15,
    isMultiplayer: true,
    maxPlayers: 4,
    minAge: 8,
    rewards: {
      xp: 50,
      tickets: 10,
    },
  },
  {
    id: 'family-fortune',
    name: 'Family Fortune',
    description: 'Test your knowledge with family-friendly trivia',
    icon: 'help-circle',
    category: 'trivia',
    difficulty: 'easy',
    estimatedDuration: 10,
    isMultiplayer: true,
    maxPlayers: 6,
    minAge: 6,
    rewards: {
      xp: 30,
      tickets: 8,
    },
  },
  {
    id: 'spin-and-build',
    name: 'Spin & Build',
    description: 'Build structures by spinning the wheel of fortune',
    icon: 'construct',
    category: 'strategy',
    difficulty: 'hard',
    estimatedDuration: 20,
    isMultiplayer: false,
    maxPlayers: 1,
    minAge: 10,
    rewards: {
      xp: 75,
      tickets: 15,
    },
  },
  {
    id: 'quest-dice',
    name: 'Quest Dice',
    description: 'Roll dice and complete quests in this adventure game',
    icon: 'dice',
    category: 'action',
    difficulty: 'medium',
    estimatedDuration: 12,
    isMultiplayer: true,
    maxPlayers: 4,
    minAge: 8,
    rewards: {
      xp: 45,
      tickets: 9,
    },
  },
];

export class ArcadeApi {
  /**
   * Get all available game configurations
   */
  static async getGameConfigs(): Promise<GameConfig[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockGameConfigs;
  }

  /**
   * Get player statistics for all games
   */
  static async getPlayerStats(playerId: string): Promise<GameStats[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Mock player stats
    const mockStats: GameStats[] = [
      {
        gameId: 'claw-quest',
        playerId,
        highScore: 1250,
        totalSessions: 15,
        totalPlayTime: 180, // minutes
        totalAchievements: 3,
        averageScore: 850,
        lastPlayed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        favoriteGame: true,
        completionRate: 0.75,
      },
      {
        gameId: 'family-fortune',
        playerId,
        highScore: 890,
        totalSessions: 8,
        totalPlayTime: 80,
        totalAchievements: 2,
        averageScore: 650,
        lastPlayed: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        favoriteGame: false,
        completionRate: 0.60,
      },
      {
        gameId: 'quest-dice',
        playerId,
        highScore: 2100,
        totalSessions: 12,
        totalPlayTime: 144,
        totalAchievements: 4,
        averageScore: 1200,
        lastPlayed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        favoriteGame: false,
        completionRate: 0.85,
      },
    ];

    return mockStats;
  }

  /**
   * Get family leaderboard for a specific game
   */
  static async getFamilyLeaderboard(familyId: string, gameId: string): Promise<GameLeaderboard> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));

    // Mock leaderboard data
    const mockLeaderboard: GameLeaderboard = {
      gameId,
      familyId,
      entries: [
        {
          playerId: 'player1',
          playerName: 'Alex',
          score: 2100,
          rank: 1,
          achievements: 4,
          lastPlayed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          playerId: 'player2',
          playerName: 'Sarah',
          score: 1850,
          rank: 2,
          achievements: 3,
          lastPlayed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          playerId: 'player3',
          playerName: 'Mike',
          score: 1650,
          rank: 3,
          achievements: 2,
          lastPlayed: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
      lastUpdated: new Date().toISOString(),
    };

    return mockLeaderboard;
  }

  /**
   * Submit game score
   */
  static async submitScore(
    playerId: string,
    gameId: string,
    score: number,
    sessionData?: any
  ): Promise<{ success: boolean; newHighScore: boolean; rank?: number }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 400));

    // Mock response
    return {
      success: true,
      newHighScore: score > 1500, // Mock logic
      rank: Math.floor(Math.random() * 10) + 1,
    };
  }

  /**
   * Start a multiplayer game session
   */
  static async startMultiplayerSession(
    gameId: string,
    hostPlayerId: string,
    familyId: string
  ): Promise<{ sessionId: string; joinCode: string }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    return {
      sessionId: `session_${Date.now()}`,
      joinCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
    };
  }

  /**
   * Join a multiplayer game session
   */
  static async joinMultiplayerSession(
    joinCode: string,
    playerId: string
  ): Promise<{ success: boolean; sessionId?: string; error?: string }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));

    // Mock validation
    if (joinCode.length === 6) {
      return {
        success: true,
        sessionId: `session_${Date.now()}`,
      };
    }

    return {
      success: false,
      error: 'Invalid join code',
    };
  }

  /**
   * Get game achievements for a player
   */
  static async getPlayerAchievements(
    playerId: string,
    gameId?: string
  ): Promise<any[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 250));

    // Mock achievements
    return [
      {
        id: 'first_win',
        name: 'First Victory',
        description: 'Win your first game',
        icon: 'trophy',
        unlockedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        gameId: gameId || 'claw-quest',
      },
      {
        id: 'high_scorer',
        name: 'High Scorer',
        description: 'Achieve a score over 1000',
        icon: 'star',
        unlockedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        gameId: gameId || 'claw-quest',
      },
    ];
  }

  /**
   * Create a new game session
   */
  static async createGameSession(request: CreateGameSessionRequest): Promise<GameSession> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    // Mock game session
    return {
      id: `session_${Date.now()}`,
      gameId: request.gameId,
      familyId: request.familyId,
      playerId: request.playerId,
      playerName: 'Player',
      score: 0,
      level: 1,
      duration: 0,
      status: 'active',
      startedAt: new Date(),
      achievements: [],
      gameData: {},
    };
  }

  /**
   * Update game session
   */
  static async updateGameSession(request: UpdateGameSessionRequest): Promise<{ success: boolean }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));

    console.log('Updating game session:', request.sessionId, 'Score:', request.score);
    
    return { success: true };
  }

  /**
   * End game session
   */
  static async endGameSession(sessionId: string): Promise<{ success: boolean }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));

    console.log('Ending game session:', sessionId);
    
    return { success: true };
  }

  /**
   * Move claw in Claw Quest game
   */
  static async moveClawQuest(sessionId: string, direction: string): Promise<{ success: boolean }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));

    console.log('Moving claw:', direction, 'in session:', sessionId);
    
    return { success: true };
  }

  /**
   * Grab prize in Claw Quest game
   */
  static async grabClawQuest(sessionId: string): Promise<{ success: boolean }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 150));

    console.log('Grabbing prize in session:', sessionId);
    
    return { success: true };
  }
}