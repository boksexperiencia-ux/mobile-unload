/**
 * RoleBadge Component
 *
 * Visual badge showing user role with color coding
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Role = 'parent' | 'child' | 'guardian' | 'helper' | 'guest';

export interface RoleBadgeProps {
  role: Role;
  label?: string; // Custom label, falls back to role name
  size?: 'small' | 'medium' | 'large';
  showIcon?: boolean;
  mode?: 'pro' | 'play';
  style?: ViewStyle;
}

// Role configuration
const ROLE_CONFIG: Record<
  Role,
  {
    label: string;
    color: string;
    backgroundColor: string;
    icon: keyof typeof Ionicons.glyphMap;
  }
> = {
  parent: {
    label: 'Parent',
    color: '#8B5CF6',
    backgroundColor: '#EDE9FE',
    icon: 'shield-checkmark',
  },
  child: {
    label: 'Child',
    color: '#EC4899',
    backgroundColor: '#FCE7F3',
    icon: 'happy',
  },
  guardian: {
    label: 'Guardian',
    color: '#3B82F6',
    backgroundColor: '#DBEAFE',
    icon: 'shield-outline',
  },
  helper: {
    label: 'Helper',
    color: '#10B981',
    backgroundColor: '#D1FAE5',
    icon: 'people',
  },
  guest: {
    label: 'Guest',
    color: '#6B7280',
    backgroundColor: '#F3F4F6',
    icon: 'person-outline',
  },
};

export const RoleBadge: React.FC<RoleBadgeProps> = ({
  role,
  label,
  size = 'medium',
  showIcon = true,
  mode = 'play',
  style,
}) => {
  const config = ROLE_CONFIG[role];
  const displayLabel = label || config.label;
  const isPro = mode === 'pro';

  // Size variants
  const sizeStyles = {
    small: {
      paddingVertical: 4,
      paddingHorizontal: 8,
      fontSize: 11,
      iconSize: 12,
    },
    medium: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      fontSize: 13,
      iconSize: 14,
    },
    large: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      fontSize: 15,
      iconSize: 16,
    },
  }[size];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: config.backgroundColor,
          paddingVertical: sizeStyles.paddingVertical,
          paddingHorizontal: sizeStyles.paddingHorizontal,
          borderRadius: isPro ? 6 : 8,
        },
        style,
      ]}
    >
      {showIcon && (
        <Ionicons
          name={config.icon}
          size={sizeStyles.iconSize}
          color={config.color}
          style={styles.icon}
        />
      )}
      <Text
        style={[
          styles.label,
          {
            color: config.color,
            fontSize: sizeStyles.fontSize,
            fontWeight: isPro ? '600' : '700',
          },
        ]}
      >
        {displayLabel}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: 4,
  },
  label: {
    textTransform: 'capitalize',
  },
});
