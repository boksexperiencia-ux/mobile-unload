import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { Card, CardHeader, CardContent } from '../ui/Card';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import { useI18n } from '@/i18n/hooks';

export function TasksWidget() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useI18n();
  const { missions } = useAppSelector(state => state.missions);
  
  // Calculate stats
  const completedToday = missions.filter(m => 
    m.status === 'completed' && 
    new Date(m.progress.completedAt || '').toDateString() === new Date().toDateString()
  ).length;
  
  const inProgress = missions.filter(m => m.status === 'in_progress').length;
  const totalXPToday = missions
    .filter(m => 
      m.status === 'completed' && 
      new Date(m.progress.completedAt || '').toDateString() === new Date().toDateString()
    )
    .reduce((sum, m) => sum + m.reward.xp, 0);

  const handlePress = () => {
    navigation.navigate('Tasks' as never);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Card style={styles.container}>
        <CardHeader>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {t('dashboard:tasks.title', 'Tasks')}
            </Text>
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={styles.badgeText}>{inProgress}</Text>
            </View>
          </View>
        </CardHeader>

        <CardContent>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{completedToday}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                {t('dashboard:tasks.completedToday', 'Completed Today')}
              </Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: '#10B981' }]}>{totalXPToday}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                {t('dashboard:tasks.xpEarned', 'XP Earned')}
              </Text>
            </View>
          </View>

          {inProgress > 0 && (
            <View style={styles.progressContainer}>
              <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
                {t('dashboard:tasks.inProgress', {
                  count: inProgress,
                  defaultValue: `${inProgress} task${inProgress !== 1 ? 's' : ''} in progress`
                })}
              </Text>
            </View>
          )}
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
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  progressContainer: {
    alignItems: 'center',
  },
  progressText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});
export default TasksWidget;
