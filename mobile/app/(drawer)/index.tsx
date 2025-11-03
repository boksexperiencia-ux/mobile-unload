import { Redirect } from 'expo-router';

export default function DrawerIndex() {
  console.log('🔷 [drawer/index.tsx] Redirecting to tabs');
  return <Redirect href="/(drawer)/(tabs)" />;
}
