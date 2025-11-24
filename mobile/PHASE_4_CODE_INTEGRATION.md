# 📱 Phase 4 Gamification - Code Integration Examples

## 🎯 Complete Implementation Guide with Code

This document provides copy-paste ready code for integrating Phase 4 gamification into your NestQuest Meals screens.

---

## 1️⃣ Global Setup (app/_layout.tsx)

```typescript
// app/_layout.tsx
import React from 'react';
import { Stack } from 'expo-router';
import { NativeBaseProvider, Box } from 'native-base';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '@/store';

// Import gamification components
import { XPNotification } from '@/features/meals/components/XPNotification';
import { AchievementUnlockModal } from '@/features/meals/components/AchievementUnlockModal';
import { useEnhancedMealGamification } from '@/features/meals/hooks/useEnhancedMealGamification';

// Gamification overlay wrapper
const GamificationOverlay = ({ children }: { children: React.ReactNode }) => {
  const { xpNotification, achievementModal, setAchievementModal } = useEnhancedMealGamification();

  return (
    <>
      {children}

      {/* Global XP notification */}
      <XPNotification
        visible={xpNotification.visible}
        amount={xpNotification.amount}
        description={xpNotification.description}
        multiplier={xpNotification.multiplier}
      />

      {/* Global achievement modal */}
      {achievementModal.achievement && (
        <AchievementUnlockModal
          isOpen={achievementModal.visible}
          onClose={() => setAchievementModal({ visible: false, achievement: null })}
          achievement={achievementModal.achievement}
        />
      )}
    </>
  );
};

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <NativeBaseProvider>
          <GamificationOverlay>
            <Stack>
              <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="(modals)" options={{ presentation: 'modal' }} />
            </Stack>
          </GamificationOverlay>
        </NativeBaseProvider>
      </PersistGate>
    </Provider>
  );
}
```

---

## 2️⃣ Enhanced MealPlannerScreen Integration

