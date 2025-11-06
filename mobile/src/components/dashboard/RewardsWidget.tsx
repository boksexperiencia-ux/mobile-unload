import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { Card, CardHeader, CardContent } from '../ui/Card';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import { useI18n } from '@/i18n/hooks';

export function RewardsWidget() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useI18n();
  const { members } = useAppSelector(state => state.family);
  const { achievements } = useAppSelector(state => state.missions);
  
  // Get current user (assuming first member for now)
  const currentUser = members[0];
  const tickets = currentUser?.tickets || 0;
  const level = currentUser?.level || 1;
  const xp = currentUser?.xp || 0;
  
  // Calculate XP needed for next level (simple formula)
  const xpForNextLevel = level * 100;
  const xpProgress = (xp % 100) / 100;
  
  // Get recent achievements
  const recentAchievements = achievements
    .filter(a => a.unlockedAt)
    .sort((a, b) => new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime())
    .slice(0, 2);

  const handlePress = () => {
    navigation.navigate('Store' as never);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Card style={styles.container}>
        <CardHeader>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {t('dashboard:rewards.title', 'Rewards')}
            </Text>
            <View style={[styles.badge, { backgroundColor: '#F59E0B' }]}>
              <Text style={styles.badgeText}>{tickets}</Text>
            </View>
          </View>
        </CardHeader>

        <CardContent>
          <View style={styles.levelSection}>
            <View style={styles.levelInfo}>
              <Text style={[styles.levelText, { color: colors.foreground }]}>
                {t('dashboard:rewards.level', { level, defaultValue: `Level ${level}` })}
              </Text>
              <Text style={[styles.xpText, { color: colors.mutedForeground }]}>
                {t('dashboard:rewards.xp', { xp, defaultValue: `${xp} XP` })}
              </Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: '#F59E0B',
                      width: `${xpProgress * 100}%`
                    }
                  ]}
                />
              </View>
              <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
                {t('dashboard:rewards.xpToNextLevel', {
                  xp: Math.round((1 - xpProgress) * 100),
                  defaultValue: `${Math.round((1 - xpProgress) * 100)} XP to next level`
                })}
              </Text>
            </View>
          </View>

          {recentAchievements.length > 0 && (
            <View style={styles.achievementsSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('dashboard:rewards.recentAchievements', 'Recent Achievements')}
              </Text>
              <View style={styles.achievementsList}>
                {recentAchievements.map((achievement) => (
                  <View key={achievement.id} style={styles.achievementItem}>
                    <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                    <Text style={[styles.achievementText, { color: colors.mutedForeground }]} numberOfLines={1}>
                      {achievement.title}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.ticketsSection}>
            <Text style={[styles.ticketsText, { color: colors.mutedForeground }]}>
              {t('dashboard:rewards.ticketsAvailable', {
                count: tickets,
                defaultValue: `${tickets} ticket${tickets !== 1 ? 's' : ''} available`
              })}
            </Text>
          </View>
        </CardContent>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  levelSection: {
    marginBottom: 12,
  },
  levelInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  levelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  xpText: {
    fontSize: 12,
  },
  progressBarContainer: {
    gap: 4,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 10,
    textAlign: 'center',
  },
  achievementsSection: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  achievementsList: {
    gap: 4,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  achievementIcon: {
    fontSize: 12,
  },
  achievementText: {
    fontSize: 11,
    flex: 1,
  },
  ticketsSection: {
    alignItems: 'center',
  },
  ticketsText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});