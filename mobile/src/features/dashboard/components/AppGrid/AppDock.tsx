/**
 * AppDock Component
 * Bottom dock for quick-access apps
 * Phase 3: Drag-to-dock integration
 */

import React, { memo } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Text,
  Platform,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  FadeInDown,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppSelector, useAppDispatch } from '@/store';
import { useI18n } from '@/i18n/hooks';
import { DraggableAppIcon } from './DraggableAppIcon';
import { DropZoneIndicator } from './DropZoneIndicator';
import { selectDockApps, selectAllBadges, setEditMode, selectDragState } from '../../store/appGridSlice';
import { router } from '@/utils/navigation';
import type { AppFeatureId } from '../../types/appGrid';

interface AppDockProps {
  cellSize: number;
  isEditMode: boolean;
  onExitEditMode: () => void;
  onDragStart?: (appId: AppFeatureId, from: 'dock') => void;
  onDragMove?: (x: number, y: number) => void;
  onDragEnd?: (x: number, y: number) => void;
  isDockHovered?: boolean;
  testID?: string;
}

export const AppDock: React.FC<AppDockProps> = memo(({
  cellSize,
  isEditMode,
  onExitEditMode,
  onDragStart,
  onDragMove,
  onDragEnd,
  isDockHovered = false,
  testID,
}) => {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();
  const dispatch = useAppDispatch();

  // Redux state
  const dockApps = useAppSelector(selectDockApps);
  const badges = useAppSelector(selectAllBadges);
  const dragState = useAppSelector(selectDragState);

  // Calculate dock dimensions
  const dockHeight = cellSize + 24; // Cell size + padding
  const bottomPadding = Math.max(insets.bottom, 16);

  // Check if dock is being hovered during drag
  const isHovered = dragState.isDragging && isDockHovered;

  // Check if dock has space for more apps
  const hasSpace = dockApps.length < 4;

  // Handle app press in dock
  const handleDockAppPress = (appId: string) => {
    if (!isEditMode) {
      const app = dockApps.find(a => a.id === appId);
      if (app && app.placement && !app.placement.isLocked) {
        // Navigate to app
        router.push(app.route || '/');
      }
    }
  };

  // Handle long press on dock app
  const handleDockAppLongPress = () => {
    if (!isEditMode) {
      dispatch(setEditMode(true));
    }
  };

  // Handle drag start from dock
  const handleDockDragStart = (appId: AppFeatureId) => {
    onDragStart?.(appId, 'dock');
  };

  // Animated style for dock
  const animatedDockStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: withSpring(isEditMode ? -10 : 0, {
            damping: 15,
            stiffness: 150,
          }),
        },
      ],
    };
  });

  // Animated style for dock drop zone highlight
  const animatedDropZoneStyle = useAnimatedStyle(() => {
    return {
      opacity: withSpring(isHovered ? 1 : 0, {
        damping: 20,
        stiffness: 300,
      }),
      transform: [
        {
          scale: withSpring(isHovered ? 1 : 0.95, {
            damping: 20,
            stiffness: 300,
          }),
        },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.container,
        animatedDockStyle,
        {
          paddingBottom: bottomPadding,
          height: dockHeight + bottomPadding,
        },
      ]}
      entering={FadeInDown.duration(300).delay(100)}
      testID={testID}
      accessible={true}
      accessibilityRole="toolbar"
      accessibilityLabel={t('dashboard:dock.label', 'App dock')}
      accessibilityHint={t('dashboard:dock.hint', 'Quick access to favorite apps')}
    >
      <View
        style={[
          styles.blurContainer,
          {
            height: dockHeight + bottomPadding,
          },
        ]}
      >
        {/* Drop zone highlight when hovering */}
        {isHovered && hasSpace && (
          <Animated.View
            style={[
              styles.dockDropZoneHighlight,
              animatedDropZoneStyle,
            ]}
          />
        )}

        <View style={styles.dockContent}>
          {/* Dock apps */}
          <View style={styles.dockApps}>
            {dockApps.map((app, index) => {
              if (!app.placement) return null;

              return (
                <View
                  key={app.id}
                  style={[
                    styles.dockItem,
                    {
                      width: cellSize,
                      height: cellSize,
                    },
                  ]}
                >
                  <DraggableAppIcon
                    app={{
                      ...app.placement,
                      route: app.route,
                    }}
                    badge={badges[app.id]}
                    isEditing={isEditMode}
                    cellSize={cellSize * 0.9} // Slightly smaller in dock
                    position="dock"
                    onPress={() => handleDockAppPress(app.id)}
                    onLongPress={handleDockAppLongPress}
                    onDragStart={handleDockDragStart}
                    onDragMove={onDragMove || (() => {})}
                    onDragEnd={onDragEnd || (() => {})}
                    testID={`${testID}-app-${app.id}`}
                  />
                </View>
              );
            })}

            {/* Empty dock slots */}
            {Array.from({ length: 4 - dockApps.length }).map((_, index) => (
              <View
                key={`empty-${index}`}
                style={[
                  styles.emptySlot,
                  {
                    width: cellSize * 0.9,
                    height: cellSize * 0.9,
                  },
                  isHovered && index === 0 && styles.emptySlotHovered,
                ]}
              >
                {/* Show drop zone indicator when hovering over empty slot */}
                {isHovered && index === 0 && (
                  <DropZoneIndicator
                    isActive={true}
                    cellSize={cellSize * 0.9}
                    position={{ row: 0, column: index }}
                    testID={`${testID}-dropzone-${index}`}
                  />
                )}
              </View>
            ))}
          </View>

          {/* Edit mode controls */}
          {isEditMode && (
            <View style={styles.editControls}>
              <Pressable
                style={styles.doneButton}
                onPress={onExitEditMode}
                testID={`${testID}-done-button`}
                accessible={true}
                accessibilityLabel={t('dashboard:dock.doneButton', 'Done')}
                accessibilityRole="button"
                accessibilityHint={t('dashboard:dock.doneHint', 'Exit edit mode')}
              >
                <Text style={styles.doneButtonText}>
                  {t('common:buttons.done', 'Done')}
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Dock separator line */}
        <View style={styles.separator} />
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  blurContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  dockDropZoneHighlight: {
    position: 'absolute',
    top: 4,
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
  },
  dockContent: {
    flex: 1,
    paddingTop: 12,
  },
  dockApps: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  dockItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySlot: {
    backgroundColor: 'rgba(200, 200, 200, 0.1)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(200, 200, 200, 0.2)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySlotHovered: {
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
    borderColor: 'rgba(0, 122, 255, 0.3)',
  },
  separator: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  editControls: {
    position: 'absolute',
    top: 8,
    right: 20,
  },
  doneButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  doneButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
});

AppDock.displayName = 'AppDock';

export default AppDock;
