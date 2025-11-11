/**
 * AppIcon Component
 * Pure presentational component for rendering app icons
 */

import React, { memo } from 'react';
import { View, StyleSheet, Image, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import type { AppIcon as AppIconType, AnimationState } from '../../types/appGrid';

interface AppIconProps {
  icon: AppIconType['icon'];
  size: number;
  color: string;
  gradient?: [string, string];
  isLocked: boolean;
  animationState: AnimationState;
  accessibilityLabel: string;
  testID?: string;
}

const AppIconComponent: React.FC<AppIconProps> = ({
  icon,
  size,
  color,
  gradient,
  isLocked,
  animationState,
  accessibilityLabel,
  testID,
}) => {
  const iconSize = size * 0.5; // Icon is 50% of container size

  // Render vector icon
  const renderVectorIcon = () => {
    if (icon.type !== 'vector' || !icon.name) return null;

    const IconComponent = getIconComponent(icon.family);
    if (!IconComponent) return null;

    return (
      <IconComponent
        name={icon.name as any}
        size={iconSize}
        color="white"
        style={styles.vectorIcon}
      />
    );
  };

  // Render image icon
  const renderImageIcon = () => {
    if (icon.type !== 'image' || !icon.source) return null;

    return (
      <Image
        source={icon.source}
        style={[
          styles.imageIcon,
          {
            width: iconSize,
            height: iconSize,
          },
        ]}
        resizeMode="contain"
      />
    );
  };

  // Get the appropriate icon component
  const getIconComponent = (family?: string) => {
    switch (family) {
      case 'MaterialCommunityIcons':
        return MaterialCommunityIcons;
      case 'Ionicons':
        return Ionicons;
      case 'FontAwesome5':
        return FontAwesome5;
      default:
        return MaterialCommunityIcons;
    }
  };

  // Container content with gradient or solid color
  const renderIconContainer = () => {
    const content = (
      <View style={[styles.iconContent, { width: size, height: size }]}>
        {icon.type === 'vector' ? renderVectorIcon() : renderImageIcon()}
      </View>
    );

    if (gradient && !isLocked) {
      return (
        <LinearGradient
          colors={gradient}
          style={[
            styles.iconContainer,
            {
              width: size,
              height: size,
              borderRadius: size * 0.22,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {content}
        </LinearGradient>
      );
    }

    return (
      <View
        style={[
          styles.iconContainer,
          {
            width: size,
            height: size,
            borderRadius: size * 0.22,
            backgroundColor: isLocked ? '#ccc' : color,
          },
        ]}
      >
        {content}
      </View>
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
        },
      ]}
      testID={testID}
      accessible={false} // Accessibility is handled by parent
    >
      {renderIconContainer()}
    </View>
  );
};

/**
 * Custom comparison function for React.memo
 * Only re-render if critical props change
 */
const arePropsEqual = (
  prevProps: AppIconProps,
  nextProps: AppIconProps
): boolean => {
  return (
    prevProps.size === nextProps.size &&
    prevProps.color === nextProps.color &&
    prevProps.isLocked === nextProps.isLocked &&
    prevProps.animationState === nextProps.animationState &&
    prevProps.icon.type === nextProps.icon.type &&
    prevProps.icon.name === nextProps.icon.name &&
    prevProps.icon.family === nextProps.icon.family &&
    prevProps.icon.source === nextProps.icon.source &&
    JSON.stringify(prevProps.gradient) === JSON.stringify(nextProps.gradient)
  );
};

// Memoized component with custom comparison
export const AppIcon = memo(AppIconComponent, arePropsEqual);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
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
  iconContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  vectorIcon: {
    textAlign: 'center',
  },
  imageIcon: {
    // Image styles
  },
});

AppIcon.displayName = 'AppIcon';

export default AppIcon;