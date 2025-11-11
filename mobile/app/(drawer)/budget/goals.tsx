/**
 * Budget Goals Screen
 * Redirects to main budget goals screen
 */

import { Redirect } from 'expo-router';

export default function BudgetGoalsNestedScreen() {
  return <Redirect href="/(drawer)/budget-goals" />;
}
