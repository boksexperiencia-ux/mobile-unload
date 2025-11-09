import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { Card, CardHeader, CardContent } from '../ui/Card';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import { useI18n } from '@/i18n/hooks';

export function WellnessWidget() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useI18n();
  const { members } = useAppSelector(state => state.family);
  
  // Mock wellness data - in real app this would come from health tracking
  const wellnessData = {
    overallScore: 85,
    activeMembers: members.filter((m: any) => m.isOnline).length,
    completedHealthTasks: 3,
    upcomingReminders: 2,
  };
  
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981';
    if (score >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const handlePress = () => {
    navigation.navigate('Health' as never);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Card style={styles.container}>
        <CardHeader>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>{t('dashboard:wellness.title', 'Wellness')}</Text>
            <View style={[styles.badge, { backgroundColor: getScoreColor(wellnessData.overallScore) }]}>
              <Text style={styles.badgeText}>{wellnessData.overallScore}</Text>
            </View>
          </View>
        </CardHeader>
        
        <CardContent>
          <View style={styles.scoreSection}>
            <View style={styles.scoreCircle}>
              <Text style={[styles.scoreValue, { color: getScoreColor(wellnessData.overallScore) }]}>
                {wellnessData.overallScore}
              </Text>
              <Text style={[styles.scoreLabel, { color: colors.mutedForeground }]}>
                {t('dashboard:wellness.familyScore', 'Family Score')}
              </Text>
            </View>
          </View>
          
          <View style={styles.metricsSection}>
            <View style={styles.metric}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricIcon}>🏃‍♂️</Text>
                <Text style={[styles.metricValue, { color: colors.foreground }]}>
                  {wellnessData.activeMembers}
                </Text>
              </View>
              <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>
                {t('dashboard:wellness.activeToday', 'Active Today')}
              </Text>
            </View>
            
            <View style={styles.metric}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricIcon}>✅</Text>
                <Text style={[styles.metricValue, { color: colors.foreground }]}>
                  {wellnessData.completedHealthTasks}
                </Text>
              </View>
              <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>
                {t('dashboard:wellness.healthTasks', 'Health Tasks')}
              </Text>
            </View>
            
            <View style={styles.metric}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricIcon}>⏰</Text>
                <Text style={[styles.metricValue, { color: colors.foreground }]}>
                  {wellnessData.upcomingReminders}
                </Text>
              </View>
              <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>
                {t('dashboard:wellness.reminders', 'Reminders')}
              </Text>
            </View>
          </View>
          
          <View style={styles.statusSection}>
            <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
              {t('dashboard:wellness.statusMessage', 'Family wellness is looking great! 🌟')}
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
  scoreSection: {
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreCircle: {
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  scoreLabel: {
    fontSize: 11,
  },
  metricsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  metric: {
    alignItems: 'center',
    flex: 1,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  metricIcon: {
    fontSize: 12,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  metricLabel: {
    fontSize: 10,
    textAlign: 'center',
  },
  statusSection: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 11,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
export default WellnessWidget;
