/**
 * Feature Flag Debug Panel
 *
 * Development-only UI for toggling feature flags.
 * This component should only be visible in __DEV__ mode.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  StyleSheet,
  TouchableOpacity,
  Modal,
  SafeAreaView,
} from 'react-native';
import { useFeatureFlagContext } from '@/contexts/FeatureFlagContext';
import {
  FeatureFlag,
  FEATURE_FLAG_METADATA,
} from '@/config/featureFlags';

/**
 * Feature Flag Debug Panel Component
 *
 * Only renders in development mode (__DEV__)
 */
export const FeatureFlagDebugPanel: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { flags, toggleFeature, resetFeatureFlags } = useFeatureFlagContext();

  // Only show in development mode
  if (!__DEV__) {
    return null;
  }

  const handleReset = async () => {
    await resetFeatureFlags();
  };

  // Group flags by category
  const flagsByCategory = Object.entries(flags).reduce(
    (acc, [flag, enabled]) => {
      const metadata = FEATURE_FLAG_METADATA[flag as FeatureFlag];
      if (!acc[metadata.category]) {
        acc[metadata.category] = [];
      }
      acc[metadata.category].push({
        flag: flag as FeatureFlag,
        enabled,
        metadata,
      });
      return acc;
    },
    {} as Record<
      string,
      Array<{
        flag: FeatureFlag;
        enabled: boolean;
        metadata: (typeof FEATURE_FLAG_METADATA)[FeatureFlag];
      }>
    >
  );

  return (
    <>
      {/* Floating Button to Open Panel */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => setIsVisible(true)}
        accessibilityLabel="Open Feature Flag Debug Panel"
      >
        <Text style={styles.floatingButtonText}>🚩</Text>
      </TouchableOpacity>

      {/* Debug Panel Modal */}
      <Modal
        visible={isVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsVisible(false)}
      >
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Feature Flags (Dev Only)</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {Object.entries(flagsByCategory).map(([category, categoryFlags]) => (
              <View key={category} style={styles.categorySection}>
                <Text style={styles.categoryTitle}>
                  {category.toUpperCase()}
                </Text>

                {categoryFlags.map(({ flag, enabled, metadata }) => (
                  <View key={flag} style={styles.flagItem}>
                    <View style={styles.flagInfo}>
                      <Text style={styles.flagName}>{metadata.name}</Text>
                      <Text style={styles.flagDescription}>
                        {metadata.description}
                      </Text>
                    </View>
                    <Switch
                      value={enabled}
                      onValueChange={() => toggleFeature(flag)}
                      accessibilityLabel={`Toggle ${metadata.name}`}
                    />
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={handleReset}
            >
              <Text style={styles.resetButtonText}>Reset to Defaults</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    zIndex: 9999,
  },
  floatingButtonText: {
    fontSize: 24,
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  closeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  closeButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: '#F5F5F5',
  },
  flagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  flagInfo: {
    flex: 1,
    marginRight: 12,
  },
  flagName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  flagDescription: {
    fontSize: 13,
    color: '#666',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  resetButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
