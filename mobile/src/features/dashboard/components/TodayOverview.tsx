import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';

interface TodayOverviewProps {
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  onNavigate?: (screen: string, params?: any) => void;
}

/**
 * TODAY'S OVERVIEW
 *
 * Design Philosophy:
 * - Shows only what matters TODAY
 * - Clear visual hierarchy: Critical → Important → FYI
 * - No cognitive overload - max 5 items visible
 * - Progressive disclosure for more details
 */
export const TodayOverview: React.FC<TodayOverviewProps> = ({ timeOfDay, onNavigate }) => {
  // Mock data - replace with Redux selectors
  const todayData = useMemo(() => ({
    dinner: {
      planned: 'Spaghetti Bolognese',
      prepTime: '30 min',
      ingredientsReady: true,
    },
    criticalTasks: [
      { id: '1', task: 'Pick up Emma from soccer', time: '4:30 PM', assigned: 'You' },
      { id: '2', task: 'Submit field trip permission', deadline: 'Today', assigned: 'Dad' },
    ],
    appointments: [
      { id: '1', title: 'Dentist - Jake', time: '2:00 PM', location: 'Main St Dental' },
    ],
    medicationReminders: [
      { id: '1', name: 'Jake - Allergy meds', time: '8:00 AM', status: 'pending' },
    ],
    schoolItems: [
      { id: '1', item: 'Show & Tell - Emma', details: 'Favorite book' },
    ],
  }), []);

  const getTimeBasedPriorities = () => {
    switch (timeOfDay) {
      case 'morning':
        return ['schoolItems', 'medicationReminders', 'appointments', 'dinner'];
      case 'afternoon':
        return ['appointments', 'criticalTasks', 'dinner'];
      case 'evening':
        return ['dinner', 'tomorrowPrep'];
      default:
        return ['criticalTasks', 'dinner', 'appointments'];
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Today, {format(new Date(), 'MMMM d')}</Text>
        <TouchableOpacity onPress={() => onNavigate?.('/calendar', { date: new Date() })}>
          <Text style={styles.viewAll}>Full day</Text>
        </TouchableOpacity>
      </View>

      {/* Dinner Card - Always visible, reduces "what's for dinner" stress */}
      <TouchableOpacity
        style={styles.dinnerCard}
        onPress={() => onNavigate?.('/meal-planner')}
        activeOpacity={0.95}
      >
        <View style={styles.dinnerHeader}>
          <MaterialCommunityIcons name="food-variant" size={20} color="#7C3AED" />
          <Text style={styles.dinnerLabel}>Tonight's Dinner</Text>
          <View style={styles.dinnerStatus}>
            <Ionicons
              name={todayData.dinner.ingredientsReady ? 'checkmark-circle' : 'alert-circle'}
              size={16}
              color={todayData.dinner.ingredientsReady ? '#10B981' : '#F59E0B'}
            />
          </View>
        </View>
        <Text style={styles.dinnerTitle}>{todayData.dinner.planned}</Text>
        <Text style={styles.dinnerDetails}>
          {todayData.dinner.prepTime} • {todayData.dinner.ingredientsReady ? 'Ready to cook' : 'Need groceries'}
        </Text>
      </TouchableOpacity>

      {/* Critical Items - Red dot for urgent */}
      {todayData.criticalTasks.length > 0 && (
        <View style={styles.criticalSection}>
          <View style={styles.criticalHeader}>
            <View style={styles.urgentDot} />
            <Text style={styles.criticalTitle}>Need attention</Text>
          </View>
          {todayData.criticalTasks.slice(0, 2).map(task => (
            <TouchableOpacity
              key={task.id}
              style={styles.criticalItem}
              onPress={() => onNavigate?.('/tasks', { taskId: task.id })}
            >
              <View style={styles.criticalContent}>
                <Text style={styles.criticalTask}>{task.task}</Text>
                <View style={styles.criticalMeta}>
                  <Text style={styles.criticalTime}>{task.time || task.deadline}</Text>
                  {task.assigned !== 'You' && (
                    <View style={styles.assignedBadge}>
                      <Text style={styles.assignedText}>{task.assigned}</Text>
                    </View>
                  )}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Appointments - Only if happening today */}
      {todayData.appointments.length > 0 && (
        <View style={styles.appointmentSection}>
          {todayData.appointments.map(apt => (
            <TouchableOpacity
              key={apt.id}
              style={styles.appointmentCard}
              onPress={() => onNavigate?.('/calendar', { eventId: apt.id })}
            >
              <Ionicons name="time-outline" size={18} color="#6B7280" />
              <View style={styles.appointmentContent}>
                <Text style={styles.appointmentTitle}>{apt.title}</Text>
                <Text style={styles.appointmentDetails}>{apt.time} • {apt.location}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Quick Status Pills - Glanceable information */}
      <View style={styles.statusPills}>
        <View style={[styles.pill, styles.pillGreen]}>
          <Text style={styles.pillText}>3 tasks completed by family</Text>
        </View>
        <View style={[styles.pill, styles.pillBlue]}>
          <Text style={styles.pillText}>All meds tracked</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  viewAll: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '500',
  },
  dinnerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  dinnerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dinnerLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    marginLeft: 6,
    flex: 1,
  },
  dinnerStatus: {
    marginLeft: 8,
  },
  dinnerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  dinnerDetails: {
    fontSize: 14,
    color: '#6B7280',
  },
  criticalSection: {
    marginBottom: 16,
  },
  criticalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  urgentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginRight: 8,
  },
  criticalTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  criticalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  criticalContent: {
    flex: 1,
  },
  criticalTask: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 4,
  },
  criticalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  criticalTime: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '500',
  },
  assignedBadge: {
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  assignedText: {
    fontSize: 11,
    color: '#4B5563',
    fontWeight: '500',
  },
  appointmentSection: {
    marginBottom: 16,
  },
  appointmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  appointmentContent: {
    flex: 1,
    marginLeft: 12,
  },
  appointmentTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  appointmentDetails: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  statusPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  pillGreen: {
    backgroundColor: '#ECFDF5',
  },
  pillBlue: {
    backgroundColor: '#EFF6FF',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
});