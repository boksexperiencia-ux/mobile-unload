import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
  children?: React.ReactNode;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
  children,
}) => {
  const { colors } = useTheme();
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [animatedValue]);

  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.border, colors.surface],
  });

  if (children) {
    return (
      <View style={style}>
        {children}
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: typeof width === 'string' ? (width as any) : width,
          height,
          borderRadius,
          backgroundColor,
        },
        style,
      ]}
    />
  );
};

// Predefined skeleton components
export const SkeletonText: React.FC<{ lines?: number; width?: string }> = ({
  lines = 1,
  width = '100%',
}) => (
  <View>
    {Array.from({ length: lines }).map((_, index) => (
      <SkeletonLoader
        key={index}
        width={index === lines - 1 ? '70%' : width}
        height={16}
        style={{ marginBottom: index < lines - 1 ? 8 : 0 }}
      />
    ))}
  </View>
);

export const SkeletonCard: React.FC = () => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        <SkeletonLoader width={40} height={40} borderRadius={20} />
        <View style={styles.cardHeaderText}>
          <SkeletonLoader width="60%" height={16} />
          <SkeletonLoader width="40%" height={12} style={{ marginTop: 4 }} />
        </View>
      </View>
      <SkeletonText lines={2} />
      <View style={styles.cardFooter}>
        <SkeletonLoader width={80} height={32} borderRadius={16} />
        <SkeletonLoader width={60} height={32} borderRadius={16} />
      </View>
    </View>
  );
};

export const SkeletonList: React.FC<{ items?: number }> = ({ items = 5 }) => (
  <View>
    {Array.from({ length: items }).map((_, index) => (
      <SkeletonListItem key={index} />
    ))}
  </View>
);

export const SkeletonListItem: React.FC = () => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.listItem, { borderBottomColor: colors.border }]}>
      <SkeletonLoader width={48} height={48} borderRadius={24} />
      <View style={styles.listItemContent}>
        <SkeletonLoader width="70%" height={16} />
        <SkeletonLoader width="50%" height={12} style={{ marginTop: 4 }} />
      </View>
      <SkeletonLoader width={24} height={24} borderRadius={12} />
    </View>
  );
};

export const SkeletonDashboard: React.FC = () => (
  <View style={styles.dashboard}>
    <SkeletonLoader width="60%" height={24} style={{ marginBottom: 16 }} />
    <View style={styles.statsRow}>
      <SkeletonLoader width="30%" height={80} borderRadius={12} />
      <SkeletonLoader width="30%" height={80} borderRadius={12} />
      <SkeletonLoader width="30%" height={80} borderRadius={12} />
    </View>
    <SkeletonLoader width="100%" height={200} borderRadius={12} style={{ marginVertical: 16 }} />
    <SkeletonList items={3} />
  </View>
);

const styles = StyleSheet.create({
  skeleton: {
    overflow: 'hidden',
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardHeaderText: {
    flex: 1,
    marginLeft: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listItemContent: {
    flex: 1,
    marginLeft: 12,
  },
  dashboard: {
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});