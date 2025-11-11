/**
 * Reminders Screen
 * Redirects to main reminders screen
 */

import { Redirect } from 'expo-router';

export default function CalendarRemindersScreen() {
  return <Redirect href="/(drawer)/reminders" />;
}
