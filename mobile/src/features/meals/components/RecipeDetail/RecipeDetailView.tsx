import React, { useState, useCallback, useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Animated,
  Platform,
  Dimensions,
  Share,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  IconButton,
  Badge,
  Button,
  Divider,
  Checkbox,
  useToast,
  Menu,
  Heading,
} from 'native-base';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { Recipe } from '../../types/meals';
import { theme } from '@/config/theme';
import { useMealGamification } from '../../hooks/useMealGamification';

interface RecipeDetailViewProps {
  recipe: Recipe;
  onBack: () => void;
  onFavoritePress: () => void;
  onAddToMealPlan: () => void;
  onShare: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_HEIGHT = 300;

export const RecipeDetailView: React.FC<RecipeDetailViewProps> = ({
  recipe,
  onBack,
  onFavoritePress,
  onAddToMealPlan,
  onShare,
}) => {
  const { t } = useTranslation();
  const toast = useToast();
  const { onRecipeShared } = useMealGamification();
  const [scrollY] = useState(new Animated.Value(0));
  const [servingMultiplier, setServingMultiplier] = useState(1);
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(new Set());
  const [checkedSteps, setCheckedSteps] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'ingredients' | 'instructions' | 'nutrition'>('ingredients');

  // Calculate scaled ingredients
  const scaledIngredients = useMemo(() => {
    return recipe.ingredients.map((ing) => ({
      ...ing,
      amount: ing.amount * servingMultiplier,
    }));
  }, [recipe.ingredients, servingMultiplier]);

  // Parallax animation
  const imageTranslate = scrollY.interpolate({
    inputRange: [0, IMAGE_HEIGHT],
    outputRange: [0, -IMAGE_HEIGHT / 2],
    extrapolate: 'clamp',
  });

  const imageOpacity = scrollY.interpolate({
    inputRange: [0, IMAGE_HEIGHT / 2, IMAGE_HEIGHT],
    outputRange: [1, 0.8, 0.3],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, IMAGE_HEIGHT - 100, IMAGE_HEIGHT],
    outputRange: [0, 0, 1],
    extrapolate: 'clamp',
  });

