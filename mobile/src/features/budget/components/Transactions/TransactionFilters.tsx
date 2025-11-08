import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { TransactionSearchFilters, TransactionCategory } from '../../types/transaction';
import { Input } from '../../../../components/ui/Input';
import { Button } from '../../../../components/ui/Button';
import { Card } from '../../../../components/ui/Card';
import { CategoryPicker } from './CategoryPicker';

export interface TransactionFiltersProps {
  filters: TransactionSearchFilters;
  categories: TransactionCategory[];
  onFiltersChange: (filters: TransactionSearchFilters) => void;
  onClearFilters: () => void;
}

export function TransactionFilters({
  filters,
  categories,
  onFiltersChange,
  onClearFilters,
}: TransactionFiltersProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [tempFilters, setTempFilters] = useState<TransactionSearchFilters>(filters);

  const activeFiltersCount = Object.values(filters).filter(value =>
    value !== undefined && value !== '' && value !== null
  ).length - 3; // Exclude sortBy, sortOrder, and page which are always present

  const handleApplyFilters = () => {
    onFiltersChange(tempFilters);
    setIsModalVisible(false);
  };

  const handleClearFilters = () => {
    const clearedFilters: TransactionSearchFilters = {
      sortBy: filters.sortBy || 'date',
      sortOrder: filters.sortOrder || 'desc',
      page: 1,
      limit: filters.limit || 20,
    };
    setTempFilters(clearedFilters);
    onClearFilters();
    setIsModalVisible(false);
  };

  const handleModalOpen = () => {
    setTempFilters(filters);
    setIsModalVisible(true);
  };

  return (
    <>
      <TouchableOpacity
        onPress={handleModalOpen}
        style={[styles.filterButton, { borderColor: colors.border }]}
      >
        <Ionicons name="filter" size={20} color={colors.foreground} />
        <Text style={[styles.filterButtonText, { color: colors.foreground }]}>
          {t('budget:transactionFilters.filters', 'Filters')}
        </Text>
        {activeFiltersCount > 0 && (
          <View style={[styles.filterBadge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.filterBadgeText, { color: colors.primaryForeground }]}>
              {activeFiltersCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity
              onPress={() => setIsModalVisible(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              {t('budget:transactionFilters.filterTransactions', 'Filter Transactions')}
            </Text>
            <TouchableOpacity
              onPress={handleClearFilters}
              style={styles.clearButton}
            >
              <Text style={[styles.clearButtonText, { color: colors.primary }]}>
                {t('budget:transactionFilters.clear', 'Clear')}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Date Range */}
            <Card style={styles.filterSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('budget:transactionFilters.dateRange', 'Date Range')}
              </Text>
              <View style={styles.dateRow}>
                <Input
                  label={t('budget:transactionFilters.from', 'From')}
                  value={tempFilters.startDate || ''}
                  onChangeText={(value) =>
                    setTempFilters(prev => ({ ...prev, startDate: value || undefined }))
                  }
                  placeholder="YYYY-MM-DD"
                  containerStyle={styles.dateInput}
                />
                <Input
                  label={t('budget:transactionFilters.to', 'To')}
                  value={tempFilters.endDate || ''}
                  onChangeText={(value) =>
                    setTempFilters(prev => ({ ...prev, endDate: value || undefined }))
                  }
                  placeholder="YYYY-MM-DD"
                  containerStyle={styles.dateInput}
                />
              </View>
            </Card>

            {/* Transaction Type */}
            <Card style={styles.filterSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('budget:transactionFilters.transactionType', 'Transaction Type')}
              </Text>
              <View style={styles.typeButtons}>
                {[
                  { value: undefined, label: t('budget:transactionFilters.all', 'All') },
                  { value: 'income' as const, label: t('budget:transactionFilters.income', 'Income') },
                  { value: 'expense' as const, label: t('budget:transactionFilters.expense', 'Expense') },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.label}
                    onPress={() =>
                      setTempFilters(prev => ({ ...prev, type: option.value }))
                    }
                    style={[
                      styles.typeButton,
                      { borderColor: colors.border },
                      tempFilters.type === option.value && {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      }
                    ]}
                  >
                    <Text style={[
                      styles.typeButtonText,
                      { color: colors.foreground },
                      tempFilters.type === option.value && {
                        color: colors.primaryForeground,
                      }
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>

            {/* Category */}
            <Card style={styles.filterSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('budget:transactionFilters.category', 'Category')}
              </Text>
              <CategoryPicker
                categories={categories}
                selectedCategory={tempFilters.category}
                transactionType={tempFilters.type || 'expense'}
                onCategorySelect={(categoryId) =>
                  setTempFilters(prev => ({
                    ...prev,
                    category: categoryId === prev.category ? undefined : categoryId
                  }))
                }
                placeholder={t('budget:transactionFilters.allCategories', 'All categories')}
              />
            </Card>

            {/* Amount Range */}
            <Card style={styles.filterSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('budget:transactionFilters.amountRange', 'Amount Range')}
              </Text>
              <View style={styles.amountRow}>
                <Input
                  label={t('budget:transactionFilters.minAmount', 'Min Amount')}
                  value={tempFilters.minAmount?.toString() || ''}
                  onChangeText={(value) =>
                    setTempFilters(prev => ({
                      ...prev,
                      minAmount: value ? parseFloat(value) : undefined
                    }))
                  }
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  containerStyle={styles.amountInput}
                />
                <Input
                  label={t('budget:transactionFilters.maxAmount', 'Max Amount')}
                  value={tempFilters.maxAmount?.toString() || ''}
                  onChangeText={(value) =>
                    setTempFilters(prev => ({
                      ...prev,
                      maxAmount: value ? parseFloat(value) : undefined
                    }))
                  }
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  containerStyle={styles.amountInput}
                />
              </View>
            </Card>

            {/* Tags */}
            <Card style={styles.filterSection}>
              <Input
                label={t('budget:transactionFilters.tags', 'Tags')}
                value={tempFilters.tags?.join(', ') || ''}
                onChangeText={(value) =>
                  setTempFilters(prev => ({
                    ...prev,
                    tags: value ? value.split(',').map(tag => tag.trim()).filter(Boolean) : undefined
                  }))
                }
                placeholder="tag1, tag2, tag3"
                helperText={t('budget:transactionFilters.separateTagsComma', 'Separate tags with commas')}
              />
            </Card>

            {/* Sort Options */}
            <Card style={styles.filterSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('budget:transactionFilters.sortBy', 'Sort By')}
              </Text>
              <View style={styles.sortButtons}>
                {[
                  { value: 'date', label: t('budget:transactionFilters.date', 'Date') },
                  { value: 'amount', label: t('budget:transactionFilters.amount', 'Amount') },
                  { value: 'category', label: t('budget:transactionFilters.category', 'Category') },
                  { value: 'description', label: t('budget:transactionFilters.description', 'Description') },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() =>
                      setTempFilters(prev => ({ ...prev, sortBy: option.value as any }))
                    }
                    style={[
                      styles.sortButton,
                      { borderColor: colors.border },
                      tempFilters.sortBy === option.value && {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      }
                    ]}
                  >
                    <Text style={[
                      styles.sortButtonText,
                      { color: colors.foreground },
                      tempFilters.sortBy === option.value && {
                        color: colors.primaryForeground,
                      }
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.orderButtons}>
                {[
                  { value: 'desc', label: t('budget:transactionFilters.newestFirst', 'Newest First'), icon: 'arrow-down' },
                  { value: 'asc', label: t('budget:transactionFilters.oldestFirst', 'Oldest First'), icon: 'arrow-up' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() =>
                      setTempFilters(prev => ({ ...prev, sortOrder: option.value as any }))
                    }
                    style={[
                      styles.orderButton,
                      { borderColor: colors.border },
                      tempFilters.sortOrder === option.value && {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      }
                    ]}
                  >
                    <Ionicons
                      name={option.icon as any}
                      size={16}
                      color={tempFilters.sortOrder === option.value ?
                        colors.primaryForeground : colors.foreground}
                    />
                    <Text style={[
                      styles.orderButtonText,
                      { color: colors.foreground },
                      tempFilters.sortOrder === option.value && {
                        color: colors.primaryForeground,
                      }
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>
          </ScrollView>

          {/* Actions */}
          <View style={[styles.modalActions, { borderTopColor: colors.border }]}>
            <Button
              title={t('budget:transactionFilters.cancel', 'Cancel')}
              variant="outline"
              onPress={() => setIsModalVisible(false)}
              style={styles.actionButton}
            />
            <Button
              title={t('budget:transactionFilters.applyFilters', 'Apply Filters')}
              onPress={handleApplyFilters}
              style={styles.actionButton}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 8,
    gap: 6,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  filterBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  filterBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modal: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  modalContent: {
    flex: 1,
  },
  filterSection: {
    margin: 16,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateInput: {
    flex: 1,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  amountRow: {
    flexDirection: 'row',
    gap: 12,
  },
  amountInput: {
    flex: 1,
  },
  sortButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  sortButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 6,
  },
  sortButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  orderButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  orderButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    gap: 6,
  },
  orderButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
  },
  actionButton: {
    flex: 1,
  },
});