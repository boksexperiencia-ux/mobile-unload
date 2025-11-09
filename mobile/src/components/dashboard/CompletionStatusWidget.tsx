/**
 * Completion Status Widget
 * Displays the current completion status on the dashboard
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useCompletionStatus } from '../../hooks/useCompletionTracking';
import { CompletionProgressIndicator } from '../debug/CompletionProgressIndicator';
import { useI18n } from '../../i18n/hooks';

interface CompletionStatusWidgetProps {
  showInDevelopment?: boolean;
}

export const CompletionStatusWidget: React.FC<CompletionStatusWidgetProps> = ({
  showInDevelopment = __DEV__,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { status, message, percentage, nextSteps } = useCompletionStatus();
  const [showDetails, setShowDetails] = useState(false);

  // Only show in development mode unless explicitly enabled
  if (!showInDevelopment) {
    return null;
  }

  const getStatusColor = () => {
    switch (status) {
      case 'complete':
        return '#10B981'; // Green
      case 'in-progress':
        return '#F59E0B'; // Yellow
      default:
        return '#6B7280'; // Gray
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'complete':
        return '🎉';
      case 'in-progress':
        return '🚀';
      default:
        return '⏳';
    }
  };

  return (
    <>
      <Pressable
        style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => setShowDetails(true)}
      >
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.icon}>{getStatusIcon()}</Text>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {t('debug:widget.title', 'Feature Parity')}
            </Text>
          </View>
          <Text style={[styles.percentage, { color: getStatusColor() }]}>
            {percentage.toFixed(0)}%
          </Text>
        </View>

        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${percentage}%`,
                backgroundColor: getStatusColor(),
              },
            ]}
          />
        </View>

        <Text style={[styles.message, { color: colors.mutedForeground }]} numberOfLines={2}>
          {message}
        </Text>

        {nextSteps.length > 0 && (
          <View style={styles.nextSteps}>
            <Text style={[styles.nextStepsTitle, { color: colors.foreground }]}>
              {t('debug:widget.next', 'Next:')}
            </Text>
            <Text style={[styles.nextStepsText, { color: colors.mutedForeground }]} numberOfLines={1}>
              {nextSteps[0]}
            </Text>
          </View>
        )}

        <Text style={[styles.tapHint, { color: colors.mutedForeground }]}>
          {t('debug:widget.tapHint', 'Tap for details')}
        </Text>
      </Pressable>

      <CompletionProgressIndicator
        visible={showDetails}
        onClose={() => setShowDetails(false)}
        showDetails={true}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    margin: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 20,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  percentage: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  message: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8,
  },
  nextSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  nextStepsTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginRight: 6,
  },
  nextStepsText: {
    fontSize: 12,
    flex: 1,
  },
  tapHint: {
    fontSize: 10,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});