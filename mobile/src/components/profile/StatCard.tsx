/**
 * StatCard Component
 *
 * Displays a single stat (XP, tickets, streak) with icon and trend indicator
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  trend?: {
    value: number; // Change amount (positive or negative)
    label?: string; // e.g., "vs last week"
  };
  mode?: 'pro' | 'play';
  style?: ViewStyle;
}

export const StatCard: React.FC<StatCardProps> = React.memo(({
  label,
  value,
  icon,
  iconColor = '#8B5CF6',
  trend,
  mode = 'play',
  style,
}) => {
  const isPro = mode === 'pro';

  // Determine trend direction
  const trendDirection = trend
    ? trend.value > 0
      ? 'up'
      : trend.value < 0
      ? 'down'
      : 'neutral'
    : null;

  const trendColor =
    trendDirection === 'up' ? '#10B981' : trendDirection === 'down' ? '#EF4444' : '#6B7280';

  return (
    <View style={[styles.container, isPro ? styles.containerPro : styles.containerPlay, style]}>
      {/* Icon */}
      <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
        <Ionicons name={icon} size={isPro ? 20 : 24} color={iconColor} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.label, isPro ? styles.labelPro : styles.labelPlay]}>{label}</Text>
        <Text style={[styles.value, isPro ? styles.valuePro : styles.valuePlay]}>{value}</Text>

        {/* Trend indicator */}
        {trend && trendDirection !== 'neutral' && (
          <View style={styles.trendContainer}>
            <Ionicons
              name={trendDirection === 'up' ? 'trending-up' : 'trending-down'}
              size={14}
              color={trendColor}
            />
            <Text style={[styles.trendValue, { color: trendColor }]}>
              {trend.value > 0 ? '+' : ''}
              {trend.value}
            </Text>
            {trend.label && <Text style={styles.trendLabel}>{trend.label}</Text>}
          </View>
        )}
      </View>
    </View>
  );
});

StatCard.displayName = 'StatCard';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  containerPro: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  containerPlay: {
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 4,
  },
  labelPro: {
    fontSize: 12,
  },
  labelPlay: {
    fontSize: 13,
  },
  value: {
    fontWeight: '700',
    color: '#1F2937',
  },
  valuePro: {
    fontSize: 20,
  },
  valuePlay: {
    fontSize: 24,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  trendValue: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  trendLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginLeft: 4,
  },
});
