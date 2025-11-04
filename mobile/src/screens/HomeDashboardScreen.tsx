import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../app/contexts/ThemeContext';
import { useAppSelector } from '../store/hooks';
import {
  TasksWidget,
  CalendarWidget,
  RewardsWidget,
  FamilyWidget,
  ArcadeWidget,
  WellnessWidget,
} from '../components/dashboard';
import { CompletionStatusWidget } from '../components/dashboard/CompletionStatusWidget';

function HomeDashboardScreen() {
  const { colors } = useTheme();
  const { family, members } = useAppSelector(state => state.family);
  
  // Get current user name (assuming first member for now)
  const currentUser = members?.[0];
  const userName = currentUser?.name || 'Family Member';
  
  const getGreeting = React.useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {getGreeting},
          </Text>
          <Text style={[styles.userName, { color: colors.foreground }]}>
            {userName}
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Welcome to your family dashboard
          </Text>
        </View>

        <View style={styles.widgetsContainer}>
          <View style={styles.widgetRow}>
            <View style={styles.widgetHalf}>
              <TasksWidget />
            </View>
            <View style={styles.widgetHalf}>
              <CalendarWidget />
            </View>
          </View>
          
          <View style={styles.widgetRow}>
            <View style={styles.widgetHalf}>
              <RewardsWidget />
            </View>
            <View style={styles.widgetHalf}>
              <FamilyWidget />
            </View>
          </View>
          
          <View style={styles.widgetRow}>
            <View style={styles.widgetHalf}>
              <ArcadeWidget />
            </View>
            <View style={styles.widgetHalf}>
              <WellnessWidget />
            </View>
          </View>
          
          {/* Development completion tracking widget */}
          <CompletionStatusWidget showInDevelopment={__DEV__} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 16,
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  widgetsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  widgetRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  widgetHalf: {
    flex: 1,
  },
});

// Named export for backward compatibility
export { HomeDashboardScreen };

// Default export for lazy loading
export default HomeDashboardScreen;
