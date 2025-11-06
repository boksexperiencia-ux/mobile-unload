import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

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
}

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
  const { t } = useI18n();

  const getPriorityColor = () => {
    switch (item.priority) {
      case 'high': return '#F44336';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#666';
    }
  };

  const handleDelete = () => {
    Alert.alert(
      t('meals:groceryList.alerts.deleteItem.title'),
      t('meals:groceryList.alerts.deleteItem.message', { itemName: item.name }),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        { text: t('common:buttons.delete'), style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <View style={[styles.itemCard, item.isCompleted && styles.itemCardCompleted]}>
      <TouchableOpacity style={styles.checkbox} onPress={onToggle}>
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
            <Text style={styles.priorityText}>{item.priority}</Text>
          </View>
        </View>
        
        <Text style={styles.itemDetails}>
          {item.quantity} {item.unit} • {item.category}
        </Text>

        <Text style={styles.addedBy}>{t('meals:groceryList.item.addedBy', { name: item.addedBy })}</Text>
      </View>

      <View style={styles.itemActions}>
        <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
          <Ionicons name="pencil" size={16} color="#2196F3" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color="#F44336" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const GroceryListScreen: React.FC<GroceryListScreenProps> = ({
  familyId = 'default',
  onNavigate,
}) => {
  const { t } = useI18n();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([
    {
      id: '1',
      name: 'Milk',
      category: 'Dairy',
      quantity: 1,
      unit: 'gallon',
      isCompleted: false,
      addedBy: 'Mom',
      priority: 'high',
    },
    {
      id: '2',
      name: 'Bread',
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
    },
  ]);

  const categories = ['all', 'Produce', 'Dairy', 'Meat', 'Bakery', 'Pantry', 'Frozen', 'Other'];

  const filteredItems = groceryItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const completedItems = filteredItems.filter(item => item.isCompleted);
  const pendingItems = filteredItems.filter(item => !item.isCompleted);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleToggleItem = (itemId: string) => {
    setGroceryItems(items =>
      items.map(item =>
        item.id === itemId ? { ...item, isCompleted: !item.isCompleted } : item
      )
    );
  };

  const handleEditItem = (item: GroceryItem) => {
    // Navigate to edit screen or show modal
    console.log('Edit item:', item);
  };

  const handleDeleteItem = (itemId: string) => {
    setGroceryItems(items => items.filter(item => item.id !== itemId));
  };

  const handleAddItem = () => {
    // Navigate to add item screen or show modal
    console.log('Add new item');
  };

  const handleClearCompleted = () => {
    Alert.alert(
      t('meals:groceryList.alerts.clearCompleted.title'),
      t('meals:groceryList.alerts.clearCompleted.message'),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        {
          text: t('common:buttons.clear', 'Clear'),
          style: 'destructive',
          onPress: () => setGroceryItems(items => items.filter(item => !item.isCompleted)),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('meals:groceryList.search.placeholder')}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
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
            onPress={() => setFilterCategory(category)}
          >
            <Text
              style={[
                styles.categoryButtonText,
                filterCategory === category && styles.categoryButtonTextActive,
              ]}
            >
              {category === 'all' ? t('common:filters.all') : category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickActionButton} onPress={handleAddItem}>
          <Ionicons name="add-circle" size={20} color="#2196F3" />
          <Text style={styles.quickActionText}>{t('meals:groceryList.quickActions.addItem')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => console.log('Import from meal plan')}
        >
          <Ionicons name="restaurant" size={20} color="#FF9800" />
          <Text style={styles.quickActionText}>{t('meals:groceryList.quickActions.fromMealPlan')}</Text>
        </TouchableOpacity>

        {completedItems.length > 0 && (
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={handleClearCompleted}
          >
            <Ionicons name="checkmark-done" size={20} color="#4CAF50" />
            <Text style={styles.quickActionText}>{t('meals:groceryList.quickActions.clearDone')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Progress Summary */}
      {filteredItems.length > 0 && (
        <View style={styles.progressSummary}>
          <Text style={styles.progressText}>
            {t('meals:groceryList.progress.itemsCompleted', {
              completed: completedItems.length,
              total: filteredItems.length
            })}
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${filteredItems.length > 0 ? (completedItems.length / filteredItems.length) * 100 : 0}%`,
                },
              ]}
            />
          </View>
        </View>
      )}

      {/* Grocery Items List */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {filteredItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="basket" size={64} color="#E0E0E0" />
            <Text style={styles.emptyText}>
              {searchQuery ? t('meals:groceryList.emptyState.noMatch') : t('meals:groceryList.emptyState.emptyList')}
            </Text>
            <Text style={styles.emptySubtext}>
              {t('meals:groceryList.emptyState.addPrompt')}
            </Text>
            <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
              <Text style={styles.addButtonText}>{t('meals:groceryList.emptyState.addFirstItem')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Pending Items */}
            {pendingItems.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {t('meals:groceryList.sections.toBuy', { count: pendingItems.length })}
                </Text>
                {pendingItems.map((item) => (
                  <GroceryItemCard
                    key={item.id}
                    item={item}
                    onToggle={() => handleToggleItem(item.id)}
                    onEdit={() => handleEditItem(item)}
                    onDelete={() => handleDeleteItem(item.id)}
                  />
                ))}
              </View>
            )}

            {/* Completed Items */}
            {completedItems.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {t('meals:groceryList.sections.completed', { count: completedItems.length })}
                </Text>
                {completedItems.map((item) => (
                  <GroceryItemCard
                    key={item.id}
                    item={item}
                    onToggle={() => handleToggleItem(item.id)}
                    onEdit={() => handleEditItem(item)}
                    onDelete={() => handleDeleteItem(item.id)}
                  />
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
    backgroundColor: '#f8f9fa',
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
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  categoryFilterContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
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
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  itemCardCompleted: {
    opacity: 0.7,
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
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  itemNameCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  priorityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  itemDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  addedBy: {
    fontSize: 12,
    color: '#999',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginTop: 24,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default GroceryListScreen;