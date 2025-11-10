/**
 * ShoppingListScreen.tsx
 *
 * Migrated from: src/pages/ShoppingList.tsx
 * Feature: meals
 *
 * A beautiful, functional shopping list screen for family meal planning.
 * Features:
 * - Add/edit/delete shopping items
 * - Organize items by category
 * - Mark items as purchased with visual distinction
 * - Track who added each item
 * - i18n support (English, Spanish, French)
 * - Full mobile optimization with NativeBase
 *
 * Accessibility:
 * - Semantic NativeBase components
 * - Touch targets minimum 44x44 points
 * - Screen reader friendly labels
 * - High contrast colors
 * - Keyboard navigation support
 */

import React, { useState } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  Icon,
  FormControl,
  Pressable,
  Badge,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

/**
 * ShoppingItem interface
 * Represents a single item in the shopping list
 */
interface ShoppingItem {
  id: string;
  item: string;
  quantity: number;
  category: string;
  status: 'pending' | 'purchased';
  addedBy: string;
}

/**
 * ShoppingListScreen component
 *
 * Main shopping list management screen with add/edit/delete functionality
 * and visual organization by purchase status
 */
export default function ShoppingListScreen(): React.ReactElement {
  const { t } = useI18n();

  // State management
  const [items, setItems] = useState<ShoppingItem[]>([
    {
      id: '1',
      item: 'Milk',
      quantity: 2,
      category: t('meals:categories.dairy', 'Dairy'),
      status: 'pending',
      addedBy: 'Sarah',
    },
    {
      id: '2',
      item: 'Bread',
      quantity: 1,
      category: t('meals:categories.bakery', 'Bakery'),
      status: 'pending',
      addedBy: 'John',
    },
    {
      id: '3',
      item: 'Eggs',
      quantity: 12,
      category: t('meals:categories.dairy', 'Dairy'),
      status: 'purchased',
      addedBy: 'Sarah',
    },
    {
      id: '4',
      item: 'Apples',
      quantity: 5,
      category: t('meals:categories.produce', 'Produce'),
      status: 'pending',
      addedBy: 'Emma',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    item: '',
    quantity: '1',
    category: t('meals:categories.other', 'Other'),
    addedBy: '',
  });

  // Categories for shopping items
  const categories = [
    t('meals:categories.produce', 'Produce'),
    t('meals:categories.dairy', 'Dairy'),
    t('meals:categories.bakery', 'Bakery'),
    t('meals:categories.meat', 'Meat'),
    t('meals:categories.frozen', 'Frozen'),
    t('meals:categories.pantry', 'Pantry'),
    t('meals:categories.beverages', 'Beverages'),
    t('meals:categories.other', 'Other'),
  ];

  /**
   * Handle adding a new item to the shopping list
   * Validates input before adding
   */
  const handleAdd = (): void => {
    if (formData.item.trim() && parseInt(formData.quantity) > 0 && formData.addedBy.trim()) {
      const newItem: ShoppingItem = {
        id: Date.now().toString(),
        item: formData.item.trim(),
        quantity: parseInt(formData.quantity) || 1,
        category: formData.category,
        status: 'pending',
        addedBy: formData.addedBy.trim(),
      };
      setItems([...items, newItem]);
      resetForm();
      setShowForm(false);
    }
  };

  /**
   * Handle editing an existing item
   * Populates form with item data
   */
  const handleEdit = (item: ShoppingItem): void => {
    setEditingId(item.id);
    setFormData({
      item: item.item,
      quantity: item.quantity.toString(),
      category: item.category,
      addedBy: item.addedBy,
    });
    setShowForm(true);
  };

  /**
   * Handle updating an item
   * Validates input before updating
   */
  const handleUpdate = (): void => {
    if (editingId && formData.item.trim() && parseInt(formData.quantity) > 0 && formData.addedBy.trim()) {
      setItems(
        items.map((i) =>
          i.id === editingId
            ? {
                id: editingId,
                item: formData.item.trim(),
                quantity: parseInt(formData.quantity) || 1,
                category: formData.category,
                status: i.status,
                addedBy: formData.addedBy.trim(),
              }
            : i
        )
      );
      resetForm();
      setShowForm(false);
    }
  };

  /**
   * Handle deleting an item from the list
   */
  const handleDelete = (id: string): void => {
    setItems(items.filter((i) => i.id !== id));
  };

  /**
   * Toggle item status between pending and purchased
   */
  const toggleStatus = (id: string): void => {
    setItems(
      items.map((i) =>
        i.id === id ? { ...i, status: i.status === 'pending' ? 'purchased' : 'pending' } : i
      )
    );
  };

  /**
   * Reset form to initial state
   */
  const resetForm = (): void => {
    setFormData({
      item: '',
      quantity: '1',
      category: t('meals:categories.other', 'Other'),
      addedBy: '',
    });
    setEditingId(null);
  };

  /**
   * Close the form and reset state
   */
  const closeForm = (): void => {
    resetForm();
    setShowForm(false);
  };

  // Separate items by status
  const pendingItems = items.filter((i) => i.status === 'pending');
  const purchasedItems = items.filter((i) => i.status === 'purchased');

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <VStack
          space={6}
          p={4}
          bg="gray.50"
          minH="full"
          accessibilityLabel={t('meals:shoppingList.title', 'Shopping List')}
          accessibilityRole="list"
        >
          {/* Header Section */}
          <VStack space={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <Heading
                size="2xl"
                color="gray.900"
                fontWeight="bold"
                accessibilityLabel={t('meals:shoppingList.title', 'Shopping List')}
              >
                {t('meals:shoppingList.title', 'Shopping List')}
              </Heading>
              <Button
                onPress={() => {
                  resetForm();
                  setShowForm(true);
                }}
                bg="green.500"
                _pressed={{ bg: 'green.600' }}
                rightIcon={<Icon as={Ionicons} name="add" size="lg" color="white" />}
                accessibilityLabel={t('meals:shoppingList.addItem', 'Add Item')}
                accessibilityHint="Double tap to add a new shopping item"
              >
                {t('meals:shoppingList.addItem', 'Add Item')}
              </Button>
            </HStack>
            <Text fontSize="md" color="gray.600">
              {t('meals:shoppingList.itemsRemaining', { count: pendingItems.length }, 'Items remaining')}
            </Text>
          </VStack>

          {/* Stats Cards Section */}
          <HStack space={3} flexWrap="wrap">
            <Box
              bg="white"
              rounded="lg"
              p={4}
              flex={1}
              minW="45%"
              shadow="1"
              borderLeftWidth={4}
              borderLeftColor="blue.500"
            >
              <Text fontSize="sm" color="gray.600" mb={2}>
                {t('common:labels.total', 'Total')}
              </Text>
              <Heading size="lg" color="blue.600">
                {items.length}
              </Heading>
            </Box>

            <Box
              bg="white"
              rounded="lg"
              p={4}
              flex={1}
              minW="45%"
              shadow="1"
              borderLeftWidth={4}
              borderLeftColor="orange.500"
            >
              <Text fontSize="sm" color="gray.600" mb={2}>
                {t('meals:shoppingList.pending', 'Pending')}
              </Text>
              <Heading size="lg" color="orange.600">
                {pendingItems.length}
              </Heading>
            </Box>

            <Box
              bg="white"
              rounded="lg"
              p={4}
              flex={1}
              minW="45%"
              shadow="1"
              borderLeftWidth={4}
              borderLeftColor="green.500"
            >
              <Text fontSize="sm" color="gray.600" mb={2}>
                {t('meals:shoppingList.purchased', 'Purchased')}
              </Text>
              <Heading size="lg" color="green.600">
                {purchasedItems.length}
              </Heading>
            </Box>
          </HStack>

          {/* Add/Edit Form Section */}
          {showForm && (
            <Box
              bg="white"
              rounded="lg"
              p={4}
              shadow="2"
              borderWidth={1}
              borderColor="blue.200"
            >
              <HStack justifyContent="space-between" alignItems="center" mb={4}>
                <Heading size="lg" color="gray.800">
                  {editingId
                    ? t('meals:shoppingList.editItem', 'Edit Item')
                    : t('meals:shoppingList.addItem', 'Add Item')}
                </Heading>
                <Pressable
                  onPress={closeForm}
                  p={2}
                  rounded="full"
                  _pressed={{ bg: 'gray.100' }}
                  accessibilityLabel="Close form"
                  accessibilityRole="button"
                >
                  <Icon as={Ionicons} name="close" size="xl" color="gray.600" />
                </Pressable>
              </HStack>

              <VStack space={4}>
                {/* Item Name Input */}
                <FormControl isRequired>
                  <FormControl.Label
                    _text={{
                      fontSize: 'sm',
                      fontWeight: 'semibold',
                      color: 'gray.700',
                    }}
                  >
                    {t('meals:shoppingList.itemName', 'Item Name')}
                  </FormControl.Label>
                  <Input
                    value={formData.item}
                    onChangeText={(text) => setFormData({ ...formData, item: text })}
                    placeholder={t('common:placeholders.enterItemName', 'Milk, Bread, Apples...')}
                    fontSize="md"
                    bg="gray.50"
                    borderColor="gray.300"
                    _focus={{
                      bg: 'white',
                      borderColor: 'blue.500',
                      borderWidth: 2,
                    }}
                    accessibilityLabel={t('meals:shoppingList.itemName', 'Item Name')}
                    accessibilityHint="Enter the name of the item to add"
                  />
                </FormControl>

                {/* Quantity Input */}
                <FormControl isRequired>
                  <FormControl.Label
                    _text={{
                      fontSize: 'sm',
                      fontWeight: 'semibold',
                      color: 'gray.700',
                    }}
                  >
                    {t('meals:shoppingList.quantity', 'Quantity')}
                  </FormControl.Label>
                  <Input
                    value={formData.quantity}
                    onChangeText={(text) => setFormData({ ...formData, quantity: text })}
                    placeholder="1"
                    keyboardType="number-pad"
                    fontSize="md"
                    bg="gray.50"
                    borderColor="gray.300"
                    _focus={{
                      bg: 'white',
                      borderColor: 'blue.500',
                      borderWidth: 2,
                    }}
                    accessibilityLabel={t('meals:shoppingList.quantity', 'Quantity')}
                    accessibilityHint="Enter the quantity needed"
                  />
                </FormControl>

                {/* Category Selection */}
                <FormControl isRequired>
                  <FormControl.Label
                    _text={{
                      fontSize: 'sm',
                      fontWeight: 'semibold',
                      color: 'gray.700',
                    }}
                  >
                    {t('meals:shoppingList.category', 'Category')}
                  </FormControl.Label>
                  <HStack space={2} flexWrap="wrap">
                    {categories.map((category) => (
                      <Pressable
                        key={category}
                        onPress={() => setFormData({ ...formData, category })}
                        bg={formData.category === category ? 'blue.500' : 'gray.100'}
                        px={4}
                        py={2}
                        rounded="full"
                        _pressed={{
                          bg: formData.category === category ? 'blue.600' : 'gray.200',
                        }}
                        accessibilityRole="radio"
                        accessibilityState={{
                          selected: formData.category === category,
                        }}
                        accessibilityLabel={category}
                      >
                        <Text
                          color={formData.category === category ? 'white' : 'gray.700'}
                          fontWeight="500"
                        >
                          {category}
                        </Text>
                      </Pressable>
                    ))}
                  </HStack>
                </FormControl>

                {/* Added By Input */}
                <FormControl isRequired>
                  <FormControl.Label
                    _text={{
                      fontSize: 'sm',
                      fontWeight: 'semibold',
                      color: 'gray.700',
                    }}
                  >
                    {t('common:labels.addedBy', 'Added By')}
                  </FormControl.Label>
                  <Input
                    value={formData.addedBy}
                    onChangeText={(text) => setFormData({ ...formData, addedBy: text })}
                    placeholder="Your name"
                    fontSize="md"
                    bg="gray.50"
                    borderColor="gray.300"
                    _focus={{
                      bg: 'white',
                      borderColor: 'blue.500',
                      borderWidth: 2,
                    }}
                    accessibilityLabel={t('common:labels.addedBy', 'Added By')}
                    accessibilityHint="Your name to track who added this item"
                  />
                </FormControl>

                {/* Form Actions */}
                <HStack space={3} pt={2}>
                  <Button
                    flex={1}
                    onPress={editingId ? handleUpdate : handleAdd}
                    bg="green.500"
                    _pressed={{ bg: 'green.600' }}
                    py={3}
                    accessibilityLabel={editingId ? t('common:buttons.update', 'Update') : t('common:buttons.add', 'Add')}
                  >
                    <Text color="white" fontWeight="bold">
                      {editingId ? t('common:buttons.update', 'Update') : t('common:buttons.add', 'Add')}
                    </Text>
                  </Button>
                  <Button
                    flex={1}
                    onPress={closeForm}
                    variant="outline"
                    borderColor="gray.300"
                    py={3}
                    accessibilityLabel={t('common:buttons.cancel', 'Cancel')}
                  >
                    <Text color="gray.700" fontWeight="bold">
                      {t('common:buttons.cancel', 'Cancel')}
                    </Text>
                  </Button>
                </HStack>
              </VStack>
            </Box>
          )}

          {/* Pending Items Section */}
          {pendingItems.length > 0 && (
            <VStack space={3}>
              <HStack alignItems="center" space={2}>
                <Icon as={Ionicons} name="list" size="lg" color="orange.500" />
                <Heading size="lg" color="gray.800">
                  {t('meals:shoppingList.pending', 'Pending')}
                </Heading>
                <Badge bg="orange.500" rounded="full" ml="auto">
                  <Text color="white" fontWeight="bold">
                    {pendingItems.length}
                  </Text>
                </Badge>
              </HStack>

              <VStack space={2}>
                {pendingItems.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => {}}
                    accessibilityRole="listitem"
                    accessibilityLabel={`${item.item}, quantity ${item.quantity}, ${item.category}`}
                  >
                    <Box
                      bg="white"
                      rounded="lg"
                      p={4}
                      shadow="1"
                      borderLeftWidth={4}
                      borderLeftColor="orange.400"
                    >
                      <HStack justifyContent="space-between" alignItems="center" space={3}>
                        <VStack flex={1} space={1}>
                          <Text fontSize="lg" fontWeight="bold" color="gray.900">
                            {item.item}
                          </Text>
                          <HStack space={4} flexWrap="wrap">
                            <HStack space={1} alignItems="center">
                              <Icon as={Ionicons} name="cube-outline" size="xs" color="gray.500" />
                              <Text fontSize="sm" color="gray.600">
                                {t('meals:shoppingList.quantity', 'Qty')}: {item.quantity}
                              </Text>
                            </HStack>
                            <Badge bg="blue.100" rounded="full">
                              <Text fontSize="xs" color="blue.700" fontWeight="600">
                                {item.category}
                              </Text>
                            </Badge>
                            <Text fontSize="xs" color="gray.500">
                              by {item.addedBy}
                            </Text>
                          </HStack>
                        </VStack>

                        <HStack space={2}>
                          <Pressable
                            onPress={() => toggleStatus(item.id)}
                            p={2}
                            rounded="full"
                            bg="green.100"
                            _pressed={{ bg: 'green.200' }}
                            accessibilityRole="button"
                            accessibilityLabel={t('meals:shoppingList.markPurchased', 'Mark as Purchased')}
                            accessibilityHint="Mark this item as purchased"
                          >
                            <Icon as={Ionicons} name="checkmark" size="lg" color="green.600" />
                          </Pressable>

                          <Pressable
                            onPress={() => handleEdit(item)}
                            p={2}
                            rounded="full"
                            bg="blue.100"
                            _pressed={{ bg: 'blue.200' }}
                            accessibilityRole="button"
                            accessibilityLabel={t('meals:shoppingList.editItem', 'Edit')}
                            accessibilityHint="Edit this item"
                          >
                            <Icon as={Ionicons} name="create-outline" size="lg" color="blue.600" />
                          </Pressable>

                          <Pressable
                            onPress={() => handleDelete(item.id)}
                            p={2}
                            rounded="full"
                            bg="red.100"
                            _pressed={{ bg: 'red.200' }}
                            accessibilityRole="button"
                            accessibilityLabel={t('meals:shoppingList.deleteItem', 'Delete')}
                            accessibilityHint="Delete this item from the list"
                          >
                            <Icon as={Ionicons} name="trash-outline" size="lg" color="red.600" />
                          </Pressable>
                        </HStack>
                      </HStack>
                    </Box>
                  </Pressable>
                ))}
              </VStack>
            </VStack>
          )}

          {/* Purchased Items Section */}
          {purchasedItems.length > 0 && (
            <VStack space={3}>
              <HStack alignItems="center" space={2}>
                <Icon as={Ionicons} name="checkmark-done" size="lg" color="green.500" />
                <Heading size="lg" color="gray.800">
                  {t('meals:shoppingList.purchased', 'Purchased')}
                </Heading>
                <Badge bg="green.500" rounded="full" ml="auto">
                  <Text color="white" fontWeight="bold">
                    {purchasedItems.length}
                  </Text>
                </Badge>
              </HStack>

              <VStack space={2}>
                {purchasedItems.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => {}}
                    accessibilityRole="listitem"
                    accessibilityLabel={`${item.item}, quantity ${item.quantity}, ${item.category}, purchased`}
                  >
                    <Box
                      bg="gray.50"
                      rounded="lg"
                      p={4}
                      shadow="1"
                      borderLeftWidth={4}
                      borderLeftColor="green.400"
                      opacity={0.7}
                    >
                      <HStack justifyContent="space-between" alignItems="center" space={3}>
                        <VStack flex={1} space={1}>
                          <Text
                            fontSize="lg"
                            fontWeight="bold"
                            color="gray.500"
                            strikeThrough
                          >
                            {item.item}
                          </Text>
                          <HStack space={4} flexWrap="wrap">
                            <HStack space={1} alignItems="center">
                              <Icon as={Ionicons} name="cube-outline" size="xs" color="gray.400" />
                              <Text fontSize="sm" color="gray.500">
                                {t('meals:shoppingList.quantity', 'Qty')}: {item.quantity}
                              </Text>
                            </HStack>
                            <Badge bg="green.100" rounded="full">
                              <Text fontSize="xs" color="green.700" fontWeight="600">
                                {item.category}
                              </Text>
                            </Badge>
                            <Text fontSize="xs" color="gray.400">
                              by {item.addedBy}
                            </Text>
                          </HStack>
                        </VStack>

                        <HStack space={2}>
                          <Pressable
                            onPress={() => toggleStatus(item.id)}
                            p={2}
                            rounded="full"
                            bg="blue.100"
                            _pressed={{ bg: 'blue.200' }}
                            accessibilityRole="button"
                            accessibilityLabel={t('meals:shoppingList.markIncomplete', 'Mark as Incomplete')}
                            accessibilityHint="Mark this item as not purchased"
                          >
                            <Icon as={Ionicons} name="arrow-undo" size="lg" color="blue.600" />
                          </Pressable>

                          <Pressable
                            onPress={() => handleDelete(item.id)}
                            p={2}
                            rounded="full"
                            bg="red.100"
                            _pressed={{ bg: 'red.200' }}
                            accessibilityRole="button"
                            accessibilityLabel={t('meals:shoppingList.deleteItem', 'Delete')}
                            accessibilityHint="Delete this item from the list"
                          >
                            <Icon as={Ionicons} name="trash-outline" size="lg" color="red.600" />
                          </Pressable>
                        </HStack>
                      </HStack>
                    </Box>
                  </Pressable>
                ))}
              </VStack>
            </VStack>
          )}

          {/* Empty State */}
          {items.length === 0 && !showForm && (
            <Box
              bg="white"
              rounded="lg"
              p={8}
              shadow="1"
              alignItems="center"
              justifyContent="center"
            >
              <Icon
                as={Ionicons}
                name="cart-outline"
                size="4xl"
                color="gray.300"
                mb={3}
              />
              <Heading size="lg" color="gray.700" textAlign="center" mb={2}>
                {t('meals:shoppingList.noItems', 'No items yet')}
              </Heading>
              <Text fontSize="md" color="gray.600" textAlign="center" mb={4}>
                {t('meals:shoppingList.emptyState', 'Add items to start your shopping list')}
              </Text>
              <Button
                onPress={() => setShowForm(true)}
                bg="green.500"
                _pressed={{ bg: 'green.600' }}
                rightIcon={<Icon as={Ionicons} name="add" size="md" color="white" />}
                accessibilityLabel={t('meals:shoppingList.addItem', 'Add Item')}
              >
                {t('meals:shoppingList.addItem', 'Add Item')}
              </Button>
            </Box>
          )}

          {/* Spacing at bottom */}
          <Box pb={4} />
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
