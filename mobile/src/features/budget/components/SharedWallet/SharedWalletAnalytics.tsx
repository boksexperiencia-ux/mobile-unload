import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { RootState, AppDispatch } from '../../../../store';
import { fetchWalletAnalytics } from '../../store/sharedWalletSlice';
import { WalletAnalytics, SharedWallet } from '../../types/sharedWallet';
import { SharedWalletService } from '../../services/sharedWalletService';

interface SharedWalletAnalyticsProps {
  familyId: string;
  wallet: SharedWallet;
  onClose: () => void;
}

const { width: screenWidth } = Dimensions.get('window');

export const SharedWalletAnalytics: React.FC<SharedWalletAnalyticsProps> = ({
  familyId,
  wallet,
  onClose,
}) => {
  const { t } = useI18n();
  const dispatch = useDispatch<AppDispatch>();
  const { analytics, isLoadingAnalytics } = useSelector(
    (state: RootState) => state.sharedWallet
  );

  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, [familyId, wallet.id, selectedPeriod]);

  const loadAnalytics = async () => {
    try {
      await dispatch(
        fetchWalletAnalytics({
          familyId,
          walletId: wallet.id,
          period: selectedPeriod,
        }) as any
      ).unwrap();
    } catch (error) {
      console.error('Failed to load wallet analytics:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const renderPeriodSelector = () => (
    <View style={styles.periodSelector}>
      {(['week', 'month', 'quarter', 'year'] as const).map(period => (
        <TouchableOpacity
          key={period}
          style={[
            styles.periodButton,
            selectedPeriod === period && styles.periodButtonActive,
          ]}
          onPress={() => setSelectedPeriod(period)}
        >
          <Text
            style={[
              styles.periodButtonText,
              selectedPeriod === period && styles.periodButtonTextActive,
            ]}
          >
            {t(`budget:sharedWallet.analyticsView.periods.${period}`)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverviewCards = () => {
    if (!analytics) return null;

    const walletHealth = SharedWalletService.calculateWalletHealth(wallet, analytics);
    const healthColor = getHealthColor(walletHealth.score);

    return (
      <View style={styles.overviewCards}>
        <View style={styles.overviewCard}>
          <Text style={styles.cardTitle}>{t('budget:sharedWallet.analyticsView.overview.totalIncome')}</Text>
          <Text style={[styles.cardValue, { color: '#10b981' }]}>
            {SharedWalletService.formatCurrency(analytics.totalIncome, wallet.currency)}
          </Text>
        </View>

        <View style={styles.overviewCard}>
          <Text style={styles.cardTitle}>{t('budget:sharedWallet.analyticsView.overview.totalExpenses')}</Text>
          <Text style={[styles.cardValue, { color: '#ef4444' }]}>
            {SharedWalletService.formatCurrency(analytics.totalExpenses, wallet.currency)}
          </Text>
        </View>

        <View style={styles.overviewCard}>
          <Text style={styles.cardTitle}>{t('budget:sharedWallet.analyticsView.overview.currentBalance')}</Text>
          <Text
            style={[
              styles.cardValue,
              { color: analytics.balance >= 0 ? '#10b981' : '#ef4444' },
            ]}
          >
            {SharedWalletService.formatCurrency(analytics.balance, wallet.currency)}
          </Text>
        </View>

        <View style={styles.overviewCard}>
          <Text style={styles.cardTitle}>{t('budget:sharedWallet.analyticsView.overview.savingsRate')}</Text>
          <Text style={[styles.cardValue, { color: healthColor }]}>
            {analytics.savingsRate.toFixed(1)}%
          </Text>
        </View>
      </View>
    );
  };

  const renderWalletHealth = () => {
    if (!analytics) return null;

    const walletHealth = SharedWalletService.calculateWalletHealth(wallet, analytics);
    const healthColor = getHealthColor(walletHealth.score);

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('budget:sharedWallet.analyticsView.health.title')}</Text>
        <View style={styles.healthCard}>
          <View style={styles.healthScore}>
            <View style={[styles.healthCircle, { borderColor: healthColor }]}>
              <Text style={[styles.healthScoreText, { color: healthColor }]}>
                {walletHealth.score}
              </Text>
            </View>
            <Text style={[styles.healthStatus, { color: healthColor }]}>
              {walletHealth.status.toUpperCase()}
            </Text>
          </View>
          <View style={styles.healthFactors}>
            <Text style={styles.healthFactorsTitle}>{t('budget:sharedWallet.analyticsView.health.keyFactors')}</Text>
            {walletHealth.factors.map((factor, index) => (
              <View key={index} style={styles.healthFactor}>
                <Ionicons name="checkmark-circle" size={16} color={healthColor} />
                <Text style={styles.healthFactorText}>{factor}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  const renderContributionsByUser = () => {
    if (!analytics || analytics.contributionsByUser.length === 0) return null;

    const maxContribution = Math.max(...analytics.contributionsByUser.map((c: any) => c.totalContributed));

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('budget:sharedWallet.analyticsView.contributions.title')}</Text>
        <View style={styles.contributionsChart}>
          {analytics.contributionsByUser.map((contribution: any) => (
            <View key={contribution.userId} style={styles.contributionItem}>
              <View style={styles.contributionInfo}>
                <Text style={styles.contributionName}>{contribution.userName}</Text>
                <Text style={styles.contributionAmount}>
                  {SharedWalletService.formatCurrency(contribution.totalContributed, wallet.currency)}
                </Text>
              </View>
              <View style={styles.contributionBar}>
                <View
                  style={[
                    styles.contributionBarFill,
                    {
                      width: `${(contribution.totalContributed / maxContribution) * 100}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.contributionPercentage}>
                {contribution.percentage.toFixed(1)}%
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderExpensesByCategory = () => {
    if (!analytics || analytics.expensesByCategory.length === 0) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('budget:sharedWallet.analyticsView.expensesByCategory.title')}</Text>
        <View style={styles.categoriesChart}>
          {analytics.expensesByCategory.slice(0, 5).map((category: any, index: number) => (
            <View key={category.category} style={styles.categoryItem}>
              <View style={styles.categoryInfo}>
                <View style={[styles.categoryColor, { backgroundColor: `hsl(${index * 60}, 70%, 50%)` }]} />
                <Text style={styles.categoryName}>{category.category}</Text>
              </View>
              <View style={styles.categoryStats}>
                <Text style={styles.categoryAmount}>
                  {SharedWalletService.formatCurrency(category.amount, wallet.currency)}
                </Text>
                <Text style={styles.categoryPercentage}>
                  {category.percentage.toFixed(1)}%
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderExpensesByUser = () => {
    if (!analytics || analytics.expensesByUser.length === 0) return null;

    const maxExpense = Math.max(...analytics.expensesByUser.map((e: any) => e.totalSpent));

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('budget:sharedWallet.analyticsView.expensesByUser.title')}</Text>
        <View style={styles.expensesChart}>
          {analytics.expensesByUser.map((expense: any) => (
            <View key={expense.userId} style={styles.expenseItem}>
              <View style={styles.expenseInfo}>
                <Text style={styles.expenseName}>{expense.userName}</Text>
                <Text style={styles.expenseAmount}>
                  {SharedWalletService.formatCurrency(expense.totalSpent, wallet.currency)}
                </Text>
              </View>
              <View style={styles.expenseBar}>
                <View
                  style={[
                    styles.expenseBarFill,
                    {
                      width: `${(expense.totalSpent / maxExpense) * 100}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.expensePercentage}>
                {expense.percentage.toFixed(1)}%
              </Text>
              <Text style={styles.expenseTransactions}>
                {t('budget:sharedWallet.analyticsView.expensesByUser.transactions', { count: expense.transactionCount })}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderTrends = () => {
    if (!analytics || analytics.trends.length === 0) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('budget:sharedWallet.analyticsView.trends.title')}</Text>
        <View style={styles.trendsChart}>
          {analytics.trends.map((trend: any, index: number) => (
            <View key={index} style={styles.trendItem}>
              <Text style={styles.trendPeriod}>{trend.period}</Text>
              <View style={styles.trendStats}>
                <View style={styles.trendStat}>
                  <Text style={styles.trendLabel}>{t('budget:sharedWallet.analyticsView.trends.income')}</Text>
                  <Text style={[styles.trendValue, { color: '#10b981' }]}>
                    {SharedWalletService.formatCurrency(trend.income, wallet.currency)}
                  </Text>
                </View>
                <View style={styles.trendStat}>
                  <Text style={styles.trendLabel}>{t('budget:sharedWallet.analyticsView.trends.expenses')}</Text>
                  <Text style={[styles.trendValue, { color: '#ef4444' }]}>
                    {SharedWalletService.formatCurrency(trend.expenses, wallet.currency)}
                  </Text>
                </View>
                <View style={styles.trendStat}>
                  <Text style={styles.trendLabel}>{t('budget:sharedWallet.analyticsView.trends.balance')}</Text>
                  <Text
                    style={[
                      styles.trendValue,
                      { color: trend.balance >= 0 ? '#10b981' : '#ef4444' },
                    ]}
                  >
                    {SharedWalletService.formatCurrency(trend.balance, wallet.currency)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
        <Text style={styles.title}>{t('budget:sharedWallet.analyticsView.title', { walletName: wallet.name })}</Text>
        <View style={styles.placeholder} />
      </View>

      {renderPeriodSelector()}

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {isLoadingAnalytics ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>{t('budget:sharedWallet.analyticsView.loading')}</Text>
          </View>
        ) : analytics ? (
          <>
            {renderOverviewCards()}
            {renderWalletHealth()}
            {renderContributionsByUser()}
            {renderExpensesByCategory()}
            {renderExpensesByUser()}
            {renderTrends()}
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="analytics-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyTitle}>{t('budget:sharedWallet.analyticsView.emptyState.title')}</Text>
            <Text style={styles.emptyMessage}>
              {t('budget:sharedWallet.analyticsView.emptyState.message')}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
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
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  placeholder: {
    width: 32,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginHorizontal: 2,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#3b82f6',
  },
  periodButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
  },
  periodButtonTextActive: {
    color: '#ffffff',
  },
  content: {
    flex: 1,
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
  },
  overviewCards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
  },
  overviewCard: {
    width: (screenWidth - 48) / 2,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    margin: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  healthCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  healthScore: {
    alignItems: 'center',
    marginRight: 20,
  },
  healthCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  healthScoreText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  healthStatus: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  healthFactors: {
    flex: 1,
  },
  healthFactorsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  healthFactor: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  healthFactorText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 8,
  },
  contributionsChart: {
    marginTop: 8,
  },
  contributionItem: {
    marginBottom: 16,
  },
  contributionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  contributionName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  contributionAmount: {
    fontSize: 14,
    color: '#6b7280',
  },
  contributionBar: {
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    marginBottom: 4,
  },
  contributionBarFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 4,
  },
  contributionPercentage: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
  },
  categoriesChart: {
    marginTop: 8,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  categoryName: {
    fontSize: 14,
    color: '#111827',
    flex: 1,
  },
  categoryStats: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  categoryPercentage: {
    fontSize: 12,
    color: '#6b7280',
  },
  expensesChart: {
    marginTop: 8,
  },
  expenseItem: {
    marginBottom: 16,
  },
  expenseInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  expenseName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  expenseAmount: {
    fontSize: 14,
    color: '#6b7280',
  },
  expenseBar: {
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    marginBottom: 4,
  },
  expenseBarFill: {
    height: '100%',
    backgroundColor: '#ef4444',
    borderRadius: 4,
  },
  expensePercentage: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
    marginBottom: 2,
  },
  expenseTransactions: {
    fontSize: 10,
    color: '#9ca3af',
    textAlign: 'right',
  },
  trendsChart: {
    marginTop: 8,
  },
  trendItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  trendPeriod: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  trendStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trendStat: {
    alignItems: 'center',
  },
  trendLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  trendValue: {
    fontSize: 14,
    fontWeight: '600',
  },
});