/**
 * Emergency Contacts Screen
 * Redirects to emergency contacts
 */

import { Redirect } from 'expo-router';

export default function HealthEmergencyScreen() {
  return <Redirect href="/(drawer)/emergency-contacts" />;
}
