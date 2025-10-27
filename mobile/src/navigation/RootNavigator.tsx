import React from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import * as Notifications from 'expo-notifications';

import { RootStackParamList } from './types';
import AuthNavigator from './AuthNavigator';
import DrawerNavigator from './DrawerNavigator';
import ModalNavigator from './ModalNavigator';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { NavigationOptimizer } from '../components/performance/NavigationOptimizer';
import { usePerformanceMonitor } from '../hooks/usePerformanceMonitor';
import { notificationActionHandler } from '../services/notifications/notificationActionHandler';
import { deepLinkManager } from '../services/notifications/deepLinking';

const Stack = createStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();
  const { colors } = useTheme();
  const { startNavigationMeasurement, endNavigationMeasurement } = usePerformanceMonitor();
  const navigationRef = React.useRef<NavigationContainerRef<RootStackParamList>>(null);

  // Handle navigation state changes for performance monitoring
  const handleNavigationStateChange = React.useCallback(() => {
    endNavigationMeasurement();
  }, [endNavigationMeasurement]);

  // Handle navigation ready
  const handleNavigationReady = React.useCallback(() => {
    console.log('Navigation ready');
    
    // Initialize notification action handler with navigation ref
    if (navigationRef.current) {
      notificationActionHandler.setNavigationRef(navigationRef.current);
      deepLinkManager.initialize(navigationRef.current);
      deepLinkManager.setReady(true);
    }
  }, []);

  // Setup notification listeners
  React.useEffect(() => {
    // Listen for notification responses (when user taps notification or action button)
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log('Notification response received:', response);
        notificationActionHandler.handleNotificationAction(response);
      }
    );

    // Listen for notifications received while app is in foreground
    const receivedSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received in foreground:', notification);
        // Handle foreground notification display if needed
      }
    );

    return () => {
      responseSubscription.remove();
      receivedSubscription.remove();
    };
  }, []);

  if (isLoading) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: colors.background 
      }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="auto" />
      <NavigationContainer
        ref={navigationRef}
        onStateChange={handleNavigationStateChange}
        onReady={handleNavigationReady}
      >
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              presentation: 'card',
              // Performance optimizations
              cardStyleInterpolator: ({ current, layouts }) => ({
                cardStyle: {
                  transform: [
                    {
                      translateX: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.width, 0],
                      }),
                    },
                  ],
                },
              }),
              transitionSpec: {
                open: {
                  animation: 'timing',
                  config: {
                    duration: 300,
                  },
                },
                close: {
                  animation: 'timing',
                  config: {
                    duration: 250,
                  },
                },
              },
            }}
          >
            {!isAuthenticated ? (
              <Stack.Screen 
                name="Auth" 
                component={AuthNavigator}
                options={{
                  animationEnabled: false, // Disable animation for auth screens
                }}
              />
            ) : (
              <>
                <Stack.Screen 
                  name="Main" 
                  component={DrawerNavigator}
                  options={{
                    animationEnabled: false, // Disable animation for main screen
                  }}
                />
                <Stack.Group
                  screenOptions={{
                    presentation: 'modal',
                    headerShown: false,
                    cardStyleInterpolator: ({ current, layouts }) => ({
                      cardStyle: {
                        transform: [
                          {
                            translateY: current.progress.interpolate({
                              inputRange: [0, 1],
                              outputRange: [layouts.screen.height, 0],
                            }),
                          },
                        ],
                      },
                      overlayStyle: {
                        opacity: current.progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 0.5],
                        }),
                      },
                    }),
                    transitionSpec: {
                      open: {
                        animation: 'timing',
                        config: {
                          duration: 250,
                        },
                      },
                      close: {
                        animation: 'timing',
                        config: {
                          duration: 200,
                        },
                      },
                    },
                  }}
                >
                  <Stack.Screen name="Modal" component={ModalNavigator} />
                </Stack.Group>
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
    </>
  );
}