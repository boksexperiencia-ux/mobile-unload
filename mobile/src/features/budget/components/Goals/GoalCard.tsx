import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Card } from '../../../../components/ui';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { BudgetGoal } from '../../types/budget';
import { useI18n } from '@/i18n/hooks';

export interface GoalCardProps {
    goal: BudgetGoal;
    onPress?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    showActions?: boolean;
}

export function GoalCard({
    goal,
    onPress,
    onEdit,
    onDelete,
    showActions = true,
}: GoalCardProps) {
    const { colors } = useTheme();
    const { t } = useI18n();

    const progress = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0;
    const progressPercentage = Math.min(progress * 100, 100);
    const isCompleted = goal.status === 'completed' || progress >= 1;
    const isPaused = goal.status === 'paused';

    const daysUntilDeadline = () => {
        const deadline = new Date(goal.deadline);
        const today = new Date();
        const diffTime = deadline.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const getStatusColor = () => {
        if (isCompleted) return '#10b981'; // Green
        if (isPaused) return '#6b7280'; // Gray

        const days = daysUntilDeadline();
        if (days < 0) return '#ef4444'; // Red - overdue
        if (days <= 7) return '#f59e0b'; // Orange - urgent
        return colors.primary; // Default
    };

    const getStatusIcon = () => {
        if (isCompleted) return 'check-circle';
        if (isPaused) return 'pause-circle';

        const days = daysUntilDeadline();
        if (days < 0) return 'alert-circle';
        if (days <= 7) return 'clock-alert';
        return 'target';
    };

    const getPriorityColor = () => {
        switch (goal.priority) {
            case 'high':
                return '#ef4444';
            case 'medium':
                return '#f59e0b';
            case 'low':
                return '#10b981';
            default:
                return colors.mutedForeground;
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatDeadline = () => {
        const deadline = new Date(goal.deadline);
        const days = daysUntilDeadline();

        if (days < 0) {
            return t('budget:dashboard.goalCard.overdue', 'Overdue by {{count}} day', { 
                count: Math.abs(days) 
            });
        } else if (days === 0) {
            return t('budget:dashboard.goalCard.dueToday', 'Due today');
        } else if (days <= 30) {
            return t('budget:dashboard.goalCard.daysLeft', '{{count}} day left', { 
                count: days 
            });
        } else {
            return deadline.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            });
        }
    };

    const styles = StyleSheet.create({
        container: {
            marginBottom: 16,
        },
        cardContent: {
            padding: 16,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 12,
        },
        titleContainer: {
            flex: 1,
            marginRight: 12,
        },
        title: {
            fontSize: 16,
            fontWeight: '600',
            color: colors.foreground,
            marginBottom: 4,
        },
        category: {
            fontSize: 12,
            color: colors.mutedForeground,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
        },
        statusContainer: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        statusIcon: {
            marginRight: 4,
        },
        priorityBadge: {
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 12,
            marginLeft: 8,
        },
        priorityText: {
            fontSize: 10,
            fontWeight: '600',
            color: '#ffffff',
            textTransform: 'uppercase',
        },
        progressSection: {
            marginBottom: 16,
        },
        progressHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
        },
        progressText: {
            fontSize: 14,
            color: colors.foreground,
            fontWeight: '500',
        },
        progressPercentage: {
            fontSize: 14,
            color: colors.mutedForeground,
            fontWeight: '500',
        },
        progressBar: {
            height: 8,
            backgroundColor: colors.muted,
            borderRadius: 4,
            overflow: 'hidden',
        },
        progressFill: {
            height: '100%',
            borderRadius: 4,
        },
        amountSection: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
        },
        amountContainer: {
            flex: 1,
        },
        currentAmount: {
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.foreground,
        },
        targetAmount: {
            fontSize: 14,
            color: colors.mutedForeground,
        },
        deadlineContainer: {
            alignItems: 'flex-end',
        },
        deadline: {
            fontSize: 12,
            fontWeight: '500',
        },
        description: {
            fontSize: 14,
            color: colors.mutedForeground,
            lineHeight: 20,
            marginBottom: 12,
        },
        actionsContainer: {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: colors.border,
        },
        actionButton: {
            padding: 8,
            marginLeft: 8,
            borderRadius: 8,
        },
        milestonesContainer: {
            marginTop: 8,
        },
        milestonesTitle: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.foreground,
            marginBottom: 4,
        },
        milestone: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 2,
        },
        milestoneIcon: {
            marginRight: 6,
        },
        milestoneText: {
            fontSize: 11,
            color: colors.mutedForeground,
        },
    });

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.7}
            disabled={!onPress}
        >
            <Card style={styles.cardContent}>
                <View style={styles.header}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.title} numberOfLines={2}>
                            {goal.title}
                        </Text>
                        <Text style={styles.category}>{goal.category}</Text>
                    </View>

                    <View style={styles.statusContainer}>
                        <MaterialCommunityIcons
                            name={getStatusIcon() as any}
                            size={20}
                            color={getStatusColor()}
                            style={styles.statusIcon}
                        />
                        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor() }]}>
                            <Text style={styles.priorityText}>{goal.priority}</Text>
                        </View>
                    </View>
                </View>

                {goal.description && (
                    <Text style={styles.description} numberOfLines={2}>
                        {goal.description}
                    </Text>
                )}

                <View style={styles.amountSection}>
                    <View style={styles.amountContainer}>
                        <Text style={styles.currentAmount}>
                            {formatCurrency(goal.currentAmount)}
                        </Text>
                        <Text style={styles.targetAmount}>
                            {t('budget:dashboard.goalCard.of', 'of')} {formatCurrency(goal.targetAmount)}
                        </Text>
                    </View>

                    <View style={styles.deadlineContainer}>
                        <Text style={[styles.deadline, { color: getStatusColor() }]}>
                            {formatDeadline()}
                        </Text>
                    </View>
                </View>

                <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                        <Text style={styles.progressText}>
                            {t('budget:dashboard.goalCard.progress', 'Progress')}
                        </Text>
                        <Text style={styles.progressPercentage}>
                            {progressPercentage.toFixed(1)}%
                        </Text>
                    </View>

                    <View style={styles.progressBar}>
                        <View
                            style={[
                                styles.progressFill,
                                {
                                    width: `${progressPercentage}%`,
                                    backgroundColor: getStatusColor(),
                                },
                            ]}
                        />
                    </View>
                </View>

                {goal.milestones && goal.milestones.length > 0 && (
                    <View style={styles.milestonesContainer}>
                        <Text style={styles.milestonesTitle}>
                            {t('budget:dashboard.goalCard.milestones', 'Milestones')}
                        </Text>
                        {goal.milestones.slice(0, 3).map((milestone) => (
                            <View key={milestone.id} style={styles.milestone}>
                                <MaterialCommunityIcons
                                    name={milestone.completedAt ? 'check-circle' : 'circle-outline'}
                                    size={12}
                                    color={milestone.completedAt ? '#10b981' : colors.mutedForeground}
                                    style={styles.milestoneIcon}
                                />
                                <Text style={styles.milestoneText}>
                                    {milestone.title} - {formatCurrency(milestone.targetAmount)}
                                </Text>
                            </View>
                        ))}
                    </View>
                )}

                {showActions && (onEdit || onDelete) && (
                    <View style={styles.actionsContainer}>
                        {onEdit && (
                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={onEdit}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <MaterialCommunityIcons
                                    name="pencil"
                                    size={16}
                                    color={colors.primary}
                                />
                            </TouchableOpacity>
                        )}
                        {onDelete && (
                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={onDelete}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <MaterialCommunityIcons
                                    name="delete"
                                    size={16}
                                    color={colors.destructive}
                                />
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </Card>
        </TouchableOpacity>
    );
}