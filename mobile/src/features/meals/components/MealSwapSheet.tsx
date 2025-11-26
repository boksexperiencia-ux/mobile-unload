import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Icon,
  useTheme,
  useColorModeValue,
  Button,
  Badge,
  Actionsheet,
  Divider,
  Spinner,
  Center,
  Progress,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import mealSwapService, { SwapSuggestion } from '../services/mealSwapService';
import { Recipe } from '../types/meals';
import { useAppDispatch } from '@/store';
import { updateMealInPlan } from '../store/mealsSlice';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MealSwapSheetProps {
  isOpen: boolean;
  onClose: () => void;
  currentMeal: Recipe;
  dayIndex: number;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  currentWeekRecipes: string[];
}

interface AlternativeCardProps {
  suggestion: SwapSuggestion;
  onSelect: () => void;
  index: number;
}

const SwapReasonBadge: React.FC<{ reason: string }> = ({ reason }) => {
  const getReasonConfig = (reason: string) => {
    switch (reason) {
      case 'variety':
        return { icon: 'shuffle-variant', color: 'purple', label: 'Add Variety' };
      case 'ingredients':
        return { icon: 'basket-off', color: 'orange', label: 'Missing Ingredients' };
      case 'repeated':
        return { icon: 'repeat-off', color: 'red', label: 'Too Frequent' };
      case 'preference':
        return { icon: 'heart-off', color: 'pink', label: 'Not in Mood' };
      default:
        return { icon: 'swap-horizontal', color: 'gray', label: 'Change' };
    }
  };

  const config = getReasonConfig(reason);

  return (
    <Badge
      colorScheme={config.color}
      variant="subtle"
      borderRadius="full"
      px={2}
      py={1}
    >
      <HStack space={1} alignItems="center">
        <Icon
          as={MaterialCommunityIcons}
          name={config.icon as any}
          size="xs"
        />
        <Text fontSize="xs">{config.label}</Text>
      </HStack>
    </Badge>
  );
};

