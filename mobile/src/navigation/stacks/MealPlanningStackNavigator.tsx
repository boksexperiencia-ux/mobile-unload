import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LazyScreens } from '../../services/performance/lazyLoading';

export type MealPlanningStackParamList = {
  MealPlanner: undefined;
  RecipeFinder: undefined;
  GroceryList: undefined;
  PantryManagement: undefined;
};

const Stack = createStackNavigator<MealPlanningStackParamList>();

export default function MealPlanningStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, // Headers handled by drawer
        cardStyleInterpolator: ({ current, layouts }) => ({
          cardStyle: {
            transform: [
              {
                translateX: current.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [layouts.screen.width, 0],
                }),
              },
            ],
          },
        }),
      }}
    >
      <Stack.Screen
        name="MealPlanner"
        component={LazyScreens.MealPlannerScreen}
        options={{ title: 'Meal Planner' }}
      />
      <Stack.Screen
        name="RecipeFinder"
        component={LazyScreens.RecipeFinderScreen}
        options={{ title: 'Recipe Finder' }}
      />
      <Stack.Screen
        name="GroceryList"
        component={LazyScreens.GroceryListScreen}
        options={{ title: 'Grocery List' }}
      />
      <Stack.Screen
        name="PantryManagement"
        component={LazyScreens.PantryManagementScreen}
        options={{ title: 'Pantry Management' }}
      />
    </Stack.Navigator>
  );
}