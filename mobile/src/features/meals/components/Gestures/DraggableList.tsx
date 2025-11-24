/**
 * DraggableList Component
 *
 * Drag-to-reorder list with smooth animations and haptic feedback
 * Uses React Native Gesture Handler and Reanimated
 */

import React, { useCallback, useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { GestureHandlerRootView, LongPressGestureHandler, State } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { dragStartHaptic, dragDropHaptic } from '../../utils/haptics';
import { theme } from '@/config/theme';

export interface DraggableItem {
  id: string;
  [key: string]: any;
}

interface DraggableListProps<T extends DraggableItem> {
  items: T[];
  renderItem: (item: T, index: number, isDragging: boolean) => React.ReactNode;
  onReorder: (items: T[]) => void;
  enabled?: boolean;
  keyExtractor?: (item: T) => string;
}

export function DraggableList<T extends DraggableItem>({
  items,
  renderItem,
  onReorder,
  enabled = true,
  keyExtractor = (item) => item.id,
}: DraggableListProps<T>) {
  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);

  const handleDragStart = useCallback((index: number) => {
    if (Platform.OS !== 'web') {
      dragStartHaptic();
    }
    setDraggingIndex(index);
  }, []);

  const handleDragEnd = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (Platform.OS !== 'web') {
        dragDropHaptic();
      }
      setDraggingIndex(null);

      if (fromIndex !== toIndex) {
        const newItems = [...items];
        const [removed] = newItems.splice(fromIndex, 1);
        newItems.splice(toIndex, 0, removed);
        onReorder(newItems);
      }
    },
    [items, onReorder]
  );

  if (!enabled) {
    return (
      <View>
        {items.map((item, index) => (
          <View key={keyExtractor(item)}>{renderItem(item, index, false)}</View>
        ))}
      </View>
    );
  }

  return (
    <GestureHandlerRootView>
      <View>
        {items.map((item, index) => {
          const isDragging = draggingIndex === index;

          return (
            <DraggableListItem
              key={keyExtractor(item)}
              index={index}
              isDragging={isDragging}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              {renderItem(item, index, isDragging)}
            </DraggableListItem>
          );
        })}
      </View>
    </GestureHandlerRootView>
  );
}

interface DraggableListItemProps {
  children: React.ReactNode;
  index: number;
  isDragging: boolean;
  onDragStart: (index: number) => void;
  onDragEnd: (fromIndex: number, toIndex: number) => void;
}

const DraggableListItem: React.FC<DraggableListItemProps> = ({
  children,
  index,
  isDragging,
  onDragStart,
  onDragEnd,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handleGestureEvent = useCallback((event: any) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      scale.value = withSpring(1.05);
      opacity.value = withSpring(0.8);
      runOnJS(onDragStart)(index);
    } else if (event.nativeEvent.state === State.END || event.nativeEvent.state === State.CANCELLED) {
      scale.value = withSpring(1);
      opacity.value = withSpring(1);
      runOnJS(onDragEnd)(index, index); // For now, drop at same position
    }
  }, [index, onDragStart, onDragEnd, scale, opacity]);

  // Cleanup animated values on unmount
  useEffect(() => {
    return () => {
      scale.value = 1;
      opacity.value = 1;
    };
  }, [scale, opacity]);

  return (
    <LongPressGestureHandler
      onHandlerStateChange={handleGestureEvent}
      minDurationMs={200}
    >
      <Animated.View style={[styles.itemContainer, animatedStyle]}>
        <View style={[styles.item, isDragging && styles.itemDragging]}>
          {children}
        </View>
      </Animated.View>
    </LongPressGestureHandler>
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    marginBottom: theme.spacing.sm,
  },
  item: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
  },
  itemDragging: {
    ...theme.shadows.lg,
  },
});
