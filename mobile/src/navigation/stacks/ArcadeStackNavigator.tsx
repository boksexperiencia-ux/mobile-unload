import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LazyScreens } from '../../services/performance/lazyLoading';

export type ArcadeStackParamList = {
  ArcadeRoom: undefined;
  ClawQuestGame: undefined;
  FamilyFortuneGame: undefined;
  SpinAndBuildGame: undefined;
  QuestDiceGame: undefined;
};

const Stack = createStackNavigator<ArcadeStackParamList>();

export default function ArcadeStackNavigator() {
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
        name="ArcadeRoom"
        component={LazyScreens.ArcadeRoomScreen}
        options={{ title: 'Arcade Room' }}
      />
      <Stack.Screen
        name="ClawQuestGame"
        component={LazyScreens.ClawQuestGameScreen}
        options={{ title: 'Claw Quest' }}
      />
      <Stack.Screen
        name="FamilyFortuneGame"
        component={LazyScreens.FamilyFortuneGameScreen}
        options={{ title: 'Family Fortune' }}
      />
      <Stack.Screen
        name="SpinAndBuildGame"
        component={LazyScreens.SpinAndBuildGameScreen}
        options={{ title: 'Spin & Build' }}
      />
      <Stack.Screen
        name="QuestDiceGame"
        component={LazyScreens.QuestDiceGameScreen}
        options={{ title: 'Quest Dice' }}
      />
    </Stack.Navigator>
  );
}