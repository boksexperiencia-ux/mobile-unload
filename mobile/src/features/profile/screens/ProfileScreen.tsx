import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAppSelector, useAppDispatch, RootState } from '@/store';
import { selectCurrentUser, updateProfileCompletion } from '@/features/auth/store/authSlice';
import {
  selectUserStats,
  selectUserStreak,
  selectUserXPHistory,
  selectAvatarEvolution,
  addXP,
} from '@/features/gamification/store/gamificationSlice';
import { MOCK_ACHIEVEMENTS } from '@/data/mockProfileData';
import { ProfileCompletionCard } from '@/components/profile/ProfileCompletionCard';
import { LevelProgressBar } from '@/components/profile/LevelProgressBar';
import { AchievementCarousel } from '@/components/profile/AchievementCarousel';
import { AvatarPicker } from '@/components/profile/AvatarPicker';
import { LevelUpModal } from '@/components/profile/LevelUpModal';
import { StatCard } from '@/components/profile/StatCard';
import { RoleBadge } from '@/components/profile/RoleBadge';
import { AchievementDetailModal, Achievement } from '@/components/profile/AchievementDetailModal';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { useProfileCompletion } from '@/hooks/useProfileCompletion';
import { useLevelUpDetection } from '@/hooks/useLevelUpDetection';
import { StreakWidget } from '@/components/profile/StreakWidget';
import { ProfileMilestonesBanner } from '@/components/profile/ProfileMilestonesBanner';
import { AvatarEvolutionTimeline } from '@/components/profile/AvatarEvolutionTimeline';
import { avatarEvolutionService } from '@/services/avatarEvolutionService';
import { profileCompletionService } from '@/services/profileCompletionService';
import { performanceMonitoring } from '@/services/performance/performanceMonitoring';

