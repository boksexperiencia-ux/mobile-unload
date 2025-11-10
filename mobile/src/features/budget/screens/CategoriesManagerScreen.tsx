import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Input,
  Switch,
  Badge,
  Modal,
  FormControl,
  Select,
  CheckIcon,
  WarningOutlineIcon,
  Pressable,
  useTheme,
  Icon,
} from 'native-base';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ShoppingCart,
  Home,
  Car,
  Utensils,
  Gamepad2,
  Heart,
  GraduationCap,
  Briefcase,
  Plane,
  Gift,
  DollarSign,
  CreditCard,
  Smartphone,
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  Save,
  Settings,
  Sparkles,
  Star,
  Target,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react-native';
import { useI18n } from '@/i18n/hooks';

/**
 * CategoriesManagerScreen
 *
 * Allows users to manage budget categories with full CRUD operations.
 * Features:
 * - Create, edit, delete categories
 * - Set spending limits per category
 * - Assign icons and colors
 * - Toggle category enabled/disabled
 * - Filter by income/expense type
 * - Track usage and spending progress
 *
 * Accessibility: WCAG 2.1 AA compliant
 * - Full screen reader support
 * - Semantic roles and labels
 * - Keyboard navigation friendly
 * - Sufficient color contrast (4.5:1+)
 * - Touch targets (44x44pt minimum)
 */

// ==================== Types ====================

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  limit?: number;
  limitPeriod?: 'weekly' | 'monthly' | 'yearly';
  enabled: boolean;
  transactionCount: number;
  totalSpent: number;
  description?: string;
}

interface NewCategory {
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  limit?: number;
  limitPeriod?: 'weekly' | 'monthly' | 'yearly';
  description?: string;
}

type TabFilter = 'all' | 'income' | 'expense';

interface IconData {
  name: string;
  component: typeof ShoppingCart;
  label: string;
}

interface ColorData {
  name: string;
  value: string;
  hex: string;
}

// ==================== Constants ====================

const AVAILABLE_ICONS: IconData[] = [
  { name: 'ShoppingCart', component: ShoppingCart, label: 'shopping' },
  { name: 'Home', component: Home, label: 'home' },
  { name: 'Car', component: Car, label: 'transport' },
  { name: 'Utensils', component: Utensils, label: 'food' },
  { name: 'Gamepad2', component: Gamepad2, label: 'entertainment' },
  { name: 'Heart', component: Heart, label: 'health' },
  { name: 'GraduationCap', component: GraduationCap, label: 'education' },
  { name: 'Briefcase', component: Briefcase, label: 'work' },
  { name: 'Plane', component: Plane, label: 'travel' },
  { name: 'Gift', component: Gift, label: 'gifts' },
  { name: 'DollarSign', component: DollarSign, label: 'money' },
  { name: 'CreditCard', component: CreditCard, label: 'payment' },
  { name: 'Smartphone', component: Smartphone, label: 'technology' },
  { name: 'TrendingUp', component: TrendingUp, label: 'investment' },
];

const AVAILABLE_COLORS: ColorData[] = [
  { name: 'emerald', value: 'emerald', hex: '#10b981' },
  { name: 'blue', value: 'blue', hex: '#3b82f6' },
  { name: 'purple', value: 'purple', hex: '#8b5cf6' },
  { name: 'pink', value: 'pink', hex: '#ec4899' },
  { name: 'orange', value: 'orange', hex: '#f97316' },
  { name: 'red', value: 'red', hex: '#ef4444' },
  { name: 'yellow', value: 'yellow', hex: '#eab308' },
  { name: 'green', value: 'green', hex: '#22c55e' },
  { name: 'indigo', value: 'indigo', hex: '#6366f1' },
  { name: 'teal', value: 'teal', hex: '#14b8a6' },
  { name: 'rose', value: 'rose', hex: '#f43f5e' },
  { name: 'cyan', value: 'cyan', hex: '#06b6d4' },
];