```typescript
// src/features/meals/screens/MealPlannerScreenEnhanced.tsx
import React, { useEffect, useState } from 'react';
import {
  Box,
  HStack,
  VStack,
  Text,
  IconButton,
  Icon,
  Badge,
  Pressable,
  useToast,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useEnhancedMealGamification } from '../hooks/useEnhancedMealGamification';
import { StreakIndicator } from '../components/StreakIndicator';
import { MealCalendar } from '../components/MealCalendar';
import { QuickAdd } from '../components/QuickAdd';
import { useAppDispatch, useAppSelector } from '@/store';
import { saveMealPlan } from '../store/mealsSlice';

const MealPlannerScreenEnhanced = () => {
  const dispatch = useAppDispatch();
  const toast = useToast();

  // Gamification integration
  const {
    onMealPlanned,
    onWeeklyPlanCompleted,
    streaks,
    mealStats,
    checkAchievements,
  } = useEnhancedMealGamification();

  const [weeklyProgress, setWeeklyProgress] = useState(0);

  // Calculate weekly progress
  useEffect(() => {
    const calculateProgress = () => {
      const totalSlots = 7 * 4; // 7 days, 4 meals per day
      const filledSlots = mealStats?.weeklyMealsPlanned || 0;
      setWeeklyProgress((filledSlots / totalSlots) * 100);

      // Check for weekly completion
      if (filledSlots === totalSlots && !mealStats?.weeklyBonusAwarded) {
        onWeeklyPlanCompleted();
        toast.show({
          title: '🎉 Week Complete!',
          description: '+100 XP bonus for planning the entire week!',
          status: 'success',
          duration: 3000,
        });
      }
    };

    calculateProgress();
  }, [mealStats]);

  // Handle meal planning with gamification
  const handlePlanMeal = async (meal: any) => {
    try {
      // Save meal to store
      await dispatch(saveMealPlan(meal)).unwrap();

      // Award XP and check achievements
      onMealPlanned(meal);

      // Check for specific achievements
      if (mealStats?.mealsPlanned === 6) {
        toast.show({
          title: '🏆 Almost There!',
          description: 'Plan 1 more meal to unlock Week Warrior achievement!',
          status: 'info',
        });
      }
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Failed to save meal plan',
        status: 'error',
      });
    }
  };

  return (
    <Box flex={1} bg="background" safeArea>
      {/* Enhanced Header with Gamification */}
      <VStack px={4} py={3} bg="white" shadow={2}>
        {/* Top Row: Title and Streak */}
        <HStack justifyContent="space-between" alignItems="center">
          <Text fontSize="2xl" fontWeight="bold">
            Meal Planner
          </Text>

          {/* Streak Indicator */}
          <StreakIndicator
            days={streaks?.DAILY_PREP?.current || 0}
            longest={streaks?.DAILY_PREP?.longest || 0}
            isActive={streaks?.DAILY_PREP?.isActive}
            freezesAvailable={streaks?.DAILY_PREP?.freezesAvailable || 0}
            type="DAILY_PREP"
          />
        </HStack>

        {/* Progress Bar */}
        <VStack mt={3}>
          <HStack justifyContent="space-between" mb={1}>
            <Text fontSize="sm" color="gray.600">
              Weekly Progress
            </Text>
            <Text fontSize="sm" fontWeight="medium">
              {Math.round(weeklyProgress)}%
            </Text>
          </HStack>
          <Box bg="gray.200" h={2} borderRadius="full">
            <Box
              bg="primary.500"
              h={2}
              borderRadius="full"
              w={`${weeklyProgress}%`}
              style={{
                transition: 'width 0.3s ease',
              }}
            />
          </Box>
        </VStack>

        {/* Quick Stats */}
        <HStack justifyContent="space-around" mt={3}>
          <VStack alignItems="center">
            <Text fontSize="lg" fontWeight="bold" color="primary.500">
              {mealStats?.todayMealsPlanned || 0}
            </Text>
            <Text fontSize="xs" color="gray.600">
              Today
            </Text>
          </VStack>

          <VStack alignItems="center">
            <Text fontSize="lg" fontWeight="bold" color="green.500">
              {mealStats?.weeklyMealsPlanned || 0}
            </Text>
            <Text fontSize="xs" color="gray.600">
              This Week
            </Text>
          </VStack>

          <VStack alignItems="center">
            <Text fontSize="lg" fontWeight="bold" color="amber.500">
              {mealStats?.totalXP || 0}
            </Text>
            <Text fontSize="xs" color="gray.600">
              Total XP
            </Text>
          </VStack>
        </HStack>
      </VStack>

      {/* Main Content */}
      <Box flex={1}>
        <MealCalendar
          onMealSelect={handlePlanMeal}
          showCompletionBadges={true}
          highlightStreakDays={true}
        />
      </Box>

      {/* Quick Add FAB with Badge */}
      <Box position="absolute" bottom={4} right={4}>
        <QuickAdd onMealAdded={handlePlanMeal}>
          {weeklyProgress === 100 && (
            <Badge
              colorScheme="green"
              rounded="full"
              position="absolute"
              top={-1}
              right={-1}
              zIndex={1}
            >
              ✓
            </Badge>
          )}
        </QuickAdd>
      </Box>

      {/* Competition Widget (if active) */}
      {mealStats?.activeCompetition && (
        <Pressable
          position="absolute"
          bottom={20}
          left={4}
          right={4}
          onPress={() => router.push('/gamification/competitions')}
        >
          <Box bg="purple.500" p={3} borderRadius="lg" shadow={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <VStack>
                <Text color="white" fontSize="sm" fontWeight="bold">
                  {mealStats.activeCompetition.name}
                </Text>
                <Text color="white" fontSize="xs" opacity={0.9}>
                  Position: #{mealStats.activeCompetition.position}
                </Text>
              </VStack>
              <Icon as={Ionicons} name="chevron-forward" color="white" size="sm" />
            </HStack>
          </Box>
        </Pressable>
      )}
    </Box>
  );
};

export default MealPlannerScreenEnhanced;
```

---

## 3️⃣ RecipeFinderScreen with Gamification

