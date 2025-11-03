import { Redirect } from 'expo-router';

export default function Index() {
  console.log('🔷 [index.tsx] Rendering - redirecting directly to dashboard');
  // Direct redirect to dashboard to bypass route group resolution issues
  return <Redirect href="/(drawer)/(tabs)/dashboard" />;
}
