import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  // Simply redirect to sign-in - auth will be handled there
  return <Redirect href="/(auth)/sign-in" />;
}
