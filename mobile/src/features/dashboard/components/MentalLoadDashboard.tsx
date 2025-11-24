import React, { useMemo, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { useAppSelector } from '@/store/hooks';
import { QuickCaptureBar } from './QuickCaptureBar';
import { TodayOverview } from './TodayOverview';
import { UpcomingCritical } from './UpcomingCritical';
import { MentalLoadTracker } from './MentalLoadTracker';
import { FamilyStatusBar } from './FamilyStatusBar';
import { TimeOfDayGreeting } from './TimeOfDayGreeting';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MentalLoadDashboardProps {
  onNavigate?: (screen: string, params?: any) => void;
}

/**
 * Main Dashboard for Mental Load Reduction
 *
 * Design Principles:
 * - Information hierarchy: Today's critical info first
 * - One-tap actions for frequent tasks
 * - Calm visual design with clear priorities
 * - No decorative elements - every pixel serves a purpose
 */
export const MentalLoadDashboard: React.FC<MentalLoadDashboardProps> = ({ onNavigate }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [showQuickCapture, setShowQuickCapture] = useState(false);

  // Time-based view logic
  const currentHour = new Date().getHours();
  const timeOfDay = useMemo(() => {
    if (currentHour < 12) return 'morning';
    if (currentHour < 17) return 'afternoon';
    return 'evening';
  }, [currentHour]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Refresh data
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* Status Bar - Always visible, minimal height */}
      <FamilyStatusBar />

      {/* Main Content */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#9CA3AF"
          />
        }
      >
        {/* Time-based Greeting - Personalized, reassuring */}
        <TimeOfDayGreeting timeOfDay={timeOfDay} />

        {/* TODAY Section - Critical information first */}
        <TodayOverview
          timeOfDay={timeOfDay}
          onNavigate={onNavigate}
        />

        {/* Mental Load Relief Tracker - Shows tangible reduction */}
        <MentalLoadTracker />

        {/* UPCOMING Section - Only critical items */}
        <UpcomingCritical
          onNavigate={onNavigate}
        />

        {/* Bottom padding for FAB */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Quick Capture Button - Always accessible */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowQuickCapture(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Quick Capture Modal/Sheet */}
      {showQuickCapture && (
        <QuickCaptureBar
          onClose={() => setShowQuickCapture(false)}
          onNavigate={onNavigate}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA', // Soft off-white, calming
  },
  scrollView: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#7C3AED', // Calm purple, not aggressive
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
});