```typescript
// src/features/meals/screens/RecipeFinderScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Input,
  IconButton,
  Icon,
  FlatList,
  Badge,
  Progress,
  Pressable,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useEnhancedMealGamification } from '../hooks/useEnhancedMealGamification';
import { RecipeCard } from '../components/Recipes/RecipeCard';
import { AchievementProgressBar } from '../components/AchievementProgressBar';
import { CompetitionWidget } from '../components/CompetitionWidget';

const RecipeFinderScreen = () => {
  const {
    onRecipeCreated,
    onRecipeFavorited,
    onRecipeReviewed,
    getAchievementProgress,
    mealStats,
  } = useEnhancedMealGamification();

  const [recipes, setRecipes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Track cuisine variety for International Chef achievement
  const [uniqueCuisines, setUniqueCuisines] = useState(new Set());

  // Achievement progress
  const recipeCollectorProgress = getAchievementProgress('RECIPE_COLLECTOR');
  const internationalChefProgress = getAchievementProgress('INTERNATIONAL_CHEF');

  const handleCreateRecipe = async (recipe: any) => {
    // Save recipe
    await saveRecipe(recipe);

    // Award XP and check achievements
    onRecipeCreated(recipe);

    // Track cuisine variety
    if (recipe.cuisine) {
      setUniqueCuisines(prev => new Set([...prev, recipe.cuisine]));

      // Check International Chef achievement
      if (uniqueCuisines.size === 9) {
        // One more cuisine for achievement!
        showToast('🌍 Try one more cuisine to unlock International Chef!');
      }
    }
  };

  const handleFavoriteRecipe = async (recipe: any) => {
    await toggleFavorite(recipe.id);
    onRecipeFavorited(recipe);

    // Check Recipe Collector progress
    if (recipeCollectorProgress.current === 24) {
      showToast('📚 One more favorite to unlock Recipe Collector!');
    }
  };

  const handleReviewRecipe = async (recipe: any, rating: number) => {
    await submitReview(recipe.id, rating);
    onRecipeReviewed({ ...recipe, rating });

    // Check for Family Favorite achievement
    if (rating === 5) {
      const fiveStarCount = mealStats?.fiveStarRecipes || 0;
      if (fiveStarCount === 4) {
        showToast('⭐ One more 5-star recipe for Family Favorite achievement!');
      }
    }
  };

  return (
    <Box flex={1} bg="background" safeArea>
      {/* Header with Achievement Progress */}
      <VStack px={4} py={3} bg="white" shadow={2}>
        <HStack justifyContent="space-between" alignItems="center" mb={3}>
          <Text fontSize="2xl" fontWeight="bold">
            Recipe Finder
          </Text>
          <HStack space={2}>
            <Badge colorScheme="amber" variant="subtle">
              <HStack alignItems="center" space={1}>
                <Icon as={Ionicons} name="book" size="xs" />
                <Text fontSize="xs">{recipes.length}</Text>
              </HStack>
            </Badge>
          </HStack>
        </HStack>

        {/* Search Bar */}
        <HStack space={2}>
          <Input
            flex={1}
            placeholder="Search recipes..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            InputLeftElement={
              <Icon as={Ionicons} name="search" size="sm" ml={2} />
            }
          />
          <IconButton
            icon={<Icon as={Ionicons} name="add" />}
            onPress={() => router.push('/create-recipe')}
            bg="primary.500"
            _pressed={{ bg: 'primary.600' }}
          />
        </HStack>

        {/* Achievement Progress Bars */}
        <VStack space={2} mt={3}>
          <AchievementProgressBar
            title="Recipe Collector"
            current={recipeCollectorProgress.current}
            target={recipeCollectorProgress.target}
            icon="book-outline"
            color="amber"
          />

          <AchievementProgressBar
            title="International Chef"
            current={uniqueCuisines.size}
            target={10}
            icon="globe-outline"
            color="purple"
          />
        </VStack>
      </VStack>

      {/* Recipe Discovery Race Widget (if active) */}
      {mealStats?.activeCompetitions?.includes('RECIPE_DISCOVERY') && (
        <Box px={4} py={2}>
          <CompetitionWidget
            type="RECIPE_DISCOVERY"
            compact={true}
            onPress={() => router.push('/gamification/competitions')}
          />
        </Box>
      )}

      {/* Recipe List */}
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => router.push(`/recipe-detail/${item.id}`)}
            onFavorite={() => handleFavoriteRecipe(item)}
            onReview={(rating) => handleReviewRecipe(item, rating)}
            showXPHint={true}
          />
        )}
        ItemSeparatorComponent={() => <Box h={3} />}
      />

      {/* Floating Discovery Tips */}
      {recipes.length === 0 && (
        <Box position="absolute" bottom={20} left={4} right={4}>
          <Box bg="info.500" p={4} borderRadius="lg">
            <HStack space={2} alignItems="center">
              <Icon as={Ionicons} name="bulb" color="white" />
              <VStack flex={1}>
                <Text color="white" fontSize="sm" fontWeight="bold">
                  Pro Tip: Discovery Rewards
                </Text>
                <Text color="white" fontSize="xs" opacity={0.9}>
                  Try recipes from different cuisines to unlock International Chef!
                </Text>
              </VStack>
            </HStack>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default RecipeFinderScreen;
```

