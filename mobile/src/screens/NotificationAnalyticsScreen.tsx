import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { pushNotificationService, NotificationAnalytics } from '../services/notifications/pushNotificationService';

const { width } = Dimensions.get('window');

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, subtitle, icon, color }) => (
  <View style={[styles.metricCard, { borderLeftColor: color }]}>
    <View style={styles.metricHeader}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={styles.metricTitle}>{title}</Text>
    </View>
    <Text style={[styles.metricValue, { color }]}>{value}</Text>
    {subtitle && <Text style={styles.metricSubtitle}>{subtitle}</Text>}
  </View>
);

interface ChartBarProps {
  label: string;
  value: number;
  maxValue: number;
  color: string;
}

const ChartBar: React.FC<ChartBarProps> = ({ label, value, maxValue, color }) => {
  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
  
  return (
    <View style={styles.chartBar}>
      <Text style={styles.chartLabel}>{label}</Text>
      <View style={styles.chartBarContainer}>
        <View
          style={[
            styles.chartBarFill,
            { width: `${percentage}%`, backgroundColor: color },
          ]}
        />
        <Text style={styles.chartValue}>{value}</Text>
      </View>
    </View>
  );
};

const NotificationAnalyticsScreen: React.FC = () => {
  const { t } = useI18n();
  const [analytics, setAnalytics] = useState<NotificationAnalytics[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('7d');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      const now = new Date();
      let start: Date;

      switch (timeRange) {
        case '24h':
          start = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case '7d':
          start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
      }

      const analyticsData = pushNotificationService.getNotificationAnalytics({
        start,
        end: now,
      });

      const metricsData = pushNotificationService.getNotificationMetrics({
        start,
        end: now,
      });

      setAnalytics(analyticsData);
      setMetrics(metricsData);
    } catch (error) {
      console.error('Failed to load notification analytics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAnalytics();
  };

  const formatPercentage = (value: number): string => {
    return `${value.toFixed(1)}%`;
  };

  const getTimeRangeLabel = (): string => {
    switch (timeRange) {
      case '24h':
        return t('settings:notificationAnalytics.timeRange.last24Hours', 'Last 24 Hours');
      case '7d':
        return t('settings:notificationAnalytics.timeRange.last7Days', 'Last 7 Days');
      case '30d':
        return t('settings:notificationAnalytics.timeRange.last30Days', 'Last 30 Days');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t('settings:notificationAnalytics.loading', 'Loading analytics...')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('settings:notificationAnalytics.title', 'Notification Analytics')}</Text>
          <Text style={styles.subtitle}>{getTimeRangeLabel()}</Text>
        </View>

        {/* Time Range Selector */}
        <View style={styles.timeRangeContainer}>
          {(['24h', '7d', '30d'] as const).map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.timeRangeButton,
                timeRange === range && styles.timeRangeButtonActive,
              ]}
              onPress={() => setTimeRange(range)}
            >
              <Text
                style={[
                  styles.timeRangeButtonText,
                  timeRange === range && styles.timeRangeButtonTextActive,
                ]}
              >
                {t(`settings:notificationAnalytics.timeRange.${range}`, range === '24h' ? '24H' : range === '7d' ? '7D' : '30D')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {metrics && (
          <>
            {/* Overview Metrics */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('settings:notificationAnalytics.overview.title', 'Overview')}</Text>
              <View style={styles.metricsGrid}>
                <MetricCard
                  title={t('settings:notificationAnalytics.overview.totalSent', 'Total Sent')}
                  value={metrics.totalSent}
                  icon="send"
                  color="#8B5CF6"
                />
                <MetricCard
                  title={t('settings:notificationAnalytics.overview.delivered', 'Delivered')}
                  value={metrics.totalDelivered}
                  subtitle={formatPercentage(metrics.deliveryRate)}
                  icon="checkmark-circle"
                  color="#10B981"
                />
                <MetricCard
                  title={t('settings:notificationAnalytics.overview.opened', 'Opened')}
                  value={metrics.totalOpened}
                  subtitle={formatPercentage(metrics.openRate)}
                  icon="eye"
                  color="#F59E0B"
                />
                <MetricCard
                  title={t('settings:notificationAnalytics.overview.deliveryRate', 'Delivery Rate')}
                  value={formatPercentage(metrics.deliveryRate)}
                  icon="trending-up"
                  color="#3B82F6"
                />
              </View>
            </View>

            {/* Category Breakdown */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('settings:notificationAnalytics.categories.title', 'Notifications by Category')}</Text>
              <View style={styles.chartContainer}>
                {Object.entries(metrics.categoryBreakdown)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .map(([category, count], index) => (
                    <ChartBar
                      key={category}
                      label={category.charAt(0).toUpperCase() + category.slice(1)}
                      value={count as number}
                      maxValue={Math.max(...Object.values(metrics.categoryBreakdown) as number[])}
                      color={getCategoryColor(category, index)}
                    />
                  ))}
              </View>
            </View>

            {/* Hourly Distribution */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('settings:notificationAnalytics.hourly.title', 'Hourly Distribution')}</Text>
              <View style={styles.chartContainer}>
                {Object.entries(metrics.hourlyDistribution)
                  .sort(([a], [b]) => parseInt(a, 10) - parseInt(b, 10))
                  .map(([hour, count]) => (
                    <ChartBar
                      key={hour}
                      label={`${hour}:00`}
                      value={count as number}
                      maxValue={Math.max(...Object.values(metrics.hourlyDistribution) as number[])}
                      color="#8B5CF6"
                    />
                  ))}
              </View>
            </View>

            {/* Action Breakdown */}
            {Object.keys(metrics.actionBreakdown).length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('settings:notificationAnalytics.userActions.title', 'User Actions')}</Text>
                <View style={styles.chartContainer}>
                  {Object.entries(metrics.actionBreakdown)
                    .sort(([, a], [, b]) => (b as number) - (a as number))
                    .map(([action, count], index) => (
                      <ChartBar
                        key={action}
                        label={action.charAt(0).toUpperCase() + action.slice(1)}
                        value={count as number}
                        maxValue={Math.max(...Object.values(metrics.actionBreakdown) as number[])}
                        color={getActionColor(action, index)}
                      />
                    ))}
                </View>
              </View>
            )}

            {/* Recent Notifications */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('settings:notificationAnalytics.recent.title', 'Recent Notifications')}</Text>
              {analytics.slice(0, 10).map((notification) => (
                <View key={notification.id} style={styles.notificationItem}>
                  <View style={styles.notificationHeader}>
                    <View style={styles.notificationCategory}>
                      <View
                        style={[
                          styles.categoryDot,
                          { backgroundColor: getCategoryColor(notification.category, 0) },
                        ]}
                      />
                      <Text style={styles.categoryText}>{notification.category}</Text>
                    </View>
                    <Text style={styles.notificationTime}>
                      {notification.sentAt.toLocaleTimeString()}
                    </Text>
                  </View>
                  <View style={styles.notificationStatus}>
                    <View style={styles.statusItem}>
                      <Ionicons
                        name="send"
                        size={16}
                        color={notification.sentAt ? '#10B981' : '#9CA3AF'}
                      />
                      <Text style={styles.statusText}>{t('settings:notificationAnalytics.recent.sent', 'Sent')}</Text>
                    </View>
                    <View style={styles.statusItem}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={notification.deliveredAt ? '#10B981' : '#9CA3AF'}
                      />
                      <Text style={styles.statusText}>{t('settings:notificationAnalytics.recent.delivered', 'Delivered')}</Text>
                    </View>
                    <View style={styles.statusItem}>
                      <Ionicons
                        name="eye"
                        size={16}
                        color={notification.openedAt ? '#10B981' : '#9CA3AF'}
                      />
                      <Text style={styles.statusText}>{t('settings:notificationAnalytics.recent.opened', 'Opened')}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const getCategoryColor = (category: string, index: number): string => {
  const colors = [
    '#8B5CF6', // Purple
    '#10B981', // Green
    '#F59E0B', // Yellow
    '#3B82F6', // Blue
    '#EF4444', // Red
    '#8B5A2B', // Brown
    '#6B7280', // Gray
  ];
  
  const categoryColors: Record<string, string> = {
    mission: '#8B5CF6',
    budget: '#10B981',
    calendar: '#F59E0B',
    chat: '#3B82F6',
    health: '#EF4444',
    family: '#8B5A2B',
    system: '#6B7280',
  };

  return categoryColors[category] || colors[index % colors.length];
};

const getActionColor = (action: string, index: number): string => {
  const colors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];
  return colors[index % colors.length];
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  timeRangeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  timeRangeButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  timeRangeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  timeRangeButtonTextActive: {
    color: '#FFFFFF',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 8,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  metricCard: {
    width: (width - 48) / 2,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    margin: 8,
    borderLeftWidth: 4,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  metricSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  chartContainer: {
    marginTop: 8,
  },
  chartBar: {
    marginBottom: 12,
  },
  chartLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  chartBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    overflow: 'hidden',
  },
  chartBarFill: {
    height: '100%',
    borderRadius: 12,
  },
  chartValue: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 8,
    fontWeight: '500',
  },
  notificationItem: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  notificationCategory: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  notificationTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  notificationStatus: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
});

export default NotificationAnalyticsScreen;