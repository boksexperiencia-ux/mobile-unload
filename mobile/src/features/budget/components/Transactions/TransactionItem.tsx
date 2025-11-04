import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { Transaction } from '../../types/budget';
import { Card } from '../../../../components/ui/Card';
import { formatCurrency } from '../../utils/formatters';
import { CategoryHelpers } from '../../utils/categoryHelpers';

export interface TransactionItemProps {
  transaction: Transaction;
  onPress?: (transaction: Transaction) => void;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transactionId: string) => void;
  showActions?: boolean;
}

export function TransactionItem({
  transaction,
  onPress,
  onEdit,
  onDelete,
  showActions = true,
}: TransactionItemProps) {
  const { colors } = useTheme();

  const handlePress = () => {
    if (onPress) {
      onPress(transaction);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(transaction);
    }
  };

  const handleDelete = () => {
    if (!onDelete) return;

    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(transaction.id),
        },
      ]
    );
  };

  const categoryIcon = CategoryHelpers.getIcon(transaction.category);
  const categoryColor = CategoryHelpers.getColor(transaction.category);
  const isIncome = transaction.type === 'income';
  const amountColor = isIncome ? colors.success : colors.destructive;

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Card style={styles.container}>
        <View style={styles.content}>
          {/* Category Icon */}
          <View style={[styles.iconContainer, { backgroundColor: categoryColor + '20' }]}>
            <Ionicons
              name={categoryIcon as any}
              size={24}
              color={categoryColor}
            />
          </View>

          {/* Transaction Details */}
          <View style={styles.details}>
            <Text style={[styles.description, { color: colors.foreground }]} numberOfLines={1}>
              {transaction.description}
            </Text>
            <View style={styles.metadata}>
              <Text style={[styles.category, { color: colors.mutedForeground }]}>
                {transaction.category}
              </Text>
              {transaction.tags && transaction.tags.length > 0 && (
                <>
                  <Text style={[styles.separator, { color: colors.mutedForeground }]}>•</Text>
                  <Text style={[styles.tags, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {transaction.tags.join(', ')}
                  </Text>
                </>
              )}
            </View>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>
              {new Date(transaction.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </View>

          {/* Amount */}
          <View style={styles.amountContainer}>
            <Text style={[styles.amount, { color: amountColor }]}>
              {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
            </Text>
            {transaction.receipt && (
              <Ionicons
                name="receipt-outline"
                size={16}
                color={colors.mutedForeground}
                style={styles.receiptIcon}
              />
            )}
          </View>

          {/* Actions */}
          {showActions && (onEdit || onDelete) && (
            <View style={styles.actions}>
              {onEdit && (
                <TouchableOpacity
                  onPress={handleEdit}
                  style={[styles.actionButton, { backgroundColor: colors.muted }]}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="pencil" size={16} color={colors.mutedForeground} />
                </TouchableOpacity>
              )}
              {onDelete && (
                <TouchableOpacity
                  onPress={handleDelete}
                  style={[styles.actionButton, { backgroundColor: colors.destructive + '20' }]}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash" size={16} color={colors.destructive} />
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Notes */}
        {transaction.notes && (
          <View style={[styles.notesContainer, { borderTopColor: colors.border }]}>
            <Text style={[styles.notes, { color: colors.mutedForeground }]} numberOfLines={2}>
              {transaction.notes}
            </Text>
          </View>
        )}

        {/* Location */}
        {transaction.location && (
          <View style={styles.locationContainer}>
            <Ionicons name="location-outline" size={14} color={colors.mutedForeground} />
            <Text style={[styles.location, { color: colors.mutedForeground }]} numberOfLines={1}>
              {transaction.location}
            </Text>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  details: {
    flex: 1,
    marginRight: 12,
  },
  description: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  category: {
    fontSize: 14,
    fontWeight: '500',
  },
  separator: {
    marginHorizontal: 6,
    fontSize: 12,
  },
  tags: {
    fontSize: 12,
    flex: 1,
  },
  date: {
    fontSize: 12,
  },
  amountContainer: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  amount: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  receiptIcon: {
    marginTop: 2,
  },
  actions: {
    flexDirection: 'column',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  notes: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  location: {
    fontSize: 12,
    marginLeft: 4,
    flex: 1,
  },
});