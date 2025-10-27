import { Redirect } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';

export default function Index() {
  const { user } = useAuth();

  if (user) {
    return <Redirect href="/(drawer)/(tabs)/dashboard" />;
  }

  return <Redirect href="/(auth)/sign-in" />;
}
