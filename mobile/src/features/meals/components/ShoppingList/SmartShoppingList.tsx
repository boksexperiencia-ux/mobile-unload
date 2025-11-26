import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  IconButton,
  Checkbox,
  Badge,
  Button,
  Menu,
  Pressable,
  useToast,
  Divider,
  Heading,
} from 'native-base';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SwipeRow } from 'react-native-swipe-list-view';
import * as Haptics from 'expo-haptics';
import { ShoppingListItem } from '../../types/meals';
import { theme } from '@/config/theme';
import { useMealGamification } from '../../hooks/useMealGamification';

interface SmartShoppingListProps {
  items: ShoppingListItem[];
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onEditItem: (item: ShoppingListItem) => void;
  onGenerateFromMealPlan: () => void;
  onShareList: () => void;
  isGenerating?: boolean;
}

const CATEGORY_ICONS = {
  Produce: 'food-apple',
  Dairy: 'cheese',
  Meat: 'food-steak',
  Seafood: 'fish',
  Bakery: 'bread-slice',
  Pantry: 'pasta',
  Frozen: 'snowflake',
  Beverages: 'cup',
  Snacks: 'cookie',
  Other: 'cart',
};

const CATEGORY_COLORS = {
  Produce: '#10b981',
  Dairy: '#f59e0b',
  Meat: '#ef4444',
  Seafood: '#3b82f6',
  Bakery: '#f59e0b',
  Pantry: '#6b7280',
  Frozen: '#60a5fa',
  Beverages: '#8b5cf6',
  Snacks: '#ec4899',
  Other: '#6b7280',
};

