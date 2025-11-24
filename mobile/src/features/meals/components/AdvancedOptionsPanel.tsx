import React, { useState, useEffect } from 'react';
import {
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  useTheme,
  useColorModeValue,
  Slider,
  Badge,
  Button,
  Divider,
  Switch,
  Pressable,
  Tooltip,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppSelector } from '@/store';
import { selectMealPreferences } from '../store/preferencesSlice';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const AI_OPTIONS_KEY = '@ai_generation_options';

interface AdvancedOptionsProps {
  isExpanded: boolean;
  onToggle: () => void;
  options: AIGenerationOptions;
  onChange: (options: AIGenerationOptions) => void;
  onReset: () => void;
}

export interface AIGenerationOptions {
  budgetPerDay: number;
  cuisinePreferences: string[];
  cookingSkillLevel: 'beginner' | 'intermediate' | 'advanced';
  maxPrepTime: number;
  leftoverPreference: 'minimize' | 'balance' | 'maximize';
  varietyLevel: number; // 0-100 scale
  includeNewRecipes: boolean;
  seasonalPreference: boolean;
  mealComplexity: 'simple' | 'moderate' | 'complex';
  proteinPreference: 'plant' | 'mixed' | 'meat';
  spiceLevel: 'mild' | 'medium' | 'spicy';
  batchCooking: boolean;
}

const CUISINE_OPTIONS = [
  { id: 'italian', label: 'Italian', icon: 'pasta' },
  { id: 'mexican', label: 'Mexican', icon: 'taco' },
  { id: 'asian', label: 'Asian', icon: 'noodles' },
  { id: 'mediterranean', label: 'Mediterranean', icon: 'food-variant' },
  { id: 'american', label: 'American', icon: 'hamburger' },
  { id: 'indian', label: 'Indian', icon: 'bowl-mix' },
  { id: 'french', label: 'French', icon: 'baguette' },
  { id: 'thai', label: 'Thai', icon: 'chili-mild' },
];

const InfoTooltip: React.FC<{ text: string; children: React.ReactNode }> = ({
  text,
  children,
}) => (
  <Tooltip label={text} placement="top">
    <Pressable>{children}</Pressable>
  </Tooltip>
);

