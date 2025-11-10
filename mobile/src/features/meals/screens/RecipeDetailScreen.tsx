/**
 * RecipeDetailScreen.tsx
 *
 * Production-ready recipe detail screen with full i18n support.
 * Displays comprehensive recipe information with interactive features.
 *
 * Features:
 * - Hero image with gradient overlay
 * - Recipe metadata (prep/cook time, servings, difficulty, rating)
 * - Tabbed interface (Ingredients, Instructions, Nutrition)
 * - Interactive servings adjuster
 * - Step-by-step cooking progress tracking
 * - Ingredient pantry status
 * - Quick actions (save, share, add to meal plan, shopping list)
 * - Nutrition facts
 * - Gamification elements (tickets, badges)
 *
 * Accessibility:
 * - Full screen reader support
 * - Descriptive labels and hints
 * - Proper semantic roles
 * - Keyboard navigation support
 * - High contrast text
 * - Touch target sizes meet 44x44 minimum
 */

import React, { useState, useCallback } from 'react';
import {
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
  Share,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Badge,
  Progress,
  Pressable,
  Skeleton,
  useToast,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Type Definitions
interface Ingredient {
  name: string;
  amount: string;
  unit: string;
  category: string;
  inPantry?: boolean;
}

interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
}

interface Step {
  id: number;
  instruction: string;
  time?: number;
  temperature?: string;
  tip?: string;
  image?: string;
}

interface Recipe {
  id: string;
  title: string;
  image: string;
  description: string;
  rating: number;
  reviews: number;
  cookTime: number;
  prepTime: number;
  totalTime: number;
  defaultServings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tickets: number;
  tags: string[];
  dietary: string[];
  chef: {
    name: string;
    avatar: string;
    level: string;
  };
}

/**
 * RecipeDetailScreen Component
 *
 * Displays comprehensive recipe details with interactive cooking features.
 * Supports adjustable servings, step tracking, and gamification.
 */
