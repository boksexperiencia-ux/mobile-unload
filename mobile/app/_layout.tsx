// Polyfill BackHandler.removeEventListener for React Native 0.80+ compatibility
// Must be imported BEFORE NativeBase to fix Modal compatibility issues
import '../src/utils/backHandlerPolyfill';

import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NativeBaseProvider } from 'native-base';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { AuthProvider } from '../src/contexts/AuthContext';
import { FeatureFlagProvider, useFeatureFlag } from '../src/contexts/FeatureFlagContext';
import { FeatureFlag } from '../src/config/featureFlags';
import { store, persistor } from '../src/store';
import '../src/i18n/config'; // Initialize i18n
import React, { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from '../src/components/ui/ErrorBoundary';
import { initializeStorage } from '../src/services/storage/storageInitializer';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { XPNotification } from '../src/features/meals/components/XPNotification';
import { AchievementUnlockModal } from '../src/features/meals/components/AchievementUnlockModal';
import { AchievementRarity } from '../src/features/meals/constants/gamification';
import { useAppSelector } from '../src/store/hooks';
import sounds from '../src/utils/sounds';
import notifications from '../src/services/gamification/contextualNotifications';
import { theme } from '../src/config/theme';
import { initializeSentry, setContext } from '../src/services/sentry';
import { env } from '../src/config/env';

// Only import debug panel in development
const FeatureFlagDebugPanel = __DEV__
  ? require('../src/components/debug/FeatureFlagDebugPanel').FeatureFlagDebugPanel
  : () => null;

// Suppress SSRProvider warning from NativeBase in React 18 (dev only)
if (__DEV__) {
  const originalWarn = console.warn;
  console.warn = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('SSRProvider')) {
      return; // Suppress SSRProvider warning
    }
    originalWarn(...args);
  };
}

export default function RootLayout() {
  const [storageReady, setStorageReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    if (__DEV__) {
      console.log('[_layout.tsx] useEffect triggered - starting initialization');
    }
    // Initialize storage systems on app startup
    const initializeApp = async () => {
      try {
        // Initialize Sentry first for error tracking
        if (env.SENTRY_ENABLED && env.SENTRY_DSN) {
          try {
            await initializeSentry({
              dsn: env.SENTRY_DSN,
              enableInDev: false, // Set to true to test in development
            });
            // Set app context for Sentry
            setContext('app', {
              name: env.APP_NAME,
              version: env.APP_VERSION,
            });
            if (__DEV__) {
              console.log('[_layout.tsx] Sentry initialized successfully');
            }
          } catch (sentryError) {
            if (__DEV__) {
              console.warn('[_layout.tsx] Sentry initialization failed:', sentryError);
            }
            // Continue app startup even if Sentry fails
          }
        }

        if (__DEV__) {
          console.log('[_layout.tsx] Initializing storage systems...');
        }
        const result = await initializeStorage();

        if (result.success) {
          if (__DEV__) {
            console.log('[_layout.tsx] Storage initialization successful');
          }

          // After storage is initialized, process any pending offline actions
          try {
            const { offlineQueue } = await import('../src/services/storage/offlineQueue');
            await offlineQueue.processQueue();
          } catch (queueError) {
            if (__DEV__) {
              console.warn('[_layout.tsx] Could not process offline queue:', queueError);
            }
          }

          // Initialize gamification systems
          try {
            await sounds.initialize();
            await notifications.initialize();
            await sounds.preload(['xp', 'achievement', 'success']);
          } catch (gamificationError) {
            if (__DEV__) {
              console.warn('[_layout.tsx] Could not initialize gamification:', gamificationError);
            }
          }

          setStorageReady(true);
        } else {
          if (__DEV__) {
            console.warn('[_layout.tsx] Storage initialization failed:', result.error);
          }
          setInitError(result.error || 'Unknown initialization error');
          setStorageReady(true);
        }
      } catch (error) {
        if (__DEV__) {
          console.error('[_layout.tsx] Critical error during storage initialization:', error);
        }
        setInitError(error instanceof Error ? error.message : 'Critical initialization error');
        setStorageReady(true);
      }
    };

    initializeApp();
  }, []);

  // Show loading screen while storage is initializing
  if (!storageReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.text.inverse} />
        <Text style={styles.loadingText}>Initializing NestQuest...</Text>
        {initError && (
          <Text style={styles.errorText}>Note: {initError}</Text>
        )}
      </View>
    );
  }
  // Loading component for PersistGate
  const persistLoading = (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={theme.colors.text.inverse} />
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );

  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        // Log to crash reporting service (Sentry, etc.)
        if (__DEV__) {
          console.error('[RootLayout] Caught error:', error, errorInfo);
        }
      }}
    >
      <Provider store={store}>
        <PersistGate loading={persistLoading} persistor={persistor}>
          <NativeBaseProvider>
            <SafeAreaProvider>
              <FeatureFlagProvider>
                <ThemeProvider>
                  <AuthProvider>
                    <GamificationOverlay>
                      <Slot />
                      <FeatureFlagDebugPanel />
                    </GamificationOverlay>
                    <StatusBar style="auto" />
                  </AuthProvider>
                </ThemeProvider>
              </FeatureFlagProvider>
            </SafeAreaProvider>
          </NativeBaseProvider>
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  );
}

