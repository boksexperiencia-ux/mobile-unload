import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { useOfflineSync } from '../../hooks/useOfflineSync';
import { offlineQueue } from '../../services/storage/offlineQueue';

interface SyncStatusModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SyncStatusModal: React.FC<SyncStatusModalProps> = ({ visible, onClose }) => {
  const { 
    status, 
    isOnline, 
    isSyncing, 
    conflicts, 
    forceSync, 
    clearOfflineData,
    resolveConflict 
  } = useOfflineSync();
  const [queueStats, setQueueStats] = useState({
    pending: 0,
    syncing: 0,
    failed: 0,
    completed: 0,
    total: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  React.useEffect(() => {
    if (visible) {
      loadQueueStats();
    }
  }, [visible]);

  const loadQueueStats = async () => {
    try {
      const stats = await offlineQueue.getQueueStats();
      setQueueStats(stats);
    } catch (error) {
      console.error('Error loading queue stats:', error);
    }
  };

  const handleForceSync = async () => {
    setRefreshing(true);
    try {
      await forceSync();
      Alert.alert('Sync Complete', 'Data synchronized successfully');
      await loadQueueStats();
    } catch (error) {
      Alert.alert('Sync Error', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setRefreshing(false);
    }
  };

  const handleClearQueue = async () => {
    Alert.alert(
      'Clear Completed Actions',
      'This will remove all completed actions from the queue. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await offlineQueue.clearCompleted();
            await loadQueueStats();
            Alert.alert('Success', 'Completed actions cleared');
          },
        },
      ]
    );
  };

  const handleResolveConflict = async (conflictId: string, resolution: 'local' | 'server') => {
    try {
      await resolveConflict(conflictId, resolution);
      Alert.alert('Conflict Resolved', `Used ${resolution} version`);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to resolve conflict');
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#4caf50';
      case 'offline': return '#ff6b6b';
      case 'syncing': return '#4ecdc4';
      default: return '#757575';
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Sync Status</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>Done</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadQueueStats} />}
        >
          {/* Connection Status */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Connection Status</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: getStatusColor(isOnline ? 'online' : 'offline') }]} />
              <Text style={styles.statusText}>
                {isOnline ? 'Online' : 'Offline'}
              </Text>
            </View>
            {isSyncing && (
              <View style={styles.statusRow}>
                <View style={[styles.statusDot, { backgroundColor: getStatusColor('syncing') }]} />
                <Text style={styles.statusText}>Syncing...</Text>
              </View>
            )}
          </View>

          {/* Last Sync */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Last Sync</Text>
            <Text style={styles.infoText}>
              {status.lastSyncTime > 0 
                ? formatDate(status.lastSyncTime)
                : 'Never synced'
              }
            </Text>
          </View>

          {/* Queue Statistics */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Action Queue</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{queueStats.pending}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{queueStats.syncing}</Text>
                <Text style={styles.statLabel}>Syncing</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{queueStats.failed}</Text>
                <Text style={styles.statLabel}>Failed</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{queueStats.completed}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
            </View>
          </View>

          {/* Conflicts */}
          {conflicts.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Data Conflicts ({conflicts.length})</Text>
              {conflicts.map((conflict) => (
                <View key={conflict.id} style={styles.conflictItem}>
                  <Text style={styles.conflictTitle}>
                    {conflict.entityType} - {conflict.entityId}
                  </Text>
                  <Text style={styles.conflictDate}>
                    {formatDate(conflict.createdAt)}
                  </Text>
                  <View style={styles.conflictActions}>
                    <TouchableOpacity
                      style={[styles.conflictButton, styles.localButton]}
                      onPress={() => handleResolveConflict(conflict.id, 'local')}
                    >
                      <Text style={styles.buttonText}>Use Local</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.conflictButton, styles.serverButton]}
                      onPress={() => handleResolveConflict(conflict.id, 'server')}
                    >
                      <Text style={styles.buttonText}>Use Server</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Actions */}
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.actionButton, styles.primaryButton]}
              onPress={handleForceSync}
              disabled={isSyncing}
            >
              <Text style={styles.actionButtonText}>
                {isSyncing ? 'Syncing...' : 'Force Sync'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={handleClearQueue}
            >
              <Text style={styles.actionButtonText}>Clear Completed Actions</Text>
            </TouchableOpacity>
          </View>

          {/* Storage Usage */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Storage Usage</Text>
            <Text style={styles.infoText}>
              Total: {Math.round(status.storageUsage.total / 1024)} KB
            </Text>
            <Text style={styles.infoText}>
              AsyncStorage: {Math.round(status.storageUsage.asyncStorage / 1024)} KB
            </Text>
            <Text style={styles.infoText}>
              SQLite: {Math.round(status.storageUsage.sqlite / 1024)} KB
            </Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 8,
  },
  closeText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: 'white',
    marginVertical: 8,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  conflictItem: {
    borderWidth: 1,
    borderColor: '#ffa726',
    borderRadius: 8,
    padding: 12,
    marginVertical: 4,
    backgroundColor: '#fff8e1',
  },
  conflictTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  conflictDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  conflictActions: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  conflictButton: {
    flex: 1,
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  localButton: {
    backgroundColor: '#4caf50',
  },
  serverButton: {
    backgroundColor: '#2196f3',
  },
  buttonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  actionButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 4,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  secondaryButton: {
    backgroundColor: '#666',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#f44336',
    fontSize: 14,
    fontStyle: 'italic',
  },
});