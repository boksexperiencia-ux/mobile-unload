import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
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
  Switch,
  Slider,
  Badge,
  Button,
  Divider,
  Input,
  Select,
  CheckIcon,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectMealPreferences,
  toggleDietaryRestriction,
  setHouseholdSize,
  setDefaultServings,
  setWeeklyBudget,
  setPriceAlertThreshold,
  toggleCuisine,
  setCookingSkillLevel,
  setMaxPrepTime,
  setVarietyPreference,
  setLeftoverOptimization,
  setSeasonalPreference,
  setIncludeNewRecipes,
  setMealType,
  setShoppingDay,
  addAllergy,
  removeAllergy,
  setDefaultPlanDuration,
  savePreferencesToStorage,
} from '../store/preferencesSlice';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const DIETARY_OPTIONS = [
  { key: 'vegetarian', label: 'Vegetarian', icon: 'leaf' },
  { key: 'vegan', label: 'Vegan', icon: 'sprout' },
  { key: 'pescatarian', label: 'Pescatarian', icon: 'fish' },
  { key: 'keto', label: 'Keto', icon: 'food-steak' },
  { key: 'paleo', label: 'Paleo', icon: 'food-drumstick' },
  { key: 'glutenFree', label: 'Gluten Free', icon: 'wheat-off' },
  { key: 'dairyFree', label: 'Dairy Free', icon: 'cheese-off' },
  { key: 'nutFree', label: 'Nut Free', icon: 'peanut-off' },
  { key: 'lowCarb', label: 'Low Carb', icon: 'bread-slice-outline' },
  { key: 'halal', label: 'Halal', icon: 'food-halal' },
  { key: 'kosher', label: 'Kosher', icon: 'food-kosher' },
];

const CUISINE_OPTIONS = [
  'Italian', 'Mexican', 'Chinese', 'Japanese', 'Indian',
  'Thai', 'Mediterranean', 'American', 'French', 'Korean',
  'Vietnamese', 'Greek', 'Spanish', 'Middle Eastern',
];

const COMMON_ALLERGIES = [
  'Peanuts', 'Tree nuts', 'Milk', 'Eggs', 'Wheat',
  'Soy', 'Fish', 'Shellfish', 'Sesame',
];

const DAYS_OF_WEEK = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday',
];

interface SectionHeaderProps {
  title: string;
  icon: string;
  subtitle?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, icon, subtitle }) => {
  const theme = useTheme();

  return (
    <HStack space={3} alignItems="center" mb={3}>
      <Box
        p={2}
        borderRadius="lg"
        bg={`${theme.colors.primary[500]}20`}
      >
        <Icon
          as={MaterialCommunityIcons}
          name={icon as any}
          size="md"
          color="primary.500"
        />
      </Box>
      <VStack flex={1}>
        <Heading size="md">{title}</Heading>
        {subtitle && (
          <Text fontSize="sm" color="gray.500">{subtitle}</Text>
        )}
      </VStack>
    </HStack>
  );
};

