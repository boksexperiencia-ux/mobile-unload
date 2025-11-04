import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import { useTheme } from '../../../../../app/contexts/ThemeContext';

interface BudgetHealthIndicatorProps {
    onPress?: () => void;
}

export const BudgetHealthIndicator: React.FC<BudgetHealthIndicatorProps> = ({
    onPress,
}) => {
    const { colors } = useTheme();
    const { stats } = useSelector((state: RootState) => state.budget);

    const styles = StyleSheet.create({
        container: {
            borderRadius: 12,
            padding: 16,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 3.84,
            elevation: 5,
        },
        content: {
            alignItems: 'center',
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 12,
        },
        title: {
            fontSize: 18,
            fontWeight: '600',
            marginBottom: 8,
        },
        scoreContainer: {
            alignItems: 'center',
            marginBottom: 12,
        },
        scoreCircle: {
            width: 80,
            height: 80,
            borderRadius: 40,
            borderWidth: 4,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 8,
        },
        scoreText: {
            fontSize: 24,
            fontWeight: 'bold',
            color: '#ffffff',
        },
        statusContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 8,
        },
        emoji: {
            fontSize: 20,
            marginRight: 8,
        },
        statusText: {
            fontSize: 16,
            fontWeight: '600',
            textTransform: 'capitalize',
        },
        message: {
            fontSize: 14,
            textAlign: 'center',
            lineHeight: 20,
        },
        metricsContainer: {
            flexDirection: 'row',
            justifyContent: 'space-around',
            marginTop: 16,
            paddingTop: 16,
            borderTopWidth: 1,
            borderTopColor: colors.border,
        },
        metric: {
            alignItems: 'center',
        },
        metricValue: {
            fontSize: 16,
            fontWeight: '600',
            marginBottom: 4,
        },
        metricLabel: {
            fontSize: 12,
            textAlign: 'center',
        },
    });

    // Calculate health score based on various factors
    const calculateHealthScore = (): { score: number; status: 'excellent' | 'good' | 'fair' | 'poor' } => {
        if (!stats) return { score: 0, status: 'poor' };

        let score = 0;
        const factors = [];

        // Factor 1: Savings Rate (40% weight)
        const savingsRateScore = Math.min(stats.savingsRate * 2, 40); // Cap at 40 points
        score += savingsRateScore;
        factors.push({ name: 'Savings Rate', score: savingsRateScore, weight: 40 });

        // Factor 2: Income vs Expenses Balance (30% weight)
        const balanceRatio = stats.balance / Math.max(stats.monthlyIncome, 1);
        const balanceScore = Math.min(Math.max(balanceRatio * 15, -15), 30);
        score += balanceScore;
        factors.push({ name: 'Balance', score: balanceScore, weight: 30 });

        // Factor 3: Spending Consistency (20% weight)
        const consistencyScore = 20; // Simplified - would need historical data
        score += consistencyScore;
        factors.push({ name: 'Consistency', score: consistencyScore, weight: 20 });

        // Factor 4: Emergency Fund (10% weight)
        const emergencyFundScore = Math.min(stats.balance / (stats.monthlyExpenses * 3) * 10, 10);
        score += emergencyFundScore;
        factors.push({ name: 'Emergency Fund', score: emergencyFundScore, weight: 10 });

        // Determine status based on score
        let status: 'excellent' | 'good' | 'fair' | 'poor';
        if (score >= 80) status = 'excellent';
        else if (score >= 60) status = 'good';
        else if (score >= 40) status = 'fair';
        else status = 'poor';

        return { score: Math.round(score), status };
    };

    const getHealthColor = (status: string) => {
        switch (status) {
            case 'excellent':
                return '#10b981'; // Green
            case 'good':
                return '#3b82f6'; // Blue
            case 'fair':
                return '#f59e0b'; // Orange
            case 'poor':
                return '#ef4444'; // Red
            default:
                return colors.mutedForeground;
        }
    };

    const getHealthEmoji = (status: string) => {
        switch (status) {
            case 'excellent':
                return '🌟';
            case 'good':
                return '😊';
            case 'fair':
                return '😐';
            case 'poor':
                return '😟';
            default:
                return '📊';
        }
    };

    const getHealthMessage = (status: string, score: number) => {
        switch (status) {
            case 'excellent':
                return `Outstanding! Your budget health is excellent with a score of ${score}/100.`;
            case 'good':
                return `Great job! Your budget health is good with a score of ${score}/100.`;
            case 'fair':
                return `Not bad! Your budget health is fair with a score of ${score}/100. Room for improvement.`;
            case 'poor':
                return `Needs attention. Your budget health score is ${score}/100. Let's work on improving it.`;
            default:
                return 'Calculating your budget health...';
        }
    };

    if (!stats) {
        return (
            <TouchableOpacity style={[styles.container, { backgroundColor: colors.card }]} onPress={onPress}>
                <View style={styles.content}>
                    <Text style={[styles.title, { color: colors.foreground }]}>Budget Health</Text>
                    <Text style={[styles.message, { color: colors.mutedForeground }]}>
                        Add some transactions to see your budget health score
                    </Text>
                </View>
            </TouchableOpacity>
        );
    }

    const { score, status } = calculateHealthScore();
    const healthColor = getHealthColor(status);

    return (
        <TouchableOpacity style={[styles.container, { backgroundColor: colors.card }]} onPress={onPress}>
            <View style={styles.content}>
                <Text style={[styles.title, { color: colors.foreground }]}>Budget Health</Text>

                <View style={styles.scoreContainer}>
                    <View style={[styles.scoreCircle, { borderColor: healthColor, backgroundColor: healthColor }]}>
                        <Text style={styles.scoreText}>{score}</Text>
                    </View>

                    <View style={styles.statusContainer}>
                        <Text style={styles.emoji}>{getHealthEmoji(status)}</Text>
                        <Text style={[styles.statusText, { color: healthColor }]}>{status}</Text>
                    </View>
                </View>

                <Text style={[styles.message, { color: colors.mutedForeground }]}>
                    {getHealthMessage(status, score)}
                </Text>

                <View style={styles.metricsContainer}>
                    <View style={styles.metric}>
                        <Text style={[styles.metricValue, { color: stats.savingsRate >= 0.2 ? '#10b981' : '#f59e0b' }]}>
                            {(stats.savingsRate * 100).toFixed(1)}%
                        </Text>
                        <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>
                            Savings Rate
                        </Text>
                    </View>

                    <View style={styles.metric}>
                        <Text style={[styles.metricValue, { color: stats.balance >= 0 ? '#10b981' : '#ef4444' }]}>
                            ${Math.abs(stats.balance).toLocaleString()}
                        </Text>
                        <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>
                            {stats.balance >= 0 ? 'Surplus' : 'Deficit'}
                        </Text>
                    </View>

                    <View style={styles.metric}>
                        <Text style={[styles.metricValue, { color: colors.foreground }]}>
                            {stats.categoryBreakdown?.length || 0}
                        </Text>
                        <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>
                            Categories
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};