import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useOfflineSync } from '../../hooks/useOfflineSync';

interface OfflineIndicatorProps {
  style?: any;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ style }) => {
  const { isOnline, isSyncing, status } = useOfflineSync();
  const [fadeAnim] = React.useState(new Animated.Value(0));

  const pendingActions = status.pendingActions;

  React.useEffect(() => {
    if (!isOnline || isSyncing || pendingActions > 0) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isOnline, isSyncing, pendingActions, fadeAnim]);

  const getStatusText = () => {
    if (!isOnline) {
      return `Offline${pendingActions > 0 ? ` • ${pendingActions} pending` : ''}`;
    }
    if (isSyncing) {
      return 'Syncing...';
    }
    if (pendingActions > 0) {
      return `${pendingActions} actions pending`;
    }
    return '';
  };

  const getStatusColor = () => {
    if (!isOnline) return '#ff6b6b';
    if (isSyncing) return '#4ecdc4';
    if (pendingActions > 0) return '#ffa726';
    return '#4caf50';
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim, backgroundColor: getStatusColor() },
        style,
      ]}
    >
      <Text style={styles.text}>{getStatusText()}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'center',
    marginVertical: 4,
  },
  text: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});