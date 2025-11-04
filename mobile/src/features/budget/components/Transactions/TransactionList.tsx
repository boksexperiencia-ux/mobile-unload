import React, { useCallback, useMemo } from 'react';
import {
  FlatList,
  View,
  Text,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { Transaction } from '../../types/budget';
import { TransactionItem } from './TransactionItem';
import { EmptyState } from '../../../../components/common/EmptyState';
import { LoadingSpinner } from '../../../../components/common/LoadingSpinner';

export interface TransactionListProps {
  transactions: Transaction[];
  isLoading?: boolean;
  isRefreshing?: boolean;
  hasMore?: boolean;
  onRefresh?: () => void;
  onLoadMore?: () => void;
  onTransactionPress?: (transaction: Transaction) => void;
  onTransactionEdit?: (transaction: Transaction) => void;
  onTransactionDelete?: (transactionId: string) => void;
  emptyMessage?: string;
  groupByDate?: boolean;
}

interface GroupedTransaction {
  date: string;
  transactions: Transaction[];
}

export function TransactionList({
  transactions,
  isLoading = false,
  isRefreshing = false,
  hasMore = false,
  onRefresh,
  onLoadMore,
  onTransactionPress,
  onTransactionEdit,
  onTransactionDelete,
  emptyMessage = 'No transactions found',
  groupByDate = true,
}: TransactionListProps) {
  const { colors } = useTheme();

  // Group transactions by date if enabled
  const groupedData = useMemo(() => {
    if (!groupByDate) {
      return transactions.map(transaction => ({ type: 'transaction', data: transaction }));
    }

    const groups: GroupedTransaction[] = [];
    const groupMap = new Map<string, Transaction[]>();

    // Group transactions by date
    transactions.forEach(transaction => {
      const date = new Date(transaction.date).toDateString();
      if (!groupMap.has(date)) {
        groupMap.set(date, []);
      }
      groupMap.get(date)!.push(transaction);
    });

    // Convert to array and sort by date
    Array.from(groupMap.entries())
      .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
      .forEach(([date, groupTransactions]) => {
        groups.push({ date, transactions: groupTransactions });
      });

    // Flatten for FlatList
    const flatData: Array<{ type: 'header' | 'transaction'; data: any }> = [];
    groups.forEach(group => {
      flatData.push({ type: 'header', data: group.date });
      group.transactions.forEach(transaction => {
        flatData.push({ type: 'transaction', data: transaction });
      });
    });

    return flatData;
  }, [transactions, groupByDate]);

  const renderItem = useCallback(({ item }: { item: any }) => {
    if (item.type === 'header') {
      return <DateHeader date={item.data} />;
    }

    return (
      <TransactionItem
        transaction={item.data}
        onPress={onTransactionPress}
        onEdit={onTransactionEdit}
        onDelete={onTransactionDelete}
      />
    );
  }, [onTransactionPress, onTransactionEdit, onTransactionDelete]);

  const renderFooter = useCallback(() => {
    if (!hasMore || !isLoading) return null;

    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
          Loading more transactions...
        </Text>
      </View>
    );
  }, [hasMore, isLoading, colors]);

  const handleEndReached = useCallback(() => {
    if (hasMore && !isLoading && onLoadMore) {
      onLoadMore();
    }
  }, [hasMore, isLoading, onLoadMore]);

  if (isLoading && transactions.length === 0) {
    return <LoadingSpinner text="Loading transactions..." />;
  }

  if (transactions.length === 0 && !isLoading) {
    return (
      <EmptyState
        icon="receipt"
        title="No Transactions"
        description={emptyMessage}
      />
    );
  }

  return (
    <FlatList
      data={groupedData}
      renderItem={renderItem}
      keyExtractor={(item, index) =>
        item.type === 'header' ? `header-${item.data}` : `transaction-${item.data.id}`
      }
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        ) : undefined
      }
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.1}
      ListFooterComponent={renderFooter}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    />
  );
}

interface DateHeaderProps {
  date: string;
}

function DateHeader({ date }: DateHeaderProps) {
  const { colors } = useTheme();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
  };

  return (
    <View style={[styles.dateHeader, { backgroundColor: colors.muted }]}>
      <Text style={[styles.dateHeaderText, { color: colors.mutedForeground }]}>
        {formatDate(date)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
  },
  dateHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 8,
  },
  dateHeaderText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  footerText: {
    marginLeft: 8,
    fontSize: 14,
  },
});