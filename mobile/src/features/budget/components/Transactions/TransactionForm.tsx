import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import {
  Transaction,
  CreateTransactionRequest,
  UpdateTransactionRequest
} from '../../types/budget';
import { TransactionCategory, TransactionSuggestion } from '../../types/transaction';
import { Input } from '../../../../components/ui/Input';
import { Button } from '../../../../components/ui/Button';
import { Card } from '../../../../components/ui/Card';
import { CategoryPicker } from './CategoryPicker';
import { ReceiptUpload } from './ReceiptUpload';
import { formatCurrency } from '../../utils/formatters';

export interface TransactionFormProps {
  transaction?: Transaction;
  categories: TransactionCategory[];
  suggestions: TransactionSuggestion[];
  isLoading?: boolean;
  onSubmit: (data: CreateTransactionRequest | UpdateTransactionRequest) => void;
  onCancel: () => void;
  onCreateCategory?: (category: Omit<TransactionCategory, 'id'>) => void;
  onReceiptUpload?: (file: File) => void;
  onSuggestionsRequest?: (query: string) => void;
}

export function TransactionForm({
  transaction,
  categories,
  suggestions,
  isLoading = false,
  onSubmit,
  onCancel,
  onCreateCategory,
  onReceiptUpload,
  onSuggestionsRequest,
}: TransactionFormProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const isEditing = !!transaction;

  // Form state
  const [formData, setFormData] = useState({
    type: transaction?.type || 'expense' as 'income' | 'expense',
    amount: transaction?.amount?.toString() || '',
    description: transaction?.description || '',
    category: transaction?.category || '',
    date: transaction?.date ? new Date(transaction.date).toISOString().split('T')[0] :
      new Date().toISOString().split('T')[0],
    tags: transaction?.tags?.join(', ') || '',
    notes: transaction?.notes || '',
    location: transaction?.location || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Handle description changes and trigger suggestions
  useEffect(() => {
    if (formData.description.length > 2 && onSuggestionsRequest && !isEditing) {
      const timeoutId = setTimeout(() => {
        onSuggestionsRequest(formData.description);
        setShowSuggestions(true);
      }, 300);

      return () => clearTimeout(timeoutId);
    } else {
      setShowSuggestions(false);
    }
  }, [formData.description, onSuggestionsRequest, isEditing]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = t('budget:transactionForm.errors.amountGreaterThanZero', 'Amount must be greater than 0');
    }

    if (!formData.description.trim()) {
      newErrors.description = t('budget:transactionForm.errors.descriptionRequired', 'Description is required');
    }

    if (!formData.category) {
      newErrors.category = t('budget:transactionForm.errors.categoryRequired', 'Category is required');
    }

    if (!formData.date) {
      newErrors.date = t('budget:transactionForm.errors.dateRequired', 'Date is required');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const submitData = {
      type: formData.type,
      amount: parseFloat(formData.amount),
      description: formData.description.trim(),
      category: formData.category,
      date: formData.date,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
      notes: formData.notes.trim() || undefined,
      location: formData.location.trim() || undefined,
    };

    onSubmit(submitData);
  };

  const handleSuggestionSelect = (suggestion: TransactionSuggestion) => {
    setFormData(prev => ({
      ...prev,
      description: suggestion.description,
      category: suggestion.category,
      amount: suggestion.amount?.toString() || prev.amount,
    }));
    setShowSuggestions(false);
  };

  const handleTypeToggle = () => {
    setFormData(prev => ({
      ...prev,
      type: prev.type === 'income' ? 'expense' : 'income',
      category: '', // Reset category when type changes
    }));
  };

  const renderSuggestions = () => {
    if (!showSuggestions || suggestions.length === 0) return null;

    return (
      <Card style={styles.suggestionsCard}>
        <Text style={[styles.suggestionsTitle, { color: colors.foreground }]}>
          {t('budget:transactionForm.suggestions', 'Suggestions')}
        </Text>
        {suggestions.map((suggestion, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handleSuggestionSelect(suggestion)}
            style={[styles.suggestionItem, { borderBottomColor: colors.border }]}
          >
            <View style={styles.suggestionContent}>
              <Text style={[styles.suggestionDescription, { color: colors.foreground }]}>
                {suggestion.description}
              </Text>
              <Text style={[styles.suggestionCategory, { color: colors.mutedForeground }]}>
                {suggestion.category}
              </Text>
            </View>
            {suggestion.amount && (
              <Text style={[styles.suggestionAmount, { color: colors.primary }]}>
                {formatCurrency(suggestion.amount)}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </Card>
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Type Toggle */}
      <Card style={styles.typeCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          {t('budget:transactionForm.transactionType', 'Transaction Type')}
        </Text>
        <View style={styles.typeToggle}>
          <TouchableOpacity
            onPress={handleTypeToggle}
            style={[
              styles.typeButton,
              { borderColor: colors.border },
              formData.type === 'expense' && {
                backgroundColor: colors.destructive,
                borderColor: colors.destructive,
              }
            ]}
          >
            <Ionicons
              name="remove-circle"
              size={20}
              color={formData.type === 'expense' ? 'white' : colors.destructive}
            />
            <Text style={[
              styles.typeButtonText,
              { color: formData.type === 'expense' ? 'white' : colors.destructive }
            ]}>
              {t('budget:transactionForm.expense', 'Expense')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleTypeToggle}
            style={[
              styles.typeButton,
              { borderColor: colors.border },
              formData.type === 'income' && {
                backgroundColor: colors.success,
                borderColor: colors.success,
              }
            ]}
          >
            <Ionicons
              name="add-circle"
              size={20}
              color={formData.type === 'income' ? 'white' : colors.success}
            />
            <Text style={[
              styles.typeButtonText,
              { color: formData.type === 'income' ? 'white' : colors.success }
            ]}>
              {t('budget:transactionForm.income', 'Income')}
            </Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Amount */}
      <Card style={styles.formCard}>
        <Input
          label={t('budget:transactionForm.amount', 'Amount')}
          value={formData.amount}
          onChangeText={(value) => setFormData(prev => ({ ...prev, amount: value }))}
          keyboardType="decimal-pad"
          placeholder="0.00"
          error={errors.amount}
          inputStyle={StyleSheet.flatten([styles.amountInput, { color: colors.foreground }])}
        />
      </Card>

      {/* Description */}
      <Card style={styles.formCard}>
        <Input
          label={t('budget:transactionForm.description', 'Description')}
          value={formData.description}
          onChangeText={(value) => setFormData(prev => ({ ...prev, description: value }))}
          placeholder={t('budget:transactionForm.descriptionPlaceholder', 'What was this transaction for?')}
          error={errors.description}
          multiline
          numberOfLines={2}
        />
        {renderSuggestions()}
      </Card>

      {/* Category */}
      <Card style={styles.formCard}>
        <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
          {t('budget:transactionForm.category', 'Category')}
        </Text>
        <CategoryPicker
          categories={categories}
          selectedCategory={formData.category}
          transactionType={formData.type}
          onCategorySelect={(categoryId) =>
            setFormData(prev => ({ ...prev, category: categoryId }))
          }
          onCreateCategory={onCreateCategory}
        />
        {errors.category && (
          <Text style={[styles.errorText, { color: colors.destructive }]}>
            {errors.category}
          </Text>
        )}
      </Card>

      {/* Date */}
      <Card style={styles.formCard}>
        <Input
          label={t('budget:transactionForm.date', 'Date')}
          value={formData.date}
          onChangeText={(value) => setFormData(prev => ({ ...prev, date: value }))}
          placeholder="YYYY-MM-DD"
          error={errors.date}
        />
      </Card>

      {/* Optional Fields */}
      <Card style={styles.formCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          {t('budget:transactionForm.additionalDetails', 'Additional Details (Optional)')}
        </Text>

        <Input
          label={t('budget:transactionForm.tags', 'Tags')}
          value={formData.tags}
          onChangeText={(value) => setFormData(prev => ({ ...prev, tags: value }))}
          placeholder={t('budget:transactionForm.tagsPlaceholder', 'groceries, family, weekly')}
          helperText={t('budget:transactionForm.separateTagsComma', 'Separate tags with commas')}
          containerStyle={styles.fieldContainer}
        />

        <Input
          label={t('budget:transactionForm.notes', 'Notes')}
          value={formData.notes}
          onChangeText={(value) => setFormData(prev => ({ ...prev, notes: value }))}
          placeholder={t('budget:transactionForm.notesPlaceholder', 'Additional notes about this transaction')}
          multiline
          numberOfLines={3}
          containerStyle={styles.fieldContainer}
        />

        <Input
          label={t('budget:transactionForm.location', 'Location')}
          value={formData.location}
          onChangeText={(value) => setFormData(prev => ({ ...prev, location: value }))}
          placeholder={t('budget:transactionForm.locationPlaceholder', 'Store name or location')}
          containerStyle={styles.fieldContainer}
        />
      </Card>

      {/* Receipt Upload */}
      {onReceiptUpload && (
        <Card style={styles.formCard}>
          <ReceiptUpload
            existingReceipt={transaction?.receipt}
            onUpload={onReceiptUpload}
          />
        </Card>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          title={t('budget:transactionForm.cancel', 'Cancel')}
          variant="outline"
          onPress={onCancel}
          style={styles.actionButton}
        />
        <Button
          title={isEditing ? t('budget:transactionForm.update', 'Update') : t('budget:transactionForm.create', 'Create')}
          onPress={handleSubmit}
          loading={isLoading}
          style={styles.actionButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  typeCard: {
    margin: 16,
    marginBottom: 8,
  },
  formCard: {
    margin: 16,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  typeToggle: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderRadius: 8,
    gap: 8,
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  amountInput: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },
  fieldContainer: {
    marginTop: 12,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
  suggestionsCard: {
    marginTop: 8,
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionDescription: {
    fontSize: 14,
    fontWeight: '500',
  },
  suggestionCategory: {
    fontSize: 12,
    marginTop: 2,
  },
  suggestionAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    paddingBottom: 32,
  },
  actionButton: {
    flex: 1,
  },
});
export default TransactionForm;