  // Handlers
  const handleServingChange = useCallback((multiplier: number) => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setServingMultiplier(multiplier);
  }, []);

  const toggleIngredient = useCallback((id: string) => {
    setCheckedIngredients((prev) => {
      const updated = new Set(prev);
      if (updated.has(id)) {
        updated.delete(id);
      } else {
        updated.add(id);
      }
      return updated;
    });
  }, []);

  const toggleStep = useCallback((id: string) => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setCheckedSteps((prev) => {
      const updated = new Set(prev);
      if (updated.has(id)) {
        updated.delete(id);
      } else {
        updated.add(id);
      }
      return updated;
    });
  }, []);

  const handleShare = useCallback(async () => {
    try {
      await Share.share({
        message: `Check out this recipe: ${recipe.title}\n\n${recipe.description}`,
        title: recipe.title,
      });
      onRecipeShared();
      onShare();
    } catch (error) {
      console.error('Error sharing recipe:', error);
    }
  }, [recipe, onShare, onRecipeShared]);

  const handleFavorite = useCallback(() => {
    if (Platform.OS === 'ios') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onFavoritePress();
  }, [onFavoritePress]);

  const renderIngredients = () => (
    <VStack space={2}>
      {/* Serving Adjuster */}
      <Box style={styles.servingAdjuster}>
        <Text style={styles.sectionSubtitle}>{t('meals.servings')}</Text>
        <HStack space={2} alignItems="center">
          <IconButton
            icon={<Icon as={Ionicons} name="remove-circle-outline" size={7} />}
            onPress={() => handleServingChange(Math.max(0.5, servingMultiplier - 0.5))}
            isDisabled={servingMultiplier <= 0.5}
            colorScheme="primary"
          />
          <Text style={styles.servingValue}>
            {(recipe.servings * servingMultiplier).toFixed(0)}
          </Text>
          <IconButton
            icon={<Icon as={Ionicons} name="add-circle-outline" size={7} />}
            onPress={() => handleServingChange(Math.min(8, servingMultiplier + 0.5))}
            isDisabled={servingMultiplier >= 8}
            colorScheme="primary"
          />
        </HStack>
      </Box>

      <Divider />

      {/* Ingredients List */}
      <VStack space={3}>
        {scaledIngredients.map((ingredient) => (
          <Checkbox
            key={ingredient.id}
            value={ingredient.id}
            isChecked={checkedIngredients.has(ingredient.id)}
            onChange={() => toggleIngredient(ingredient.id)}
            colorScheme="success"
            size="md"
            _text={{
              fontSize: theme.typography.sizes.md,
              color: checkedIngredients.has(ingredient.id)
                ? theme.colors.text.secondary
                : theme.colors.text.primary,
              textDecorationLine: checkedIngredients.has(ingredient.id)
                ? 'line-through'
                : 'none',
            }}
          >
            <HStack space={2} alignItems="baseline" flex={1}>
              <Text style={styles.ingredientAmount}>
                {ingredient.amount % 1 === 0
                  ? ingredient.amount
                  : ingredient.amount.toFixed(1)}{' '}
                {ingredient.unit}
              </Text>
              <Text style={styles.ingredientName}>{ingredient.name}</Text>
              {ingredient.isOptional && (
                <Badge variant="subtle" colorScheme="gray" _text={{ fontSize: 10 }}>
                  {t('meals.optional')}
                </Badge>
              )}
            </HStack>
          </Checkbox>
        ))}
      </VStack>
    </VStack>
  );

  const renderInstructions = () => (
    <VStack space={4}>
      {recipe.instructions.map((step) => {
        const isChecked = checkedSteps.has(step.id);
        return (
          <Box key={step.id} style={styles.stepContainer}>
            <HStack space={3} alignItems="flex-start">
              <Checkbox
                value={step.id}
                isChecked={isChecked}
                onChange={() => toggleStep(step.id)}
                colorScheme="success"
                size="lg"
              />
              <Box
                style={[
                  styles.stepNumber,
                  isChecked && styles.stepNumberChecked,
                ]}
              >
                <Text
                  style={[
                    styles.stepNumberText,
                    isChecked && styles.stepNumberTextChecked,
                  ]}
                >
                  {step.stepNumber}
                </Text>
              </Box>
              <VStack flex={1} space={2}>
                <Text
                  style={[
                    styles.stepInstruction,
                    isChecked && styles.stepInstructionChecked,
                  ]}
                >
                  {step.instruction}
                </Text>
                {(step.duration || step.temperature) && (
                  <HStack space={3}>
                    {step.duration && (
                      <HStack space={1} alignItems="center">
                        <Icon
                          as={MaterialCommunityIcons}
                          name="clock-outline"
                          size={4}
                          color={theme.colors.text.secondary}
                        />
                        <Text style={styles.stepMeta}>{step.duration} min</Text>
                      </HStack>
                    )}
                    {step.temperature && (
                      <HStack space={1} alignItems="center">
                        <Icon
                          as={MaterialCommunityIcons}
                          name="thermometer"
                          size={4}
                          color={theme.colors.text.secondary}
                        />
                        <Text style={styles.stepMeta}>{step.temperature}°F</Text>
                      </HStack>
                    )}
                  </HStack>
                )}
              </VStack>
            </HStack>
          </Box>
        );
      })}
    </VStack>
  );

  const renderNutrition = () => {
    const nutrients = [
      { label: t('meals.calories'), value: recipe.nutrition.calories, unit: 'cal', color: '#ef4444' },
      { label: t('meals.protein'), value: recipe.nutrition.protein, unit: 'g', color: '#3b82f6' },
      { label: t('meals.carbs'), value: recipe.nutrition.carbs, unit: 'g', color: '#f59e0b' },
      { label: t('meals.fat'), value: recipe.nutrition.fat, unit: 'g', color: '#10b981' },
      { label: t('meals.fiber'), value: recipe.nutrition.fiber, unit: 'g', color: '#8b5cf6' },
      { label: t('meals.sugar'), value: recipe.nutrition.sugar, unit: 'g', color: '#ec4899' },
      { label: t('meals.sodium'), value: recipe.nutrition.sodium, unit: 'mg', color: '#6b7280' },
    ];

    return (
      <VStack space={3}>
        {nutrients.map((nutrient) => (
          <Box key={nutrient.label} style={styles.nutrientRow}>
            <HStack justifyContent="space-between" alignItems="center" mb={1}>
              <Text style={styles.nutrientLabel}>{nutrient.label}</Text>
              <Text style={styles.nutrientValue}>
                {(nutrient.value * servingMultiplier).toFixed(0)} {nutrient.unit}
              </Text>
            </HStack>
            <Box style={styles.nutrientBar}>
              <Box
                style={[
                  styles.nutrientBarFill,
                  {
                    width: `${Math.min((nutrient.value / 100) * 100, 100)}%`,
                    backgroundColor: nutrient.color,
                  },
                ]}
              />
            </Box>
          </Box>
        ))}
      </VStack>
    );
  };

  return (
    <Box style={styles.container}>
      {/* Parallax Image Header */}
      <Animated.View
        style={[
          styles.imageHeader,
          {
            transform: [{ translateY: imageTranslate }],
            opacity: imageOpacity,
          },
        ]}
      >
        <Animated.Image
          source={{ uri: recipe.imageUrl }}
          style={styles.headerImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.imageGradient}
        />
      </Animated.View>

      {/* Fixed Header */}
      <Animated.View style={[styles.fixedHeader, { opacity: headerOpacity }]}>
        <HStack justifyContent="space-between" alignItems="center">
          <IconButton
            icon={<Icon as={Ionicons} name="arrow-back" size={6} color="white" />}
            onPress={onBack}
          />
          <Text style={styles.fixedHeaderTitle} numberOfLines={1}>
            {recipe.title}
          </Text>
          <IconButton
            icon={
              <Icon
                as={Ionicons}
                name={recipe.isFavorite ? 'heart' : 'heart-outline'}
                size={6}
                color="white"
              />
            }
            onPress={handleFavorite}
          />
        </HStack>
      </Animated.View>

      {/* Floating Back Button */}
      <Box style={styles.floatingBackButton}>
        <IconButton
          icon={<Icon as={Ionicons} name="arrow-back" size={6} color="white" />}
          onPress={onBack}
          bg="rgba(0,0,0,0.5)"
          borderRadius="full"
        />
      </Box>

      {/* Content */}
      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* Spacer for image */}
        <Box style={{ height: IMAGE_HEIGHT }} />

        {/* Recipe Info Card */}
        <Box style={styles.contentCard}>
          <VStack space={4}>
            {/* Title and Actions */}
            <VStack space={2}>
              <HStack justifyContent="space-between" alignItems="flex-start">
                <Heading size="xl" style={styles.title} flex={1}>
                  {recipe.title}
                </Heading>
                <IconButton
                  icon={
                    <Icon
                      as={Ionicons}
                      name={recipe.isFavorite ? 'heart' : 'heart-outline'}
                      size={7}
                      color={recipe.isFavorite ? theme.colors.error : theme.colors.text.secondary}
                    />
                  }
                  onPress={handleFavorite}
                />
              </HStack>
              <Text style={styles.description}>{recipe.description}</Text>
            </VStack>

            {/* Meta Info */}
            <HStack space={4} flexWrap="wrap">
              <HStack space={1} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="clock-outline"
                  size={5}
                  color={theme.colors.primary}
                />
                <Text style={styles.metaText}>
                  {recipe.prepTime + recipe.cookTime} min
                </Text>
              </HStack>
              <HStack space={1} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="account-group"
                  size={5}
                  color={theme.colors.primary}
                />
                <Text style={styles.metaText}>{recipe.servings} servings</Text>
              </HStack>
              <HStack space={1} alignItems="center">
                <Icon
                  as={Ionicons}
                  name="star"
                  size={5}
                  color={theme.colors.warning}
                />
                <Text style={styles.metaText}>
                  {recipe.rating.toFixed(1)} ({recipe.reviewCount})
                </Text>
              </HStack>
              <Badge
                colorScheme={
                  recipe.difficulty === 'easy'
                    ? 'success'
                    : recipe.difficulty === 'medium'
                    ? 'warning'
                    : 'error'
                }
              >
                {recipe.difficulty}
              </Badge>
            </HStack>

            {/* Tags */}
            {recipe.tags.length > 0 && (
              <HStack space={2} flexWrap="wrap">
                {recipe.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="subtle"
                    colorScheme="info"
                    borderRadius={theme.borderRadius.md}
                    mb={2}
                  >
                    #{tag}
                  </Badge>
                ))}
              </HStack>
            )}

            <Divider />

            {/* Action Buttons */}
            <HStack space={2}>
              <Button
                flex={1}
                colorScheme="primary"
                onPress={onAddToMealPlan}
                leftIcon={<Icon as={MaterialCommunityIcons} name="calendar-plus" size={5} />}
                borderRadius={theme.borderRadius.lg}
              >
                {t('meals.addToMealPlan')}
              </Button>
              <Button
                variant="outline"
                colorScheme="primary"
                onPress={handleShare}
                leftIcon={<Icon as={Ionicons} name="share-outline" size={5} />}
                borderRadius={theme.borderRadius.lg}
              >
                {t('meals.share')}
              </Button>
            </HStack>

            <Divider />

            {/* Tabs */}
            <HStack space={2}>
              <Button
                flex={1}
                variant={activeTab === 'ingredients' ? 'solid' : 'outline'}
                colorScheme="primary"
                onPress={() => setActiveTab('ingredients')}
                borderRadius={theme.borderRadius.lg}
              >
                {t('meals.ingredients')}
              </Button>
              <Button
                flex={1}
                variant={activeTab === 'instructions' ? 'solid' : 'outline'}
                colorScheme="primary"
                onPress={() => setActiveTab('instructions')}
                borderRadius={theme.borderRadius.lg}
              >
                {t('meals.instructions')}
              </Button>
              <Button
                flex={1}
                variant={activeTab === 'nutrition' ? 'solid' : 'outline'}
                colorScheme="primary"
                onPress={() => setActiveTab('nutrition')}
                borderRadius={theme.borderRadius.lg}
              >
                {t('meals.nutrition')}
              </Button>
            </HStack>

            {/* Tab Content */}
            <Box>
              {activeTab === 'ingredients' && renderIngredients()}
              {activeTab === 'instructions' && renderInstructions()}
              {activeTab === 'nutrition' && renderNutrition()}
            </Box>
          </VStack>
        </Box>

        {/* Bottom Padding */}
        <Box style={{ height: 100 }} />
      </Animated.ScrollView>
    </Box>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  imageHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: IMAGE_HEIGHT,
    zIndex: 0,
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: Platform.OS === 'ios' ? 50 : 10,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    zIndex: 10,
  },
  fixedHeaderTitle: {
    color: 'white',
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    flex: 1,
    textAlign: 'center',
  },
  floatingBackButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 10,
    left: theme.spacing.md,
    zIndex: 5,
  },
  scrollView: {
    flex: 1,
  },
  contentCard: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginTop: -20,
  },
  title: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  description: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text.secondary,
    lineHeight: 22,
  },
  metaText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.weights.medium,
  },
  servingAdjuster: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
  },
  sectionSubtitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  servingValue: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
    minWidth: 60,
    textAlign: 'center',
  },
  ingredientAmount: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
  },
  ingredientName: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text.primary,
    flex: 1,
  },
  stepContainer: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberChecked: {
    backgroundColor: theme.colors.success,
  },
  stepNumberText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
  },
  stepNumberTextChecked: {
    color: theme.colors.text.inverse,
  },
  stepInstruction: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text.primary,
    lineHeight: 22,
  },
  stepInstructionChecked: {
    textDecorationLine: 'line-through',
    color: theme.colors.text.secondary,
  },
  stepMeta: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  nutrientRow: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
  },
  nutrientLabel: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  nutrientValue: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
  },
  nutrientBar: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    overflow: 'hidden',
  },
  nutrientBarFill: {
    height: '100%',
    borderRadius: theme.borderRadius.sm,
  },
});
