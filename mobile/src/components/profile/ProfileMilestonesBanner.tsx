import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { LinearGradient } from 'expo-linear-gradient';

interface Milestone {
  id: string;
  title: string;
  description: string;
  progress: number;
  isCompleted: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  reward?: string;
}

interface ProfileMilestonesBannerProps {
  profileCompletionPercentage: number;
  level: number;
  achievementsCount: number;
  streak: number;
  onMilestonePress?: (milestone: Milestone) => void;
  mode?: 'pro' | 'play';
}

/**
 * ProfileMilestonesBanner Component
 *
 * Displays current profile milestones and celebration banners.
 * Features:
 * - Profile completion milestone (25%, 50%, 75%, 100%)
 * - Level milestones (5, 10, 20, 50)
 * - Achievement collection milestones
 * - Streak milestones
 * - Horizontal scrollable milestone cards
 * - Progress indicators
 * - Celebration animations for completed milestones
 * - Pro/Play mode styling
 * - Full i18n support
 */
export const ProfileMilestonesBanner: React.FC<ProfileMilestonesBannerProps> = ({
  profileCompletionPercentage,
  level,
  achievementsCount,
  streak,
  onMilestonePress,
  mode = 'play',
}) => {
  const { t } = useI18n();

  // Calculate milestones
  const milestones = useMemo<Milestone[]>(() => {
    const result: Milestone[] = [];

    // Profile completion milestones
    const completionMilestones = [
      { threshold: 25, reward: t('profile:milestones.reward.starter', 'Starter Badge') },
      { threshold: 50, reward: t('profile:milestones.reward.halfwayThere', 'Halfway Badge') },
      { threshold: 75, reward: t('profile:milestones.reward.almostThere', 'Almost There Badge') },
      { threshold: 100, reward: t('profile:milestones.reward.perfectionist', 'Perfectionist Badge') },
    ];

    completionMilestones.forEach(({ threshold, reward }) => {
      if (profileCompletionPercentage < threshold || profileCompletionPercentage === threshold) {
        result.push({
          id: `profile_${threshold}`,
          title: t('profile:milestones.profileCompletion', '{{percent}}% Profile Complete', {
            percent: threshold,
          }),
          description: t('profile:milestones.completeYourProfile', 'Complete your profile'),
          progress: (profileCompletionPercentage / threshold) * 100,
          isCompleted: profileCompletionPercentage >= threshold,
          icon: 'person-circle',
          color: '#3B82F6',
          reward: profileCompletionPercentage >= threshold ? reward : undefined,
        });
      }
    });

    // Level milestones
    const levelMilestones = [5, 10, 20, 50];
    levelMilestones.forEach((targetLevel) => {
      if (level < targetLevel + 5) {
        // Show upcoming and current milestones
        result.push({
          id: `level_${targetLevel}`,
          title: t('profile:milestones.reachLevel', 'Reach Level {{level}}', {
            level: targetLevel,
          }),
          description: t('profile:milestones.unlockNewFeatures', 'Unlock new features & accessories'),
          progress: level >= targetLevel ? 100 : (level / targetLevel) * 100,
          isCompleted: level >= targetLevel,
          icon: 'trophy',
          color: '#8B5CF6',
          reward:
            level >= targetLevel
              ? t('profile:milestones.reward.levelReward', 'Level {{level}} Rewards', {
                  level: targetLevel,
                })
              : undefined,
        });
      }
    });

    // Achievement collection milestones
    const achievementMilestones = [5, 10, 20, 50];
    achievementMilestones.forEach((targetAchievements) => {
      if (achievementsCount < targetAchievements + 10) {
        result.push({
          id: `achievements_${targetAchievements}`,
          title: t('profile:milestones.collectAchievements', 'Collect {{count}} Achievements', {
            count: targetAchievements,
          }),
          description: t('profile:milestones.showYourSkills', 'Show your skills'),
          progress: (achievementsCount / targetAchievements) * 100,
          isCompleted: achievementsCount >= targetAchievements,
          icon: 'medal',
          color: '#F59E0B',
          reward:
            achievementsCount >= targetAchievements
              ? t('profile:milestones.reward.collector', 'Collector Badge')
              : undefined,
        });
      }
    });

    // Streak milestones
    const streakMilestones = [7, 30, 100, 365];
    streakMilestones.forEach((targetStreak) => {
      if (streak < targetStreak + 7) {
        result.push({
          id: `streak_${targetStreak}`,
          title: t('profile:milestones.maintainStreak', '{{days}}-Day Streak', {
            days: targetStreak,
          }),
          description: t('profile:milestones.stayConsistent', 'Stay consistent!'),
          progress: (streak / targetStreak) * 100,
          isCompleted: streak >= targetStreak,
          icon: 'flame',
          color: '#EF4444',
          reward:
            streak >= targetStreak
              ? t('profile:milestones.reward.streakReward', 'Streak Master Badge')
              : undefined,
        });
      }
    });

    // Sort: incomplete first, then by progress
    return result
      .sort((a, b) => {
        if (a.isCompleted !== b.isCompleted) {
          return a.isCompleted ? 1 : -1;
        }
        return b.progress - a.progress;
      })
      .slice(0, 8); // Show max 8 milestones
  }, [profileCompletionPercentage, level, achievementsCount, streak, t]);

  // Don't show if all major milestones are complete
  if (milestones.filter((m) => !m.isCompleted).length === 0) {
    return null;
  }

  const renderMilestone = (milestone: Milestone) => {
    const gradientColors: [string, string] = milestone.isCompleted
      ? ['#10B981', '#059669']
      : [milestone.color + '40', milestone.color];

    return (
      <TouchableOpacity
        key={milestone.id}
        onPress={() => onMilestonePress?.(milestone)}
        activeOpacity={0.8}
        style={styles.milestoneCard}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.milestoneGradient, mode === 'play' && styles.milestoneGradientPlay]}
        >
          {/* Completed Badge */}
          {milestone.isCompleted && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
            </View>
          )}

          {/* Icon */}
          <View
            style={[
              styles.milestoneIconContainer,
              {
                backgroundColor: milestone.isCompleted
                  ? 'rgba(255, 255, 255, 0.3)'
                  : 'rgba(255, 255, 255, 0.2)',
              },
            ]}
          >
            <Ionicons
              name={milestone.icon}
              size={mode === 'play' ? 32 : 28}
              color="#FFFFFF"
            />
          </View>

          {/* Title */}
          <Text style={[styles.milestoneTitle, mode === 'play' && styles.milestoneTitlePlay]}>
            {milestone.title}
          </Text>

          {/* Description */}
          <Text style={styles.milestoneDescription}>{milestone.description}</Text>

          {/* Progress Bar */}
          {!milestone.isCompleted && (
            <View style={styles.milestoneProgressContainer}>
              <View style={styles.milestoneProgressBarBg}>
                <View
                  style={[
                    styles.milestoneProgressBar,
                    { width: `${Math.min(100, milestone.progress)}%` },
                  ]}
                />
              </View>
              <Text style={styles.milestoneProgressText}>
                {Math.round(milestone.progress)}%
              </Text>
            </View>
          )}

          {/* Reward */}
          {milestone.isCompleted && milestone.reward && (
            <View style={styles.rewardBadge}>
              <Ionicons name="gift" size={14} color="#FFFFFF" />
              <Text style={styles.rewardText}>{milestone.reward}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {t('profile:milestones.title', 'Your Milestones')}
        </Text>
        <Text style={styles.headerSubtitle}>
          {t('profile:milestones.subtitle', 'Keep achieving!')}
        </Text>
      </View>

      {/* Milestones Scroll */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {milestones.map(renderMilestone)}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  milestoneCard: {
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  milestoneGradient: {
    borderRadius: 12,
    padding: 16,
    minHeight: 180,
  },
  milestoneGradientPlay: {
    borderRadius: 16,
    padding: 18,
  },
  completedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  milestoneIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  milestoneTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  milestoneTitlePlay: {
    fontSize: 16,
  },
  milestoneDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 12,
  },
  milestoneProgressContainer: {
    marginTop: 'auto',
  },
  milestoneProgressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  milestoneProgressBar: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
  },
  milestoneProgressText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'right',
  },
  rewardBadge: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  rewardText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
});

export default ProfileMilestonesBanner;
