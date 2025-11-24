/**
 * QuickAddFAB Component
 *
 * Floating Action Button for quick meal addition
 * Opens bottom sheet with recent meals, favorites, and smart suggestions
 *
 * MEAL-014 Implementation
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  IconButton,
  Button,
  Actionsheet,
  useDisclose,
  ScrollView,
  Badge,
  Pressable,
  Heading,
  Divider,
} from 'native-base';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  FadeIn,
  SlideInDown,
} from 'react-native-reanimated';
import { theme } from '@/config/theme';
import { Recipe, PlannedMeal } from '../../types/meals';
import { mediumHaptic, successHaptic } from '../../utils/haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MealTemplate {
  id: string;
  name: string;
  description: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  mealTypes: string[];
  recipes: string[]; // Recipe IDs
}

interface SmartSuggestion {
  recipe: Recipe;
  reason: string;
  confidence: number; // 0-1
}

interface QuickAddFABProps {
  recentMeals: PlannedMeal[];
  favoriteMeals: PlannedMeal[];
  templates: MealTemplate[];
  smartSuggestions: SmartSuggestion[];
  onMealSelect: (meal: PlannedMeal | Recipe, mealType?: string) => void;
  onTemplateSelect: (template: MealTemplate) => void;
  onVoiceInput?: () => void;
  position?: 'bottom-right' | 'bottom-center' | 'bottom-left';
  showPulse?: boolean;
}

const MEAL_TYPE_COLORS = {
  breakfast: '#fbbf24',
  lunch: '#fb923c',
  dinner: '#60a5fa',
  snack: '#34d399',
};

export const QuickAddFAB: React.FC<QuickAddFABProps> = ({
  recentMeals,
  favoriteMeals,
  templates,
  smartSuggestions,
  onMealSelect,
  onTemplateSelect,
  onVoiceInput,
  position = 'bottom-right',
  showPulse = false,
}) => {
  const { t } = useTranslation();
  const { isOpen, onOpen, onClose } = useDisclose();
  const [selectedTab, setSelectedTab] = useState<'recent' | 'favorites' | 'templates' | 'suggestions'>(
    'recent'
  );

  // Pulse animation for FAB
  const scale = useSharedValue(1);

  React.useEffect(() => {
    if (showPulse) {
      scale.value = withRepeat(
        withSequence(
          withSpring(1.1, { damping: 2 }),
          withSpring(1, { damping: 2 })
        ),
        -1,
        false
      );
    } else {
      scale.value = withSpring(1);
    }
  }, [showPulse, scale]);

  const animatedFABStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleFABPress = useCallback(() => {
    mediumHaptic();
    onOpen();
  }, [onOpen]);

  const handleMealSelect = useCallback(
    (item: PlannedMeal | Recipe | SmartSuggestion) => {
      successHaptic();

      if ('confidence' in item) {
        // SmartSuggestion
        onMealSelect(item.recipe);
      } else {
        onMealSelect(item);
      }

      onClose();
    },
    [onMealSelect, onClose]
  );

  const handleTemplateSelect = useCallback(
    (template: MealTemplate) => {
      successHaptic();
      onTemplateSelect(template);
      onClose();
    },
    [onTemplateSelect, onClose]
  );

  const handleVoiceInput = useCallback(() => {
    mediumHaptic();
    onVoiceInput?.();
    onClose();
  }, [onVoiceInput, onClose]);

  const renderMealCard = useCallback(
    (meal: PlannedMeal, index: number) => {
      const colorScheme = MEAL_TYPE_COLORS[meal.mealType] || theme.colors.primary;

      return (
        <Animated.View
          key={`${meal.id}-${index}`}
          entering={SlideInDown.delay(index * 50)}
          style={styles.mealCard}
        >
          <Pressable onPress={() => handleMealSelect(meal)}>
            <LinearGradient
              colors={[colorScheme, `${colorScheme}CC`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mealCardGradient}
            >
              {meal.recipe?.imageUrl && (
                <Box style={styles.mealImageContainer}>
                  <Icon
                    as={MaterialCommunityIcons}
                    name="silverware-fork-knife"
                    size={8}
                    color="white"
                  />
                </Box>
              )}
              <VStack space={1} flex={1}>
                <Text style={styles.mealCardTitle} numberOfLines={2}>
                  {meal.recipe?.title || meal.customMeal}
                </Text>
                {meal.recipe && (
                  <HStack space={2} alignItems="center">
                    <Text style={styles.mealCardMeta}>
                      {meal.recipe.nutrition.calories} cal
                    </Text>
                    <Text style={styles.mealCardMeta}>•</Text>
                    <Text style={styles.mealCardMeta}>
                      {meal.recipe.prepTime + meal.recipe.cookTime} min
                    </Text>
                  </HStack>
                )}
              </VStack>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      );
    },
    [handleMealSelect]
  );

  const renderSuggestionCard = useCallback(
    (suggestion: SmartSuggestion, index: number) => {
      const confidenceColor =
        suggestion.confidence > 0.8
          ? theme.colors.success
          : suggestion.confidence > 0.6
          ? theme.colors.warning
          : theme.colors.secondary;

      return (
        <Animated.View
          key={`${suggestion.recipe.id}-${index}`}
          entering={SlideInDown.delay(index * 50)}
          style={styles.suggestionCard}
        >
          <Pressable onPress={() => handleMealSelect(suggestion)}>
            <VStack space={2}>
              <HStack justifyContent="space-between" alignItems="center">
                <Text style={styles.suggestionTitle} numberOfLines={1} flex={1}>
                  {suggestion.recipe.title}
                </Text>
                <Badge colorScheme="success" variant="subtle" borderRadius="full">
                  {Math.round(suggestion.confidence * 100)}%
                </Badge>
              </HStack>
              <Text style={styles.suggestionReason} numberOfLines={2}>
                <Icon
                  as={MaterialCommunityIcons}
                  name="lightbulb-on"
                  size={4}
                  color={confidenceColor}
                />{' '}
                {suggestion.reason}
              </Text>
              <HStack space={2}>
                <Text style={styles.suggestionMeta}>
                  {suggestion.recipe.nutrition.calories} cal
                </Text>
                <Text style={styles.suggestionMeta}>•</Text>
                <Text style={styles.suggestionMeta}>
                  {suggestion.recipe.prepTime + suggestion.recipe.cookTime} min
                </Text>
              </HStack>
            </VStack>
          </Pressable>
        </Animated.View>
      );
    },
    [handleMealSelect]
  );

  const renderTemplateCard = useCallback(
    (template: MealTemplate, index: number) => {
      return (
        <Animated.View
          key={template.id}
          entering={SlideInDown.delay(index * 50)}
          style={styles.templateCard}
        >
          <Pressable onPress={() => handleTemplateSelect(template)}>
            <HStack space={3} alignItems="center">
              <Box style={styles.templateIconContainer}>
                <Icon
                  as={MaterialCommunityIcons}
                  name={template.icon as any}
                  size={8}
                  color={theme.colors.primary}
                />
              </Box>
              <VStack flex={1} space={1}>
                <Text style={styles.templateTitle}>{template.name}</Text>
                <Text style={styles.templateDescription} numberOfLines={2}>
                  {template.description}
                </Text>
                <HStack space={1} flexWrap="wrap">
                  {template.mealTypes.map((type) => (
                    <Badge
                      key={type}
                      colorScheme="primary"
                      variant="subtle"
                      size="sm"
                      borderRadius="full"
                    >
                      {type}
                    </Badge>
                  ))}
                </HStack>
              </VStack>
              <Icon
                as={Ionicons}
                name="chevron-forward"
                size={5}
                color={theme.colors.text.secondary}
              />
            </HStack>
          </Pressable>
        </Animated.View>
      );
    },
    [handleTemplateSelect]
  );

  const tabs = [
    { key: 'recent', label: t('meals.recent', 'Recent'), count: recentMeals.length },
    { key: 'favorites', label: t('meals.favorites', 'Favorites'), count: favoriteMeals.length },
    { key: 'suggestions', label: t('meals.suggestions', 'Suggestions'), count: smartSuggestions.length },
    { key: 'templates', label: t('meals.templates', 'Templates'), count: templates.length },
  ] as const;

  return (
    <>
      {/* Floating Action Button */}
      <Animated.View
        style={[
          styles.fab,
          position === 'bottom-center' && styles.fabCenter,
          position === 'bottom-left' && styles.fabLeft,
          animatedFABStyle,
        ]}
      >
        <TouchableOpacity
          onPress={handleFABPress}
          activeOpacity={0.8}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('meals.quickAddMeal', 'Quick add meal')}
        >
          <LinearGradient
            colors={[theme.colors.primary, '#2563eb']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGradient}
          >
            <Icon as={Ionicons} name="add" size={8} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Quick Add Bottom Sheet */}
      <Actionsheet isOpen={isOpen} onClose={onClose}>
        <Actionsheet.Content style={styles.bottomSheetContent}>
          {/* Header */}
          <HStack justifyContent="space-between" alignItems="center" width="100%" mb={4}>
            <Heading size="md">{t('meals.quickAddMeal', 'Quick Add Meal')}</Heading>
            <IconButton
              icon={<Icon as={Ionicons} name="close" size={6} />}
              onPress={onClose}
              variant="ghost"
            />
          </HStack>

          {/* Voice Input Button (if available) */}
          {onVoiceInput && (
            <Button
              leftIcon={<Icon as={Ionicons} name="mic" size={5} />}
              variant="outline"
              colorScheme="primary"
              mb={4}
              width="100%"
              onPress={handleVoiceInput}
            >
              {t('meals.addByVoice', 'Add by voice (coming soon)')}
            </Button>
          )}

          {/* Tab Navigation */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
            <HStack space={2} mb={4}>
              {tabs.map((tab) => (
                <Pressable
                  key={tab.key}
                  onPress={() => {
                    mediumHaptic();
                    setSelectedTab(tab.key);
                  }}
                  style={[
                    styles.tab,
                    selectedTab === tab.key && styles.tabActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      selectedTab === tab.key && styles.tabTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                  {tab.count > 0 && (
                    <Badge
                      colorScheme={selectedTab === tab.key ? 'light' : 'gray'}
                      variant="subtle"
                      borderRadius="full"
                      ml={2}
                    >
                      {tab.count}
                    </Badge>
                  )}
                </Pressable>
              ))}
            </HStack>
          </ScrollView>

          <Divider mb={4} />

          {/* Content */}
          <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
            {selectedTab === 'recent' && (
              <VStack space={2}>
                {recentMeals.length > 0 ? (
                  recentMeals.map((meal, index) => renderMealCard(meal, index))
                ) : (
                  <Text style={styles.emptyText}>
                    {t('meals.noRecentMeals', 'No recent meals yet')}
                  </Text>
                )}
              </VStack>
            )}

            {selectedTab === 'favorites' && (
              <VStack space={2}>
                {favoriteMeals.length > 0 ? (
                  favoriteMeals.map((meal, index) => renderMealCard(meal, index))
                ) : (
                  <Text style={styles.emptyText}>
                    {t('meals.noFavoriteMeals', 'No favorite meals yet')}
                  </Text>
                )}
              </VStack>
            )}

            {selectedTab === 'suggestions' && (
              <VStack space={2}>
                {smartSuggestions.length > 0 ? (
                  smartSuggestions.map((suggestion, index) => renderSuggestionCard(suggestion, index))
                ) : (
                  <Text style={styles.emptyText}>
                    {t('meals.noSuggestions', 'No suggestions available')}
                  </Text>
                )}
              </VStack>
            )}

            {selectedTab === 'templates' && (
              <VStack space={2}>
                {templates.length > 0 ? (
                  templates.map((template, index) => renderTemplateCard(template, index))
                ) : (
                  <Text style={styles.emptyText}>
                    {t('meals.noTemplates', 'No templates available')}
                  </Text>
                )}
              </VStack>
            )}
          </ScrollView>
        </Actionsheet.Content>
      </Actionsheet>
    </>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: theme.spacing.xl,
    right: theme.spacing.lg,
    zIndex: 1000,
  },
  fabCenter: {
    right: (SCREEN_WIDTH - 56) / 2,
  },
  fabLeft: {
    right: undefined,
    left: theme.spacing.lg,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.lg,
  },
  bottomSheetContent: {
    maxHeight: '80%',
    paddingBottom: theme.spacing.xl,
  },
  tabsContainer: {
    maxHeight: 50,
  },
  tab: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.background,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: theme.colors.primary,
  },
  tabText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.secondary,
  },
  tabTextActive: {
    color: theme.colors.text.inverse,
  },
  contentScroll: {
    width: '100%',
    maxHeight: 400,
  },
  mealCard: {
    marginBottom: theme.spacing.sm,
  },
  mealCardGradient: {
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  mealImageContainer: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  mealCardTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: 'white',
  },
  mealCardMeta: {
    fontSize: theme.typography.sizes.xs,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: theme.typography.weights.medium,
  },
  suggestionCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  suggestionTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  suggestionReason: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
  suggestionMeta: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
  },
  templateCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  templateIconContainer: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.md,
    backgroundColor: `${theme.colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  templateTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  templateDescription: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  emptyText: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    paddingVertical: theme.spacing.xl,
  },
});
