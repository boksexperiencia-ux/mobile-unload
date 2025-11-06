import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { Medication } from '../../types/health';

interface MedicationRemindersWidgetProps {
  medications: Medication[];
  upcomingReminders: any[];
  overdueReminders: any[];
  onViewAll: () => void;
  onMarkTaken: (medicationId: string, reminderId: string) => void;
}

interface ReminderItemProps {
  medication: Medication;
  reminder: any;
  isOverdue: boolean;
  onMarkTaken: (medicationId: string, reminderId: string) => void;
}

const ReminderItem: React.FC<ReminderItemProps> = ({
  medication,
  reminder,
  isOverdue,
  onMarkTaken,
}) => {
  return (
    <View style={[styles.reminderItem, isOverdue && styles.overdueItem]}>
      <View style={styles.reminderInfo}>
        <Text style={styles.medicationName}>{medication.name}</Text>
        <Text style={styles.dosage}>{medication.dosage}</Text>
        <Text style={[styles.time, isOverdue && styles.overdueText]}>
          {reminder.time}
        </Text>
      </View>
      
      <TouchableOpacity
        style={[styles.actionButton, isOverdue && styles.overdueButton]}
        onPress={() => onMarkTaken(medication.id, reminder.id)}
      >
        <Ionicons
          name="checkmark"
          size={20}
          color={isOverdue ? '#fff' : '#4CAF50'}
        />
      </TouchableOpacity>
    </View>
  );
};

export const MedicationRemindersWidget: React.FC<MedicationRemindersWidgetProps> = ({
  medications,
  upcomingReminders,
  overdueReminders,
  onViewAll,
  onMarkTaken,
}) => {
  const { t } = useI18n();

  const allReminders = [
    ...overdueReminders.map(r => ({ ...r, isOverdue: true })),
    ...upcomingReminders.slice(0, 3).map(r => ({ ...r, isOverdue: false })),
  ];

  const getMedicationById = (medicationId: string) => {
    return medications.find(med => med.id === medicationId);
  };

  if (allReminders.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('health:widgets.medicationReminders.title', 'Medication Reminders')}</Text>
          <TouchableOpacity onPress={onViewAll}>
            <Text style={styles.viewAllText}>{t('health:widgets.medicationReminders.viewAll', 'View All')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emptyState}>
          <Ionicons name="medical" size={48} color="#E0E0E0" />
          <Text style={styles.emptyText}>{t('health:widgets.medicationReminders.noReminders', 'No upcoming reminders')}</Text>
          <Text style={styles.emptySubtext}>
            {t('health:widgets.medicationReminders.allUpToDate', 'All medications are up to date')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{t('health:widgets.medicationReminders.title', 'Medication Reminders')}</Text>
          {overdueReminders.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{overdueReminders.length}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={onViewAll}>
          <Text style={styles.viewAllText}>{t('health:widgets.medicationReminders.viewAll', 'View All')}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={allReminders}
        keyExtractor={(item) => `${item.medicationId}-${item.id}`}
        renderItem={({ item }) => {
          const medication = getMedicationById(item.medicationId);
          if (!medication) return null;
          
          return (
            <ReminderItem
              medication={medication}
              reminder={item}
              isOverdue={item.isOverdue}
              onMarkTaken={onMarkTaken}
            />
          );
        }}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  badge: {
    backgroundColor: '#F44336',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  viewAllText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '500',
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  overdueItem: {
    backgroundColor: '#ffebee',
    marginHorizontal: -16,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderBottomWidth: 0,
    marginBottom: 8,
  },
  reminderInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  dosage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  time: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
  },
  overdueText: {
    color: '#F44336',
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overdueButton: {
    backgroundColor: '#F44336',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
});