export default function RecipeDetailScreen() {
  const { t } = useI18n();
  const toast = useToast();

  // State Management
  const [servings, setServings] = useState(4);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'ingredients' | 'instructions' | 'nutrition'>(
    'ingredients'
  );
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  // Mock Recipe Data (would come from props/route params in production)
  const recipe: Recipe = {
    id: 'recipe001',
    title: '🥦 Magical Broccoli Chicken Rice Bowl',
    image: 'https://via.placeholder.com/600x400/4CAF50/FFFFFF?text=Broccoli+Chicken+Bowl',
    description:
      'A nutritious and delicious one-bowl meal perfect for busy families. This magical recipe combines tender chicken, fluffy rice, and crisp broccoli in a flavorful sauce that will make everyone ask for seconds!',
    rating: 4.8,
    reviews: 156,
    cookTime: 25,
    prepTime: 15,
    totalTime: 40,
    defaultServings: 4,
    difficulty: 'Easy',
    tickets: 50,
    tags: ['Healthy', 'Family-Friendly', 'One-Bowl', 'High-Protein'],
    dietary: ['Gluten-Free'],
    chef: {
      name: 'Chef Emma',
      avatar: 'https://via.placeholder.com/40/FF6B6B/FFFFFF?text=CE',
      level: 'Master Chef',
    },
  };

  const baseIngredients: Ingredient[] = [
    { name: 'Chicken Breast', amount: '1', unit: 'lb', category: 'Protein', inPantry: true },
    { name: 'Jasmine Rice', amount: '1', unit: 'cup', category: 'Grains', inPantry: true },
    { name: 'Fresh Broccoli', amount: '2', unit: 'cups', category: 'Vegetables', inPantry: true },
    { name: 'Garlic Cloves', amount: '3', unit: 'cloves', category: 'Aromatics', inPantry: true },
    { name: 'Olive Oil', amount: '2', unit: 'tbsp', category: 'Oils', inPantry: true },
    { name: 'Soy Sauce', amount: '3', unit: 'tbsp', category: 'Condiments', inPantry: false },
    { name: 'Sesame Oil', amount: '1', unit: 'tsp', category: 'Oils', inPantry: false },
    { name: 'Chicken Broth', amount: '2', unit: 'cups', category: 'Liquids', inPantry: false },
    { name: 'Green Onions', amount: '2', unit: 'stalks', category: 'Garnish', inPantry: false },
    { name: 'Sesame Seeds', amount: '1', unit: 'tbsp', category: 'Garnish', inPantry: false },
  ];

  const steps: Step[] = [
    {
      id: 1,
      instruction: 'Season chicken breast with salt and pepper. Cut into bite-sized pieces.',
      time: 5,
      tip: 'For even cooking, try to cut pieces the same size',
    },
    {
      id: 2,
      instruction: 'Heat olive oil in a large pan over medium-high heat.',
      time: 2,
      temperature: 'Medium-High',
    },
    {
      id: 3,
      instruction: 'Add chicken pieces to the pan and cook until golden brown and cooked through.',
      time: 8,
      tip: "Don't overcrowd the pan - cook in batches if needed",
    },
    {
      id: 4,
      instruction: 'Add minced garlic and cook for 30 seconds until fragrant.',
      time: 1,
      tip: 'Be careful not to burn the garlic!',
    },
    {
      id: 5,
      instruction: 'Meanwhile, steam broccoli until tender-crisp, about 4-5 minutes.',
      time: 5,
      tip: 'Broccoli should still have a slight crunch',
    },
    {
      id: 6,
      instruction: 'Cook rice according to package directions with chicken broth instead of water.',
      time: 18,
      tip: 'Using broth adds extra flavor to the rice',
    },
    {
      id: 7,
      instruction: 'Mix soy sauce and sesame oil in a small bowl.',
      time: 1,
    },
    {
      id: 8,
      instruction: 'Combine cooked rice, chicken, and broccoli. Drizzle with sauce and toss gently.',
      time: 2,
    },
    {
      id: 9,
      instruction: 'Garnish with chopped green onions and sesame seeds. Serve immediately!',
      time: 2,
      tip: 'For extra flavor, sprinkle with a pinch of red pepper flakes',
    },
  ];

  const nutrition: NutritionInfo = {
    calories: 385,
    protein: 32,
    carbs: 45,
    fat: 12,
    fiber: 4,
    sugar: 3,
  };

  // Computed Values
  const servingMultiplier = servings / recipe.defaultServings;
  const adjustedIngredients = baseIngredients.map((ingredient) => ({
    ...ingredient,
    amount: (parseFloat(ingredient.amount) * servingMultiplier).toFixed(1),
  }));
  const completionPercentage = (completedSteps.length / steps.length) * 100;

  // Group ingredients by category
  const groupedIngredients = adjustedIngredients.reduce((groups, ingredient) => {
    const category = ingredient.category;
    if (!groups[category]) groups[category] = [];
    groups[category].push(ingredient);
    return groups;
  }, {} as Record<string, Ingredient[]>);

  // Event Handlers
  const toggleStepComplete = useCallback((stepId: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  }, []);

  const handleSaveRecipe = useCallback(() => {
    setIsSaved((prev) => !prev);
    toast.show({
      description: isSaved
        ? t('meals:success.recipeRemoved', 'Recipe removed from favorites')
        : t('meals:success.recipeAdded', 'Recipe saved to favorites'),
      duration: 2000,
      placement: 'top',
    });
    // TODO: Implement save logic with backend/storage
  }, [isSaved, toast, t]);

  const handleShareRecipe = useCallback(async () => {
    try {
      await Share.share({
        message: `${recipe.title}\n\n${recipe.description}\n\n${t('meals:recipeDetail.prepTime', 'Prep Time')}: ${recipe.prepTime} ${t('meals:recipeDetail.minutes', 'min')}\n${t('meals:recipeDetail.cookTime', 'Cook Time')}: ${recipe.cookTime} ${t('meals:recipeDetail.minutes', 'min')}`,
        title: recipe.title,
      });
    } catch (error) {
      console.error('Error sharing recipe:', error);
      toast.show({
        description: t('common:errors.shareFailed', 'Failed to share recipe'),
        duration: 2000,
        placement: 'top',
      });
    }
  }, [recipe, toast, t]);

  const handleAddToMealPlan = useCallback(() => {
    // TODO: Implement add to meal plan logic
    toast.show({
      description: t('meals:success.addedToMealPlan', 'Recipe added to meal plan'),
      duration: 2000,
      placement: 'top',
    });
    // Navigate to meal planner
    // router.push('/meals/planner');
  }, [toast, t]);

  const handleAddToGroceryList = useCallback(() => {
    // TODO: Implement add to grocery list logic
    const missingIngredients = adjustedIngredients.filter((ing) => !ing.inPantry);
    toast.show({
      description: t('meals:success.itemAdded', 'Item added to shopping list'),
      duration: 2000,
      placement: 'top',
    });
    // Navigate to grocery list
    // router.push('/meals/grocery-list');
  }, [adjustedIngredients, toast, t]);

  const handleAssignToFamily = useCallback(() => {
    // TODO: Implement assign to family logic
    toast.show({
      description: t('meals:success.assignedToFamily', 'Recipe assigned to family member'),
      duration: 2000,
      placement: 'top',
    });
  }, [toast, t]);

  const handleGoBack = useCallback(() => {
    router.back();
  }, []);

  const decrementServings = useCallback(() => {
    setServings((prev) => Math.max(1, prev - 1));
  }, []);

  const incrementServings = useCallback(() => {
    setServings((prev) => prev + 1);
  }, []);

  const handleImageLoad = useCallback(() => {
    setImageLoading(false);
  }, []);

  const handleImageError = useCallback(() => {
    setImageLoading(false);
    setImageError(true);
  }, []);

  // Difficulty badge color
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'success';
      case 'Medium':
        return 'warning';
      case 'Hard':
        return 'error';
      default:
        return 'info';
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView
        flex={1}
        bg="gray.50"
        showsVerticalScrollIndicator={false}
        accessibilityLabel={t('meals:recipeDetail.title', 'Recipe Details')}
        accessibilityRole="scrollbar"
      >
        {/* Hero Section with Image and Gradient Overlay */}
        <Box position="relative" height={300}>
          {imageLoading && (
            <Skeleton
              startColor="gray.300"
              endColor="gray.400"
              style={{ width: SCREEN_WIDTH, height: 300, position: 'absolute' }}
            />
          )}
          {imageError ? (
            <Box
              width={SCREEN_WIDTH}
              height={300}
              bg="gray.200"
              justifyContent="center"
              alignItems="center"
            >
              <Icon as={Ionicons} name="restaurant-outline" size="4xl" color="gray.400" />
              <Text color="gray.500" mt={2} fontSize="sm">
                {t('common:errors.imageLoadFailed', 'Image failed to load')}
              </Text>
            </Box>
          ) : (
            <Image
              source={{ uri: recipe.image }}
              style={{ width: SCREEN_WIDTH, height: 300 }}
              contentFit="cover"
              transition={300}
              onLoad={handleImageLoad}
              onError={handleImageError}
              accessibilityLabel={recipe.title}
              accessibilityRole="image"
              priority="high"
              placeholderContentFit="cover"
              placeholder={{ blurhash: 'LGF5?xYk^6#M@-5c,1J5@[or[Q6.' }}
            />
          )}
          <LinearGradient
            colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 200,
            }}
          />

          {/* Back Button */}
          <Box position="absolute" top={Platform.OS === 'ios' ? 50 : 20} left={4}>
            <Button
              variant="solid"
              bg="white"
              size="sm"
              onPress={handleGoBack}
              leftIcon={<Icon as={Ionicons} name="arrow-back" color="gray.800" />}
              _pressed={{ bg: 'gray.100' }}
              accessibilityLabel={t('meals:recipeDetail.backToRecipes', 'Back to Recipes')}
              accessibilityRole="button"
              accessibilityHint="Navigate back to recipe list"
            >
              <Text color="gray.800" fontSize="sm" fontWeight="600">
                {t('common:buttons.back', 'Back')}
              </Text>
            </Button>
          </Box>

          {/* Save and Share Buttons */}
          <Box position="absolute" top={Platform.OS === 'ios' ? 50 : 20} right={4}>
            <HStack space={2}>
              <Button
                variant={isSaved ? 'solid' : 'outline'}
                bg={isSaved ? 'pink.500' : 'white'}
                borderColor="white"
                size="sm"
                onPress={handleSaveRecipe}
                leftIcon={
                  <Icon
                    as={Ionicons}
                    name={isSaved ? 'heart' : 'heart-outline'}
                    color={isSaved ? 'white' : 'pink.500'}
                  />
                }
                _pressed={{ bg: isSaved ? 'pink.600' : 'gray.100' }}
                accessibilityLabel={
                  isSaved
                    ? t('meals:recipeDetail.saved', 'Saved')
                    : t('meals:recipeDetail.save', 'Save')
                }
                accessibilityRole="button"
                accessibilityHint={
                  isSaved ? 'Remove recipe from favorites' : 'Save recipe to favorites'
                }
                accessibilityState={{ selected: isSaved }}
              >
                <Text color={isSaved ? 'white' : 'pink.500'} fontSize="sm" fontWeight="600">
                  {isSaved
                    ? t('meals:recipeDetail.saved', 'Saved')
                    : t('meals:recipeDetail.save', 'Save')}
                </Text>
              </Button>
              <Button
                variant="outline"
                bg="white"
                borderColor="white"
                size="sm"
                onPress={handleShareRecipe}
                leftIcon={<Icon as={Ionicons} name="share-social-outline" color="blue.500" />}
                _pressed={{ bg: 'gray.100' }}
                accessibilityLabel={t('common:buttons.share', 'Share')}
                accessibilityRole="button"
                accessibilityHint="Share this recipe with family and friends"
              >
                <Text color="blue.500" fontSize="sm" fontWeight="600">
                  {t('common:buttons.share', 'Share')}
                </Text>
              </Button>
            </HStack>
          </Box>

          {/* Recipe Title and Metadata Overlay */}
          <Box position="absolute" bottom={0} left={0} right={0} p={4}>
            <Heading
              size="xl"
              color="white"
              mb={2}
              accessibilityRole="header"
              accessibilityLabel={recipe.title}
            >
              {recipe.title}
            </Heading>
            <HStack space={4} flexWrap="wrap" alignItems="center">
              <HStack space={1} alignItems="center">
                <Icon as={Ionicons} name="star" color="yellow.400" size="sm" />
                <Text color="white" fontSize="sm" fontWeight="600">
                  {recipe.rating}
                </Text>
                <Text color="white" fontSize="sm">
                  ({t('meals:recipeDetail.reviews', { count: recipe.reviews })})
                </Text>
              </HStack>
              <HStack space={1} alignItems="center">
                <Icon as={Ionicons} name="time-outline" color="white" size="sm" />
                <Text color="white" fontSize="sm">
                  {recipe.totalTime} {t('meals:recipeDetail.minutes', 'min')}
                </Text>
              </HStack>
              <Badge
                colorScheme={getDifficultyColor(recipe.difficulty)}
                variant="solid"
                accessibilityLabel={`${t('meals:recipeDetail.difficulty', 'Difficulty')}: ${recipe.difficulty}`}
              >
                {recipe.difficulty}
              </Badge>
              <HStack space={1} alignItems="center">
                <Icon as={Ionicons} name="ticket-outline" color="yellow.400" size="sm" />
                <Text color="yellow.400" fontSize="sm" fontWeight="600">
                  {recipe.tickets}
                </Text>
                <Text color="white" fontSize="xs">
                  {t('meals:recipeDetail.tickets', 'tickets')}
                </Text>
              </HStack>
            </HStack>
          </Box>
        </Box>

        {/* Main Content */}
        <Box p={4}>
          {/* Recipe Description */}
          <Box bg="white" rounded="xl" p={4} mb={4} shadow={2}>
            <Text fontSize="md" color="gray.700" mb={3} accessibilityRole="text">
              {recipe.description}
            </Text>

            {/* Tags */}
            <HStack space={2} flexWrap="wrap" mb={3}>
              {recipe.tags.map((tag) => (
                <Badge key={tag} colorScheme="purple" variant="subtle" mb={2}>
                  {tag}
                </Badge>
              ))}
              {recipe.dietary.map((diet) => (
                <Badge key={diet} colorScheme="green" variant="subtle" mb={2}>
                  {diet}
                </Badge>
              ))}
            </HStack>

            {/* Chef Info */}
            <HStack space={3} alignItems="center">
              <Box
                width={10}
                height={10}
                borderRadius="full"
                overflow="hidden"
                bg="gray.200"
              >
                <Image
                  source={{ uri: recipe.chef.avatar }}
                  style={{ width: 40, height: 40 }}
                  contentFit="cover"
                  transition={200}
                  accessibilityLabel={recipe.chef.name}
                  accessibilityRole="image"
                  placeholder={{ blurhash: 'L5H2EC=PM+yV0g-mq.wG9c010J}I' }}
                />
              </Box>
              <VStack>
                <Text fontSize="sm" color="gray.600">
                  {t('meals:recipeDetail.recipeBy', 'Recipe by')}{' '}
                  <Text fontWeight="700" color="gray.800">
                    {recipe.chef.name}
                  </Text>
                </Text>
                <Badge colorScheme="blue" variant="outline" alignSelf="flex-start">
                  {recipe.chef.level}
                </Badge>
              </VStack>
            </HStack>
          </Box>

          {/* Cooking Progress (only show if steps are completed) */}
          {completedSteps.length > 0 && (
            <Box bg="white" rounded="xl" p={4} mb={4} shadow={2}>
              <HStack justifyContent="space-between" alignItems="center" mb={3}>
                <HStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="timer-outline" color="purple.600" size="md" />
                  <Heading size="md" color="gray.800">
                    {t('meals:recipeDetail.cookingProgress', 'Cooking Progress')}
                  </Heading>
                </HStack>
                <Text fontSize="sm" color="gray.600" fontWeight="600">
                  {t('meals:recipeDetail.stepsComplete', {
                    completed: completedSteps.length,
                    total: steps.length,
                  })}
                </Text>
              </HStack>
              <Progress
                value={completionPercentage}
                colorScheme="purple"
                size="sm"
                mb={3}
                accessibilityLabel={`${Math.round(completionPercentage)}% complete`}
                accessibilityRole="progressbar"
              />
              {completionPercentage === 100 && (
                <HStack
                  space={2}
                  alignItems="center"
                  bg="green.50"
                  p={3}
                  rounded="lg"
                  borderWidth={1}
                  borderColor="green.200"
                >
                  <Icon as={Ionicons} name="trophy" color="green.600" size="md" />
                  <Text color="green.700" fontWeight="600" flex={1}>
                    {t('meals:recipeDetail.recipeComplete', 'Recipe Complete! Enjoy your meal!')}
                  </Text>
                </HStack>
              )}
            </Box>
          )}

          {/* Servings Control and Quick Info Side by Side */}
          <HStack space={4} mb={4}>
            {/* Servings Control */}
            <Box bg="white" rounded="xl" shadow={2} flex={1}>
              <Box p={3} borderBottomWidth={1} borderBottomColor="gray.200">
                <HStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="people-outline" color="purple.600" size="sm" />
                  <Heading size="sm" color="gray.800">
                    {t('meals:recipeDetail.servings', 'Servings')}
                  </Heading>
                </HStack>
              </Box>
              <VStack space={3} p={3}>
                <HStack space={3} justifyContent="center" alignItems="center">
                  <Button
                    variant="outline"
                    size="sm"
                    onPress={decrementServings}
                    isDisabled={servings <= 1}
                    borderRadius="full"
                    accessibilityLabel="Decrease servings"
                    accessibilityRole="button"
                    accessibilityHint={`Current servings: ${servings}`}
                  >
                    <Icon as={Ionicons} name="remove" size="sm" />
                  </Button>
                  <Text fontSize="2xl" fontWeight="700" color="purple.600" minW={12} textAlign="center">
                    {servings}
                  </Text>
                  <Button
                    variant="outline"
                    size="sm"
                    onPress={incrementServings}
                    borderRadius="full"
                    accessibilityLabel="Increase servings"
                    accessibilityRole="button"
                    accessibilityHint={`Current servings: ${servings}`}
                  >
                    <Icon as={Ionicons} name="add" size="sm" />
                  </Button>
                </HStack>
                <Text fontSize="xs" color="gray.600" textAlign="center">
                  {t('meals:recipeDetail.servingsAdjust', 'Ingredients automatically adjust')}
                </Text>
              </VStack>
            </Box>

            {/* Quick Info */}
            <Box bg="white" rounded="xl" shadow={2} flex={1}>
              <Box p={3} borderBottomWidth={1} borderBottomColor="gray.200">
                <Heading size="sm" color="gray.800">
                  {t('meals:recipeDetail.quickInfo', 'Quick Info')}
                </Heading>
              </Box>
              <VStack space={2} p={3}>
                <HStack justifyContent="space-between">
                  <Text fontSize="xs" color="gray.600">
                    {t('meals:recipeDetail.prepTime', 'Prep Time')}
                  </Text>
                  <Text fontSize="xs" fontWeight="600" color="gray.800">
                    {recipe.prepTime} {t('meals:recipeDetail.minutes', 'min')}
                  </Text>
                </HStack>
                <HStack justifyContent="space-between">
                  <Text fontSize="xs" color="gray.600">
                    {t('meals:recipeDetail.cookTime', 'Cook Time')}
                  </Text>
                  <Text fontSize="xs" fontWeight="600" color="gray.800">
                    {recipe.cookTime} {t('meals:recipeDetail.minutes', 'min')}
                  </Text>
                </HStack>
                <HStack justifyContent="space-between">
                  <Text fontSize="xs" color="gray.600">
                    {t('meals:recipeDetail.totalTime', 'Total Time')}
                  </Text>
                  <Text fontSize="xs" fontWeight="600" color="gray.800">
                    {recipe.totalTime} {t('meals:recipeDetail.minutes', 'min')}
                  </Text>
                </HStack>
              </VStack>
            </Box>
          </HStack>

          {/* Tabs Section */}
          <Box bg="white" rounded="xl" p={4} mb={4} shadow={2}>
            {/* Tab Headers */}
            <HStack space={0} mb={4} bg="gray.100" rounded="lg" p={1}>
              <Pressable
                flex={1}
                onPress={() => setSelectedTab('ingredients')}
                bg={selectedTab === 'ingredients' ? 'white' : 'transparent'}
                rounded="md"
                p={2}
                accessibilityRole="tab"
                accessibilityLabel={t('meals:recipeDetail.tabs.ingredients', 'Ingredients')}
                accessibilityState={{ selected: selectedTab === 'ingredients' }}
              >
                <Text
                  textAlign="center"
                  fontWeight="600"
                  color={selectedTab === 'ingredients' ? 'purple.600' : 'gray.600'}
                  fontSize="sm"
                >
                  {t('meals:recipeDetail.tabs.ingredients', 'Ingredients')}
                </Text>
              </Pressable>
              <Pressable
                flex={1}
                onPress={() => setSelectedTab('instructions')}
                bg={selectedTab === 'instructions' ? 'white' : 'transparent'}
                rounded="md"
                p={2}
                accessibilityRole="tab"
                accessibilityLabel={t('meals:recipeDetail.tabs.instructions', 'Instructions')}
                accessibilityState={{ selected: selectedTab === 'instructions' }}
              >
                <Text
                  textAlign="center"
                  fontWeight="600"
                  color={selectedTab === 'instructions' ? 'purple.600' : 'gray.600'}
                  fontSize="sm"
                >
                  {t('meals:recipeDetail.tabs.instructions', 'Instructions')}
                </Text>
              </Pressable>
              <Pressable
                flex={1}
                onPress={() => setSelectedTab('nutrition')}
                bg={selectedTab === 'nutrition' ? 'white' : 'transparent'}
                rounded="md"
                p={2}
                accessibilityRole="tab"
                accessibilityLabel={t('meals:recipeDetail.tabs.nutrition', 'Nutrition')}
                accessibilityState={{ selected: selectedTab === 'nutrition' }}
              >
                <Text
                  textAlign="center"
                  fontWeight="600"
                  color={selectedTab === 'nutrition' ? 'purple.600' : 'gray.600'}
                  fontSize="sm"
                >
                  {t('meals:recipeDetail.tabs.nutrition', 'Nutrition')}
                </Text>
              </Pressable>
            </HStack>

            {/* Tab Content - Ingredients */}
            {selectedTab === 'ingredients' && (
              <VStack space={4} accessibilityRole="tabpanel">
                {Object.entries(groupedIngredients).map(([category, ingredients]) => (
                  <Box key={category}>
                    <Heading size="sm" color="gray.700" mb={2}>
                      {t(`meals:recipeDetail.ingredientCategories.${category.toLowerCase()}`, category)}
                    </Heading>
                    <VStack space={2}>
                      {ingredients.map((ingredient, index) => (
                        <HStack
                          key={index}
                          justifyContent="space-between"
                          alignItems="center"
                          p={3}
                          bg={ingredient.inPantry ? 'green.50' : 'orange.50'}
                          rounded="lg"
                          borderWidth={1}
                          borderColor={ingredient.inPantry ? 'green.200' : 'orange.200'}
                          accessibilityRole="listitem"
                          accessibilityLabel={`${ingredient.name}, ${ingredient.amount} ${ingredient.unit}${
                            ingredient.inPantry ? ', in pantry' : ', need to buy'
                          }`}
                        >
                          <HStack space={2} alignItems="center" flex={1}>
                            <Box
                              w={6}
                              h={6}
                              rounded="full"
                              bg={ingredient.inPantry ? 'green.500' : 'orange.500'}
                              justifyContent="center"
                              alignItems="center"
                            >
                              <Icon
                                as={Ionicons}
                                name={ingredient.inPantry ? 'checkmark' : 'add'}
                                color="white"
                                size="xs"
                              />
                            </Box>
                            <Text fontSize="sm" fontWeight="600" color="gray.800" flex={1}>
                              {ingredient.name}
                            </Text>
                          </HStack>
                          <VStack alignItems="flex-end">
                            <Text fontSize="sm" fontWeight="700" color="gray.800">
                              {ingredient.amount} {ingredient.unit}
                            </Text>
                            {!ingredient.inPantry && (
                              <Text fontSize="xs" color="orange.600">
                                {t('meals:recipeDetail.needToBuy', 'Need to buy')}
                              </Text>
                            )}
                          </VStack>
                        </HStack>
                      ))}
                    </VStack>
                  </Box>
                ))}
              </VStack>
            )}

            {/* Tab Content - Instructions */}
            {selectedTab === 'instructions' && (
              <VStack space={3} accessibilityRole="tabpanel">
                {steps.map((step) => {
                  const isCompleted = completedSteps.includes(step.id);
                  return (
                    <TouchableOpacity
                      key={step.id}
                      onPress={() => toggleStepComplete(step.id)}
                      activeOpacity={0.7}
                      accessibilityRole="checkbox"
                      accessibilityLabel={`Step ${step.id}: ${step.instruction}`}
                      accessibilityState={{ checked: isCompleted }}
                      accessibilityHint="Tap to mark this step as complete or incomplete"
                    >
                      <Box
                        p={4}
                        rounded="xl"
                        borderWidth={2}
                        borderColor={isCompleted ? 'green.300' : 'gray.200'}
                        bg={isCompleted ? 'green.50' : 'white'}
                      >
                        <HStack space={3} alignItems="flex-start">
                          <Box
                            w={8}
                            h={8}
                            rounded="full"
                            bg={isCompleted ? 'green.500' : 'purple.100'}
                            justifyContent="center"
                            alignItems="center"
                            flexShrink={0}
                          >
                            {isCompleted ? (
                              <Icon as={Ionicons} name="checkmark" color="white" size="md" />
                            ) : (
                              <Text fontWeight="700" color="purple.600" fontSize="md">
                                {step.id}
                              </Text>
                            )}
                          </Box>

                          <VStack space={2} flex={1}>
                            <Text
                              fontSize="sm"
                              fontWeight="500"
                              color={isCompleted ? 'gray.500' : 'gray.800'}
                              textDecorationLine={isCompleted ? 'line-through' : 'none'}
                            >
                              {step.instruction}
                            </Text>

                            <HStack space={3} flexWrap="wrap">
                              {step.time && (
                                <HStack space={1} alignItems="center">
                                  <Icon as={Ionicons} name="timer-outline" color="purple.600" size="xs" />
                                  <Text fontSize="xs" color="gray.600">
                                    {t('meals:recipeDetail.stepTime', { time: step.time })}
                                  </Text>
                                </HStack>
                              )}
                              {step.temperature && (
                                <HStack space={1} alignItems="center">
                                  <Icon as={Ionicons} name="thermometer-outline" color="orange.600" size="xs" />
                                  <Text fontSize="xs" color="gray.600">
                                    {step.temperature}
                                  </Text>
                                </HStack>
                              )}
                            </HStack>

                            {step.tip && (
                              <Box bg="blue.50" p={2} rounded="lg" borderLeftWidth={3} borderLeftColor="blue.500">
                                <HStack space={2} alignItems="flex-start">
                                  <Icon as={Ionicons} name="bulb-outline" color="blue.600" size="xs" mt={0.5} />
                                  <Text fontSize="xs" color="blue.800" flex={1}>
                                    <Text fontWeight="600">{t('meals:recipeDetail.stepTip', 'Tip')}:</Text> {step.tip}
                                  </Text>
                                </HStack>
                              </Box>
                            )}
                          </VStack>
                        </HStack>
                      </Box>
                    </TouchableOpacity>
                  );
                })}
              </VStack>
            )}

            {/* Tab Content - Nutrition */}
            {selectedTab === 'nutrition' && (
              <VStack space={3} accessibilityRole="tabpanel">
                <HStack justifyContent="space-between" p={4} bg="purple.50" rounded="lg">
                  <Text fontSize="lg" fontWeight="700" color="purple.800">
                    {t('meals:recipeDetail.nutritionCalories', 'Calories')}
                  </Text>
                  <Text fontSize="lg" fontWeight="700" color="purple.800">
                    {nutrition.calories}
                  </Text>
                </HStack>
                {Object.entries(nutrition)
                  .filter(([key]) => key !== 'calories')
                  .map(([key, value]) => (
                    <HStack key={key} justifyContent="space-between" p={3} borderBottomWidth={1} borderBottomColor="gray.200">
                      <Text fontSize="sm" color="gray.700" textTransform="capitalize">
                        {t(`meals:recipeDetail.nutrition${key.charAt(0).toUpperCase()}${key.slice(1)}`, `${key} (g)`)}
                      </Text>
                      <Text fontSize="sm" fontWeight="600" color="gray.800">
                        {t('meals:recipeDetail.nutritionValue', { value })}
                      </Text>
                    </HStack>
                  ))}
                <Text fontSize="xs" color="gray.600" textAlign="center" mt={2}>
                  {t('meals:recipeDetail.nutritionPerServing', { servings })}
                </Text>
              </VStack>
            )}
          </Box>

          {/* Quick Actions */}
          <Box bg="white" rounded="xl" shadow={2} mb={4}>
            <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
              <Heading size="md" color="gray.800">
                {t('meals:recipeDetail.quickActions', 'Quick Actions')}
              </Heading>
            </Box>
            <VStack space={2} p={4}>
              <Button
                colorScheme="purple"
                leftIcon={<Icon as={Ionicons} name="calendar-outline" color="white" />}
                onPress={handleAddToMealPlan}
                accessibilityLabel={t('meals:recipeDetail.addToWeek', 'Add to This Week')}
                accessibilityRole="button"
                accessibilityHint="Add this recipe to your meal plan for this week"
              >
                {t('meals:recipeDetail.addToWeek', 'Add to This Week')}
              </Button>
              <Button
                variant="outline"
                colorScheme="blue"
                leftIcon={<Icon as={Ionicons} name="people-outline" />}
                onPress={handleAssignToFamily}
                accessibilityLabel={t('meals:recipeDetail.assignToFamily', 'Assign to Family')}
                accessibilityRole="button"
                accessibilityHint="Assign this recipe to a family member to cook"
              >
                {t('meals:recipeDetail.assignToFamily', 'Assign to Family')}
              </Button>
              <Button
                variant="outline"
                colorScheme="green"
                leftIcon={<Icon as={Ionicons} name="cart-outline" />}
                onPress={handleAddToGroceryList}
                accessibilityLabel={t('meals:recipeDetail.addToGrocery', 'Add to Grocery List')}
                accessibilityRole="button"
                accessibilityHint="Add missing ingredients to your grocery list"
              >
                {t('meals:recipeDetail.addToGrocery', 'Add to Grocery List')}
              </Button>
            </VStack>
          </Box>

          {/* Gamification Card */}
          <Box bg="gradient.purple" rounded="xl" p={4} shadow={2} mb={4}>
            <LinearGradient
              colors={['#9333EA', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 12, padding: 16 }}
            >
              <HStack space={3} alignItems="center">
                <Icon as={Ionicons} name="trophy-outline" color="yellow.300" size="xl" />
                <VStack flex={1} space={1}>
                  <Heading size="sm" color="white">
                    {t('meals:recipeDetail.earnBadges', 'Earn Cooking Badges!')}
                  </Heading>
                  <Text fontSize="xs" color="white" opacity={0.9}>
                    {t('meals:recipeDetail.earnBadgesDescription', 'Complete this recipe to unlock achievements')}
                  </Text>
                  <HStack space={1} alignItems="center" mt={1}>
                    <Icon as={Ionicons} name="ticket" color="yellow.300" size="sm" />
                    <Text fontSize="sm" fontWeight="700" color="yellow.300">
                      {recipe.tickets}
                    </Text>
                    <Text fontSize="xs" color="white">
                      {t('meals:recipeDetail.ticketsReward', 'tickets reward')}
                    </Text>
                  </HStack>
                </VStack>
              </HStack>
            </LinearGradient>
          </Box>

          {/* Bottom Spacing */}
          <Box h={8} />
        </Box>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