---

## 4️⃣ GroceryListScreen with Shopping Streaks

```typescript
// src/features/meals/screens/GroceryListScreenEnhanced.tsx
import React, { useEffect, useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Checkbox,
  IconButton,
  Icon,
  Button,
  Badge,
  useToast,
  Divider,
} from 'native-base';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useEnhancedMealGamification } from '../hooks/useEnhancedMealGamification';
import { StreakBanner } from '../components/StreakBanner';
import { ShoppingList } from '../components/ShoppingList';

const GroceryListScreenEnhanced = () => {
  const toast = useToast();
  const {
    onGroceryListGenerated,
    streaks,
    mealStats,
    updateStreak,
  } = useEnhancedMealGamification();

  const [items, setItems] = useState([]);
  const [checkedItems, setCheckedItems] = useState(new Set());
  const [efficiency, setEfficiency] = useState(0);

  // Calculate shopping efficiency
  useEffect(() => {
    if (items.length > 0) {
      const organized = calculateOrganizedScore(items);
      const seasonal = calculateSeasonalScore(items);
      const waste = calculateWasteReduction(items);

      const totalEfficiency = (organized + seasonal + waste) / 3;
      setEfficiency(totalEfficiency);
    }
  }, [items]);

  const handleGenerateList = async () => {
    try {
      // Generate list from meal plans
      const generatedList = await generateGroceryList();
      setItems(generatedList);

      // Award XP and update streak
      onGroceryListGenerated({
        itemCount: generatedList.length,
        efficiency,
      });

      // Update shopping streak
      updateStreak('SHOPPING_STREAK');

      // Show smart suggestions
      if (efficiency > 80) {
        toast.show({
          title: '⚡ Efficient Shopping!',
          description: `Your list is ${efficiency}% optimized. +10 bonus XP!`,
          status: 'success',
        });
      }
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Failed to generate grocery list',
        status: 'error',
      });
    }
  };

  const handleItemCheck = (itemId: string) => {
    setCheckedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);

        // Mini celebration for completing items
        if (newSet.size === items.length) {
          toast.show({
            title: '🛒 Shopping Complete!',
            description: '+20 XP for completing your shopping!',
            status: 'success',
          });
        }
      }
      return newSet;
    });
  };

  return (
    <Box flex={1} bg="background" safeArea>
      {/* Shopping Streak Banner */}
      <StreakBanner
        streak={streaks?.SHOPPING_STREAK}
        message="Generate weekly lists to maintain your shopping streak!"
        color="green"
      />

      {/* Header */}
      <VStack px={4} py={3} bg="white" shadow={2}>
        <HStack justifyContent="space-between" alignItems="center">
          <VStack>
            <Text fontSize="2xl" fontWeight="bold">
              Grocery List
            </Text>
            <Text fontSize="sm" color="gray.600">
              {items.length} items • ${calculateTotal(items).toFixed(2)} estimated
            </Text>
          </VStack>

          {/* Efficiency Badge */}
          <VStack alignItems="center">
            <Badge
              colorScheme={efficiency > 80 ? 'green' : efficiency > 60 ? 'yellow' : 'red'}
              borderRadius="full"
              px={3}
              py={2}
            >
              <HStack alignItems="center" space={1}>
                <Icon
                  as={MaterialCommunityIcons}
                  name="lightning-bolt"
                  size="xs"
                  color="white"
                />
                <Text color="white" fontWeight="bold" fontSize="xs">
                  {Math.round(efficiency)}%
                </Text>
              </HStack>
            </Badge>
            <Text fontSize="xs" color="gray.600" mt={1}>
              Efficiency
            </Text>
          </VStack>
        </HStack>

        {/* Progress Bar */}
        <Box mt={3}>
          <HStack justifyContent="space-between" mb={1}>
            <Text fontSize="sm" color="gray.600">
              Shopping Progress
            </Text>
            <Text fontSize="sm" fontWeight="medium">
              {checkedItems.size}/{items.length}
            </Text>
          </HStack>
          <Box bg="gray.200" h={2} borderRadius="full">
            <Box
              bg="green.500"
              h={2}
              borderRadius="full"
              w={`${(checkedItems.size / items.length) * 100}%`}
              style={{
                transition: 'width 0.3s ease',
              }}
            />
          </Box>
        </Box>

        {/* Action Buttons */}
        <HStack space={2} mt={3}>
          <Button
            flex={1}
            leftIcon={<Icon as={Ionicons} name="refresh" />}
            onPress={handleGenerateList}
            colorScheme="primary"
          >
            Generate List
          </Button>
          <Button
            flex={1}
            leftIcon={<Icon as={Ionicons} name="download-outline" />}
            variant="outline"
            onPress={() => exportList(items)}
          >
            Export
          </Button>
        </HStack>
      </VStack>

      {/* Smart Suggestions */}
      {items.length === 0 && (
        <Box px={4} py={3}>
          <Box bg="blue.50" p={4} borderRadius="lg" borderWidth={1} borderColor="blue.200">
            <HStack space={2} alignItems="center">
              <Icon as={Ionicons} name="bulb" color="blue.500" />
              <VStack flex={1}>
                <Text color="blue.800" fontSize="sm" fontWeight="bold">
                  Smart Shopping Tips
                </Text>
                <Text color="blue.700" fontSize="xs" mt={1}>
                  • Group items by store section (+5 XP)
                  • Choose seasonal produce (+10 XP)
                  • Minimize food waste (+15 XP)
                </Text>
              </VStack>
            </HStack>
          </Box>
        </Box>
      )}

      {/* Shopping List */}
      <ShoppingList
        items={items}
        checkedItems={checkedItems}
        onItemCheck={handleItemCheck}
        onItemDelete={(id) => setItems(prev => prev.filter(i => i.id !== id))}
        showCategories={true}
        showPrices={true}
      />

      {/* Grocery Guru Achievement Progress */}
      {mealStats?.groceryListsGenerated && (
        <Box position="absolute" bottom={4} left={4} right={4}>
          <Box bg="white" p={3} borderRadius="lg" shadow={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <HStack space={2} alignItems="center">
                <Icon as={Ionicons} name="trophy" color="amber.500" />
                <VStack>
                  <Text fontSize="sm" fontWeight="bold">
                    Grocery Guru
                  </Text>
                  <Text fontSize="xs" color="gray.600">
                    {mealStats.groceryListsGenerated}/20 lists
                  </Text>
                </VStack>
              </HStack>
              <Box w={100}>
                <Progress
                  value={(mealStats.groceryListsGenerated / 20) * 100}
                  colorScheme="amber"
                  size="sm"
                />
              </Box>
            </HStack>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default GroceryListScreenEnhanced;
```

