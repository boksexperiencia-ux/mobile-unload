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
  fetchHealthRecords,
  deleteHealthRecord,
} from '../store/healthSlice';
import { HealthRecord } from '../types/health';
import { useI18n } from '@/i18n/hooks';

interface HealthRecordsScreenProps {
  familyMemberId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface RecordItemProps {
  record: HealthRecord;
  onPress: () => void;
  onDelete: () => void;
}

const RecordItem: React.FC<RecordItemProps> = ({ record, onPress, onDelete }) => {
  const { t } = useI18n();

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'medical':
        return 'medical';
      case 'dental':
        return 'happy';
      case 'vision':
        return 'eye';
      case 'mental_health':
        return 'heart';
      case 'emergency':
        return 'warning';
      default:
        return 'document-text';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'medical':
        return '#F44336';
      case 'dental':
        return '#4CAF50';
      case 'vision':
        return '#2196F3';
      case 'mental_health':
        return '#9C27B0';
      case 'emergency':
        return '#FF5722';
      default:
        return '#607D8B';
    }
  };

  const handleDelete = () => {
    Alert.alert(
      t('health:records.deleteRecord'),
      t('health:records.deleteRecordConfirm'),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        { text: t('common:buttons.delete'), style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <TouchableOpacity style={styles.recordItem} onPress={onPress}>
      <View style={styles.recordHeader}>
        <View style={styles.recordTitleContainer}>
          <View
            style={[
              styles.typeIcon,
              { backgroundColor: getTypeColor(record.type) },
            ]}
          >
            <Ionicons
              name={getTypeIcon(record.type) as any}
              size={16}
              color="#fff"
            />
          </View>
          <View style={styles.recordInfo}>
            <Text style={styles.recordTitle} numberOfLines={1}>
              {record.title}
            </Text>
            <Text style={styles.recordProvider}>{record.provider}</Text>
          </View>
        </View>
        
        <View style={styles.recordActions}>
          <Text style={styles.recordDate}>
            {new Date(record.date).toLocaleDateString()}
          </Text>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={16} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.recordDescription} numberOfLines={2}>
        {record.description}
      </Text>

      {record.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {record.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
          {record.tags.length > 3 && (
            <Text style={styles.moreTagsText}>+{record.tags.length - 3}</Text>
          )}
        </View>
      )}

      {record.isPrivate && (
        <View style={styles.privateIndicator}>
          <Ionicons name="lock-closed" size={12} color="#666" />
          <Text style={styles.privateText}>{t('health:records.private')}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export const HealthRecordsScreen: React.FC<HealthRecordsScreenProps> = ({
  familyMemberId,
  onNavigate,
}) => {
  const { t } = useI18n();
  const dispatch = useDispatch<AppDispatch>();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const { healthRecords, loading } = useSelector((state: RootState) => state.health);
  const memberRecords = healthRecords[familyMemberId] || [];

  const filteredRecords = selectedType
    ? memberRecords.filter((record: any) => record.type === selectedType)
    : memberRecords;

  const recordTypes = [
    { key: null, label: t('health:records.filterAll'), icon: 'list' },
    { key: 'medical', label: t('health:records.filterMedical'), icon: 'medical' },
    { key: 'dental', label: t('health:records.filterDental'), icon: 'happy' },
    { key: 'vision', label: t('health:records.filterVision'), icon: 'eye' },
    { key: 'mental_health', label: t('health:records.filterMentalHealth'), icon: 'heart' },
    { key: 'emergency', label: t('health:records.filterEmergency'), icon: 'warning' },
  ];

  useEffect(() => {
    loadHealthRecords();
  }, [familyMemberId]);

  const loadHealthRecords = async () => {
    try {
      await dispatch(fetchHealthRecords(familyMemberId));
    } catch (error) {
      console.error('Error loading health records:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHealthRecords();
    setRefreshing(false);
  };

  const handleDeleteRecord = async (recordId: string) => {
    try {
      await dispatch(deleteHealthRecord(recordId));
    } catch (error) {
      console.error('Error deleting health record:', error);
      Alert.alert(t('health:errors.error'), t('health:errors.deleteFailed'));
    }
  };

  const handleRecordPress = (record: HealthRecord) => {
    onNavigate('HealthRecordDetail', { recordId: record.id });
  };

  return (
    <View style={styles.container}>
      {/* Type Filter */}
      <View style={styles.filterContainer}>
        <FlatList
          data={recordTypes}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.key || 'all'}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterButton,
                selectedType === item.key && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedType(item.key)}
            >
              <Ionicons
                name={item.icon as any}
                size={16}
                color={selectedType === item.key ? '#fff' : '#666'}
              />
              <Text
                style={[
                  styles.filterButtonText,
                  selectedType === item.key && styles.filterButtonTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Records List */}
      <FlatList
        data={filteredRecords}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RecordItem
            record={item}
            onPress={() => handleRecordPress(item)}
            onDelete={() => handleDeleteRecord(item.id)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text" size={64} color="#E0E0E0" />
            <Text style={styles.emptyText}>{t('health:records.noRecords')}</Text>
            <Text style={styles.emptySubtext}>
              {t('health:records.noRecordsDescription')}
            </Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => onNavigate('AddHealthRecord')}
            >
              <Text style={styles.addButtonText}>{t('health:records.addRecord')}</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Floating Action Button */}
      {filteredRecords.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => onNavigate('AddHealthRecord')}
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
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  listContainer: {
    padding: 16,
  },
  recordItem: {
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
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  recordTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  typeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recordInfo: {
    flex: 1,
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  recordProvider: {
    fontSize: 14,
    color: '#666',
  },
  recordActions: {
    alignItems: 'flex-end',
  },
  recordDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  deleteButton: {
    padding: 4,
  },
  recordDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
  },
  tagText: {
    fontSize: 12,
    color: '#1976d2',
  },
  moreTagsText: {
    fontSize: 12,
    color: '#999',
  },
  privateIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  privateText: {
    fontSize: 12,
    color: '#666',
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
export default HealthRecordsScreen;
