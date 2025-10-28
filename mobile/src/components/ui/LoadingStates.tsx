import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { SkeletonLoader, SkeletonText, SkeletonCard } from './SkeletonLoader';

interface LoadingStateProps {
  type?: 'spinner' | 'skeleton' | 'dots' | 'pulse';
  message?: string;
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  type = 'spinner',
  message,
  size = 'medium',
  style,
}) => {
  const { colors } = useTheme();

  const getSize = () => {
    switch (size) {
      case 'small':
        return 20;
      case 'large':
        return 40;
      default:
        return 30;
    }
  };

  const renderSpinner = () => (
    <View style={[styles.container, style]}>
      <ActivityIndicator size={size === 'small' ? 'small' : 'large'} color={colors.primary} />
      {message && (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      )}
    </View>
  );

  const renderDots = () => (
    <View style={[styles.container, style]}>
      <View style={styles.dotsContainer}>
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            style={[
              styles.dot,
              { backgroundColor: colors.primary },
              { animationDelay: `${index * 0.2}s` },
            ]}
          />
        ))}
      </View>
      {message && (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      )}
    </View>
  );

  const renderPulse = () => (
    <View style={[styles.container, style]}>
      <View style={[styles.pulse, { backgroundColor: colors.primary }]} />
      {message && (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      )}
    </View>
  );

  switch (type) {
    case 'dots':
      return renderDots();
    case 'pulse':
      return renderPulse();
    case 'skeleton':
      return (
        <View style={style}>
          <SkeletonCard />
        </View>
      );
    default:
      return renderSpinner();
  }
};

// Specific loading components
export const ScreenLoading: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.screenLoading, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.screenLoadingText, { color: colors.textSecondary }]}>
        {message}
      </Text>
    </View>
  );
};

export const InlineLoading: React.FC<{ message?: string }> = ({ message }) => {
  const { colors } = useTheme();
  
  return (
    <View style={styles.inlineLoading}>
      <ActivityIndicator size="small" color={colors.primary} />
      {message && (
        <Text style={[styles.inlineLoadingText, { color: colors.textSecondary }]}>
          {message}
        </Text>
      )}
    </View>
  );
};

export const ButtonLoading: React.FC<{ size?: number }> = ({ size = 20 }) => {
  return <ActivityIndicator size="small" color="white" />;
};

export const ListLoading: React.FC<{ items?: number }> = ({ items = 5 }) => {
  const { colors } = useTheme();
  
  return (
    <View style={styles.listLoading}>
      {Array.from({ length: items }).map((_, index) => (
        <View key={index} style={[styles.listItem, { borderBottomColor: colors.border }]}>
          <SkeletonLoader width={48} height={48} borderRadius={24} />
          <View style={styles.listItemContent}>
            <SkeletonLoader width="70%" height={16} />
            <SkeletonLoader width="50%" height={12} style={{ marginTop: 4 }} />
          </View>
          <SkeletonLoader width={24} height={24} borderRadius={12} />
        </View>
      ))}
    </View>
  );
};

export const CardLoading: React.FC = () => {
  return <SkeletonCard />;
};

export const TextLoading: React.FC<{ lines?: number }> = ({ lines = 3 }) => {
  return <SkeletonText lines={lines} />;
};

// Empty states
interface EmptyStateProps {
  icon?: string;
  title: string;
  message: string;
  actionText?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'folder-open-outline',
  title,
  message,
  actionText,
  onAction,
  style,
}) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.emptyState, style]}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.surface }]}>
        <Ionicons name={icon as any} size={48} color={colors.textSecondary} />
      </View>
      
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        {title}
      </Text>
      
      <Text style={[styles.emptyMessage, { color: colors.textSecondary }]}>
        {message}
      </Text>
      
      {actionText && onAction && (
        <TouchableOpacity
          style={[styles.emptyAction, { backgroundColor: colors.primary }]}
          onPress={onAction}
        >
          <Text style={styles.emptyActionText}>{actionText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

// Error states
interface ErrorStateProps {
  title?: string;
  message: string;
  actionText?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  actionText = 'Try Again',
  onAction,
  style,
}) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.errorState, style]}>
      <View style={[styles.errorIcon, { backgroundColor: colors.error + '20' }]}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
      </View>
      
      <Text style={[styles.errorTitle, { color: colors.text }]}>
        {title}
      </Text>
      
      <Text style={[styles.errorMessage, { color: colors.textSecondary }]}>
        {message}
      </Text>
      
      {onAction && (
        <TouchableOpacity
          style={[styles.errorAction, { backgroundColor: colors.error }]}
          onPress={onAction}
        >
          <Ionicons name="refresh-outline" size={16} color="white" />
          <Text style={styles.errorActionText}>{actionText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  message: {
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 2,
    // Animation would be handled by Animated API in real implementation
  },
  pulse: {
    width: 40,
    height: 40,
    borderRadius: 20,
    // Animation would be handled by Animated API in real implementation
  },
  screenLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  screenLoadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  inlineLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  inlineLoadingText: {
    fontSize: 14,
    marginLeft: 8,
  },
  listLoading: {
    padding: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listItemContent: {
    flex: 1,
    marginLeft: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  emptyAction: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyActionText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  errorState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  errorIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  errorAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  errorActionText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});