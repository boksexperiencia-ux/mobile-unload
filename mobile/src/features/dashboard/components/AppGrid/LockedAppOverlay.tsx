/**
 * LockedAppOverlay Component
 * Displays an overlay on locked apps with lock icon and unlock level
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useI18n } from '@/i18n/hooks';

interface LockedAppOverlayProps {
  requiredLevel: number;
  iconSize: number;
  testID?: string;
}

export const LockedAppOverlay: React.FC<LockedAppOverlayProps> = memo(({
  requiredLevel,
  iconSize,
  testID,
}) => {
  const { t } = useI18n();

  return (
    <View
      style={[
        styles.container,
        {
          borderRadius: iconSize * 0.22,
        },
      ]}
      testID={testID}
      accessible={true}
      accessibilityLabel={t('dashboard:appGrid.lockedOverlay', {
        level: requiredLevel,
        defaultValue: `Locked - Unlock at level ${requiredLevel}`,
      })}
      accessibilityRole="none"
    >
      {/* Semi-transparent overlay */}
      <View
        style={[
          styles.overlay,
          {
            borderRadius: iconSize * 0.22,
          },
        ]}
      />

      {/* Lock icon and text */}
      <View style={styles.content}>
        {/* Lock icon with gradient background */}
        <View
          style={[
            styles.lockIconContainer,
            {
              width: iconSize * 0.4,
              height: iconSize * 0.4,
              borderRadius: iconSize * 0.2,
            },
          ]}
        >
          <LinearGradient
            colors={['#666', '#444']}
            style={[
              styles.lockIconGradient,
              {
                borderRadius: iconSize * 0.2,
              },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons
              name="lock"
              size={iconSize * 0.24}
              color="white"
            />
          </LinearGradient>
        </View>

        {/* Level text */}
        <Text
          style={[
            styles.levelText,
            {
              fontSize: iconSize * 0.13,
              marginTop: iconSize * 0.08,
            },
          ]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          {t('dashboard:appGrid.unlockLevel', {
            level: requiredLevel,
            defaultValue: `Level ${requiredLevel}`,
          })}
        </Text>
      </View>

      {/* Subtle shine effect */}
      <View
        style={[
          styles.shineEffect,
          {
            borderRadius: iconSize * 0.22,
          },
        ]}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    overflow: 'hidden',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  content: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  lockIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  lockIconGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    paddingHorizontal: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    ...Platform.select({
      ios: {
        fontFamily: 'System',
      },
      android: {
        fontFamily: 'Roboto',
      },
    }),
  },
  shineEffect: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '30%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    zIndex: 3,
  },
});

LockedAppOverlay.displayName = 'LockedAppOverlay';

export default LockedAppOverlay;
