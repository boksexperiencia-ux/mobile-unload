import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LazyScreens } from '../../services/performance/lazyLoading';

export type BudgetStackParamList = {
  BudgetHub: undefined;
  Transactions: undefined;
  BudgetGoals: undefined;
  AddTransaction: undefined;
  CreateGoal: undefined;
  BudgetReports: undefined;
  SharedWallet: undefined;
  AIRecommendations: undefined;
  Renewals: undefined;
  RenewalDetail: { renewalId: string };

  RenewalAlerts: undefined;
};

const Stack = createStackNavigator<BudgetStackParamList>();

export default function BudgetStackNavigator() {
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
        name="BudgetHub"
        component={LazyScreens.BudgetHubScreen}
        options={{ title: 'Budget Hub' }}
      />
      <Stack.Screen
        name="Transactions"
        component={LazyScreens.TransactionsScreen}
        options={{ title: 'Transactions' }}
      />
      <Stack.Screen
        name="BudgetGoals"
        component={LazyScreens.BudgetGoalsScreen}
        options={{ title: 'Budget Goals' }}
      />
      <Stack.Screen
        name="AddTransaction"
        component={LazyScreens.AddTransactionScreen}
        options={{ title: 'Add Transaction' }}
      />
      <Stack.Screen
        name="CreateGoal"
        component={LazyScreens.CreateGoalScreen}
        options={{ title: 'Create Goal' }}
      />
      <Stack.Screen
        name="BudgetReports"
        component={LazyScreens.BudgetReportsScreen}
        options={{ title: 'Budget Reports' }}
      />
      <Stack.Screen
        name="SharedWallet"
        component={LazyScreens.SharedWalletScreen}
        options={{ title: 'Shared Wallet' }}
      />
      <Stack.Screen
        name="AIRecommendations"
        component={LazyScreens.AIRecommendationsScreen}
        options={{ title: 'AI Recommendations' }}
      />
      <Stack.Screen
        name="Renewals"
        component={LazyScreens.RenewalsScreen}
        options={{ title: 'Renewals' }}
      />
      <Stack.Screen
        name="RenewalDetail"
        component={LazyScreens.RenewalDetailScreen}
        options={{ title: 'Renewal Details' }}
      />

      <Stack.Screen
        name="RenewalAlerts"
        component={LazyScreens.RenewalAlertsScreen}
        options={{ title: 'Renewal Alerts' }}
      />
    </Stack.Navigator>
  );
}