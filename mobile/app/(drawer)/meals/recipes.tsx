/**
 * Recipes Screen
 * Redirects to recipe finder
 */

import { Redirect } from 'expo-router';

export default function MealsRecipesScreen() {
  return <Redirect href="/(drawer)/recipe-finder" />;
}
