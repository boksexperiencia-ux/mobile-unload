/**
 * Mental Load Dashboard Tab
 *
 * Main dashboard for tracking and visualizing mental load distribution.
 * Shows daily load meter, category breakdown, and delegation opportunities.
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Box, VStack, Heading } from 'native-base';

export default function MentalLoadScreen() {
  return (
    <ScrollView style={styles.container}>
      <VStack space={4} padding={4}>
        <Heading size="lg">Mental Load Dashboard</Heading>

        <Box bg="white" p={4} borderRadius="lg" shadow={2}>
          <Text style={styles.sectionTitle}>Today's Mental Load</Text>
          <Text style={styles.placeholder}>
            Visual load meter will be displayed here
          </Text>
          <Text style={styles.description}>
            Track your daily cognitive and emotional labor distribution
          </Text>
        </Box>

        <Box bg="white" p={4} borderRadius="lg" shadow={2}>
          <Text style={styles.sectionTitle}>Load Categories</Text>
          <Text style={styles.placeholder}>
            Category breakdown chart will be displayed here
          </Text>
          <Text style={styles.description}>
            • Household Management{'\n'}
            • Childcare & Education{'\n'}
            • Financial Planning{'\n'}
            • Health & Wellness{'\n'}
            • Social & Family Coordination
          </Text>
        </Box>

        <Box bg="white" p={4} borderRadius="lg" shadow={2}>
          <Text style={styles.sectionTitle}>Invisible Tasks</Text>
          <Text style={styles.placeholder}>
            List of invisible labor will be displayed here
          </Text>
          <Text style={styles.description}>
            Tasks that often go unnoticed but take mental energy
          </Text>
        </Box>

        <Box bg="white" p={4} borderRadius="lg" shadow={2}>
          <Text style={styles.sectionTitle}>Delegation Opportunities</Text>
          <Text style={styles.placeholder}>
            Suggested tasks to delegate will be displayed here
          </Text>
          <Text style={styles.description}>
            Smart recommendations for sharing responsibilities
          </Text>
        </Box>
      </VStack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  placeholder: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#9ca3af',
    textAlign: 'center',
    paddingVertical: 20,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 12,
  },
  description: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 20,
  },
});
