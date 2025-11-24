import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { format } from 'date-fns';

interface TimeOfDayGreetingProps {
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  userName?: string;
}

/**
 * TIME-BASED GREETING
 *
 * Design Philosophy:
 * - Personalized and reassuring
 * - Context-aware messaging
 * - Validates the mother's effort
 * - No pressure or judgment
 */
export const TimeOfDayGreeting: React.FC<TimeOfDayGreetingProps> = ({ timeOfDay, userName = 'Sarah' }) => {
  const getGreeting = () => {
    const day = format(new Date(), 'EEEE');

    switch (timeOfDay) {
      case 'morning':
        return {
          greeting: `Good morning, ${userName}`,
          message: "Today's essentials are ready for you",
          emoji: '☀️',
        };
      case 'afternoon':
        return {
          greeting: `Hi ${userName}`,
          message: "Everything's on track for today",
          emoji: '💫',
        };
      case 'evening':
        return {
          greeting: `Evening, ${userName}`,
          message: "You've handled a lot today",
          emoji: '🌙',
        };
      default:
        return {
          greeting: `Hello, ${userName}`,
          message: "Here's what matters right now",
          emoji: '✨',
        };
    }
  };

  const { greeting, message, emoji } = getGreeting();

  return (
    <View style={styles.container}>
      <View style={styles.greetingRow}>
        <Text style={styles.emoji}>{emoji}</Text>
        <View style={styles.textContainer}>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 24,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  message: {
    fontSize: 14,
    color: '#6B7280',
  },
});