---

## 5️⃣ New Gamification Routes

### Achievements Screen

```typescript
// app/(drawer)/gamification/achievements.tsx
import React from 'react';
import { MealAchievementsScreen } from '@/features/meals/components/MealAchievementsScreen';

export default function AchievementsRoute() {
  return <MealAchievementsScreen />;
}
```

### Streaks Screen

```typescript
// app/(drawer)/gamification/streaks.tsx
import React from 'react';
import { MealStreaksScreen } from '@/features/meals/components/MealStreaksScreen';

export default function StreaksRoute() {
  return <MealStreaksScreen />;
}
```

### Progress Dashboard

```typescript
// app/(drawer)/gamification/progress.tsx
import React from 'react';
import { MealProgressDashboard } from '@/features/meals/components/MealProgressDashboard';

export default function ProgressRoute() {
  return <MealProgressDashboard />;
}
```

### Competitions Hub

```typescript
// app/(drawer)/gamification/competitions.tsx
import React from 'react';
import { FamilyCompetitionsScreen } from '@/features/meals/components/FamilyCompetitionsScreen';

export default function CompetitionsRoute() {
  return <FamilyCompetitionsScreen />;
}
```

### Gamification Settings

```typescript
// app/(drawer)/gamification/settings.tsx
import React, { useState } from 'react';
import {
  Box,
  VStack,
  Text,
  Switch,
  Divider,
  HStack,
  Select,
  Button,
  useToast,
} from 'native-base';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function GamificationSettings() {
  const toast = useToast();
  const [settings, setSettings] = useState({
    xpNotifications: true,
    achievementModals: true,
    streakReminders: true,
    competitionUpdates: true,
    hapticFeedback: true,
    soundEffects: false,
    notificationTime: '8:00',
    weeklyGoal: 'medium',
  });

  const handleSave = async () => {
    await AsyncStorage.setItem('gamification_settings', JSON.stringify(settings));
    toast.show({
      title: 'Settings Saved',
      status: 'success',
    });
  };

  return (
    <Box flex={1} bg="background" safeArea>
      <VStack px={4} py={3} bg="white" shadow={2}>
        <Text fontSize="2xl" fontWeight="bold">
          Gamification Settings
        </Text>
      </VStack>

      <VStack space={4} px={4} py={4}>
        {/* Notifications Section */}
        <VStack space={3} bg="white" p={4} borderRadius="lg">
          <Text fontSize="lg" fontWeight="bold">
            Notifications
          </Text>

          <HStack justifyContent="space-between" alignItems="center">
            <Text>XP Notifications</Text>
            <Switch
              value={settings.xpNotifications}
              onToggle={() => setSettings(s => ({ ...s, xpNotifications: !s.xpNotifications }))}
            />
          </HStack>

          <HStack justifyContent="space-between" alignItems="center">
            <Text>Achievement Celebrations</Text>
            <Switch
              value={settings.achievementModals}
              onToggle={() => setSettings(s => ({ ...s, achievementModals: !s.achievementModals }))}
            />
          </HStack>

          <HStack justifyContent="space-between" alignItems="center">
            <Text>Daily Streak Reminders</Text>
            <Switch
              value={settings.streakReminders}
              onToggle={() => setSettings(s => ({ ...s, streakReminders: !s.streakReminders }))}
            />
          </HStack>

          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text>Reminder Time</Text>
              <Text fontSize="xs" color="gray.600">
                Daily notification time
              </Text>
            </VStack>
            <Select
              selectedValue={settings.notificationTime}
              minWidth={120}
              onValueChange={(value) => setSettings(s => ({ ...s, notificationTime: value }))}
            >
              <Select.Item label="7:00 AM" value="7:00" />
              <Select.Item label="8:00 AM" value="8:00" />
              <Select.Item label="9:00 AM" value="9:00" />
              <Select.Item label="6:00 PM" value="18:00" />
              <Select.Item label="7:00 PM" value="19:00" />
            </Select>
          </HStack>
        </VStack>

        {/* Feedback Section */}
        <VStack space={3} bg="white" p={4} borderRadius="lg">
          <Text fontSize="lg" fontWeight="bold">
            Feedback
          </Text>

          <HStack justifyContent="space-between" alignItems="center">
            <Text>Haptic Feedback</Text>
            <Switch
              value={settings.hapticFeedback}
              onToggle={() => setSettings(s => ({ ...s, hapticFeedback: !s.hapticFeedback }))}
            />
          </HStack>

          <HStack justifyContent="space-between" alignItems="center">
            <Text>Sound Effects</Text>
            <Switch
              value={settings.soundEffects}
              onToggle={() => setSettings(s => ({ ...s, soundEffects: !s.soundEffects }))}
            />
          </HStack>
        </VStack>

        {/* Goals Section */}
        <VStack space={3} bg="white" p={4} borderRadius="lg">
          <Text fontSize="lg" fontWeight="bold">
            Goals
          </Text>

          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text>Weekly Goal Difficulty</Text>
              <Text fontSize="xs" color="gray.600">
                Adjust your weekly targets
              </Text>
            </VStack>
            <Select
              selectedValue={settings.weeklyGoal}
              minWidth={120}
              onValueChange={(value) => setSettings(s => ({ ...s, weeklyGoal: value }))}
            >
              <Select.Item label="Easy" value="easy" />
              <Select.Item label="Medium" value="medium" />
              <Select.Item label="Hard" value="hard" />
              <Select.Item label="Expert" value="expert" />
            </Select>
          </HStack>
        </VStack>

        {/* Save Button */}
        <Button onPress={handleSave} colorScheme="primary" size="lg">
          Save Settings
        </Button>
      </VStack>
    </Box>
  );
}
```

