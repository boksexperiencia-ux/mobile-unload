import React, { ComponentType, LazyExoticComponent, Component, ErrorInfo } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';

// Enhanced LazyLoader utility for dynamic imports with advanced features
export class LazyLoader {
  private static loadingCache = new Map<string, Promise<any>>();
  private static componentCache = new Map<string, ComponentType<any>>();
  private static loadingStats = new Map<string, { startTime: number; endTime?: number; error?: Error }>();

  // Create lazy component with enhanced caching and error handling
  static createLazyComponent<T extends ComponentType<any>>(
    importFunc: () => Promise<{ default: T }>,
    options: {
      fallback?: ComponentType;
      errorBoundary?: ComponentType<{ error: Error; retry: () => void }>;
      preload?: boolean;
      cacheKey?: string;
      timeout?: number;
    } = {}
  ): LazyExoticComponent<T> {
    const {
      fallback,
      errorBoundary,
      preload = false,
      cacheKey = importFunc.toString(),
      timeout = 10000
    } = options;

    // Preload if requested
    if (preload) {
      this.preloadComponent(importFunc, cacheKey);
    }

    const LazyComponent = React.lazy(() => this.loadWithTimeout(importFunc, cacheKey, timeout));

    // Return wrapped component with Suspense and error boundary
    return React.forwardRef<any, React.ComponentProps<T>>((props, ref) =>
      React.createElement(LazyErrorBoundary, {
        fallback: errorBoundary,
        onError: (error: Error) => this.handleLoadError(cacheKey, error),
        children: React.createElement(React.Suspense, {
          fallback: fallback ? React.createElement(fallback) : React.createElement(DefaultLoadingFallback)
        },
          // @ts-ignore - React.createElement overload compatibility
          React.createElement(LazyComponent, { ...props, ref })
        )
      })
    ) as LazyExoticComponent<T>;
  }

