import React, { useMemo, useRef } from 'react';
import {
  ScrollView,
  Dimensions,
  TouchableOpacity,
  ViewToken,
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
  Progress,
  Center,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { PieChart, BarChart } from 'react-native-chart-kit';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MealData {
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  recipeName: string;
  calories: number;
  prepTime: number;
  cost: number;
  cuisine?: string;
  protein?: number;
  carbs?: number;
  fats?: number;
}

interface MealPlanData {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  meals: MealData[];
  totalCost: number;
  avgCaloriesPerDay: number;
  totalPrepTime: number;
  cuisineVariety: string[];
}

interface MealPlanPreviewProps {
  planData: MealPlanData;
  onAccept: () => void;
  onRegenerate: () => void;
  onCustomize: () => void;
  isLoading?: boolean;
}

const DayCard: React.FC<{
  day: string;
  meals: MealData[];
  index: number;
}> = ({ day, meals, index }) => {
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const dayTotal = meals.reduce((sum, meal) => sum + (meal.calories || 0), 0);

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).springify()}
      style={{ marginRight: 12 }}
    >
      <Box
        bg={bgColor}
        borderRadius="xl"
        borderWidth={1}
        borderColor={borderColor}
        p={3}
        width={200}
        height={240}
      >
        <VStack space={2}>
          <HStack justifyContent="space-between" alignItems="center">
            <Text fontWeight="bold" fontSize="md">
              {day}
            </Text>
            <Badge colorScheme="green" variant="subtle">
              {dayTotal} cal
            </Badge>
          </HStack>

          <VStack space={1}>
            {['breakfast', 'lunch', 'dinner', 'snack'].map(mealType => {
              const meal = meals.find(m => m.mealType === mealType);
              return (
                <HStack
                  key={mealType}
                  space={2}
                  alignItems="center"
                  py={1}
                >
                  <Icon
                    as={MaterialCommunityIcons}
                    name={
                      mealType === 'breakfast'
                        ? 'coffee'
                        : mealType === 'lunch'
                        ? 'food'
                        : mealType === 'dinner'
                        ? 'silverware-fork-knife'
                        : 'cookie'
                    }
                    size="xs"
                    color="gray.400"
                  />
                  <Text
                    fontSize="xs"
                    flex={1}
                    numberOfLines={1}
                    color={meal ? 'gray.700' : 'gray.400'}
                  >
                    {meal ? meal.recipeName : `No ${mealType}`}
                  </Text>
                </HStack>
              );
            })}
          </VStack>
        </VStack>
      </Box>
    </Animated.View>
  );
};

