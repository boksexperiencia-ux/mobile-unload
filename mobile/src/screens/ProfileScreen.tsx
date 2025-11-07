import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../app/contexts/ThemeContext';
import { useAppSelector, useAppDispatch, RootState } from '@/store';
import { selectCurrentUser, updateProfileCompletion } from '@/features/auth/store/authSlice';
import {
  selectUserStats,
  selectUserStreak,
  selectUserXPHistory,
  selectAvatarEvolution,
} from '@/features/gamification/store/gamificationSlice';
import { MOCK_ACHIEVEMENTS } from '@/data/mockProfileData';
import { ProfileCompletionCard } from '@/components/profile/ProfileCompletionCard';
import { LevelProgressBar } from '@/components/profile/LevelProgressBar';
import { AchievementCarousel } from '@/components/profile/AchievementCarousel';
import { AvatarPicker } from '@/components/profile/AvatarPicker';
import { LevelUpModal } from '@/components/profile/LevelUpModal';
import { StatCard } from '@/components/profile/StatCard';
import { RoleBadge } from '@/components/profile/RoleBadge';
import { useProfileCompletion } from '@/hooks/useProfileCompletion';
import { StreakWidget } from '@/components/profile/StreakWidget';
import { ProfileMilestonesBanner } from '@/components/profile/ProfileMilestonesBanner';
import { AvatarEvolutionTimeline } from '@/components/profile/AvatarEvolutionTimeline';
import { avatarEvolutionService } from '@/services/avatarEvolutionService';

