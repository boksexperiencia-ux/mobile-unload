/**
 * DraggableAppIcon Component
 * Wrapper that adds drag and drop functionality to app icons
 */

import React, { memo, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
  LongPressGestureHandler,
  LongPressGestureHandlerGestureEvent,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { AppIconWrapper } from './AppIconWrapper';
import type { AppBadge, AppPlacement, AppFeatureId, GridPosition } from '../../types/appGrid';

interface DraggableAppIconProps {
  app: AppPlacement & { route?: string };
  badge?: AppBadge;
  isEditing: boolean;
  cellSize: number;
  position: GridPosition | 'dock';
  onPress: () => void;
  onLongPress: () => void;
  onDragStart: (appId: AppFeatureId, from: GridPosition | 'dock') => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: (x: number, y: number) => void;
  testID?: string;
}

interface DragContext {
  startX: number;
  startY: number;
}

export const DraggableAppIcon: React.FC<DraggableAppIconProps> = memo(({
  app,
  badge,
  isEditing,
  cellSize,
  position,
  onPress,
  onLongPress,
  onDragStart,
  onDragMove,
  onDragEnd,
  testID,
}) => {
  // Shared values for drag animation
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  /**
   * Handle long press to initiate drag
   */
  const handleLongPressStart = useCallback(() => {
    if (isEditing && !app.isLocked) {
      onDragStart(app.appId, position);
    } else {
      onLongPress();
    }
  }, [isEditing, app.isLocked, app.appId, position, onDragStart, onLongPress]);

  /**
   * Pan gesture handler for dragging (Reanimated v3)
   */
  const panGestureHandler = useCallback((event: PanGestureHandlerGestureEvent) => {
    'worklet';
    const { state, translationX, translationY, absoluteX, absoluteY } = event.nativeEvent;

    // GestureState values: UNDETERMINED = 0, FAILED = 1, BEGAN = 2, CANCELLED = 3, ACTIVE = 4, END = 5
    if (state === 2) { // BEGAN
      // Lift animation
      scale.value = withSpring(1.1, {
        damping: 15,
        stiffness: 200,
      });
      opacity.value = withTiming(0.8, { duration: 150 });
    } else if (state === 4) { // ACTIVE
      // Update position
      translateX.value = translationX;
      translateY.value = translationY;
      // Notify about drag movement
      runOnJS(onDragMove)(absoluteX, absoluteY);
    } else if (state === 5) { // END
      // Reset position with animation
      translateX.value = withSpring(0, {
        damping: 20,
        stiffness: 300,
      });
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 300,
      });
      scale.value = withSpring(1, {
        damping: 15,
        stiffness: 200,
      });
      opacity.value = withTiming(1, { duration: 200 });
      // Notify about drag end
      runOnJS(onDragEnd)(absoluteX, absoluteY);
    } else if (state === 3) { // CANCELLED
      // Reset on cancel
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      scale.value = withSpring(1);
      opacity.value = withTiming(1);
    }
  }, [translateX, translateY, scale, opacity, onDragMove, onDragEnd]);

  /**
   * Long press gesture handler (Reanimated v3)
   */
  const longPressGestureHandler = useCallback((event: LongPressGestureHandlerGestureEvent) => {
    'worklet';
    if (event.nativeEvent.state === 4) { // ACTIVE
      runOnJS(handleLongPressStart)();
    }
  }, [handleLongPressStart]);

  /**
   * Animated style for drag effect
   */
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
      opacity: opacity.value,
      zIndex: translateX.value !== 0 || translateY.value !== 0 ? 1000 : 1,
    };
  });

  // Only enable dragging in edit mode for unlocked apps
  const isDraggable = isEditing && !app.isLocked;

  if (!isDraggable) {
    // Non-draggable version
    return (
      <AppIconWrapper
        app={app}
        badge={badge}
        isEditing={isEditing}
        cellSize={cellSize}
        onPress={onPress}
        onLongPress={onLongPress}
        testID={testID}
      />
    );
  }

  return (
    <LongPressGestureHandler
      onGestureEvent={longPressGestureHandler}
      minDurationMs={300}
      maxDist={10}
    >
      <Animated.View>
        <PanGestureHandler
          onGestureEvent={panGestureHandler}
          enabled={isDraggable}
          activeOffsetX={[-10, 10]}
          activeOffsetY={[-10, 10]}
        >
          <Animated.View style={[styles.container, animatedStyle]}>
            <AppIconWrapper
              app={app}
              badge={badge}
              isEditing={isEditing}
              cellSize={cellSize}
              onPress={onPress}
              onLongPress={onLongPress}
              testID={testID}
            />
          </Animated.View>
        </PanGestureHandler>
      </Animated.View>
    </LongPressGestureHandler>
  );
});

const styles = StyleSheet.create({
  container: {
    // Container styles
  },
});

DraggableAppIcon.displayName = 'DraggableAppIcon';

export default DraggableAppIcon;
