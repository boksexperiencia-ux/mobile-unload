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
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchPantryItems,
  createPantryItem,
  updatePantryItem,
  deletePantryItem,
  fetchLowStockItems,
  fetchExpiringItems,
} from '../store/mealsSlice';
import { AddPantryItemModal, PantryItemInput } from '../components/Pantry/AddPantryItemModal';
import { BarcodeScannerModal } from '../components/Pantry/BarcodeScannerModal';
import { PantryItem } from '../types/meals';

interface PantryManagementScreenProps {
  familyId?: string;
  onNavigate?: (screen: string, params?: any) => void;
}

interface PantryItemCardProps {
  item: PantryItem;
  onEdit: () => void;
  onDelete: () => void;
  onUse: () => void;
}

const PantryItemCard: React.FC<PantryItemCardProps> = ({
  item,
  onEdit,
  onDelete,
  onUse,
}) => {
  const getExpirationStatus = () => {
    if (!item.expirationDate) {
      return { status: 'good', color: '#4CAF50', text: 'No expiration' };
    }

    const today = new Date();
    const expDate = new Date(item.expirationDate);
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { status: 'expired', color: '#F44336', text: 'Expired' };
    if (diffDays <= 3) return { status: 'expiring', color: '#FF9800', text: `${diffDays} days left` };
    if (diffDays <= 7) return { status: 'warning', color: '#FFC107', text: `${diffDays} days left` };
    return { status: 'good', color: '#4CAF50', text: `${diffDays} days left` };
  };

  const expirationInfo = getExpirationStatus();

  const handleDelete = () => {
    Alert.alert(
      'Remove Item',
      `Remove "${item.name}" from pantry?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <View style={[styles.itemCard, item.isLowStock && styles.lowStockCard]}>
      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName}>{item.name}</Text>
          {item.isLowStock && (
            <View style={styles.lowStockBadge}>
              <Ionicons name="warning" size={12} color="#fff" />
              <Text style={styles.lowStockText}>Low</Text>
            </View>
          )}
        </View>

        <Text style={styles.itemDetails}>
          {item.amount} {item.unit} • {item.category}
        </Text>
        
        <Text style={styles.itemLocation}>
          📍 {item.location}
        </Text>
        
        <View style={styles.expirationContainer}>
          <View style={[styles.expirationBadge, { backgroundColor: expirationInfo.color }]}>
            <Text style={styles.expirationText}>{expirationInfo.text}</Text>
          </View>
        </View>
        
        <Text style={styles.addedBy}>
          Added {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.itemActions}>
        <TouchableOpacity style={styles.actionButton} onPress={onUse}>
          <Ionicons name="remove-circle" size={20} color="#2196F3" />
        </TouchableOpacity>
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

export const PantryManagementScreen: React.FC<PantryManagementScreenProps> = ({
  familyId = 'default',
  onNavigate,
}) => {
  const dispatch = useAppDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null);

  // Get pantry items from Redux store
  const pantryItems = useAppSelector((state) => state.meals.pantryItems);
  const loading = useAppSelector((state) => state.meals.loading.pantry);

  // Load pantry items on mount
  useEffect(() => {
    dispatch(fetchPantryItems(familyId));
    dispatch(fetchLowStockItems(familyId));
    dispatch(fetchExpiringItems({ familyId, days: 7 }));
  }, [dispatch, familyId]);

  const categories = ['all', 'Produce', 'Dairy', 'Meat', 'Grains', 'Canned Goods', 'Frozen', 'Spices', 'Other'];

  const filteredItems = pantryItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const expiringItems = filteredItems.filter(item => {
    if (!item.expirationDate) return false;
    const today = new Date();
    const expDate = new Date(item.expirationDate);
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  });

  const lowStockItems = filteredItems.filter(item => item.isLowStock);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await dispatch(fetchPantryItems(familyId)).unwrap();
      await dispatch(fetchLowStockItems(familyId)).unwrap();
      await dispatch(fetchExpiringItems({ familyId, days: 7 })).unwrap();
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh pantry items');
    } finally {
      setRefreshing(false);
    }
  };

  const handleEditItem = (item: PantryItem) => {
    setEditingItem(item);
    setShowAddModal(true);
  };

  const handleDeleteItem = async (itemId: string) => {
    try {
      await dispatch(deletePantryItem(itemId)).unwrap();
      Alert.alert('Success', 'Item removed from pantry');
    } catch (error) {
      Alert.alert('Error', 'Failed to remove item');
    }
  };

  const handleUseItem = (itemId: string) => {
    Alert.alert(
      'Use Item',
      'How much would you like to use?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Use Some', onPress: () => console.log('Use some of item:', itemId) },
        { text: 'Use All', onPress: () => handleDeleteItem(itemId) },
      ]
    );
  };

  const handleAddItem = () => {
    setEditingItem(null);
    setShowAddModal(true);
  };

  const handleScanBarcode = () => {
    setShowScannerModal(true);
  };

  const handleAddPantryItem = async (itemInput: PantryItemInput) => {
    try {
      if (editingItem) {
        // Update existing item
        await dispatch(updatePantryItem({
          id: editingItem.id,
          updates: {
            name: itemInput.name,
            category: itemInput.category,
            amount: itemInput.quantity,
            unit: itemInput.unit,
            expirationDate: itemInput.expirationDate.toISOString(),
            location: itemInput.location,
          },
        })).unwrap();
        Alert.alert('Success', `${itemInput.name} updated!`);
      } else {
        // Create new item
        await dispatch(createPantryItem({
          familyId,
          name: itemInput.name,
          category: itemInput.category,
          amount: itemInput.quantity,
          unit: itemInput.unit,
          expirationDate: itemInput.expirationDate.toISOString(),
          location: itemInput.location,
          minimumAmount: Math.max(1, Math.floor(itemInput.quantity * 0.2)), // 20% of current amount as minimum
        })).unwrap();
        Alert.alert('Success', `${itemInput.name} added to pantry!`);
      }
      setEditingItem(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to save item');
    }
  };

  const handleBarcodeScan = async (barcode: string) => {
    // In a real app, you would look up the barcode in a product database
    // For now, we'll show a confirmation and let the user fill in details
    Alert.alert(
      'Barcode Scanned',
      `Barcode: ${barcode}\n\nWould you like to add this item to your pantry?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add Item',
          onPress: () => {
            // Open add modal with barcode pre-filled (if we had product lookup)
            setShowAddModal(true);
          },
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
            placeholder="Search pantry items..."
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
              {category === 'all' ? 'All' : category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickActionButton} onPress={handleAddItem}>
          <Ionicons name="add-circle" size={20} color="#2196F3" />
          <Text style={styles.quickActionText}>Add Item</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.quickActionButton} onPress={handleScanBarcode}>
          <Ionicons name="barcode" size={20} color="#FF9800" />
          <Text style={styles.quickActionText}>Scan Barcode</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => console.log('Generate shopping list')}
        >
          <Ionicons name="list" size={20} color="#4CAF50" />
          <Text style={styles.quickActionText}>Shopping List</Text>
        </TouchableOpacity>
      </View>

      {/* Alerts */}
      {(expiringItems.length > 0 || lowStockItems.length > 0) && (
        <View style={styles.alertsContainer}>
          {expiringItems.length > 0 && (
            <View style={styles.alert}>
              <Ionicons name="time" size={16} color="#FF9800" />
              <Text style={styles.alertText}>
                {expiringItems.length} item(s) expiring soon
              </Text>
            </View>
          )}
          {lowStockItems.length > 0 && (
            <View style={styles.alert}>
              <Ionicons name="warning" size={16} color="#F44336" />
              <Text style={styles.alertText}>
                {lowStockItems.length} item(s) running low
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Pantry Items List */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {filteredItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="archive" size={64} color="#E0E0E0" />
            <Text style={styles.emptyText}>
              {searchQuery ? 'No items match your search' : 'Your pantry is empty'}
            </Text>
            <Text style={styles.emptySubtext}>
              Add items to start tracking your pantry inventory
            </Text>
            <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
              <Text style={styles.addButtonText}>Add First Item</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredItems.map((item) => (
            <PantryItemCard
              key={item.id}
              item={item}
              onEdit={() => handleEditItem(item)}
              onDelete={() => handleDeleteItem(item.id)}
              onUse={() => handleUseItem(item.id)}
            />
          ))
        )}
      </ScrollView>

      {/* Add Item Modal */}
      <AddPantryItemModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddPantryItem}
      />

      {/* Barcode Scanner Modal */}
      <BarcodeScannerModal
        visible={showScannerModal}
        onClose={() => setShowScannerModal(false)}
        onBarcodeScan={handleBarcodeScan}
      />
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
  alertsContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  alertText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  lowStockCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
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
  lowStockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F44336',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },
  lowStockText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 2,
  },
  itemDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  itemLocation: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  expirationContainer: {
    marginBottom: 4,
  },
  expirationBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  expirationText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  addedBy: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 12,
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

export default PantryManagementScreen;