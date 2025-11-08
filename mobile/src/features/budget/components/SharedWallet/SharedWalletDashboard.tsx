import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { RootState, AppDispatch } from '../../../../store';
import {
  fetchSharedWallets,
  setCurrentWallet,
  fetchWalletAnalytics,
} from '../../store/sharedWalletSlice';
import { SharedWallet } from '../../types/sharedWallet';
import { SharedWalletService } from '../../services/sharedWalletService';

interface SharedWalletDashboardProps {
  familyId: string;
  onWalletSelect: (wallet: SharedWallet) => void;
  onCreateWallet: () => void;
}

export const SharedWalletDashboard: React.FC<SharedWalletDashboardProps> = ({
  familyId,
  onWalletSelect,
  onCreateWallet,
}) => {
  const { t } = useI18n();
  const dispatch = useDispatch<AppDispatch>();
  const { wallets, isLoadingWallets, error } = useSelector(
    (state: RootState) => state.sharedWallet
  );
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadWallets();
  }, [familyId]);

  const loadWallets = async () => {
    try {
      await dispatch(fetchSharedWallets(familyId) as any).unwrap();
    } catch (error) {
      console.error('Failed to load shared wallets:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadWallets();
    setRefreshing(false);
  };

  const handleWalletPress = async (wallet: SharedWallet) => {
    try {
      dispatch(setCurrentWallet(wallet));
      // Load analytics for the selected wallet
      await dispatch(fetchWalletAnalytics({ familyId, walletId: wallet.id }) as any);
      onWalletSelect(wallet);
    } catch (error) {
      console.error('Failed to select wallet:', error);
      Alert.alert(
        t('common:errors.error', 'Error'),
        t('budget:sharedWallet.dashboard.errors.loadFailed', 'Failed to load wallet details. Please try again.')
      );
    }
  };

  const getWalletHealthColor = (wallet: SharedWallet) => {
    if (wallet.balance < 0) return '#ef4444';
    if (wallet.balance === 0) return '#f59e0b';
    return '#10b981';
  };

  const getWalletHealthStatus = (wallet: SharedWallet) => {
    if (wallet.balance < 0) return t('budget:sharedWallet.dashboard.status.overdrawn', 'Overdrawn');
    if (wallet.balance === 0) return t('budget:sharedWallet.dashboard.status.empty', 'Empty');
    if (wallet.balance < 100) return t('budget:sharedWallet.dashboard.status.low', 'Low');
    return t('budget:sharedWallet.dashboard.status.healthy', 'Healthy');
  };

  const renderWalletCard = (wallet: SharedWallet) => {
    const healthColor = getWalletHealthColor(wallet);
    const healthStatus = getWalletHealthStatus(wallet);
    const activeParticipants = wallet.participants.filter(p => p.totalContributed > 0).length;

    return (
      <TouchableOpacity
        key={wallet.id}
        style={[styles.walletCard, { borderLeftColor: healthColor }]}
        onPress={() => handleWalletPress(wallet)}
        activeOpacity={0.7}
      >
        <View style={styles.walletHeader}>
          <View style={styles.walletInfo}>
            <Text style={styles.walletName}>{wallet.name}</Text>
            {wallet.description && (
              <Text style={styles.walletDescription}>{wallet.description}</Text>
            )}
          </View>
          <View style={styles.walletStatus}>
            <Text style={[styles.statusText, { color: healthColor }]}>
              {healthStatus}
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#6b7280" />
          </View>
        </View>

        <View style={styles.walletStats}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{t('budget:sharedWallet.dashboard.labels.balance', 'Balance')}</Text>
            <Text style={[styles.statValue, { color: healthColor }]}>
              {SharedWalletService.formatCurrency(wallet.balance, wallet.currency)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{t('budget:sharedWallet.dashboard.labels.participants', 'Participants')}</Text>
            <Text style={styles.statValue}>
              {activeParticipants}/{wallet.participants.length}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{t('budget:sharedWallet.dashboard.labels.rules', 'Rules')}</Text>
            <Text style={styles.statValue}>
              {wallet.rules.filter(r => r.active).length}
            </Text>
          </View>
        </View>

        <View style={styles.participantsList}>
          {wallet.participants.slice(0, 3).map((participant, index) => (
            <View key={participant.userId} style={styles.participantItem}>
              <View style={styles.participantAvatar}>
                <Text style={styles.participantInitial}>
                  {participant.userName.charAt(0).toUpperCase()}
                </Text>
              </View>
              {index < 2 && wallet.participants.length > index + 1 && (
                <View style={styles.participantSeparator} />
              )}
            </View>
          ))}
          {wallet.participants.length > 3 && (
            <View style={styles.moreParticipants}>
              <Text style={styles.moreParticipantsText}>
                +{wallet.participants.length - 3}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color="#ef4444" />
        <Text style={styles.errorTitle}>{t('budget:sharedWallet.dashboard.errors.loadWalletsFailed', 'Failed to Load Wallets')}</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadWallets}>
          <Text style={styles.retryButtonText}>{t('budget:sharedWallet.dashboard.buttons.tryAgain', 'Try Again')}</Text>
        </TouchableOpacity>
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
      <View style={styles.header}>
        <Text style={styles.title}>{t('budget:sharedWallet.dashboard.title', 'Shared Wallets')}</Text>
        <TouchableOpacity style={styles.createButton} onPress={onCreateWallet}>
          <Ionicons name="add" size={24} color="#ffffff" />
          <Text style={styles.createButtonText}>{t('budget:sharedWallet.dashboard.buttons.createWallet', 'Create Wallet')}</Text>
        </TouchableOpacity>
      </View>

      {isLoadingWallets && wallets.length === 0 ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t('budget:sharedWallet.dashboard.loading', 'Loading shared wallets...')}</Text>
        </View>
      ) : wallets.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="wallet-outline" size={64} color="#9ca3af" />
          <Text style={styles.emptyTitle}>{t('budget:sharedWallet.dashboard.emptyState.title', 'No Shared Wallets')}</Text>
          <Text style={styles.emptyMessage}>
            {t('budget:sharedWallet.dashboard.emptyState.message', 'Create your first shared wallet to start managing family finances together.')}
          </Text>
          <TouchableOpacity style={styles.createFirstButton} onPress={onCreateWallet}>
            <Text style={styles.createFirstButtonText}>{t('budget:sharedWallet.dashboard.buttons.createFirstWallet', 'Create Your First Wallet')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.walletsList}>
          {wallets.map(renderWalletCard)}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    marginLeft: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  createFirstButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createFirstButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  walletsList: {
    padding: 16,
  },
  walletCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  walletInfo: {
    flex: 1,
  },
  walletName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  walletDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  walletStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  walletStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  participantsList: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  participantAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  participantInitial: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  participantSeparator: {
    width: 8,
  },
  moreParticipants: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  moreParticipantsText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
});