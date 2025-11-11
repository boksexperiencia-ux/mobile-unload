/**
 * Allowance Screen
 * Redirects to budget overview (allowance feature integrated)
 */

import { Redirect } from 'expo-router';

export default function AllowanceScreen() {
  return <Redirect href="/(drawer)/budget-overview" />;
}
