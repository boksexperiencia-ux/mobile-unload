import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { User } from '@/features/auth/store/authSlice';

interface ProfileSection {
  id: string;
  nameKey: string;
  completed: boolean;
  xpReward: number;
  icon: keyof typeof Ionicons.glyphMap;
}

interface ProfileCompletionCardProps {
  user: User;
  onActionPress: (sectionId: string) => void;
  mode?: 'pro' | 'play';
}

export const ProfileCompletionCard: React.FC<ProfileCompletionCardProps> = React.memo(({
  user,
  onActionPress,
  mode = 'play',
}) => {
  const { t } = useI18n();
  const [isExpanded, setIsExpanded] = useState(true);

  // Calculate profile sections
  const sections: ProfileSection[] = [
    {
      id: 'avatar',
      nameKey: 'profile:completion.setAvatar',
      completed: !!user.avatar && user.avatar !== 'default',
      xpReward: 50,
      icon: 'person-circle-outline',
    },
    {
      id: 'bio',
      nameKey: 'profile:completion.writeBio',
      completed: !!user.bio && user.bio.length >= 10,
      xpReward: 30,
      icon: 'create-outline',
    },
    {
      id: 'preferences',
      nameKey: 'profile:completion.setPreferences',
      completed: !!user.preferences?.mode && !!user.preferences?.theme,
      xpReward: 20,
      icon: 'settings-outline',
    },
  ];

  const completedCount = sections.filter(s => s.completed).length;
  const totalSections = sections.length;
  const percentage = Math.round((completedCount / totalSections) * 100);

  // Colors based on mode
  const colors = {
    pro: {
      primary: '#3B82F6',
      background: '#FFFFFF',
      border: '#E5E7EB',
      text: '#1F2937',
      textSecondary: '#6B7280',
      success: '#10B981',
    },
    play: {
      primary: '#8B5CF6',
      background: '#FFFFFF',
      border: '#C7D2FE',
      text: '#1F2937',
      textSecondary: '#6B7280',
      success: '#10B981',
    },
  };

  const theme = colors[mode];

  // Don't show if 100% complete
  if (percentage === 100) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background, borderColor: theme.border }]}>
      {/* Header */}
      <TouchableOpacity
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={t('profile:completion.title', 'Complete Your Profile')}
        accessibilityHint={t('profile:completion.expandHint', 'Double tap to expand or collapse profile completion details')}
        accessibilityState={{ expanded: isExpanded }}
      >
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: theme.text }]}>
            {t('profile:completion.title', 'Complete Your Profile')}
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {percentage}% {t('profile:completion.complete', 'complete')}
          </Text>
        </View>

        {/* Progress Ring */}
        <View 
          style={styles.progressRing}
          accessible={true}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: percentage }}
          accessibilityLabel={t('profile:completion.progress', '{{percentage}} percent complete', { percentage })}
        >
          <View
            style={[
              styles.progressCircle,
              {
                borderColor: theme.primary,
                borderWidth: 4,
              },
            ]}
          >
            <Text style={[styles.percentageText, { color: theme.primary }]}>
              {percentage}%
            </Text>
          </View>
        </View>

        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={theme.textSecondary}
        />
      </TouchableOpacity>

      {/* Checklist (collapsible) */}
      {isExpanded && (
        <View style={styles.checklist}>
          {sections.map((section) => (
            <TouchableOpacity
              key={section.id}
              style={styles.checklistItem}
              onPress={() => !section.completed && onActionPress(section.id)}
              disabled={section.completed}
              activeOpacity={0.7}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={`${t(section.nameKey, section.nameKey)}${section.completed ? `, ${t('common:status.completed', 'completed')}` : `, ${t('common:status.incomplete', 'incomplete')}, ${section.xpReward} XP reward`}`}
              accessibilityHint={section.completed ? undefined : t('profile:completion.actionHint', 'Double tap to complete this section')}
              accessibilityState={{ disabled: section.completed }}
            >
              {/* Checkbox */}
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: section.completed ? theme.success : 'transparent',
                    borderColor: section.completed ? theme.success : theme.border,
                  },
                ]}
              >
                {section.completed && (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                )}
              </View>

              {/* Icon */}
              <Ionicons
                name={section.icon}
                size={20}
                color={section.completed ? theme.textSecondary : theme.primary}
                style={styles.sectionIcon}
              />

              {/* Text */}
              <Text
                style={[
                  styles.checklistText,
                  {
                    color: section.completed ? theme.textSecondary : theme.text,
                    textDecorationLine: section.completed ? 'line-through' : 'none',
                  },
                ]}
              >
                {t(section.nameKey, section.nameKey)}
              </Text>

              {/* XP Reward */}
              {!section.completed && (
                <View style={[styles.xpBadge, { backgroundColor: mode === 'play' ? '#FEF3C7' : '#F3F4F6' }]}>
                  <Text style={[styles.xpText, { color: mode === 'play' ? '#F59E0B' : theme.textSecondary }]}>
                    +{section.xpReward} XP
                  </Text>
                </View>
              )}

              {/* Arrow for incomplete items */}
              {!section.completed && (
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={theme.textSecondary}
                  style={styles.arrowIcon}
                />
              )}
            </TouchableOpacity>
          ))}

          {/* Encouragement Message */}
          {percentage < 100 && (
            <View style={[styles.encouragement, { backgroundColor: mode === 'play' ? '#EDE9FE' : '#F3F4F6' }]}>
              <Text style={[styles.encouragementText, { color: theme.text }]}>
                {percentage >= 66
                  ? t('profile:completion.almostThere', "You're almost there! 🎉")
                  : t('profile:completion.keepGoing', 'Keep going! 💪')}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
});

ProfileCompletionCard.displayName = 'ProfileCompletionCard';

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  progressRing: {
    marginRight: 12,
  },
  progressCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '700',
  },
  checklist: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionIcon: {
    marginRight: 8,
  },
  checklistText: {
    flex: 1,
    fontSize: 14,
  },
  xpBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  xpText: {
    fontSize: 12,
    fontWeight: '600',
  },
  arrowIcon: {
    marginLeft: 4,
  },
  encouragement: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  encouragementText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
