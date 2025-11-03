import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NativeBaseProvider } from 'native-base';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { AuthProvider } from '../src/contexts/AuthContext';
import { store, persistor } from '../src/store';
import '../src/i18n/config'; // Initialize i18n
import { useEffect, useState } from 'react';
import { initializeStorage } from '../src/services/storage/storageInitializer';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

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
    // Initialize storage systems on app startup
    const initializeApp = async () => {
      try {
        console.log('🚀 Initializing storage systems...');
        const result = await initializeStorage();

        if (result.success) {
          console.log('✅ Storage initialization successful');

          // After storage is initialized, process any pending offline actions
          try {
            const { offlineQueue } = await import('../src/services/storage/offlineQueue');
            await offlineQueue.processQueue();
            console.log('✅ Offline queue processed');
          } catch (queueError) {
            console.warn('⚠️ Could not process offline queue:', queueError);
          }

          setStorageReady(true);
        } else {
          console.warn('⚠️ Storage initialization failed:', result.error);
          setInitError(result.error || 'Unknown initialization error');
          // Still allow app to continue even if storage fails
          // The app can work with limited functionality
          setStorageReady(true);
        }
      } catch (error) {
        console.error('❌ Critical error during storage initialization:', error);
        setInitError(error instanceof Error ? error.message : 'Critical initialization error');
        // Still allow app to continue - better to have a partially working app
        setStorageReady(true);
      }
    };

    initializeApp();
  }, []);

  // Show loading screen while storage is initializing
  if (!storageReady) {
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

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <NativeBaseProvider>
          <SafeAreaProvider>
            <ThemeProvider>
              <AuthProvider>
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="index" />
                </Stack>
                <StatusBar style="auto" />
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