export const MealPlanPreview: React.FC<MealPlanPreviewProps> = ({
  planData,
  onAccept,
  onRegenerate,
  onCustomize,
  isLoading = false,
}) => {
  const theme = useTheme();
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.700', 'gray.200');

  // Group meals by day
  const mealsByDay = useMemo(() => {
    const grouped: { [key: string]: MealData[] } = {};
    planData.meals.forEach(meal => {
      const day = new Date(meal.date).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      if (!grouped[day]) grouped[day] = [];
      grouped[day].push(meal);
    });
    return grouped;
  }, [planData.meals]);

  // Calculate nutrition stats
  const nutritionStats = useMemo(() => {
    const totals = planData.meals.reduce(
      (acc, meal) => ({
        calories: acc.calories + (meal.calories || 0),
        protein: acc.protein + (meal.protein || 0),
        carbs: acc.carbs + (meal.carbs || 0),
        fats: acc.fats + (meal.fats || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );

    const days = Object.keys(mealsByDay).length || 1;
    return {
      avgCalories: Math.round(totals.calories / days),
      avgProtein: Math.round(totals.protein / days),
      avgCarbs: Math.round(totals.carbs / days),
      avgFats: Math.round(totals.fats / days),
    };
  }, [planData.meals, mealsByDay]);

  // Cuisine variety chart data
  const cuisineData = useMemo(() => {
    const cuisineCounts: { [key: string]: number } = {};
    planData.cuisineVariety.forEach(cuisine => {
      cuisineCounts[cuisine] = (cuisineCounts[cuisine] || 0) + 1;
    });

    return Object.entries(cuisineCounts).map(([cuisine, count]) => ({
      name: cuisine,
      population: count,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`,
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
    }));
  }, [planData.cuisineVariety]);

  // Prep time distribution
  const prepTimeData = useMemo(() => {
    const distribution = {
      '< 15 min': 0,
      '15-30 min': 0,
      '30-45 min': 0,
      '45+ min': 0,
    };

    planData.meals.forEach(meal => {
      if (meal.prepTime < 15) distribution['< 15 min']++;
      else if (meal.prepTime <= 30) distribution['15-30 min']++;
      else if (meal.prepTime <= 45) distribution['30-45 min']++;
      else distribution['45+ min']++;
    });

    return {
      labels: Object.keys(distribution),
      datasets: [
        {
          data: Object.values(distribution),
        },
      ],
    };
  }, [planData.meals]);

  return (
    <Box flex={1} bg={bgColor}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <VStack space={4} p={5}>
          {/* Header */}
          <Animated.View entering={FadeInUp.springify()}>
            <VStack space={2}>
              <Heading size="xl" color={textColor}>
                Your Meal Plan Preview
              </Heading>
              <Text fontSize="md" color="gray.500">
                Review your personalized meal plan before saving
              </Text>
            </VStack>
          </Animated.View>

          {/* Calendar Preview */}
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <VStack space={2}>
              <HStack alignItems="center" space={2} mb={2}>
                <Icon
                  as={MaterialCommunityIcons}
                  name="calendar-month"
                  size="sm"
                  color="primary.500"
                />
                <Text fontWeight="bold" fontSize="md">
                  Week Overview
                </Text>
              </HStack>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
              >
                {Object.entries(mealsByDay).map(([day, meals], index) => (
                  <DayCard key={day} day={day} meals={meals} index={index} />
                ))}
              </ScrollView>
            </VStack>
          </Animated.View>

          {/* Nutrition Summary */}
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <Box bg={cardBg} borderRadius="xl" p={4}>
              <HStack alignItems="center" space={2} mb={3}>
                <Icon
                  as={MaterialCommunityIcons}
                  name="nutrition"
                  size="sm"
                  color="green.500"
                />
                <Text fontWeight="bold" fontSize="md">
                  Nutrition Summary
                </Text>
              </HStack>

              <VStack space={3}>
                <HStack justifyContent="space-around">
                  <VStack alignItems="center">
                    <Text fontSize="2xl" fontWeight="bold" color="orange.500">
                      {nutritionStats.avgCalories}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      Avg Cal/Day
                    </Text>
                  </VStack>
                  <VStack alignItems="center">
                    <Text fontSize="2xl" fontWeight="bold" color="blue.500">
                      {nutritionStats.avgProtein}g
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      Protein
                    </Text>
                  </VStack>
                  <VStack alignItems="center">
                    <Text fontSize="2xl" fontWeight="bold" color="green.500">
                      {nutritionStats.avgCarbs}g
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      Carbs
                    </Text>
                  </VStack>
                  <VStack alignItems="center">
                    <Text fontSize="2xl" fontWeight="bold" color="purple.500">
                      {nutritionStats.avgFats}g
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      Fats
                    </Text>
                  </VStack>
                </HStack>

                {/* Macro Distribution */}
                <Box>
                  <Text fontSize="sm" color="gray.500" mb={2}>
                    Macronutrient Distribution
                  </Text>
                  <HStack space={2}>
                    <Box flex={1}>
                      <Progress
                        value={35}
                        colorScheme="blue"
                        size="xs"
                        borderRadius="full"
                      />
                      <Text fontSize="xs" color="gray.500" mt={1}>
                        Protein 35%
                      </Text>
                    </Box>
                    <Box flex={1}>
                      <Progress
                        value={45}
                        colorScheme="green"
                        size="xs"
                        borderRadius="full"
                      />
                      <Text fontSize="xs" color="gray.500" mt={1}>
                        Carbs 45%
                      </Text>
                    </Box>
                    <Box flex={1}>
                      <Progress
                        value={20}
                        colorScheme="purple"
                        size="xs"
                        borderRadius="full"
                      />
                      <Text fontSize="xs" color="gray.500" mt={1}>
                        Fats 20%
                      </Text>
                    </Box>
                  </HStack>
                </Box>
              </VStack>
            </Box>
          </Animated.View>

          {/* Cost & Time Summary */}
          <Animated.View entering={FadeInDown.delay(300).springify()}>
            <HStack space={3}>
              <Box bg={cardBg} borderRadius="xl" p={4} flex={1}>
                <VStack alignItems="center" space={2}>
                  <Icon
                    as={MaterialCommunityIcons}
                    name="cash"
                    size="lg"
                    color="green.500"
                  />
                  <Text fontSize="2xl" fontWeight="bold">
                    ${planData.totalCost}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    Estimated Total
                  </Text>
                </VStack>
              </Box>

              <Box bg={cardBg} borderRadius="xl" p={4} flex={1}>
                <VStack alignItems="center" space={2}>
                  <Icon
                    as={MaterialCommunityIcons}
                    name="clock-outline"
                    size="lg"
                    color="orange.500"
                  />
                  <Text fontSize="2xl" fontWeight="bold">
                    {Math.round(planData.totalPrepTime / 60)}h
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    Total Prep Time
                  </Text>
                </VStack>
              </Box>
            </HStack>
          </Animated.View>

          {/* Cuisine Variety */}
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <Box bg={cardBg} borderRadius="xl" p={4}>
              <HStack alignItems="center" space={2} mb={3}>
                <Icon
                  as={MaterialCommunityIcons}
                  name="earth"
                  size="sm"
                  color="purple.500"
                />
                <Text fontWeight="bold" fontSize="md">
                  Cuisine Variety
                </Text>
              </HStack>

              <HStack flexWrap="wrap" space={2}>
                {planData.cuisineVariety.map((cuisine, index) => (
                  <Badge
                    key={index}
                    colorScheme="purple"
                    variant="subtle"
                    borderRadius="full"
                    px={3}
                    py={1}
                    mb={2}
                  >
                    {cuisine}
                  </Badge>
                ))}
              </HStack>
            </Box>
          </Animated.View>

          {/* Prep Time Distribution */}
          <Animated.View entering={FadeInDown.delay(500).springify()}>
            <Box bg={cardBg} borderRadius="xl" p={4}>
              <HStack alignItems="center" space={2} mb={3}>
                <Icon
                  as={MaterialCommunityIcons}
                  name="timer"
                  size="sm"
                  color="cyan.500"
                />
                <Text fontWeight="bold" fontSize="md">
                  Prep Time Distribution
                </Text>
              </HStack>

              {prepTimeData.datasets[0].data.length > 0 && (
                <BarChart
                  data={prepTimeData}
                  width={SCREEN_WIDTH - 80}
                  height={200}
                  chartConfig={{
                    backgroundColor: theme.colors.white,
                    backgroundGradientFrom: theme.colors.white,
                    backgroundGradientTo: theme.colors.gray[50],
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    style: {
                      borderRadius: 16,
                    },
                  }}
                  style={{
                    borderRadius: 16,
                  }}
                  fromZero
                  showBarTops={false}
                  yAxisLabel=""
                  yAxisSuffix=" min"
                />
              )}
            </Box>
          </Animated.View>

          {/* Action Buttons */}
          <Animated.View entering={FadeInUp.delay(600).springify()}>
            <VStack space={3}>
              <Button
                size="lg"
                colorScheme="primary"
                borderRadius="full"
                onPress={onAccept}
                isLoading={isLoading}
                leftIcon={
                  <Icon
                    as={MaterialCommunityIcons}
                    name="check-circle"
                    size="sm"
                  />
                }
              >
                Accept & Create Plan
              </Button>

              <HStack space={3}>
                <Button
                  flex={1}
                  variant="outline"
                  colorScheme="primary"
                  borderRadius="full"
                  onPress={onCustomize}
                  leftIcon={
                    <Icon
                      as={MaterialCommunityIcons}
                      name="pencil"
                      size="sm"
                    />
                  }
                >
                  Customize
                </Button>

                <Button
                  flex={1}
                  variant="outline"
                  colorScheme="orange"
                  borderRadius="full"
                  onPress={onRegenerate}
                  leftIcon={
                    <Icon
                      as={MaterialCommunityIcons}
                      name="refresh"
                      size="sm"
                    />
                  }
                >
                  Regenerate
                </Button>
              </HStack>
            </VStack>
          </Animated.View>
        </VStack>
      </ScrollView>
    </Box>
  );
};

export default MealPlanPreview;