---

## 6️⃣ Supporting Components

### StreakBanner Component

```typescript
// src/features/meals/components/StreakBanner.tsx
import React from 'react';
import { Box, HStack, Text, Icon, Pressable } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface StreakBannerProps {
  streak: any;
  message: string;
  color?: string;
  onPress?: () => void;
}

export const StreakBanner: React.FC<StreakBannerProps> = ({
  streak,
  message,
  color = 'orange',
  onPress,
}) => {
  if (!streak || !streak.isActive) return null;

  const gradientColors = {
    orange: ['#fbbf24', '#f59e0b'],
    green: ['#34d399', '#10b981'],
    blue: ['#60a5fa', '#3b82f6'],
    purple: ['#a78bfa', '#8b5cf6'],
  };

  return (
    <Pressable onPress={onPress}>
      <Box overflow="hidden">
        <LinearGradient
          colors={gradientColors[color]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <HStack px={4} py={3} alignItems="center" justifyContent="space-between">
            <HStack space={2} alignItems="center" flex={1}>
              <Icon as={Ionicons} name="flame" color="white" size="md" />
              <VStack flex={1}>
                <Text color="white" fontSize="sm" fontWeight="bold">
                  {streak.current} Day Streak!
                </Text>
                <Text color="white" fontSize="xs" opacity={0.9}>
                  {message}
                </Text>
              </VStack>
            </HStack>
            {streak.freezesAvailable > 0 && (
              <HStack space={1} alignItems="center">
                <Icon as={Ionicons} name="snow" color="white" size="xs" />
                <Text color="white" fontSize="xs">
                  {streak.freezesAvailable}
                </Text>
              </HStack>
            )}
          </HStack>
        </LinearGradient>
      </Box>
    </Pressable>
  );
};
```

