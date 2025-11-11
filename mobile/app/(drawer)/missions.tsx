/**
 * Missions Screen
 * Redirects to the tasks tab
 */

import { Redirect } from 'expo-router';

export default function MissionsScreen() {
  return <Redirect href="/(drawer)/(tabs)/tasks" />;
}
