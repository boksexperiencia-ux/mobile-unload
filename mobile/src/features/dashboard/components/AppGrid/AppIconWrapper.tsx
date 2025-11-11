/**
 * AppIconWrapper Component
 * Wrapper component for individual app icons with animations and interactions
 */

import React, { memo, useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  interpolate,
  withSpring,
  Extrapolate,
  runOnJS,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppIcon } from './AppIcon';
import { AppBadge } from './AppBadge';
import { LockedAppOverlay } from './LockedAppOverlay';
import { UnlockAnimation } from './UnlockAnimation';
import { useI18n } from '@/i18n/hooks';
import { useAppSelector } from '@/store';
import { HapticPatterns } from '@/services/haptics';
import type { AppBadge as AppBadgeType, AppPlacement } from '../../types/appGrid';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface AppIconWrapperProps {
  app: AppPlacement & { route?: string };
  badge?: AppBadgeType;
  isEditing: boolean;
  cellSize: number;
  onPress: () => void;
  onLongPress: () => void;
  testID?: string;
}

export const AppIconWrapper: React.FC<AppIconWrapperProps> = memo(({
  app,
  badge,
  isEditing,
  cellSize,
  onPress,
  onLongPress,
  testID,
}) => {
  const { t } = useI18n();
  const appConfig = useAppSelector(state => state.appGrid.apps[app.appId]);

  // Track unlock animation
  const [showUnlockAnimation, setShowUnlockAnimation] = useState(false);
  const previousLockedState = useRef(app.isLocked);

  // Animation values
  const wiggleRotation = useSharedValue(0);
  const pressScale = useSharedValue(1);
  const deleteScale = useSharedValue(0);
  const lockScale = useSharedValue(app.isLocked ? 1 : 0);
  const launchScale = useSharedValue(1);
  const opacity = useSharedValue(app.isLocked ? 0.5 : 1);

  // Icon size calculation
  const iconSize = cellSize * 0.75;

  // Detect unlock event
  useEffect(() => {
    if (previousLockedState.current && !app.isLocked) {
      // App was just unlocked!
      setShowUnlockAnimation(true);
      HapticPatterns.unlock();

      // Hide animation after completion
      setTimeout(() => {
        setShowUnlockAnimation(false);
      }, 1200);
    }

    previousLockedState.current = app.isLocked;
  }, [app.isLocked]);

  // Wiggle animation for edit mode
  useEffect(() => {
    if (isEditing && !app.isLocked) {
      // Random delay for organic feel
      const delay = Math.random() * 200;

      setTimeout(() => {
        wiggleRotation.value = withRepeat(
          withSequence(
            withTiming(2.5, { duration: 120 }),
            withTiming(-2.5, { duration: 120 }),
            withTiming(2, { duration: 100 }),
            withTiming(-2, { duration: 100 }),
            withTiming(0, { duration: 80 })
          ),
          -1,
          true
        );
      }, delay);

      deleteScale.value = withSpring(1, {
        damping: 10,
        stiffness: 200,
      });
    } else {
      cancelAnimation(wiggleRotation);
      wiggleRotation.value = withTiming(0, { duration: 200 });
      deleteScale.value = withSpring(0, {
        damping: 10,
        stiffness: 200,
      });
    }
  }, [isEditing, app.isLocked, wiggleRotation, deleteScale]);

  // Lock state animation
  useEffect(() => {
    lockScale.value = withSpring(app.isLocked ? 1 : 0, {
      damping: 10,
      stiffness: 200,
    });
    opacity.value = withTiming(app.isLocked ? 0.5 : 1, { duration: 300 });
  }, [app.isLocked, lockScale, opacity]);

  // Animated container style
  const animatedContainerStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      pressScale.value,
      [0, 1],
      [0.85, 1],
      Extrapolate.CLAMP
    );

    const launchScaleValue = interpolate(
      launchScale.value,
      [0, 1],
      [1, 1.2],
      Extrapolate.CLAMP
    );

    return {
      transform: [
        { rotate: `${wiggleRotation.value}deg` },
        { scale: scale * launchScaleValue },
      ],
      opacity: opacity.value,
    };
  });

  // Delete button animation style
  const deleteButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: deleteScale.value }],
    opacity: deleteScale.value,
  }));

  // Lock icon animation style
  const lockIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: lockScale.value }],
    opacity: lockScale.value,
  }));

  // Handle press animations
  const handlePressIn = () => {
    'worklet';
    if (!app.isLocked) {
      // Enhanced spring physics for press
      pressScale.value = withSpring(0.88, {
        damping: 12,
        stiffness: 450,
        mass: 0.5,
      });
    }
  };

  const handlePressOut = () => {
    'worklet';
    pressScale.value = withSpring(1, {
      damping: 12,
      stiffness: 450,
      mass: 0.5,
    });
  };

  // Trigger haptic feedback (needs to be called from JS thread)
  const triggerHaptic = (type: 'launch' | 'locked' | 'press') => {
    if (type === 'launch') {
      HapticPatterns.iconPress();
    } else if (type === 'locked') {
      HapticPatterns.locked();
    } else if (type === 'press') {
      HapticPatterns.tap();
    }
  };

  // Handle app launch animation
  const handlePress = () => {
    if (!app.isLocked && !isEditing) {
      // Trigger haptic feedback for launch
      runOnJS(triggerHaptic)('launch');

      // Enhanced launch animation with fade
      launchScale.value = withSequence(
        withSpring(1.18, { damping: 8, stiffness: 180, mass: 0.5 }),
        withSpring(1, { damping: 15, stiffness: 320 })
      );

      opacity.value = withSequence(
        withTiming(0.8, { duration: 80 }),
        withTiming(1, { duration: 120 })
      );

      // Delayed callback to allow animation to play
      setTimeout(() => {
        onPress();
      }, 180);
    } else if (app.isLocked) {
      // Trigger haptic feedback for locked app
      runOnJS(triggerHaptic)('locked');

      // Enhanced shake animation for locked apps
      wiggleRotation.value = withSequence(
        withTiming(8, { duration: 40 }),
        withTiming(-8, { duration: 40 }),
        withTiming(6, { duration: 40 }),
        withTiming(-6, { duration: 40 }),
        withTiming(4, { duration: 40 }),
        withTiming(-4, { duration: 40 }),
        withTiming(0, { duration: 60 })
      );

      // Pulse the lock icon
      lockScale.value = withSequence(
        withSpring(1.3, { damping: 8, stiffness: 200 }),
        withSpring(1, { damping: 10, stiffness: 200 })
      );
    } else if (isEditing) {
      // Trigger haptic feedback for edit mode press
      runOnJS(triggerHaptic)('press');
      onPress();
    }
  };

  // Get accessibility label
  const getAccessibilityLabel = () => {
    const appName = t(appConfig?.i18nKey || `navigation:apps.${app.appId}`, appConfig?.label || app.appId);

    if (app.isLocked) {
      const level = appConfig?.requiredLevel || 1;
      return t('dashboard:appGrid.lockedApp', {
        name: appName,
        level,
        defaultValue: `${appName} - Locked, requires level ${level}`,
      });
    }

    if (badge?.type === 'number' && badge.count) {
      return t('dashboard:appGrid.appWithBadge', {
        name: appName,
        count: badge.count,
        defaultValue: `${appName}, ${badge.count} notifications`,
      });
    }

    return appName;
  };

  // Get accessibility hint
  const getAccessibilityHint = () => {
    if (app.isLocked) {
      return t('dashboard:appGrid.lockedHint', 'This app is locked');
    }

    if (isEditing) {
      return t('dashboard:appGrid.editingHint', 'Tap to select, drag to move');
    }

    return t('dashboard:appGrid.appHint', 'Double tap to open, hold to edit');
  };

  if (!appConfig) {
    return null;
  }

  return (
    <AnimatedPressable
      style={[
        styles.container,
        animatedContainerStyle,
        {
          width: cellSize,
          height: cellSize,
        },
      ]}
      onPress={handlePress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={app.isLocked && !isEditing}
      testID={testID}
      accessible={true}
      accessibilityLabel={getAccessibilityLabel()}
      accessibilityHint={getAccessibilityHint()}
      accessibilityRole="button"
      accessibilityState={{
        disabled: app.isLocked,
        selected: isEditing,
      }}
    >
      <View style={styles.iconWrapper}>
        {/* App Icon */}
        <AppIcon
          icon={appConfig.icon}
          size={iconSize}
          color={appConfig.color}
          gradient={appConfig.gradient}
          isLocked={app.isLocked}
          animationState={isEditing ? 'wiggling' : 'idle'}
          accessibilityLabel={appConfig.label}
          testID={`${testID}-icon`}
        />

        {/* Badge */}
        {badge && !app.isLocked && (
          <View style={[
            styles.badgeContainer,
            {
              top: -cellSize * 0.05,
              right: cellSize * 0.15,
            },
          ]}>
            <AppBadge
              badge={badge}
              size={cellSize * 0.22}
              testID={`${testID}-badge`}
            />
          </View>
        )}

        {/* Locked App Overlay */}
        {app.isLocked && (
          <LockedAppOverlay
            requiredLevel={appConfig.requiredLevel || 1}
            iconSize={iconSize}
            testID={`${testID}-lock-overlay`}
          />
        )}

        {/* Delete button (edit mode) */}
        {isEditing && !app.isLocked && (
          <Animated.View
            style={[
              styles.deleteButton,
              deleteButtonStyle,
              {
                width: cellSize * 0.28,
                height: cellSize * 0.28,
                borderRadius: cellSize * 0.14,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="close-circle"
              size={cellSize * 0.24}
              color="#FF3B30"
            />
          </Animated.View>
        )}

        {/* Premium badge */}
        {appConfig.isPremium && !app.isLocked && (
          <View style={styles.premiumBadge}>
            <MaterialCommunityIcons
              name="crown"
              size={iconSize * 0.2}
              color="#FFD700"
            />
          </View>
        )}

        {/* New badge */}
        {appConfig.isNew && !app.isLocked && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>NEW</Text>
          </View>
        )}

        {/* Unlock Animation */}
        {showUnlockAnimation && (
          <UnlockAnimation
            visible={showUnlockAnimation}
            iconSize={iconSize}
            onComplete={() => setShowUnlockAnimation(false)}
            testID={`${testID}-unlock-animation`}
          />
        )}
      </View>

      {/* App label */}
      {appConfig.label && (
        <Text
          style={[
            styles.label,
            {
              fontSize: cellSize * 0.14,
              marginTop: cellSize * 0.05,
              opacity: app.isLocked ? 0.5 : 1,
            },
          ]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {t(appConfig.i18nKey, appConfig.label)}
        </Text>
      )}
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
    paddingHorizontal: 4,
    ...Platform.select({
      ios: {
        fontFamily: 'System',
      },
      android: {
        fontFamily: 'Roboto',
      },
    }),
  },
  badgeContainer: {
    position: 'absolute',
    zIndex: 2,
  },
  deleteButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  lockContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 4,
    borderRadius: 8,
  },
  premiumBadge: {
    position: 'absolute',
    top: -4,
    left: -4,
    backgroundColor: 'rgba(139, 69, 19, 0.9)',
    padding: 2,
    borderRadius: 6,
  },
  newBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  newBadgeText: {
    color: 'white',
    fontSize: 9,
    fontWeight: 'bold',
  },
});

AppIconWrapper.displayName = 'AppIconWrapper';

export default AppIconWrapper;