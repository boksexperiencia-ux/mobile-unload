import { Redirect } from 'expo-router';

export default function TabsIndex() {
  console.log('🔷 [tabs/index.tsx] Redirecting to dashboard-simple');
  return <Redirect href="/(drawer)/(tabs)/dashboard-simple" />;
}
