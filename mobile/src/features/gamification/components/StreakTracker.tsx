import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, CardContent } from '../../../components/ui/Card';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { Streak } from '../store/gamificationSlice';
import { useI18n } from '@/i18n/hooks';

interface StreakTrackerProps {
  streak: Streak;
}

export function StreakTracker({ streak }: StreakTrackerProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  
  const getStreakIcon = (streakCount: number) => {
    if (streakCount >= 30) return '🔥';
    if (streakCount >= 14) return '⚡';
    if (streakCount >= 7) return '✨';
    if (streakCount >= 3) return '🌟';
    return '💫';
  };
  
  const getStreakColor = (streakCount: number) => {
    if (streakCount >= 30) return '#EF4444';
    if (streakCount >= 14) return '#F59E0B';
    if (streakCount >= 7) return '#8B5CF6';
    if (streakCount >= 3) return '#3B82F6';
    return '#10B981';
  };
  
  const getStreakMessage = (streakCount: number) => {
    if (streakCount >= 30) return t('achievements:streakTracker.messages.legendary', 'Legendary streak!');
    if (streakCount >= 14) return t('achievements:streakTracker.messages.amazing', 'Amazing dedication!');
    if (streakCount >= 7) return t('achievements:streakTracker.messages.great', 'Great momentum!');
    if (streakCount >= 3) return t('achievements:streakTracker.messages.building', 'Building habits!');
    if (streakCount >= 1) return t('achievements:streakTracker.messages.keepUp', 'Keep it up!');
    return t('achievements:streakTracker.messages.start', 'Start your streak!');
  };
  
  const streakColor = getStreakColor(streak.currentStreak);
  const lastActivity = new Date(streak.lastActivityDate);
  const today = new Date();
  const daysSinceActivity = Math.floor((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
  
  const isStreakAtRisk = daysSinceActivity >= 1;

  return (
    <Card style={styles.container}>
      <CardContent style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t('achievements:streakTracker.title', 'Daily Streak')}
          </Text>
          {isStreakAtRisk && (
            <View style={styles.riskBadge}>
              <Text style={styles.riskText}>{t('achievements:streakTracker.atRisk', '⚠️ At Risk')}</Text>
            </View>
          )}
        </View>
        
        <View style={styles.streakDisplay}>
          <Text style={styles.streakIcon}>
            {getStreakIcon(streak.currentStreak)}
          </Text>
          <Text style={[styles.streakValue, { color: streakColor }]}>
            {streak.currentStreak}
          </Text>
          <Text style={[styles.streakLabel, { color: colors.mutedForeground }]}>
            {streak.currentStreak === 1 
              ? t('achievements:streakTracker.day', 'day')
              : t('achievements:streakTracker.days', 'days')
            }
          </Text>
        </View>
        
        <Text style={[styles.streakMessage, { color: colors.foreground }]}>
          {getStreakMessage(streak.currentStreak)}
        </Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {streak.longestStreak}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {t('achievements:streakTracker.bestStreak', 'Best Streak')}
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#F59E0B' }]}>
              {streak.bonusMultiplier.toFixed(1)}x
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {t('achievements:streakTracker.xpBonus', 'XP Bonus')}
            </Text>
          </View>
        </View>
        
        <View style={styles.progressSection}>
          <Text style={[styles.progressTitle, { color: colors.foreground }]}>
            {t('achievements:streakTracker.streakMilestones', 'Streak Milestones')}
          </Text>
          
          <View style={styles.milestonesContainer}>
            {[3, 7, 14, 30].map((milestone) => {
              const isReached = streak.currentStreak >= milestone;
              const isCurrent = streak.currentStreak < milestone && 
                (milestone === 3 || streak.currentStreak >= [3, 7, 14][milestone === 30 ? 2 : milestone === 14 ? 1 : 0]);
              
              return (
                <View key={milestone} style={styles.milestone}>
                  <View style={[
                    styles.milestoneCircle,
                    {
                      backgroundColor: isReached ? streakColor : colors.border,
                      borderColor: isCurrent ? streakColor : colors.border,
                      borderWidth: isCurrent ? 2 : 1,
                    }
                  ]}>
                    <Text style={[
                      styles.milestoneText,
                      { color: isReached ? 'white' : colors.mutedForeground }
                    ]}>
                      {milestone}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        
        {daysSinceActivity === 0 && (
          <View style={styles.todayBadge}>
            <Text style={styles.todayText}>{t('achievements:streakTracker.activeToday', '✅ Active today!')}</Text>
          </View>
        )}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  riskBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  riskText: {
    fontSize: 10,
    fontWeight: '600',
  },
  streakDisplay: {
    alignItems: 'center',
    marginBottom: 16,
  },
  streakIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  streakValue: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  streakLabel: {
    fontSize: 14,
  },
  streakMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  progressSection: {
    marginBottom: 16,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  milestonesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  milestone: {
    alignItems: 'center',
  },
  milestoneCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  milestoneText: {
    fontSize: 12,
    fontWeight: '600',
  },
  todayBadge: {
    backgroundColor: '#D1FAE5',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  todayText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '600',
  },
});