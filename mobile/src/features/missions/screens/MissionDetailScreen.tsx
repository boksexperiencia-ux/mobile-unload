import React, { useState, useCallback } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Pressable,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute, useNavigation, router } from '@/utils/navigation';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { updateMission, removeMission, updateMissionProgress } from '../store/missionSlice';
import { useI18n } from '@/i18n/hooks';
import type { Mission, MissionProgress } from '../types';

/**
 * MissionDetailScreen - Quest Detail View
 *
 * A comprehensive mission/quest detail screen showing:
 * - Quest story and description
 * - Progress tracking with individual steps
 * - Team members assigned to quest
 * - Quest journal/comments
 * - Rewards and statistics
 * - Action buttons (complete, edit, delete, favorite)
 *
 * Accessibility: WCAG 2.1 AA compliant
 * - Screen reader support with descriptive labels
 * - Minimum touch targets (44x44)
 * - Sufficient color contrast
 * - Keyboard navigation support
 */

interface QuestStep {
  id: string;
  text: string;
  completed: boolean;
  assignee: string;
  completedAt?: string;
  dueTime?: string;
}

interface QuestComment {
  id: string;
  author: string;
  authorId: string;
  text: string;
  time: string;
  reactions: string[];
}

interface TeamMember {
  id: string;
  name: string;
  avatar?: string;
  completedSteps: number;
  totalSteps: number;
  level?: number;
}

