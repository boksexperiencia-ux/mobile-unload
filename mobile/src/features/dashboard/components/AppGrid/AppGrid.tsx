/**
 * AppGrid Component
 * Main grid component for the app launcher interface
 * Phase 3: Integrated drag and drop system
 */

import React, { memo, useCallback, useMemo, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  useWindowDimensions,
  AccessibilityInfo,
  ScrollView,
  Platform,
} from 'react-native';
import {
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';
import { useAppSelector, useAppDispatch } from '@/store';
import { useI18n } from '@/i18n/hooks';
import { DraggableAppIcon } from './DraggableAppIcon';
import { DropZoneIndicator } from './DropZoneIndicator';
import { AppDock } from './AppDock';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import {
  selectVisibleApps,
  selectIsEditMode,
  selectGridConfig,
  setEditMode,
  selectAllBadges,
} from '../../store/appGridSlice';
import type { AppGridProps, AppFeatureId } from '../../types/appGrid';
import { router } from '@/utils/navigation';
import { HapticPatterns } from '@/services/haptics';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export const AppGrid: React.FC<AppGridProps> = memo(({
  testID = 'app-grid',
  onAppLaunch,
  onEditModeChange,
  customTheme,
}) => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const dimensions = useWindowDimensions();

  // Redux state
  const visibleApps = useAppSelector(selectVisibleApps);
  const isEditMode = useAppSelector(selectIsEditMode);
  const gridConfig = useAppSelector(selectGridConfig);
  const badges = useAppSelector(selectAllBadges);
  const apps = useAppSelector(state => state.appGrid.apps);

  // Animation values
  const containerScale = useSharedValue(1);

  // Track grid offset for drag calculations
  const [gridOffset, setGridOffset] = useState({ x: 0, y: 0 });

  // Determine grid dimensions based on orientation
  const gridDimensions = useMemo(() => {
    const isPortrait = dimensions.height > dimensions.width;
    return isPortrait
      ? { rows: 6, columns: 4 }
      : { rows: 4, columns: 6 };
  }, [dimensions]);

  // Calculate cell metrics
  const cellMetrics = useMemo(() => {
    const horizontalPadding = 32; // 16px on each side
    const verticalPadding = 180; // Space for header and dock
    const availableWidth = dimensions.width - horizontalPadding;
    const availableHeight = dimensions.height - verticalPadding;

    // Calculate cell size based on available space
    const cellWidth =
      (availableWidth - (gridConfig.spacing * (gridDimensions.columns - 1))) /
      gridDimensions.columns;
    const cellHeight =
      (availableHeight - (gridConfig.spacing * (gridDimensions.rows - 1))) /
      gridDimensions.rows;

    // Use the smaller dimension to ensure apps fit
    const cellSize = Math.min(cellWidth, cellHeight, 90); // Max size of 90

    return {
      cellSize,
      gridWidth: (cellSize * gridDimensions.columns) +
                 (gridConfig.spacing * (gridDimensions.columns - 1)),
      gridHeight: (cellSize * gridDimensions.rows) +
                  (gridConfig.spacing * (gridDimensions.rows - 1)),
    };
  }, [dimensions, gridConfig.spacing, gridDimensions]);

  // Initialize drag and drop system
  const {
    startDrag,
    moveDrag,
    endDrag,
    isDragging,
    hoveredPosition,
    isPositionHovered,
  } = useDragAndDrop({
    gridDimensions,
    cellSize: cellMetrics.cellSize,
    spacing: gridConfig.spacing,
    gridOffset,
    dockHeight: 100, // Approximate dock height
    onDragStart: (appId: AppFeatureId) => {
      console.log('Drag started:', appId);
    },
    onDragEnd: (appId: AppFeatureId, position) => {
      console.log('Drag ended:', appId, 'at', position);
    },
    onHover: (position) => {
      console.log('Hovering over:', position);
    },
  });

  // Handle grid layout to capture offset
  const handleGridLayout = useCallback((event: any) => {
    const { x, y } = event.nativeEvent.layout;
    setGridOffset({ x, y });
  }, []);

  // Handle long press for edit mode
  const handleLongPress = useCallback(() => {
    // Trigger haptic feedback for long press
    HapticPatterns.longPress();

    dispatch(setEditMode(true));
    onEditModeChange?.(true);

    // Animate into edit mode
    containerScale.value = withSpring(0.95, {
      damping: 15,
      stiffness: 150,
    });
  }, [dispatch, onEditModeChange, containerScale]);

  // Handle app launch
  const handleAppPress = useCallback((appId: string) => {
    if (!isEditMode) {
      // Get app info (visibleApps spreads AppIcon properties + has placement nested)
      const appItem = visibleApps.find(a => a.id === appId);

      if (appItem && !appItem.placement.isLocked) {
        // Trigger haptic feedback for successful app launch
        HapticPatterns.appLaunch();

        onAppLaunch?.(appId);
        // Navigate to app route
        router.push(appItem.route || '/');
      } else if (appItem && appItem.placement.isLocked) {
        // Trigger haptic feedback for locked app
        HapticPatterns.locked();
      }
    }
  }, [isEditMode, onAppLaunch, visibleApps]);

  // Exit edit mode handler
  const handleExitEditMode = useCallback(() => {
    dispatch(setEditMode(false));
    onEditModeChange?.(false);

    containerScale.value = withSpring(1, {
      damping: 15,
      stiffness: 150,
    });
  }, [dispatch, onEditModeChange, containerScale]);

  // Animated container style
  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: containerScale.value }],
      opacity: withTiming(isEditMode ? 0.95 : 1, { duration: 200 }),
    };
  });

  // Create grid layout
  const gridLayout = useMemo(() => {
    const grid: React.ReactElement[] = [];

    for (let row = 0; row < gridDimensions.rows; row++) {
      const rowApps: React.ReactElement[] = [];

      for (let col = 0; col < gridDimensions.columns; col++) {
        const index = row * gridDimensions.columns + col;
        const appItem = visibleApps[index];
        const position = { row, column: col };
        const isHovered = isPositionHovered(position);

        if (appItem && appItem.placement) {
          const appId = appItem.id;
          const badge = badges[appId];

          rowApps.push(
            <View
              key={`${appId}-${row}-${col}`}
              style={[
                styles.cellContainer,
                {
                  width: cellMetrics.cellSize,
                  height: cellMetrics.cellSize,
                },
              ]}
            >
              <DraggableAppIcon
                app={{
                  ...appItem.placement,
                  route: appItem.route,
                }}
                badge={badge}
                isEditing={isEditMode}
                cellSize={cellMetrics.cellSize}
                position={position}
                onPress={() => handleAppPress(appId)}
                onLongPress={handleLongPress}
                onDragStart={startDrag}
                onDragMove={moveDrag}
                onDragEnd={endDrag}
                testID={`${testID}-icon-${appId}`}
              />

              {/* Drop zone indicator when hovering */}
              {isEditMode && isHovered && isDragging && (
                <View style={styles.dropZoneOverlay}>
                  <DropZoneIndicator
                    isActive={true}
                    cellSize={cellMetrics.cellSize}
                    position={position}
                    testID={`${testID}-dropzone-${row}-${col}`}
                  />
                </View>
              )}
            </View>
          );
        } else {
          // Empty cell with drop zone indicator
          rowApps.push(
            <View
              key={`empty-${row}-${col}`}
              style={[
                styles.emptyCell,
                {
                  width: cellMetrics.cellSize,
                  height: cellMetrics.cellSize,
                },
              ]}
            >
              {/* Drop zone indicator for empty cells */}
              {isEditMode && isHovered && isDragging && (
                <DropZoneIndicator
                  isActive={true}
                  cellSize={cellMetrics.cellSize}
                  position={position}
                  testID={`${testID}-dropzone-empty-${row}-${col}`}
                />
              )}
            </View>
          );
        }
      }

      grid.push(
        <View
          key={`row-${row}`}
          style={[styles.gridRow, { gap: gridConfig.spacing }]}
        >
          {rowApps}
        </View>
      );
    }

    return grid;
  }, [
    visibleApps,
    gridDimensions,
    cellMetrics,
    isEditMode,
    badges,
    gridConfig.spacing,
    handleAppPress,
    handleLongPress,
    testID,
    startDrag,
    moveDrag,
    endDrag,
    isPositionHovered,
    isDragging,
  ]);

  // Accessibility announcement for edit mode
  useEffect(() => {
    if (isEditMode) {
      AccessibilityInfo.announceForAccessibility(
        t('dashboard:appGrid.editModeEnabled', 'Edit mode enabled. Move apps or tap Done.')
      );
    } else {
      AccessibilityInfo.announceForAccessibility(
        t('dashboard:appGrid.editModeDisabled', 'Edit mode disabled.')
      );
    }
  }, [isEditMode, t]);

  // Handle escape key for keyboard users
  useEffect(() => {
    if (Platform.OS === 'web') {
      const handleKeyPress = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && isEditMode) {
          handleExitEditMode();
        }
      };

      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
    }
  }, [isEditMode, handleExitEditMode]);

  return (
    <GestureHandlerRootView style={styles.gestureContainer}>
      <View
        style={styles.container}
        testID={testID}
        accessible={true}
        accessibilityLabel={t('dashboard:appGrid.label', 'App grid')}
        accessibilityHint={
          isEditMode
            ? t('dashboard:appGrid.editHint', 'Move apps or tap Done to exit edit mode')
            : t('dashboard:appGrid.hint', 'Double tap to open app. Hold to edit.')
        }
      >
        <AnimatedScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!isEditMode}
          bounces={false}
        >
          <Animated.View
            style={[
              styles.gridContainer,
              animatedContainerStyle,
              {
                width: cellMetrics.gridWidth,
                minHeight: cellMetrics.gridHeight,
              },
            ]}
            entering={FadeIn.duration(300)}
            onLayout={handleGridLayout}
          >
            <View style={[styles.grid, { gap: gridConfig.spacing }]}>
              {gridLayout}
            </View>
          </Animated.View>
        </AnimatedScrollView>

        {/* Dock */}
        <AppDock
          cellSize={cellMetrics.cellSize}
          isEditMode={isEditMode}
          onExitEditMode={handleExitEditMode}
          onDragStart={startDrag}
          onDragMove={moveDrag}
          onDragEnd={endDrag}
          isDockHovered={hoveredPosition === 'dock'}
          testID={`${testID}-dock`}
        />
      </View>
    </GestureHandlerRootView>
  );
});

const styles = StyleSheet.create({
  gestureContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 20,
    alignItems: 'center',
  },
  gridContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'column',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  cellContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  emptyCell: {
    backgroundColor: 'transparent',
    position: 'relative',
  },
  dropZoneOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    zIndex: 999,
  },
});

AppGrid.displayName = 'AppGrid';

export default AppGrid;