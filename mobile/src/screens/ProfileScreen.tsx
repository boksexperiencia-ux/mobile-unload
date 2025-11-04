import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@/utils/navigation';
import { Card, CardContent } from '../components/ui/Card';
import { useTheme } from '../../app/contexts/ThemeContext';
import { useAppSelector } from '../store/hooks';
import { XPTracker, StreakTracker } from '../features/gamification/components';

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors } = useTheme();
  
  const currentUser = useAppSelector(state => state.family.members[0]); // Assuming first member is current user
  const userStats = useAppSelector(state => 
    currentUser ? state.gamification?.userStats?.[currentUser.id] : null
  );
  const userStreak = useAppSelector(state => 
    currentUser ? state.gamification?.streaks?.[currentUser.id] : null
  );
  const { achievements } = useAppSelector(state => state.missions);
  
  const unlockedAchievements = currentUser?.achievements || [];
  const totalAchievements = achievements.length;
  const completionRate = totalAchievements > 0 ? (unlockedAchievements.length / totalAchievements) * 100 : 0;

  const handleEditProfile = () => {
    (navigation as any).navigate('EditProfile');
  };

  const handleViewAchievements = () => {
    (navigation as any).navigate('Achievements');
  };

  const handleViewSettings = () => {
    (navigation as any).navigate('Settings');
  };

  if (!currentUser) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.foreground }]}>
            No user data available
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <Card style={styles.profileCard}>
          <CardContent style={styles.profileContent}>
            <View style={styles.avatarContainer}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>
                  {currentUser.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={[styles.levelBadge, { backgroundColor: '#F59E0B' }]}>
                <Text style={styles.levelText}>{currentUser.level}</Text>
              </View>
            </View>
            
            <Text style={[styles.userName, { color: colors.foreground }]}>
              {currentUser.name}
            </Text>
            
            <Text style={[styles.userRole, { color: colors.mutedForeground }]}>
              {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
            </Text>
            
            <TouchableOpacity 
              style={[styles.editButton, { borderColor: colors.primary }]}
              onPress={handleEditProfile}
            >
              <Text style={[styles.editButtonText, { color: colors.primary }]}>
                Edit Profile
              </Text>
            </TouchableOpacity>
          </CardContent>
        </Card>

        {/* Simple Stats Display */}
        <Card style={styles.statsCard}>
          <CardContent style={styles.statsContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Your Progress
            </Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  {currentUser?.level || 1}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  Level
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: '#F59E0B' }]}>
                  {currentUser?.xp || 0}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  XP
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <Card style={styles.statsCard}>
          <CardContent style={styles.statsContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Overview
            </Text>
            
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  {currentUser.tickets}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  Tickets
                </Text>
              </View>
              
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: '#10B981' }]}>
                  {unlockedAchievements.length}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  Achievements
                </Text>
              </View>
              
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: '#F59E0B' }]}>
                  {Math.round(completionRate)}%
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  Completion
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card style={styles.actionsCard}>
          <CardContent style={styles.actionsContent}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Quick Actions
            </Text>
            
            <TouchableOpacity 
              style={styles.actionItem}
              onPress={handleViewAchievements}
            >
              <Text style={styles.actionIcon}>🏆</Text>
              <View style={styles.actionInfo}>
                <Text style={[styles.actionTitle, { color: colors.foreground }]}>
                  View Achievements
                </Text>
                <Text style={[styles.actionSubtitle, { color: colors.mutedForeground }]}>
                  {unlockedAchievements.length} of {totalAchievements} unlocked
                </Text>
              </View>
              <Text style={[styles.actionArrow, { color: colors.mutedForeground }]}>
                →
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionItem}
              onPress={handleViewSettings}
            >
              <Text style={styles.actionIcon}>⚙️</Text>
              <View style={styles.actionInfo}>
                <Text style={[styles.actionTitle, { color: colors.foreground }]}>
                  Settings
                </Text>
                <Text style={[styles.actionSubtitle, { color: colors.mutedForeground }]}>
                  Preferences and privacy
                </Text>
              </View>
              <Text style={[styles.actionArrow, { color: colors.mutedForeground }]}>
                →
              </Text>
            </TouchableOpacity>
          </CardContent>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
  },
  profileCard: {
    margin: 16,
    marginBottom: 8,
  },
  profileContent: {
    alignItems: 'center',
    padding: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
  levelBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  levelText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userRole: {
    fontSize: 14,
    marginBottom: 16,
  },
  editButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statsCard: {
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  statsContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  actionsCard: {
    margin: 16,
    marginTop: 8,
    marginBottom: 32,
  },
  actionsContent: {
    padding: 16,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  actionIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 12,
  },
  actionArrow: {
    fontSize: 16,
  },
});

export default ProfileScreen;