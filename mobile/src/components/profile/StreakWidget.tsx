import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { LinearGradient } from 'expo-linear-gradient';

interface StreakWidgetProps {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate?: string;
  onPress?: () => void;
  mode?: 'pro' | 'play';
}

/**
 * StreakWidget Component
 *
 * Displays user's current and longest streak with engaging visuals.
 * Features:
 * - Current streak with flame icon
 * - Longest streak record
 * - Animated flame colors based on streak length
 * - Progress indicator for streak milestones
 * - Pro/Play mode styling
 * - Full i18n support
 */
export const StreakWidget: React.FC<StreakWidgetProps> = ({
  currentStreak,
  longestStreak,
  lastActivityDate,
  onPress,
  mode = 'play',
}) => {
  const { t } = useI18n();

  // Colors based on mode and streak length
  const getFlameColor = () => {
    if (currentStreak === 0) return '#9CA3AF';
    if (currentStreak < 7) return '#F97316'; // Orange
    if (currentStreak < 30) return '#EF4444'; // Red
    if (currentStreak < 100) return '#8B5CF6'; // Purple
    return '#F59E0B'; // Gold for 100+
  };

  const getGradientColors = () => {
    const flameColor = getFlameColor();
    if (mode === 'play') {
      if (currentStreak === 0) return ['#E5E7EB', '#9CA3AF'];
      if (currentStreak < 7) return ['#FDBA74', '#F97316'];
      if (currentStreak < 30) return ['#FCA5A5', '#EF4444'];
      if (currentStreak < 100) return ['#C4B5FD', '#8B5CF6'];
      return ['#FCD34D', '#F59E0B'];
    }
    return [flameColor + '40', flameColor];
  };

  // Calculate streak milestone progress
  const getNextMilestone = () => {
    const milestones = [7, 30, 100, 365];
    return milestones.find((m) => m > currentStreak) || 365;
  };

  const nextMilestone = getNextMilestone();
  const milestoneProgress = (currentStreak / nextMilestone) * 100;

  // Check if streak is active today
  const isStreakActive = () => {
    if (!lastActivityDate) return false;
    const lastActivity = new Date(lastActivityDate);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays === 0;
  };

  const streakActive = isStreakActive();

  const content = (
    <LinearGradient
      colors={getGradientColors() as [string, string, ...string[]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        mode === 'play' && styles.containerPlay,
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons
            name="flame"
            size={mode === 'play' ? 28 : 24}
            color={currentStreak > 0 ? '#FFFFFF' : '#9CA3AF'}
          />
          <Text style={[styles.title, { color: currentStreak > 0 ? '#FFFFFF' : '#6B7280' }]}>
            {t('profile:streak.title', 'Streak')}
          </Text>
        </View>
        {currentStreak > 0 && streakActive && (
          <View style={styles.activeBadge}>
            <Text style={styles.activeBadgeText}>
              {t('profile:streak.active', 'Active')}
            </Text>
          </View>
        )}
      </View>

      {/* Current Streak */}
      <View style={styles.mainStat}>
        <Text style={[
          styles.streakNumber,
          mode === 'play' && styles.streakNumberPlay,
          { color: currentStreak > 0 ? '#FFFFFF' : '#6B7280' },
        ]}>
          {currentStreak}
        </Text>
        <Text style={[styles.streakLabel, { color: currentStreak > 0 ? '#FFFFFF' : '#9CA3AF' }]}>
          {t('profile:streak.days', 'day streak', { count: currentStreak })}
        </Text>
      </View>

      {/* Progress to Next Milestone */}
      {currentStreak > 0 && currentStreak < 365 && (
        <View style={styles.milestoneContainer}>
          <View style={styles.milestoneHeader}>
            <Text style={styles.milestoneText}>
              {t('profile:streak.nextMilestone', 'Next milestone: {{days}} days', {
                days: nextMilestone,
              })}
            </Text>
            <Text style={styles.milestoneProgress}>
              {currentStreak}/{nextMilestone}
            </Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBar,
                { width: `${Math.min(100, milestoneProgress)}%` },
              ]}
            />
          </View>
        </View>
      )}

      {/* Longest Streak Record */}
      <View style={styles.footer}>
        <Ionicons name="trophy" size={16} color={currentStreak > 0 ? '#FFFFFF' : '#9CA3AF'} />
        <Text style={[styles.recordText, { color: currentStreak > 0 ? '#FFFFFF' : '#9CA3AF' }]}>
          {t('profile:streak.longest', 'Longest: {{days}} days', { days: longestStreak })}
        </Text>
      </View>

      {/* Motivation Message */}
      {currentStreak === 0 && (
        <View style={styles.motivationContainer}>
          <Text style={styles.motivationText}>
            {t('profile:streak.start', 'Start your streak today!')}
          </Text>
        </View>
      )}
      {currentStreak > 0 && currentStreak < 7 && (
        <View style={styles.motivationContainer}>
          <Text style={styles.motivationText}>
            {t('profile:streak.keepGoing', 'Keep it up!')}
          </Text>
        </View>
      )}
      {currentStreak >= 7 && currentStreak < 30 && (
        <View style={styles.motivationContainer}>
          <Text style={styles.motivationText}>
            {t('profile:streak.onFire', "You're on fire!")}
          </Text>
        </View>
      )}
      {currentStreak >= 30 && (
        <View style={styles.motivationContainer}>
          <Text style={styles.motivationText}>
            {t('profile:streak.legendary', 'Legendary streak!')}
          </Text>
        </View>
      )}
    </LinearGradient>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  containerPlay: {
    borderRadius: 16,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  activeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  mainStat: {
    alignItems: 'center',
    marginVertical: 8,
  },
  streakNumber: {
    fontSize: 48,
    fontWeight: '700',
    lineHeight: 56,
  },
  streakNumberPlay: {
    fontSize: 56,
  },
  streakLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  milestoneContainer: {
    marginTop: 12,
    marginBottom: 8,
  },
  milestoneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  milestoneText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.9,
  },
  milestoneProgress: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  recordText: {
    fontSize: 12,
    fontWeight: '500',
  },
  motivationContainer: {
    marginTop: 8,
    alignItems: 'center',
  },
  motivationText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 13,
    fontWeight: '600',
    fontStyle: 'italic',
  },
});

export default StreakWidget;