// ==================== Mock Data ====================

const INITIAL_CATEGORIES: Category[] = [
  {
    id: '1',
    name: 'Groceries',
    icon: 'ShoppingCart',
    color: 'emerald',
    type: 'expense',
    limit: 800,
    limitPeriod: 'monthly',
    enabled: true,
    transactionCount: 15,
    totalSpent: 645,
    description: 'Food and household items',
  },
  {
    id: '2',
    name: 'Housing',
    icon: 'Home',
    color: 'blue',
    type: 'expense',
    limit: 1500,
    limitPeriod: 'monthly',
    enabled: true,
    transactionCount: 3,
    totalSpent: 1500,
    description: 'Rent, utilities, maintenance',
  },
  {
    id: '3',
    name: 'Transportation',
    icon: 'Car',
    color: 'purple',
    type: 'expense',
    limit: 400,
    limitPeriod: 'monthly',
    enabled: true,
    transactionCount: 8,
    totalSpent: 285,
    description: 'Gas, parking, maintenance',
  },
  {
    id: '4',
    name: 'Dining Out',
    icon: 'Utensils',
    color: 'orange',
    type: 'expense',
    limit: 300,
    limitPeriod: 'monthly',
    enabled: true,
    transactionCount: 12,
    totalSpent: 220,
  },
  {
    id: '5',
    name: 'Entertainment',
    icon: 'Gamepad2',
    color: 'pink',
    type: 'expense',
    limit: 200,
    limitPeriod: 'monthly',
    enabled: true,
    transactionCount: 6,
    totalSpent: 120,
  },
  {
    id: '6',
    name: 'Healthcare',
    icon: 'Heart',
    color: 'red',
    type: 'expense',
    limit: 300,
    limitPeriod: 'monthly',
    enabled: true,
    transactionCount: 2,
    totalSpent: 70,
  },
  {
    id: '7',
    name: 'Salary',
    icon: 'DollarSign',
    color: 'green',
    type: 'income',
    enabled: true,
    transactionCount: 1,
    totalSpent: 2600,
    description: 'Monthly salary income',
  },
  {
    id: '8',
    name: 'Gifts',
    icon: 'Gift',
    color: 'yellow',
    type: 'income',
    enabled: true,
    transactionCount: 0,
    totalSpent: 0,
    description: 'Gift money received',
  },
];

// ==================== Helper Functions ====================

const getIconComponent = (iconName: string): typeof ShoppingCart => {
  const iconData = AVAILABLE_ICONS.find((icon) => icon.name === iconName);
  return iconData ? iconData.component : ShoppingCart;
};

const getColorHex = (colorName: string): string => {
  const colorData = AVAILABLE_COLORS.find((color) => color.value === colorName);
  return colorData ? colorData.hex : '#10b981';
};

interface LimitStatus {
  status: 'over' | 'warning' | 'good';
  color: string;
  icon: typeof AlertTriangle;
}

const getLimitStatus = (category: Category): LimitStatus | null => {
  if (!category.limit || category.type === 'income') return null;

  const percentage = (category.totalSpent / category.limit) * 100;

  if (percentage >= 100) {
    return { status: 'over', color: 'red.400', icon: AlertTriangle };
  }
  if (percentage >= 80) {
    return { status: 'warning', color: 'yellow.400', icon: AlertTriangle };
  }
  return { status: 'good', color: 'green.400', icon: CheckCircle };
};

// ==================== Sub-Components ====================

interface CategoryCardProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (categoryId: string) => void;
  onToggle: (categoryId: string) => void;
  t: (key: string, fallback: string) => string;
}

