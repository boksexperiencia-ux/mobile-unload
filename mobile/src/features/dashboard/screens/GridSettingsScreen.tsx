/**
 * GridSettingsScreen
 * Settings screen for customizing the app grid
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Pressable,
  Alert,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  updateGridConfig,
  resetLayout,
  selectGridConfig,
} from '../store/appGridSlice';
import { selectIsGridCustomized as selectCustomized } from '../store/appGridSelectors';
import { announceForAccessibility, SettingsAccessibility } from '../utils/accessibilityUtils';
import { HapticPatterns } from '@/services/haptics';
import { router } from '@/utils/navigation';

export const GridSettingsScreen: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();

  // Selectors
  const gridConfig = useAppSelector(selectGridConfig);
  const isCustomized = useAppSelector(selectCustomized);

  // Local state
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  /**
   * Handle toggle show labels
   */
  const handleToggleLabels = () => {
    const newValue = !gridConfig.showLabels;
    dispatch(updateGridConfig({ showLabels: newValue }));
    HapticPatterns.tap();
    announceForAccessibility(
      newValue ? 'App labels shown' : 'App labels hidden'
    );
  };

  /**
   * Handle icon size change
   */
  const handleIconSizeChange = (size: number) => {
    dispatch(updateGridConfig({ iconSize: size }));
    HapticPatterns.tap();
    announceForAccessibility(`Icon size set to ${getIconSizeName(size)}`);
  };

  /**
   * Handle corner radius change
   */
  const handleCornerRadiusChange = (radius: number) => {
    dispatch(updateGridConfig({ cornerRadius: radius }));
    HapticPatterns.tap();
    announceForAccessibility(`Corner radius set to ${getCornerRadiusName(radius)}`);
  };

  /**
   * Handle spacing change
   */
  const handleSpacingChange = (spacing: number) => {
    dispatch(updateGridConfig({ spacing }));
    HapticPatterns.tap();
    announceForAccessibility(`Spacing set to ${getSpacingName(spacing)}`);
  };

  /**
   * Handle reset layout
   */
  const handleResetLayout = () => {
    Alert.alert(
      t('dashboard:gridSettings.resetTitle', 'Reset Grid Layout'),
      t(
        'dashboard:gridSettings.resetMessage',
        'This will reset all apps to their default positions. Are you sure?'
      ),
      [
        {
          text: t('common:buttons.cancel', 'Cancel'),
          style: 'cancel',
        },
        {
          text: t('common:buttons.reset', 'Reset'),
          style: 'destructive',
          onPress: () => {
            dispatch(resetLayout());
            HapticPatterns.tap();
            announceForAccessibility('Grid layout reset to default');
            router.back();
          },
        },
      ]
    );
  };

  /**
   * Get icon size name
   */
  const getIconSizeName = (size: number): string => {
    if (size <= 56) return 'Small';
    if (size <= 64) return 'Medium';
    return 'Large';
  };

  /**
   * Get corner radius name
   */
  const getCornerRadiusName = (radius: number): string => {
    if (radius <= 8) return 'Sharp';
    if (radius <= 16) return 'Rounded';
    return 'Very Rounded';
  };

  /**
   * Get spacing name
   */
  const getSpacingName = (spacing: number): string => {
    if (spacing <= 12) return 'Compact';
    if (spacing <= 16) return 'Normal';
    return 'Spacious';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <MaterialCommunityIcons name="cog" size={48} color="#4ECDC4" />
        <Text style={styles.headerTitle}>
          {t('dashboard:gridSettings.title', 'Grid Settings')}
        </Text>
        <Text style={styles.headerSubtitle}>
          {t('dashboard:gridSettings.subtitle', 'Customize your app grid experience')}
        </Text>
      </View>

      {/* Appearance Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t('dashboard:gridSettings.appearance', 'Appearance')}
        </Text>

        {/* Show Labels Toggle */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>
              {t('dashboard:gridSettings.showLabels', 'Show App Labels')}
            </Text>
            <Text style={styles.settingDescription}>
              {t('dashboard:gridSettings.showLabelsDesc', 'Display app names under icons')}
            </Text>
          </View>
          <Switch
            value={gridConfig.showLabels}
            onValueChange={handleToggleLabels}
            accessibilityLabel={SettingsAccessibility.SHOW_LABELS}
          />
        </View>

        {/* Icon Size */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>
              {t('dashboard:gridSettings.iconSize', 'Icon Size')}
            </Text>
            <Text style={styles.settingDescription}>
              {getIconSizeName(gridConfig.iconSize)}
            </Text>
          </View>
        </View>
        <View style={styles.buttonGroup}>
          <Pressable
            style={[
              styles.sizeButton,
              gridConfig.iconSize === 56 && styles.sizeButtonActive,
            ]}
            onPress={() => handleIconSizeChange(56)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Small icon size"
          >
            <Text
              style={[
                styles.sizeButtonText,
                gridConfig.iconSize === 56 && styles.sizeButtonTextActive,
              ]}
            >
              {t('dashboard:gridSettings.small', 'Small')}
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sizeButton,
              gridConfig.iconSize === 64 && styles.sizeButtonActive,
            ]}
            onPress={() => handleIconSizeChange(64)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Medium icon size"
          >
            <Text
              style={[
                styles.sizeButtonText,
                gridConfig.iconSize === 64 && styles.sizeButtonTextActive,
              ]}
            >
              {t('dashboard:gridSettings.medium', 'Medium')}
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sizeButton,
              gridConfig.iconSize === 72 && styles.sizeButtonActive,
            ]}
            onPress={() => handleIconSizeChange(72)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Large icon size"
          >
            <Text
              style={[
                styles.sizeButtonText,
                gridConfig.iconSize === 72 && styles.sizeButtonTextActive,
              ]}
            >
              {t('dashboard:gridSettings.large', 'Large')}
            </Text>
          </Pressable>
        </View>

        {/* Corner Radius */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>
              {t('dashboard:gridSettings.cornerRadius', 'Icon Shape')}
            </Text>
            <Text style={styles.settingDescription}>
              {getCornerRadiusName(gridConfig.cornerRadius)}
            </Text>
          </View>
        </View>
        <View style={styles.buttonGroup}>
          <Pressable
            style={[
              styles.sizeButton,
              gridConfig.cornerRadius === 8 && styles.sizeButtonActive,
            ]}
            onPress={() => handleCornerRadiusChange(8)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Sharp corners"
          >
            <Text
              style={[
                styles.sizeButtonText,
                gridConfig.cornerRadius === 8 && styles.sizeButtonTextActive,
              ]}
            >
              {t('dashboard:gridSettings.sharp', 'Sharp')}
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sizeButton,
              gridConfig.cornerRadius === 16 && styles.sizeButtonActive,
            ]}
            onPress={() => handleCornerRadiusChange(16)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Rounded corners"
          >
            <Text
              style={[
                styles.sizeButtonText,
                gridConfig.cornerRadius === 16 && styles.sizeButtonTextActive,
              ]}
            >
              {t('dashboard:gridSettings.rounded', 'Rounded')}
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sizeButton,
              gridConfig.cornerRadius === 24 && styles.sizeButtonActive,
            ]}
            onPress={() => handleCornerRadiusChange(24)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Very rounded corners"
          >
            <Text
              style={[
                styles.sizeButtonText,
                gridConfig.cornerRadius === 24 && styles.sizeButtonTextActive,
              ]}
            >
              {t('dashboard:gridSettings.veryRounded', 'Very Rounded')}
            </Text>
          </Pressable>
        </View>

        {/* Spacing */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>
              {t('dashboard:gridSettings.spacing', 'Grid Spacing')}
            </Text>
            <Text style={styles.settingDescription}>
              {getSpacingName(gridConfig.spacing)}
            </Text>
          </View>
        </View>
        <View style={styles.buttonGroup}>
          <Pressable
            style={[
              styles.sizeButton,
              gridConfig.spacing === 12 && styles.sizeButtonActive,
            ]}
            onPress={() => handleSpacingChange(12)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Compact spacing"
          >
            <Text
              style={[
                styles.sizeButtonText,
                gridConfig.spacing === 12 && styles.sizeButtonTextActive,
              ]}
            >
              {t('dashboard:gridSettings.compact', 'Compact')}
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sizeButton,
              gridConfig.spacing === 16 && styles.sizeButtonActive,
            ]}
            onPress={() => handleSpacingChange(16)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Normal spacing"
          >
            <Text
              style={[
                styles.sizeButtonText,
                gridConfig.spacing === 16 && styles.sizeButtonTextActive,
              ]}
            >
              {t('dashboard:gridSettings.normal', 'Normal')}
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sizeButton,
              gridConfig.spacing === 20 && styles.sizeButtonActive,
            ]}
            onPress={() => handleSpacingChange(20)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Spacious spacing"
          >
            <Text
              style={[
                styles.sizeButtonText,
                gridConfig.spacing === 20 && styles.sizeButtonTextActive,
              ]}
            >
              {t('dashboard:gridSettings.spacious', 'Spacious')}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Layout Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t('dashboard:gridSettings.layout', 'Layout')}
        </Text>

        {/* Show Hidden Apps Button */}
        <Pressable
          style={styles.actionButton}
          onPress={() => router.push('/settings/grid/hidden-apps')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={SettingsAccessibility.SHOW_HIDDEN}
        >
          <MaterialCommunityIcons name="eye-off" size={24} color="#666" />
          <View style={styles.actionButtonText}>
            <Text style={styles.actionButtonLabel}>
              {t('dashboard:gridSettings.hiddenApps', 'Hidden Apps')}
            </Text>
            <Text style={styles.actionButtonDescription}>
              {t('dashboard:gridSettings.hiddenAppsDesc', 'Manage apps you\'ve hidden')}
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
        </Pressable>

        {/* Reset Layout Button */}
        <Pressable
          style={[styles.actionButton, !isCustomized && styles.actionButtonDisabled]}
          onPress={handleResetLayout}
          disabled={!isCustomized}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={SettingsAccessibility.RESET_LAYOUT}
          accessibilityState={{ disabled: !isCustomized }}
        >
          <MaterialCommunityIcons
            name="restore"
            size={24}
            color={isCustomized ? '#FF6B6B' : '#CCC'}
          />
          <View style={styles.actionButtonText}>
            <Text
              style={[
                styles.actionButtonLabel,
                !isCustomized && styles.actionButtonLabelDisabled,
              ]}
            >
              {t('dashboard:gridSettings.resetLayout', 'Reset Layout')}
            </Text>
            <Text style={styles.actionButtonDescription}>
              {isCustomized
                ? t('dashboard:gridSettings.resetLayoutDesc', 'Return to default positions')
                : t('dashboard:gridSettings.layoutNotCustomized', 'Layout is already default')}
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Info Section */}
      <View style={styles.infoSection}>
        <MaterialCommunityIcons name="information" size={20} color="#4ECDC4" />
        <Text style={styles.infoText}>
          {t(
            'dashboard:gridSettings.tip',
            'Long press any app to enter edit mode and rearrange your grid'
          )}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginBottom: 16,
  },
  sizeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  sizeButtonActive: {
    backgroundColor: '#4ECDC4',
  },
  sizeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  sizeButtonTextActive: {
    color: 'white',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    flex: 1,
    marginLeft: 12,
  },
  actionButtonLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  actionButtonLabelDisabled: {
    color: '#999',
  },
  actionButtonDescription: {
    fontSize: 14,
    color: '#666',
  },
  infoSection: {
    flexDirection: 'row',
    backgroundColor: '#E8F8F5',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#4ECDC4',
  },
});

export default GridSettingsScreen;
