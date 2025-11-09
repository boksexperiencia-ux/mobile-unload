import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error to crash reporting service
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ErrorFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          onRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error: Error | null;
  errorInfo: ErrorInfo | null;
  onRetry: () => void;
}

const ErrorFallback: React.FC<ErrorFallbackProps> = ({
  error,
  errorInfo,
  onRetry,
}) => {
  const { t } = useI18n();
  const isDevelopment = __DEV__;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="warning-outline" size={64} color="#EF4444" />
        </View>

        <Text style={styles.title}>
          {t('common:errors.boundary.title', 'Oops! Something went wrong')}
        </Text>
        
        <Text style={styles.message}>
          {t('common:errors.boundary.message', "We encountered an unexpected error. Don't worry, your data is safe.")}
        </Text>

        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Ionicons name="refresh-outline" size={20} color="white" />
          <Text style={styles.retryButtonText}>
            {t('common:errors.boundary.tryAgain', 'Try Again')}
          </Text>
        </TouchableOpacity>

        {isDevelopment && error && (
          <ScrollView style={styles.errorDetails} showsVerticalScrollIndicator={false}>
            <Text style={styles.errorTitle}>
              {t('common:errors.boundary.errorDetails', 'Error Details (Development Only)')}
            </Text>
            
            <View style={styles.errorSection}>
              <Text style={styles.errorSectionTitle}>
                {t('common:errors.boundary.errorMessage', 'Error Message:')}
              </Text>
              <Text style={styles.errorText}>{error.message}</Text>
            </View>

            <View style={styles.errorSection}>
              <Text style={styles.errorSectionTitle}>
                {t('common:errors.boundary.stackTrace', 'Stack Trace:')}
              </Text>
              <Text style={styles.errorText}>{error.stack}</Text>
            </View>

            {errorInfo && (
              <View style={styles.errorSection}>
                <Text style={styles.errorSectionTitle}>
                  {t('common:errors.boundary.componentStack', 'Component Stack:')}
                </Text>
                <Text style={styles.errorText}>{errorInfo.componentStack}</Text>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
};

// Specific error boundaries for different parts of the app
export const ScreenErrorBoundary: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { t } = useI18n();
  
  return (
    <ErrorBoundary
      fallback={
        <View style={styles.screenError}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.screenErrorTitle}>
            {t('common:errors.boundary.screenError', 'Screen Error')}
          </Text>
          <Text style={styles.screenErrorMessage}>
            {t('common:errors.boundary.screenErrorMessage', 'This screen encountered an error. Please go back and try again.')}
          </Text>
        </View>
      }
    >
      {children}
    </ErrorBoundary>
  );
};

export const ComponentErrorBoundary: React.FC<{ 
  children: ReactNode;
  componentName?: string;
}> = ({ children, componentName = 'Component' }) => {
  const { t } = useI18n();
  
  return (
    <ErrorBoundary
      fallback={
        <View style={styles.componentError}>
          <Ionicons name="construct-outline" size={24} color="#F59E0B" />
          <Text style={styles.componentErrorText}>
            {t('common:errors.boundary.componentFailedToLoad', '{{componentName}} failed to load', { componentName })}
          </Text>
        </View>
      }
    >
      {children}
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    maxWidth: 400,
    width: '100%',
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 24,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  errorDetails: {
    width: '100%',
    maxHeight: 300,
    backgroundColor: '#1F2937',
    borderRadius: 8,
    padding: 16,
  },
  errorTitle: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  errorSection: {
    marginBottom: 16,
  },
  errorSectionTitle: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorText: {
    color: '#D1D5DB',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 16,
  },
  screenError: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#F9FAFB',
  },
  screenErrorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  screenErrorMessage: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  componentError: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  componentErrorText: {
    fontSize: 14,
    color: '#92400E',
    marginLeft: 8,
    fontWeight: '500',
  },
});