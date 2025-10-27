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
import { useTheme } from '../contexts/ThemeContext';

const { width } = Dimensions.get('window');

interface AnalyticsScreenProps {
  navigation: any;
}

const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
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
      Alert.alert('Success', 'Test feedback submitted successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to submit test feedback');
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
      Alert.alert('Success', 'Test bug report submitted successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to submit test bug report');
    }
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>Analytics Overview</Text>
      
      {/* Analytics Summary */}
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Analytics Summary</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {analyticsSummary?.queuedEvents || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Queued Events</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {analyticsSummary?.isEnabled ? 'ON' : 'OFF'}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Status</Text>
          </View>
        </View>
      </View>

      {/* Crash Reports */}
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Crash Reports</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: crashReports.length > 0 ? theme.error : theme.success }]}>
              {crashReports.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Reports</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {crashReports.filter(r => !r.extra.sent).length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Pending</Text>
          </View>
        </View>
      </View>

      {/* Feature Usage */}
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Feature Usage</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {featureUsageStats.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Features Tracked</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {usageInsights.filter(i => i.severity === 'critical').length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Critical Insights</Text>
          </View>
        </View>
      </View>

      {/* Test Actions */}
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Test Analytics</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: theme.primary }]}
            onPress={handleTestFeedback}
          >
            <Text style={[styles.testButtonText, { color: theme.background }]}>Test Feedback</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: theme.secondary }]}
            onPress={handleTestBugReport}
          >
            <Text style={[styles.testButtonText, { color: theme.background }]}>Test Bug Report</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderPerformanceTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>Performance Monitoring</Text>
      
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Performance Summary</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {performanceSummary?.totalMetrics || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Metrics</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {performanceSummary?.screenMetrics || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Screen Metrics</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {performanceSummary?.averageScreenLoadTime || 0}ms
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Avg Load Time</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {performanceSummary?.averageAPIResponseTime || 0}ms
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Avg API Time</Text>
          </View>
        </View>
      </View>

      {performanceSummary?.memoryUsage && (
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Memory Usage</Text>
          <Text style={[styles.statValue, { color: theme.primary }]}>
            {Math.round(performanceSummary.memoryUsage / 1024 / 1024)}MB
          </Text>
        </View>
      )}
    </View>
  );

  const renderFeedbackTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>User Feedback</Text>
      
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Feedback Analytics</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {feedbackAnalytics?.totalSubmissions || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Submissions</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {feedbackAnalytics?.averageRating || 0}★
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Average Rating</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {feedbackAnalytics?.responseRate || 0}%
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Response Rate</Text>
          </View>
        </View>
      </View>

      {feedbackAnalytics?.topCategories && feedbackAnalytics.topCategories.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Top Categories</Text>
          {feedbackAnalytics.topCategories.slice(0, 5).map((category: any, index: number) => (
            <View key={category.category} style={styles.categoryItem}>
              <Text style={[styles.categoryName, { color: theme.text }]}>
                {index + 1}. {category.category}
              </Text>
              <Text style={[styles.categoryCount, { color: theme.textSecondary }]}>
                {category.count} submissions
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const renderABTestingTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>A/B Testing</Text>
      
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>A/B Testing Summary</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {abTestingSummary?.activeTests || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Active Tests</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {abTestingSummary?.userAssignments || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>User Assignments</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {abTestingSummary?.totalParticipants || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Participants</Text>
          </View>
        </View>
      </View>

      {/* Test Examples */}
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Your Test Assignments</Text>
        
        <View style={styles.testAssignment}>
          <Text style={[styles.testName, { color: theme.text }]}>Home Dashboard Layout</Text>
          <Text style={[styles.testVariant, { color: theme.textSecondary }]}>
            Variant: {getVariant('home_dashboard_layout') || 'Not assigned'}
          </Text>
          <Text style={[styles.testStatus, { color: isInTest('home_dashboard_layout') ? theme.success : theme.textSecondary }]}>
            Status: {isInTest('home_dashboard_layout') ? 'Participating' : 'Not participating'}
          </Text>
        </View>

        <View style={styles.testAssignment}>
          <Text style={[styles.testName, { color: theme.text }]}>Onboarding Flow</Text>
          <Text style={[styles.testVariant, { color: theme.textSecondary }]}>
            Variant: {getVariant('onboarding_flow') || 'Not assigned'}
          </Text>
          <Text style={[styles.testStatus, { color: isInTest('onboarding_flow') ? theme.success : theme.textSecondary }]}>
            Status: {isInTest('onboarding_flow') ? 'Participating' : 'Not participating'}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderFeaturesTab = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>Feature Usage Analytics</Text>
      
      {/* Top Features */}
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Most Used Features</Text>
        {featureUsageStats.slice(0, 5).map((feature, index) => (
          <View key={feature.featureId} style={styles.featureItem}>
            <View style={styles.featureInfo}>
              <Text style={[styles.featureName, { color: theme.text }]}>
                {index + 1}. {feature.featureName}
              </Text>
              <Text style={[styles.featureCategory, { color: theme.textSecondary }]}>
                {feature.category}
              </Text>
            </View>
            <View style={styles.featureStats}>
              <Text style={[styles.featureUsage, { color: theme.primary }]}>
                {feature.usageCount} uses
              </Text>
              <Text style={[styles.featureUsers, { color: theme.textSecondary }]}>
                {feature.uniqueUsers.size} users
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Usage Insights */}
      {usageInsights.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Usage Insights</Text>
          {usageInsights.slice(0, 3).map((insight, index) => (
            <View key={`${insight.featureId}-${insight.timestamp}`} style={styles.insightItem}>
              <View style={styles.insightHeader}>
                <Text style={[styles.insightTitle, { color: theme.text }]}>
                  {insight.title}
                </Text>
                <View style={[
                  styles.severityBadge,
                  { backgroundColor: getSeverityColor(insight.severity, theme) }
                ]}>
                  <Text style={[styles.severityText, { color: theme.background }]}>
                    {insight.severity.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={[styles.insightDescription, { color: theme.textSecondary }]}>
                {insight.description}
              </Text>
              <Text style={[styles.insightRecommendation, { color: theme.primary }]}>
                💡 {insight.recommendation}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const getSeverityColor = (severity: string, theme: any) => {
    switch (severity) {
      case 'critical': return theme.error;
      case 'high': return '#FF6B35';
      case 'medium': return '#FFA500';
      case 'low': return theme.success;
      default: return theme.textSecondary;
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
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.surface }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Analytics & Monitoring</Text>
      </View>

      {/* Tab Navigation */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={[styles.tabBar, { backgroundColor: theme.surface }]}
        contentContainerStyle={styles.tabBarContent}
      >
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'performance', label: 'Performance' },
          { key: 'feedback', label: 'Feedback' },
          { key: 'abtesting', label: 'A/B Testing' },
          { key: 'features', label: 'Features' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              selectedTab === tab.key && { backgroundColor: theme.primary }
            ]}
            onPress={() => setSelectedTab(tab.key as any)}
          >
            <Text style={[
              styles.tabText,
              { color: selectedTab === tab.key ? theme.background : theme.text }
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
            tintColor={theme.primary}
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