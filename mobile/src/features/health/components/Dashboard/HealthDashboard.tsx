import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../../../store';
import {
  fetchHealthAnalytics,
  fetchReminders,
  fetchMedications,
  fetchHealthGoals,
} from '../../store/healthSlice';
import { HealthStatsCard } from './HealthStatsCard';
import { MedicationRemindersWidget } from './MedicationRemindersWidget';
import { HealthGoalsWidget } from './HealthGoalsWidget';
import { WellnessScoreWidget } from './WellnessScoreWidget';
import { EmergencyContactsWidget } from './EmergencyContactsWidget';
import { QuickActionsWidget } from './QuickActionsWidget';

interface HealthDashboardProps {
  familyMemberId: string;
  familyId: string;
  onNavigate: (screen: string, params?: any) => void;
}

export const HealthDashboard: React.FC<HealthDashboardProps> = ({
  familyMemberId,
  familyId,
  onNavigate,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');

  const {
    analytics,
    upcomingReminders,
    overdueReminders,
    medications,
    healthGoals,
    loading,
    error,
  } = useSelector((state: RootState) => state.health);

  const memberAnalytics = analytics[familyMemberId];
  const memberMedications = medications[familyMemberId] || [];
  const memberGoals = healthGoals[familyMemberId] || [];

  useEffect(() => {
    loadDashboardData();
  }, [familyMemberId, familyId, selectedPeriod]);

  const loadDashboardData = async () => {
    try {
      await Promise.all([
        dispatch(fetchHealthAnalytics({ memberId: familyMemberId, period: selectedPeriod })),
        dispatch(fetchReminders(familyId)),
        dispatch(fetchMedications(familyMemberId)),
        dispatch(fetchHealthGoals(familyMemberId)),
      ]);
    } catch (error) {
      console.error('Error loading health dashboard data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handlePeriodChange = (period: 'week' | 'month' | 'year') => {
    setSelectedPeriod(period);
  };

  if (loading.analytics && !memberAnalytics) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading health dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Period Selector */}
      <View style={styles.periodSelector}>
        {(['week', 'month', 'year'] as const).map((period) => (
          <TouchableOpacity
            key={period}
            style={[
              styles.periodButton,
              selectedPeriod === period && styles.periodButtonActive,
            ]}
            onPress={() => handlePeriodChange(period)}
          >
            <Text
              style={[
                styles.periodButtonText,
                selectedPeriod === period && styles.periodButtonTextActive,
              ]}
            >
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Health Stats Overview */}
      <View style={styles.statsContainer}>
        <HealthStatsCard
          title="Medication Compliance"
          value={memberAnalytics?.medicationCompliance || 0}
          unit="%"
          trend="up"
          color="#4CAF50"
          onPress={() => onNavigate('MedicationTracker')}
        />
        <HealthStatsCard
          title="Wellness Score"
          value={memberAnalytics?.wellnessScore || 0}
          unit="/100"
          trend="stable"
          color="#2196F3"
          onPress={() => onNavigate('WellnessActivities')}
        />
        <HealthStatsCard
          title="Active Goals"
          value={memberGoals.filter((goal: any) => goal.isActive).length}
          unit="goals"
          trend="up"
          color="#FF9800"
          onPress={() => onNavigate('HealthGoals')}
        />
        <HealthStatsCard
          title="Overdue Items"
          value={overdueReminders.length}
          unit="items"
          trend="down"
          color="#F44336"
          onPress={() => onNavigate('Reminders')}
        />
      </View>

      {/* Medication Reminders */}
      <MedicationRemindersWidget
        medications={memberMedications}
        upcomingReminders={upcomingReminders}
        overdueReminders={overdueReminders}
        onViewAll={() => onNavigate('MedicationTracker')}
        onMarkTaken={(medicationId, reminderId) => {
          // Handle marking medication as taken
        }}
      />

      {/* Health Goals Progress */}
      <HealthGoalsWidget
        goals={memberGoals}
        onViewAll={() => onNavigate('HealthGoals')}
        onUpdateProgress={(goalId, progress) => {
          // Handle goal progress update
        }}
      />

      {/* Wellness Score */}
      <WellnessScoreWidget
        score={memberAnalytics?.wellnessScore || 0}
        activitiesCount={memberAnalytics?.activitiesCount || 0}
        onViewActivities={() => onNavigate('WellnessActivities')}
        onAddActivity={() => onNavigate('AddWellnessActivity')}
      />

      {/* Emergency Contacts */}
      <EmergencyContactsWidget
        familyId={familyId}
        onViewAll={() => onNavigate('EmergencyContacts')}
        onCall={(contactId) => {
          // Handle emergency call
        }}
      />

      {/* Quick Actions */}
      <QuickActionsWidget
        onAddMedication={() => onNavigate('AddMedication')}
        onAddHealthRecord={() => onNavigate('AddHealthRecord')}
        onAddGoal={() => onNavigate('AddHealthGoal')}
        onAddActivity={() => onNavigate('AddWellnessActivity')}
      />

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 8,
    padding: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#2196F3',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  periodButtonTextActive: {
    color: '#fff',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
  },
});