// Type for XP gain data (if it exists in state)
interface XPGainData {
  amount: number;
  description?: string;
  multiplier?: number;
}

// Type for achievement data
interface AchievementData {
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  rarity: AchievementRarity;
}

// Extended state type that includes optional gamification properties
interface ExtendedMealStatsState {
  lastXPGain?: XPGainData;
  lastAchievementUnlocked?: AchievementData;
}

// Gamification overlay component for global XP and Achievement notifications
const GamificationOverlay = React.memo(function GamificationOverlay({ children }: { children: React.ReactNode }) {
  // Check feature flags - using imports from top of file
  const showPointsXP = useFeatureFlag(FeatureFlag.POINTS_XP);
  const showAchievements = useFeatureFlag(FeatureFlag.ACHIEVEMENTS);

  // Get gamification state from Redux - cast to extended type for optional properties
  const mealStats = useAppSelector((state) => state.mealStats as ExtendedMealStatsState | undefined);

  const [xpNotification, setXpNotification] = useState<{
    visible: boolean;
    amount: number;
    description: string;
    multiplier?: number;
  }>({ visible: false, amount: 0, description: '' });

  const [achievementModal, setAchievementModal] = useState<{
    visible: boolean;
    achievement: AchievementData | null;
  }>({ visible: false, achievement: null });

  // Memoized callback for closing achievement modal
  const handleCloseAchievement = useCallback(() => {
    setAchievementModal({ visible: false, achievement: null });
  }, []);

  // Listen for XP changes and show notifications
  useEffect(() => {
    const lastXPGain = mealStats?.lastXPGain;
    if (lastXPGain) {
      setXpNotification({
        visible: true,
        amount: lastXPGain.amount || 0,
        description: lastXPGain.description || 'XP Earned',
        multiplier: lastXPGain.multiplier,
      });

      // Play sound
      sounds.playXP(lastXPGain.amount).catch((err) => {
        if (__DEV__) {
          console.warn('Failed to play XP sound:', err);
        }
      });

      // Auto-hide after 3 seconds
      const timer = setTimeout(() => {
        setXpNotification({ visible: false, amount: 0, description: '' });
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [mealStats?.lastXPGain]);

  // Listen for achievement unlocks
  useEffect(() => {
    const lastAchievement = mealStats?.lastAchievementUnlocked;
    if (lastAchievement) {
      setAchievementModal({
        visible: true,
        achievement: lastAchievement,
      });

      // Play achievement sound
      sounds.playAchievement().catch((err) => {
        if (__DEV__) {
          console.warn('Failed to play achievement sound:', err);
        }
      });
    }
  }, [mealStats?.lastAchievementUnlocked]);

  return (
    <>
      {children}

      {/* Global XP Notification - only show if feature is enabled */}
      {showPointsXP && xpNotification.visible && (
        <XPNotification
          visible={xpNotification.visible}
          amount={xpNotification.amount}
          description={xpNotification.description}
          multiplier={xpNotification.multiplier}
        />
      )}

      {/* Global Achievement Modal - only show if feature is enabled */}
      {showAchievements && achievementModal.achievement && (
        <AchievementUnlockModal
          isOpen={achievementModal.visible}
          onClose={handleCloseAchievement}
          achievement={achievementModal.achievement}
        />
      )}
    </>
  );
});

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.lg,
  },
  loadingText: {
    color: theme.colors.text.inverse,
    marginTop: theme.spacing.md,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
  },
  errorText: {
    color: theme.colors.warning,
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.sizes.xs,
    textAlign: 'center',
  },
});
