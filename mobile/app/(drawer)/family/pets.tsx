/**
 * Pet Care Screen
 * Redirects to main pet care screen
 */

import { Redirect } from 'expo-router';

export default function FamilyPetsScreen() {
  return <Redirect href="/(drawer)/pet-care" />;
}