export const AdvancedOptionsPanel: React.FC<AdvancedOptionsProps> = ({
  isExpanded,
  onToggle,
  options,
  onChange,
  onReset,
}) => {
  const theme = useTheme();
  const preferences = useAppSelector(selectMealPreferences);
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const [animatedHeight] = useState(new Animated.Value(0));
  const [qualityScore, setQualityScore] = useState(0);

  useEffect(() => {
    Animated.timing(animatedHeight, {
      toValue: isExpanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isExpanded]);

  useEffect(() => {
    calculateQualityScore();
    saveOptionsToStorage();
  }, [options]);

  const calculateQualityScore = () => {
    let score = 50; // Base score

    // Budget impact
    if (options.budgetPerDay >= 30) score += 10;
    else if (options.budgetPerDay >= 20) score += 5;

    // Variety impact
    score += (options.varietyLevel / 100) * 15;

    // Skill level match
    if (options.cookingSkillLevel === preferences.cookingSkillLevel) score += 10;

    // Preferences alignment
    if (options.cuisinePreferences.length > 0) score += 10;
    if (options.seasonalPreference) score += 5;
    if (options.includeNewRecipes) score += 5;

    // Balance factors
    if (options.leftoverPreference === 'balance') score += 5;

    setQualityScore(Math.min(100, Math.round(score)));
  };

  const saveOptionsToStorage = async () => {
    try {
      await AsyncStorage.setItem(AI_OPTIONS_KEY, JSON.stringify(options));
    } catch (error) {
      console.error('Failed to save AI options:', error);
    }
  };

  const handleCuisineToggle = (cuisine: string) => {
    const updated = options.cuisinePreferences.includes(cuisine)
      ? options.cuisinePreferences.filter(c => c !== cuisine)
      : [...options.cuisinePreferences, cuisine];
    onChange({ ...options, cuisinePreferences: updated });
  };

  const getQualityScoreColor = () => {
    if (qualityScore >= 80) return 'green';
    if (qualityScore >= 60) return 'yellow';
    if (qualityScore >= 40) return 'orange';
    return 'red';
  };

  return (
    <Box bg={bgColor} borderRadius="xl" borderWidth={1} borderColor={borderColor} overflow="hidden">
      {/* Header */}
      <TouchableOpacity onPress={onToggle} activeOpacity={0.8}>
        <HStack
          justifyContent="space-between"
          alignItems="center"
          p={4}
          bg={isExpanded ? `${theme.colors.primary[50]}` : 'transparent'}
        >
          <HStack space={3} alignItems="center">
            <Icon
              as={MaterialCommunityIcons}
              name="tune-variant"
              size="md"
              color="primary.500"
            />
            <VStack>
              <Text fontSize="md" fontWeight="semibold">
                Advanced Options
              </Text>
              <Text fontSize="xs" color="gray.500">
                Fine-tune your meal plan generation
              </Text>
            </VStack>
          </HStack>
          <HStack space={2} alignItems="center">
            {isExpanded && (
              <Badge colorScheme={getQualityScoreColor()} variant="solid">
                {qualityScore}% Match
              </Badge>
            )}
            <Icon
              as={MaterialCommunityIcons}
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size="md"
              color="gray.500"
            />
          </HStack>
        </HStack>
      </TouchableOpacity>

      {/* Expanded Content */}
      {isExpanded && (
        <Animated.View
          style={{
            opacity: animatedHeight,
            maxHeight: animatedHeight.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 1000],
            }),
          }}
        >
          <VStack space={4} p={4} pt={0}>
            <Divider />

            {/* Budget Constraint */}
            <VStack space={2}>
              <HStack justifyContent="space-between" alignItems="center">
                <HStack space={2} alignItems="center">
                  <Text fontSize="sm" fontWeight="semibold">
                    Budget per Day
                  </Text>
                  <InfoTooltip text="Maximum amount to spend per day on ingredients">
                    <Icon
                      as={MaterialCommunityIcons}
                      name="information-outline"
                      size="xs"
                      color="gray.400"
                    />
                  </InfoTooltip>
                </HStack>
                <Badge colorScheme="green" variant="subtle">
                  ${options.budgetPerDay}
                </Badge>
              </HStack>
              <Slider
                value={options.budgetPerDay}
                onChange={val => onChange({ ...options, budgetPerDay: Math.round(val) })}
                minValue={10}
                maxValue={50}
                step={5}
                colorScheme="green"
              >
                <Slider.Track>
                  <Slider.FilledTrack />
                </Slider.Track>
                <Slider.Thumb />
              </Slider>
            </VStack>

            {/* Cuisine Preferences */}
            <VStack space={2}>
              <HStack space={2} alignItems="center">
                <Text fontSize="sm" fontWeight="semibold">
                  Cuisine Preferences
                </Text>
                <InfoTooltip text="Select cuisines to include in your meal plan">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="information-outline"
                    size="xs"
                    color="gray.400"
                  />
                </InfoTooltip>
              </HStack>
              <HStack flexWrap="wrap" space={2}>
                {CUISINE_OPTIONS.map(cuisine => {
                  const isSelected = options.cuisinePreferences.includes(cuisine.id);
                  return (
                    <TouchableOpacity
                      key={cuisine.id}
                      onPress={() => handleCuisineToggle(cuisine.id)}
                    >
                      <Badge
                        variant={isSelected ? 'solid' : 'outline'}
                        colorScheme={isSelected ? 'primary' : 'gray'}
                        borderRadius="full"
                        px={3}
                        py={1}
                        mb={2}
                      >
                        <HStack space={1} alignItems="center">
                          <Icon
                            as={MaterialCommunityIcons}
                            name={cuisine.icon as any}
                            size="xs"
                          />
                          <Text fontSize="xs">{cuisine.label}</Text>
                        </HStack>
                      </Badge>
                    </TouchableOpacity>
                  );
                })}
              </HStack>
            </VStack>

            {/* Cooking Skill Level */}
            <VStack space={2}>
              <HStack space={2} alignItems="center">
                <Text fontSize="sm" fontWeight="semibold">
                  Cooking Skill Level
                </Text>
                <InfoTooltip text="Recipes will match your cooking experience">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="information-outline"
                    size="xs"
                    color="gray.400"
                  />
                </InfoTooltip>
              </HStack>
              <HStack space={2}>
                {(['beginner', 'intermediate', 'advanced'] as const).map(level => (
                  <Button
                    key={level}
                    flex={1}
                    size="sm"
                    variant={options.cookingSkillLevel === level ? 'solid' : 'outline'}
                    colorScheme="primary"
                    onPress={() => onChange({ ...options, cookingSkillLevel: level })}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Button>
                ))}
              </HStack>
            </VStack>

            {/* Max Prep Time */}
            <VStack space={2}>
              <HStack justifyContent="space-between" alignItems="center">
                <HStack space={2} alignItems="center">
                  <Text fontSize="sm" fontWeight="semibold">
                    Max Prep Time
                  </Text>
                  <InfoTooltip text="Maximum time for meal preparation">
                    <Icon
                      as={MaterialCommunityIcons}
                      name="information-outline"
                      size="xs"
                      color="gray.400"
                    />
                  </InfoTooltip>
                </HStack>
                <Badge colorScheme="orange" variant="subtle">
                  {options.maxPrepTime} min
                </Badge>
              </HStack>
              <Slider
                value={options.maxPrepTime}
                onChange={val => onChange({ ...options, maxPrepTime: Math.round(val) })}
                minValue={15}
                maxValue={120}
                step={15}
                colorScheme="orange"
              >
                <Slider.Track>
                  <Slider.FilledTrack />
                </Slider.Track>
                <Slider.Thumb />
              </Slider>
            </VStack>

            {/* Leftover Preference */}
            <VStack space={2}>
              <HStack space={2} alignItems="center">
                <Text fontSize="sm" fontWeight="semibold">
                  Leftover Strategy
                </Text>
                <InfoTooltip text="How to handle meal leftovers and batch cooking">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="information-outline"
                    size="xs"
                    color="gray.400"
                  />
                </InfoTooltip>
              </HStack>
              <HStack space={2}>
                {(['minimize', 'balance', 'maximize'] as const).map(pref => (
                  <Button
                    key={pref}
                    flex={1}
                    size="sm"
                    variant={options.leftoverPreference === pref ? 'solid' : 'outline'}
                    colorScheme="purple"
                    onPress={() => onChange({ ...options, leftoverPreference: pref })}
                  >
                    {pref.charAt(0).toUpperCase() + pref.slice(1)}
                  </Button>
                ))}
              </HStack>
            </VStack>

            {/* Variety vs Favorites */}
            <VStack space={2}>
              <HStack justifyContent="space-between" alignItems="center">
                <HStack space={2} alignItems="center">
                  <Text fontSize="sm" fontWeight="semibold">
                    Recipe Variety
                  </Text>
                  <InfoTooltip text="Balance between trying new recipes and repeating favorites">
                    <Icon
                      as={MaterialCommunityIcons}
                      name="information-outline"
                      size="xs"
                      color="gray.400"
                    />
                  </InfoTooltip>
                </HStack>
                <Badge colorScheme="cyan" variant="subtle">
                  {options.varietyLevel}%
                </Badge>
              </HStack>
              <Slider
                value={options.varietyLevel}
                onChange={val => onChange({ ...options, varietyLevel: Math.round(val) })}
                minValue={0}
                maxValue={100}
                step={10}
                colorScheme="cyan"
              >
                <Slider.Track>
                  <Slider.FilledTrack />
                </Slider.Track>
                <Slider.Thumb />
              </Slider>
              <HStack justifyContent="space-between">
                <Text fontSize="xs" color="gray.500">Repeat Favorites</Text>
                <Text fontSize="xs" color="gray.500">Maximum Variety</Text>
              </HStack>
            </VStack>

            {/* Protein Preference */}
            <VStack space={2}>
              <HStack space={2} alignItems="center">
                <Text fontSize="sm" fontWeight="semibold">
                  Protein Focus
                </Text>
                <InfoTooltip text="Primary protein source preference">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="information-outline"
                    size="xs"
                    color="gray.400"
                  />
                </InfoTooltip>
              </HStack>
              <HStack space={2}>
                {(['plant', 'mixed', 'meat'] as const).map(pref => (
                  <Button
                    key={pref}
                    flex={1}
                    size="sm"
                    variant={options.proteinPreference === pref ? 'solid' : 'outline'}
                    colorScheme="teal"
                    onPress={() => onChange({ ...options, proteinPreference: pref })}
                  >
                    {pref === 'plant' ? 'Plant-Based' : pref === 'mixed' ? 'Mixed' : 'Meat-Heavy'}
                  </Button>
                ))}
              </HStack>
            </VStack>

            {/* Spice Level */}
            <VStack space={2}>
              <HStack space={2} alignItems="center">
                <Text fontSize="sm" fontWeight="semibold">
                  Spice Level
                </Text>
                <InfoTooltip text="Preferred level of spiciness in meals">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="information-outline"
                    size="xs"
                    color="gray.400"
                  />
                </InfoTooltip>
              </HStack>
              <HStack space={2}>
                {(['mild', 'medium', 'spicy'] as const).map(level => (
                  <Button
                    key={level}
                    flex={1}
                    size="sm"
                    variant={options.spiceLevel === level ? 'solid' : 'outline'}
                    colorScheme="red"
                    onPress={() => onChange({ ...options, spiceLevel: level })}
                  >
                    <HStack space={1} alignItems="center">
                      <Icon
                        as={MaterialCommunityIcons}
                        name={level === 'mild' ? 'chili-mild' : level === 'medium' ? 'chili-medium' : 'chili-hot'}
                        size="xs"
                      />
                      <Text>{level.charAt(0).toUpperCase() + level.slice(1)}</Text>
                    </HStack>
                  </Button>
                ))}
              </HStack>
            </VStack>

            {/* Toggle Options */}
            <VStack space={3}>
              <TouchableOpacity
                onPress={() => onChange({ ...options, seasonalPreference: !options.seasonalPreference })}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <VStack flex={1}>
                    <Text fontSize="sm" fontWeight="semibold">
                      Seasonal Ingredients
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      Prefer in-season produce for freshness and value
                    </Text>
                  </VStack>
                  <Switch
                    isChecked={options.seasonalPreference}
                    onToggle={() => onChange({ ...options, seasonalPreference: !options.seasonalPreference })}
                    colorScheme="primary"
                  />
                </HStack>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => onChange({ ...options, includeNewRecipes: !options.includeNewRecipes })}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <VStack flex={1}>
                    <Text fontSize="sm" fontWeight="semibold">
                      Try New Recipes
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      Include recipes you haven't tried before
                    </Text>
                  </VStack>
                  <Switch
                    isChecked={options.includeNewRecipes}
                    onToggle={() => onChange({ ...options, includeNewRecipes: !options.includeNewRecipes })}
                    colorScheme="primary"
                  />
                </HStack>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => onChange({ ...options, batchCooking: !options.batchCooking })}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <VStack flex={1}>
                    <Text fontSize="sm" fontWeight="semibold">
                      Batch Cooking
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      Prepare multiple servings for meal prep
                    </Text>
                  </VStack>
                  <Switch
                    isChecked={options.batchCooking}
                    onToggle={() => onChange({ ...options, batchCooking: !options.batchCooking })}
                    colorScheme="primary"
                  />
                </HStack>
              </TouchableOpacity>
            </VStack>

            <Divider />

            {/* Quality Score */}
            <VStack space={2}>
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontSize="sm" fontWeight="semibold">
                  Estimated Plan Quality
                </Text>
                <Badge colorScheme={getQualityScoreColor()} variant="solid" size="lg">
                  {qualityScore}%
                </Badge>
              </HStack>
              <Box bg="gray.200" borderRadius="full" h={2}>
                <Box
                  bg={`${getQualityScoreColor()}.500`}
                  borderRadius="full"
                  h={2}
                  w={`${qualityScore}%`}
                />
              </Box>
              <Text fontSize="xs" color="gray.500" textAlign="center">
                Higher scores mean better alignment with your preferences
              </Text>
            </VStack>

            {/* Reset Button */}
            <Button
              variant="ghost"
              colorScheme="gray"
              onPress={onReset}
              leftIcon={
                <Icon
                  as={MaterialCommunityIcons}
                  name="restore"
                  size="sm"
                />
              }
            >
              Reset to Defaults
            </Button>
          </VStack>
        </Animated.View>
      )}
    </Box>
  );
};

// Helper to load saved options
export const loadAIOptions = async (): Promise<AIGenerationOptions | null> => {
  try {
    const saved = await AsyncStorage.getItem(AI_OPTIONS_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error('Failed to load AI options:', error);
    return null;
  }
};

// Default options
export const defaultAIOptions: AIGenerationOptions = {
  budgetPerDay: 30,
  cuisinePreferences: [],
  cookingSkillLevel: 'intermediate',
  maxPrepTime: 60,
  leftoverPreference: 'balance',
  varietyLevel: 50,
  includeNewRecipes: true,
  seasonalPreference: true,
  mealComplexity: 'moderate',
  proteinPreference: 'mixed',
  spiceLevel: 'medium',
  batchCooking: false,
};

export default AdvancedOptionsPanel;