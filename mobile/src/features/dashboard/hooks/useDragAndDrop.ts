/**
 * useDragAndDrop Hook
 * Advanced drag-and-drop functionality for the app grid
 * Phase 3: Complete implementation with gesture handlers, haptics, and animations
 */

import { useRef, useCallback } from 'react';
import {
  runOnJS,
  useSharedValue,
  withSpring,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  startDragging,
  updateDragOffset,
  setHoveredPosition,
  endDragging,
  moveApp,
  selectDragState,
  saveLayout,
} from '../store/appGridSlice';
import type { AppFeatureId, GridPosition } from '../types/appGrid';
import { HapticPatterns } from '@/services/haptics';

interface UseDragAndDropProps {
  gridDimensions: { rows: number; columns: number };
  cellSize: number;
  spacing: number;
  gridOffset: { x: number; y: number };
  dockHeight?: number;
  onDragStart?: (appId: AppFeatureId) => void;
  onDragEnd?: (appId: AppFeatureId, position: GridPosition | 'dock') => void;
  onHover?: (position: GridPosition | 'dock' | null) => void;
}

/**
 * Hook for managing drag and drop interactions in the app grid
 */
export const useDragAndDrop = ({
  gridDimensions,
  cellSize,
  spacing,
  gridOffset,
  dockHeight = 100,
  onDragStart,
  onDragEnd,
  onHover,
}: UseDragAndDropProps) => {
  const dispatch = useAppDispatch();
  const dragState = useAppSelector(selectDragState);

  // Shared animation values for drag effects
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const rotation = useSharedValue(0);
  const elevation = useSharedValue(0);

  // Track the app being dragged
  const draggedAppRef = useRef<{
    appId: AppFeatureId | null;
    fromPosition: GridPosition | 'dock' | null;
  }>({
    appId: null,
    fromPosition: null,
  });

  /**
   * Calculate grid position from absolute coordinates
   */
  const calculateGridPosition = useCallback((absoluteX: number, absoluteY: number): GridPosition | 'dock' | null => {
    // Adjust for grid offset
    const relativeX = absoluteX - gridOffset.x;
    const relativeY = absoluteY - gridOffset.y;

    // Check if dragging into dock area (bottom of screen)
    const screenHeightThreshold = gridDimensions.rows * (cellSize + spacing);

    if (relativeY > screenHeightThreshold && absoluteY > screenHeightThreshold) {
      return 'dock';
    }

    // Calculate column and row based on cell size + spacing
    const column = Math.floor(relativeX / (cellSize + spacing));
    const row = Math.floor(relativeY / (cellSize + spacing));

    // Validate the calculated position is within grid bounds
    if (
      row >= 0 &&
      row < gridDimensions.rows &&
      column >= 0 &&
      column < gridDimensions.columns
    ) {
      return { row, column };
    }

    return null;
  }, [gridDimensions, cellSize, spacing, gridOffset, dockHeight]);

  /**
   * Start dragging an app
   */
  const handleDragStart = useCallback((appId: AppFeatureId, from: GridPosition | 'dock') => {
    // Store drag context
    draggedAppRef.current = {
      appId,
      fromPosition: from,
    };

    // Trigger haptic feedback for drag start
    HapticPatterns.longPress();

    // Start drag animation - lift the icon
    scale.value = withSpring(1.15, {
      damping: 15,
      stiffness: 200,
    });

    opacity.value = withTiming(0.85, { duration: 150 });

    rotation.value = withSpring(3, {
      damping: 20,
      stiffness: 180,
    });

    elevation.value = withTiming(10, { duration: 150 });

    // Notify Redux
    dispatch(startDragging({ appId, from }));
    onDragStart?.(appId);
  }, [dispatch, onDragStart, scale, opacity, rotation, elevation]);

  /**
   * Update drag position and check for hover
   */
  const handleDragMove = useCallback((x: number, y: number) => {
    const position = calculateGridPosition(x, y);

    // Update hover state if position changed
    const currentHovered = dragState.hoveredPosition;
    const positionChanged =
      position !== currentHovered &&
      (position === null || currentHovered === null ||
       position === 'dock' || currentHovered === 'dock' ||
       (typeof position === 'object' && typeof currentHovered === 'object' &&
        (position.row !== currentHovered.row || position.column !== currentHovered.column)));

    if (positionChanged) {
      // Light haptic feedback on position change
      HapticPatterns.moved();

      dispatch(setHoveredPosition(position));
      onHover?.(position);
    }

    // Update drag offset for visual feedback
    dispatch(updateDragOffset({ x, y }));
  }, [calculateGridPosition, dispatch, onHover, dragState.hoveredPosition]);

  /**
   * End dragging and perform the drop
   */
  const handleDragEnd = useCallback((finalX: number, finalY: number) => {
    const targetPosition = calculateGridPosition(finalX, finalY);
    const { appId, fromPosition } = draggedAppRef.current;

    if (!appId) {
      // Reset animations
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      scale.value = withSpring(1);
      opacity.value = withTiming(1);
      rotation.value = withSpring(0);
      elevation.value = withTiming(0);
      dispatch(endDragging());
      return;
    }

    // Reset drag animations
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

    rotation.value = withSpring(0, {
      damping: 20,
      stiffness: 180,
    });

    elevation.value = withTiming(0, { duration: 200 });

    // Check if position changed
    const positionChanged = targetPosition !== fromPosition &&
      (targetPosition === null || fromPosition === null ||
       targetPosition === 'dock' || fromPosition === 'dock' ||
       (typeof targetPosition === 'object' && typeof fromPosition === 'object' &&
        (targetPosition.row !== fromPosition.row || targetPosition.column !== fromPosition.column)));

    // Determine if this is a valid drop
    if (targetPosition && positionChanged) {
      // Valid drop - move the app
      dispatch(moveApp({
        appId,
        to: targetPosition,
        from: fromPosition || undefined,
      }));

      // Success haptic
      HapticPatterns.tap();

      // Save layout after successful move
      setTimeout(() => {
        dispatch(saveLayout());
      }, 100);

      onDragEnd?.(appId, targetPosition);
    } else {
      // Invalid drop - snap back
      HapticPatterns.locked();

      onDragEnd?.(appId, fromPosition || { row: 0, column: 0 });
    }

    // Clear drag state
    dispatch(endDragging());
    draggedAppRef.current = {
      appId: null,
      fromPosition: null,
    };
  }, [
    calculateGridPosition,
    dispatch,
    onDragEnd,
    translateX,
    translateY,
    scale,
    opacity,
    rotation,
    elevation,
  ]);

  /**
   * Animated style for dragged item
   */
  const animatedDragStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
        { rotate: `${rotation.value}deg` },
      ],
      opacity: opacity.value,
      zIndex: dragState.isDragging ? 1000 : 1,
      elevation: elevation.value,
    };
  });

  /**
   * Create draggable props for an app icon
   */
  const createDraggableProps = useCallback((
    appId: AppFeatureId,
    position: GridPosition | 'dock'
  ) => {
    return {
      onDragStart: () => handleDragStart(appId, position),
      onDragMove: handleDragMove,
      onDragEnd: handleDragEnd,
      animatedStyle: animatedDragStyle,
    };
  }, [handleDragStart, handleDragMove, handleDragEnd, animatedDragStyle]);

  /**
   * Check if a position is currently being hovered
   */
  const isPositionHovered = useCallback((position: GridPosition | 'dock'): boolean => {
    if (!dragState.hoveredPosition) return false;

    if (position === 'dock') {
      return dragState.hoveredPosition === 'dock';
    }

    if (typeof dragState.hoveredPosition === 'object') {
      return (
        dragState.hoveredPosition.row === position.row &&
        dragState.hoveredPosition.column === position.column
      );
    }

    return false;
  }, [dragState.hoveredPosition]);

  return {
    // Shared values for animations
    translateX,
    translateY,
    scale,
    opacity,
    rotation,
    elevation,

    // Animated styles
    animatedDragStyle,

    // State
    isDragging: dragState.isDragging,
    draggedAppId: dragState.draggedAppId,
    hoveredPosition: dragState.hoveredPosition,
    dragOffset: dragState.offset,

    // Methods
    startDrag: handleDragStart,
    moveDrag: handleDragMove,
    endDrag: handleDragEnd,
    createDraggableProps,
    isPositionHovered,
  };
};

export default useDragAndDrop;