const ProfileScreen: React.FC = () => {
  // Performance monitoring
  const mountTimeRef = useRef(Date.now());
  const renderCountRef = useRef(0);
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const { displayMode, displayTheme } = useTheme();

  // Use profile completion hook
  const profileCompletion = useProfileCompletion();

  // Use level-up detection hook
  const {
    isModalVisible: isLevelUpModalVisible,
    currentEvent: levelUpEvent,
    handleDismiss: handleLevelUpDismiss,
  } = useLevelUpDetection();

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
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [isAchievementModalVisible, setIsAchievementModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Track render performance
  useEffect(() => {
    renderCountRef.current++;
    const renderTime = Date.now() - mountTimeRef.current;
    
    // Log initial render time
    if (renderCountRef.current === 1) {
      performanceMonitoring.recordComponentPerformance('ProfileScreen', renderTime, renderTime);
      console.log(`[ProfileScreen] Initial render: ${renderTime}ms`);
      
      // Log warning if initial render exceeds target
      if (renderTime > 500) {
        console.warn(`[ProfileScreen] Initial render exceeded 500ms target: ${renderTime}ms`);
      }
    } else {
      performanceMonitoring.recordComponentPerformance('ProfileScreen', renderTime);
    }
  });

  // Sync profile completion to Redux
  useEffect(() => {
    if (user && profileCompletion.percentage !== user.profileCompletionPercentage) {
      dispatch(updateProfileCompletion(profileCompletion.percentage));
    }
  }, [user, profileCompletion.percentage, dispatch]);

  // Award XP when sections are completed
  // Note: XP awarding is handled by the backend/Redux when profile updates occur
  // This is just for tracking completion percentage changes
  useEffect(() => {
    if (user && profileCompletion.percentage !== user.profileCompletionPercentage) {
      // Profile completion percentage has changed, which means a section was completed
      // The XP should be awarded by the backend or the action that completed the section
      console.log('[ProfileScreen] Profile completion updated:', profileCompletion.percentage);
    }
  }, [user, profileCompletion.percentage]);

  // Calculate XP to next level
  const getXPForLevel = (level: number) => {
    return Math.floor(100 * Math.pow(1.1, level));
  };

  const currentXP = user?.xp || 0;
  const currentLevel = user?.level || 1;
  const xpToNextLevel = getXPForLevel(currentLevel);

  // Get avatar evolution stages
  const evolutionStages: import('@/types/avatar').AvatarEvolution[] = [
    { id: 'basic', name: 'Basic', description: 'Just getting started', levelRequired: 1, theme: 'basic', styleModifiers: ['simple'], effects: [] },
    { id: 'advanced', name: 'Advanced', description: 'Making progress', levelRequired: 5, theme: 'advanced', styleModifiers: ['colorful'], effects: ['glow'] },
    { id: 'expert', name: 'Expert', description: 'Highly skilled', levelRequired: 10, theme: 'expert', styleModifiers: ['vibrant'], effects: ['glow', 'particles'] },
    { id: 'master', name: 'Master', description: 'True mastery', levelRequired: 20, theme: 'master', styleModifiers: ['epic'], effects: ['glow', 'particles', 'aura'] },
    { id: 'legendary', name: 'Legendary', description: 'Legendary status', levelRequired: 50, theme: 'legendary', styleModifiers: ['legendary'], effects: ['glow', 'particles', 'aura', 'sparkle'] },
  ];

  // Handle profile completion actions
  const handleProfileAction = (sectionId: string) => {
    // Check if section was already completed
    const wasCompleted = user ? profileCompletionService.isSectionComplete(user, sectionId) : false;
    
    switch (sectionId) {
      case 'avatar':
        setIsAvatarPickerVisible(true);
        break;
      case 'bio':
      case 'preferences':
        router.push('/edit-profile');
        break;
      case 'firstMission':
        router.push('/quests');
        break;
      default:
        break;
    }
  };

  const handleAvatarSelected = (avatarUrl: string, avatarType: 'upload' | 'preset' | 'ai') => {
    // Avatar is updated via Redux in AvatarPicker
    // XP will be awarded automatically by the useEffect watching profile completion
    setIsAvatarPickerVisible(false);
  };

  const handleViewStats = () => {
    router.push('/profile/stats');
  };

  const handleAchievementPress = (achievement: any) => {
    // Map the achievement data to the Achievement interface
    const achievementData: Achievement = {
      id: achievement.id,
      name: achievement.name,
      description: achievement.description,
      icon: achievement.icon,
      category: achievement.category,
      rarity: achievement.rarity,
      xpReward: 50, // Default XP reward, should come from achievement data
      isUnlocked: true, // Since we're showing unlocked achievements
      unlockedAt: achievement.unlockedAt,
    };
    setSelectedAchievement(achievementData);
    setIsAchievementModalVisible(true);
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

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // In a real app, this would fetch fresh data from the API
      // For now, we'll just simulate a refresh delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // The data will be automatically refreshed from Redux state
      // which should be synced with the backend
    } catch (error) {
      console.error('[ProfileScreen] Refresh failed:', error);
    } finally {
      setRefreshing(false);
    }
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
    <ErrorBoundary>
      <SafeAreaView style={[styles.container, { backgroundColor: displayTheme.colors.background }]}>
        <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollViewContent,
          { paddingBottom: displayTheme.spacing.screenPadding + 16 }
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={displayTheme.colors.primary}
            colors={[displayTheme.colors.primary]}
          />
        }
      >
        {/* Profile Header */}
        <View style={[
          styles.header,
          {
            paddingTop: displayTheme.spacing.lg,
            paddingBottom: displayTheme.spacing.xl,
          }
        ]}>
          {/* Avatar with tap-to-edit */}
          <TouchableOpacity
            style={[styles.avatarContainer, { marginBottom: displayTheme.spacing.md }]}
            onPress={() => setIsAvatarPickerVisible(true)}
            activeOpacity={0.7}
            accessible={true}
            accessibilityRole="imagebutton"
            accessibilityLabel={t('profile:avatar.label', 'Profile avatar for {{name}}', { name: user.name })}
            accessibilityHint={t('profile:avatar.changeHint', 'Double tap to change your avatar')}
          >
            {user.avatar ? (
              <Image 
                source={{ uri: user.avatar }} 
                style={[
                  styles.avatar,
                  {
                    width: displayTheme.components.avatar.size.large,
                    height: displayTheme.components.avatar.size.large,
                    borderRadius: displayTheme.components.avatar.size.large / 2,
                  }
                ]} 
              />
            ) : (
              <View style={[
                styles.avatarPlaceholder,
                {
                  backgroundColor: displayTheme.colors.primary,
                  width: displayTheme.components.avatar.size.large,
                  height: displayTheme.components.avatar.size.large,
                  borderRadius: displayTheme.components.avatar.size.large / 2,
                }
              ]}>
                <Text style={[
                  styles.avatarText,
                  { fontSize: displayTheme.components.avatar.size.large / 2.5 }
                ]}>
                  {user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            {/* Level Badge */}
            <View style={[styles.levelBadge, { backgroundColor: displayTheme.colors.primary }]}>
              <Ionicons name="trophy" size={displayMode === 'pro' ? 12 : 14} color="#FFFFFF" />
              <Text style={[
                styles.levelBadgeText,
                { fontSize: displayMode === 'pro' ? 12 : 14 }
              ]}>{currentLevel}</Text>
            </View>
            {/* Edit indicator */}
            <View style={[styles.editIndicator, { backgroundColor: displayTheme.colors.primary }]}>
              <Ionicons name="camera" size={displayMode === 'pro' ? 14 : 16} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          {/* User Info */}
          <Text style={[
            styles.userName,
            {
              color: displayTheme.colors.textPrimary,
              fontSize: displayTheme.typography.headings.h2.fontSize,
              fontWeight: displayTheme.typography.headings.h2.fontWeight,
              marginBottom: displayTheme.spacing.xs,
            }
          ]}>
            {user.name}
          </Text>
          {user.username && (
            <Text style={[
              styles.userUsername,
              {
                color: displayTheme.colors.textSecondary,
                fontSize: displayTheme.typography.body.regular.fontSize,
                marginBottom: displayTheme.spacing.sm,
              }
            ]}>
              @{user.username}
            </Text>
          )}
          <View style={[styles.roleBadgeContainer, { marginBottom: displayTheme.spacing.md }]}>
            <RoleBadge
              role={user.role}
              size="medium"
              showIcon={true}
              mode={displayMode}
            />
          </View>
          {user.bio && (
            <Text style={[
              styles.userBio,
              {
                color: displayTheme.colors.textPrimary,
                fontSize: displayTheme.typography.body.regular.fontSize,
                marginBottom: displayTheme.spacing.md,
                paddingHorizontal: displayTheme.spacing.screenPadding * 2,
              }
            ]}>
              {user.bio}
            </Text>
          )}

          {/* Edit Profile Button */}
          <TouchableOpacity
            style={[
              styles.editButton,
              {
                borderColor: displayTheme.colors.primary,
                borderRadius: displayTheme.borderRadius.full,
                paddingHorizontal: displayTheme.components.button.paddingHorizontal,
                paddingVertical: displayTheme.spacing.sm,
                gap: displayTheme.spacing.xs,
              }
            ]}
            onPress={() => router.push('/edit-profile')}
            activeOpacity={0.7}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('profile:editProfile', 'Edit Profile')}
            accessibilityHint={t('profile:editProfileHint', 'Double tap to edit your profile information')}
          >
            <Ionicons 
              name="create-outline" 
              size={displayTheme.components.icon.size.small} 
              color={displayTheme.colors.primary} 
            />
            <Text style={[
              styles.editButtonText,
              {
                color: displayTheme.colors.primary,
                fontSize: displayTheme.typography.body.regular.fontSize,
                fontWeight: displayTheme.typography.weights.semibold,
              }
            ]}>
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
        <View style={[
          styles.statsGrid,
          {
            paddingHorizontal: displayTheme.spacing.screenPadding,
            gap: displayTheme.spacing.md,
            marginVertical: displayTheme.spacing.sectionSpacing,
          }
        ]}>
          <StatCard
            label={t('profile:stats.xp', 'XP')}
            value={currentXP.toLocaleString()}
            icon="flash"
            iconColor="#3B82F6"
            mode={displayMode}
            style={styles.statCardItem}
          />

          <StatCard
            label={t('profile:stats.tickets', 'Tickets')}
            value={(user.tickets || 0).toLocaleString()}
            icon="ticket"
            iconColor="#FBBF24"
            mode={displayMode}
            style={styles.statCardItem}
          />

          <StatCard
            label={t('profile:stats.streak', 'Streak')}
            value={`${userStreak?.currentStreak || 0}`}
            icon="flame"
            iconColor="#EF4444"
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
        <View style={[
          styles.quickActions,
          {
            backgroundColor: displayTheme.colors.surface,
            marginHorizontal: displayTheme.spacing.screenPadding,
            marginTop: displayTheme.spacing.sectionSpacing,
            borderRadius: displayTheme.borderRadius.lg,
            padding: displayTheme.components.card.padding,
            ...displayTheme.shadows.sm,
          }
        ]}>
          <Text style={[
            styles.quickActionsTitle,
            {
              color: displayTheme.colors.textPrimary,
              fontSize: displayTheme.typography.headings.h4.fontSize,
              fontWeight: displayTheme.typography.headings.h4.fontWeight,
              marginBottom: displayTheme.spacing.md,
            }
          ]}>
            {t('profile:quickActions', 'Quick Actions')}
          </Text>

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                paddingVertical: displayTheme.spacing.md,
                gap: displayTheme.spacing.md,
              }
            ]}
            onPress={handleViewStats}
            activeOpacity={0.7}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('profile:actions.viewStats', 'View Statistics')}
            accessibilityHint={t('profile:actions.viewStatsHint', 'Double tap to view detailed statistics and progress')}
          >
            <Ionicons 
              name="stats-chart" 
              size={displayTheme.components.icon.size.medium} 
              color={displayTheme.colors.primary} 
            />
            <Text style={[
              styles.actionButtonText,
              {
                color: displayTheme.colors.textPrimary,
                fontSize: displayTheme.typography.body.regular.fontSize,
              }
            ]}>
              {t('profile:actions.viewStats', 'View Statistics')}
            </Text>
            <Ionicons 
              name="chevron-forward" 
              size={displayTheme.components.icon.size.medium} 
              color={displayTheme.colors.textSecondary} 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                paddingVertical: displayTheme.spacing.md,
                gap: displayTheme.spacing.md,
              }
            ]}
            onPress={handleViewAllAchievements}
            activeOpacity={0.7}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('profile:actions.viewAchievements', 'View Achievements')}
            accessibilityHint={t('profile:actions.viewAchievementsHint', 'Double tap to view all your achievements')}
          >
            <Ionicons 
              name="trophy" 
              size={displayTheme.components.icon.size.medium} 
              color={displayTheme.colors.primary} 
            />
            <Text style={[
              styles.actionButtonText,
              {
                color: displayTheme.colors.textPrimary,
                fontSize: displayTheme.typography.body.regular.fontSize,
              }
            ]}>
              {t('profile:actions.viewAchievements', 'View Achievements')}
            </Text>
            <Ionicons 
              name="chevron-forward" 
              size={displayTheme.components.icon.size.medium} 
              color={displayTheme.colors.textSecondary} 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                paddingVertical: displayTheme.spacing.md,
                gap: displayTheme.spacing.md,
              }
            ]}
            onPress={handleFamily}
            activeOpacity={0.7}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('profile:actions.viewFamily', 'Family')}
            accessibilityHint={t('profile:actions.viewFamilyHint', 'Double tap to view family members')}
          >
            <Ionicons 
              name="people" 
              size={displayTheme.components.icon.size.medium} 
              color={displayTheme.colors.primary} 
            />
            <Text style={[
              styles.actionButtonText,
              {
                color: displayTheme.colors.textPrimary,
                fontSize: displayTheme.typography.body.regular.fontSize,
              }
            ]}>
              {t('profile:actions.viewFamily', 'Family')}
            </Text>
            <Ionicons 
              name="chevron-forward" 
              size={displayTheme.components.icon.size.medium} 
              color={displayTheme.colors.textSecondary} 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                paddingVertical: displayTheme.spacing.md,
                gap: displayTheme.spacing.md,
              }
            ]}
            onPress={handleSettings}
            activeOpacity={0.7}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('common:labels.settings', 'Settings')}
            accessibilityHint={t('profile:actions.settingsHint', 'Double tap to open settings')}
          >
            <Ionicons 
              name="settings" 
              size={displayTheme.components.icon.size.medium} 
              color={displayTheme.colors.primary} 
            />
            <Text style={[
              styles.actionButtonText,
              {
                color: displayTheme.colors.textPrimary,
                fontSize: displayTheme.typography.body.regular.fontSize,
              }
            ]}>
              {t('common:labels.settings', 'Settings')}
            </Text>
            <Ionicons 
              name="chevron-forward" 
              size={displayTheme.components.icon.size.medium} 
              color={displayTheme.colors.textSecondary} 
            />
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
      {levelUpEvent && (
        <LevelUpModal
          isVisible={isLevelUpModalVisible}
          fromLevel={levelUpEvent.fromLevel}
          toLevel={levelUpEvent.toLevel}
          rewards={[
            {
              type: 'tickets',
              value: levelUpEvent.rewards.tickets,
              description: `+${levelUpEvent.rewards.tickets} Tickets`,
            },
            ...(levelUpEvent.rewards.unlockedAvatars && levelUpEvent.rewards.unlockedAvatars.length > 0
              ? [
                  {
                    type: 'avatar' as const,
                    value: levelUpEvent.rewards.unlockedAvatars.length,
                    description: `${levelUpEvent.rewards.unlockedAvatars.length} New Avatar${
                      levelUpEvent.rewards.unlockedAvatars.length > 1 ? 's' : ''
                    } Unlocked`,
                  },
                ]
              : []),
            ...(levelUpEvent.rewards.unlockedFeatures && levelUpEvent.rewards.unlockedFeatures.length > 0
              ? [
                  {
                    type: 'feature' as const,
                    value: levelUpEvent.rewards.unlockedFeatures.length,
                    description: `${levelUpEvent.rewards.unlockedFeatures.length} New Feature${
                      levelUpEvent.rewards.unlockedFeatures.length > 1 ? 's' : ''
                    } Unlocked`,
                  },
                ]
              : []),
            ...(levelUpEvent.rewards.unlockedAccessories && levelUpEvent.rewards.unlockedAccessories.length > 0
              ? [
                  {
                    type: 'accessory' as const,
                    value: levelUpEvent.rewards.unlockedAccessories.length,
                    description: `${levelUpEvent.rewards.unlockedAccessories.length} New Accessor${
                      levelUpEvent.rewards.unlockedAccessories.length > 1 ? 'ies' : 'y'
                    } Unlocked`,
                  },
                ]
              : []),
          ]}
          onDismiss={handleLevelUpDismiss}
          mode={displayMode}
        />
      )}

      {/* Achievement Detail Modal */}
      <AchievementDetailModal
        isVisible={isAchievementModalVisible}
        achievement={selectedAchievement}
        onClose={() => {
          setIsAchievementModalVisible(false);
          setSelectedAchievement(null);
        }}
        mode={displayMode}
      />
      </SafeAreaView>
    </ErrorBoundary>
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
