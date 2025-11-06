import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../../store';
import {
  fetchMedications,
  markMedicationTaken,
  deleteMedication,
} from '../store/healthSlice';
import { Medication, MedicationReminder } from '../types/health';
import { useI18n } from '@/i18n/hooks';

interface MedicationTrackerScreenProps {
  familyMemberId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface MedicationItemProps {
  medication: Medication;
  onPress: () => void;
  onMarkTaken: (reminderId: string) => void;
  onDelete: () => void;
}

const MedicationItem: React.FC<MedicationItemProps> = ({
  medication,
  onPress,
  onMarkTaken,
  onDelete,
}) => {
  const { t } = useI18n();

  const getNextReminder = (): MedicationReminder | null => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    return medication.reminders
      .filter(reminder => reminder.isEnabled)
      .find(reminder => {
        const [hours, minutes] = reminder.time.split(':').map(Number);
        const reminderTime = hours * 60 + minutes;
        return reminderTime > currentTime;
      }) || null;
  };

  const getOverdueReminders = (): MedicationReminder[] => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    return medication.reminders
      .filter(reminder => {
        if (!reminder.isEnabled) return false;
        const [hours, minutes] = reminder.time.split(':').map(Number);
        const reminderTime = hours * 60 + minutes;
        return reminderTime < currentTime && !reminder.lastTaken;
      });
  };

  const nextReminder = getNextReminder();
  const overdueReminders = getOverdueReminders();
  const hasOverdue = overdueReminders.length > 0;

  const handleDelete = () => {
    Alert.alert(
      t('health:medication.deleteMedication'),
      t('health:medication.deleteConfirm'),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        { text: t('common:buttons.delete'), style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[styles.medicationItem, hasOverdue && styles.overdueItem]}
      onPress={onPress}
    >
      <View style={styles.medicationHeader}>
        <View style={styles.medicationInfo}>
          <Text style={styles.medicationName}>{medication.name}</Text>
          <Text style={styles.medicationDosage}>{medication.dosage}</Text>
          <Text style={styles.medicationInstructions} numberOfLines={1}>
            {medication.instructions}
          </Text>
        </View>
        
        <View style={styles.medicationActions}>
          {!medication.isActive && (
            <View style={styles.inactiveBadge}>
              <Text style={styles.inactiveBadgeText}>{t('health:medication.inactive')}</Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={16} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Reminders Section */}
      <View style={styles.remindersSection}>
        {hasOverdue && (
          <View style={styles.overdueSection}>
            <Text style={styles.overdueTitle}>{t('health:medication.overdueReminders')}</Text>
            {overdueReminders.map((reminder) => (
              <View key={reminder.id} style={styles.reminderItem}>
                <Text style={styles.overdueReminderTime}>{reminder.time}</Text>
                <TouchableOpacity
                  style={styles.takeButton}
                  onPress={() => onMarkTaken(reminder.id)}
                >
                  <Ionicons name="checkmark" size={16} color="#fff" />
                  <Text style={styles.takeButtonText}>{t('health:medication.take')}</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {nextReminder && (
          <View style={styles.nextReminderSection}>
            <Text style={styles.nextReminderLabel}>{t('health:medication.nextDose')}</Text>
            <Text style={styles.nextReminderTime}>{nextReminder.time}</Text>
          </View>
        )}

        {medication.reminders.length === 0 && (
          <Text style={styles.noRemindersText}>{t('health:medication.noReminders')}</Text>
        )}
      </View>

      {/* Frequency Display */}
      <View style={styles.frequencySection}>
        <Ionicons name="time" size={14} color="#666" />
        <Text style={styles.frequencyText}>
          {medication.frequency.type === 'daily' && t('health:frequency.daily')}
          {medication.frequency.type === 'weekly' && t('health:frequency.weekly')}
          {medication.frequency.type === 'monthly' && t('health:frequency.monthly')}
          {medication.frequency.type === 'as_needed' && t('health:frequency.as_needed')}
          {medication.frequency.type === 'custom' && t('health:frequency.custom')}
        </Text>
        {medication.frequency.times.length > 0 && (
          <Text style={styles.timesText}>
            ({t('health:medication.times', { count: medication.frequency.times.length })})
          </Text>
        )}
      </View>

      {/* Refill Reminder */}
      {medication.refillReminder && (
        <View style={styles.refillSection}>
          <Ionicons name="warning" size={14} color="#FF9800" />
          <Text style={styles.refillText}>
            {t('health:medication.refillBy', { date: new Date(medication.refillReminder).toLocaleDateString() })}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export const MedicationTrackerScreen: React.FC<MedicationTrackerScreenProps> = ({
  familyMemberId,
  onNavigate,
}) => {
  const { t } = useI18n();
  const dispatch = useDispatch<AppDispatch>();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');

  const { medications, loading } = useSelector((state: RootState) => state.health);
  const memberMedications = medications[familyMemberId] || [];

  const filteredMedications = memberMedications.filter((medication: any) => {
    if (filter === 'active') return medication.isActive;
    if (filter === 'inactive') return !medication.isActive;
    return true;
  });

  useEffect(() => {
    loadMedications();
  }, [familyMemberId]);

  const loadMedications = async () => {
    try {
      await dispatch(fetchMedications(familyMemberId));
    } catch (error) {
      console.error('Error loading medications:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMedications();
    setRefreshing(false);
  };

  const handleMarkTaken = async (medicationId: string, reminderId: string) => {
    try {
      await dispatch(markMedicationTaken({ medicationId, reminderId }));
    } catch (error) {
      console.error('Error marking medication as taken:', error);
      Alert.alert(t('health:errors.error'), t('health:errors.saveFailed'));
    }
  };

  const handleDeleteMedication = async (medicationId: string) => {
    try {
      await dispatch(deleteMedication(medicationId));
    } catch (error) {
      console.error('Error deleting medication:', error);
      Alert.alert(t('health:errors.error'), t('health:errors.deleteFailed'));
    }
  };

  const handleMedicationPress = (medication: Medication) => {
    onNavigate('MedicationDetail', { medicationId: medication.id });
  };

  return (
    <View style={styles.container}>
      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {(['active', 'inactive', 'all'] as const).map((filterType) => (
          <TouchableOpacity
            key={filterType}
            style={[
              styles.filterTab,
              filter === filterType && styles.filterTabActive,
            ]}
            onPress={() => setFilter(filterType)}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === filterType && styles.filterTabTextActive,
              ]}
            >
              {filterType === 'active' && t('health:medication.active')}
              {filterType === 'inactive' && t('health:medication.inactive')}
              {filterType === 'all' && t('common:filters.all')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Medications List */}
      <FlatList
        data={filteredMedications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MedicationItem
            medication={item}
            onPress={() => handleMedicationPress(item)}
            onMarkTaken={(reminderId) => handleMarkTaken(item.id, reminderId)}
            onDelete={() => handleDeleteMedication(item.id)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="medical" size={64} color="#E0E0E0" />
            <Text style={styles.emptyText}>{t('health:medication.noMedications')}</Text>
            <Text style={styles.emptySubtext}>
              {t('health:medication.noMedicationsDescription')}
            </Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => onNavigate('AddMedication')}
            >
              <Text style={styles.addButtonText}>{t('health:medication.addMedication')}</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Floating Action Button */}
      {filteredMedications.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => onNavigate('AddMedication')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  filterTabActive: {
    backgroundColor: '#2196F3',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  filterTabTextActive: {
    color: '#fff',
  },
  listContainer: {
    padding: 16,
  },
  medicationItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  overdueItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  medicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  medicationInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  medicationDosage: {
    fontSize: 16,
    color: '#666',
    marginBottom: 2,
  },
  medicationInstructions: {
    fontSize: 14,
    color: '#999',
  },
  medicationActions: {
    alignItems: 'flex-end',
  },
  inactiveBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  inactiveBadgeText: {
    fontSize: 12,
    color: '#666',
  },
  deleteButton: {
    padding: 4,
  },
  remindersSection: {
    marginBottom: 12,
  },
  overdueSection: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  overdueTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F44336',
    marginBottom: 8,
  },
  reminderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  overdueReminderTime: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '500',
  },
  takeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  takeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  nextReminderSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nextReminderLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  nextReminderTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  noRemindersText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  frequencySection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  frequencyText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  timesText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
  refillSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3e0',
    padding: 8,
    borderRadius: 6,
  },
  refillText: {
    fontSize: 12,
    color: '#FF9800',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginTop: 24,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
export default MedicationTrackerScreen;
