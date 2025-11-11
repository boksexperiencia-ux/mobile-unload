/**
 * Pantry Screen
 * Redirects to grocery list (pantry feature integrated)
 */

import { Redirect } from 'expo-router';

export default function MealsPantryScreen() {
  return <Redirect href="/(drawer)/grocery-list" />;
}
