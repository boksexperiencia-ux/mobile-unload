/**
 * Development Menu Component
 *
 * Provides a debug menu for testing different user scenarios.
 * Accessible by shaking the device in development mode.
 */

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  DeviceEventEmitter,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { selectCurrentUser } from '@/features/auth/store/authSlice';
import {
  injectMockData,
  clearMockData,
  switchScenario,
  getCurrentScenario,
  TEST_SCENARIOS,
  type TestScenario,
} from '@/utils/devTools/injectMockData';

interface DevMenuProps {
  visible: boolean;
  onClose: () => void;
}

export function DevMenu({ visible, onClose }: DevMenuProps) {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const currentScenario = getCurrentScenario(currentUser?.id);

  const handleScenarioSelect = (scenario: TestScenario) => {
    switchScenario(dispatch, scenario);
    onClose();
  };

  const handleClearData = () => {
    clearMockData(dispatch);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>🛠️ Dev Menu</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Current Status */}
          <View style={styles.statusSection}>
            <Text style={styles.sectionTitle}>Current Status</Text>
            {currentUser ? (
              <View style={styles.statusCard}>
                <Text style={styles.statusText}>
                  👤 {currentUser.name} ({currentUser.role})
                </Text>
                <Text style={styles.statusText}>
                  📊 Level {currentUser.level} • {currentUser.xp} XP
                </Text>
                <Text style={styles.statusText}>
                  🎫 {currentUser.tickets} tickets
                </Text>
                <Text style={styles.statusText}>
                  ✅ Profile: {currentUser.profileCompletionPercentage}% complete
                </Text>
                {currentScenario && (
                  <Text style={styles.scenarioBadge}>
                    Scenario: {TEST_SCENARIOS[currentScenario].name}
                  </Text>
                )}
              </View>
            ) : (
              <Text style={styles.noUserText}>No user logged in</Text>
            )}
          </View>

          {/* Test Scenarios */}
          <ScrollView style={styles.scenariosSection}>
            <Text style={styles.sectionTitle}>Test Scenarios</Text>
            {(Object.keys(TEST_SCENARIOS) as TestScenario[]).map((scenarioKey) => {
              const scenario = TEST_SCENARIOS[scenarioKey];
              const isActive = scenarioKey === currentScenario;

              return (
                <TouchableOpacity
                  key={scenarioKey}
                  style={[
                    styles.scenarioCard,
                    isActive && styles.scenarioCardActive,
                  ]}
                  onPress={() => handleScenarioSelect(scenarioKey)}
                >
                  <View style={styles.scenarioHeader}>
                    <Text style={styles.scenarioName}>{scenario.name}</Text>
                    {isActive && <Text style={styles.activeBadge}>ACTIVE</Text>}
                  </View>
                  <Text style={styles.scenarioDescription}>
                    {scenario.description}
                  </Text>
                  <View style={styles.scenarioStats}>
                    <Text style={styles.scenarioStat}>
                      Level {scenario.user.level}
                    </Text>
                    <Text style={styles.scenarioStat}>
                      {scenario.user.profileCompletionPercentage}% Complete
                    </Text>
                    <Text style={styles.scenarioStat}>
                      {scenario.user.role}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Actions */}
          <View style={styles.actionsSection}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearData}
            >
              <Text style={styles.clearButtonText}>🗑️ Clear All Data</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/**
 * DevMenu Container with floating button
 */
export function DevMenuContainer() {
  const [visible, setVisible] = useState(false);

  if (!__DEV__) return null;

  return (
    <>
      <DevMenu visible={visible} onClose={() => setVisible(false)} />

      {/* Floating debug button - tap to open dev menu */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => setVisible(true)}
      >
        <Text style={styles.floatingButtonText}>🛠️</Text>
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    width: '100%',
    maxHeight: '90%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statusSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statusCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 6,
  },
  scenarioBadge: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    backgroundColor: '#10b98120',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  noUserText: {
    color: '#666',
    fontSize: 14,
    fontStyle: 'italic',
  },
  scenariosSection: {
    padding: 20,
  },
  scenarioCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  scenarioCardActive: {
    borderColor: '#10b981',
    backgroundColor: '#10b98110',
  },
  scenarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scenarioName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  activeBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#10b981',
    backgroundColor: '#10b98130',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  scenarioDescription: {
    fontSize: 13,
    color: '#999',
    marginBottom: 12,
    lineHeight: 18,
  },
  scenarioStats: {
    flexDirection: 'row',
    gap: 12,
  },
  scenarioStat: {
    fontSize: 11,
    color: '#666',
    backgroundColor: '#333',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  actionsSection: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  clearButton: {
    backgroundColor: '#ef4444',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  floatingButtonText: {
    fontSize: 24,
  },
});
