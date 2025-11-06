import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatsCard } from '@/components/StatsCard';
import { useI18n } from '@/i18n/hooks';

export default function DashboardScreen() {
  const { t } = useI18n();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('navigation.screens.home')}</Text>
          <Text style={styles.subtitle}>
            {t('common.welcome', "Your family's adventure awaits!")}
          </Text>
        </View>

        <View style={styles.statsContainer}>
          <StatsCard
            title="Active Missions"
            titleKey="dashboard:stats.activeMissions"
            value="12"
            subtitle="In progress"
            subtitleKey="dashboard:stats.inProgress"
            color="#3b82f6"
          />
          <StatsCard
            title="Family XP"
            titleKey="dashboard:stats.familyXP"
            value="2,450"
            subtitle="Total earned"
            subtitleKey="dashboard:stats.totalEarned"
            color="#10b981"
          />
          <StatsCard
            title="Achievements"
            titleKey="dashboard:stats.achievements"
            value="8"
            subtitle="This month"
            subtitleKey="dashboard:stats.thisMonth"
            color="#8b5cf6"
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>
            {t('dashboard:recentActivity', 'Recent Activity')}
          </Text>
          <Text style={styles.placeholder}>
            {t('dashboard:recentActivityPlaceholder', 'Recent activity feed will be implemented here.')}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  placeholder: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 20,
  },
});