export const SmartShoppingList: React.FC<SmartShoppingListProps> = ({
  items,
  onToggleItem,
  onDeleteItem,
  onEditItem,
  onGenerateFromMealPlan,
  onShareList,
  isGenerating = false,
}) => {
  const { t } = useTranslation();
  const toast = useToast();
  const { onShoppingListGenerated } = useMealGamification();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Group items by category
  const groupedItems = useMemo(() => {
    const grouped: { [category: string]: ShoppingListItem[] } = {};

    items.forEach((item) => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });

    // Sort categories
    const sorted: { [category: string]: ShoppingListItem[] } = {};
    const categoryOrder = Object.keys(CATEGORY_ICONS);

    categoryOrder.forEach((category) => {
      if (grouped[category]) {
        sorted[category] = grouped[category].sort((a, b) => {
          if (a.isPurchased === b.isPurchased) {
            return a.name.localeCompare(b.name);
          }
          return a.isPurchased ? 1 : -1;
        });
      }
    });

    return sorted;
  }, [items]);

  // Calculate totals
  const totals = useMemo(() => {
    const total = items.length;
    const purchased = items.filter((item) => item.isPurchased).length;
    const totalPrice = items.reduce((sum, item) => sum + (item.price || 0), 0);
    const purchasedPrice = items
      .filter((item) => item.isPurchased)
      .reduce((sum, item) => sum + (item.price || 0), 0);

    return { total, purchased, totalPrice, purchasedPrice };
  }, [items]);

  const toggleCategory = (category: string) => {
    const updated = new Set(expandedCategories);
    if (updated.has(category)) {
      updated.delete(category);
    } else {
      updated.add(category);
    }
    setExpandedCategories(updated);
  };

  const handleToggleItem = useCallback(
    (id: string) => {
      if (Platform.OS === 'ios') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onToggleItem(id);
    },
    [onToggleItem]
  );

  const handleDelete = useCallback(
    (id: string) => {
      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      onDeleteItem(id);
      toast.show({
        title: t('meals.itemRemoved'),
        duration: 2000,
      });
    },
    [onDeleteItem, toast, t]
  );

  const handleGenerate = useCallback(() => {
    onGenerateFromMealPlan();
    onShoppingListGenerated();
  }, [onGenerateFromMealPlan, onShoppingListGenerated]);

  const renderItem = (item: ShoppingListItem) => {
    const scaleAnim = new Animated.Value(1);

    const animatePress = () => {
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      ]).start();
    };

    return (
      // @ts-ignore - SwipeRow children prop works at runtime but types are outdated
      <SwipeRow
        key={item.id}
        leftOpenValue={75}
        rightOpenValue={-150}
        disableLeftSwipe={false}
        disableRightSwipe={false}
      >
        {/* Hidden Buttons */}
        <HStack flex={1} style={styles.hiddenRow}>
          {/* Edit Button (Left) */}
          <Pressable
            style={[styles.hiddenButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => onEditItem(item)}
          >
            <Icon
              as={Ionicons}
              name="pencil"
              size={6}
              color={theme.colors.text.inverse}
            />
          </Pressable>

          {/* Delete Button (Right) */}
          <Pressable
            style={[styles.hiddenButton, { backgroundColor: theme.colors.error, marginLeft: 'auto' }]}
            onPress={() => handleDelete(item.id)}
          >
            <Icon
              as={Ionicons}
              name="trash"
              size={6}
              color={theme.colors.text.inverse}
            />
          </Pressable>
        </HStack>

        {/* Visible Row */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Pressable
            onPress={() => {
              animatePress();
              handleToggleItem(item.id);
            }}
            style={[
              styles.itemRow,
              item.isPurchased && styles.itemRowPurchased,
            ]}
          >
            <HStack space={3} alignItems="center" flex={1}>
              {/* Checkbox */}
              <Checkbox
                value={item.id}
                isChecked={item.isPurchased}
                onChange={() => handleToggleItem(item.id)}
                colorScheme="success"
                size="lg"
              />

              {/* Item Info */}
              <VStack flex={1}>
                <Text
                  style={[
                    styles.itemName,
                    item.isPurchased && styles.itemNamePurchased,
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
                <HStack space={2} alignItems="center">
                  <Text style={styles.itemAmount}>
                    {item.amount} {item.unit}
                  </Text>
                  {item.price && (
                    <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                  )}
                </HStack>
                {item.store && (
                  <Text style={styles.itemStore}>{item.store}</Text>
                )}
              </VStack>

              {/* More Menu */}
              <Menu
                trigger={(triggerProps) => (
                  <IconButton
                    {...triggerProps}
                    icon={
                      <Icon
                        as={Ionicons}
                        name="ellipsis-vertical"
                        size={5}
                        color={theme.colors.text.secondary}
                      />
                    }
                  />
                )}
              >
                <Menu.Item onPress={() => onEditItem(item)}>
                  {t('meals.edit')}
                </Menu.Item>
                <Menu.Item onPress={() => handleDelete(item.id)}>
                  {t('meals.delete')}
                </Menu.Item>
              </Menu>
            </HStack>
          </Pressable>
        </Animated.View>
      </SwipeRow>
    );
  };

  const renderCategory = (category: string, categoryItems: ShoppingListItem[]) => {
    const isExpanded = expandedCategories.has(category);
    const purchasedCount = categoryItems.filter((item) => item.isPurchased).length;
    const totalCount = categoryItems.length;

    return (
      <Box key={category} mb={3}>
        {/* Category Header */}
        <Pressable onPress={() => toggleCategory(category)}>
          <HStack
            style={styles.categoryHeader}
            justifyContent="space-between"
            alignItems="center"
          >
            <HStack space={2} alignItems="center">
              <Icon
                as={MaterialCommunityIcons}
                name={CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS] as any}
                size={6}
                color={CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS]}
              />
              <Heading size="sm">{category}</Heading>
              <Badge
                colorScheme={purchasedCount === totalCount ? 'success' : 'gray'}
                variant="subtle"
                borderRadius="full"
              >
                {purchasedCount}/{totalCount}
              </Badge>
            </HStack>
            <Icon
              as={Ionicons}
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={5}
              color={theme.colors.text.secondary}
            />
          </HStack>
        </Pressable>

        {/* Category Items */}
        {isExpanded && (
          <VStack space={1} mt={2}>
            {categoryItems.map(renderItem)}
          </VStack>
        )}
      </Box>
    );
  };

  return (
    <Box style={styles.container}>
      {/* Header */}
      <Box style={styles.header}>
        <HStack justifyContent="space-between" alignItems="center" mb={3}>
          <VStack>
            <Heading size="md">{t('meals.shoppingList')}</Heading>
            <Text style={styles.headerSubtext}>
              {totals.purchased} of {totals.total} items
            </Text>
          </VStack>
          <HStack space={2}>
            <IconButton
              icon={
                <Icon
                  as={Ionicons}
                  name="share-outline"
                  size={6}
                  color={theme.colors.primary}
                />
              }
              onPress={onShareList}
            />
          </HStack>
        </HStack>

        {/* Progress Bar */}
        <Box style={styles.progressContainer}>
          <Box
            style={[
              styles.progressBar,
              { width: `${(totals.purchased / totals.total) * 100}%` },
            ]}
          />
        </Box>

        {/* Price Summary */}
        {totals.totalPrice > 0 && (
          <HStack justifyContent="space-between" mt={3}>
            <VStack>
              <Text style={styles.priceLabel}>{t('meals.estimatedTotal')}</Text>
              <Text style={styles.priceValue}>${totals.totalPrice.toFixed(2)}</Text>
            </VStack>
            <VStack alignItems="flex-end">
              <Text style={styles.priceLabel}>{t('meals.spent')}</Text>
              <Text style={[styles.priceValue, { color: theme.colors.success }]}>
                ${totals.purchasedPrice.toFixed(2)}
              </Text>
            </VStack>
          </HStack>
        )}
      </Box>

      {/* Auto-Generate Button */}
      {items.length === 0 && (
        <Box style={styles.emptyState}>
          <Icon
            as={MaterialCommunityIcons}
            name="cart-outline"
            size={16}
            color={theme.colors.text.secondary}
            mb={4}
          />
          <Text style={styles.emptyText}>{t('meals.noItemsInList')}</Text>
          <Button
            size="lg"
            colorScheme="primary"
            onPress={handleGenerate}
            isLoading={isGenerating}
            leftIcon={
              <Icon as={MaterialCommunityIcons} name="auto-fix" size={5} />
            }
            borderRadius={theme.borderRadius.lg}
            mt={4}
          >
            {t('meals.generateFromMealPlan')}
          </Button>
        </Box>
      )}

      {/* Category List */}
      {items.length > 0 && (
        <VStack space={2} flex={1}>
          {Object.entries(groupedItems).map(([category, categoryItems]) =>
            renderCategory(category, categoryItems)
          )}
        </VStack>
      )}
    </Box>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerSubtext: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  progressContainer: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: theme.colors.success,
  },
  priceLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
  },
  priceValue: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  categoryHeader: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.sm,
  },
  itemRow: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  itemRowPurchased: {
    opacity: 0.6,
  },
  itemName: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  itemNamePurchased: {
    textDecorationLine: 'line-through',
    color: theme.colors.text.secondary,
  },
  itemAmount: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  itemPrice: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.success,
  },
  itemStore: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
  hiddenRow: {
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  hiddenButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 75,
    height: '100%',
    borderRadius: theme.borderRadius.md,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  emptyText: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
});