### AchievementProgressBar Component

```typescript
// src/features/meals/components/AchievementProgressBar.tsx
import React from 'react';
import { Box, HStack, VStack, Text, Icon, Progress } from 'native-base';
import { Ionicons } from '@expo/vector-icons';

interface AchievementProgressBarProps {
  title: string;
  current: number;
  target: number;
  icon: string;
  color: string;
}

export const AchievementProgressBar: React.FC<AchievementProgressBarProps> = ({
  title,
  current,
  target,
  icon,
  color,
}) => {
  const progress = Math.min((current / target) * 100, 100);
  const isComplete = current >= target;

  return (
    <Box bg={isComplete ? `${color}.50` : 'gray.50'} p={3} borderRadius="lg">
      <HStack space={2} alignItems="center">
        <Icon
          as={Ionicons}
          name={icon}
          color={isComplete ? `${color}.500` : 'gray.400'}
          size="sm"
        />
        <VStack flex={1}>
          <HStack justifyContent="space-between" mb={1}>
            <Text fontSize="xs" fontWeight="medium">
              {title}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {current}/{target}
            </Text>
          </HStack>
          <Progress
            value={progress}
            colorScheme={isComplete ? color : 'gray'}
            size="xs"
          />
        </VStack>
        {isComplete && (
          <Icon as={Ionicons} name="checkmark-circle" color={`${color}.500`} />
        )}
      </HStack>
    </Box>
  );
};
```