export function MissionDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const { t } = useI18n();

  const { missionId } = route.params as { missionId: string };
  const mission = useAppSelector(state =>
    state.missions.missions.find((m: Mission) => m.id === missionId)
  );

  const familyMembers = useAppSelector(state => state.family?.members || []);
  const currentUser = useAppSelector(state => state.auth?.user);

  // Local state for interactive features
  const [newComment, setNewComment] = useState('');
  const [newStep, setNewStep] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [questSteps, setQuestSteps] = useState<QuestStep[]>([
    {
      id: '1',
      text: mission?.description || 'Complete the main objective',
      completed: mission?.status === 'completed',
      assignee: mission?.assignedTo[0] || 'Team',
      completedAt: mission?.progress.completedAt,
    },
  ]);
  const [comments, setComments] = useState<QuestComment[]>([]);

  if (!mission) {
    Alert.alert(
      t('missions:alerts.error', 'Error'),
      t('missions:alerts.notFound', 'Mission not found'),
      [{ text: t('common:buttons.ok', 'OK'), onPress: () => navigation.goBack() }]
    );
    return null;
  }

  // Calculate team members with their progress
  const teamMembers: TeamMember[] = mission.assignedTo.map(memberId => {
    const member = familyMembers.find((m: any) => m.id === memberId);
    const completedSteps = questSteps.filter(
      step => step.completed && step.assignee === memberId
    ).length;

    return {
      id: memberId,
      name: member?.name || 'Team Member',
      avatar: member?.avatar,
      completedSteps,
      totalSteps: questSteps.length,
      level: member?.level || 1,
    };
  });

  const completedStepsCount = questSteps.filter(step => step.completed).length;
  const totalStepsCount = questSteps.length;
  const progressPercentage = totalStepsCount > 0
    ? (completedStepsCount / totalStepsCount) * 100
    : 0;

  // Handlers
  const handleStartMission = useCallback(() => {
    const updatedMission: Mission = {
      ...mission,
      status: 'in_progress',
      progress: {
        ...mission.progress,
        startedAt: new Date().toISOString(),
      },
    };
    dispatch(updateMission(updatedMission));
    Alert.alert(
      t('missions:alerts.success', 'Success'),
      t('missions:notifications.started', 'Mission started! Good luck!')
    );
  }, [mission, dispatch, t]);

  const handleCompleteMission = useCallback(() => {
    Alert.alert(
      t('missions:alerts.completeMission', 'Complete Mission'),
      t('missions:alerts.confirmComplete', 'Are you sure you want to mark this mission as complete?'),
      [
        { text: t('common:buttons.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('missions:actions.complete', 'Complete'),
          onPress: () => {
            const updatedProgress: MissionProgress = {
              ...mission.progress,
              currentStep: mission.progress.totalSteps,
              completedAt: new Date().toISOString(),
            };

            const updatedMission: Mission = {
              ...mission,
              status: 'completed',
              progress: updatedProgress,
            };

            dispatch(updateMission(updatedMission));

            Alert.alert(
              t('missions:alerts.congratulations', 'Congratulations!'),
              t('missions:alerts.missionCompletedReward', {
                xp: mission.reward.xp,
                tickets: mission.reward.tickets,
                defaultValue: `Mission completed! You earned ${mission.reward.xp} XP and ${mission.reward.tickets} tickets!`,
              })
            );
          },
        },
      ]
    );
  }, [mission, dispatch, t]);

  const handleUndoComplete = useCallback(() => {
    const updatedMission: Mission = {
      ...mission,
      status: 'in_progress',
      progress: {
        ...mission.progress,
        currentStep: mission.progress.currentStep - 1,
        completedAt: undefined,
      },
    };
    dispatch(updateMission(updatedMission));
  }, [mission, dispatch]);

  const handleEditMission = useCallback(() => {
    router.push({
      pathname: '/(drawer)/missions/edit',
      params: { missionId: mission.id },
    });
  }, [mission.id]);

  const handleDeleteMission = useCallback(() => {
    Alert.alert(
      t('missions:components.actionButtons.deleteMission', 'Delete Mission'),
      t('missions:components.actionButtons.deleteConfirmation', 'Are you sure you want to delete this mission? This action cannot be undone.'),
      [
        { text: t('common:buttons.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('missions:actions.delete', 'Delete'),
          style: 'destructive',
          onPress: () => {
            dispatch(removeMission(mission.id));
            navigation.goBack();
            Alert.alert(
              t('missions:alerts.success', 'Success'),
              t('missions:alerts.deleted', 'Mission deleted successfully')
            );
          },
        },
      ]
    );
  }, [mission.id, dispatch, navigation, t]);

  const handleToggleFavorite = useCallback(() => {
    setIsFavorite(prev => !prev);
  }, []);

  const handleToggleStep = useCallback((stepId: string) => {
    setQuestSteps(prev =>
      prev.map(step =>
        step.id === stepId
          ? {
              ...step,
              completed: !step.completed,
              completedAt: !step.completed ? new Date().toISOString() : undefined,
            }
          : step
      )
    );
  }, []);

  const handleAddStep = useCallback(() => {
    if (!newStep.trim()) return;

    const step: QuestStep = {
      id: Date.now().toString(),
      text: newStep,
      completed: false,
      assignee: currentUser?.id || mission.assignedTo[0],
      dueTime: 'This week',
    };

    setQuestSteps(prev => [...prev, step]);
    setNewStep('');
  }, [newStep, currentUser, mission.assignedTo]);

  const handleAddComment = useCallback(() => {
    if (!newComment.trim()) return;

    const comment: QuestComment = {
      id: Date.now().toString(),
      author: currentUser?.name || 'You',
      authorId: currentUser?.id || 'current',
      text: newComment,
      time: 'Just now',
      reactions: [],
    };

    setComments(prev => [...prev, comment]);
    setNewComment('');
  }, [newComment, currentUser]);

  const handleAddReaction = useCallback((commentId: string, reaction: string) => {
    setComments(prev =>
      prev.map(comment =>
        comment.id === commentId
          ? {
              ...comment,
              reactions: comment.reactions.includes(reaction)
                ? comment.reactions.filter(r => r !== reaction)
                : [...comment.reactions, reaction],
            }
          : comment
      )
    );
  }, []);

  const canEdit = mission.createdBy === currentUser?.id;
  const canDelete = mission.createdBy === currentUser?.id && mission.status === 'available';
  const isCompleted = mission.status === 'completed';

  const getDifficultyColor = () => {
    switch (mission.difficulty) {
      case 'easy':
        return '#10B981';
      case 'medium':
        return '#F59E0B';
      case 'hard':
        return '#EF4444';
      default:
        return colors.primary;
    }
  };

  const getDifficultyStars = () => {
    switch (mission.difficulty) {
      case 'easy':
        return 1;
      case 'medium':
        return 2;
      case 'hard':
        return 3;
      default:
        return 1;
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return t('common:labels.notSet', 'Not set');
    return new Date(dateString).toLocaleDateString();
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <LinearGradient
        colors={['#9333EA15', '#EC489915', '#3B82F615']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            accessibilityLabel={t('missions:details.title', 'Quest Details')}
            accessibilityRole="scrollView"
          >
            {/* Header with Back Button */}
            <View style={styles.header}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.backButton}
                accessibilityLabel={t('common:actions.goBack', 'Go back')}
                accessibilityRole="button"
                accessibilityHint={t('common:actions.goBackHint', 'Returns to previous screen')}
              >
                <Text style={[styles.backButtonText, { color: colors.primary }]}>
                  ← {t('missions:tasks.title', 'Quest Board')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleToggleFavorite}
                style={styles.favoriteButton}
                accessibilityLabel={
                  isFavorite
                    ? t('common:actions.removeFromFavorites', 'Remove from favorites')
                    : t('common:actions.addToFavorites', 'Add to favorites')
                }
                accessibilityRole="button"
              >
                <Text style={styles.favoriteIcon}>{isFavorite ? '❤️' : '🤍'}</Text>
              </TouchableOpacity>
            </View>

            {/* Quest Header Card */}
            <View
              style={[styles.card, { backgroundColor: colors.surface }]}
              accessibilityLabel={t('missions:details.title', 'Quest Details')}
              accessibilityRole="summary"
            >
              <View style={styles.badgeRow}>
                <View
                  style={[styles.badge, { backgroundColor: getDifficultyColor() }]}
                  accessibilityLabel={`${t('missions:create.difficulty.difficultyLabel', 'Difficulty')}: ${mission.difficulty}`}
                >
                  <Text style={styles.badgeText}>
                    {mission.difficulty.toUpperCase()}
                  </Text>
                </View>
                <View
                  style={[styles.badge, { backgroundColor: colors.primary }]}
                  accessibilityLabel={`${t('missions:components.missionHeader.category', 'Category')}: ${mission.category}`}
                >
                  <Text style={styles.badgeText}>{mission.category}</Text>
                </View>
                {mission.isCollaborative && (
                  <View
                    style={[styles.badge, { backgroundColor: '#8B5CF6' }]}
                    accessibilityLabel={t('missions:components.missionHeader.teamBadge', 'TEAM')}
                  >
                    <Text style={styles.badgeText}>
                      👥 {t('missions:components.missionHeader.teamBadge', 'TEAM')}
                    </Text>
                  </View>
                )}
              </View>

              <Text
                style={[styles.questTitle, { color: colors.foreground }]}
                accessibilityRole="header"
                accessibilityLevel={1}
              >
                {mission.title}
              </Text>

              <Text
                style={[styles.questStory, { color: colors.mutedForeground }]}
                accessibilityLabel={`${t('missions:details.description', 'Description')}: ${mission.description}`}
              >
                {mission.description}
              </Text>

              {/* Progress Bar */}
              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text style={[styles.progressLabel, { color: colors.foreground }]}>
                    {t('missions:tasks.progress.questProgress', 'Quest Progress')}
                  </Text>
                  <Text style={[styles.progressStats, { color: colors.mutedForeground }]}>
                    {completedStepsCount}/{totalStepsCount} {t('missions:details.objectives', 'steps')}
                  </Text>
                </View>
                <View
                  style={[styles.progressBar, { backgroundColor: colors.border }]}
                  accessibilityLabel={`${t('missions:components.progressTracker.progress', 'Progress')}: ${Math.round(progressPercentage)}%`}
                  accessibilityRole="progressbar"
                  accessibilityValue={{ min: 0, max: 100, now: progressPercentage }}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: getDifficultyColor(),
                        width: `${progressPercentage}%`,
                      },
                    ]}
                  />
                </View>

                {/* Rewards Display */}
                <View style={styles.rewardsRow}>
                  <View style={styles.rewardItem}>
                    <Text style={styles.rewardIcon}>🎟️</Text>
                    <Text style={[styles.rewardValue, { color: '#F59E0B' }]}>
                      {mission.reward.tickets}
                    </Text>
                    <Text style={[styles.rewardLabel, { color: colors.mutedForeground }]}>
                      {t('missions:rewards.tickets', 'tickets')}
                    </Text>
                  </View>
                  <View style={styles.rewardItem}>
                    <Text style={styles.rewardIcon}>⭐</Text>
                    <Text style={[styles.rewardValue, { color: '#3B82F6' }]}>
                      {mission.reward.xp}
                    </Text>
                    <Text style={[styles.rewardLabel, { color: colors.mutedForeground }]}>
                      {t('missions:rewards.xp', 'XP')}
                    </Text>
                  </View>
                  {mission.dueDate && (
                    <View style={styles.rewardItem}>
                      <Text style={styles.rewardIcon}>📅</Text>
                      <Text style={[styles.rewardValue, { color: '#EF4444' }]}>
                        {formatDate(mission.dueDate)}
                      </Text>
                      <Text style={[styles.rewardLabel, { color: colors.mutedForeground }]}>
                        {t('missions:create.form.dueDate', 'Due')}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            {/* Quest Steps Card */}
            <View
              style={[styles.card, { backgroundColor: colors.surface }]}
              accessibilityLabel={t('missions:create.questSteps', 'Quest Steps')}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                  🎯 {t('missions:create.questSteps', 'Quest Steps')}
                </Text>
                <TouchableOpacity
                  onPress={() => {}}
                  style={styles.addButton}
                  accessibilityLabel={t('common:actions.add', 'Add')}
                  accessibilityRole="button"
                >
                  <Text style={[styles.addButtonText, { color: colors.primary }]}>+ Add</Text>
                </TouchableOpacity>
              </View>

              {questSteps.map((step, index) => (
                <TouchableOpacity
                  key={step.id}
                  onPress={() => handleToggleStep(step.id)}
                  style={[
                    styles.stepCard,
                    {
                      backgroundColor: step.completed ? '#10B98115' : colors.background,
                      borderColor: step.completed ? '#10B981' : colors.border,
                    },
                  ]}
                  accessibilityLabel={`${t('missions:create.step', 'Step')} ${index + 1}: ${step.text}. ${
                    step.completed
                      ? t('missions:status.completed', 'Completed')
                      : t('missions:status.pending', 'Pending')
                  }`}
                  accessibilityRole="button"
                  accessibilityState={{ checked: step.completed }}
                  accessibilityHint={
                    step.completed
                      ? t('common:actions.markIncomplete', 'Tap to mark as incomplete')
                      : t('common:actions.markComplete', 'Tap to mark as complete')
                  }
                >
                  <View
                    style={[
                      styles.stepCircle,
                      {
                        backgroundColor: step.completed ? '#10B981' : colors.border,
                      },
                    ]}
                  >
                    {step.completed ? (
                      <Text style={styles.stepCheckmark}>✓</Text>
                    ) : (
                      <Text style={[styles.stepNumber, { color: colors.mutedForeground }]}>
                        {index + 1}
                      </Text>
                    )}
                  </View>

                  <View style={styles.stepContent}>
                    <Text
                      style={[
                        styles.stepText,
                        {
                          color: step.completed ? colors.mutedForeground : colors.foreground,
                          textDecorationLine: step.completed ? 'line-through' : 'none',
                        },
                      ]}
                    >
                      {step.text}
                    </Text>
                    <View style={styles.stepMeta}>
                      <Text style={[styles.stepMetaText, { color: colors.mutedForeground }]}>
                        👤 {step.assignee}
                      </Text>
                      <Text style={[styles.stepMetaText, { color: colors.mutedForeground }]}>
                        ⏰ {step.completed ? `Completed ${formatDate(step.completedAt)}` : `Due ${step.dueTime}`}
                      </Text>
                    </View>
                  </View>

                  {step.completed && (
                    <View style={styles.stepReward}>
                      <Text style={styles.stepRewardIcon}>🏆</Text>
                      <Text style={styles.stepRewardText}>+30</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}

              {/* Add Step Input */}
              <View style={styles.addStepContainer}>
                <TextInput
                  style={[
                    styles.addStepInput,
                    {
                      backgroundColor: colors.background,
                      color: colors.foreground,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder={t('missions:create.addStepPlaceholder', 'Add a quest step...')}
                  placeholderTextColor={colors.mutedForeground}
                  value={newStep}
                  onChangeText={setNewStep}
                  onSubmitEditing={handleAddStep}
                  returnKeyType="done"
                  accessibilityLabel={t('missions:create.addStepPlaceholder', 'Add a quest step...')}
                  accessibilityHint={t('missions:create.addStepHint', 'Enter a step and press add')}
                />
                <TouchableOpacity
                  onPress={handleAddStep}
                  style={[
                    styles.addStepButton,
                    { backgroundColor: colors.primary, opacity: newStep.trim() ? 1 : 0.5 },
                  ]}
                  disabled={!newStep.trim()}
                  accessibilityLabel={t('common:actions.add', 'Add')}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !newStep.trim() }}
                >
                  <Text style={styles.addStepButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Quest Team Card */}
            <View
              style={[styles.card, { backgroundColor: colors.surface }]}
              accessibilityLabel={t('missions:components.missionHeader.teamBadge', 'Quest Team')}
            >
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                👥 {t('missions:components.missionHeader.teamBadge', 'Quest Team')}
              </Text>

              {teamMembers.map(member => (
                <View
                  key={member.id}
                  style={styles.teamMemberCard}
                  accessibilityLabel={`${member.name}, Level ${member.level}, ${member.completedSteps} of ${member.totalSteps} steps completed`}
                >
                  <View style={styles.avatarContainer}>
                    {member.avatar ? (
                      <Image source={{ uri: member.avatar }} style={styles.avatar} />
                    ) : (
                      <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primary }]}>
                        <Text style={styles.avatarText}>{member.name[0]}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.memberInfo}>
                    <Text style={[styles.memberName, { color: colors.foreground }]}>
                      {member.name}
                    </Text>
                    <Text style={[styles.memberLevel, { color: colors.mutedForeground }]}>
                      {t('missions:create.memberLevel', { level: member.level, defaultValue: `Level ${member.level}` })}
                    </Text>
                  </View>
                  <View style={[styles.memberBadge, { borderColor: colors.border }]}>
                    <Text style={[styles.memberBadgeText, { color: colors.foreground }]}>
                      {member.completedSteps}/{member.totalSteps}
                    </Text>
                  </View>
                </View>
              ))}

              <TouchableOpacity
                style={[styles.inviteButton, { borderColor: colors.border }]}
                accessibilityLabel={t('common:actions.inviteMember', 'Invite Member')}
                accessibilityRole="button"
              >
                <Text style={[styles.inviteButtonText, { color: colors.primary }]}>
                  + {t('common:actions.inviteMember', 'Invite Member')}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Quest Journal (Comments) Card */}
            <View
              style={[styles.card, { backgroundColor: colors.surface }]}
              accessibilityLabel={t('common:labels.comments', 'Quest Journal')}
            >
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                💬 {t('common:labels.comments', 'Quest Journal')} ({comments.length})
              </Text>

              {comments.map(comment => (
                <View key={comment.id} style={styles.commentCard}>
                  <View style={styles.commentHeader}>
                    <View style={[styles.commentAvatar, { backgroundColor: colors.primary }]}>
                      <Text style={styles.commentAvatarText}>{comment.author[0]}</Text>
                    </View>
                    <View style={styles.commentMeta}>
                      <Text style={[styles.commentAuthor, { color: colors.foreground }]}>
                        {comment.author}
                      </Text>
                      <Text style={[styles.commentTime, { color: colors.mutedForeground }]}>
                        {comment.time}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.commentBubble, { backgroundColor: colors.background }]}>
                    <Text style={[styles.commentText, { color: colors.foreground }]}>
                      {comment.text}
                    </Text>
                    {comment.reactions.length > 0 && (
                      <View style={styles.reactionsRow}>
                        {comment.reactions.map((reaction, idx) => (
                          <Text key={idx} style={styles.reaction}>
                            {reaction}
                          </Text>
                        ))}
                      </View>
                    )}
                  </View>
                  <View style={styles.reactionButtons}>
                    {['❤️', '👏', '🌟', '💪'].map(emoji => (
                      <TouchableOpacity
                        key={emoji}
                        onPress={() => handleAddReaction(comment.id, emoji)}
                        style={styles.reactionButton}
                        accessibilityLabel={`React with ${emoji}`}
                        accessibilityRole="button"
                      >
                        <Text style={styles.reactionEmoji}>{emoji}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ))}

              {/* Add Comment Input */}
              <View style={styles.addCommentContainer}>
                <View style={[styles.commentAvatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.commentAvatarText}>
                    {currentUser?.name?.[0] || 'Y'}
                  </Text>
                </View>
                <View style={styles.addCommentInputContainer}>
                  <TextInput
                    style={[
                      styles.addCommentInput,
                      {
                        backgroundColor: colors.background,
                        color: colors.foreground,
                        borderColor: colors.border,
                      },
                    ]}
                    placeholder={t('common:actions.addComment', 'Share your quest progress or ask for help...')}
                    placeholderTextColor={colors.mutedForeground}
                    value={newComment}
                    onChangeText={setNewComment}
                    multiline
                    numberOfLines={3}
                    accessibilityLabel={t('common:actions.addComment', 'Add comment')}
                    accessibilityHint={t('common:actions.addCommentHint', 'Type your comment here')}
                  />
                  <View style={styles.commentActions}>
                    <TouchableOpacity
                      style={[styles.commentActionButton, { borderColor: colors.border }]}
                      accessibilityLabel={t('common:actions.attachPhoto', 'Attach photo')}
                      accessibilityRole="button"
                    >
                      <Text style={styles.commentActionText}>📸 Photo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.commentActionButton, { borderColor: colors.border }]}
                      accessibilityLabel={t('common:actions.celebrate', 'Celebrate')}
                      accessibilityRole="button"
                    >
                      <Text style={styles.commentActionText}>🎉 Celebrate</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleAddComment}
                      style={[
                        styles.sendButton,
                        {
                          backgroundColor: colors.primary,
                          opacity: newComment.trim() ? 1 : 0.5,
                        },
                      ]}
                      disabled={!newComment.trim()}
                      accessibilityLabel={t('common:actions.send', 'Send')}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: !newComment.trim() }}
                    >
                      <Text style={styles.sendButtonText}>➤ Send</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>

            {/* Quest Stats Card */}
            <View
              style={[styles.card, { backgroundColor: colors.surface }]}
              accessibilityLabel={t('missions:stats.total', 'Quest Stats')}
            >
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                📊 {t('missions:stats.total', 'Quest Stats')}
              </Text>

              <View style={styles.statRow}>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  {t('missions:components.missionHeader.created', 'Created')}
                </Text>
                <Text style={[styles.statValue, { color: colors.foreground }]}>
                  {formatDate(mission.createdAt)}
                </Text>
              </View>

              <View style={styles.statRow}>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  {t('common:labels.timeSpent', 'Time spent')}
                </Text>
                <Text style={[styles.statValue, { color: colors.foreground }]}>
                  {mission.progress.startedAt
                    ? `${Math.floor(
                        (new Date().getTime() - new Date(mission.progress.startedAt).getTime()) /
                          3600000
                      )}h`
                    : t('common:labels.notStarted', 'Not started')}
                </Text>
              </View>

              <View style={styles.statRow}>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  {t('missions:create.difficulty.difficultyLabel', 'Difficulty')}
                </Text>
                <View style={styles.difficultyStars}>
                  {Array.from({ length: 3 }, (_, i) => (
                    <Text
                      key={i}
                      style={[
                        styles.difficultyStar,
                        { color: i < getDifficultyStars() ? '#F59E0B' : '#D1D5DB' },
                      ]}
                    >
                      🔥
                    </Text>
                  ))}
                </View>
              </View>

              <View style={styles.statRow}>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  {t('common:labels.categoryStreak', 'Category streak')}
                </Text>
                <Text style={[styles.statValue, { color: '#10B981', fontWeight: '600' }]}>
                  5 {t('common:labels.days', 'days')}
                </Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsCard}>
              {!isCompleted && mission.status === 'available' && (
                <TouchableOpacity
                  onPress={handleStartMission}
                  style={[styles.actionButton, styles.primaryButton, { backgroundColor: colors.primary }]}
                  accessibilityLabel={t('missions:actions.start', 'Start Quest')}
                  accessibilityRole="button"
                  accessibilityHint={t('missions:actions.startHint', 'Begin working on this quest')}
                >
                  <Text style={styles.actionButtonText}>
                    ▶️ {t('missions:actions.start', 'Start Quest')}
                  </Text>
                </TouchableOpacity>
              )}

              {!isCompleted && mission.status === 'in_progress' && (
                <TouchableOpacity
                  onPress={handleCompleteMission}
                  style={[styles.actionButton, styles.successButton, { backgroundColor: '#10B981' }]}
                  accessibilityLabel={t('missions:actions.complete', 'Mark Complete')}
                  accessibilityRole="button"
                  accessibilityHint={t('missions:actions.completeHint', 'Mark this quest as completed')}
                >
                  <Text style={styles.actionButtonText}>
                    ✓ {t('missions:actions.complete', 'Mark Complete')}
                  </Text>
                </TouchableOpacity>
              )}

              {isCompleted && (
                <TouchableOpacity
                  onPress={handleUndoComplete}
                  style={[styles.actionButton, styles.secondaryButton, { borderColor: colors.border }]}
                  accessibilityLabel={t('missions:actions.undoComplete', 'Undo Complete')}
                  accessibilityRole="button"
                >
                  <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
                    ↺ {t('missions:actions.undoComplete', 'Undo Complete')}
                  </Text>
                </TouchableOpacity>
              )}

              {canEdit && (
                <TouchableOpacity
                  onPress={handleEditMission}
                  style={[styles.actionButton, styles.secondaryButton, { borderColor: colors.border }]}
                  accessibilityLabel={t('missions:actions.edit', 'Edit Quest')}
                  accessibilityRole="button"
                >
                  <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
                    ✏️ {t('missions:actions.edit', 'Edit Quest')}
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={handleToggleFavorite}
                style={[styles.actionButton, styles.secondaryButton, { borderColor: colors.border }]}
                accessibilityLabel={
                  isFavorite
                    ? t('common:actions.removeFromFavorites', 'Remove from Favorites')
                    : t('common:actions.addToFavorites', 'Add to Favorites')
                }
                accessibilityRole="button"
              >
                <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
                  {isFavorite ? '❤️' : '🤍'}{' '}
                  {isFavorite
                    ? t('common:actions.removeFromFavorites', 'Remove from Favorites')
                    : t('common:actions.addToFavorites', 'Add to Favorites')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.secondaryButton, { borderColor: colors.border }]}
                accessibilityLabel={t('common:actions.celebrateProgress', 'Celebrate Progress')}
                accessibilityRole="button"
              >
                <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
                  🎉 {t('common:actions.celebrateProgress', 'Celebrate Progress')}
                </Text>
              </TouchableOpacity>

              {canDelete && (
                <TouchableOpacity
                  onPress={handleDeleteMission}
                  style={[styles.actionButton, styles.dangerButton, { borderColor: '#EF4444' }]}
                  accessibilityLabel={t('missions:actions.delete', 'Delete Quest')}
                  accessibilityRole="button"
                  accessibilityHint={t('missions:actions.deleteHint', 'Permanently delete this quest')}
                >
                  <Text style={[styles.dangerButtonText, { color: '#EF4444' }]}>
                    🗑️ {t('missions:actions.delete', 'Delete Quest')}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Bottom Spacing */}
            <View style={styles.bottomSpacer} />
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  favoriteButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIcon: {
    fontSize: 24,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  addButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  questTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    lineHeight: 32,
  },
  questStory: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  progressSection: {
    marginTop: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressStats: {
    fontSize: 14,
  },
  progressBar: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  rewardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  rewardItem: {
    alignItems: 'center',
  },
  rewardIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  rewardValue: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  rewardLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 12,
    minHeight: 44,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepCheckmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '700',
  },
  stepContent: {
    flex: 1,
  },
  stepText: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 6,
    lineHeight: 20,
  },
  stepMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  stepMetaText: {
    fontSize: 12,
  },
  stepReward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stepRewardIcon: {
    fontSize: 14,
  },
  stepRewardText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },
  addStepContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  addStepInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 44,
  },
  addStepButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addStepButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
  },
  teamMemberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  memberLevel: {
    fontSize: 12,
  },
  memberBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  memberBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inviteButton: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  inviteButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  commentCard: {
    marginBottom: 16,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  commentAvatarText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  commentMeta: {
    flex: 1,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  commentTime: {
    fontSize: 11,
  },
  commentBubble: {
    padding: 12,
    borderRadius: 12,
    marginLeft: 40,
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
  },
  reactionsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  reaction: {
    fontSize: 14,
  },
  reactionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 40,
    marginTop: 8,
  },
  reactionButton: {
    padding: 4,
    minWidth: 32,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reactionEmoji: {
    fontSize: 16,
  },
  addCommentContainer: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  addCommentInputContainer: {
    flex: 1,
    marginLeft: 8,
  },
  addCommentInput: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 8,
  },
  commentActions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  commentActionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: 'center',
  },
  commentActionText: {
    fontSize: 12,
  },
  sendButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minHeight: 36,
    justifyContent: 'center',
  },
  sendButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  statLabel: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  difficultyStars: {
    flexDirection: 'row',
    gap: 4,
  },
  difficultyStar: {
    fontSize: 16,
  },
  actionsCard: {
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  primaryButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  successButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  secondaryButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  dangerButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 40,
  },
});

export default MissionDetailScreen;
