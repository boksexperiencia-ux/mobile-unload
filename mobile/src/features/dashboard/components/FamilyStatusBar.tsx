import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FamilyStatusBarProps {
  onNavigate?: (screen: string, params?: any) => void;
}

/**
 * FAMILY STATUS BAR
 *
 * Design Philosophy:
 * - Minimal, glanceable status indicators
 * - Only show if something needs attention
 * - Non-intrusive but always accessible
 * - Green = all good, Yellow = FYI, Red = needs attention
 */
export const FamilyStatusBar: React.FC<FamilyStatusBarProps> = ({ onNavigate }) => {
  // Mock data - replace with Redux selectors
  const familyStatus = {
    members: [
      { id: '1', name: 'Dad', status: 'active', lastSeen: '2m ago', tasksToday: 2, tasksCompleted: 1 },
      { id: '2', name: 'Emma', status: 'school', location: 'School until 3pm' },
      { id: '3', name: 'Jake', status: 'home', activity: 'Homework' },
    ],
    alerts: [
      { type: 'task', message: 'Dad completed grocery shopping' },
    ],
  };

  const hasAlerts = familyStatus.alerts.length > 0;

  return (
    <View style={styles.container}>
      {/* Active Family Members Pills */}
      <View style={styles.membersRow}>
        {familyStatus.members.map((member) => (
          <TouchableOpacity
            key={member.id}
            style={styles.memberPill}
            onPress={() => onNavigate?.('/family-member', { memberId: member.id })}
          >
            <View
              style={[
                styles.statusDot,
                member.status === 'active' && styles.statusDotActive,
                member.status === 'school' && styles.statusDotAway,
                member.status === 'home' && styles.statusDotHome,
              ]}
            />
            <Text style={styles.memberName}>{member.name}</Text>
            {member.tasksToday && (
              <Text style={styles.memberTasks}>
                {member.tasksCompleted}/{member.tasksToday}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Alert Banner - Only shows if there's something to communicate */}
      {hasAlerts && (
        <TouchableOpacity
          style={styles.alertBanner}
          onPress={() => onNavigate?.('/notifications')}
        >
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
          <Text style={styles.alertText} numberOfLines={1}>
            {familyStatus.alerts[0].message}
          </Text>
          <Text style={styles.alertTime}>just now</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  membersRow: {
    flexDirection: 'row',
    gap: 8,
  },
  memberPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusDotActive: {
    backgroundColor: '#10B981',
  },
  statusDotAway: {
    backgroundColor: '#F59E0B',
  },
  statusDotHome: {
    backgroundColor: '#3B82F6',
  },
  memberName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4B5563',
  },
  memberTasks: {
    fontSize: 11,
    color: '#9CA3AF',
    marginLeft: 6,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
  },
  alertText: {
    flex: 1,
    fontSize: 12,
    color: '#047857',
    marginLeft: 6,
  },
  alertTime: {
    fontSize: 11,
    color: '#6EE7B7',
  },
});