/**
 * SwipeableRow Component
 *
 * A reusable swipeable row component using React Native Gesture Handler
 * Supports left and right swipe actions with smooth animations
 */

import React, { useCallback, useRef } from 'react';
import { View, StyleSheet, Animated, Platform } from 'react-native';
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler';
import { Icon, Pressable, HStack, Text } from 'native-base';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '@/config/theme';
import { swipeStartHaptic, swipeEndHaptic, successHaptic, warningHaptic } from '../../utils/haptics';

export interface SwipeAction {
  icon: keyof typeof Ionicons.glyphMap | keyof typeof MaterialCommunityIcons.glyphMap;
  iconSet?: 'Ionicons' | 'MaterialCommunityIcons';
  label: string;
  color: string;
  backgroundColor: string;
  onPress: () => void;
  accessibilityLabel?: string;
  hapticType?: 'success' | 'warning' | 'none';
}

interface SwipeableRowProps {
  children: React.ReactNode;
  leftActions?: SwipeAction[];
  rightActions?: SwipeAction[];
  onSwipeStart?: () => void;
  onSwipeEnd?: () => void;
  enabled?: boolean;
  closeOnAction?: boolean;
}

export const SwipeableRow: React.FC<SwipeableRowProps> = ({
  children,
  leftActions = [],
  rightActions = [],
  onSwipeStart,
  onSwipeEnd,
  enabled = true,
  closeOnAction = true,
}) => {
  const swipeableRef = useRef<Swipeable>(null);
  const isSwipingRef = useRef(false);

  const handleSwipeableOpen = useCallback(
    (direction: 'left' | 'right') => {
      if (!isSwipingRef.current) {
        isSwipingRef.current = true;
        swipeStartHaptic();
        onSwipeStart?.();
      }
    },
    [onSwipeStart]
  );

  const handleSwipeableClose = useCallback(() => {
    if (isSwipingRef.current) {
      isSwipingRef.current = false;
      swipeEndHaptic();
      onSwipeEnd?.();
    }
  }, [onSwipeEnd]);

  const closeSwipeable = useCallback(() => {
    swipeableRef.current?.close();
  }, []);

  const handleActionPress = useCallback(
    (action: SwipeAction) => {
      // Trigger haptic based on action type
      if (action.hapticType === 'success') {
        successHaptic();
      } else if (action.hapticType === 'warning') {
        warningHaptic();
      }

      // Execute action
      action.onPress();

      // Close swipeable if configured
      if (closeOnAction) {
        closeSwipeable();
      }
    },
    [closeOnAction, closeSwipeable]
  );

  const renderActions = useCallback(
    (actions: SwipeAction[], side: 'left' | 'right') => {
      return (progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
        const actionWidth = 75;

        return (
          <HStack
            style={[
              styles.actionsContainer,
              side === 'left' ? styles.leftActions : styles.rightActions,
            ]}
          >
            {actions.map((action, index) => {
              const trans = progress.interpolate({
                inputRange: [0, 1],
                outputRange: side === 'left' ? [-actionWidth, 0] : [actionWidth, 0],
              });

              const IconComponent = action.iconSet === 'MaterialCommunityIcons' ? MaterialCommunityIcons : Ionicons;

              return (
                <Animated.View
                  key={index}
                  style={[
                    styles.actionButton,
                    {
                      backgroundColor: action.backgroundColor,
                      width: actionWidth,
                      transform: [{ translateX: trans }],
                    },
                  ]}
                >
                  <Pressable
                    onPress={() => handleActionPress(action)}
                    style={styles.actionPressable}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel={action.accessibilityLabel || action.label}
                  >
                    <Icon
                      as={IconComponent}
                      name={action.icon as any}
                      size={6}
                      color={action.color}
                    />
                    <Text style={[styles.actionLabel, { color: action.color }]} numberOfLines={1}>
                      {action.label}
                    </Text>
                  </Pressable>
                </Animated.View>
              );
            })}
          </HStack>
        );
      };
    },
    [handleActionPress]
  );

  if (!enabled || (leftActions.length === 0 && rightActions.length === 0)) {
    return <>{children}</>;
  }

  return (
    <GestureHandlerRootView>
      <Swipeable
        ref={swipeableRef}
        friction={2}
        enableTrackpadTwoFingerGesture
        leftThreshold={30}
        rightThreshold={30}
        renderLeftActions={leftActions.length > 0 ? renderActions(leftActions, 'left') : undefined}
        renderRightActions={rightActions.length > 0 ? renderActions(rightActions, 'right') : undefined}
        onSwipeableOpen={handleSwipeableOpen}
        onSwipeableClose={handleSwipeableClose}
        overshootLeft={false}
        overshootRight={false}
      >
        {children}
      </Swipeable>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  leftActions: {
    justifyContent: 'flex-start',
  },
  rightActions: {
    justifyContent: 'flex-end',
  },
  actionButton: {
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  actionPressable: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: theme.spacing.sm,
  },
  actionLabel: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.semibold,
    marginTop: 4,
    textAlign: 'center',
  },
});