const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onEdit,
  onDelete,
  onToggle,
  t,
}) => {
  const limitStatus = getLimitStatus(category);
  const IconComponent = getIconComponent(category.icon);
  const colorHex = getColorHex(category.color);

  const handleDelete = useCallback(() => {
    Alert.alert(
      t('budget:categoriesManager.deleteCategory', 'Delete Category'),
      t('budget:categoriesManager.deleteConfirm', 'Are you sure you want to delete "{{categoryName}}"?', {
        categoryName: category.name,
        count: category.transactionCount,
      }),
      [
        {
          text: t('budget:categoriesManager.form.cancel', 'Cancel'),
          style: 'cancel',
        },
        {
          text: t('budget:categoriesManager.deleteCategory', 'Delete'),
          style: 'destructive',
          onPress: () => onDelete(category.id),
        },
      ]
    );
  }, [category, onDelete, t]);

  return (
    <Box
      bg="white"
      borderRadius="2xl"
      p={4}
      mb={4}
      opacity={category.enabled ? 1 : 0.5}
      shadow={2}
      accessibilityLabel={t(
        'budget:categoriesManager.accessibility.categoryCard',
        '{{name}} category card',
        { name: category.name }
      )}
      accessibilityRole="button"
    >
      {/* Header */}
      <HStack justifyContent="space-between" alignItems="flex-start" mb={3}>
        <HStack space={3} flex={1}>
          <Box
            bg={colorHex}
            p={3}
            borderRadius="xl"
            shadow={2}
            accessibilityLabel={`${category.name} ${t('budget:categoriesManager.form.icon', 'Icon')}`}
          >
            <Icon as={IconComponent} size="lg" color="white" />
          </Box>
          <VStack flex={1}>
            <Text fontSize="lg" fontWeight="bold" color="gray.800">
              {category.name}
            </Text>
            <Badge
              colorScheme={category.type === 'income' ? 'green' : 'gray'}
              mt={1}
              alignSelf="flex-start"
            >
              {category.type === 'income'
                ? t('budget:categoriesManager.form.typeIncome', 'Income')
                : t('budget:categoriesManager.form.typeExpense', 'Expense')}
            </Badge>
          </VStack>
        </HStack>

        {/* Actions */}
        <HStack space={2} alignItems="center">
          <Switch
            size="sm"
            isChecked={category.enabled}
            onValueChange={() => onToggle(category.id)}
            accessibilityLabel={t(
              'budget:categoriesManager.accessibility.toggleSwitch',
              'Toggle {{name}} category',
              { name: category.name }
            )}
            accessibilityHint={
              category.enabled
                ? t('budget:categoriesManager.card.enabled', 'Enabled')
                : t('budget:categoriesManager.card.disabled', 'Disabled')
            }
          />
          <Button
            variant="ghost"
            size="sm"
            onPress={() => onEdit(category)}
            accessibilityLabel={t(
              'budget:categoriesManager.accessibility.editButton',
              'Edit {{name}} category',
              { name: category.name }
            )}
          >
            <Icon as={Edit} size="sm" color="gray.600" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onPress={handleDelete}
            accessibilityLabel={t(
              'budget:categoriesManager.accessibility.deleteButton',
              'Delete {{name}} category',
              { name: category.name }
            )}
          >
            <Icon as={Trash2} size="sm" color="red.500" />
          </Button>
        </HStack>
      </HStack>

      {/* Description */}
      {category.description && (
        <Text fontSize="sm" color="gray.600" mb={3}>
          {category.description}
        </Text>
      )}

      {/* Stats */}
      <VStack space={3}>
        <HStack justifyContent="space-between">
          <Text fontSize="sm" color="gray.600">
            {t('budget:categoriesManager.card.transactions', 'Transactions')}
          </Text>
          <Text fontSize="sm" fontWeight="bold" color="gray.800">
            {category.transactionCount}
          </Text>
        </HStack>

        <HStack justifyContent="space-between">
          <Text fontSize="sm" color="gray.600">
            {category.type === 'income'
              ? t('budget:categoriesManager.card.totalEarned', 'Total Earned')
              : t('budget:categoriesManager.card.totalSpent', 'Total Spent')}
          </Text>
          <Text
            fontSize="sm"
            fontWeight="bold"
            color={category.type === 'income' ? 'green.500' : 'gray.800'}
          >
            ${category.totalSpent.toLocaleString()}
          </Text>
        </HStack>

        {/* Limit Progress */}
        {category.limit && category.type === 'expense' && (
          <>
            <HStack justifyContent="space-between" alignItems="center">
              <Text fontSize="sm" color="gray.600">
                {t('budget:categoriesManager.card.limit', 'Limit ({{period}})', {
                  period: category.limitPeriod || 'monthly',
                })}
              </Text>
              <HStack space={1} alignItems="center">
                {limitStatus && (
                  <Icon as={limitStatus.icon} size="xs" color={limitStatus.color} />
                )}
                <Text fontSize="sm" fontWeight="bold" color="gray.800">
                  ${category.limit.toLocaleString()}
                </Text>
              </HStack>
            </HStack>

            {/* Progress Bar */}
            <VStack space={1}>
              <HStack justifyContent="space-between">
                <Text fontSize="xs" color="gray.500">
                  ${category.totalSpent}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  ${category.limit}
                </Text>
              </HStack>
              <Box
                bg="gray.200"
                borderRadius="full"
                h={2}
                overflow="hidden"
                accessibilityLabel={t(
                  'budget:categoriesManager.accessibility.progressBar',
                  'Spending progress: {{percentage}} percent of limit',
                  {
                    percentage: Math.min(
                      ((category.totalSpent / category.limit) * 100).toFixed(0),
                      '100'
                    ),
                  }
                )}
                accessibilityRole="progressbar"
                accessibilityValue={{
                  min: 0,
                  max: 100,
                  now: Math.min((category.totalSpent / category.limit) * 100, 100),
                }}
              >
                <Box
                  bg={
                    (category.totalSpent / category.limit) * 100 >= 100
                      ? 'red.500'
                      : (category.totalSpent / category.limit) * 100 >= 80
                      ? 'yellow.500'
                      : 'green.500'
                  }
                  h="100%"
                  w={`${Math.min((category.totalSpent / category.limit) * 100, 100)}%`}
                />
              </Box>
              <Text fontSize="xs" color="gray.500" textAlign="center">
                {t('budget:categoriesManager.card.used', '{{percentage}}% used', {
                  percentage: ((category.totalSpent / category.limit) * 100).toFixed(1),
                })}
              </Text>
            </VStack>
          </>
        )}
      </VStack>
    </Box>
  );
};

