import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NativeBaseProvider } from 'native-base';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { store, persistor } from '../src/store';
import '../src/i18n/config'; // Initialize i18n
import { useEffect, useState } from 'react';
import { initializeStorage } from '../src/services/storage/storageInitializer';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { XPNotification } from '../src/features/meals/components/XPNotification';
import { AchievementUnlockModal } from '../src/features/meals/components/AchievementUnlockModal';
import { useAppSelector } from '../src/store/hooks';
import sounds from '../src/utils/sounds';
import notifications from '../src/services/gamification/contextualNotifications';

// Suppress SSRProvider warning from NativeBase in React 18
const originalWarn = console.warn;
console.warn = (...args: any[]) => {
  if (typeof args[0] === 'string' && args[0].includes('SSRProvider')) {
    return; // Suppress SSRProvider warning
  }
  originalWarn(...args);
};

export default function RootLayout() {
  const [storageReady, setStorageReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    console.log('🔷 [_layout.tsx] useEffect triggered - starting initialization');
    // Initialize storage systems on app startup
    const initializeApp = async () => {
      try {
        console.log('🚀 [_layout.tsx] Initializing storage systems...');
        const result = await initializeStorage();
        console.log('🚀 [_layout.tsx] Storage result:', result.success);

        if (result.success) {
          console.log('✅ [_layout.tsx] Storage initialization successful');

          // After storage is initialized, process any pending offline actions
          try {
            const { offlineQueue } = await import('../src/services/storage/offlineQueue');
            await offlineQueue.processQueue();
            console.log('✅ [_layout.tsx] Offline queue processed');
          } catch (queueError) {
            console.warn('⚠️ [_layout.tsx] Could not process offline queue:', queueError);
          }

          // Initialize gamification systems
          try {
            console.log('🎮 [_layout.tsx] Initializing gamification systems...');
            await sounds.initialize();
            await notifications.initialize();
            await sounds.preload(['xp', 'achievement', 'success']);
            console.log('✅ [_layout.tsx] Gamification systems initialized');
          } catch (gamificationError) {
            console.warn('⚠️ [_layout.tsx] Could not initialize gamification:', gamificationError);
          }

          console.log('✅ [_layout.tsx] Setting storageReady to true');
          setStorageReady(true);
          console.log('✅ [_layout.tsx] storageReady is now true, app should navigate');
        } else {
          console.warn('⚠️ [_layout.tsx] Storage initialization failed:', result.error);
          setInitError(result.error || 'Unknown initialization error');
          console.log('⚠️ [_layout.tsx] Setting storageReady despite failure');
          setStorageReady(true);
        }
      } catch (error) {
        console.error('❌ [_layout.tsx] Critical error during storage initialization:', error);
        setInitError(error instanceof Error ? error.message : 'Critical initialization error');
        console.log('❌ [_layout.tsx] Setting storageReady despite error');
        setStorageReady(true);
      }
    };

    initializeApp();
  }, []);

  // Show loading screen while storage is initializing
  if (!storageReady) {
    console.log('🔶 [_layout.tsx] Render: showing loading screen (storageReady=false)');
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ffffff" />
        <Text style={styles.loadingText}>Initializing NestQuest...</Text>
        {initError && (
          <Text style={styles.errorText}>Note: {initError}</Text>
        )}
      </View>
    );
  }

  console.log('🟢 [_layout.tsx] Render: storage ready, showing app structure with <Slot />');
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <NativeBaseProvider>
          <SafeAreaProvider>
            <ThemeProvider>
              <AuthProvider>
                <GamificationOverlay>
                  <Slot />
                </GamificationOverlay>
                <StatusBar style="auto" />
              </AuthProvider>
            </ThemeProvider>
          </SafeAreaProvider>
        </NativeBaseProvider>
      </PersistGate>
    </Provider>
  );
}

// Gamification overlay component for global XP and Achievement notifications
function GamificationOverlay({ children }: { children: React.ReactNode }) {
  // Get gamification state from Redux
  const mealStats = useAppSelector((state) => state.mealStats);
  const [xpNotification, setXpNotification] = useState<{
    visible: boolean;
    amount: number;
    description?: string;
    multiplier?: number;
  }>({ visible: false, amount: 0 });

  const [achievementModal, setAchievementModal] = useState<{
    visible: boolean;
    achievement: any | null;
  }>({ visible: false, achievement: null });

  // Listen for XP changes and show notifications
  useEffect(() => {
    if (mealStats?.lastXPGain) {
      setXpNotification({
        visible: true,
        amount: mealStats.lastXPGain.amount || 0,
        description: mealStats.lastXPGain.description,
        multiplier: mealStats.lastXPGain.multiplier,
      });

      // Play sound
      sounds.playXP(mealStats.lastXPGain.amount).catch((err) => {
        console.warn('Failed to play XP sound:', err);
      });

      // Auto-hide after 3 seconds
      setTimeout(() => {
        setXpNotification({ visible: false, amount: 0 });
      }, 3000);
    }
  }, [mealStats?.lastXPGain]);

  // Listen for achievement unlocks
  useEffect(() => {
    if (mealStats?.lastAchievementUnlocked) {
      setAchievementModal({
        visible: true,
        achievement: mealStats.lastAchievementUnlocked,
      });

      // Play achievement sound
      sounds.playAchievement().catch((err) => {
        console.warn('Failed to play achievement sound:', err);
      });
    }
  }, [mealStats?.lastAchievementUnlocked]);

  return (
    <>
      {children}

      {/* Global XP Notification */}
      <XPNotification {...xpNotification} />

      {/* Global Achievement Modal */}
      {achievementModal.achievement && (
        <AchievementUnlockModal
          isOpen={achievementModal.visible}
          onClose={() => setAchievementModal({ visible: false, achievement: null })}
          achievement={achievementModal.achievement}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    padding: 20,
  },
  loadingText: {
    color: '#ffffff',
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#fef3c7',
    marginTop: 8,
    fontSize: 12,
    textAlign: 'center',
  },
});
