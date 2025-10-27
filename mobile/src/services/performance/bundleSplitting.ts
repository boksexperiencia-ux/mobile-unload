import { Platform } from 'react-native';

// Bundle splitting configuration for React Native
export class BundleSplitter {
  private static chunkMap = new Map<string, string[]>();
  private static loadedChunks = new Set<string>();
  private static chunkPriorities = new Map<string, number>();

  // Define bundle chunks with their components
  static defineChunks() {
    // Core chunks (highest priority)
    this.chunkMap.set('core', [
      'navigation',
      'auth',
      'dashboard',
      'profile'
    ]);

    // Feature chunks (medium priority)
    this.chunkMap.set('budget', [
      'BudgetHubScreen',
      'TransactionsScreen',
      'BudgetGoalsScreen',
      'AddTransactionScreen',
      'BudgetReportsScreen'
    ]);

    this.chunkMap.set('calendar', [
      'CalendarScreen',
      'CreateEventScreen',
      'EventDetailScreen',
      'CalendarIntegrationsScreen'
    ]);

    this.chunkMap.set('chat', [
      'ChatScreen',
      'ChannelListScreen',
      'MessageHistoryScreen',
      'ChatSettingsScreen'
    ]);

    this.chunkMap.set('missions', [
      'MissionBoardScreen',
      'MissionDetailScreen',
      'CreateMissionScreen'
    ]);

    this.chunkMap.set('health', [
      'HealthDashboardScreen',
      'MedicationTrackerScreen',
      'HealthRecordsScreen',
      'EmergencyContactsScreen'
    ]);

    this.chunkMap.set('meals', [
      'MealPlannerScreen',
      'RecipeFinderScreen',
      'GroceryListScreen',
      'PantryManagementScreen'
    ]);

    this.chunkMap.set('family', [
      'FamilyDocumentsScreen',
      'FamilyMemoriesScreen',
      'FamilyTimelineScreen',
      'LocationTrackerScreen'
    ]);

    // Heavy chunks (lower priority)
    this.chunkMap.set('arcade', [
      'ArcadeRoomScreen',
      'ClawQuestGameScreen',
      'FamilyFortuneGameScreen',
      'SpinAndBuildGameScreen',
      'QuestDiceGameScreen'
    ]);

    this.chunkMap.set('gamification', [
      'LeaderboardScreen',
      'StoreScreen',
      'AchievementsScreen'
    ]);

    this.chunkMap.set('settings', [
      'SettingsScreen',
      'AdvancedSettingsScreen',
      'NotificationSettingsScreen',
      'SecuritySettingsScreen',
      'AccessibilitySettingsScreen'
    ]);

    // Set priorities
    this.chunkPriorities.set('core', 1);
    this.chunkPriorities.set('budget', 2);
    this.chunkPriorities.set('calendar', 2);
    this.chunkPriorities.set('chat', 2);
    this.chunkPriorities.set('missions', 2);
    this.chunkPriorities.set('health', 3);
    this.chunkPriorities.set('meals', 3);
    this.chunkPriorities.set('family', 3);
    this.chunkPriorities.set('arcade', 4);
    this.chunkPriorities.set('gamification', 4);
    this.chunkPriorities.set('settings', 4);
  }

  // Preload chunks based on priority
  static async preloadChunksByPriority(maxPriority: number = 2): Promise<void> {
    const chunksToLoad = Array.from(this.chunkPriorities.entries())
      .filter(([_, priority]) => priority <= maxPriority)
      .sort(([_, a], [__, b]) => a - b)
      .map(([chunkName]) => chunkName);

    for (const chunkName of chunksToLoad) {
      await this.preloadChunk(chunkName);
    }
  }

  // Preload specific chunk
  static async preloadChunk(chunkName: string): Promise<void> {
    if (this.loadedChunks.has(chunkName)) {
      return;
    }

    const components = this.chunkMap.get(chunkName);
    if (!components) {
      console.warn(`Unknown chunk: ${chunkName}`);
      return;
    }

    try {
      console.log(`Preloading chunk: ${chunkName}`);
      const startTime = Date.now();

      // Simulate chunk loading (in a real app, this would load the actual bundle)
      await new Promise(resolve => setTimeout(resolve, 100));

      this.loadedChunks.add(chunkName);
      const loadTime = Date.now() - startTime;
      console.log(`Chunk ${chunkName} loaded in ${loadTime}ms`);
    } catch (error) {
      console.error(`Failed to preload chunk ${chunkName}:`, error);
    }
  }

  // Get chunk for component
  static getChunkForComponent(componentName: string): string | null {
    for (const [chunkName, components] of this.chunkMap.entries()) {
      if (components.includes(componentName)) {
        return chunkName;
      }
    }
    return null;
  }

  // Check if chunk is loaded
  static isChunkLoaded(chunkName: string): boolean {
    return this.loadedChunks.has(chunkName);
  }

