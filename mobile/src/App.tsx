import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  console.log('🏁 Starting NestQuest App...');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>NestQuest</Text>
      <Text style={styles.subtitle}>Family Management Hub</Text>
      <Text style={styles.status}>✅ App is running successfully!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#8B5CF6',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 32,
  },
  status: {
    fontSize: 16,
    color: '#22C55E',
    fontWeight: '600',
  },
});