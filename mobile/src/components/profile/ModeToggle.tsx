/**
 * ModeToggle Component
 *
 * Allows users to switch between Pro and Play modes with visual previews.
 * Shows the different visual styles and confirms mode changes on first use.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useI18n } from '@/i18n/hooks';
import { proTheme } from '@/config/themes/proTheme';
import { playTheme } from '@/config/themes/playTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PREVIEW_WIDTH = (SCREEN_WIDTH - 64) / 2;

export interface ModeToggleProps {
  currentMode: 'pro' | 'play';
  onModeChange: (mode: 'pro' | 'play') => void;
  showPreview?: boolean;
  compact?: boolean;
}

export const ModeToggle: React.FC<ModeToggleProps> = ({
  currentMode,
  onModeChange,
  showPreview = true,
  compact = false,
}) => {
  const { t } = useI18n();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingMode, setPendingMode] = useState<'pro' | 'play' | null>(null);

  const handleModeToggle = (newMode: 'pro' | 'play') => {
    if (newMode === currentMode) return;

    // Show confirmation modal for first change
    setPendingMode(newMode);
    setShowConfirmModal(true);
  };

  const confirmModeChange = () => {
    if (pendingMode) {
      onModeChange(pendingMode);
      setPendingMode(null);
    }
    setShowConfirmModal(false);
  };

  const cancelModeChange = () => {
    setPendingMode(null);
    setShowConfirmModal(false);
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Text style={styles.compactLabel}>{t('profile:mode.label', 'Display Mode')}</Text>
        <View style={styles.compactToggleContainer}>
          <Text style={[styles.compactModeText, currentMode === 'pro' && styles.activeModeText]}>
            {t('profile:mode.pro', 'Pro')}
          </Text>
          <Switch
            value={currentMode === 'play'}
            onValueChange={(value) => handleModeToggle(value ? 'play' : 'pro')}
            trackColor={{ false: proTheme.colors.primary, true: playTheme.colors.primary }}
            thumbColor="#FFFFFF"
          />
          <Text style={[styles.compactModeText, currentMode === 'play' && styles.activeModeText]}>
            {t('profile:mode.play', 'Play')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('profile:mode.chooseMode', 'Choose Your Mode')}</Text>
      <Text style={styles.subtitle}>
        {t('profile:mode.subtitle', 'Select the experience that works best for you')}
      </Text>

      {showPreview && (
        <View style={styles.previewContainer}>
          {/* Pro Mode Preview */}
          <TouchableOpacity
            style={[
              styles.previewCard,
              currentMode === 'pro' && styles.activePreviewCard,
            ]}
            onPress={() => handleModeToggle('pro')}
            activeOpacity={0.7}
          >
            <View style={[styles.previewContent, { backgroundColor: proTheme.colors.surface }]}>
              <View style={[styles.previewHeader, { backgroundColor: proTheme.colors.primary }]}>
                <Text style={styles.previewHeaderText}>PRO</Text>
              </View>

              <View style={styles.previewBody}>
                <Text style={[styles.previewFeature, { color: proTheme.colors.textPrimary }]}>
                  ✓ {t('profile:mode.pro.clean', 'Clean & Minimal')}
                </Text>
                <Text style={[styles.previewFeature, { color: proTheme.colors.textPrimary }]}>
                  ✓ {t('profile:mode.pro.efficient', 'Efficient Layout')}
                </Text>
                <Text style={[styles.previewFeature, { color: proTheme.colors.textPrimary }]}>
                  ✓ {t('profile:mode.pro.stats', 'Stats-Focused')}
                </Text>
                <Text style={[styles.previewFeature, { color: proTheme.colors.textPrimary }]}>
                  ✓ {t('profile:mode.pro.fast', 'Fast & Direct')}
                </Text>
              </View>

              <View style={[styles.previewFooter, { borderTopColor: proTheme.colors.border }]}>
                <View style={[styles.previewButton, { backgroundColor: proTheme.colors.primary }]}>
                  <Text style={styles.previewButtonText}>
                    {t('profile:mode.preview', 'Preview')}
                  </Text>
                </View>
              </View>
            </View>

            {currentMode === 'pro' && (
              <View style={[styles.activeIndicator, { backgroundColor: proTheme.colors.success }]}>
                <Text style={styles.activeIndicatorText}>✓</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Play Mode Preview */}
          <TouchableOpacity
            style={[
              styles.previewCard,
              currentMode === 'play' && styles.activePreviewCard,
            ]}
            onPress={() => handleModeToggle('play')}
            activeOpacity={0.7}
          >
            <View style={[styles.previewContent, { backgroundColor: playTheme.colors.surface }]}>
              <View style={[styles.previewHeader, { backgroundColor: playTheme.colors.primary }]}>
                <Text style={styles.previewHeaderText}>PLAY</Text>
              </View>

              <View style={styles.previewBody}>
                <Text style={[styles.previewFeature, { color: playTheme.colors.textPrimary }]}>
                  ✨ {t('profile:mode.play.colorful', 'Colorful & Fun')}
                </Text>
                <Text style={[styles.previewFeature, { color: playTheme.colors.textPrimary }]}>
                  ✨ {t('profile:mode.play.animated', 'Animated')}
                </Text>
                <Text style={[styles.previewFeature, { color: playTheme.colors.textPrimary }]}>
                  ✨ {t('profile:mode.play.engaging', 'Engaging')}
                </Text>
                <Text style={[styles.previewFeature, { color: playTheme.colors.textPrimary }]}>
                  ✨ {t('profile:mode.play.motivating', 'Motivating')}
                </Text>
              </View>

              <View style={[styles.previewFooter, { borderTopColor: playTheme.colors.border }]}>
                <View style={[styles.previewButton, { backgroundColor: playTheme.colors.primary }]}>
                  <Text style={styles.previewButtonText}>
                    {t('profile:mode.preview', 'Preview')}
                  </Text>
                </View>
              </View>
            </View>

            {currentMode === 'play' && (
              <View style={[styles.activeIndicator, { backgroundColor: playTheme.colors.success }]}>
                <Text style={styles.activeIndicatorText}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Toggle Switch */}
      <View style={styles.toggleContainer}>
        <View style={styles.toggleWrapper}>
          <Text
            style={[
              styles.toggleLabel,
              currentMode === 'pro' && styles.activeToggleLabel,
            ]}
          >
            {t('profile:mode.pro', 'Pro')}
          </Text>
          <Switch
            value={currentMode === 'play'}
            onValueChange={(value) => handleModeToggle(value ? 'play' : 'pro')}
            trackColor={{ false: proTheme.colors.primary, true: playTheme.colors.primary }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={proTheme.colors.border}
          />
          <Text
            style={[
              styles.toggleLabel,
              currentMode === 'play' && styles.activeToggleLabel,
            ]}
          >
            {t('profile:mode.play', 'Play')}
          </Text>
        </View>
      </View>

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={cancelModeChange}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {t('profile:mode.confirmTitle', 'Change Display Mode?')}
            </Text>
            <Text style={styles.modalMessage}>
              {pendingMode === 'pro'
                ? t(
                    'profile:mode.confirmPro',
                    'Pro mode provides a clean, efficient interface optimized for quick access to information.'
                  )
                : t(
                    'profile:mode.confirmPlay',
                    'Play mode offers a colorful, animated experience designed to be engaging and fun.'
                  )}
            </Text>
            <Text style={styles.modalNote}>
              {t('profile:mode.confirmNote', 'You can change this anytime in Settings.')}
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={cancelModeChange}
              >
                <Text style={styles.cancelButtonText}>{t('common:buttons.cancel', 'Cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.confirmButton,
                  {
                    backgroundColor:
                      pendingMode === 'pro' ? proTheme.colors.primary : playTheme.colors.primary,
                  },
                ]}
                onPress={confirmModeChange}
              >
                <Text style={styles.confirmButtonText}>
                  {t('common:buttons.confirm', 'Confirm')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  previewContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 16,
  },
  previewCard: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activePreviewCard: {
    borderColor: '#10B981',
  },
  previewContent: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  previewHeader: {
    padding: 12,
    alignItems: 'center',
  },
  previewHeaderText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  previewBody: {
    padding: 16,
    minHeight: 140,
  },
  previewFeature: {
    fontSize: 13,
    marginBottom: 8,
    lineHeight: 18,
  },
  previewFooter: {
    padding: 12,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  previewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  previewButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  activeIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIndicatorText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  toggleContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  toggleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6B7280',
  },
  activeToggleLabel: {
    color: '#1F2937',
    fontWeight: '700',
  },

  // Compact mode styles
  compactContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  compactLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
  },
  compactToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  compactModeText: {
    fontSize: 14,
    color: '#6B7280',
  },
  activeModeText: {
    fontWeight: '600',
    color: '#1F2937',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalNote: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    marginBottom: 24,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4B5563',
  },
  confirmButton: {
    // backgroundColor set dynamically
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