### CompetitionWidget Component

```typescript
// src/features/meals/components/CompetitionWidget.tsx
import React from 'react';
import { Box, HStack, VStack, Text, Icon, Badge, Pressable } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '@/store';

interface CompetitionWidgetProps {
  type: string;
  compact?: boolean;
  onPress?: () => void;
}

export const CompetitionWidget: React.FC<CompetitionWidgetProps> = ({
  type,
  compact = false,
  onPress,
}) => {
  const competition = useAppSelector(state =>
    state.mealStats.competitions.find(c => c.type === type)
  );

  if (!competition) return null;

  return (
    <Pressable onPress={onPress}>
      <Box
        bg="purple.500"
        p={compact ? 2 : 3}
        borderRadius="lg"
        shadow={2}
      >
        <HStack justifyContent="space-between" alignItems="center">
          <HStack space={2} alignItems="center" flex={1}>
            <Icon as={Ionicons} name="trophy" color="white" size="sm" />
            <VStack flex={1}>
              <Text color="white" fontSize="sm" fontWeight="bold" numberOfLines={1}>
                {competition.name}
              </Text>
              {!compact && (
                <Text color="white" fontSize="xs" opacity={0.9}>
                  {competition.daysRemaining} days left
                </Text>
              )}
            </VStack>
          </HStack>

          <HStack space={2} alignItems="center">
            <Badge
              colorScheme={competition.position === 1 ? 'yellow' : 'purple'}
              variant="solid"
            >
              #{competition.position}
            </Badge>
            {onPress && (
              <Icon as={Ionicons} name="chevron-forward" color="white" size="sm" />
            )}
          </HStack>
        </HStack>
      </Box>
    </Pressable>
  );
};
```

---

## 🎮 Testing the Integration

### Manual Testing Steps

1. **Test XP Awards:**
```bash
# Start the app
npm start

# Create a meal plan
# Verify: XP notification appears (+30 XP)
# Check: Redux state updated
# Confirm: Total XP increased
```

2. **Test Achievements:**
```bash
# Plan 7 consecutive days of meals
# Verify: "Week Warrior" achievement unlocks
# Check: Achievement modal appears with confetti
# Confirm: Achievement saved to profile
```

3. **Test Streaks:**
```bash
# Plan meals for 3 consecutive days
# Verify: Streak counter shows "3"
# Check: Multiplier increased to 1.2x
# Miss a day
# Verify: Streak resets (or freeze used)
```

4. **Test Competitions:**
```bash
# Create a "Weekly Cooking Challenge"
# Add family members
# Cook meals
# Verify: Leaderboard updates
# Complete competition
# Verify: Rewards distributed
```

---

## 🚀 Deployment Checklist

```
□ Global Setup
  □ Add GamificationOverlay to _layout.tsx
  □ Import all gamification components
  □ Verify Redux store includes mealStatsSlice

□ Screen Integration
  □ MealPlannerScreenEnhanced with streaks
  □ RecipeFinderScreen with achievements
  □ GroceryListScreenEnhanced with efficiency
  □ PantryManagementScreen with waste tracking
  □ RecipeDetailScreen with cooking XP

□ New Routes
  □ /gamification/achievements
  □ /gamification/streaks
  □ /gamification/progress
  □ /gamification/competitions
  □ /gamification/settings

□ Testing
  □ All XP events firing
  □ Achievements unlocking
  □ Streaks updating
  □ Competitions working
  □ Settings persisting

□ Performance
  □ Animations at 60fps
  □ No memory leaks
  □ Offline support working
  □ State persistence verified
```

---

## 📱 Quick Test Commands

```bash
# Run development server
cd mobile && npm start

# Run tests
npm test -- --coverage

# Check TypeScript
npm run type-check

# Build for testing
npm run build:android
npm run build:ios
```

---

This implementation guide provides everything needed to integrate Phase 4 gamification into NestQuest Meals. Copy the code sections directly into your project and follow the testing steps to verify everything works correctly.