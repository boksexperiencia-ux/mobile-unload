/**
 * Enhanced Grocery List Screen with Phase 3 UX Components
 *
 * Features:
 * - SwipeableRow for list item actions
 * - PullToRefresh with custom haptic feedback
 * - AnimatedEmptyState with Lottie animations
 * - DraggableList for reordering items
 * - LongPressMenu for quick actions
 * - Comprehensive haptic feedback
 * - Loading skeletons
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Dimensions,
  FlatList,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import Animated, {
  FadeInDown,
  FadeOutUp,
  Layout,
  SlideInRight,
} from 'react-native-reanimated';

// Phase 3 Components
import { SwipeableRow } from '../components/Gestures/SwipeableRow';
import { PullToRefresh } from '../components/Gestures/PullToRefresh';
import { LongPressMenu } from '../components/Gestures/LongPressMenu';
import { DraggableList } from '../components/Gestures/DraggableList';
import { AnimatedEmptyState } from '../components/AnimatedEmptyStates/AnimatedEmptyState';
import {
  lightHaptic,
  mediumHaptic,
  successHaptic,
  warningHaptic,
  errorHaptic,
  selectionHaptic,
} from '../utils/haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface GroceryListScreenProps {
  familyId?: string;
  onNavigate?: (screen: string, params?: any) => void;
}

interface GroceryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  isCompleted: boolean;
  addedBy: string;
  priority: 'low' | 'medium' | 'high';
  addedDate?: Date;
  notes?: string;
}

interface CategoryGroupProps {
  category: string;
  items: GroceryItem[];
  onToggle: (id: string) => void;
  onEdit: (item: GroceryItem) => void;
  onDelete: (id: string) => void;
  onReorder: (items: GroceryItem[]) => void;
}

const CategoryGroup: React.FC<CategoryGroupProps> = ({
  category,
  items,
  onToggle,
  onEdit,
  onDelete,
  onReorder,
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(true);

  const handleToggleExpand = () => {
    lightHaptic();
    setIsExpanded(!isExpanded);
  };

  const completedCount = items.filter(item => item.isCompleted).length;
  const totalCount = items.length;

  return (
    <Animated.View
      entering={FadeInDown.delay(100)}
      layout={Layout.springify()}
      style={styles.categoryGroup}
    >
      <TouchableOpacity
        style={styles.categoryHeader}
        onPress={handleToggleExpand}
      >
        <View style={styles.categoryTitleContainer}>
          <Text style={styles.categoryTitle}>{category}</Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>
              {completedCount}/{totalCount}
            </Text>
          </View>
        </View>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color="#666"
        />
      </TouchableOpacity>

      {isExpanded && (
        <DraggableList
          items={items as any}
          keyExtractor={(item) => item.id}
          onReorder={onReorder as (items: any[]) => void}
          renderItem={(item: any) => (
            <GroceryItemCard
              item={item}
              onToggle={() => onToggle(item.id)}
              onEdit={() => onEdit(item)}
              onDelete={() => onDelete(item.id)}
            />
          )}
        />
      )}
    </Animated.View>
  );
};

interface GroceryItemCardProps {
  item: GroceryItem;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const GroceryItemCard: React.FC<GroceryItemCardProps> = ({
  item,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const { t } = useTranslation();

  const getPriorityColor = () => {
    switch (item.priority) {
      case 'high': return '#F44336';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#666';
    }
  };

  const handleToggle = () => {
    if (item.isCompleted) {
      lightHaptic();
    } else {
      successHaptic();
    }
    onToggle();
  };

  const handleDelete = () => {
    warningHaptic();
    Alert.alert(
      t('grocery.deleteItem'),
      t('grocery.deleteItemConfirm', { name: item.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            errorHaptic();
            onDelete();
          }
        },
      ]
    );
  };

  const handleEdit = () => {
    mediumHaptic();
    onEdit();
  };

  // Long press menu actions
  const longPressActions: Array<{ label: string; icon: any; onPress: () => void; destructive?: boolean }> = [
    { label: t('grocery.markUrgent'), icon: 'alert-circle', onPress: () => console.log('Mark urgent') },
    { label: t('grocery.addNote'), icon: 'create', onPress: () => console.log('Add note') },
    { label: t('grocery.duplicate'), icon: 'copy', onPress: () => console.log('Duplicate') },
    { label: t('common.delete'), icon: 'trash', onPress: handleDelete, destructive: true },
  ];

  // Swipe actions
  const swipeActions = [
    {
      icon: 'pencil' as any,
      label: t('common.edit'),
      color: '#ffffff',
      backgroundColor: '#2196F3',
      onPress: handleEdit,
    },
    {
      icon: 'trash-outline' as any,
      label: t('common.delete'),
      color: '#ffffff',
      backgroundColor: '#F44336',
      onPress: handleDelete,
      hapticType: 'warning' as const,
    },
  ];

  return (
    <SwipeableRow rightActions={swipeActions}>
      <LongPressMenu actions={longPressActions} longPressDuration={500}>
        <Animated.View
          entering={SlideInRight}
          layout={Layout.springify()}
          style={[styles.itemCard, item.isCompleted && styles.itemCardCompleted]}
        >
          <TouchableOpacity style={styles.checkbox} onPress={handleToggle}>
            <Ionicons
              name={item.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
              size={24}
              color={item.isCompleted ? '#4CAF50' : '#ccc'}
            />
          </TouchableOpacity>

          <View style={styles.itemContent}>
            <View style={styles.itemHeader}>
              <Text style={[styles.itemName, item.isCompleted && styles.itemNameCompleted]}>
                {item.name}
              </Text>
              <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor() }]}>
                <Text style={styles.priorityText}>{t(`grocery.priority.${item.priority}`)}</Text>
              </View>
            </View>

            <Text style={styles.itemDetails}>
              {item.quantity} {item.unit} • {t(`grocery.addedBy`, { name: item.addedBy })}
            </Text>

            {item.notes && (
              <Text style={styles.itemNotes} numberOfLines={2}>
                {item.notes}
              </Text>
            )}
          </View>

          <TouchableOpacity style={styles.dragHandle}>
            <Ionicons name="reorder-two" size={24} color="#ccc" />
          </TouchableOpacity>
        </Animated.View>
      </LongPressMenu>
    </SwipeableRow>
  );
};

export const GroceryListScreenEnhanced: React.FC<GroceryListScreenProps> = ({
  familyId = 'default',
  onNavigate,
}) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([
    {
      id: '1',
      name: 'Organic Milk',
      category: 'Dairy',
      quantity: 1,
      unit: 'gallon',
      isCompleted: false,
      addedBy: 'Mom',
      priority: 'high',
      notes: 'Make sure it\'s 2% fat',
    },
    {
      id: '2',
      name: 'Whole Wheat Bread',
      category: 'Bakery',
      quantity: 2,
      unit: 'loaves',
      isCompleted: true,
      addedBy: 'Dad',
      priority: 'medium',
    },
    {
      id: '3',
      name: 'Apples',
      category: 'Produce',
      quantity: 6,
      unit: 'pieces',
      isCompleted: false,
      addedBy: 'Sarah',
      priority: 'low',
      notes: 'Get the red ones',
    },
    {
      id: '4',
      name: 'Chicken Breast',
      category: 'Meat',
      quantity: 2,
      unit: 'lbs',
      isCompleted: false,
      addedBy: 'Mom',
      priority: 'high',
    },
    {
      id: '5',
      name: 'Greek Yogurt',
      category: 'Dairy',
      quantity: 4,
      unit: 'cups',
      isCompleted: false,
      addedBy: 'Dad',
      priority: 'medium',
    },
  ]);

  const categories = ['all', 'Produce', 'Dairy', 'Meat', 'Bakery', 'Pantry', 'Frozen', 'Other'];

  // Filter and group items
  const filteredAndGroupedItems = useMemo(() => {
    const filtered = groceryItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
      return matchesSearch && matchesCategory;
    });

    // Group by category
    const grouped: { [key: string]: GroceryItem[] } = {};
    filtered.forEach(item => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });

    return grouped;
  }, [groceryItems, searchQuery, filterCategory]);

  const completedItems = groceryItems.filter(item => item.isCompleted);
  const pendingItems = groceryItems.filter(item => !item.isCompleted);

  const handleRefresh = useCallback(async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    successHaptic();
  }, []);

  const handleToggleItem = (itemId: string) => {
    setGroceryItems(items =>
      items.map(item =>
        item.id === itemId ? { ...item, isCompleted: !item.isCompleted } : item
      )
    );
  };

  const handleEditItem = (item: GroceryItem) => {
    mediumHaptic();
    // Navigate to edit screen or show modal
    console.log('Edit item:', item);
  };

  const handleDeleteItem = (itemId: string) => {
    setGroceryItems(items => items.filter(item => item.id !== itemId));
  };

  const handleAddItem = () => {
    mediumHaptic();
    // Navigate to add item screen or show modal
    console.log('Add new item');
  };

  const handleImportFromMealPlan = () => {
    mediumHaptic();
    onNavigate?.('MealPlanDetail', { importToGrocery: true });
  };

  const handleClearCompleted = () => {
    warningHaptic();
    Alert.alert(
      t('grocery.clearCompleted'),
      t('grocery.clearCompletedConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.clear'),
          style: 'destructive',
          onPress: () => {
            successHaptic();
            setGroceryItems(items => items.filter(item => !item.isCompleted));
          },
        },
      ]
    );
  };

  const handleCategoryChange = (category: string) => {
    selectionHaptic();
    setFilterCategory(category);
  };

  const handleReorderCategory = (category: string, reorderedItems: GroceryItem[]) => {
    mediumHaptic();
    setGroceryItems(prevItems => {
      const otherItems = prevItems.filter(item => item.category !== category);
      return [...otherItems, ...reorderedItems];
    });
  };

  const isEmpty = Object.keys(filteredAndGroupedItems).length === 0;

  return (
    <View style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('grocery.searchPlaceholder')}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryFilter}
        contentContainerStyle={styles.categoryFilterContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              filterCategory === category && styles.categoryButtonActive,
            ]}
            onPress={() => handleCategoryChange(category)}
          >
            <Text
              style={[
                styles.categoryButtonText,
                filterCategory === category && styles.categoryButtonTextActive,
              ]}
            >
              {category === 'all' ? t('common.all') : t(`grocery.categories.${category.toLowerCase()}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickActionButton} onPress={handleAddItem}>
          <Ionicons name="add-circle" size={20} color="#2196F3" />
          <Text style={styles.quickActionText}>{t('grocery.addItem')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={handleImportFromMealPlan}
        >
          <Ionicons name="restaurant" size={20} color="#FF9800" />
          <Text style={styles.quickActionText}>{t('grocery.fromMealPlan')}</Text>
        </TouchableOpacity>

        {completedItems.length > 0 && (
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={handleClearCompleted}
          >
            <Ionicons name="checkmark-done" size={20} color="#4CAF50" />
            <Text style={styles.quickActionText}>{t('grocery.clearDone')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Progress Summary */}
      {groceryItems.length > 0 && (
        <Animated.View
          entering={FadeInDown}
          style={styles.progressSummary}
        >
          <Text style={styles.progressText}>
            {t('grocery.itemsCompleted', {
              completed: completedItems.length,
              total: groceryItems.length
            })}
          </Text>
          <View style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: `${groceryItems.length > 0 ? (completedItems.length / groceryItems.length) * 100 : 0}%`,
                },
              ]}
            />
          </View>
        </Animated.View>
      )}

      {/* Grocery Items List */}
      <PullToRefresh onRefresh={handleRefresh} title={t('grocery.pullToRefresh')}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {isEmpty ? (
            <AnimatedEmptyState
              type={searchQuery ? 'noSearchResults' : 'noGroceries'}
              title={
                searchQuery
                  ? t('grocery.noSearchResults')
                  : t('grocery.emptyList')
              }
              description={
                searchQuery
                  ? t('grocery.tryDifferentSearch')
                  : t('grocery.addItemsToStart')
              }
              actionLabel={searchQuery ? t('common.clearSearch') : t('grocery.addFirstItem')}
              onAction={searchQuery ? () => setSearchQuery('') : handleAddItem}
            />
          ) : (
            Object.entries(filteredAndGroupedItems).map(([category, items]) => (
              <CategoryGroup
                key={category}
                category={category}
                items={items}
                onToggle={handleToggleItem}
                onEdit={handleEditItem}
                onDelete={handleDeleteItem}
                onReorder={(reorderedItems) => handleReorderCategory(category, reorderedItems)}
              />
            ))
          )}
        </ScrollView>
      </PullToRefresh>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  categoryFilter: {
    backgroundColor: '#fff',
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  categoryFilterContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  categoryButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  categoryButtonTextActive: {
    color: '#fff',
  },
  quickActions: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    marginLeft: 4,
  },
  progressSummary: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  categoryGroup: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  categoryTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  categoryBadge: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  categoryBadgeText: {
    fontSize: 12,
    color: '#1976d2',
    fontWeight: '500',
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  itemCardCompleted: {
    opacity: 0.6,
    backgroundColor: '#f9f9f9',
  },
  checkbox: {
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  itemNameCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  priorityText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  itemDetails: {
    fontSize: 14,
    color: '#666',
  },
  itemNotes: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
    fontStyle: 'italic',
  },
  dragHandle: {
    padding: 8,
    marginLeft: 8,
  },
});

export default GroceryListScreenEnhanced;