export const MealPreferencesScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const preferences = useAppSelector(selectMealPreferences);
  const theme = useTheme();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const [newAllergy, setNewAllergy] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setHasChanges(true);
  }, [preferences]);

  const handleSave = async () => {
    await savePreferencesToStorage(preferences);
    Alert.alert(
      'Preferences Saved',
      'Your meal planning preferences have been updated successfully.',
      [{ text: 'OK' }]
    );
    setHasChanges(false);
  };

  const handleAddAllergy = () => {
    if (newAllergy.trim()) {
      dispatch(addAllergy(newAllergy.trim()));
      setNewAllergy('');
    }
  };

  return (
    <Box flex={1} bg={useColorModeValue('gray.50', 'gray.900')}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <VStack space={6} p={5}>
          {/* Dietary Preferences */}
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <Box bg={bgColor} borderRadius="xl" p={4}>
              <SectionHeader
                title="Dietary Preferences"
                icon="food-variant"
                subtitle="Select all that apply to your household"
              />

              <VStack space={3}>
                {DIETARY_OPTIONS.map((option, index) => (
                  <TouchableOpacity
                    key={option.key}
                    onPress={() => dispatch(toggleDietaryRestriction(option.key as any))}
                  >
                    <HStack
                      alignItems="center"
                      justifyContent="space-between"
                      py={2}
                    >
                      <HStack space={3} alignItems="center" flex={1}>
                        <Icon
                          as={MaterialCommunityIcons}
                          name={option.icon as any}
                          size="sm"
                          color="gray.500"
                        />
                        <Text fontSize="md">{option.label}</Text>
                      </HStack>
                      <Switch
                        isChecked={preferences.dietaryRestrictions[option.key as keyof typeof preferences.dietaryRestrictions]}
                        onToggle={() => dispatch(toggleDietaryRestriction(option.key as any))}
                        colorScheme="primary"
                      />
                    </HStack>
                  </TouchableOpacity>
                ))}
              </VStack>
            </Box>
          </Animated.View>

          {/* Allergies & Restrictions */}
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <Box bg={bgColor} borderRadius="xl" p={4}>
              <SectionHeader
                title="Allergies & Restrictions"
                icon="alert-circle"
                subtitle="We'll avoid these ingredients"
              />

              <VStack space={3}>
                {/* Common Allergies Quick Select */}
                <HStack flexWrap="wrap" space={2}>
                  {COMMON_ALLERGIES.map(allergy => {
                    const isSelected = preferences.allergies.includes(allergy);
                    return (
                      <TouchableOpacity
                        key={allergy}
                        onPress={() => {
                          if (isSelected) {
                            dispatch(removeAllergy(allergy));
                          } else {
                            dispatch(addAllergy(allergy));
                          }
                        }}
                      >
                        <Badge
                          variant={isSelected ? 'solid' : 'outline'}
                          colorScheme={isSelected ? 'red' : 'gray'}
                          borderRadius="full"
                          px={3}
                          py={1}
                          mb={2}
                        >
                          {allergy}
                        </Badge>
                      </TouchableOpacity>
                    );
                  })}
                </HStack>

                {/* Custom Allergy Input */}
                <HStack space={2}>
                  <Input
                    flex={1}
                    placeholder="Add custom allergy..."
                    value={newAllergy}
                    onChangeText={setNewAllergy}
                    onSubmitEditing={handleAddAllergy}
                  />
                  <Button
                    onPress={handleAddAllergy}
                    size="sm"
                    colorScheme="primary"
                  >
                    Add
                  </Button>
                </HStack>

                {/* Selected Allergies */}
                {preferences.allergies.length > 0 && (
                  <VStack space={2}>
                    <Text fontSize="sm" color="gray.500" mb={1}>
                      Active restrictions:
                    </Text>
                    <HStack flexWrap="wrap" space={2}>
                      {preferences.allergies.map((allergy: string) => (
                        <Badge
                          key={allergy}
                          variant="solid"
                          colorScheme="red"
                          borderRadius="full"
                          px={3}
                          py={1}
                          mb={2}
                          rightIcon={
                            <TouchableOpacity
                              onPress={() => dispatch(removeAllergy(allergy))}
                            >
                              <Icon
                                as={MaterialCommunityIcons}
                                name="close"
                                size="xs"
                                color="white"
                                ml={1}
                              />
                            </TouchableOpacity>
                          }
                        >
                          {allergy}
                        </Badge>
                      ))}
                    </HStack>
                  </VStack>
                )}
              </VStack>
            </Box>
          </Animated.View>

          {/* Household Settings */}
          <Animated.View entering={FadeInDown.delay(300).springify()}>
            <Box bg={bgColor} borderRadius="xl" p={4}>
              <SectionHeader
                title="Household Settings"
                icon="home-group"
                subtitle="Default serving sizes and planning"
              />

              <VStack space={4}>
                <VStack space={2}>
                  <HStack justifyContent="space-between">
                    <Text fontSize="md">Household Size</Text>
                    <Badge colorScheme="blue" variant="solid">
                      {preferences.householdSize} people
                    </Badge>
                  </HStack>
                  <Slider
                    value={preferences.householdSize}
                    onChange={val => dispatch(setHouseholdSize(Math.round(val)))}
                    minValue={1}
                    maxValue={10}
                    step={1}
                    colorScheme="blue"
                  >
                    <Slider.Track>
                      <Slider.FilledTrack />
                    </Slider.Track>
                    <Slider.Thumb />
                  </Slider>
                </VStack>

                <VStack space={2}>
                  <HStack justifyContent="space-between">
                    <Text fontSize="md">Default Servings</Text>
                    <Badge colorScheme="purple" variant="solid">
                      {preferences.defaultServings} servings
                    </Badge>
                  </HStack>
                  <Slider
                    value={preferences.defaultServings}
                    onChange={val => dispatch(setDefaultServings(Math.round(val)))}
                    minValue={1}
                    maxValue={12}
                    step={1}
                    colorScheme="purple"
                  >
                    <Slider.Track>
                      <Slider.FilledTrack />
                    </Slider.Track>
                    <Slider.Thumb />
                  </Slider>
                </VStack>

                <VStack space={2}>
                  <HStack justifyContent="space-between">
                    <Text fontSize="md">Default Plan Duration</Text>
                    <Badge colorScheme="orange" variant="solid">
                      {preferences.defaultPlanDuration} days
                    </Badge>
                  </HStack>
                  <Slider
                    value={preferences.defaultPlanDuration}
                    onChange={val => dispatch(setDefaultPlanDuration(Math.round(val)))}
                    minValue={3}
                    maxValue={14}
                    step={1}
                    colorScheme="orange"
                  >
                    <Slider.Track>
                      <Slider.FilledTrack />
                    </Slider.Track>
                    <Slider.Thumb />
                  </Slider>
                </VStack>

                <VStack space={2}>
                  <Text fontSize="md">Shopping Day</Text>
                  <Select
                    selectedValue={preferences.shoppingDay.toString()}
                    onValueChange={val => dispatch(setShoppingDay(parseInt(val)))}
                    _selectedItem={{
                      bg: 'primary.100',
                      endIcon: <CheckIcon size="5" />,
                    }}
                  >
                    {DAYS_OF_WEEK.map((day, index) => (
                      <Select.Item key={index} label={day} value={index.toString()} />
                    ))}
                  </Select>
                </VStack>
              </VStack>
            </Box>
          </Animated.View>

          {/* Meal Planning Settings */}
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <Box bg={bgColor} borderRadius="xl" p={4}>
              <SectionHeader
                title="Meal Planning"
                icon="calendar-month"
                subtitle="Customize your meal plans"
              />

              <VStack space={4}>
                {/* Preferred Cuisines */}
                <VStack space={2}>
                  <Text fontSize="md" mb={2}>Preferred Cuisines</Text>
                  <HStack flexWrap="wrap" space={2}>
                    {CUISINE_OPTIONS.map(cuisine => {
                      const isSelected = preferences.preferredCuisines.includes(cuisine);
                      return (
                        <TouchableOpacity
                          key={cuisine}
                          onPress={() => dispatch(toggleCuisine(cuisine))}
                        >
                          <Badge
                            variant={isSelected ? 'solid' : 'outline'}
                            colorScheme={isSelected ? 'green' : 'gray'}
                            borderRadius="full"
                            px={3}
                            py={1}
                            mb={2}
                          >
                            {cuisine}
                          </Badge>
                        </TouchableOpacity>
                      );
                    })}
                  </HStack>
                </VStack>

                {/* Cooking Skill Level */}
                <VStack space={2}>
                  <Text fontSize="md">Cooking Skill Level</Text>
                  <HStack space={2}>
                    {(['beginner', 'intermediate', 'advanced'] as const).map(level => (
                      <Button
                        key={level}
                        flex={1}
                        size="sm"
                        variant={preferences.cookingSkillLevel === level ? 'solid' : 'outline'}
                        colorScheme="primary"
                        onPress={() => dispatch(setCookingSkillLevel(level))}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Button>
                    ))}
                  </HStack>
                </VStack>

                {/* Max Prep Time */}
                <VStack space={2}>
                  <HStack justifyContent="space-between">
                    <Text fontSize="md">Max Prep Time</Text>
                    <Badge colorScheme="cyan" variant="solid">
                      {preferences.maxPrepTime} minutes
                    </Badge>
                  </HStack>
                  <Slider
                    value={preferences.maxPrepTime}
                    onChange={val => dispatch(setMaxPrepTime(Math.round(val)))}
                    minValue={15}
                    maxValue={120}
                    step={15}
                    colorScheme="cyan"
                  >
                    <Slider.Track>
                      <Slider.FilledTrack />
                    </Slider.Track>
                    <Slider.Thumb />
                  </Slider>
                </VStack>

                {/* Meal Types */}
                <VStack space={2}>
                  <Text fontSize="md" mb={1}>Include in Plans</Text>
                  {Object.entries(preferences.mealTypes).map(([key, value]) => (
                    <TouchableOpacity
                      key={key}
                      onPress={() => dispatch(setMealType({ type: key as any, value: !value }))}
                    >
                      <HStack justifyContent="space-between" alignItems="center" py={1}>
                        <Text>{key.replace('include', '').replace(/([A-Z])/g, ' $1').trim()}</Text>
                        <Switch
                          isChecked={value as boolean}
                          onToggle={() => dispatch(setMealType({ type: key as any, value: !(value as boolean) }))}
                          colorScheme="primary"
                        />
                      </HStack>
                    </TouchableOpacity>
                  ))}
                </VStack>
              </VStack>
            </Box>
          </Animated.View>

          {/* Budget Settings */}
          <Animated.View entering={FadeInDown.delay(500).springify()}>
            <Box bg={bgColor} borderRadius="xl" p={4}>
              <SectionHeader
                title="Budget Settings"
                icon="cash"
                subtitle="Manage your grocery spending"
              />

              <VStack space={4}>
                <VStack space={2}>
                  <HStack justifyContent="space-between">
                    <Text fontSize="md">Weekly Budget</Text>
                    <Badge colorScheme="green" variant="solid">
                      ${preferences.weeklyBudget}
                    </Badge>
                  </HStack>
                  <Slider
                    value={preferences.weeklyBudget}
                    onChange={val => dispatch(setWeeklyBudget(Math.round(val)))}
                    minValue={50}
                    maxValue={500}
                    step={10}
                    colorScheme="green"
                  >
                    <Slider.Track>
                      <Slider.FilledTrack />
                    </Slider.Track>
                    <Slider.Thumb />
                  </Slider>
                </VStack>

                <VStack space={2}>
                  <HStack justifyContent="space-between">
                    <Text fontSize="md">Price Alert Threshold</Text>
                    <Badge colorScheme="yellow" variant="solid">
                      ${preferences.priceAlertThreshold}
                    </Badge>
                  </HStack>
                  <Slider
                    value={preferences.priceAlertThreshold}
                    onChange={val => dispatch(setPriceAlertThreshold(Math.round(val)))}
                    minValue={100}
                    maxValue={600}
                    step={10}
                    colorScheme="yellow"
                  >
                    <Slider.Track>
                      <Slider.FilledTrack />
                    </Slider.Track>
                    <Slider.Thumb />
                  </Slider>
                </VStack>
              </VStack>
            </Box>
          </Animated.View>

          {/* AI Generation Preferences */}
          <Animated.View entering={FadeInDown.delay(600).springify()}>
            <Box bg={bgColor} borderRadius="xl" p={4}>
              <SectionHeader
                title="AI Generation"
                icon="robot"
                subtitle="Customize AI meal plan generation"
              />

              <VStack space={3}>
                <VStack space={2}>
                  <Text fontSize="md">Recipe Variety</Text>
                  <HStack space={2}>
                    {(['low', 'medium', 'high'] as const).map(level => (
                      <Button
                        key={level}
                        flex={1}
                        size="sm"
                        variant={preferences.varietyPreference === level ? 'solid' : 'outline'}
                        colorScheme="primary"
                        onPress={() => dispatch(setVarietyPreference(level))}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Button>
                    ))}
                  </HStack>
                </VStack>

                <TouchableOpacity
                  onPress={() => dispatch(setLeftoverOptimization(!preferences.leftoverOptimization))}
                >
                  <HStack justifyContent="space-between" alignItems="center" py={2}>
                    <VStack flex={1}>
                      <Text fontSize="md">Optimize for Leftovers</Text>
                      <Text fontSize="sm" color="gray.500">
                        Plan meals to minimize food waste
                      </Text>
                    </VStack>
                    <Switch
                      isChecked={preferences.leftoverOptimization}
                      onToggle={() => dispatch(setLeftoverOptimization(!preferences.leftoverOptimization))}
                      colorScheme="primary"
                    />
                  </HStack>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => dispatch(setSeasonalPreference(!preferences.seasonalPreference))}
                >
                  <HStack justifyContent="space-between" alignItems="center" py={2}>
                    <VStack flex={1}>
                      <Text fontSize="md">Seasonal Ingredients</Text>
                      <Text fontSize="sm" color="gray.500">
                        Prefer in-season produce
                      </Text>
                    </VStack>
                    <Switch
                      isChecked={preferences.seasonalPreference}
                      onToggle={() => dispatch(setSeasonalPreference(!preferences.seasonalPreference))}
                      colorScheme="primary"
                    />
                  </HStack>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => dispatch(setIncludeNewRecipes(!preferences.includeNewRecipes))}
                >
                  <HStack justifyContent="space-between" alignItems="center" py={2}>
                    <VStack flex={1}>
                      <Text fontSize="md">Include New Recipes</Text>
                      <Text fontSize="sm" color="gray.500">
                        Discover new dishes in meal plans
                      </Text>
                    </VStack>
                    <Switch
                      isChecked={preferences.includeNewRecipes}
                      onToggle={() => dispatch(setIncludeNewRecipes(!preferences.includeNewRecipes))}
                      colorScheme="primary"
                    />
                  </HStack>
                </TouchableOpacity>
              </VStack>
            </Box>
          </Animated.View>
        </VStack>
      </ScrollView>

      {/* Save Button */}
      {hasChanges && (
        <Box
          position="absolute"
          bottom={0}
          left={0}
          right={0}
          bg={bgColor}
          borderTopWidth={1}
          borderTopColor={borderColor}
          p={4}
          safeAreaBottom
        >
          <Button
            onPress={handleSave}
            size="lg"
            colorScheme="primary"
            borderRadius="full"
          >
            Save Preferences
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default MealPreferencesScreen;