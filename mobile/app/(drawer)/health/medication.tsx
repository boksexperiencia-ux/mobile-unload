/**
 * Medication Screen
 * Redirects to medication tracker
 */

import { Redirect } from 'expo-router';

export default function HealthMedicationScreen() {
  return <Redirect href="/(drawer)/medication-tracker" />;
}
