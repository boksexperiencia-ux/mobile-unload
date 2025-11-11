import '../global.css'; // Import NativeWind styles
// CRITICAL: Import Reanimated BEFORE any other imports to initialize native module
import 'react-native-reanimated';
// Import BackHandler polyfill BEFORE NativeBase to fix deprecated API usage
import '../src/utils/backHandlerPolyfill';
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
import { DevMenuContainer } from '../src/components/debug/DevMenu';
import { useTranslation } from 'react-i18next';

// Suppress known warnings from dependencies
const originalWarn = console.warn;
const originalError = console.error;

console.warn = (...args: any[]) => {
  if (typeof args[0] === 'string' && args[0].includes('SSRProvider')) {
    return; // Suppress SSRProvider warning
  }
  originalWarn(...args);
};

console.error = (...args: any[]) => {
  const message = typeof args[0] === 'string' ? args[0] : '';
  
  // Suppress BackHandler.removeEventListener deprecation error from NativeBase
  if (message.includes('BackHandler.removeEventListener')) {
    return;
  }
  
  // Suppress safe-area-context deprecation warning
  if (message.includes('react-native-safe-area-context')) {
    return;
  }
  
  originalError(...args);
};

export default function RootLayout() {
  const { t } = useTranslation();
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
        <Text style={styles.loadingText}>{t('common:app.initializing', 'Initializing NestQuest...')}</Text>
        {initError && (
          <Text style={styles.errorText}>{t('common:app.initError', 'Note: {{error}}', { error: initError })}</Text>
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
                <Slot />
                <StatusBar style="auto" />
                <DevMenuContainer />
              </AuthProvider>
            </ThemeProvider>
          </SafeAreaProvider>
        </NativeBaseProvider>
      </PersistGate>
    </Provider>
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
