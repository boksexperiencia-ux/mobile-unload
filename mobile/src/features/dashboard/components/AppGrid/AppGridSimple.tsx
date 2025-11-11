/**
 * AppGridSimple Component
 * Simplified version without Reanimated for Expo Go compatibility
 */

import React, { memo } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Text,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '@/store';
import { useI18n } from '@/i18n/hooks';
import { router } from '@/utils/navigation';
import { selectVisibleApps, selectAllBadges } from '../../store/appGridSlice';
import type { AppGridProps } from '../../types/appGrid';

export const AppGridSimple: React.FC<AppGridProps> = memo(({
  testID = 'app-grid-simple',
  onAppLaunch,
}) => {
  const { t } = useI18n();
  const { width } = useWindowDimensions();

  // Redux state
  const visibleApps = useAppSelector(selectVisibleApps);
  const badges = useAppSelector(selectAllBadges);

  // Debug: Get raw state to understand structure
  const rawAppGridState = useAppSelector(state => state.appGrid);

  // Debug logging
  console.log('═══════════════════════════════════════════════════════');
  console.log('[AppGridSimple] Redux appGrid state keys:', Object.keys(rawAppGridState));
  console.log('[AppGridSimple] Total apps in registry:', Object.keys(rawAppGridState.apps || {}).length);
  console.log('[AppGridSimple] Total placements:', (rawAppGridState.placements || []).length);
  console.log('[AppGridSimple] Visible placements:', (rawAppGridState.placements || []).filter(p => p.isVisible && !p.isDocked).length);
  console.log('[AppGridSimple] visibleApps from selector:', visibleApps?.length || 0);
  if (visibleApps?.length > 0) {
    console.log('[AppGridSimple] First app sample:', JSON.stringify(visibleApps[0], null, 2));
  }
  console.log('═══════════════════════════════════════════════════════');

  // Calculate grid dimensions
  const numColumns = 4;
  const gridPadding = 20;
  const appSpacing = 16;
  const availableWidth = width - (gridPadding * 2);
  const cellSize = (availableWidth - (appSpacing * (numColumns - 1))) / numColumns;

  // Handle app press
  const handleAppPress = (appId: string) => {
    const app = visibleApps.find(a => a.id === appId);
    if (app && app.placement && !app.placement.isLocked) {
      onAppLaunch?.(appId);
      router.push(app.route || '/');
    }
  };

  // Get icon name from app config
  const getIconName = (app: any): keyof typeof Ionicons.glyphMap => {
    // Use the icon from app config if available and it's an Ionicons icon
    if (app.icon?.type === 'vector' && app.icon?.family === 'Ionicons' && app.icon?.name) {
      return app.icon.name as keyof typeof Ionicons.glyphMap;
    }
    // Fallback to default icon
    return 'apps';
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { padding: gridPadding }]}
      testID={testID}
    >
      <View style={styles.header}>
        <Text style={styles.headerText}>
          {t('dashboard:appGrid.title', 'Your Apps')}
        </Text>
        <Text style={styles.subheaderText}>
          {t('dashboard:appGrid.subtitle', 'Tap an app to launch')}
        </Text>
      </View>

      <View style={styles.grid}>
        {visibleApps.map((app, index) => {
          if (!app.placement?.isVisible) return null;

          const badge = badges[app.id];
          const hasBadge = badge && badge.type === 'number' && (badge.count ?? 0) > 0;

          return (
            <Pressable
              key={app.id}
              style={({ pressed }) => [
                styles.appCell,
                {
                  width: cellSize,
                  height: cellSize,
                  marginRight: (index + 1) % numColumns === 0 ? 0 : appSpacing,
                  marginBottom: appSpacing,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              onPress={() => handleAppPress(app.id)}
              testID={`${testID}-app-${app.id}`}
            >
              <View style={[styles.iconContainer, { width: cellSize * 0.6, height: cellSize * 0.6 }]}>
                <Ionicons
                  name={getIconName(app)}
                  size={cellSize * 0.4}
                  color={app.color || "#3b82f6"}
                />
                {hasBadge && badge.type === 'number' && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {(badge.count ?? 0) > 99 ? '99+' : badge.count}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.appLabel} numberOfLines={1}>
                {app.label || app.id}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {t('dashboard:appGrid.expoGoNote', 'Using simplified version for Expo Go')}
        </Text>
      </View>
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    paddingBottom: 100, // Space for dock
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  subheaderText: {
    fontSize: 14,
    color: '#6b7280',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  appCell: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    marginBottom: 8,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  appLabel: {
    fontSize: 12,
    color: '#1f2937',
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  footer: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#92400e',
    textAlign: 'center',
  },
});

AppGridSimple.displayName = 'AppGridSimple';

export default AppGridSimple;
