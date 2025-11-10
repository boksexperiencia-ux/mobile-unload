import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAppSelector } from '@/store';
import { selectCurrentUser } from '@/features/auth/store/authSlice';
import { selectUserStats, selectUserStreak } from '@/features/gamification/store/gamificationSlice';
import { MOCK_ACHIEVEMENTS } from '@/data/mockProfileData';
import { AchievementCarousel } from '@/components/profile/AchievementCarousel';
import { StatCard } from '@/components/profile/StatCard';
import { RoleBadge } from '@/components/profile/RoleBadge';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

interface FamilyMemberProfileScreenProps {
  memberId: string;
}

const FamilyMemberProfileScreen: React.FC<FamilyMemberProfileScreenProps> = ({ memberId }) => {
  const { t } = useI18n();
  const currentUser = useAppSelector(selectCurrentUser);
  const { displayMode, displayTheme } = useTheme();

  // State
  const [isKudosModalVisible, setIsKudosModalVisible] = useState(false);
  const [kudosMessage, setKudosMessage] = useState('');
  const [isSendingKudos, setIsSendingKudos] = useState(false);

  // Get family members from Redux
  const familyMembers = useAppSelector((state) => state.family.members);
  
  // Find the member
  const member = useMemo(() => {
    return familyMembers.find(m => m.id === memberId);
  }, [familyMembers, memberId]);

  // Get member stats
  const memberStats = useAppSelector(selectUserStats(memberId));
  const memberStreak = useAppSelector(selectUserStreak(memberId));

  // Check if current user is a parent
  const isParent = currentUser?.role === 'parent';

  // Privacy settings - read from member's privacy settings or default to showing everything
  const privacySettings = useMemo(() => {
    // Check if member has privacy settings defined
    // In the extended family member type, we might not have all user fields
    // So we'll default to showing everything unless explicitly restricted
    
    // For now, since ExtendedFamilyMember doesn't include privacySettings,
    // we default to showing everything. In a real implementation, this would
    // fetch the full user profile with privacy settings from the backend.
    return {
      showStats: true,
      showAchievements: true,
      showActivityFeed: true,
    };
  }, [member]);

  // Get achievements for the member
  // Privacy filtering: Only show achievements if privacy settings allow
  const memberAchievements = useMemo(() => {
    if (!privacySettings.showAchievements) {
      return [];
    }
    // Filter achievements for this member
    // In a real app, this would fetch member-specific achievements from the backend
    return MOCK_ACHIEVEMENTS.filter(a => a.isUnlocked).map(a => ({
      id: a.id,
      name: a.title,
      description: a.description,
      icon: a.icon,
      category: a.category,
      rarity: a.rarity,
      unlockedAt: a.unlockedAt,
    }));
  }, [privacySettings.showAchievements]);

  // Handle send kudos
  const handleSendKudos = async () => {
    if (!kudosMessage.trim()) {
      Alert.alert(
        t('profile:kudos.emptyMessage', 'Please enter a message'),
        '',
        [{ text: t('common:actions.ok', 'OK') }]
      );
      return;
    }

    setIsSendingKudos(true);
    try {
      // In a real app, this would send a notification to the family member
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      Alert.alert(
        t('profile:kudos.sent', 'Kudos sent!'),
        t('profile:kudos.sentDescription', `Your message was sent to ${member?.name}`),
        [{ text: t('common:actions.ok', 'OK') }]
      );
      
      setIsKudosModalVisible(false);
      setKudosMessage('');
    } catch (error) {
      Alert.alert(
        t('profile:kudos.error', 'Failed to send kudos'),
        t('profile:kudos.errorDescription', 'Please try again'),
        [{ text: t('common:actions.ok', 'OK') }]
      );
    } finally {
      setIsSendingKudos(false);
    }
  };

  // Handle manage permissions
  const handleManagePermissions = () => {
    router.push(`/admin/role-management?memberId=${memberId}`);
  };

  // Handle member not found
  if (!member) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: displayTheme.colors.background }]}>
        <View style={styles.errorContainer}>
          <Ionicons name="person-circle-outline" size={64} color={displayTheme.colors.textSecondary} />
          <Text style={[styles.errorText, { color: displayTheme.colors.textPrimary }]}>
            {t('profile:errors.memberNotFound', 'Family member not found')}
          </Text>
          <TouchableOpacity
            style={[
              styles.backButton,
              {
                backgroundColor: displayTheme.colors.primary,
                borderRadius: displayTheme.borderRadius.md,
                paddingHorizontal: displayTheme.spacing.lg,
                paddingVertical: displayTheme.spacing.md,
                marginTop: displayTheme.spacing.lg,
              }
            ]}
            onPress={() => router.back()}
          >
            <Text style={[styles.backButtonText, { color: '#FFFFFF' }]}>
              {t('common:actions.goBack', 'Go Back')}
            </Text>
          </TouchableOpacity>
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
        >
          {/* Profile Header */}
          <View style={[
            styles.header,
            {
              paddingTop: displayTheme.spacing.lg,
              paddingBottom: displayTheme.spacing.xl,
            }
          ]}>
            {/* Avatar */}
            <View style={[styles.avatarContainer, { marginBottom: displayTheme.spacing.md }]}>
              {member.avatar ? (
                <Image 
                  source={{ uri: member.avatar }} 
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
                    {member.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              {/* Level Badge */}
              {memberStats && (
                <View style={[styles.levelBadge, { backgroundColor: displayTheme.colors.primary }]}>
                  <Ionicons name="trophy" size={displayMode === 'pro' ? 12 : 14} color="#FFFFFF" />
                  <Text style={[
                    styles.levelBadgeText,
                    { fontSize: displayMode === 'pro' ? 12 : 14 }
                  ]}>{memberStats.level}</Text>
                </View>
              )}
            </View>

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
              {member.name}
            </Text>
            
            <View style={[styles.roleBadgeContainer, { marginBottom: displayTheme.spacing.md }]}>
              <RoleBadge
                role={member.role}
                size="medium"
                showIcon={true}
                mode={displayMode}
              />
            </View>

            {/* Action Buttons */}
            <View style={[styles.actionButtonsContainer, { gap: displayTheme.spacing.md }]}>
              <TouchableOpacity
                style={[
                  styles.primaryActionButton,
                  {
                    backgroundColor: displayTheme.colors.primary,
                    borderRadius: displayTheme.borderRadius.full,
                    paddingHorizontal: displayTheme.components.button.paddingHorizontal,
                    paddingVertical: displayTheme.spacing.sm,
                    gap: displayTheme.spacing.xs,
                  }
                ]}
                onPress={() => setIsKudosModalVisible(true)}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name="heart" 
                  size={displayTheme.components.icon.size.small} 
                  color="#FFFFFF" 
                />
                <Text style={[
                  styles.primaryActionButtonText,
                  {
                    color: '#FFFFFF',
                    fontSize: displayTheme.typography.body.regular.fontSize,
                    fontWeight: displayTheme.typography.weights.semibold,
                  }
                ]}>
                  {t('profile:actions.sendKudos', 'Send Kudos')}
                </Text>
              </TouchableOpacity>

              {isParent && (
                <TouchableOpacity
                  style={[
                    styles.secondaryActionButton,
                    {
                      borderColor: displayTheme.colors.primary,
                      borderRadius: displayTheme.borderRadius.full,
                      paddingHorizontal: displayTheme.components.button.paddingHorizontal,
                      paddingVertical: displayTheme.spacing.sm,
                      gap: displayTheme.spacing.xs,
                    }
                  ]}
                  onPress={handleManagePermissions}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="shield-checkmark" 
                    size={displayTheme.components.icon.size.small} 
                    color={displayTheme.colors.primary} 
                  />
                  <Text style={[
                    styles.secondaryActionButtonText,
                    {
                      color: displayTheme.colors.primary,
                      fontSize: displayTheme.typography.body.regular.fontSize,
                      fontWeight: displayTheme.typography.weights.semibold,
                    }
                  ]}>
                    {t('profile:actions.managePermissions', 'Manage Permissions')}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Stats Section */}
          {privacySettings.showStats && memberStats ? (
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
                value={memberStats.xp.toLocaleString()}
                icon="flash"
                iconColor="#3B82F6"
                mode={displayMode}
                style={styles.statCardItem}
              />

              <StatCard
                label={t('profile:stats.tickets', 'Tickets')}
                value={memberStats.tickets.toLocaleString()}
                icon="ticket"
                iconColor="#FBBF24"
                mode={displayMode}
                style={styles.statCardItem}
              />

              <StatCard
                label={t('profile:stats.streak', 'Streak')}
                value={`${memberStreak?.currentStreak || 0}`}
                icon="flame"
                iconColor="#EF4444"
                mode={displayMode}
                style={styles.statCardItem}
              />
            </View>
          ) : !privacySettings.showStats ? (
            <View style={[
              styles.privateSection,
              {
                marginHorizontal: displayTheme.spacing.screenPadding,
                marginVertical: displayTheme.spacing.sectionSpacing,
                backgroundColor: displayTheme.colors.surface,
                borderRadius: displayTheme.borderRadius.lg,
                padding: displayTheme.components.card.padding,
              }
            ]}>
              <Ionicons name="lock-closed" size={32} color={displayTheme.colors.textSecondary} />
              <Text style={[
                styles.privateSectionText,
                {
                  color: displayTheme.colors.textSecondary,
                  fontSize: displayTheme.typography.body.regular.fontSize,
                  marginTop: displayTheme.spacing.sm,
                }
              ]}>
                {t('profile:privacy.statsPrivate', 'Stats are private')}
              </Text>
            </View>
          ) : null}

          {/* Achievements Section */}
          {privacySettings.showAchievements && memberAchievements.length > 0 ? (
            <AchievementCarousel
              achievements={memberAchievements}
              maxVisible={6}
              onAchievementPress={() => {}}
              onViewAllPress={() => {}}
              mode={displayMode}
            />
          ) : !privacySettings.showAchievements ? (
            <View style={[
              styles.privateSection,
              {
                marginHorizontal: displayTheme.spacing.screenPadding,
                marginVertical: displayTheme.spacing.sectionSpacing,
                backgroundColor: displayTheme.colors.surface,
                borderRadius: displayTheme.borderRadius.lg,
                padding: displayTheme.components.card.padding,
              }
            ]}>
              <Ionicons name="lock-closed" size={32} color={displayTheme.colors.textSecondary} />
              <Text style={[
                styles.privateSectionText,
                {
                  color: displayTheme.colors.textSecondary,
                  fontSize: displayTheme.typography.body.regular.fontSize,
                  marginTop: displayTheme.spacing.sm,
                }
              ]}>
                {t('profile:privacy.achievementsPrivate', 'Achievements are private')}
              </Text>
            </View>
          ) : null}

          {/* Activity Feed Section */}
          {privacySettings.showActivityFeed ? (
            <View style={[
              styles.activityFeedSection,
              {
                marginHorizontal: displayTheme.spacing.screenPadding,
                marginVertical: displayTheme.spacing.sectionSpacing,
                backgroundColor: displayTheme.colors.surface,
                borderRadius: displayTheme.borderRadius.lg,
                padding: displayTheme.components.card.padding,
                ...displayTheme.shadows.sm,
              }
            ]}>
              <Text style={[
                styles.sectionTitle,
                {
                  color: displayTheme.colors.textPrimary,
                  fontSize: displayTheme.typography.headings.h4.fontSize,
                  fontWeight: displayTheme.typography.headings.h4.fontWeight,
                  marginBottom: displayTheme.spacing.md,
                }
              ]}>
                {t('profile:sections.recentActivity', 'Recent Activity')}
              </Text>
              
              <View style={styles.activityFeedPlaceholder}>
                <Ionicons name="time-outline" size={32} color={displayTheme.colors.textSecondary} />
                <Text style={[
                  styles.activityFeedPlaceholderText,
                  {
                    color: displayTheme.colors.textSecondary,
                    fontSize: displayTheme.typography.body.regular.fontSize,
                    marginTop: displayTheme.spacing.sm,
                  }
                ]}>
                  {t('profile:activityFeed.noActivity', 'No recent activity')}
                </Text>
              </View>
            </View>
          ) : (
            <View style={[
              styles.privateSection,
              {
                marginHorizontal: displayTheme.spacing.screenPadding,
                marginVertical: displayTheme.spacing.sectionSpacing,
                backgroundColor: displayTheme.colors.surface,
                borderRadius: displayTheme.borderRadius.lg,
                padding: displayTheme.components.card.padding,
              }
            ]}>
              <Ionicons name="lock-closed" size={32} color={displayTheme.colors.textSecondary} />
              <Text style={[
                styles.privateSectionText,
                {
                  color: displayTheme.colors.textSecondary,
                  fontSize: displayTheme.typography.body.regular.fontSize,
                  marginTop: displayTheme.spacing.sm,
                }
              ]}>
                {t('profile:privacy.activityPrivate', 'Activity feed is private')}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Kudos Modal */}
        <Modal
          visible={isKudosModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsKudosModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[
              styles.modalContent,
              {
                backgroundColor: displayTheme.colors.surface,
                borderRadius: displayTheme.borderRadius.lg,
                padding: displayTheme.spacing.xl,
              }
            ]}>
              <View style={[styles.modalHeader, { marginBottom: displayTheme.spacing.lg }]}>
                <Text style={[
                  styles.modalTitle,
                  {
                    color: displayTheme.colors.textPrimary,
                    fontSize: displayTheme.typography.headings.h3.fontSize,
                    fontWeight: displayTheme.typography.headings.h3.fontWeight,
                  }
                ]}>
                  {t('profile:kudos.title', 'Send Kudos')}
                </Text>
                <TouchableOpacity
                  onPress={() => setIsKudosModalVisible(false)}
                  style={styles.modalCloseButton}
                >
                  <Ionicons name="close" size={24} color={displayTheme.colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <Text style={[
                styles.modalDescription,
                {
                  color: displayTheme.colors.textSecondary,
                  fontSize: displayTheme.typography.body.regular.fontSize,
                  marginBottom: displayTheme.spacing.md,
                }
              ]}>
                {t('profile:kudos.description', `Send a message of appreciation to ${member.name}`)}
              </Text>

              <TextInput
                style={[
                  styles.kudosInput,
                  {
                    backgroundColor: displayTheme.colors.background,
                    borderColor: displayTheme.colors.border,
                    borderRadius: displayTheme.borderRadius.md,
                    padding: displayTheme.spacing.md,
                    color: displayTheme.colors.textPrimary,
                    fontSize: displayTheme.typography.body.regular.fontSize,
                    marginBottom: displayTheme.spacing.lg,
                  }
                ]}
                placeholder={t('profile:kudos.placeholder', 'Write your message...')}
                placeholderTextColor={displayTheme.colors.textSecondary}
                value={kudosMessage}
                onChangeText={setKudosMessage}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={200}
              />

              <View style={[styles.modalActions, { gap: displayTheme.spacing.md }]}>
                <TouchableOpacity
                  style={[
                    styles.modalCancelButton,
                    {
                      flex: 1,
                      borderColor: displayTheme.colors.border,
                      borderRadius: displayTheme.borderRadius.md,
                      paddingVertical: displayTheme.spacing.md,
                    }
                  ]}
                  onPress={() => setIsKudosModalVisible(false)}
                  disabled={isSendingKudos}
                >
                  <Text style={[
                    styles.modalCancelButtonText,
                    {
                      color: displayTheme.colors.textPrimary,
                      fontSize: displayTheme.typography.body.regular.fontSize,
                      fontWeight: displayTheme.typography.weights.semibold,
                    }
                  ]}>
                    {t('common:actions.cancel', 'Cancel')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalSendButton,
                    {
                      flex: 1,
                      backgroundColor: displayTheme.colors.primary,
                      borderRadius: displayTheme.borderRadius.md,
                      paddingVertical: displayTheme.spacing.md,
                      opacity: isSendingKudos ? 0.6 : 1,
                    }
                  ]}
                  onPress={handleSendKudos}
                  disabled={isSendingKudos}
                >
                  <Text style={[
                    styles.modalSendButtonText,
                    {
                      color: '#FFFFFF',
                      fontSize: displayTheme.typography.body.regular.fontSize,
                      fontWeight: displayTheme.typography.weights.semibold,
                    }
                  ]}>
                    {isSendingKudos 
                      ? t('common:actions.sending', 'Sending...') 
                      : t('common:actions.send', 'Send')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    textAlign: 'center',
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 16,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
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
  userName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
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
  actionButtonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  primaryActionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  secondaryActionButtonText: {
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
  privateSection: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  privateSectionText: {
    fontSize: 14,
    textAlign: 'center',
  },
  activityFeedSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  activityFeedPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  activityFeedPlaceholderText: {
    fontSize: 14,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalDescription: {
    fontSize: 14,
    marginBottom: 16,
  },
  kudosInput: {
    borderWidth: 1,
    padding: 12,
    minHeight: 100,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: 'row',
  },
  modalCancelButton: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalSendButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSendButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FamilyMemberProfileScreen;
