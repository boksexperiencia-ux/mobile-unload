import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Calendar,
  ChevronLeft,
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@/utils/navigation';
import { LinearGradient } from 'expo-linear-gradient';
import { useI18n } from '@/i18n/hooks';
import { fetchRenewals } from '../services/renewalService';
import {
  getAggregatedBudgetImpact,
  analyzeBudgetHealth,
  projectBudgetForMonths,
  type AggregatedBudgetImpact,
} from '../services/renewalBudgetService';
import type { Renewal } from '../types/renewal';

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

export default function RenewalBudgetScreen(): React.ReactElement {
  const navigation = useNavigation();
  const { t } = useI18n();
  const [renewals, setRenewals] = useState<Renewal[]>([]);
  const [impact, setImpact] = useState<AggregatedBudgetImpact | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [projections, setProjections] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setIsLoading(true);
      const result = await fetchRenewals();
      if (result.success && result.data) {
        setRenewals(result.data);

        // Load budget impact
        const budgetImpactResult = await getAggregatedBudgetImpact(result.data);
        if (budgetImpactResult.success && budgetImpactResult.data) {
          setImpact(budgetImpactResult.data);
        }

        // Load health recommendations
        const healthResult = await analyzeBudgetHealth(result.data);
        if (healthResult.success && healthResult.data) {
          setRecommendations(healthResult.data.recommendations);
        }

        // Load projections for next 6 months
        const projectionsData: number[] = [];
        for (let i = 1; i <= 6; i++) {
          const projResult = await projectBudgetForMonths(i, result.data);
          if (projResult.success && projResult.data !== undefined) {
            projectionsData.push(projResult.data);
          }
        }
        setProjections(projectionsData);
      }
    } catch (error) {
      console.error('Failed to load budget data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (!impact) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>{t('budget:renewalBudget.noDataAvailable')}</Text>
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
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{t('budget:renewalBudget.title')}</Text>
            <Text style={styles.headerSubtitle}>{t('budget:renewalBudget.subtitle')}</Text>
          </View>
          <View style={styles.headerPlaceholder} />
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Monthly & Annual Summary */}
        <View style={styles.summaryContainer}>
          <View
            style={[styles.summaryCard, { borderLeftColor: colors.primary }]}
          >
            <View style={styles.summaryIcon}>
              <TrendingUp size={20} color={colors.primary} />
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryLabel}>{t('budget:renewalBudget.monthly')}</Text>
              <Text style={styles.summaryValue}>
                ${impact.totalMonthlyAmount.toFixed(2)}
              </Text>
            </View>
          </View>

          <View
            style={[styles.summaryCard, { borderLeftColor: colors.secondary }]}
          >
            <View style={styles.summaryIcon}>
              <Calendar size={20} color={colors.secondary} />
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryLabel}>{t('budget:renewalBudget.annual')}</Text>
              <Text style={styles.summaryValue}>
                ${impact.totalAnnualAmount.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Unpaid */}
        {impact.unpaidCount > 0 && (
          <View
            style={[
              styles.section,
              { backgroundColor: 'rgba(239, 68, 68, 0.1)' },
            ]}
          >
            <View style={styles.unpaidHeader}>
              <AlertTriangle size={20} color={colors.danger} />
              <View style={styles.unpaidContent}>
                <Text style={styles.unpaidTitle}>{t('budget:renewalBudget.pendingPayments')}</Text>
                <Text style={styles.unpaidAmount}>
                  {t('budget:renewalBudget.renewals', { count: impact.unpaidCount })} • $
                  {impact.unpaidAmount.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Category Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('budget:renewalBudget.byCategory')}</Text>
          <View style={styles.categoryList}>
            {Object.entries(impact.byCategory)
              .sort((a, b) => b[1] - a[1])
              .map(([category, amount]) => (
                <View key={category} style={styles.categoryItem}>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>{category}</Text>
                    <View style={styles.categoryBar}>
                      <View
                        style={[
                          styles.categoryBarFill,
                          {
                            width: `${(amount / impact.totalMonthlyAmount) * 100}%`,
                            backgroundColor: colors.primary,
                          },
                        ]}
                      />
                    </View>
                  </View>
                  <Text style={styles.categoryAmount}>
                    ${amount.toFixed(2)}
                  </Text>
                </View>
              ))}
          </View>
        </View>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('budget:renewalBudget.recommendations')}</Text>
            <View style={styles.recommendationsList}>
              {recommendations.map((rec: any, idx: number) => (
                <View key={idx} style={styles.recommendationItem}>
                  {rec.type === 'success' ? (
                    <CheckCircle size={20} color={colors.success} />
                  ) : rec.type === 'warning' ? (
                    <AlertTriangle size={20} color={colors.warning} />
                  ) : (
                    <TrendingUp size={20} color={colors.primary} />
                  )}
                  <View style={styles.recommendationContent}>
                    <Text style={styles.recommendationTitle}>{rec.title}</Text>
                    <Text style={styles.recommendationText}>{rec.message}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* 6-Month Projection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('budget:renewalBudget.sixMonthProjection')}</Text>
          <View style={styles.projectionList}>
            {projections.map((proj: any) => (
              <View key={proj.month} style={styles.projectionItem}>
                <View style={styles.projectionInfo}>
                  <Text style={styles.projectionMonth}>{proj.month}</Text>
                  <Text style={styles.projectionCount}>
                    {t('budget:renewalBudget.renewals', { count: proj.renewalCount })}
                  </Text>
                </View>
                <Text style={styles.projectionAmount}>
                  ${proj.projectedAmount.toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Upcoming This Month */}
        {impact.upcomingThisMonth.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('budget:renewalBudget.thisMonth')}</Text>
            <View style={styles.upcomingList}>
              {impact.upcomingThisMonth.map((item: any) => (
                <View key={item.renewalId} style={styles.upcomingItem}>
                  <View style={styles.upcomingInfo}>
                    <Text style={styles.upcomingTitle}>{item.title}</Text>
                    <Text style={styles.upcomingCategory}>{item.category}</Text>
                  </View>
                  <View style={styles.upcomingRight}>
                    <Text style={styles.upcomingAmount}>
                      ${item.monthlyAmount.toFixed(2)}
                    </Text>
                    <Text style={styles.upcomingDate}>
                      {new Date(item.nextDueDate).toLocaleDateString('es-ES')}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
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
  headerPlaceholder: {
    width: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderLeftWidth: 4,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryContent: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  categoryList: {
    gap: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  categoryBar: {
    height: 6,
    backgroundColor: colors.background,
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  categoryAmount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.text,
    minWidth: 80,
    textAlign: 'right',
  },
  recommendationsList: {
    gap: 8,
  },
  recommendationItem: {
    flexDirection: 'row',
    gap: 10,
    padding: 10,
    backgroundColor: colors.background,
    borderRadius: 8,
    alignItems: 'flex-start',
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 2,
  },
  recommendationText: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  projectionList: {
    gap: 8,
  },
  projectionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  projectionInfo: {
    flex: 1,
  },
  projectionMonth: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  projectionCount: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  projectionAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.text,
  },
  upcomingList: {
    gap: 8,
  },
  upcomingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
  },
  upcomingInfo: {
    flex: 1,
  },
  upcomingTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  upcomingCategory: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  upcomingRight: {
    alignItems: 'flex-end',
  },
  upcomingAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 2,
  },
  upcomingDate: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  unpaidHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  unpaidContent: {
    flex: 1,
  },
  unpaidTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.danger,
    marginBottom: 2,
  },
  unpaidAmount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  errorText: {
    color: colors.text,
    textAlign: 'center',
    fontSize: 16,
  },
});
