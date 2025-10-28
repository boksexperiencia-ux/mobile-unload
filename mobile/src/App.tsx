import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import { AppProviders } from './providers/AppProviders';
import { RootNavigator } from './navigation';

// Import services with error handling
let initializeMockData: (() => void) | undefined;
let initializeOfflineDatabase: (() => Promise<void>) | undefined;
let initializePerformanceServices: (() => Promise<void>) | undefined;
let initializeNotificationServices: (() => Promise<void>) | undefined;
let initializeAnalyticsServices: (() => Promise<void>) | undefined;
let PerformanceDashboard: React.ComponentType<any> | undefined;
let usePerformanceMonitor: (() => {
  startRenderMeasurement: () => void;
  endRenderMeasurement: () => void;
}) | undefined;

// Safely import services (keep your defensive requires)
try {
  const dataInit = require('./services/dataInitialization');
  initializeMockData = dataInit.initializeMockData;
} catch (error) {
  console.warn('dataInitialization service not available:', error);
}

try {
  const storage = require('./services/storage');
  initializeOfflineDatabase = storage.initializeOfflineDatabase;
} catch (error) {
  console.warn('storage service not available:', error);
}

try {
  const performance = require('./services/performance');
  initializePerformanceServices = performance.initializePerformanceServices;
} catch (error) {
  console.warn('performance service not available:', error);
}

try {
  const notifications = require('./services/notifications');
  initializeNotificationServices = notifications.initializeNotificationServices;
} catch (error) {
  console.warn('notifications service not available:', error);
}

try {
  const analytics = require('./services/analytics');
  initializeAnalyticsServices = analytics.initializeAnalyticsServices;
} catch (error) {
  console.warn('analytics service not available:', error);
}

try {
  const perfDashboard = require('./components/debug/PerformanceDashboard');
  PerformanceDashboard = perfDashboard.PerformanceDashboard;
} catch (error) {
  console.warn('PerformanceDashboard component not available:', error);
}

try {
  const perfMonitor = require('./hooks/usePerformanceMonitor');
  usePerformanceMonitor = perfMonitor.usePerformanceMonitor;
} catch (error) {
  console.warn('usePerformanceMonitor hook not available:', error);
}

function AppContent() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [showPerformanceDashboard, setShowPerformanceDashboard] = useState(
    __DEV__ && false
  );
  const [initError, setInitError] = useState<string | null>(null);

  // Track whether we've already run initialization.
  // This prevents multiple runs caused by StrictMode double-mounts in dev,
  // or re-renders that recreate handlers.
  const hasInitializedRef = useRef(false);

  // Grab performance monitor helpers in a stable way.
  // We intentionally destructure to plain functions so we don't depend
  // on an unstable object in the effect.
  const perf = usePerformanceMonitor?.();
  const startRenderMeasurement =
    perf?.startRenderMeasurement ?? (() => {});
  const endRenderMeasurement =
    perf?.endRenderMeasurement ?? (() => {});

  useEffect(() => {
    // avoid running twice in dev (StrictMode) and every re-render
    if (hasInitializedRef.current) {
      return;
    }
    hasInitializedRef.current = true;

    const runInit = async () => {
      try {
        console.log('🚀 Initializing NestQuest app...');
        startRenderMeasurement();

        // 1. Offline/local persistence layer
        if (initializeOfflineDatabase) {
          try {
            await initializeOfflineDatabase();
            console.log('✅ Offline database initialized');
          } catch (error) {
            console.warn(
              '⚠️ Offline database initialization failed:',
              error
            );
          }
        }

        // 2. Performance / metrics services
        if (initializePerformanceServices) {
          try {
            await initializePerformanceServices();
            console.log('✅ Performance services initialized');
          } catch (error) {
            console.warn(
              '⚠️ Performance services initialization failed:',
              error
            );
          }
        }

        // 3. Notifications
        if (initializeNotificationServices) {
          try {
            await initializeNotificationServices();
            console.log('✅ Notification services initialized');
          } catch (error) {
            console.warn(
              '⚠️ Notification services initialization failed:',
              error
            );
          }
        }

        // 4. Analytics / telemetry
        if (initializeAnalyticsServices) {
          try {
            await initializeAnalyticsServices();
            console.log('✅ Analytics services initialized');
          } catch (error) {
            console.warn(
              '⚠️ Analytics services initialization failed:',
              error
            );
          }
        }

        // 5. Mock bootstrap data (Redux hydration etc.)
        if (initializeMockData) {
          try {
            initializeMockData();
            console.log('✅ Mock data initialized');
          } catch (error) {
            console.warn(
              '⚠️ Mock data initialization failed:',
              error
            );
          }
        }

        console.log('🎉 App initialized successfully');
      } catch (error: any) {
        console.error('❌ Critical error initializing app:', error);
        setInitError(
          error instanceof Error
            ? error.message
            : 'Unknown initialization error'
        );
      } finally {
        endRenderMeasurement();
        setIsInitialized(true);
      }
    };

    runInit();
  }, [startRenderMeasurement, endRenderMeasurement]);

  // If init threw something important, warn the dev once.
  useEffect(() => {
    if (initError && __DEV__) {
      Alert.alert(
        'Initialization Warning',
        `Some services failed to initialize: ${initError}\n\nThe app will continue to work but some features may be limited.`,
        [{ text: 'OK' }]
      );
    }
  }, [initError]);

  if (!isInitialized) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#f5f5f5',
        }}
      >
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text
          style={{
            marginTop: 16,
            fontSize: 18,
            fontWeight: '600',
            color: '#333',
          }}
        >
          Loading NestQuest...
        </Text>
        <Text
          style={{
            marginTop: 8,
            fontSize: 14,
            color: '#666',
            textAlign: 'center',
            paddingHorizontal: 40,
          }}
        >
          Setting up your family management hub
        </Text>
      </View>
    );
  }

  return (
    <>
      <RootNavigator />
      {__DEV__ && PerformanceDashboard && (
        <PerformanceDashboard
          visible={showPerformanceDashboard}
          onClose={() => setShowPerformanceDashboard(false)}
        />
      )}
    </>
  );
}

export default function App() {
  console.log('🏁 Starting NestQuest App...');

  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}