  // Get loading statistics
  static getChunkStats(): {
    totalChunks: number;
    loadedChunks: number;
    chunkDetails: Array<{
      name: string;
      priority: number;
      loaded: boolean;
      componentCount: number;
    }>;
  } {
    const chunkDetails = Array.from(this.chunkMap.entries()).map(([name, components]) => ({
      name,
      priority: this.chunkPriorities.get(name) || 5,
      loaded: this.loadedChunks.has(name),
      componentCount: components.length
    }));

    return {
      totalChunks: this.chunkMap.size,
      loadedChunks: this.loadedChunks.size,
      chunkDetails
    };
  }

  // Smart preloading based on user behavior
  static async smartPreload(userPreferences: {
    mostUsedFeatures: string[];
    currentScreen: string;
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
    devicePerformance: 'low' | 'medium' | 'high';
  }): Promise<void> {
    const { mostUsedFeatures, currentScreen, timeOfDay, devicePerformance } = userPreferences;

    // Adjust preloading strategy based on device performance
    let maxChunksToPreload = 3;
    let maxPriority = 3;

    switch (devicePerformance) {
      case 'high':
        maxChunksToPreload = 6;
        maxPriority = 4;
        break;
      case 'medium':
        maxChunksToPreload = 4;
        maxPriority = 3;
        break;
      case 'low':
        maxChunksToPreload = 2;
        maxPriority = 2;
        break;
    }

    // Always preload core chunk
    await this.preloadChunk('core');

    // Preload chunks for most used features
    const featureChunks = mostUsedFeatures
      .slice(0, maxChunksToPreload)
      .filter(feature => this.chunkMap.has(feature));

    for (const chunk of featureChunks) {
      const priority = this.chunkPriorities.get(chunk) || 5;
      if (priority <= maxPriority) {
        await this.preloadChunk(chunk);
      }
    }

    // Time-based preloading
    if (timeOfDay === 'morning') {
      // Morning: preload calendar and health
      await this.preloadChunk('calendar');
      await this.preloadChunk('health');
    } else if (timeOfDay === 'evening') {
      // Evening: preload family and arcade
      await this.preloadChunk('family');
      if (devicePerformance !== 'low') {
        await this.preloadChunk('arcade');
      }
    }

    // Context-based preloading
    const currentChunk = this.getChunkForComponent(currentScreen);
    if (currentChunk) {
      const relatedChunks = this.getRelatedChunks(currentChunk);
      for (const relatedChunk of relatedChunks.slice(0, 2)) {
        await this.preloadChunk(relatedChunk);
      }
    }
  }

  // Get related chunks for better preloading
  private static getRelatedChunks(chunkName: string): string[] {
    const relationships: Record<string, string[]> = {
      'budget': ['calendar', 'family'],
      'calendar': ['budget', 'family', 'health'],
      'chat': ['family', 'missions'],
      'missions': ['gamification', 'chat'],
      'health': ['calendar', 'family'],
      'meals': ['family', 'health'],
      'family': ['calendar', 'health', 'meals'],
      'arcade': ['gamification'],
      'gamification': ['missions', 'arcade'],
      'settings': ['core']
    };

    return relationships[chunkName] || [];
  }

  // Clear loaded chunks (for memory management)
  static clearLoadedChunks(): void {
    this.loadedChunks.clear();
    console.log('All chunks cleared from memory');
  }

  // Platform-specific optimizations
  static getPlatformOptimizations(): {
    enableCodeSplitting: boolean;
    chunkSizeLimit: number;
    preloadStrategy: 'aggressive' | 'conservative' | 'adaptive';
  } {
    if (Platform.OS === 'ios') {
      return {
        enableCodeSplitting: true,
        chunkSizeLimit: 2 * 1024 * 1024, // 2MB
        preloadStrategy: 'adaptive'
      };
    } else if (Platform.OS === 'android') {
      return {
        enableCodeSplitting: true,
        chunkSizeLimit: 1.5 * 1024 * 1024, // 1.5MB
        preloadStrategy: 'conservative'
      };
    } else {
      return {
        enableCodeSplitting: false,
        chunkSizeLimit: 1 * 1024 * 1024, // 1MB
        preloadStrategy: 'conservative'
      };
    }
  }
}

// Initialize bundle splitting
BundleSplitter.defineChunks();

// Export utilities for use in navigation and components
export const bundleUtils = {
  preloadForScreen: async (screenName: string) => {
    const chunk = BundleSplitter.getChunkForComponent(screenName);
    if (chunk) {
      await BundleSplitter.preloadChunk(chunk);
    }
  },

  preloadCriticalChunks: async () => {
    await BundleSplitter.preloadChunksByPriority(2);
  },

  getChunkStats: () => BundleSplitter.getChunkStats(),

  smartPreload: (userPreferences: Parameters<typeof BundleSplitter.smartPreload>[0]) =>
    BundleSplitter.smartPreload(userPreferences)
};