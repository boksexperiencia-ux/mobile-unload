import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Share,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { ShoppingListService, ShoppingList as ShoppingListType } from '../services/shoppingListService';
import { ShoppingListItem } from '../types/meals';
import { logger } from '@/utils/logger';
import Toast from 'react-native-toast-message';

interface ShoppingListScreenProps {
  mealPlanId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface CategorySectionProps {
  category: string;
  items: ShoppingListItem[];
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleItem: (itemId: string) => void;
  onEditQuantity: (itemId: string, amount: number) => void;
}

const CategorySection: React.FC<CategorySectionProps> = ({
  category,
  items,
  isExpanded,
  onToggleExpand,
  onToggleItem,
  onEditQuantity,
}) => {
  const checkedCount = items.filter(item => item.isPurchased).length;
  const totalCount = items.length;

  return (
    <View style={styles.categorySection}>
      <TouchableOpacity style={styles.categoryHeader} onPress={onToggleExpand}>
        <View style={styles.categoryHeaderLeft}>
          <Ionicons
            name={isExpanded ? 'chevron-down' : 'chevron-forward'}
            size={20}
            color="#666"
          />
          <Text style={styles.categoryTitle}>{category}</Text>
          <View style={styles.categoryCount}>
            <Text style={styles.categoryCountText}>
              {checkedCount}/{totalCount}
            </Text>
          </View>
        </View>
        {checkedCount === totalCount && totalCount > 0 && (
          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
        )}
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.categoryContent}>
          {items.map((item) => (
            <View
              key={item.id}
              style={[styles.itemRow, item.isPurchased && styles.itemRowChecked]}
            >
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => onToggleItem(item.id)}
              >
                <Ionicons
                  name={item.isPurchased ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={item.isPurchased ? '#4CAF50' : '#999'}
                />
              </TouchableOpacity>

              <View style={styles.itemContent}>
                <Text style={[styles.itemName, item.isPurchased && styles.itemNameChecked]}>
                  {item.name}
                </Text>
                <Text style={styles.itemAmount}>
                  {item.amount % 1 === 0 ? item.amount : item.amount.toFixed(2)} {item.unit}
                </Text>
                {item.notes && (
                  <Text style={styles.itemNotes} numberOfLines={1}>
                    {item.notes}
                  </Text>
                )}
              </View>

              <TouchableOpacity
                style={styles.editButton}
                onPress={() => {
                  Alert.prompt(
                    'Edit Quantity',
                    `Enter new quantity for ${item.name}`,
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Save',
                        onPress: (value: string | undefined) => {
                          const newAmount = parseFloat(value || '0');
                          if (newAmount > 0) {
                            onEditQuantity(item.id, newAmount);
                          }
                        },
                      },
                    ],
                    'plain-text',
                    item.amount.toString()
                  );
                }}
              >
                <Ionicons name="create-outline" size={18} color="#666" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export const ShoppingListScreen: React.FC<ShoppingListScreenProps> = ({
  mealPlanId,
  onNavigate,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentMealPlan } = useSelector((state: RootState) => state.meals);
  const [shoppingList, setShoppingList] = useState<ShoppingListType | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (currentMealPlan) {
      generateShoppingList();
    }
  }, [currentMealPlan]);

  const generateShoppingList = () => {
    try {
      setIsLoading(true);
      if (!currentMealPlan) {
        throw new Error('No meal plan found');
      }

      const list = ShoppingListService.generateFromMealPlan(currentMealPlan);
      setShoppingList(list);

      // Expand all categories by default
      const categories = Object.keys(list.categories);
      setExpandedCategories(new Set(categories));
    } catch (error) {
      logger.error('Error generating shopping list:', error);
      Alert.alert('Error', 'Failed to generate shopping list. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleCategory = (category: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const handleToggleItem = (itemId: string) => {
    if (!shoppingList) return;

    const updated = ShoppingListService.toggleItemPurchased(shoppingList, itemId);
    setShoppingList(updated);
  };

  const handleEditQuantity = (itemId: string, newAmount: number) => {
    if (!shoppingList) return;

    const updated = ShoppingListService.updateItemQuantity(shoppingList, itemId, newAmount);
    setShoppingList(updated);

    Toast.show({
      type: 'success',
      text1: 'Quantity Updated',
      position: 'bottom',
    });
  };

  const handleShare = async () => {
    if (!shoppingList) return;

    try {
      const text = ShoppingListService.exportAsText(shoppingList);
      await Share.share({
        message: text,
        title: 'Shopping List',
      });
    } catch (error) {
      logger.error('Error sharing shopping list:', error);
      Alert.alert('Error', 'Failed to share shopping list.');
    }
  };

  const handleExpandAll = () => {
    if (!shoppingList) return;
    const categories = Object.keys(shoppingList.categories);
    setExpandedCategories(new Set(categories));
  };

  const handleCollapseAll = () => {
    setExpandedCategories(new Set());
  };

  const progress = useMemo(() => {
    if (!shoppingList) return { checked: 0, total: 0, percentage: 0 };

    const checked = shoppingList.items.filter((item) => item.isPurchased).length;
    const total = shoppingList.items.length;
    const percentage = total > 0 ? Math.round((checked / total) * 100) : 0;

    return { checked, total, percentage };
  }, [shoppingList]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Generating shopping list...</Text>
      </View>
    );
  }

  if (!shoppingList || shoppingList.totalItems === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="cart-outline" size={64} color="#E0E0E0" />
        <Text style={styles.emptyTitle}>No Items</Text>
        <Text style={styles.emptyText}>
          Add meals to your meal plan to generate a shopping list
        </Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => onNavigate('MealPlanner')}
        >
          <Text style={styles.backButtonText}>Back to Meal Planner</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Stats */}
      <View style={styles.header}>
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{shoppingList.totalItems}</Text>
            <Text style={styles.statLabel}>Items</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>${shoppingList.estimatedCost.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Est. Cost</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: '#4CAF50' }]}>
              {progress.percentage}%
            </Text>
            <Text style={styles.statLabel}>Complete</Text>
          </View>
        </View>

        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress.percentage}%` }]} />
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionButton} onPress={handleExpandAll}>
            <Ionicons name="expand" size={18} color="#666" />
            <Text style={styles.actionButtonText}>Expand All</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleCollapseAll}>
            <Ionicons name="contract" size={18} color="#666" />
            <Text style={styles.actionButtonText}>Collapse All</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <Ionicons name="share-outline" size={18} color="#2196F3" />
            <Text style={[styles.actionButtonText, { color: '#2196F3' }]}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Categories */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {Object.entries(shoppingList.categories).map(([category, items]) => (
          <CategorySection
            key={category}
            category={category}
            items={items}
            isExpanded={expandedCategories.has(category)}
            onToggleExpand={() => handleToggleCategory(category)}
            onToggleItem={handleToggleItem}
            onEditQuantity={handleEditQuantity}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  backButton: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#4CAF50',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  categorySection: {
    backgroundColor: '#fff',
    marginTop: 12,
    marginHorizontal: 12,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fafafa',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginLeft: 8,
  },
  categoryCount: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
  },
  categoryCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  categoryContent: {
    paddingVertical: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  itemRowChecked: {
    backgroundColor: '#f9f9f9',
  },
  checkbox: {
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  itemNameChecked: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  itemAmount: {
    fontSize: 13,
    color: '#666',
  },
  itemNotes: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  editButton: {
    padding: 8,
    marginLeft: 8,
  },
});
