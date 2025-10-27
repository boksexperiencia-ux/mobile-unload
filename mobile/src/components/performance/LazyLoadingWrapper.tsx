import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet, ViewStyle } from 'react-native';
import { InteractionManager } from 'react-native';

interface LazyLoadingWrapperProps {
  children: React.ReactNode;
  fallback?: React.ComponentType;
  delay?: number;
  priority?: 'low' | 'medium' | 'high';
  style?: ViewStyle;
  loadingText?: string;
  onLoadStart?: () => void;
  onLoadComplete?: () => void;
}

export const LazyLoadingWrapper: React.FC<LazyLoadingWrapperProps> = ({
  children,
  fallback: Fallback,
  delay = 0,
  priority = 'medium',
  style,
  loadingText = 'Loading...',
  onLoadStart,
  onLoadComplete,
}) => {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    onLoadStart?.();
    
    const loadContent = async () => {
      // Wait for interactions to complete for smooth loading
      await new Promise(resolve => {
        InteractionManager.runAfterInteractions(() => {
          resolve(void 0);
        });
      });

      // Apply delay based on priority
      const actualDelay = priority === 'high' ? delay : 
                         priority === 'medium' ? delay + 100 : 
                         delay + 200;

      if (actualDelay > 0) {
        await new Promise(resolve => setTimeout(resolve, actualDelay));
      }

      setIsLoaded(true);
      setIsLoading(false);
      onLoadComplete?.();
    };

    loadContent();
  }, [delay, priority, onLoadStart, onLoadComplete]);

  if (isLoading) {
    return Fallback ? (
      <Fallback />
    ) : (
      <View style={[styles.loadingContainer, style]}>
        <ActivityIndicator size="small" color="#8B5CF6" />
        <Text style={styles.loadingText}>{loadingText}</Text>
      </View>
    );
  }

  if (!isLoaded) {
    return null;
  }

  return <View style={style}>{children}</View>;
};

// Skeleton loading component
export const SkeletonLoader: React.FC<{
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}> = ({ width = '100%', height = 20, borderRadius = 4, style }) => {
  const opacity = React.useRef(new Animated.Value(0.3)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          backgroundColor: '#e2e8f0',
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

// Card skeleton
export const CardSkeleton: React.FC<{
  style?: ViewStyle;
}> = ({ style }) => (
  <View style={[styles.cardSkeleton, style]}>
    <SkeletonLoader width="60%" height={24} style={{ marginBottom: 12 }} />
    <SkeletonLoader width="100%" height={16} style={{ marginBottom: 8 }} />
    <SkeletonLoader width="80%" height={16} style={{ marginBottom: 8 }} />
    <SkeletonLoader width="40%" height={16} />
  </View>
);

// List item skeleton
export const ListItemSkeleton: React.FC<{
  style?: ViewStyle;
}> = ({ style }) => (
  <View style={[styles.listItemSkeleton, style]}>
    <SkeletonLoader width={50} height={50} borderRadius={25} />
    <View style={styles.listItemContent}>
      <SkeletonLoader width="70%" height={18} style={{ marginBottom: 8 }} />
      <SkeletonLoader width="50%" height={14} />
    </View>
  </View>
);

// Lazy loading hook
export const useLazyLoading = (
  delay: number = 0,
  priority: 'low' | 'medium' | 'high' = 'medium'
) => {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadContent = async () => {
      await new Promise(resolve => {
        InteractionManager.runAfterInteractions(() => {
          resolve(void 0);
        });
      });

      const actualDelay = priority === 'high' ? delay : 
                         priority === 'medium' ? delay + 100 : 
                         delay + 200;

      if (actualDelay > 0) {
        await new Promise(resolve => setTimeout(resolve, actualDelay));
      }

      setIsLoaded(true);
      setIsLoading(false);
    };

    loadContent();
  }, [delay, priority]);

  return { isLoaded, isLoading };
};

// Intersection observer for lazy loading
export const useIntersectionObserver = (
  threshold: number = 0.1,
  rootMargin: string = '50px'
) => {
  const [isVisible, setIsVisible] = React.useState(false);
  const [hasBeenVisible, setHasBeenVisible] = React.useState(false);
  const elementRef = React.useRef<View>(null);

  // Note: React Native doesn't have IntersectionObserver
  // This would need to be implemented with onLayout and scroll events
  // For now, we'll simulate visibility based on mount
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
      setHasBeenVisible(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return { elementRef, isVisible, hasBeenVisible };
};

// Lazy component with intersection observer
export const LazyComponent: React.FC<{
  children: React.ReactNode;
  fallback?: React.ComponentType;
  threshold?: number;
  rootMargin?: string;
  style?: ViewStyle;
}> = ({ 
  children, 
  fallback: Fallback, 
  threshold = 0.1, 
  rootMargin = '50px',
  style 
}) => {
  const { elementRef, isVisible, hasBeenVisible } = useIntersectionObserver(threshold, rootMargin);
  const { isLoaded } = useLazyLoading(0, 'medium');

  if (!hasBeenVisible) {
    return (
      <View ref={elementRef} style={style}>
        {Fallback ? <Fallback /> : <SkeletonLoader height={100} />}
      </View>
    );
  }

  if (!isLoaded) {
    return (
      <View style={style}>
        {Fallback ? <Fallback /> : <SkeletonLoader height={100} />}
      </View>
    );
  }

  return <View style={style}>{children}</View>;
};

const { Animated } = require('react-native');

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#6b7280',
  },
  cardSkeleton: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  listItemSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  listItemContent: {
    flex: 1,
    marginLeft: 12,
  },
});