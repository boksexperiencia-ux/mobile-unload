import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Circle, Path, G, Text as SvgText } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MentalLoadTrackerProps {
  onNavigate?: (screen: string, params?: any) => void;
}

/**
 * MENTAL LOAD REDUCTION TRACKER
 *
 * Design Philosophy:
 * - NOT gamified - no points or badges
 * - Shows tangible relief metrics
 * - Calming visualization
 * - Celebrates "quiet wins" (nothing forgotten, no emergencies)
 * - Validates invisible work
 */
export const MentalLoadTracker: React.FC<MentalLoadTrackerProps> = ({ onNavigate }) => {
  // Mock data - replace with Redux selectors
  const mentalLoadData = useMemo(() => ({
    thisWeek: {
      automatedReminders: 47,
      familyCompletedTasks: 23,
      groceryTripsSaved: 2,
      nothingForgottenDays: 5,
      decisionFreeDinners: 4,
      emergencyRunsAvoided: 3,
      hoursReclaimed: 8.5,
    },
    lastWeek: {
      hoursReclaimed: 6.2,
    },
    trends: {
      improving: true,
      percentChange: 37,
    },
  }), []);

  const ReliefMetric = ({ icon, value, label, subtext, color = '#10B981' }: any) => (
    <View style={styles.metricCard}>
      <View style={styles.metricHeader}>
        <MaterialCommunityIcons name={icon} size={16} color={color} />
        <Text style={styles.metricValue}>{value}</Text>
      </View>
      <Text style={styles.metricLabel}>{label}</Text>
      {subtext && <Text style={styles.metricSubtext}>{subtext}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header with reassuring message */}
      <View style={styles.header}>
        <Text style={styles.title}>Your Mental Load Relief</Text>
        <TouchableOpacity onPress={() => onNavigate?.('/analytics/mental-load')}>
          <Text style={styles.viewDetails}>Details</Text>
        </TouchableOpacity>
      </View>

      {/* Main Relief Score - Visual, not numeric */}
      <View style={styles.reliefVisual}>
        <View style={styles.reliefCircle}>
          <Svg width={120} height={120} viewBox="0 0 120 120">
            {/* Background circle */}
            <Circle
              cx="60"
              cy="60"
              r="50"
              stroke="#E5E7EB"
              strokeWidth="8"
              fill="none"
            />
            {/* Progress arc - represents relief */}
            <Circle
              cx="60"
              cy="60"
              r="50"
              stroke="#10B981"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${(mentalLoadData.thisWeek.nothingForgottenDays / 7) * 314} 314`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
          </Svg>
          <View style={styles.reliefContent}>
            <Text style={styles.reliefNumber}>{mentalLoadData.thisWeek.hoursReclaimed}</Text>
            <Text style={styles.reliefUnit}>hours</Text>
            <Text style={styles.reliefLabel}>reclaimed</Text>
          </View>
        </View>

        {/* Reassuring message */}
        <Text style={styles.reliefMessage}>
          You saved {mentalLoadData.thisWeek.hoursReclaimed} hours of mental energy this week
        </Text>

        {/* Trend indicator - subtle, not pressuring */}
        {mentalLoadData.trends.improving && (
          <View style={styles.trendPill}>
            <Ionicons name="trending-up" size={14} color="#10B981" />
            <Text style={styles.trendText}>
              {mentalLoadData.trends.percentChange}% less stress than last week
            </Text>
          </View>
        )}
      </View>

      {/* Quiet Wins Section - Things that DIDN'T happen */}
      <View style={styles.quietWins}>
        <Text style={styles.quietWinsTitle}>This Week's Quiet Wins</Text>

        <View style={styles.winsList}>
          <View style={styles.winItem}>
            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
            <Text style={styles.winText}>
              <Text style={styles.winNumber}>{mentalLoadData.thisWeek.nothingForgottenDays}</Text> days with nothing forgotten
            </Text>
          </View>

          <View style={styles.winItem}>
            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
            <Text style={styles.winText}>
              <Text style={styles.winNumber}>{mentalLoadData.thisWeek.emergencyRunsAvoided}</Text> emergency runs avoided
            </Text>
          </View>

          <View style={styles.winItem}>
            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
            <Text style={styles.winText}>
              <Text style={styles.winNumber}>{mentalLoadData.thisWeek.decisionFreeDinners}</Text> stress-free dinners
            </Text>
          </View>
        </View>
      </View>

      {/* Delegation Success - Validates sharing the load */}
      <View style={styles.delegationSection}>
        <View style={styles.delegationHeader}>
          <MaterialCommunityIcons name="account-group" size={20} color="#7C3AED" />
          <Text style={styles.delegationTitle}>Family Contribution</Text>
        </View>

        <View style={styles.delegationStats}>
          <View style={styles.delegationStat}>
            <Text style={styles.delegationNumber}>{mentalLoadData.thisWeek.familyCompletedTasks}</Text>
            <Text style={styles.delegationLabel}>tasks handled{'\n'}without reminders</Text>
          </View>

          <View style={styles.delegationStat}>
            <Text style={styles.delegationNumber}>{mentalLoadData.thisWeek.automatedReminders}</Text>
            <Text style={styles.delegationLabel}>reminders sent{'\n'}automatically</Text>
          </View>
        </View>
      </View>

      {/* Supportive message */}
      <Text style={styles.supportMessage}>
        Every automated task and shared responsibility reduces your mental load. You're doing great.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 20,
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
    color: '#1F2937',
  },
  viewDetails: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '500',
  },
  reliefVisual: {
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  reliefCircle: {
    width: 120,
    height: 120,
    position: 'relative',
    marginBottom: 16,
  },
  reliefContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reliefNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#10B981',
  },
  reliefUnit: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: -4,
  },
  reliefLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  reliefMessage: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 20,
  },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 12,
  },
  trendText: {
    fontSize: 12,
    color: '#047857',
    fontWeight: '500',
    marginLeft: 4,
  },
  quietWins: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  quietWinsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  winsList: {
    gap: 10,
  },
  winItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  winText: {
    fontSize: 13,
    color: '#4B5563',
    marginLeft: 8,
  },
  winNumber: {
    fontWeight: '600',
    color: '#10B981',
  },
  delegationSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  delegationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  delegationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
  },
  delegationStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  delegationStat: {
    alignItems: 'center',
  },
  delegationNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#7C3AED',
    marginBottom: 4,
  },
  delegationLabel: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 14,
  },
  supportMessage: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 18,
    paddingHorizontal: 20,
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    width: (SCREEN_WIDTH - 48) / 3,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 13,
  },
  metricSubtext: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2,
  },
});