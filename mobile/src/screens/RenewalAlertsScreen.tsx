import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
  Modal,
  TextInput,
  FlatList,
} from 'react-native';
import {
  Bell,
  ChevronLeft,
  X,
  Clock,
  Calendar,
  DollarSign,
  Check,
  VolumeX,
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@/utils/navigation';
import { LinearGradient } from 'expo-linear-gradient';
import { useI18n } from '@/i18n/hooks';
import {
  checkAlertsToSend,
  muteAlerts,
  unmuteAlerts,
} from '../services/renewalService';

import type { RenewalAlert } from '../types/renewal';

const colors = {
  background: '#0f172a',
  card: '#1e293b',
  primary: '#7c3aed',
  secondary: '#ec4899',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  text: '#ffffff',
  textSecondary: '#94a3b8',
};

interface AlertGroup {
  title: string;
  alerts: RenewalAlert[];
}

export default function RenewalAlertsScreen(): React.ReactElement {
  const navigation = useNavigation();
  const { t } = useI18n();
  const [alerts, setAlerts] = useState<RenewalAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [muteUntilDate, setMuteUntilDate] = useState('');
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      loadAlerts();
    }, [])
  );

  const loadAlerts = async () => {
    try {
      setIsLoading(true);
      const result = await checkAlertsToSend();
      if (result.success && result.data) {
        setAlerts(result.data);
      }
    } catch (error) {
      Alert.alert(t('budget:renewalAlerts.error'), t('budget:renewalAlerts.failedToLoad'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadAlerts();
    setIsRefreshing(false);
  };

  const handleDismissAlert = (alertId: string) => {
    setAlerts(alerts.filter(a => a.id !== alertId));
  };

  const handleMuteRenewal = async (renewalId: string) => {
    if (!muteUntilDate) {
      Alert.alert(t('budget:renewalAlerts.error'), t('budget:renewalAlerts.selectDate'));
      return;
    }

    const result = await muteAlerts(renewalId, muteUntilDate);
    if (result.success) {
      setAlerts(alerts.filter(a => a.renewalId !== renewalId));
      setSelectedAlertId(null);
      setMuteUntilDate('');
      Alert.alert(t('budget:renewalAlerts.success'), t('budget:renewalAlerts.alertsMuted'));
    }
  };

  const handleUnmuteRenewal = async (renewalId: string) => {
    const result = await unmuteAlerts(renewalId);
    if (result.success) {
      await loadAlerts();
      Alert.alert(t('budget:renewalAlerts.success'), t('budget:renewalAlerts.alertsReactivated'));
    }
  };

  const groupAlertsByUrgency = (): AlertGroup[] => {
    const urgent = alerts.filter(a => a.daysRemaining === 1);
    const soon = alerts.filter(a => a.daysRemaining === 3);
    const upcoming = alerts.filter(a => a.daysRemaining === 7);

    const groups: AlertGroup[] = [];
    if (urgent.length > 0)
      groups.push({ title: t('budget:renewalAlerts.urgent'), alerts: urgent });
    if (soon.length > 0)
      groups.push({ title: t('budget:renewalAlerts.soon'), alerts: soon });
    if (upcoming.length > 0)
      groups.push({ title: t('budget:renewalAlerts.upcoming'), alerts: upcoming });

    return groups;
  };

  const renderAlertCard = ({ item: alert }: { item: RenewalAlert }) => {
    const getAlertColor = () => {
      if (alert.daysRemaining === 1) return colors.danger;
      if (alert.daysRemaining === 3) return colors.warning;
      return colors.primary;
    };

    return (
      <View style={[styles.alertCard, { borderLeftColor: getAlertColor() }]}>
        <View style={styles.alertHeader}>
          <View style={styles.alertTitleContainer}>
            <Text style={styles.alertTitle}>{alert.title}</Text>
            <Text style={styles.alertProvider}>{alert.provider}</Text>
          </View>
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={() => handleDismissAlert(alert.id)}
          >
            <X size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.alertMessage}>{alert.message}</Text>

        <View style={styles.alertDetails}>
          <View style={styles.detailItem}>
            <DollarSign size={14} color={colors.primary} />
            <Text style={styles.detailText}>${alert.amount.toFixed(2)}</Text>
          </View>

          <View style={styles.detailItem}>
            <Calendar size={14} color={colors.warning} />
            <Text style={styles.detailText}>
              {new Date(alert.dueDate).toLocaleDateString('es-ES')}
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Clock size={14} color={colors.secondary} />
            <Text style={styles.detailText}>
              {t('budget:renewalAlerts.days', { count: alert.daysRemaining })}
            </Text>
          </View>
        </View>

        <View style={styles.alertActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setSelectedAlertId(alert.renewalId);
              setShowPreferences(true);
            }}
          >
            <VolumeX size={16} color={colors.text} />
            <Text style={styles.actionButtonText}>{t('budget:renewalAlerts.mute')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.primaryButton]}
            onPress={() =>
              (navigation as any).navigate('RenewalDetail', { renewalId: alert.renewalId })
            }
          >
            <Check size={16} color={colors.text} />
            <Text style={styles.actionButtonText}>{t('budget:renewalAlerts.viewDetails')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const alertGroups = groupAlertsByUrgency();

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#7c3aed', '#ec4899']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{t('budget:renewalAlerts.title')}</Text>
            <Text style={styles.headerSubtitle}>
              {t('budget:renewalAlerts.notifications', { count: alerts.length })}
            </Text>
          </View>
          <Bell size={24} color="white" />
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        {alertGroups.length === 0 ? (
          <View style={styles.emptyState}>
            <Bell size={48} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>{t('budget:renewalAlerts.noAlerts')}</Text>
            <Text style={styles.emptyText}>
              {t('budget:renewalAlerts.noAlertsDescription')}
            </Text>
          </View>
        ) : (
          alertGroups.map((group, idx) => (
            <View key={idx} style={styles.alertGroup}>
              <Text style={styles.groupTitle}>{group.title}</Text>
              <FlatList
                data={group.alerts}
                renderItem={renderAlertCard}
                keyExtractor={item => item.id}
                scrollEnabled={false}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
              />
            </View>
          ))
        )}
      </ScrollView>

      {/* Mute Modal */}
      <Modal
        visible={showPreferences && selectedAlertId !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowPreferences(false);
          setSelectedAlertId(null);
          setMuteUntilDate('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('budget:renewalAlerts.muteAlerts')}</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowPreferences(false);
                  setSelectedAlertId(null);
                  setMuteUntilDate('');
                }}
              >
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>{t('budget:renewalAlerts.muteUntil')}</Text>
            <TextInput
              style={styles.dateInput}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textSecondary}
              value={muteUntilDate}
              onChangeText={setMuteUntilDate}
            />

            <Text style={styles.modalDescription}>
              {t('budget:renewalAlerts.muteDescription')}
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowPreferences(false);
                  setSelectedAlertId(null);
                  setMuteUntilDate('');
                }}
              >
                <Text style={styles.cancelButtonText}>{t('common:buttons.cancel')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.muteButton}
                onPress={() => handleMuteRenewal(selectedAlertId!)}
              >
                <Text style={styles.muteButtonText}>{t('budget:renewalAlerts.mute')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerText: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  alertGroup: {
    marginBottom: 16,
  },
  groupTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  alertCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderLeftWidth: 4,
    padding: 12,
    marginBottom: 8,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  alertTitleContainer: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  alertProvider: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  dismissButton: {
    padding: 4,
  },
  alertMessage: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  alertDetails: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  alertActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.background,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  separator: {
    height: 0,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginTop: 12,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  dateInput: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    marginBottom: 12,
    fontSize: 14,
  },
  modalDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
  },
  muteButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  muteButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
  },
});
