import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../app/contexts/ThemeContext';
import { useAppSelector } from '../store/hooks';
import { AnimatedContainer, AnimatedCard, StaggeredList } from '../components/ui/AnimatedComponents';
import { useComponentPerformance } from '../hooks/usePerformanceMonitor';
import { useI18n } from '../i18n/hooks';

export function SimpleDashboardScreen() {
  const { colors } = useTheme();
  const { members } = useAppSelector(state => state.family);
  const { missions } = useAppSelector(state => state.missions);
  const { t } = useI18n();
  
  // Performance monitoring
  const performanceData = useComponentPerformance('SimpleDashboardScreen');
  
  const currentUser = members?.[0];
  const userName = currentUser?.name || t('common:user.familyMember', 'Family Member');
  
  // Memoize expensive calculations
  const missionStats = React.useMemo(() => ({
    completed: missions?.filter(m => m.status === 'completed')?.length || 0,
    inProgress: missions?.filter(m => m.status === 'in_progress')?.length || 0,
    available: missions?.filter(m => m.status === 'available')?.length || 0,
  }), [missions]);

  // Memoized StatCard component for better performance
  const StatCard = React.memo(({ title, value, color }: { title: string; value: number; color: string }) => {
    const cardStyle = [styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }];
    return (
      <AnimatedCard
        style={cardStyle as any}
        animateOnMount={true}
      >
        <Text style={[styles.statValue, { color }]}>{value}</Text>
        <Text style={[styles.statTitle, { color: colors.foreground }]}>{title}</Text>
      </AnimatedCard>
    );
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <AnimatedContainer animationType="entrance" direction="up">
          <View style={styles.header}>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              {t('dashboard:simple.greeting', 'Good day,')}
            </Text>
            <Text style={[styles.userName, { color: colors.foreground }]}>
              {userName}
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {t('dashboard:simple.welcomeMessage', 'Welcome to NestQuest')}
            </Text>
          </View>
        </AnimatedContainer>

        <StaggeredList staggerDelay={150} animationType="slide" direction="up">
          <View style={styles.statsContainer}>
            <StatCard title={t('dashboard:simple.stats.completed', 'Completed')} value={missionStats.completed} color="#10B981" />
            <StatCard title={t('dashboard:simple.stats.inProgress', 'In Progress')} value={missionStats.inProgress} color="#3B82F6" />
            <StatCard title={t('dashboard:simple.stats.available', 'Available')} value={missionStats.available} color="#8B5CF6" />
          </View>

          <View style={styles.quickActions}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('dashboard:simple.quickActions.title', 'Quick Actions')}
            </Text>
            
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: colors.primary }]}>
              <Text style={styles.actionButtonText}>{t('dashboard:simple.quickActions.viewAllTasks', 'View All Tasks')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: colors.secondary, borderColor: colors.border, borderWidth: 1 }]}>
              <Text style={[styles.actionButtonText, { color: colors.foreground }]}>{t('dashboard:simple.quickActions.createNewMission', 'Create New Mission')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: colors.accent }]}>
              <Text style={[styles.actionButtonText, { color: colors.foreground }]}>{t('dashboard:simple.quickActions.viewProfile', 'View Profile')}</Text>
            </TouchableOpacity>
          </View>

          <AnimatedCard style={styles.familySection} animateOnMount={true}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('dashboard:simple.familyOverview.title', 'Family Overview')}
            </Text>
            <View style={[styles.familyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.familyText, { color: colors.foreground }]}>
                {t('dashboard:simple.familyOverview.totalMembers', 'Total Family Members: {{count}}', { count: members?.length || 0 })}
              </Text>
              <Text style={[styles.familyText, { color: colors.mutedForeground }]}>
                {t('dashboard:simple.familyOverview.activeMissions', 'Active Missions: {{count}}', { count: missionStats.inProgress + missionStats.available })}
              </Text>
              <Text style={[styles.familyText, { color: colors.mutedForeground }]}>
                {t('dashboard:simple.familyOverview.completedToday', 'Completed Today: {{count}}', { count: missionStats.completed })}
              </Text>
            </View>
          </AnimatedCard>
        </StaggeredList>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 16,
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    textAlign: 'center',
  },
  quickActions: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  actionButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  familySection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  familyCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  familyText: {
    fontSize: 14,
    marginBottom: 8,
  },
});
export default SimpleDashboardScreen;
