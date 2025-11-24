import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Modal,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface QuickCaptureBarProps {
  onClose: () => void;
  onNavigate?: (screen: string, params?: any) => void;
}

/**
 * QUICK CAPTURE BAR
 *
 * Design Philosophy:
 * - One-tap capture for frequent mental load items
 * - Voice-first when possible
 * - Smart defaults based on time of day
 * - No complex forms - single action capture
 */
export const QuickCaptureBar: React.FC<QuickCaptureBarProps> = ({ onClose, onNavigate }) => {
  const insets = useSafeAreaInsets();
  const [captureMode, setCaptureMode] = useState<'quick' | 'voice' | 'photo' | 'text'>('quick');
  const [textValue, setTextValue] = useState('');
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  }, []);

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: SCREEN_HEIGHT,
      duration: 250,
      useNativeDriver: true,
    }).start(() => onClose());
  };

  const quickActions = [
    {
      id: 'grocery',
      icon: 'cart-outline',
      label: 'Add to Grocery',
      color: '#10B981',
      action: () => {
        setCaptureMode('text');
        // Pre-populate for grocery context
      },
    },
    {
      id: 'reminder',
      icon: 'alarm-outline',
      label: 'Quick Reminder',
      color: '#3B82F6',
      action: () => {
        setCaptureMode('text');
      },
    },
    {
      id: 'task',
      icon: 'checkbox-outline',
      label: 'Add Task',
      color: '#F59E0B',
      action: () => {
        setCaptureMode('text');
      },
    },
    {
      id: 'appointment',
      icon: 'calendar-outline',
      label: 'Add to Calendar',
      color: '#8B5CF6',
      action: () => {
        onNavigate?.('/create-event');
        handleClose();
      },
    },
    {
      id: 'meal',
      icon: 'restaurant-outline',
      label: 'Meal Idea',
      color: '#EC4899',
      action: () => {
        setCaptureMode('text');
      },
    },
    {
      id: 'photo',
      icon: 'camera-outline',
      label: 'Capture Photo',
      color: '#6B7280',
      action: () => {
        setCaptureMode('photo');
      },
    },
  ];

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.overlayTouch} onPress={handleClose} />

        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ translateY: slideAnim }],
              paddingBottom: insets.bottom || 20,
            },
          ]}
        >
          {/* Handle Bar */}
          <View style={styles.handleBar} />

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Quick Capture</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {captureMode === 'quick' ? (
            <>
              {/* Voice Capture - Primary Action */}
              <TouchableOpacity style={styles.voiceButton} onPress={() => setCaptureMode('voice')}>
                <View style={styles.voiceIconContainer}>
                  <Ionicons name="mic" size={28} color="#FFFFFF" />
                </View>
                <View style={styles.voiceContent}>
                  <Text style={styles.voiceTitle}>Tap to speak</Text>
                  <Text style={styles.voiceSubtitle}>
                    "Add milk to grocery list" • "Remind me to call dentist"
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Quick Actions Grid */}
              <View style={styles.actionsGrid}>
                {quickActions.map((action) => (
                  <TouchableOpacity
                    key={action.id}
                    style={styles.actionButton}
                    onPress={action.action}
                  >
                    <View style={[styles.actionIcon, { backgroundColor: `${action.color}15` }]}>
                      <Ionicons name={action.icon as any} size={24} color={action.color} />
                    </View>
                    <Text style={styles.actionLabel}>{action.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : captureMode === 'text' ? (
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.textInputContainer}
            >
              <TextInput
                style={styles.textInput}
                placeholder="Type or paste here..."
                placeholderTextColor="#9CA3AF"
                value={textValue}
                onChangeText={setTextValue}
                autoFocus
                multiline
                maxLength={200}
              />
              <View style={styles.textActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setCaptureMode('quick');
                    setTextValue('');
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveButton, !textValue && styles.saveButtonDisabled]}
                  disabled={!textValue}
                  onPress={() => {
                    // Process the capture
                    handleClose();
                  }}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          ) : captureMode === 'voice' ? (
            <View style={styles.voiceRecordingContainer}>
              <View style={styles.voiceWave}>
                <View style={styles.voiceWavePulse} />
                <Ionicons name="mic" size={32} color="#FFFFFF" />
              </View>
              <Text style={styles.voiceRecordingText}>Listening...</Text>
              <Text style={styles.voiceRecordingHint}>
                Say something like "Add eggs to grocery list"
              </Text>
              <TouchableOpacity
                style={styles.voiceStopButton}
                onPress={() => setCaptureMode('quick')}
              >
                <Text style={styles.voiceStopText}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  overlayTouch: {
    flex: 1,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    maxHeight: SCREEN_HEIGHT * 0.7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  closeButton: {
    padding: 4,
  },
  voiceButton: {
    backgroundColor: '#7C3AED',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  voiceIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  voiceContent: {
    flex: 1,
  },
  voiceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  voiceSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '31%',
    alignItems: 'center',
    marginBottom: 20,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    color: '#4B5563',
    textAlign: 'center',
  },
  textInputContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F2937',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  textActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  saveButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    backgroundColor: '#7C3AED',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  voiceRecordingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  voiceWave: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  voiceWavePulse: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#7C3AED',
    opacity: 0.3,
  },
  voiceRecordingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  voiceRecordingHint: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  voiceStopButton: {
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 20,
    backgroundColor: '#EF4444',
  },
  voiceStopText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});