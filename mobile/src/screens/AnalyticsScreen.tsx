import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAnalytics } from '../hooks/useAnalytics';
import { useTheme } from '../../app/contexts/ThemeContext';
import { useI18n } from '../i18n/hooks';

const { width } = Dimensions.get('window');

interface AnalyticsScreenProps {
  navigation: any;
}

const AnalyticsScreen: React.FC<AnalyticsScreenProps> = () => {
  const themeContext = useTheme();
  const { t } = useI18n();

  // Fallback colors in case theme is missing or incomplete
  const defaultColors = {
    primary: '#8B5CF6',
    secondary: '#F1F5F9',
    background: '#FFFFFF',
    surface: '#FFFFFF',
    text: '#0F172A',
    textSecondary: '#64748B',
    success: '#10B981',
    destructive: '#EF4444',
  };

  const colors = themeContext?.colors || defaultColors;
  const {
    analyticsSummary,
    crashReports,
    performanceSummary,
    feedbackAnalytics,
    abTestingSummary,
    featureUsageStats,
    getUsageInsights,
    submitRating,
    submitBugReport,
    getVariant,
    isInTest,
  } = useAnalytics();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'performance' | 'feedback' | 'abtesting' | 'features'>('overview');
  const [usageInsights, setUsageInsights] = useState(getUsageInsights());

  useEffect(() => {
    // Update insights periodically
    const interval = setInterval(() => {
      setUsageInsights(getUsageInsights());
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [getUsageInsights]);

  const onRefresh = async () => {
    setRefreshing(true);
    // Refresh data
    setUsageInsights(getUsageInsights());
    setRefreshing(false);
  };

  const handleTestFeedback = async () => {
    try {
      await submitRating(5, 'analytics', 'Great analytics dashboard!');
      Alert.alert(t('common:success'), t('analytics:alerts.feedbackSuccess'));
    } catch (error) {
      Alert.alert(t('common:error'), t('analytics:alerts.feedbackError'));
    }
  };

  const handleTestBugReport = async () => {
    try {
      await submitBugReport(
        'Test Bug Report',
        'This is a test bug report from the analytics screen',
        ['Open analytics screen', 'Tap test bug report', 'See this report'],
        'Should submit successfully',
        'Actually submits successfully (this is expected)',
      );
      Alert.alert(t('common:success'), t('analytics:alerts.bugReportSuccess'));
    } catch (error) {
      Alert.alert(t('common:error'), t('analytics:alerts.bugReportError'));
    }
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('analytics:overview.title')}</Text>

      {/* Analytics Summary */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:overview.analyticsCard.title')}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {analyticsSummary?.queuedEvents || 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:overview.analyticsCard.queuedEvents')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {analyticsSummary?.isEnabled ? t('analytics:overview.analyticsCard.on') : t('analytics:overview.analyticsCard.off')}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:overview.analyticsCard.status')}</Text>
          </View>
        </View>
      </View>

      {/* Crash Reports */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:overview.crashCard.title')}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: crashReports.length > 0 ? colors.destructive : colors.success }]}>
              {crashReports.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:overview.crashCard.totalReports')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {crashReports.filter(r => !r.extra.sent).length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:overview.crashCard.pending')}</Text>
          </View>
        </View>
      </View>

      {/* Feature Usage */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:overview.featureCard.title')}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {featureUsageStats.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:overview.featureCard.featuresTracked')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {usageInsights.filter(i => i.severity === 'critical').length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:overview.featureCard.criticalInsights')}</Text>
          </View>
        </View>
      </View>

      {/* Test Actions */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:overview.testCard.title')}</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: colors.primary }]}
            onPress={handleTestFeedback}
          >
            <Text style={[styles.testButtonText, { color: colors.background }]}>{t('analytics:overview.testCard.testFeedback')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: colors.secondary }]}
            onPress={handleTestBugReport}
          >
            <Text style={[styles.testButtonText, { color: colors.background }]}>{t('analytics:overview.testCard.testBugReport')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderPerformanceTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('analytics:performance.title')}</Text>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:performance.summary.title')}</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {performanceSummary?.totalMetrics || 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:performance.summary.totalMetrics')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {performanceSummary?.screenMetrics || 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:performance.summary.screenMetrics')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {performanceSummary?.averageScreenLoadTime || 0}ms
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:performance.summary.avgLoadTime')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {performanceSummary?.averageAPIResponseTime || 0}ms
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:performance.summary.avgApiTime')}</Text>
          </View>
        </View>
      </View>

      {performanceSummary?.memoryUsage && (
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:performance.memory.title')}</Text>
          <Text style={[styles.statValue, { color: colors.primary }]}>
            {Math.round(performanceSummary.memoryUsage / 1024 / 1024)}MB
          </Text>
        </View>
      )}
    </View>
  );

  const renderFeedbackTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('analytics:feedback.title')}</Text>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:feedback.analytics.title')}</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {feedbackAnalytics?.totalSubmissions || 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:feedback.analytics.totalSubmissions')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {feedbackAnalytics?.averageRating || 0}★
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:feedback.analytics.averageRating')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {feedbackAnalytics?.responseRate || 0}%
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:feedback.analytics.responseRate')}</Text>
          </View>
        </View>
      </View>

      {feedbackAnalytics?.topCategories && feedbackAnalytics.topCategories.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:feedback.topCategories.title')}</Text>
          {feedbackAnalytics.topCategories.slice(0, 5).map((category: any, index: number) => (
            <View key={category.category} style={styles.categoryItem}>
              <Text style={[styles.categoryName, { color: colors.text }]}>
                {index + 1}. {category.category}
              </Text>
              <Text style={[styles.categoryCount, { color: colors.textSecondary }]}>
                {category.count} {t('analytics:feedback.topCategories.submissions')}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const renderABTestingTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('analytics:abTesting.title')}</Text>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:abTesting.summary.title')}</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {abTestingSummary?.activeTests || 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:abTesting.summary.activeTests')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {abTestingSummary?.userAssignments || 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:abTesting.summary.userAssignments')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {abTestingSummary?.totalParticipants || 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('analytics:abTesting.summary.totalParticipants')}</Text>
          </View>
        </View>
      </View>

      {/* Test Examples */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:abTesting.assignments.title')}</Text>

        <View style={styles.testAssignment}>
          <Text style={[styles.testName, { color: colors.text }]}>{t('analytics:abTesting.assignments.homeDashboardLayout')}</Text>
          <Text style={[styles.testVariant, { color: colors.textSecondary }]}>
            {t('analytics:abTesting.assignments.variant')}: {getVariant('home_dashboard_layout') || t('analytics:abTesting.assignments.notAssigned')}
          </Text>
          <Text style={[styles.testStatus, { color: isInTest('home_dashboard_layout') ? colors.success : colors.textSecondary }]}>
            {t('analytics:abTesting.assignments.status')}: {isInTest('home_dashboard_layout') ? t('analytics:abTesting.assignments.participating') : t('analytics:abTesting.assignments.notParticipating')}
          </Text>
        </View>

        <View style={styles.testAssignment}>
          <Text style={[styles.testName, { color: colors.text }]}>{t('analytics:abTesting.assignments.onboardingFlow')}</Text>
          <Text style={[styles.testVariant, { color: colors.textSecondary }]}>
            {t('analytics:abTesting.assignments.variant')}: {getVariant('onboarding_flow') || t('analytics:abTesting.assignments.notAssigned')}
          </Text>
          <Text style={[styles.testStatus, { color: isInTest('onboarding_flow') ? colors.success : colors.textSecondary }]}>
            {t('analytics:abTesting.assignments.status')}: {isInTest('onboarding_flow') ? t('analytics:abTesting.assignments.participating') : t('analytics:abTesting.assignments.notParticipating')}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderFeaturesTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('analytics:features.title')}</Text>

      {/* Top Features */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:features.mostUsed.title')}</Text>
        {featureUsageStats.slice(0, 5).map((feature, index) => (
          <View key={feature.featureId} style={styles.featureItem}>
            <View style={styles.featureInfo}>
              <Text style={[styles.featureName, { color: colors.text }]}>
                {index + 1}. {feature.featureName}
              </Text>
              <Text style={[styles.featureCategory, { color: colors.textSecondary }]}>
                {feature.category}
              </Text>
            </View>
            <View style={styles.featureStats}>
              <Text style={[styles.featureUsage, { color: colors.primary }]}>
                {feature.usageCount} {t('analytics:features.mostUsed.uses')}
              </Text>
              <Text style={[styles.featureUsers, { color: colors.textSecondary }]}>
                {feature.uniqueUsers.size} {t('analytics:features.mostUsed.users')}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Usage Insights */}
      {usageInsights.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{t('analytics:features.insights.title')}</Text>
          {usageInsights.slice(0, 3).map((insight) => (
            <View key={`${insight.featureId}-${insight.timestamp}`} style={styles.insightItem}>
              <View style={styles.insightHeader}>
                <Text style={[styles.insightTitle, { color: colors.text }]}>
                  {insight.title}
                </Text>
                <View style={[
                  styles.severityBadge,
                  { backgroundColor: getSeverityColor(insight.severity, colors) }
                ]}>
                  <Text style={[styles.severityText, { color: colors.background }]}>
                    {t(`analytics:features.insights.severity.${insight.severity}`)}
                  </Text>
                </View>
              </View>
              <Text style={[styles.insightDescription, { color: colors.textSecondary }]}>
                {insight.description}
              </Text>
              <Text style={[styles.insightRecommendation, { color: colors.primary }]}>
                💡 {insight.recommendation}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const getSeverityColor = (severity: string, themeColors: any) => {
    switch (severity) {
      case 'critical': return themeColors.destructive;
      case 'high': return '#FF6B35';
      case 'medium': return '#FFA500';
      case 'low': return themeColors.success;
      default: return themeColors.textSecondary;
    }
  };

  const renderTabContent = () => {
    switch (selectedTab) {
      case 'overview': return renderOverviewTab();
      case 'performance': return renderPerformanceTab();
      case 'feedback': return renderFeedbackTab();
      case 'abtesting': return renderABTestingTab();
      case 'features': return renderFeaturesTab();
      default: return renderOverviewTab();
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{t('analytics:header.title')}</Text>
      </View>

      {/* Tab Navigation */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.tabBar, { backgroundColor: colors.surface }]}
        contentContainerStyle={styles.tabBarContent}
      >
        {[
          { key: 'overview', label: t('analytics:tabs.overview') },
          { key: 'performance', label: t('analytics:tabs.performance') },
          { key: 'feedback', label: t('analytics:tabs.feedback') },
          { key: 'abtesting', label: t('analytics:tabs.abTesting') },
          { key: 'features', label: t('analytics:tabs.features') },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              selectedTab === tab.key && { backgroundColor: colors.primary }
            ]}
            onPress={() => setSelectedTab(tab.key as any)}
          >
            <Text style={[
              styles.tabText,
              { color: selectedTab === tab.key ? colors.background : colors.text }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tab Content */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {renderTabContent()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  tabBar: {
    maxHeight: 50,
  },
  tabBarContent: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    minWidth: width * 0.2,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  testButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  testButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
  },
  categoryCount: {
    fontSize: 12,
  },
  testAssignment: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  testName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  testVariant: {
    fontSize: 12,
    marginBottom: 2,
  },
  testStatus: {
    fontSize: 12,
    fontWeight: '500',
  },
  featureItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  featureInfo: {
    flex: 1,
  },
  featureName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  featureCategory: {
    fontSize: 12,
  },
  featureStats: {
    alignItems: 'flex-end',
  },
  featureUsage: {
    fontSize: 14,
    fontWeight: '600',
  },
  featureUsers: {
    fontSize: 12,
  },
  insightItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  insightDescription: {
    fontSize: 12,
    marginBottom: 4,
  },
  insightRecommendation: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default AnalyticsScreen;