const AlternativeCard: React.FC<AlternativeCardProps> = ({
  suggestion,
  onSelect,
  index,
}) => {
  const theme = useTheme();
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.95);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => {
      scale.value = withSpring(1);
      onSelect();
    }, 100);
  };

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'yellow';
    if (score >= 40) return 'orange';
    return 'gray';
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).springify()}
      style={[animatedStyle, { marginBottom: 12 }]}
    >
      <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
        <Box
          bg={cardBg}
          borderRadius="xl"
          borderWidth={1}
          borderColor={borderColor}
          overflow="hidden"
        >
          <HStack>
            {/* Recipe Image */}
            <Box width={100} height={120} bg="gray.200">
              <Image
                source={{ uri: suggestion.recipe.imageUrl }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
              {/* Match Score Overlay */}
              <Box
                position="absolute"
                top={2}
                right={2}
                bg={`${getMatchColor(suggestion.matchScore)}.500`}
                borderRadius="full"
                px={2}
                py={1}
              >
                <Text color="white" fontSize="xs" fontWeight="bold">
                  {suggestion.matchScore}%
                </Text>
              </Box>
            </Box>

            {/* Recipe Details */}
            <VStack flex={1} p={3} space={2}>
              <HStack justifyContent="space-between" alignItems="flex-start">
                <VStack flex={1}>
                  <Text fontSize="md" fontWeight="semibold" numberOfLines={1}>
                    {suggestion.recipe.name}
                  </Text>
                  <HStack space={2} alignItems="center" mt={1}>
                    <HStack space={1} alignItems="center">
                      <Icon
                        as={MaterialCommunityIcons}
                        name="clock-outline"
                        size="xs"
                        color="gray.500"
                      />
                      <Text fontSize="xs" color="gray.500">
                        {suggestion.recipe.prepTime}m
                      </Text>
                    </HStack>
                    <HStack space={1} alignItems="center">
                      <Icon
                        as={MaterialCommunityIcons}
                        name="fire"
                        size="xs"
                        color="gray.500"
                      />
                      <Text fontSize="xs" color="gray.500">
                        {suggestion.recipe.nutrition?.calories} cal
                      </Text>
                    </HStack>
                  </HStack>
                </VStack>
              </HStack>

              {/* Match Reasons */}
              <VStack space={1}>
                {suggestion.matchReasons.slice(0, 2).map((reason, i) => (
                  <HStack key={i} space={1} alignItems="center">
                    <Icon
                      as={MaterialCommunityIcons}
                      name="check"
                      size="xs"
                      color="green.500"
                    />
                    <Text fontSize="xs" color="gray.600" numberOfLines={1}>
                      {reason}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </VStack>
          </HStack>
        </Box>
      </TouchableOpacity>
    </Animated.View>
  );
};

export const MealSwapSheet: React.FC<MealSwapSheetProps> = ({
  isOpen,
  onClose,
  currentMeal,
  dayIndex,
  mealType,
  currentWeekRecipes,
}) => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const bgColor = useColorModeValue('white', 'gray.800');
  const [suggestions, setSuggestions] = useState<SwapSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>('variety');
  const [swapHistory, setSwapHistory] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetchSuggestions();
    }
  }, [isOpen, currentMeal, selectedReason]);

  const fetchSuggestions = async () => {
    setIsLoading(true);
    try {
      const criteria = {
        mealType,
        currentRecipeId: currentMeal.id,
        prepTimeRange: {
          min: Math.max(currentMeal.prepTime - 15, 5),
          max: currentMeal.prepTime + 15,
        },
        difficulty: currentMeal.difficulty,
        dietaryRestrictions: [], // Would come from user preferences
        currentWeekRecipes,
        maxSuggestions: 5,
      };

      // Mock fetch - would be real API call
      const mockRecipes: Recipe[] = [
        {
          id: 'swap-1',
          title: 'Grilled Vegetable Pasta',
          name: 'Grilled Vegetable Pasta',
          description: 'Delicious grilled vegetable pasta',
          category: mealType as Recipe['category'],
          cuisine: 'Italian',
          prepTime: currentMeal.prepTime - 5,
          cookTime: 20,
          difficulty: currentMeal.difficulty,
          servings: 4,
          ingredients: [],
          instructions: [],
          nutrition: { calories: 420, protein: 15, carbs: 55, fat: 12, fiber: 8, sugar: 5, sodium: 480 },
          imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9',
          rating: 4.7,
          reviewCount: 50,
          isFavorite: false,
          tags: ['vegetarian', 'pasta'],
          createdBy: 'system',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'swap-2',
          title: 'Asian Chicken Salad',
          name: 'Asian Chicken Salad',
          description: 'Healthy Asian-style chicken salad',
          category: mealType as Recipe['category'],
          cuisine: 'Asian',
          prepTime: currentMeal.prepTime + 5,
          cookTime: 0,
          difficulty: 'easy',
          servings: 4,
          ingredients: [],
          instructions: [],
          nutrition: { calories: 380, protein: 28, carbs: 25, fat: 18, fiber: 6, sugar: 8, sodium: 520 },
          imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
          rating: 4.5,
          reviewCount: 35,
          isFavorite: false,
          tags: ['healthy', 'salad'],
          createdBy: 'system',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'swap-3',
          title: 'Mediterranean Bowl',
          name: 'Mediterranean Bowl',
          description: 'Fresh Mediterranean-style bowl',
          category: mealType as Recipe['category'],
          cuisine: 'Mediterranean',
          prepTime: currentMeal.prepTime,
          cookTime: 15,
          difficulty: currentMeal.difficulty,
          servings: 4,
          ingredients: [],
          instructions: [],
          nutrition: { calories: 450, protein: 20, carbs: 48, fat: 22, fiber: 12, sugar: 6, sodium: 450 },
          imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c',
          rating: 4.8,
          reviewCount: 60,
          isFavorite: false,
          tags: ['mediterranean', 'bowl'],
          createdBy: 'system',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const results = await mealSwapService.getSwapSuggestions(criteria, mockRecipes);
      setSuggestions(results);
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwapMeal = async (suggestion: SwapSuggestion) => {
    // Track the swap
    await mealSwapService.trackSwap(
      currentMeal.id,
      suggestion.recipe.id,
      selectedReason
    );

    // Update meal plan - pass mealPlanId, mealId, and recipe as updates
    dispatch(
      updateMealInPlan({
        mealPlanId: currentMeal.id || 'default-plan',
        mealId: currentMeal.id,
        updates: {
          recipeId: suggestion.recipe.id,
        },
      })
    );

    // Save to history for undo
    setSwapHistory([
      ...swapHistory,
      {
        original: currentMeal,
        swapped: suggestion.recipe,
        timestamp: Date.now(),
      },
    ]);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  const handleFindMore = () => {
    // Navigate to recipe finder with pre-applied filters
    onClose();
    // router.push with params
  };

  const swapReasons = [
    { id: 'variety', label: 'Want something different', icon: 'shuffle-variant' },
    { id: 'ingredients', label: "Don't have ingredients", icon: 'basket-off' },
    { id: 'repeated', label: 'Had this recently', icon: 'repeat-off' },
    { id: 'preference', label: "Not in the mood", icon: 'heart-off' },
  ];

  return (
    <Actionsheet isOpen={isOpen} onClose={onClose}>
      <Actionsheet.Content maxHeight="90%" bg={bgColor}>
        <Box w="100%" px={4} pb={4}>
          {/* Header */}
          <VStack space={3} mb={4}>
            <HStack justifyContent="space-between" alignItems="center">
              <Heading size="lg">Swap Meal</Heading>
              <TouchableOpacity onPress={onClose}>
                <Icon
                  as={MaterialCommunityIcons}
                  name="close"
                  size="md"
                  color="gray.500"
                />
              </TouchableOpacity>
            </HStack>

            {/* Current Meal Info */}
            <Box bg="gray.100" borderRadius="lg" p={3}>
              <HStack space={3} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="swap-horizontal"
                  size="lg"
                  color="primary.500"
                />
                <VStack flex={1}>
                  <Text fontSize="sm" color="gray.500">
                    Currently selected:
                  </Text>
                  <Text fontSize="md" fontWeight="semibold">
                    {currentMeal.name}
                  </Text>
                </VStack>
              </HStack>
            </Box>

            {/* Swap Reasons */}
            <VStack space={2}>
              <Text fontSize="sm" fontWeight="semibold" color="gray.600">
                Why do you want to swap?
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <HStack space={2}>
                  {swapReasons.map(reason => (
                    <TouchableOpacity
                      key={reason.id}
                      onPress={() => setSelectedReason(reason.id)}
                    >
                      <Badge
                        colorScheme={selectedReason === reason.id ? 'primary' : 'gray'}
                        variant={selectedReason === reason.id ? 'solid' : 'outline'}
                        borderRadius="full"
                        px={3}
                        py={2}
                      >
                        <HStack space={1} alignItems="center">
                          <Icon
                            as={MaterialCommunityIcons}
                            name={reason.icon as any}
                            size="xs"
                          />
                          <Text fontSize="xs">{reason.label}</Text>
                        </HStack>
                      </Badge>
                    </TouchableOpacity>
                  ))}
                </HStack>
              </ScrollView>
            </VStack>
          </VStack>

          <Divider mb={4} />

          {/* Suggestions */}
          <VStack space={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <Text fontSize="md" fontWeight="semibold">
                Suggested Alternatives
              </Text>
              {isLoading && <Spinner size="sm" />}
            </HStack>

            {isLoading ? (
              <Center py={10}>
                <Spinner size="lg" />
                <Text mt={3} color="gray.500">
                  Finding perfect alternatives...
                </Text>
              </Center>
            ) : suggestions.length > 0 ? (
              <ScrollView
                style={{ maxHeight: 300 }}
                showsVerticalScrollIndicator={false}
              >
                <VStack space={3}>
                  {suggestions.map((suggestion, index) => (
                    <AlternativeCard
                      key={suggestion.recipe.id}
                      suggestion={suggestion}
                      onSelect={() => handleSwapMeal(suggestion)}
                      index={index}
                    />
                  ))}
                </VStack>
              </ScrollView>
            ) : (
              <Center py={10}>
                <Icon
                  as={MaterialCommunityIcons}
                  name="food-off"
                  size="3xl"
                  color="gray.300"
                />
                <Text mt={3} color="gray.500">
                  No alternatives found
                </Text>
              </Center>
            )}

            {/* Find More Button */}
            <Button
              variant="outline"
              colorScheme="primary"
              onPress={handleFindMore}
              leftIcon={
                <Icon
                  as={MaterialCommunityIcons}
                  name="magnify"
                  size="sm"
                />
              }
            >
              Find More Recipes
            </Button>
          </VStack>
        </Box>
      </Actionsheet.Content>
    </Actionsheet>
  );
};

export default MealSwapSheet;