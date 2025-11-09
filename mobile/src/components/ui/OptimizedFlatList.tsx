import React from 'react';
import {
  FlatList,
  FlatListProps,
  RefreshControl,
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { usePagination, useInfiniteScroll, PaginationConfig } from '../../services/performance/pagination';
import { memoryManager } from '../../services/performance/memoryManager';
import { useI18n } from '@/i18n/hooks';

interface OptimizedFlatListProps<T> extends Omit<FlatListProps<T>, 'data' | 'onEndReached' | 'refreshControl'> {
  fetchData: (page: number, pageSize: number) => Promise<{ data: T[]; total: number }>;
  paginationConfig: PaginationConfig;
  enableInfiniteScroll?: boolean;
  enablePullToRefresh?: boolean;
  loadingComponent?: React.ComponentType;
  errorComponent?: React.ComponentType<{ error: string; onRetry: () => void }>;
  emptyComponent?: React.ComponentType;
  footerLoadingComponent?: React.ComponentType;
  onDataChange?: (data: T[]) => void;
}

export function OptimizedFlatList<T>({
  fetchData,
  paginationConfig,
  enableInfiniteScroll = true,
  enablePullToRefresh = true,
  loadingComponent: LoadingComponent,
  errorComponent: ErrorComponent,
  emptyComponent: EmptyComponent,
  footerLoadingComponent: FooterLoadingComponent,
  onDataChange,
  ...flatListProps
}: OptimizedFlatListProps<T>) {
  const { t } = useI18n();
  const pagination = enableInfiniteScroll
    ? useInfiniteScroll(fetchData, paginationConfig)
    : usePagination(fetchData, paginationConfig);

  // Register cleanup task for memory management
  React.useEffect(() => {
    const unregister = memoryManager.registerCleanupTask(() => {
      // Clear pagination cache when memory is low
      pagination.reset();
    });

    return unregister;
  }, [pagination]);

  // Notify parent of data changes
  React.useEffect(() => {
    onDataChange?.(pagination.data);
  }, [pagination.data, onDataChange]);

  // Optimized render item with memory management
  const renderItemWithCleanup = React.useCallback((info: any) => {
    return flatListProps.renderItem?.(info) || null;
  }, [flatListProps.renderItem]);

  // Handle end reached for infinite scroll
  const handleEndReached = React.useCallback(() => {
    if (enableInfiniteScroll && !pagination.isLoadingMore && pagination.hasNextPage) {
      pagination.loadMore();
    }
  }, [enableInfiniteScroll, pagination.isLoadingMore, pagination.hasNextPage, pagination.loadMore]);

  // Refresh control
  const refreshControl = enablePullToRefresh ? (
    <RefreshControl
      refreshing={pagination.isLoading}
      onRefresh={pagination.refresh}
      colors={['#8B5CF6']}
      tintColor="#8B5CF6"
    />
  ) : undefined;

  // Loading state
  if (pagination.isLoading && pagination.data.length === 0) {
    return LoadingComponent ? (
      <LoadingComponent />
    ) : (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>
          {t('common:list.loading', 'Loading...')}
        </Text>
      </View>
    );
  }

  // Error state
  if (pagination.error) {
    return ErrorComponent ? (
      <ErrorComponent error={pagination.error} onRetry={pagination.refresh} />
    ) : (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>
          {t('common:list.error', 'Error: {{error}}', { error: pagination.error })}
        </Text>
        <Text style={styles.retryText} onPress={pagination.refresh}>
          {t('common:list.tapToRetry', 'Tap to retry')}
        </Text>
      </View>
    );
  }

  // Empty state
  if (pagination.data.length === 0) {
    return EmptyComponent ? (
      <EmptyComponent />
    ) : (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>
          {t('common:list.noData', 'No data available')}
        </Text>
      </View>
    );
  }

  // Footer loading indicator
  const renderFooter = () => {
    if (!pagination.isLoadingMore) return null;

    return FooterLoadingComponent ? (
      <FooterLoadingComponent />
    ) : (
      <View style={styles.footerContainer}>
        <ActivityIndicator size="small" color="#8B5CF6" />
        <Text style={styles.footerText}>
          {t('common:list.loadingMore', 'Loading more...')}
        </Text>
      </View>
    );
  };

  return (
    <FlatList
      {...flatListProps}
      data={pagination.data}
      renderItem={renderItemWithCleanup}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.1}
      refreshControl={refreshControl}
      ListFooterComponent={renderFooter}
      // Performance optimizations
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      initialNumToRender={10}
      windowSize={10}
      getItemLayout={flatListProps.getItemLayout}
      keyExtractor={flatListProps.keyExtractor || ((item, index) => `item-${index}`)}
    />
  );
}

// Specialized components for common use cases

// Transaction list with optimized rendering
export const OptimizedTransactionList: React.FC<{
  fetchTransactions: (page: number, pageSize: number) => Promise<{ data: any[]; total: number }>;
  onTransactionPress?: (transaction: any) => void;
}> = ({ fetchTransactions, onTransactionPress }) => {
  const renderTransaction = React.useCallback(({ item }: { item: any }) => (
    <View style={styles.transactionItem}>
      <Text style={styles.transactionTitle}>{item.description}</Text>
      <Text style={styles.transactionAmount}>${item.amount}</Text>
    </View>
  ), []);

  return (
    <OptimizedFlatList
      fetchData={fetchTransactions}
      paginationConfig={{ pageSize: 20, prefetchPages: 1 }}
      renderItem={renderTransaction}
      keyExtractor={(item) => item.id}
      getItemLayout={(data, index) => ({
        length: 80,
        offset: 80 * index,
        index,
      })}
    />
  );
};

// Mission list with optimized rendering
export const OptimizedMissionList: React.FC<{
  fetchMissions: (page: number, pageSize: number) => Promise<{ data: any[]; total: number }>;
  onMissionPress?: (mission: any) => void;
}> = ({ fetchMissions, onMissionPress }) => {
  const renderMission = React.useCallback(({ item }: { item: any }) => (
    <View style={styles.missionItem}>
      <Text style={styles.missionTitle}>{item.title}</Text>
      <Text style={styles.missionReward}>{item.reward.xp} XP</Text>
    </View>
  ), []);

  return (
    <OptimizedFlatList
      fetchData={fetchMissions}
      paginationConfig={{ pageSize: 15, prefetchPages: 2 }}
      renderItem={renderMission}
      keyExtractor={(item) => item.id}
      getItemLayout={(data, index) => ({
        length: 120,
        offset: 120 * index,
        index,
      })}
    />
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 12,
  },
  retryText: {
    fontSize: 14,
    color: '#8B5CF6',
    textDecorationLine: 'underline',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  footerText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    height: 80,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
  },
  missionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    height: 120,
  },
  missionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  missionReward: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8B5CF6',
  },
});