const ProfileScreen: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const { displayMode, displayTheme } = useTheme();

  // Use profile completion hook
  const profileCompletion = useProfileCompletion();

  // Get gamification data from store
  const userStats = useAppSelector(selectUserStats(user?.id || ''));
  const userStreak = useAppSelector(selectUserStreak(user?.id || ''));
  const xpHistory = useAppSelector(selectUserXPHistory(user?.id || ''));
  const avatarEvolution = useAppSelector(selectAvatarEvolution(user?.id || ''));

  // Get achievements (using mock data for now)
  // Filter to show only unlocked achievements in carousel
  const unlockedAchievements = MOCK_ACHIEVEMENTS.filter(a => a.isUnlocked).map(a => ({
    id: a.id,
    name: a.title,
    description: a.description,
    icon: a.icon,
    category: a.category,
    rarity: a.rarity,
    unlockedAt: a.unlockedAt,
  }));

  // State
  const [isAvatarPickerVisible, setIsAvatarPickerVisible] = useState(false);
  const [isLevelUpModalVisible, setIsLevelUpModalVisible] = useState(false);
  const [levelUpData, setLevelUpData] = useState({ from: 0, to: 0 });

  // Sync profile completion to Redux
  useEffect(() => {
    if (user && profileCompletion.percentage !== user.profileCompletionPercentage) {
      dispatch(updateProfileCompletion(profileCompletion.percentage));
    }
  }, [user, profileCompletion.percentage, dispatch]);

  // Calculate XP to next level
  const getXPForLevel = (level: number) => {
    return Math.floor(100 * Math.pow(1.1, level));
  };

  const currentXP = user?.xp || 0;
  const currentLevel = user?.level || 1;
  const xpToNextLevel = getXPForLevel(currentLevel);

  // Get avatar evolution stages
  const evolutionStages = avatarEvolutionService.getEvolutionStages();

  // Handle profile completion actions
  const handleProfileAction = (sectionId: string) => {
    switch (sectionId) {
      case 'avatar':
        setIsAvatarPickerVisible(true);
        break;
      case 'bio':
      case 'preferences':
        router.push('/edit-profile');
        break;
      default:
        break;
    }
  };

  const handleAvatarSelected = (avatarUrl: string, avatarType: 'upload' | 'preset' | 'ai') => {
    // Avatar is updated via Redux in AvatarPicker
    setIsAvatarPickerVisible(false);
  };

  const handleViewStats = () => {
    // Navigate to stats screen (will be implemented in Phase 1)
    router.push('/stats');
  };

  const handleAchievementPress = (achievement: any) => {
    // TODO: Show achievement detail modal
    Alert.alert(achievement.name, achievement.description);
  };

  const handleViewAllAchievements = () => {
    router.push('/achievements');
  };

  const handleSettings = () => {
    router.push('/settings');
  };

  const handleFamily = () => {
    router.push('/family');
  };

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: displayTheme.colors.background }]}>
        <View style={styles.errorContainer}>
          <Ionicons name="person-circle-outline" size={64} color={displayTheme.colors.textSecondary} />
          <Text style={[styles.errorText, { color: displayTheme.colors.textPrimary }]}>
            {t('profile:errors.noUserData', 'No user data available')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: displayTheme.colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
      >
        {/* Profile Header */}
        <View style={styles.header}>
          {/* Avatar with tap-to-edit */}
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={() => setIsAvatarPickerVisible(true)}
            activeOpacity={0.7}
          >
            {user.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: displayTheme.colors.primary }]}>
                <Text style={styles.avatarText}>
                  {user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            {/* Level Badge */}
            <View style={[styles.levelBadge, { backgroundColor: displayTheme.colors.primary }]}>
              <Ionicons name="trophy" size={12} color="#FFFFFF" />
              <Text style={styles.levelBadgeText}>{currentLevel}</Text>
            </View>
            {/* Edit indicator */}
            <View style={[styles.editIndicator, { backgroundColor: displayTheme.colors.primary }]}>
              <Ionicons name="camera" size={14} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          {/* User Info */}
          <Text style={[styles.userName, { color: displayTheme.colors.textPrimary }]}>
            {user.name}
          </Text>
          {user.username && (
            <Text style={[styles.userUsername, { color: displayTheme.colors.textSecondary }]}>
              @{user.username}
            </Text>
          )}
          <View style={styles.roleBadgeContainer}>
            <RoleBadge
              role={user.role}
              size="medium"
              showIcon={true}
              mode={displayMode}
            />
          </View>
          {user.bio && (
            <Text style={[styles.userBio, { color: displayTheme.colors.textPrimary }]}>
              {user.bio}
            </Text>
          )}

          {/* Edit Profile Button */}
          <TouchableOpacity
            style={[styles.editButton, { borderColor: displayTheme.colors.primary }]}
            onPress={() => router.push('/edit-profile')}
            activeOpacity={0.7}
          >
            <Ionicons name="create-outline" size={16} color={displayTheme.colors.primary} />
            <Text style={[styles.editButtonText, { color: displayTheme.colors.primary }]}>
              {t('profile:editProfile', 'Edit Profile')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Profile Completion Card */}
        {user.profileCompletionPercentage !== undefined && user.profileCompletionPercentage < 100 && (
          <ProfileCompletionCard
            user={user}
            onActionPress={handleProfileAction}
            mode={displayMode}
          />
        )}

        {/* Level Progress Bar */}
        <LevelProgressBar
          currentLevel={currentLevel}
          currentXP={currentXP}
          xpToNextLevel={xpToNextLevel}
          mode={displayMode}
          variant="detailed"
          onPress={handleViewStats}
        />

        {/* Streak Widget - Phase 4 */}
        {userStreak && (
          <View style={styles.phase4Container}>
            <StreakWidget
              currentStreak={userStreak.currentStreak}
              longestStreak={userStreak.longestStreak}
              lastActivityDate={userStreak.lastActivityDate}
              mode={displayMode}
            />
          </View>
        )}

        {/* Profile Milestones Banner - Phase 4 */}
        <View style={styles.phase4Container}>
          <ProfileMilestonesBanner
            profileCompletionPercentage={user.profileCompletionPercentage || 0}
            level={currentLevel}
            achievementsCount={unlockedAchievements.length}
            streak={userStreak?.currentStreak || 0}
            mode={displayMode}
          />
        </View>

        {/* Stats Grid - Using StatCard components */}
        <View style={styles.statsGrid}>
          <StatCard
            label={t('profile:stats.xp', 'XP')}
            value={currentXP.toLocaleString()}
            icon="flash"
            iconColor={displayTheme.colors.xp}
            mode={displayMode}
            style={styles.statCardItem}
          />

          <StatCard
            label={t('profile:stats.tickets', 'Tickets')}
            value={(user.tickets || 0).toLocaleString()}
            icon="ticket"
            iconColor={displayTheme.colors.tickets}
            mode={displayMode}
            style={styles.statCardItem}
          />

          <StatCard
            label={t('profile:stats.streak', 'Streak')}
            value={`${userStreak?.currentStreak || 0}`}
            icon="flame"
            iconColor={displayTheme.colors.streak}
            mode={displayMode}
            style={styles.statCardItem}
          />
        </View>

        {/* Achievement Carousel */}
        <AchievementCarousel
          achievements={unlockedAchievements}
          maxVisible={6}
          onAchievementPress={handleAchievementPress}
          onViewAllPress={handleViewAllAchievements}
          mode={displayMode}
        />

        {/* Avatar Evolution Timeline - Phase 4 */}
        <View style={styles.phase4Container}>
          <AvatarEvolutionTimeline
            currentLevel={currentLevel}
            evolutionStages={evolutionStages}
            mode={displayMode}
          />
        </View>

        {/* Quick Actions */}
        <View style={[styles.quickActions, { backgroundColor: '#FFFFFF' }]}>
          <Text style={[styles.quickActionsTitle, { color: displayTheme.colors.textPrimary }]}>
            {t('profile:quickActions', 'Quick Actions')}
          </Text>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleViewStats}
            activeOpacity={0.7}
          >
            <Ionicons name="stats-chart" size={20} color={displayTheme.colors.primary} />
            <Text style={[styles.actionButtonText, { color: displayTheme.colors.textPrimary }]}>
              {t('profile:actions.viewStats', 'View Statistics')}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={displayTheme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleViewAllAchievements}
            activeOpacity={0.7}
          >
            <Ionicons name="trophy" size={20} color={displayTheme.colors.primary} />
            <Text style={[styles.actionButtonText, { color: displayTheme.colors.textPrimary }]}>
              {t('profile:actions.viewAchievements', 'View Achievements')}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={displayTheme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleFamily}
            activeOpacity={0.7}
          >
            <Ionicons name="people" size={20} color={displayTheme.colors.primary} />
            <Text style={[styles.actionButtonText, { color: displayTheme.colors.textPrimary }]}>
              {t('profile:actions.viewFamily', 'Family')}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={displayTheme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleSettings}
            activeOpacity={0.7}
          >
            <Ionicons name="settings" size={20} color={displayTheme.colors.primary} />
            <Text style={[styles.actionButtonText, { color: displayTheme.colors.textPrimary }]}>
              {t('common:labels.settings', 'Settings')}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={displayTheme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Avatar Picker Modal */}
      <AvatarPicker
        isVisible={isAvatarPickerVisible}
        currentAvatarUrl={user.avatar}
        userId={user.id}
        userLevel={currentLevel}
        onClose={() => setIsAvatarPickerVisible(false)}
        onSelect={handleAvatarSelected}
        mode={displayMode}
      />

      {/* Level Up Modal */}
      <LevelUpModal
        isVisible={isLevelUpModalVisible}
        fromLevel={levelUpData.from}
        toLevel={levelUpData.to}
        rewards={[
          { type: 'tickets', value: 50, description: '+50 Tickets' },
        ]}
        onDismiss={() => setIsLevelUpModalVisible(false)}
        mode={displayMode}
      />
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
  scrollViewContent: {
    paddingBottom: 32,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 16,
    marginTop: 16,
  },
  header: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 24,
    backgroundColor: '#FFFFFF',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '700',
  },
  levelBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    gap: 2,
  },
  levelBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  editIndicator: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  userUsername: {
    fontSize: 14,
    marginBottom: 8,
  },
  roleBadgeContainer: {
    marginBottom: 12,
  },
  userBio: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 32,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginVertical: 8,
  },
  statCardItem: {
    flex: 1,
  },
  quickActions: {
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 12,
  },
  actionButtonText: {
    flex: 1,
    fontSize: 16,
  },
  phase4Container: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
});

export default ProfileScreen;