interface CategoryFormProps {
  category: NewCategory | Category;
  isEditing: boolean;
  onSave: () => void;
  onChange: (updates: Partial<NewCategory | Category>) => void;
  onCancel: () => void;
  t: (key: string, fallback: string) => string;
}

const CategoryForm: React.FC<CategoryFormProps> = ({
  category,
  isEditing,
  onSave,
  onChange,
  onCancel,
  t,
}) => {
  const colorHex = getColorHex(category.color);
  const IconComponent = getIconComponent(category.icon);

  return (
    <ScrollView>
      <VStack space={4} p={4}>
        {/* Category Name */}
        <FormControl isRequired>
          <FormControl.Label>
            {t('budget:categoriesManager.form.categoryName', 'Category Name')}
          </FormControl.Label>
          <Input
            value={category.name}
            onChangeText={(text) => onChange({ name: text })}
            placeholder={t(
              'budget:categoriesManager.form.categoryNamePlaceholder',
              'e.g., Groceries'
            )}
            size="lg"
            bg="white"
            accessibilityLabel={t(
              'budget:categoriesManager.form.categoryName',
              'Category Name'
            )}
          />
        </FormControl>

        {/* Type and Icon */}
        <HStack space={4}>
          <FormControl flex={1}>
            <FormControl.Label>
              {t('budget:categoriesManager.form.type', 'Type')}
            </FormControl.Label>
            <Select
              selectedValue={category.type}
              onValueChange={(value) => onChange({ type: value as 'income' | 'expense' })}
              size="lg"
              bg="white"
              accessibilityLabel={t('budget:categoriesManager.form.type', 'Type')}
              _selectedItem={{
                bg: 'violet.100',
                endIcon: <CheckIcon size="5" />,
              }}
            >
              <Select.Item
                label={t('budget:categoriesManager.form.typeExpense', 'Expense')}
                value="expense"
              />
              <Select.Item
                label={t('budget:categoriesManager.form.typeIncome', 'Income')}
                value="income"
              />
            </Select>
          </FormControl>

          <FormControl flex={1}>
            <FormControl.Label>
              {t('budget:categoriesManager.form.icon', 'Icon')}
            </FormControl.Label>
            <Select
              selectedValue={category.icon}
              onValueChange={(value) => onChange({ icon: value })}
              size="lg"
              bg="white"
              accessibilityLabel={t('budget:categoriesManager.form.selectIcon', 'Select Icon')}
              _selectedItem={{
                bg: 'violet.100',
                endIcon: <CheckIcon size="5" />,
              }}
            >
              {AVAILABLE_ICONS.map((icon) => (
                <Select.Item
                  key={icon.name}
                  label={t(`budget:categoriesManager.icons.${icon.label}`, icon.label)}
                  value={icon.name}
                />
              ))}
            </Select>
          </FormControl>
        </HStack>

        {/* Color Selection */}
        <FormControl>
          <FormControl.Label>
            {t('budget:categoriesManager.form.color', 'Color')}
          </FormControl.Label>
          <HStack space={2} flexWrap="wrap">
            {AVAILABLE_COLORS.map((color) => (
              <Pressable
                key={color.value}
                onPress={() => onChange({ color: color.value })}
                w={12}
                h={12}
                borderRadius="xl"
                bg={color.hex}
                borderWidth={2}
                borderColor={category.color === color.value ? 'white' : 'transparent'}
                shadow={category.color === color.value ? 4 : 1}
                mb={2}
                accessibilityLabel={t(
                  'budget:categoriesManager.accessibility.colorButton',
                  'Select {{color}} color',
                  { color: t(`budget:categoriesManager.colors.${color.name}`, color.name) }
                )}
                accessibilityRole="button"
                accessibilityState={{ selected: category.color === color.value }}
              />
            ))}
          </HStack>
        </FormControl>

        {/* Spending Limit (Expense only) */}
        {category.type === 'expense' && (
          <Box bg="gray.100" p={4} borderRadius="xl">
            <FormControl.Label fontWeight="bold" mb={2}>
              {t('budget:categoriesManager.form.spendingLimit', 'Spending Limit (Optional)')}
            </FormControl.Label>

            <HStack space={4}>
              <FormControl flex={1}>
                <FormControl.Label fontSize="sm">
                  {t('budget:categoriesManager.form.amount', 'Amount')}
                </FormControl.Label>
                <Input
                  value={category.limit?.toString() || ''}
                  onChangeText={(text) =>
                    onChange({ limit: text ? Number(text) : undefined })
                  }
                  placeholder={t(
                    'budget:categoriesManager.form.amountPlaceholder',
                    '0.00'
                  )}
                  keyboardType="numeric"
                  size="lg"
                  bg="white"
                  InputLeftElement={
                    <Icon as={DollarSign} size="sm" ml={3} color="gray.400" />
                  }
                  accessibilityLabel={t('budget:categoriesManager.form.amount', 'Amount')}
                />
              </FormControl>

              <FormControl flex={1}>
                <FormControl.Label fontSize="sm">
                  {t('budget:categoriesManager.form.period', 'Period')}
                </FormControl.Label>
                <Select
                  selectedValue={category.limitPeriod || 'monthly'}
                  onValueChange={(value) =>
                    onChange({ limitPeriod: value as 'weekly' | 'monthly' | 'yearly' })
                  }
                  size="lg"
                  bg="white"
                  accessibilityLabel={t('budget:categoriesManager.form.period', 'Period')}
                  _selectedItem={{
                    bg: 'violet.100',
                    endIcon: <CheckIcon size="5" />,
                  }}
                >
                  <Select.Item
                    label={t('budget:categoriesManager.form.periodWeekly', 'Weekly')}
                    value="weekly"
                  />
                  <Select.Item
                    label={t('budget:categoriesManager.form.periodMonthly', 'Monthly')}
                    value="monthly"
                  />
                  <Select.Item
                    label={t('budget:categoriesManager.form.periodYearly', 'Yearly')}
                    value="yearly"
                  />
                </Select>
              </FormControl>
            </HStack>
          </Box>
        )}

        {/* Description */}
        <FormControl>
          <FormControl.Label>
            {t('budget:categoriesManager.form.description', 'Description (Optional)')}
          </FormControl.Label>
          <Input
            value={category.description || ''}
            onChangeText={(text) => onChange({ description: text })}
            placeholder={t(
              'budget:categoriesManager.form.descriptionPlaceholder',
              'Add a description...'
            )}
            size="lg"
            bg="white"
            accessibilityLabel={t(
              'budget:categoriesManager.form.description',
              'Description (Optional)'
            )}
          />
        </FormControl>

        {/* Action Buttons */}
        <HStack space={3} pt={4}>
          <Button
            flex={1}
            variant="outline"
            onPress={onCancel}
            size="lg"
            accessibilityLabel={t('budget:categoriesManager.form.cancel', 'Cancel')}
          >
            {t('budget:categoriesManager.form.cancel', 'Cancel')}
          </Button>
          <Button
            flex={1}
            onPress={onSave}
            size="lg"
            bg="green.500"
            _pressed={{ bg: 'green.600' }}
            leftIcon={<Icon as={Save} size="sm" color="white" />}
            accessibilityLabel={
              isEditing
                ? t('budget:categoriesManager.form.update', 'Update')
                : t('budget:categoriesManager.form.create', 'Create')
            }
          >
            {isEditing
              ? t('budget:categoriesManager.form.update', 'Update')
              : t('budget:categoriesManager.form.create', 'Create')}
          </Button>
        </HStack>
      </VStack>
    </ScrollView>
  );
};

