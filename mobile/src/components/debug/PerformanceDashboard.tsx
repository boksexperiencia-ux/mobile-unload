import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Switch,
} from 'react-native';
import { usePerformanceMonitor } from '../../hooks/usePerformanceMonitor';
import { AnimatedCard, AnimatedProgressBar } from '../ui/AnimatedComponents';
import { useI18n } from '../../i18n/hooks';

interface PerformanceDashboardProps {
  visible?: boolean;
  onClose?: () => void;
}

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({
  visible = false,
  onClose,
}) => {
  const {
    metrics,
    alerts,
    clearAlerts,
    dismissAlert,
    performCleanup,
  } = usePerformanceMonitor();
  const { t } = useI18n();

  const [showDetails, setShowDetails] = React.useState(false);

  if (!visible) return null;

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const getMemoryStatusColor = (percentage: number): string => {
    if (percentage > 90) return '#ef4444';
    if (percentage > 80) return '#f59e0b';
    if (percentage > 70) return '#eab308';
    return '#10b981';
  };

  const getAlertColor = (level: string): string => {
    switch (level) {
      case 'critical': return '#ef4444';
      case 'high': return '#f59e0b';
      case 'medium': return '#eab308';
      case 'low': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const handleCleanup = () => {
    Alert.alert(
      t('debug:performance.cleanup.title', 'Performance Cleanup'),
      t('debug:performance.cleanup.message', 'This will clear caches and free up memory. Continue?'),
      [
        { text: t('common:buttons.cancel', 'Cancel'), style: 'cancel' },
        { 
          text: t('debug:performance.cleanup.action', 'Cleanup'), 
          style: 'destructive',
          onPress: performCleanup 
        },
      ]
    );
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.dashboard}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('debug:performance.title', 'Performance Dashboard')}</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Memory Usage */}
          <AnimatedCard style={styles.card}>
            <Text style={styles.cardTitle}>{t('debug:performance.memory.title', 'Memory Usage')}</Text>
            <View style={styles.memoryContainer}>
              <View style={styles.memoryInfo}>
                <Text style={styles.memoryText}>
                  {formatBytes(metrics.memoryUsage.used)} / {formatBytes(metrics.memoryUsage.limit)}
                </Text>
                <Text style={[
                  styles.memoryPercentage,
                  { color: getMemoryStatusColor(metrics.memoryUsage.percentage) }
                ]}>
                  {metrics.memoryUsage.percentage.toFixed(1)}%
                </Text>
              </View>
              <AnimatedProgressBar
                progress={metrics.memoryUsage.percentage / 100}
                height={12}
                progressColor={getMemoryStatusColor(metrics.memoryUsage.percentage)}
                style={styles.progressBar}
              />
            </View>
          </AnimatedCard>

          {/* Cache Information */}
          <AnimatedCard style={styles.card}>
            <Text style={styles.cardTitle}>{t('debug:performance.cache.title', 'Cache Status')}</Text>
            <View style={styles.cacheInfo}>
              <Text style={styles.cacheText}>
                {t('debug:performance.cache.imageCache', 'Image Cache')}: {formatBytes(metrics.cacheSize)}
              </Text>
              <Text style={styles.cacheText}>
                {t('debug:performance.cache.appState', 'App State')}: {metrics.appState}
              </Text>
              <Text style={[
                styles.cacheText,
                { color: metrics.isLowMemory ? '#ef4444' : '#10b981' }
              ]}>
                {t('debug:performance.cache.memoryStatus', 'Memory Status')}: {metrics.isLowMemory ? t('debug:performance.cache.low', 'Low') : t('debug:performance.cache.normal', 'Normal')}
              </Text>
            </View>
          </AnimatedCard>

          {/* Performance Metrics */}
          <AnimatedCard style={styles.card}>
            <Text style={styles.cardTitle}>{t('debug:performance.metrics.title', 'Performance Metrics')}</Text>
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>{t('debug:performance.metrics.renderTime', 'Render Time')}</Text>
                <Text style={[
                  styles.metricValue,
                  { color: metrics.renderTime > 100 ? '#f59e0b' : '#10b981' }
                ]}>
                  {metrics.renderTime.toFixed(1)}ms
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>{t('debug:performance.metrics.navigationTime', 'Navigation Time')}</Text>
                <Text style={[
                  styles.metricValue,
                  { color: metrics.navigationTime > 500 ? '#f59e0b' : '#10b981' }
                ]}>
                  {metrics.navigationTime.toFixed(1)}ms
                </Text>
              </View>
            </View>
          </AnimatedCard>

          {/* Alerts */}
          {alerts.length > 0 && (
            <AnimatedCard style={styles.card}>
              <View style={styles.alertsHeader}>
                <Text style={styles.cardTitle}>{t('debug:performance.alerts.title', 'Performance Alerts')}</Text>
                <Pressable onPress={clearAlerts} style={styles.clearButton}>
                  <Text style={styles.clearButtonText}>{t('debug:performance.alerts.clearAll', 'Clear All')}</Text>
                </Pressable>
              </View>
              {alerts.slice(-5).map((alert) => (
                <View
                  key={alert.timestamp}
                  style={[
                    styles.alertItem,
                    { borderLeftColor: getAlertColor(alert.level) }
                  ]}
                >
                  <View style={styles.alertContent}>
                    <Text style={styles.alertLevel}>{alert.level.toUpperCase()}</Text>
                    <Text style={styles.alertMessage}>{alert.message}</Text>
                    <Text style={styles.alertTime}>
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </Text>
                  </View>
                  <View style={styles.alertActions}>
                    {alert.action && (
                      <Pressable
                        onPress={alert.action}
                        style={styles.alertActionButton}
                      >
                        <Text style={styles.alertActionText}>{t('debug:performance.alerts.fix', 'Fix')}</Text>
                      </Pressable>
                    )}
                    <Pressable
                      onPress={() => dismissAlert(alert.timestamp)}
                      style={styles.dismissButton}
                    >
                      <Text style={styles.dismissText}>✕</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </AnimatedCard>
          )}

          {/* Controls */}
          <AnimatedCard style={styles.card}>
            <Text style={styles.cardTitle}>{t('debug:performance.controls.title', 'Controls')}</Text>
            <View style={styles.controlsContainer}>
              <View style={styles.controlItem}>
                <Text style={styles.controlLabel}>{t('debug:performance.controls.showDetails', 'Show Details')}</Text>
                <Switch
                  value={showDetails}
                  onValueChange={setShowDetails}
                  trackColor={{ false: '#e2e8f0', true: '#8B5CF6' }}
                  thumbColor={showDetails ? '#ffffff' : '#f4f3f4'}
                />
              </View>
              <Pressable onPress={handleCleanup} style={styles.cleanupButton}>
                <Text style={styles.cleanupButtonText}>{t('debug:performance.controls.forceCleanup', 'Force Cleanup')}</Text>
              </Pressable>
            </View>
          </AnimatedCard>

          {/* Detailed Information */}
          {showDetails && (
            <AnimatedCard style={styles.card}>
              <Text style={styles.cardTitle}>{t('debug:performance.details.title', 'Detailed Information')}</Text>
              <View style={styles.detailsContainer}>
                <Text style={styles.detailText}>
                  {t('debug:performance.details.jsHeapUsed', 'JS Heap Used')}: {formatBytes(metrics.memoryUsage.used)}
                </Text>
                <Text style={styles.detailText}>
                  {t('debug:performance.details.jsHeapLimit', 'JS Heap Limit')}: {formatBytes(metrics.memoryUsage.limit)}
                </Text>
                <Text style={styles.detailText}>
                  {t('debug:performance.details.cacheSize', 'Cache Size')}: {formatBytes(metrics.cacheSize)}
                </Text>
                <Text style={styles.detailText}>
                  {t('debug:performance.details.appState', 'App State')}: {metrics.appState}
                </Text>
                <Text style={styles.detailText}>
                  {t('debug:performance.details.lowMemory', 'Low Memory')}: {metrics.isLowMemory ? t('common:yes', 'Yes') : t('common:no', 'No')}
                </Text>
                <Text style={styles.detailText}>
                  {t('debug:performance.details.activeAlerts', 'Active Alerts')}: {alerts.length}
                </Text>
              </View>
            </AnimatedCard>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 1000,
  },
  dashboard: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    bottom: 50,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#8B5CF6',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  memoryContainer: {
    gap: 8,
  },
  memoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  memoryText: {
    fontSize: 14,
    color: '#6b7280',
  },
  memoryPercentage: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressBar: {
    marginTop: 4,
  },
  cacheInfo: {
    gap: 8,
  },
  cacheText: {
    fontSize: 14,
    color: '#6b7280',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  alertsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#ef4444',
    borderRadius: 6,
  },
  clearButtonText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
  },
  alertItem: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 6,
    borderLeftWidth: 4,
    marginBottom: 8,
  },
  alertContent: {
    flex: 1,
  },
  alertLevel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 2,
  },
  alertMessage: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 4,
  },
  alertTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  alertActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertActionButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#8B5CF6',
    borderRadius: 4,
  },
  alertActionText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
  },
  dismissButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dismissText: {
    fontSize: 12,
    color: '#6b7280',
  },
  controlsContainer: {
    gap: 16,
  },
  controlItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  controlLabel: {
    fontSize: 14,
    color: '#1f2937',
  },
  cleanupButton: {
    padding: 12,
    backgroundColor: '#f59e0b',
    borderRadius: 8,
    alignItems: 'center',
  },
  cleanupButtonText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
  },
  detailsContainer: {
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#6b7280',
  },
});