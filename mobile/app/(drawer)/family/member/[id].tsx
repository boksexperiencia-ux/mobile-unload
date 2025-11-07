/**
 * FamilyMemberProfileScreen
 *
 * View another family member's profile with appropriate privacy filters.
 * Parents can manage permissions, children can send kudos and compare stats.
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../../contexts/ThemeContext';
import { useAppSelector } from '@/store';
import { selectUser } from '@/features/auth/store/authSlice';

interface FamilyMember {
  id: string;
  name: string;
  role: 'parent' | 'child' | 'guardian' | 'helper' | 'guest';
  avatar?: string;
  bio?: string;
  level: number;
  xp: number;
  achievements: number;
  streak: number;
  privacy: {
    showStats: boolean;
    showAchievements: boolean;
    showActivityFeed: boolean;
  };
}

interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
}

export default function FamilyMemberProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { displayMode, displayTheme } = useTheme();
  const currentUser = useAppSelector(selectUser);
  const [member, setMember] = useState<FamilyMember | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const isParent = currentUser?.role === 'parent';

  useEffect(() => {
    loadMemberProfile();
  }, [id]);

  const loadMemberProfile = async () => {
    try {
      setLoading(true);

      // TODO: Replace with actual API call
      // Simulating API call with mock data
      await new Promise((resolve) => setTimeout(resolve, 500));

      setMember({
        id: id || '',
        name: 'Sarah Johnson',
        role: 'child',
        bio: 'Loves reading and art!',
        level: 8,
        xp: 850,
        achievements: 12,
        streak: 5,
        privacy: {
          showStats: true,
          showAchievements: true,
          showActivityFeed: true,
        },
      });

      setActivities([
        {
          id: '1',
          type: 'mission',
          description: 'Completed homework',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          type: 'achievement',
          description: 'Earned "Helper" badge',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '3',
          type: 'level',
          description: 'Leveled up to 8',
          timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        },
      ]);
    } catch (error) {
      console.error('Failed to load member profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleManagePermissions = () => {
    router.push(`/admin/role-management?member=${id}`);
  };

  const handleSendKudos = () => {
    // TODO: Implement kudos functionality
    console.log('Send kudos to', id);
  };

  const handleCompareStats = () => {
    // TODO: Implement stats comparison
    console.log('Compare stats with', id);
  };

  const formatTimeAgo = (timestamp: string): string => {
    const now = new Date().getTime();
    const time = new Date(timestamp).getTime();
    const diff = now - time;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: displayTheme.colors.background }]}>
        <ActivityIndicator size="large" color={displayTheme.colors.primary} />
      </View>
    );
  }

  if (!member) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: displayTheme.colors.background }]}>
        <Text style={[styles.errorText, { color: displayTheme.colors.textPrimary }]}>
          {t('profile:errors.memberNotFound', 'Member not found')}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: displayTheme.colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar and Basic Info */}
      <View style={[styles.header, { backgroundColor: displayTheme.colors.surface }]}>
        <View
          style={[
            styles.avatarContainer,
            {
              backgroundColor: displayTheme.colors.background,
              width: displayMode === 'play' ? 120 : 100,
              height: displayMode === 'play' ? 120 : 100,
            },
          ]}
        >
          <Text
            style={[
              styles.avatarText,
              {
                fontSize: displayMode === 'play' ? 48 : 40,
                color: displayTheme.colors.primary,
              },
            ]}
          >
            {member.name.substring(0, 2).toUpperCase()}
          </Text>
          <View style={[styles.levelBadge, { backgroundColor: displayTheme.colors.success }]}>
            <Text style={styles.levelText}>{member.level}</Text>
          </View>
        </View>

        <Text style={[styles.name, { color: displayTheme.colors.textPrimary }]}>
          {member.name}
        </Text>

        <Text style={[styles.role, { color: displayTheme.colors.textSecondary }]}>
          {t(`profile:roles.${member.role}`, member.role)}
        </Text>

        {member.bio && (
          <Text style={[styles.bio, { color: displayTheme.colors.textSecondary }]}>
            "{member.bio}"
          </Text>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {isParent && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.primaryButton,
                { backgroundColor: displayTheme.colors.primary },
              ]}
              onPress={handleManagePermissions}
            >
              <Text style={styles.actionButtonText}>
                {t('profile:permissions.manage', 'Manage Permissions')}
              </Text>
            </TouchableOpacity>
          )}

          {!isParent && (
            <>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.secondaryButton,
                  {
                    borderColor: displayTheme.colors.primary,
                    backgroundColor: displayTheme.colors.surface,
                  },
                ]}
                onPress={handleSendKudos}
              >
                <Text style={[styles.secondaryButtonText, { color: displayTheme.colors.primary }]}>
                  {t('profile:actions.sendKudos', 'Send Kudos')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.secondaryButton,
                  {
                    borderColor: displayTheme.colors.primary,
                    backgroundColor: displayTheme.colors.surface,
                  },
                ]}
                onPress={handleCompareStats}
              >
                <Text style={[styles.secondaryButtonText, { color: displayTheme.colors.primary }]}>
                  {t('profile:actions.compareStats', 'Compare Stats')}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* Stats Section */}
      {member.privacy.showStats && (
        <View
          style={[
            styles.section,
            {
              backgroundColor: displayTheme.colors.surface,
              marginTop: displayTheme.spacing.md,
              padding: displayTheme.spacing.cardPadding,
              borderRadius: displayMode === 'play' ? 16 : 8,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: displayTheme.colors.textPrimary }]}>
            {t('profile:statsCard.title', 'Statistics This Month')}
          </Text>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: displayTheme.colors.primary }]}>
                {t('profile:stats.level', 'Level')} {member.level}
              </Text>
              <Text style={[styles.statLabel, { color: displayTheme.colors.textSecondary }]}>
                {member.xp} {t('profile:stats.xp', 'XP')}
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: displayTheme.colors.achievements }]}>
                {member.achievements}
              </Text>
              <Text style={[styles.statLabel, { color: displayTheme.colors.textSecondary }]}>
                {t('profile:stats.achievements', 'Achievements')}
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: displayTheme.colors.streak }]}>
                🔥 {member.streak}
              </Text>
              <Text style={[styles.statLabel, { color: displayTheme.colors.textSecondary }]}>
                {t('profile:stats.streak', 'Day Streak')}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Recent Activity Section */}
      {member.privacy.showActivityFeed && activities.length > 0 && (
        <View
          style={[
            styles.section,
            {
              backgroundColor: displayTheme.colors.surface,
              marginTop: displayTheme.spacing.md,
              padding: displayTheme.spacing.cardPadding,
              borderRadius: displayMode === 'play' ? 16 : 8,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: displayTheme.colors.textPrimary }]}>
            {t('profile:sections.recentActivity', 'Recent Activity')}
          </Text>

          {activities.map((activity) => (
            <View
              key={activity.id}
              style={[
                styles.activityItem,
                { borderBottomColor: displayTheme.colors.border },
              ]}
            >
              <View style={styles.activityContent}>
                <Text style={[styles.activityIcon, { color: displayTheme.colors.primary }]}>
                  {activity.type === 'mission' && '✓'}
                  {activity.type === 'achievement' && '🏆'}
                  {activity.type === 'level' && '⬆️'}
                </Text>
                <Text style={[styles.activityDescription, { color: displayTheme.colors.textPrimary }]}>
                  {activity.description}
                </Text>
              </View>
              <Text style={[styles.activityTime, { color: displayTheme.colors.textSecondary }]}>
                {formatTimeAgo(activity.timestamp)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Privacy Message */}
      {(!member.privacy.showStats || !member.privacy.showActivityFeed) && (
        <View
          style={[
            styles.privacyMessage,
            {
              backgroundColor: displayTheme.colors.surface,
              marginTop: displayTheme.spacing.md,
              padding: displayTheme.spacing.cardPadding,
              borderRadius: displayMode === 'play' ? 16 : 8,
            },
          ]}
        >
          <Text style={[styles.privacyText, { color: displayTheme.colors.textSecondary }]}>
            {t('profile:privacy.limitedVisibility', 'Some information is hidden due to privacy settings.')}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  avatarContainer: {
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  avatarText: {
    fontWeight: '700',
  },
  levelBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  levelText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  role: {
    fontSize: 16,
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  bio: {
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  primaryButton: {
    // backgroundColor set dynamically
  },
  secondaryButton: {
    borderWidth: 2,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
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
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  activityContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  activityIcon: {
    fontSize: 20,
  },
  activityDescription: {
    fontSize: 14,
    flex: 1,
  },
  activityTime: {
    fontSize: 12,
  },
  privacyMessage: {
    marginHorizontal: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  privacyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
