import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useAnimationDuration } from '@/hooks/useReducedMotion';

interface LevelProgressBarProps {
  currentLevel: number;
  currentXP: number;
  xpToNextLevel: number;
  mode?: 'pro' | 'play';
  variant?: 'compact' | 'detailed';
  onPress?: () => void;
}

export const LevelProgressBar: React.FC<LevelProgressBarProps> = React.memo(({
  currentLevel,
  currentXP,
  xpToNextLevel,
  mode = 'play',
  variant = 'detailed',
  onPress,
}) => {
  const { t } = useI18n();
  const animatedWidth = useRef(new Animated.Value(0)).current;
  const animationDuration = useAnimationDuration(mode === 'play' ? 500 : 300, 0);

  const percentage = Math.min(Math.round((currentXP / xpToNextLevel) * 100), 100);
  const isAlmostThere = percentage >= 80;

  // Colors based on mode
  const colors = {
    pro: {
      primary: '#3B82F6',
      background: '#E5E7EB',
      text: '#1F2937',
      textSecondary: '#6B7280',
      warning: '#F59E0B',
    },
    play: {
      primary: '#8B5CF6',
      background: '#E0E7FF',
      text: '#1F2937',
      textSecondary: '#6B7280',
      warning: '#F59E0B',
    },
  };

  const theme = colors[mode];

  // Animate progress bar on mount and when percentage changes
  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: percentage,
      duration: animationDuration,
      useNativeDriver: false,
    }).start();
  }, [percentage, animationDuration]);

  const progressWidth = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        style={styles.compactContainer}
        onPress={onPress}
        disabled={!onPress}
        activeOpacity={0.7}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={t('profile:stats.levelProgress', 'Level {{level}}, {{currentXP}} of {{xpToNextLevel}} XP, {{percentage}} percent to next level', { level: currentLevel, currentXP, xpToNextLevel, percentage })}
        accessibilityHint={onPress ? t('profile:stats.viewStatsHint', 'Double tap to view detailed statistics') : undefined}
      >
        <View style={styles.compactHeader}>
          <View style={styles.levelBadgeSmall}>
            <Ionicons name="trophy" size={14} color={theme.primary} />
            <Text style={[styles.levelTextSmall, { color: theme.primary }]}>
              {currentLevel}
            </Text>
          </View>
          <Text style={[styles.compactText, { color: theme.textSecondary }]}>
            {currentXP} / {xpToNextLevel} XP ({percentage}%)
          </Text>
        </View>
        <View 
          style={[styles.progressBarBackground, { backgroundColor: theme.background }]}
          accessible={true}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: percentage }}
          accessibilityLabel={t('profile:stats.xpProgress', '{{percentage}} percent progress to next level', { percentage })}
        >
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: progressWidth,
                backgroundColor: theme.primary,
              },
            ]}
          />
        </View>
      </TouchableOpacity>
    );
  }

  // Detailed variant
  return (
    <TouchableOpacity
      style={styles.detailedContainer}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={t('profile:stats.levelProgress', 'Level {{level}}, {{currentXP}} of {{xpToNextLevel}} XP, {{percentage}} percent to next level', { level: currentLevel, currentXP, xpToNextLevel, percentage })}
      accessibilityHint={onPress ? t('profile:stats.viewStatsHint', 'Double tap to view detailed statistics') : undefined}
    >
      {/* Header */}
      <View style={styles.detailedHeader}>
        <View style={styles.levelBadge}>
          <Ionicons name="trophy" size={20} color={theme.primary} />
          <Text style={[styles.levelText, { color: theme.primary }]}>
            {t('profile:stats.level', 'Level')} {currentLevel}
          </Text>
        </View>
        {onPress && (
          <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
        )}
      </View>

      {/* Progress Bar */}
      <View style={[styles.progressBarBackground, { backgroundColor: theme.background }]}>
        <Animated.View
          style={[
            styles.progressBarFill,
            {
              width: progressWidth,
              backgroundColor: theme.primary,
            },
          ]}
        />
      </View>

      {/* XP Info */}
      <View style={styles.xpInfo}>
        <Text style={[styles.xpText, { color: theme.text }]}>
          {currentXP.toLocaleString()} / {xpToNextLevel.toLocaleString()} XP ({percentage}%)
        </Text>
        {isAlmostThere && (
          <View style={[styles.almostThereBadge, { backgroundColor: mode === 'play' ? '#FEF3C7' : '#FEF3C7' }]}>
            <Ionicons name="flame" size={14} color={theme.warning} />
            <Text style={[styles.almostThereText, { color: theme.warning }]}>
              {t('profile:stats.almostThere', 'Almost there!')}
            </Text>
          </View>
        )}
      </View>

      {/* Next Level Info */}
      <Text style={[styles.nextLevelText, { color: theme.textSecondary }]}>
        {xpToNextLevel - currentXP} XP {t('profile:stats.toNextLevel', 'to level')} {currentLevel + 1}
      </Text>
    </TouchableOpacity>
  );
});

LevelProgressBar.displayName = 'LevelProgressBar';

const styles = StyleSheet.create({
  // Compact variant
  compactContainer: {
    padding: 12,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  levelBadgeSmall: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelTextSmall: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  compactText: {
    fontSize: 12,
    fontWeight: '500',
  },

  // Detailed variant
  detailedContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  detailedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelText: {
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 6,
  },

  // Progress bar (shared)
  progressBarBackground: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },

  // XP Info
  xpInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  xpText: {
    fontSize: 14,
    fontWeight: '500',
  },
  almostThereBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  almostThereText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  nextLevelText: {
    fontSize: 12,
    marginTop: 4,
  },
});
