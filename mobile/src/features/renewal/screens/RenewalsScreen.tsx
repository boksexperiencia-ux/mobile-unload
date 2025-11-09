import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  Calendar,
  Plus,
  AlertCircle,
  Trash2,
  CheckCircle,
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@/utils/navigation';
import { LinearGradient } from 'expo-linear-gradient';
import {
  fetchRenewals,
  deleteRenewal,
  markAsPaid,
  getRenewalStats,
} from '@/services/renewalService';
import type { Renewal, RenewalStats } from '../types/renewal';
import { useI18n } from '@/i18n/hooks';

const colors = {
  background: '#0f172a',
  card: '#1e293b',
  primary: '#7c3aed',
  secondary: '#ec4899',
  success: '#10b981',
  warning: '#f59e0b',
  text: '#ffffff',
  textSecondary: '#94a3b8',
};

export default function RenewalsScreen(): React.ReactElement {
  const navigation = useNavigation();
  const { t } = useI18n();
  const [renewals, setRenewals] = useState<Renewal[]>([]);
  const [stats, setStats] = useState<RenewalStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'active' | 'expired'>(
    'upcoming'
  );
  const [showCreateModal, setShowCreateModal] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [renewalsResult, statsResult] = await Promise.all([
        fetchRenewals(),
        getRenewalStats(),
      ]);

      if (renewalsResult.success && renewalsResult.data) {
        setRenewals(renewalsResult.data);
      }

      if (statsResult.success && statsResult.data) {
        setStats(statsResult.data);
      }
    } catch (error) {
      Alert.alert(t('common:error', 'Error'), t('calendar:renewals.screen.errorLoad', 'Failed to load renewals'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const handleDelete = async (renewalId: string) => {
    Alert.alert(
      t('calendar:renewals.screen.deleteConfirm', 'Delete Renewal'),
      t('calendar:renewals.screen.deleteConfirmMessage', 'Are you sure you want to delete this renewal?'),
      [
        { text: t('common:cancel', 'Cancel'), onPress: () => {}, style: 'cancel' },
        {
          text: t('common:delete', 'Delete'),
          onPress: async () => {
            const result = await deleteRenewal(renewalId);
            if (result.success) {
              setRenewals(renewals.filter(r => r.id !== renewalId));
              Alert.alert(t('common:success', 'Success'), t('calendar:renewals.screen.deleteSuccess', 'Renewal deleted'));
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleMarkPaid = async (renewalId: string) => {
    const result = await markAsPaid(renewalId);
    if (result.success && result.data) {
      setRenewals(renewals.map(r => (r.id === renewalId ? result.data! : r)));
      Alert.alert(t('common:success', 'Success'), t('calendar:renewals.screen.markPaidSuccess', 'Marked as paid'));
    }
  };

  const filteredRenewals = renewals.filter(renewal => {
    if (activeTab === 'upcoming') return renewal.status === 'upcoming';
    if (activeTab === 'active') return renewal.status === 'active';
    if (activeTab === 'expired') return renewal.status === 'expired';
    return true;
  });

  const getRenewalTypeColor = (type: Renewal['type']): string => {
    const typeColors: Record<Renewal['type'], string> = {
      insurance: '#ef4444',
      subscription: '#8b5cf6',
      payment: '#06b6d4',
      maintenance: '#f59e0b',
      education: '#3b82f6',
      health: '#ec4899',
      other: '#6b7280',
    };
    return typeColors[type] || '#8b5cf6';
  };

  const getRenewalTypeLabel = (type: Renewal['type']): string => {
    const labels: Record<Renewal['type'], string> = {
      insurance: '🛡️ Seguro',
      subscription: '📺 Suscripción',
      payment: '💳 Pago',
      maintenance: '🔧 Mantenimiento',
      education: '📚 Educación',
      health: '🏥 Salud',
      other: '📌 Otro',
    };
    return labels[type] || 'Otro';
  };

  const renderRenewalCard = ({ item: renewal }: { item: Renewal }) => {
    const daysUntilDue = Math.ceil(
      (new Date(renewal.dueDate).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24)
    );
    const statusColor =
      renewal.status === 'expired' ? colors.warning : colors.success;

    return (
      <TouchableOpacity
        onPress={() =>
          (navigation as any).navigate('RenewalDetail', { renewalId: renewal.id })
        }
        style={styles.renewalCard}
      >
        <View style={styles.renewalHeader}>
          <View style={styles.renewalTitleContainer}>
            <Text style={styles.renewalTitle}>{renewal.title}</Text>
            <Text style={styles.renewalProvider}>{renewal.provider}</Text>
          </View>
          <View style={styles.renewalAmount}>
            <Text style={styles.amountText}>
              {renewal.currency} {renewal.amount.toFixed(2)}
            </Text>
          </View>
        </View>

        <View style={styles.renewalDetails}>
          <View style={styles.detailItem}>
            <Calendar size={16} color={colors.textSecondary} />
            <Text style={styles.detailText}>
              {new Date(renewal.dueDate).toLocaleDateString('es-ES')}
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Text
              style={[
                styles.typeLabel,
                { color: getRenewalTypeColor(renewal.type) },
              ]}
            >
              {getRenewalTypeLabel(renewal.type)}
            </Text>
          </View>

          {daysUntilDue <= 7 && daysUntilDue > 0 && (
            <View style={styles.detailItem}>
              <AlertCircle size={16} color={colors.warning} />
              <Text style={[styles.detailText, { color: colors.warning }]}>
                {t('calendar:renewals.screen.dueIn', { count: daysUntilDue, defaultValue: `Due in ${daysUntilDue} day` })}
              </Text>
            </View>
          )}
        </View>

        {!renewal.isPaid && renewal.status !== 'expired' && (
          <TouchableOpacity
            style={styles.markPaidButton}
            onPress={() => handleMarkPaid(renewal.id)}
          >
            <CheckCircle size={16} color="white" />
            <Text style={styles.markPaidText}>{t('calendar:renewals.screen.markAsPaid', 'Mark as paid')}</Text>
          </TouchableOpacity>
        )}

        <View style={styles.renewalActions}>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(renewal.id)}
          >
            <Trash2 size={16} color={colors.warning} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { justifyContent: 'center', alignItems: 'center' },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#7c3aed', '#ec4899']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>{t('calendar:renewals.screen.title', 'Renewals')}</Text>
            <Text style={styles.headerSubtitle}>
              {t('calendar:renewals.screen.subtitle', 'Manage your recurring payments')}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Plus size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Stats */}
      {stats && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.statsScroll}
          contentContainerStyle={styles.statsContent}
        >
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>{t('calendar:renewals.screen.totalMonthly', 'Total Monthly')}</Text>
            <Text style={styles.statValue}>
              {stats.countByStatus['upcoming'] || 0}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>{t('calendar:renewals.screen.upcoming', 'Upcoming')}</Text>
            <Text style={styles.statValue}>{stats.upcomingCount}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>{t('calendar:renewals.screen.expired', 'Expired')}</Text>
            <Text style={styles.statValue}>{stats.expiredCount}</Text>
          </View>
        </ScrollView>
      )}

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {(['upcoming', 'active', 'expired'] as const).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {t(`calendar:renewals.screen.tabs.${tab}`, tab === 'upcoming' ? 'Upcoming' : tab === 'active' ? 'Active' : 'Expired')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Renewals List */}
      <FlatList
        data={filteredRenewals}
        renderItem={renderRenewalCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Calendar size={48} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>{t('calendar:renewals.screen.empty.title', 'No renewals')}</Text>
            <Text style={styles.emptyText}>
              {t('calendar:renewals.screen.empty.description', 'Add your first renewal to get started')}
            </Text>
          </View>
        }
      />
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
    paddingVertical: 16,
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsScroll: {
    marginVertical: 12,
  },
  statsContent: {
    paddingHorizontal: 12,
  },
  statCard: {
    backgroundColor: colors.card,
    marginHorizontal: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    minWidth: 120,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    marginVertical: 12,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeTab: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  activeTabText: {
    color: colors.text,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 16,
  },
  renewalCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  renewalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  renewalTitleContainer: {
    flex: 1,
  },
  renewalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  renewalProvider: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  renewalAmount: {
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  amountText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  renewalDetails: {
    gap: 6,
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  markPaidButton: {
    flexDirection: 'row',
    backgroundColor: colors.success,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 8,
  },
  markPaidText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  renewalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  deleteButton: {
    padding: 8,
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
});