// ==================== Main Component ====================

const CategoriesManagerScreen: React.FC = () => {
  const { t } = useI18n();
  const theme = useTheme();

  // State
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [selectedTab, setSelectedTab] = useState<TabFilter>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategory, setNewCategory] = useState<NewCategory>({
    name: '',
    icon: 'ShoppingCart',
    color: 'emerald',
    type: 'expense',
    limitPeriod: 'monthly',
  });

  // Filtered categories
  const filteredCategories = useMemo(() => {
    if (selectedTab === 'all') return categories;
    return categories.filter((cat) => cat.type === selectedTab);
  }, [categories, selectedTab]);

  // Handlers
  const handleAddCategory = useCallback(() => {
    const id = Date.now().toString();
    const category: Category = {
      id,
      ...newCategory,
      enabled: true,
      transactionCount: 0,
      totalSpent: 0,
    };

    setCategories((prev) => [...prev, category]);
    setNewCategory({
      name: '',
      icon: 'ShoppingCart',
      color: 'emerald',
      type: 'expense',
      limitPeriod: 'monthly',
    });
    setIsAddModalOpen(false);
  }, [newCategory]);

  const handleEditCategory = useCallback((category: Category) => {
    setEditingCategory(category);
  }, []);

  const handleUpdateCategory = useCallback(() => {
    if (!editingCategory) return;

    setCategories((prev) =>
      prev.map((cat) => (cat.id === editingCategory.id ? editingCategory : cat))
    );
    setEditingCategory(null);
  }, [editingCategory]);

  const handleDeleteCategory = useCallback((categoryId: string) => {
    setCategories((prev) => prev.filter((cat) => cat.id !== categoryId));
  }, []);

  const handleToggleCategory = useCallback((categoryId: string) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, enabled: !cat.enabled } : cat
      )
    );
  }, []);

  return (
    <Box flex={1} safeArea>
      <LinearGradient
        colors={['#7c3aed', '#a855f7', '#ec4899']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView px={4} py={6}>
            {/* Header */}
            <VStack space={4} mb={6}>
              <HStack justifyContent="space-between" alignItems="center">
                <HStack space={2} alignItems="center" flex={1}>
                  <Icon as={Settings} size="2xl" color="blue.200" />
                  <VStack flex={1}>
                    <HStack space={2} alignItems="center">
                      <Text fontSize="2xl" fontWeight="bold" color="white">
                        {t('budget:categoriesManager.title', 'Categories Manager')}
                      </Text>
                      <Icon as={Sparkles} size="md" color="yellow.300" />
                    </HStack>
                    <Text fontSize="sm" color="white" opacity={0.8}>
                      {t(
                        'budget:categoriesManager.subtitle',
                        'Organize your income and expenses with custom categories'
                      )}
                    </Text>
                  </VStack>
                </HStack>

                <Button
                  onPress={() => setIsAddModalOpen(true)}
                  bg="blue.500"
                  _pressed={{ bg: 'blue.600' }}
                  borderRadius="full"
                  leftIcon={<Icon as={Plus} size="sm" color="white" />}
                  shadow={4}
                  accessibilityLabel={t(
                    'budget:categoriesManager.addCategory',
                    'Add Category'
                  )}
                  accessibilityHint={t(
                    'budget:categoriesManager.createDescription',
                    'Add a new category to organize your transactions'
                  )}
                >
                  {t('budget:categoriesManager.addCategory', 'Add Category')}
                </Button>
              </HStack>

              {/* Tabs */}
              <HStack space={2}>
                <Button
                  flex={1}
                  variant={selectedTab === 'all' ? 'solid' : 'outline'}
                  bg={selectedTab === 'all' ? 'white' : 'transparent'}
                  _text={{
                    color: selectedTab === 'all' ? 'violet.600' : 'white',
                    fontWeight: 'bold',
                  }}
                  borderColor="white"
                  borderWidth={2}
                  borderRadius="full"
                  onPress={() => setSelectedTab('all')}
                  accessibilityLabel={t('budget:categoriesManager.tabs.all', 'All')}
                  accessibilityState={{ selected: selectedTab === 'all' }}
                >
                  {t('budget:categoriesManager.tabs.all', 'All')} ({categories.length})
                </Button>
                <Button
                  flex={1}
                  variant={selectedTab === 'expense' ? 'solid' : 'outline'}
                  bg={selectedTab === 'expense' ? 'white' : 'transparent'}
                  _text={{
                    color: selectedTab === 'expense' ? 'violet.600' : 'white',
                    fontWeight: 'bold',
                  }}
                  borderColor="white"
                  borderWidth={2}
                  borderRadius="full"
                  onPress={() => setSelectedTab('expense')}
                  accessibilityLabel={t('budget:categoriesManager.tabs.expenses', 'Expenses')}
                  accessibilityState={{ selected: selectedTab === 'expense' }}
                >
                  {t('budget:categoriesManager.tabs.expenses', 'Expenses')} (
                  {categories.filter((c) => c.type === 'expense').length})
                </Button>
                <Button
                  flex={1}
                  variant={selectedTab === 'income' ? 'solid' : 'outline'}
                  bg={selectedTab === 'income' ? 'white' : 'transparent'}
                  _text={{
                    color: selectedTab === 'income' ? 'violet.600' : 'white',
                    fontWeight: 'bold',
                  }}
                  borderColor="white"
                  borderWidth={2}
                  borderRadius="full"
                  onPress={() => setSelectedTab('income')}
                  accessibilityLabel={t('budget:categoriesManager.tabs.income', 'Income')}
                  accessibilityState={{ selected: selectedTab === 'income' }}
                >
                  {t('budget:categoriesManager.tabs.income', 'Income')} (
                  {categories.filter((c) => c.type === 'income').length})
                </Button>
              </HStack>
            </VStack>

            {/* Categories List */}
            {filteredCategories.length > 0 ? (
              filteredCategories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onEdit={handleEditCategory}
                  onDelete={handleDeleteCategory}
                  onToggle={handleToggleCategory}
                  t={t}
                />
              ))
            ) : (
              <Box bg="white" borderRadius="2xl" p={12} alignItems="center">
                <Icon as={Target} size="4xl" color="gray.300" mb={4} />
                <Text fontSize="xl" fontWeight="bold" color="gray.800" mb={2}>
                  {t('budget:categoriesManager.emptyState.title', 'No categories found')}
                </Text>
                <Text fontSize="sm" color="gray.600" mb={4} textAlign="center">
                  {t(
                    'budget:categoriesManager.emptyState.description',
                    'Create your first category to start organizing your transactions.'
                  )}
                </Text>
                <Button
                  onPress={() => setIsAddModalOpen(true)}
                  bg="violet.500"
                  _pressed={{ bg: 'violet.600' }}
                  leftIcon={<Icon as={Plus} size="sm" color="white" />}
                >
                  {t('budget:categoriesManager.addCategory', 'Add Category')}
                </Button>
              </Box>
            )}
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Add Category Modal */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          size="full"
          accessibilityLabel={t('budget:categoriesManager.createNew', 'Create New Category')}
        >
          <Modal.Content maxHeight="90%">
            <Modal.CloseButton />
            <Modal.Header bg="violet.500">
              <Text fontSize="lg" fontWeight="bold" color="white">
                {t('budget:categoriesManager.createNew', 'Create New Category')}
              </Text>
              <Text fontSize="sm" color="white" opacity={0.8}>
                {t(
                  'budget:categoriesManager.createDescription',
                  'Add a new category to organize your transactions and set spending limits.'
                )}
              </Text>
            </Modal.Header>
            <Modal.Body p={0}>
              <CategoryForm
                category={newCategory}
                isEditing={false}
                onSave={handleAddCategory}
                onChange={(updates) => setNewCategory((prev) => ({ ...prev, ...updates }))}
                onCancel={() => setIsAddModalOpen(false)}
                t={t}
              />
            </Modal.Body>
          </Modal.Content>
        </Modal>

        {/* Edit Category Modal */}
        <Modal
          isOpen={!!editingCategory}
          onClose={() => setEditingCategory(null)}
          size="full"
          accessibilityLabel={t('budget:categoriesManager.editCategory', 'Edit Category')}
        >
          <Modal.Content maxHeight="90%">
            <Modal.CloseButton />
            <Modal.Header bg="violet.500">
              <Text fontSize="lg" fontWeight="bold" color="white">
                {t('budget:categoriesManager.editCategory', 'Edit Category')}
              </Text>
              <Text fontSize="sm" color="white" opacity={0.8}>
                {t(
                  'budget:categoriesManager.editDescription',
                  'Update your category settings and spending limits.'
                )}
              </Text>
            </Modal.Header>
            <Modal.Body p={0}>
              {editingCategory && (
                <CategoryForm
                  category={editingCategory}
                  isEditing={true}
                  onSave={handleUpdateCategory}
                  onChange={(updates) =>
                    setEditingCategory((prev) => (prev ? { ...prev, ...updates } : null))
                  }
                  onCancel={() => setEditingCategory(null)}
                  t={t}
                />
              )}
            </Modal.Body>
          </Modal.Content>
        </Modal>
      </LinearGradient>
    </Box>
  );
};

export default CategoriesManagerScreen;
