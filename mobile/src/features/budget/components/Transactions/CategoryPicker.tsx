import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { TransactionCategory } from '../../types/transaction';
import { Card } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { CategoryHelpers } from '../../utils/categoryHelpers';

export interface CategoryPickerProps {
  categories: TransactionCategory[];
  selectedCategory?: string;
  transactionType: 'income' | 'expense';
  onCategorySelect: (categoryId: string) => void;
  onCreateCategory?: (category: Omit<TransactionCategory, 'id'>) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function CategoryPicker({
  categories,
  selectedCategory,
  transactionType,
  onCategorySelect,
  onCreateCategory,
  placeholder = 'Select category',
  disabled = false,
}: CategoryPickerProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Filter categories by type and search query
  const filteredCategories = useMemo(() => {
    return categories
      .filter(category => category.type === transactionType)
      .filter(category =>
        category.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
        // Sort by default categories first, then alphabetically
        if (a.isDefault && !b.isDefault) return -1;
        if (!a.isDefault && b.isDefault) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [categories, transactionType, searchQuery]);

  const selectedCategoryData = categories.find(cat => cat.id === selectedCategory);

  const handleCategorySelect = (categoryId: string) => {
    onCategorySelect(categoryId);
    setIsModalVisible(false);
    setSearchQuery('');
  };

  const handleCreateCategory = () => {
    if (!newCategoryName.trim() || !onCreateCategory) return;

    const newCategory: Omit<TransactionCategory, 'id'> = {
      name: newCategoryName.trim(),
      type: transactionType,
      icon: 'help-circle',
      color: '#BDC3C7',
      isDefault: false,
    };

    onCreateCategory(newCategory);
    setNewCategoryName('');
    setIsCreatingCategory(false);
    setIsModalVisible(false);
  };

  const renderCategoryItem = ({ item }: { item: TransactionCategory }) => (
    <TouchableOpacity
      onPress={() => handleCategorySelect(item.id)}
      style={[
        styles.categoryItem,
        { borderColor: colors.border },
        selectedCategory === item.id && {
          borderColor: colors.primary,
          backgroundColor: colors.primary + '10'
        }
      ]}
    >
      <View style={[styles.categoryIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={CategoryHelpers.getIcon(item.name) as any} size={20} color={item.color} />
      </View>
      <Text style={[styles.categoryName, { color: colors.foreground }]}>
        {item.name}
      </Text>
      {selectedCategory === item.id && (
        <Ionicons name="checkmark" size={20} color={colors.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <>
      <TouchableOpacity
        onPress={() => !disabled && setIsModalVisible(true)}
        style={[
          styles.picker,
          {
            borderColor: colors.border,
            backgroundColor: colors.background,
          },
          disabled && { opacity: 0.6 }
        ]}
        disabled={disabled}
      >
        <View style={styles.pickerContent}>
          {selectedCategoryData ? (
            <>
              <View style={[
                styles.selectedIcon,
                { backgroundColor: selectedCategoryData.color + '20' }
              ]}>
                <Ionicons
                  name={CategoryHelpers.getIcon(selectedCategoryData.name) as any}
                  size={20}
                  color={selectedCategoryData.color}
                />
              </View>
              <Text style={[styles.selectedText, { color: colors.foreground }]}>
                {selectedCategoryData.name}
              </Text>
            </>
          ) : (
            <Text style={[styles.placeholderText, { color: colors.mutedForeground }]}>
              {placeholder}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-down" size={20} color={colors.mutedForeground} />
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
              {t('budget:categoryPicker.selectCategoryTitle', 'Select Category')}
            </Text>
            {onCreateCategory && (
              <TouchableOpacity
                onPress={() => setIsCreatingCategory(true)}
                style={styles.addButton}
              >
                <Ionicons name="add" size={24} color={colors.primary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Search */}
          <View style={styles.searchContainer}>
            <View style={[styles.searchInput, { borderColor: colors.border }]}>
              <Ionicons name="search" size={20} color={colors.mutedForeground} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t('budget:categoryPicker.searchPlaceholder', 'Search categories...')}
                placeholderTextColor={colors.mutedForeground}
                style={[styles.searchText, { color: colors.foreground }]}
              />
            </View>
          </View>

          {/* Create Category Form */}
          {isCreatingCategory && (
            <Card style={styles.createForm}>
              <Text style={[styles.createTitle, { color: colors.foreground }]}>
                {t('budget:categoryPicker.createNewCategory', 'Create New Category')}
              </Text>
              <TextInput
                value={newCategoryName}
                onChangeText={setNewCategoryName}
                placeholder={t('budget:categoryPicker.categoryNamePlaceholder', 'Category name')}
                placeholderTextColor={colors.mutedForeground}
                style={[
                  styles.createInput,
                  {
                    borderColor: colors.border,
                    color: colors.foreground,
                    backgroundColor: colors.background,
                  }
                ]}
                autoFocus
              />
              <View style={styles.createActions}>
                <Button
                  title={t('budget:transactionForm.cancel', 'Cancel')}
                  variant="outline"
                  onPress={() => {
                    setIsCreatingCategory(false);
                    setNewCategoryName('');
                  }}
                  style={styles.createButton}
                />
                <Button
                  title={t('budget:transactionForm.create', 'Create')}
                  onPress={handleCreateCategory}
                  disabled={!newCategoryName.trim()}
                  style={styles.createButton}
                />
              </View>
            </Card>
          )}

          {/* Categories List */}
          <FlatList
            data={filteredCategories}
            renderItem={renderCategoryItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.categoriesList}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 44,
  },
  pickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  selectedText: {
    fontSize: 16,
    fontWeight: '500',
  },
  placeholderText: {
    fontSize: 16,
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
  addButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
  searchText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  createForm: {
    margin: 16,
  },
  createTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  createInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  createActions: {
    flexDirection: 'row',
    gap: 12,
  },
  createButton: {
    flex: 1,
  },
  categoriesList: {
    padding: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
});