  // Load component with timeout and caching
  private static async loadWithTimeout<T>(
    importFunc: () => Promise<{ default: T }>,
    cacheKey: string,
    timeout: number
  ): Promise<{ default: T }> {
    // Check cache first
    if (this.componentCache.has(cacheKey)) {
      return { default: this.componentCache.get(cacheKey)! as T };
    }

    // Check if already loading
    if (this.loadingCache.has(cacheKey)) {
      return this.loadingCache.get(cacheKey);
    }

    // Start loading with timeout
    const startTime = Date.now();
    this.loadingStats.set(cacheKey, { startTime });

    const loadingPromise = Promise.race([
      importFunc(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Component loading timeout: ${cacheKey}`)), timeout)
      )
    ]).then(
      (module) => {
        // Validate import result
        if (!module || typeof module !== 'object') {
          throw new Error(`Invalid module import for ${cacheKey}: module is not an object`);
        }
        
        if (!module.default) {
          console.error(`Missing default export for ${cacheKey}:`, Object.keys(module));
          throw new Error(`Component missing default export: ${cacheKey}`);
        }
        
        if (typeof module.default !== 'function' && typeof module.default !== 'object') {
          throw new Error(`Invalid default export for ${cacheKey}: expected function or component, got ${typeof module.default}`);
        }

        const endTime = Date.now();
        this.loadingStats.set(cacheKey, { startTime, endTime });
        this.componentCache.set(cacheKey, module.default as ComponentType<any>);
        this.loadingCache.delete(cacheKey);
        console.log(`Component loaded: ${cacheKey} (${endTime - startTime}ms)`);
        return module;
      },
      (error) => {
        this.loadingStats.set(cacheKey, { startTime, error });
        this.loadingCache.delete(cacheKey);
        console.error(`Component loading failed: ${cacheKey}`, error);
        throw error;
      }
    );

    this.loadingCache.set(cacheKey, loadingPromise);
    return loadingPromise;
  }

  // Preload component without rendering
  static async preloadComponent<T>(
    importFunc: () => Promise<{ default: T }>,
    cacheKey?: string
  ): Promise<void> {
    const key = cacheKey || importFunc.toString();
    try {
      await this.loadWithTimeout(importFunc, key, 10000);
    } catch (error) {
      console.warn(`Failed to preload component: ${key}`, error);
    }
  }

  // Batch preload multiple components
  static async preloadComponents(
    components: Array<{
      importFunc: () => Promise<{ default: ComponentType<any> }>;
      cacheKey?: string;
      priority?: 'high' | 'medium' | 'low';
    }>
  ): Promise<void> {
    // Sort by priority
    const sortedComponents = components.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority || 'medium'] - priorityOrder[b.priority || 'medium'];
    });

    // Load high priority components first
    const highPriority = sortedComponents.filter(c => c.priority === 'high');
    const mediumPriority = sortedComponents.filter(c => c.priority === 'medium' || !c.priority);
    const lowPriority = sortedComponents.filter(c => c.priority === 'low');

    // Load high priority immediately
    await Promise.allSettled(
      highPriority.map(({ importFunc, cacheKey }) =>
        this.preloadComponent(importFunc, cacheKey)
      )
    );

    // Load medium priority with delay
    setTimeout(async () => {
      await Promise.allSettled(
        mediumPriority.map(({ importFunc, cacheKey }) =>
          this.preloadComponent(importFunc, cacheKey)
        )
      );
    }, 1000);

    // Load low priority when idle (fallback to setTimeout if requestIdleCallback is not available)
    const scheduleIdleCallback = typeof requestIdleCallback !== 'undefined'
      ? requestIdleCallback
      : (callback: () => void) => setTimeout(callback, 100);

    scheduleIdleCallback(async () => {
      await Promise.allSettled(
        lowPriority.map(({ importFunc, cacheKey }) =>
          this.preloadComponent(importFunc, cacheKey)
        )
      );
    });
  }

  // Get loading statistics
  static getLoadingStats(): Record<string, { duration?: number; error?: Error }> {
    const stats: Record<string, { duration?: number; error?: Error }> = {};

    this.loadingStats.forEach((stat, key) => {
      stats[key] = {
        duration: stat.endTime ? stat.endTime - stat.startTime : undefined,
        error: stat.error
      };
    });

    return stats;
  }

  // Clear cache
  static clearCache(): void {
    this.loadingCache.clear();
    this.componentCache.clear();
    this.loadingStats.clear();
  }

  // Handle load error
  private static handleLoadError(cacheKey: string, error: Error): void {
    console.error(`Lazy loading error for ${cacheKey}:`, error);
    // Could implement retry logic or fallback here
  }
}

// Simple error boundary wrapper function
const LazyErrorBoundary: React.FC<{
  children: React.ReactNode;
  fallback?: ComponentType<{ error: Error; retry: () => void }>;
  onError?: (error: Error) => void;
}> = ({ children, fallback, onError }) => {
  // For now, just return children directly since React Native doesn't support error boundaries in the same way
  // In a real implementation, you would use a proper error boundary library
  return React.createElement(React.Fragment, {}, children);
};

// Legacy wrapper for backward compatibility
export const createLazyComponent = <T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  fallback?: ComponentType
): LazyExoticComponent<T> => {
  return LazyLoader.createLazyComponent(importFunc, { fallback });
};

// Enhanced loading fallback components with animations and better UX
const DefaultLoadingFallback: React.FC = () =>
  React.createElement(View, {
    style: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }
  },
    React.createElement(ActivityIndicator, { size: 'large', color: '#8B5CF6' }),
    React.createElement(Text, {
      style: { marginTop: 12, color: '#666', fontSize: 14 }
    }, 'Loading...')
  );

// Custom loading fallback for different screen types with skeleton loading
export const ScreenLoadingFallback: React.FC<{ title?: string; showSkeleton?: boolean }> = ({
  title = 'Loading',
  showSkeleton = false
}) =>
  React.createElement(View, {
    style: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#f5f5f5',
      padding: 20
    }
  },
    showSkeleton ?
      React.createElement(SkeletonLoader) :
      [
        React.createElement(ActivityIndicator, {
          key: 'indicator',
          size: 'large',
          color: '#8B5CF6'
        }),
        React.createElement(Text, {
          key: 'title',
          style: {
            marginTop: 16,
            color: '#333',
            fontSize: 16,
            fontWeight: '600'
          }
        }, title),
        React.createElement(Text, {
          key: 'subtitle',
          style: {
            marginTop: 8,
            color: '#666',
            fontSize: 12,
            textAlign: 'center'
          }
        }, 'Please wait while we prepare your content')
      ]
  );

// Skeleton loader for better perceived performance
const SkeletonLoader: React.FC = () =>
  React.createElement(View, {
    style: { width: '100%', padding: 20 }
  },
    [1, 2, 3, 4].map((item) =>
      React.createElement(View, {
        key: item,
        style: { marginBottom: 16 }
      },
        React.createElement(View, {
          style: {
            height: 20,
            backgroundColor: '#e2e8f0',
            borderRadius: 4,
            marginBottom: 8,
            width: '80%'
          }
        }),
        React.createElement(View, {
          style: {
            height: 16,
            backgroundColor: '#e2e8f0',
            borderRadius: 4,
            width: '60%'
          }
        })
      )
    )
  );

// Modal loading fallback with backdrop
export const ModalLoadingFallback: React.FC = () =>
  React.createElement(View, {
    style: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0,0,0,0.5)'
    }
  },
    React.createElement(View, {
      style: {
        backgroundColor: 'white',
        padding: 24,
        borderRadius: 12,
        alignItems: 'center',
        minWidth: 120,
      }
    },
      React.createElement(ActivityIndicator, { size: 'large', color: '#8B5CF6' }),
      React.createElement(Text, {
        style: { marginTop: 12, color: '#333', fontSize: 14 }
      }, 'Loading...')
    )
  );

// Enhanced screen-level lazy loading with advanced features
export const LazyScreens = {
  // Budget screens with priority-based loading
  BudgetHubScreen: LazyLoader.createLazyComponent(
    () => import('../../features/budget/screens/BudgetHubScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Budget" }),
      cacheKey: 'BudgetHubScreen',
      preload: true, // High priority screen
      timeout: 8000
    }
  ),
  TransactionsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/budget/screens/TransactionsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Transactions" }),
      cacheKey: 'TransactionsScreen',
      timeout: 6000
    }
  ),
  BudgetGoalsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/budget/screens/BudgetGoalsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Goals" }),
      cacheKey: 'BudgetGoalsScreen',
      timeout: 6000
    }
  ),
  AddTransactionScreen: LazyLoader.createLazyComponent(
    () => import('../../features/budget/screens/AddTransactionScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Transaction Form" }),
      cacheKey: 'AddTransactionScreen',
      timeout: 5000
    }
  ),
  CreateGoalScreen: LazyLoader.createLazyComponent(
    () => import('../../features/budget/screens/CreateGoalScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Goal Form" }),
      cacheKey: 'CreateGoalScreen',
      timeout: 5000
    }
  ),
  BudgetReportsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/budget/screens/BudgetReportsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Reports" }),
      cacheKey: 'BudgetReportsScreen',
      timeout: 8000 // Reports may take longer to load
    }
  ),
  SharedWalletScreen: LazyLoader.createLazyComponent(
    () => import('../../features/budget/screens/SharedWalletScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Shared Wallet" }),
      cacheKey: 'SharedWalletScreen',
      timeout: 6000
    }
  ),
  AIRecommendationsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/budget/screens/AIRecommendationsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading AI Insights" }),
      cacheKey: 'AIRecommendationsScreen',
      timeout: 10000 // AI processing may take longer
    }
  ),

  // Calendar screens with optimized loading
  // DEPRECATED: CalendarScreen moved to file-based routing in app/(drawer)/calendar.tsx
  // CalendarScreen: LazyLoader.createLazyComponent(
  //   () => import('../../screens/CalendarScreen'),
  //   {
  //     fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Calendar" }),
  //     cacheKey: 'CalendarScreen',
  //     preload: true, // High priority screen
  //     timeout: 7000
  //   }
  // ),
  CreateEventScreen: LazyLoader.createLazyComponent(
    () => import('../../features/calendar/screens/CreateEventScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Event Form" }),
      cacheKey: 'CreateEventScreen',
      timeout: 5000
    }
  ),
  EventDetailScreen: LazyLoader.createLazyComponent(
    () => import('../../features/calendar/screens/EventDetailScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Event Details" }),
      cacheKey: 'EventDetailScreen',
      timeout: 5000
    }
  ),
  CalendarIntegrationsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/calendar/screens/CalendarIntegrationsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Integrations" }),
      cacheKey: 'CalendarIntegrationsScreen',
      timeout: 8000
    }
  ),
  EventInvitationsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/calendar/screens/EventInvitationsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Invitations" }),
      cacheKey: 'EventInvitationsScreen',
      timeout: 6000
    }
  ),

  // Chat screens with real-time optimization
  ChatScreen: LazyLoader.createLazyComponent(
    () => import('../../features/chat/screens/ChatScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Chat" }),
      cacheKey: 'ChatScreen',
      preload: true, // High priority for real-time features
      timeout: 6000
    }
  ),
  ChannelListScreen: LazyLoader.createLazyComponent(
    () => import('../../features/chat/screens/ChannelListScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Channels" }),
      cacheKey: 'ChannelListScreen',
      timeout: 5000
    }
  ),
  MessageHistoryScreen: LazyLoader.createLazyComponent(
    () => import('../../features/chat/screens/MessageHistoryScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Messages" }),
      cacheKey: 'MessageHistoryScreen',
      timeout: 8000 // May have large message history
    }
  ),
  ChatSettingsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/chat/screens/ChatSettingsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Chat Settings" }),
      cacheKey: 'ChatSettingsScreen',
      timeout: 5000
    }
  ),
  ParentalControlsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/chat/screens/ParentalControlsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Parental Controls" }),
      cacheKey: 'ParentalControlsScreen',
      timeout: 5000
    }
  ),

  // Mission screens with gamification optimization (legacy - kept for backward compatibility)
  MissionBoardScreen: LazyLoader.createLazyComponent(
    () => import('../../features/missions/screens/MissionBoardScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Missions" }),
      cacheKey: 'MissionBoardScreen',
      preload: true, // Core gamification feature
      timeout: 6000
    }
  ),
  MissionDetailScreen: LazyLoader.createLazyComponent(
    () => import('../../features/missions/screens/MissionDetailScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Mission" }),
      cacheKey: 'MissionDetailScreen',
      timeout: 5000
    }
  ),
  CreateMissionScreen: LazyLoader.createLazyComponent(
    () => import('../../features/missions/screens/CreateMissionScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Mission Form" }),
      cacheKey: 'CreateMissionScreen',
      timeout: 5000
    }
  ),

  // Delegation screens (new mental load reduction system)
  DelegationBoardScreen: LazyLoader.createLazyComponent(
    () => import('../../features/delegation/screens/DelegationBoardScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Delegations" }),
      cacheKey: 'DelegationBoardScreen',
      preload: true, // Core mental load feature
      timeout: 6000
    }
  ),
  DelegationDetailScreen: LazyLoader.createLazyComponent(
    () => import('../../features/delegation/screens/DelegationDetailScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Task" }),
      cacheKey: 'DelegationDetailScreen',
      timeout: 5000
    }
  ),
  CreateDelegationScreen: LazyLoader.createLazyComponent(
    () => import('../../features/delegation/screens/CreateDelegationScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Delegation Form" }),
      cacheKey: 'CreateDelegationScreen',
      timeout: 5000
    }
  ),

  // Health screens with sensitive data handling
  HealthDashboardScreen: LazyLoader.createLazyComponent(
    () => import('../../features/health/screens/HealthDashboardScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Health" }),
      cacheKey: 'HealthDashboardScreen',
      timeout: 6000
    }
  ),
  MedicationTrackerScreen: LazyLoader.createLazyComponent(
    () => import('../../features/health/screens/MedicationTrackerScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Medications" }),
      cacheKey: 'MedicationTrackerScreen',
      timeout: 5000
    }
  ),
  HealthRecordsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/health/screens/HealthRecordsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Health Records" }),
      cacheKey: 'HealthRecordsScreen',
      timeout: 7000 // May have large medical records
    }
  ),
  EmergencyContactsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/health/screens/EmergencyContactsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Emergency Contacts" }),
      cacheKey: 'EmergencyContactsScreen',
      timeout: 4000 // Critical feature, should load quickly
    }
  ),

  // Meal screens
  MealPlannerScreen: LazyLoader.createLazyComponent(
    () => import('../../features/meals/screens/MealPlannerScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Meal Planner" }),
      cacheKey: 'MealPlannerScreen',
      timeout: 6000
    }
  ),
  RecipeFinderScreen: LazyLoader.createLazyComponent(
    () => import('../../features/meals/screens/RecipeFinderScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Recipes" }),
      cacheKey: 'RecipeFinderScreen',
      timeout: 6000
    }
  ),
  GroceryListScreen: LazyLoader.createLazyComponent(
    () => import('../../features/meals/screens/GroceryListScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Grocery List" }),
      cacheKey: 'GroceryListScreen',
      timeout: 5000
    }
  ),
  PantryManagementScreen: LazyLoader.createLazyComponent(
    () => import('../../features/meals/screens/PantryManagementScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Pantry" }),
      cacheKey: 'PantryManagementScreen',
      timeout: 5000
    }
  ),

  // Family screens
  FamilyDocumentsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/family/screens/FamilyDocumentsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Documents" }),
      cacheKey: 'FamilyDocumentsScreen',
      timeout: 6000
    }
  ),
  FamilyMemoriesScreen: LazyLoader.createLazyComponent(
    () => import('../../features/family/screens/FamilyMemoriesScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Memories" }),
      cacheKey: 'FamilyMemoriesScreen',
      timeout: 7000
    }
  ),
  FamilyTimelineScreen: LazyLoader.createLazyComponent(
    () => import('../../features/family/screens/FamilyTimelineScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Timeline" }),
      cacheKey: 'FamilyTimelineScreen',
      timeout: 6000
    }
  ),
  LocationTrackerScreen: LazyLoader.createLazyComponent(
    () => import('../../features/family/screens/LocationTrackerScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Location Tracker" }),
      cacheKey: 'LocationTrackerScreen',
      timeout: 5000
    }
  ),

  // Arcade screens
  ArcadeRoomScreen: LazyLoader.createLazyComponent(
    () => import('../../features/arcade/screens/ArcadeRoomScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Arcade" }),
      cacheKey: 'ArcadeRoomScreen',
      timeout: 7000
    }
  ),
  ClawQuestGameScreen: LazyLoader.createLazyComponent(
    () => import('../../features/arcade/screens/ClawQuestGameScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Game" }),
      cacheKey: 'ClawQuestGameScreen',
      timeout: 8000
    }
  ),
  FamilyFortuneGameScreen: LazyLoader.createLazyComponent(
    () => import('../../features/arcade/screens/FamilyFortuneGameScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Game" }),
      cacheKey: 'FamilyFortuneGameScreen',
      timeout: 8000
    }
  ),
  SpinAndBuildGameScreen: LazyLoader.createLazyComponent(
    () => import('../../features/arcade/screens/SpinAndBuildGameScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Game" }),
      cacheKey: 'SpinAndBuildGameScreen',
      timeout: 8000
    }
  ),
  QuestDiceGameScreen: LazyLoader.createLazyComponent(
    () => import('../../features/arcade/screens/QuestDiceGameScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Game" }),
      cacheKey: 'QuestDiceGameScreen',
      timeout: 8000
    }
  ),

  // Gamification screens
  LeaderboardScreen: LazyLoader.createLazyComponent(
    () => import('../../features/gamification/screens/LeaderboardScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Leaderboard" }),
      cacheKey: 'LeaderboardScreen',
      timeout: 6000
    }
  ),
  StoreScreen: LazyLoader.createLazyComponent(
    () => import('../../features/gamification/screens/StoreScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Store" }),
      cacheKey: 'StoreScreen',
      timeout: 6000
    }
  ),
  AchievementsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/gamification/screens/AchievementsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Achievements" }),
      cacheKey: 'AchievementsScreen',
      timeout: 5000
    }
  ),

  // Core dashboard screens
  // DEPRECATED: Dashboard and profile screens moved to file-based routing
  // SimpleDashboardScreen: LazyLoader.createLazyComponent(
  //   () => import('../../screens/SimpleDashboardScreen'),
  //   {
  //     fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Dashboard" }),
  //     cacheKey: 'SimpleDashboardScreen',
  //     preload: true, // Critical home screen
  //     timeout: 6000
  //   }
  // ),
  // HomeDashboardScreen: LazyLoader.createLazyComponent(
  //   () => import('../../screens/HomeDashboardScreen'),
  //   {
  //     fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Home" }),
  //     cacheKey: 'HomeDashboardScreen',
  //     preload: true, // Critical home screen
  //     timeout: 6000
  //   }
  // ),
  // ProfileScreen: LazyLoader.createLazyComponent(
  //   () => import('../../screens/ProfileScreen'),
  //   {
  //     fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Profile" }),
  //     cacheKey: 'ProfileScreen',
  //     preload: true, // Frequently accessed
  //     timeout: 5000
  //   }
  // ),

  // Settings screens with configuration optimization
  // DEPRECATED: SettingsScreen moved to file-based routing
  // SettingsScreen: LazyLoader.createLazyComponent(
  //   () => import('../../screens/SettingsScreen'),
  //   {
  //     fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Settings" }),
  //     cacheKey: 'SettingsScreen',
  //     timeout: 5000
  //   }
  // ),
  AdvancedSettingsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/settings/screens/AdvancedSettingsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Advanced Settings" }),
      cacheKey: 'AdvancedSettingsScreen',
      timeout: 6000
    }
  ),
  NotificationSettingsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/settings/screens/NotificationSettingsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Notification Settings" }),
      cacheKey: 'NotificationSettingsScreen',
      timeout: 5000
    }
  ),
  SecuritySettingsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/settings/screens/SecuritySettingsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Security Settings" }),
      cacheKey: 'SecuritySettingsScreen',
      timeout: 5000
    }
  ),
  AccessibilitySettingsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/settings/screens/AccessibilitySettingsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Accessibility Settings" }),
      cacheKey: 'AccessibilitySettingsScreen',
      timeout: 5000
    }
  ),
  ParentalControlSettingsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/settings/screens/ParentalControlSettingsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Parental Controls" }),
      cacheKey: 'ParentalControlSettingsScreen',
      timeout: 5000
    }
  ),

  // Analytics screens
  AnalyticsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/analytics/screens/AnalyticsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Analytics" }),
      cacheKey: 'AnalyticsScreen',
      timeout: 7000
    }
  ),

  // Help screens
  HelpScreen: LazyLoader.createLazyComponent(
    () => import('../../features/help/screens/HelpScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Help" }),
      cacheKey: 'HelpScreen',
      timeout: 4000
    }
  ),

  // Notification screens
  NotificationsScreen: LazyLoader.createLazyComponent(
    () => import('../../features/notifications/screens/NotificationsScreen'),
    {
      fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Notifications" }),
      cacheKey: 'NotificationsScreen',
      timeout: 5000
    }
  ),

  // Renewal screens
  // DEPRECATED: Renewal screens moved to file-based routing
  // RenewalsScreen: LazyLoader.createLazyComponent(
  //   () => import('../../screens/RenewalsScreen'),
  //   {
  //     fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Renewals" }),
  //     cacheKey: 'RenewalsScreen',
  //     timeout: 6000
  //   }
  // ),
  // RenewalDetailScreen: LazyLoader.createLazyComponent(
  //   () => import('../../screens/RenewalDetailScreen'),
  //   {
  //     fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Renewal Details" }),
  //     cacheKey: 'RenewalDetailScreen',
  //     timeout: 5000
  //   }
  // ),
  //
  // RenewalAlertsScreen: LazyLoader.createLazyComponent(
  //   () => import('../../screens/RenewalAlertsScreen'),
  //   {
  //     fallback: () => React.createElement(ScreenLoadingFallback, { title: "Loading Renewal Alerts" }),
  //     cacheKey: 'RenewalAlertsScreen',
  //     timeout: 5000
  //   }
  // ),
};

// Preload critical screens with priority levels
export const preloadCriticalScreens = async (): Promise<void> => {
  try {
    console.log('Starting critical screen preloading...');

    // Priority 1: Essential screens (load immediately)
    // Note: Many screens moved to file-based routing and are now loaded via Expo Router
    const essentialScreens = [
      // () => import('../../screens/HomeDashboardScreen'), // Moved to file-based routing
      // () => import('../../screens/ProfileScreen'), // Moved to file-based routing
      () => import('../../features/missions/screens/MissionBoardScreen'), // Legacy - kept for compatibility
      () => import('../../features/delegation/screens/DelegationBoardScreen'), // New delegation system
      // () => import('../../screens/CalendarScreen'), // Moved to file-based routing
    ];

    await Promise.all(essentialScreens.map(importFunc => importFunc()));
    console.log('Essential screens preloaded');

    // Priority 2: Frequently used screens (load with delay)
    setTimeout(async () => {
      try {
        const frequentScreens = [
          () => import('../../features/budget/screens/BudgetHubScreen'),
          () => import('../../features/chat/screens/ChatScreen'),
          () => import('../../features/chat/screens/ChannelListScreen'),
          // () => import('../../screens/SettingsScreen'), // Moved to file-based routing
        ];

        await Promise.all(frequentScreens.map(importFunc => importFunc()));
        console.log('Frequent screens preloaded');
      } catch (error) {
        console.warn('Failed to preload some frequent screens:', error);
      }
    }, 2000);

    // Priority 3: Secondary screens (load when idle)
    requestIdleCallback(async () => {
      try {
        const secondaryScreens = [
          () => import('../../features/gamification/screens/LeaderboardScreen'),
          () => import('../../features/gamification/screens/StoreScreen'),
          () => import('../../features/arcade/screens/ArcadeRoomScreen'),
          () => import('../../features/health/screens/HealthDashboardScreen'),
        ];

        await Promise.all(secondaryScreens.map(importFunc => importFunc()));
        console.log('Secondary screens preloaded');
      } catch (error) {
        console.warn('Failed to preload some secondary screens:', error);
      }
    });

  } catch (error) {
    console.warn('Failed to preload critical screens:', error);
  }
};

// Preload screens based on user navigation patterns
export const preloadBasedOnUsage = async (userPreferences: {
  mostUsedFeatures: string[];
  recentlyUsedScreens: string[];
}): Promise<void> => {
  try {
    const { mostUsedFeatures, recentlyUsedScreens } = userPreferences;

    // Create mapping of features to screen imports
    // Note: Calendar screen moved to file-based routing
    const featureScreenMap: Record<string, () => Promise<any>> = {
      budget: () => import('../../features/budget/screens/BudgetHubScreen'),
      // calendar: () => import('../../screens/CalendarScreen'), // Moved to file-based routing
      chat: () => import('../../features/chat/screens/ChatScreen'),
      missions: () => import('../../features/missions/screens/MissionBoardScreen'), // Legacy
      delegation: () => import('../../features/delegation/screens/DelegationBoardScreen'), // New system
      health: () => import('../../features/health/screens/HealthDashboardScreen'),
      meals: () => import('../../features/meals/screens/MealPlannerScreen'),
      arcade: () => import('../../features/arcade/screens/ArcadeRoomScreen'),
      family: () => import('../../features/family/screens/FamilyDocumentsScreen'),
    };

    // Preload screens for most used features
    const preloadPromises = mostUsedFeatures
      .slice(0, 5) // Limit to top 5 features
      .map(feature => featureScreenMap[feature])
      .filter(Boolean)
      .map(importFunc => importFunc());

    await Promise.all(preloadPromises);
    console.log('User preference-based screens preloaded');
  } catch (error) {
    console.warn('Failed to preload preference-based screens:', error);
  }
};

// Smart preloading based on current screen
export const preloadRelatedScreens = async (currentScreen: string): Promise<void> => {
  const relatedScreensMap: Record<string, (() => Promise<any>)[]> = {
    'BudgetHubScreen': [
      () => import('../../features/budget/screens/TransactionsScreen'),
      () => import('../../features/budget/screens/BudgetGoalsScreen'),
      () => import('../../features/budget/screens/AddTransactionScreen'),
    ],
    'CalendarScreen': [
      () => import('../../features/calendar/screens/CreateEventScreen'),
      () => import('../../features/calendar/screens/EventDetailScreen'),
    ],
    'ChatScreen': [
      () => import('../../features/chat/screens/ChannelListScreen'),
      () => import('../../features/chat/screens/MessageHistoryScreen'),
    ],
    'MissionBoardScreen': [
      () => import('../../features/missions/screens/MissionDetailScreen'),
      () => import('../../features/missions/screens/CreateMissionScreen'),
    ],
    'DelegationBoardScreen': [
      () => import('../../features/delegation/screens/DelegationDetailScreen'),
      () => import('../../features/delegation/screens/CreateDelegationScreen'),
    ],
    'ArcadeRoomScreen': [
      () => import('../../features/arcade/screens/ClawQuestGameScreen'),
      () => import('../../features/arcade/screens/FamilyFortuneGameScreen'),
    ],
  };

  const relatedScreens = relatedScreensMap[currentScreen];
  if (relatedScreens) {
    try {
      // Preload with a small delay to not interfere with current screen rendering
      setTimeout(async () => {
        await Promise.all(relatedScreens.map(importFunc => importFunc()));
        console.log(`Related screens for ${currentScreen} preloaded`);
      }, 1000);
    } catch (error) {
      console.warn(`Failed to preload related screens for ${currentScreen}:`, error);
    }
  }
};

// Enhanced component-level lazy loading for heavy components
export const LazyComponents = {
  // Dashboard widgets with intelligent loading
  TasksWidget: LazyLoader.createLazyComponent(
    () => import('../../components/dashboard/TasksWidget'),
    {
      cacheKey: 'TasksWidget',
      preload: true, // Critical dashboard component
      timeout: 3000
    }
  ),
  CalendarWidget: LazyLoader.createLazyComponent(
    () => import('../../components/dashboard/CalendarWidget'),
    {
      cacheKey: 'CalendarWidget',
      preload: true, // Critical dashboard component
      timeout: 3000
    }
  ),
  WellnessWidget: LazyLoader.createLazyComponent(
    () => import('../../components/dashboard/WellnessWidget'),
    {
      cacheKey: 'WellnessWidget',
      timeout: 4000
    }
  ),
  FamilyWidget: LazyLoader.createLazyComponent(
    () => import('../../components/dashboard/FamilyWidget'),
    {
      cacheKey: 'FamilyWidget',
      timeout: 4000
    }
  ),
  BudgetWidget: LazyLoader.createLazyComponent(
    () => import('../../components/dashboard/BudgetWidget'),
    {
      cacheKey: 'BudgetWidget',
      timeout: 4000
    }
  ),
  ArcadeWidget: LazyLoader.createLazyComponent(
    () => import('../../components/dashboard/ArcadeWidget'),
    {
      cacheKey: 'ArcadeWidget',
      timeout: 4000
    }
  ),

  // Complex forms with validation and heavy logic
  CreateMissionForm: LazyLoader.createLazyComponent(
    () => import('../../features/missions/components/Creation/CreateMissionForm'),
    {
      cacheKey: 'CreateMissionForm',
      timeout: 5000,
      fallback: () => React.createElement(DefaultLoadingFallback)
    }
  ),
  CreateDelegationForm: LazyLoader.createLazyComponent(
    () => import('../../features/delegation/components/CreateDelegationForm'),
    {
      cacheKey: 'CreateDelegationForm',
      timeout: 5000,
      fallback: () => React.createElement(DefaultLoadingFallback)
    }
  ),
  TransactionForm: LazyLoader.createLazyComponent(
    () => import('../../features/budget/components/Transactions/TransactionForm'),
    {
      cacheKey: 'TransactionForm',
      timeout: 4000,
      fallback: () => React.createElement(DefaultLoadingFallback)
    }
  ),
  EventForm: LazyLoader.createLazyComponent(
    () => import('../../features/calendar/components/Events/EventForm'),
    {
      cacheKey: 'EventForm',
      timeout: 4000,
      fallback: () => React.createElement(DefaultLoadingFallback)
    }
  ),
  CreateChannelForm: LazyLoader.createLazyComponent(
    () => import('../../features/chat/components/Channels/CreateChannelForm'),
    {
      cacheKey: 'CreateChannelForm',
      timeout: 3000,
      fallback: () => React.createElement(DefaultLoadingFallback)
    }
  ),
  RecipeForm: LazyLoader.createLazyComponent(
    () => import('../../features/meals/components/Recipes/RecipeForm'),
    {
      cacheKey: 'RecipeForm',
      timeout: 5000,
      fallback: () => React.createElement(DefaultLoadingFallback)
    }
  ),

  // Data visualization components with heavy rendering
  SpendingChart: LazyLoader.createLazyComponent(
    () => import('../../features/budget/components/BudgetDashboard/SpendingChart'),
    {
      cacheKey: 'SpendingChart',
      timeout: 6000, // Charts can be heavy to render
      fallback: () => React.createElement(View, {
        style: { height: 200, justifyContent: 'center', alignItems: 'center' }
      },
        React.createElement(ActivityIndicator, { size: 'large', color: '#8B5CF6' }),
        React.createElement(Text, { style: { marginTop: 8, color: '#666' } }, 'Loading chart...')
      )
    }
  ),
  ProgressChart: LazyLoader.createLazyComponent(
    () => import('../../components/charts/ProgressChart'),
    {
      cacheKey: 'ProgressChart',
      timeout: 5000,
      fallback: () => React.createElement(View, {
        style: { height: 150, justifyContent: 'center', alignItems: 'center' }
      },
        React.createElement(ActivityIndicator, { size: 'large', color: '#8B5CF6' }),
        React.createElement(Text, { style: { marginTop: 8, color: '#666' } }, 'Loading progress...')
      )
    }
  ),
  LeaderboardChart: LazyLoader.createLazyComponent(
    () => import('../../features/gamification/components/LeaderboardChart'),
    {
      cacheKey: 'LeaderboardChart',
      timeout: 5000,
      fallback: () => React.createElement(View, {
        style: { height: 180, justifyContent: 'center', alignItems: 'center' }
      },
        React.createElement(ActivityIndicator, { size: 'large', color: '#8B5CF6' }),
        React.createElement(Text, { style: { marginTop: 8, color: '#666' } }, 'Loading leaderboard...')
      )
    }
  ),

  // Media components
  ImageGallery: createLazyComponent(
    () => import('../../components/media/ImageGallery')
  ),
  VideoPlayer: createLazyComponent(
    () => import('../../components/media/VideoPlayer')
  ),
  DocumentViewer: createLazyComponent(
    () => import('../../components/media/DocumentViewer')
  ),

  // Game components with heavy graphics and animations
  ClawQuestGame: LazyLoader.createLazyComponent(
    () => import('../../features/arcade/components/Games/ClawQuest/ClawQuestGame'),
    {
      cacheKey: 'ClawQuestGame',
      timeout: 8000, // Games are heavy components
      fallback: () => React.createElement(View, {
        style: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1a2e' }
      },
        React.createElement(ActivityIndicator, { size: 'large', color: '#8B5CF6' }),
        React.createElement(Text, { style: { marginTop: 12, color: '#fff', fontSize: 16 } }, 'Loading Claw Quest...')
      )
    }
  ),
  FamilyFortuneGame: LazyLoader.createLazyComponent(
    () => import('../../features/arcade/components/Games/FamilyFortune/FamilyFortuneGame'),
    {
      cacheKey: 'FamilyFortuneGame',
      timeout: 8000,
      fallback: () => React.createElement(View, {
        style: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f3460' }
      },
        React.createElement(ActivityIndicator, { size: 'large', color: '#8B5CF6' }),
        React.createElement(Text, { style: { marginTop: 12, color: '#fff', fontSize: 16 } }, 'Loading Family Fortune...')
      )
    }
  ),
  SpinAndBuildGame: LazyLoader.createLazyComponent(
    () => import('../../features/arcade/components/Games/SpinAndBuild/SpinAndBuildGame'),
    {
      cacheKey: 'SpinAndBuildGame',
      timeout: 8000,
      fallback: () => React.createElement(View, {
        style: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#2d1b69' }
      },
        React.createElement(ActivityIndicator, { size: 'large', color: '#8B5CF6' }),
        React.createElement(Text, { style: { marginTop: 12, color: '#fff', fontSize: 16 } }, 'Loading Spin & Build...')
      )
    }
  ),
  QuestDiceGame: LazyLoader.createLazyComponent(
    () => import('../../features/arcade/components/Games/QuestDice/QuestDiceGame'),
    {
      cacheKey: 'QuestDiceGame',
      timeout: 8000,
      fallback: () => React.createElement(View, {
        style: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#4a1c40' }
      },
        React.createElement(ActivityIndicator, { size: 'large', color: '#8B5CF6' }),
        React.createElement(Text, { style: { marginTop: 12, color: '#fff', fontSize: 16 } }, 'Loading Quest Dice...')
      )
    }
  ),

  // Advanced UI components
  RichTextEditor: createLazyComponent(
    () => import('../../components/ui/RichTextEditor')
  ),
  DateTimePicker: createLazyComponent(
    () => import('../../components/ui/DateTimePicker')
  ),
  ColorPicker: createLazyComponent(
    () => import('../../components/ui/ColorPicker')
  ),
  MapView: createLazyComponent(
    () => import('../../components/ui/MapView')
  ),

  // Settings components
  ThemeCustomizer: createLazyComponent(
    () => import('../../features/settings/components/ThemeCustomizer')
  ),
  NotificationPreferences: createLazyComponent(
    () => import('../../features/settings/components/NotificationPreferences')
  ),
  SecuritySettings: createLazyComponent(
    () => import('../../features/settings/components/SecuritySettings')
  ),
  AccessibilitySettings: createLazyComponent(
    () => import('../../features/settings/components/AccessibilitySettings')
  ),
};

// Lazy loading hook for dynamic component loading
export const useLazyComponent = <T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  fallback?: ComponentType
) => {
  const [Component, setComponent] = React.useState<T | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);

  const loadComponent = React.useCallback(async () => {
    if (Component || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const module = await importFunc();
      setComponent(() => module.default);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load component'));
    } finally {
      setIsLoading(false);
    }
  }, [importFunc, Component, isLoading]);

  React.useEffect(() => {
    loadComponent();
  }, [loadComponent]);

  if (error) {
    console.error('Error loading lazy component:', error);
    return fallback || null;
  }

  if (isLoading || !Component) {
    return fallback || DefaultLoadingFallback;
  }

  return Component;
};