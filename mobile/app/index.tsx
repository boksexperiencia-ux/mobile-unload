import { Redirect } from 'expo-router';

export default function Index() {
  console.log('🔷 [index.tsx] Rendering - redirecting to drawer');
  // Redirect to drawer, which will then handle the tab routing
  return <Redirect href="/(drawer)" />;
}
