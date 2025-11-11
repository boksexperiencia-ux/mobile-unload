/**
 * Budget Transactions Screen
 * Redirects to main transactions screen
 */

import { Redirect } from 'expo-router';

export default function BudgetTransactionsScreen() {
  return <Redirect href="/(drawer)/budget-transactions" />;
}
