import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import {
  MentalLoadCategory,
  MentalLoadEntry,
  QuickLogTemplate,
  StressLevel,
  CaptureMethod,
} from '../types/mentalLoad';

interface QuickCaptureProps {
  onCapture: (entry: Partial<MentalLoadEntry>) => void;
  templates: QuickLogTemplate[];
  isVisible: boolean;
  onClose: () => void;
  captureType: 'voice' | 'log' | 'counter';
}

const defaultTemplates: QuickLogTemplate[] = [
  {
    id: 'remembered',
    label: 'I just remembered...',
    icon: 'bookmark',
    category: 'remembering',
    defaultDescription: 'Something I need to remember',
  },
  {
    id: 'decided',
    label: 'I just decided...',
    icon: 'git-branch',
    category: 'deciding',
    defaultDescription: 'A decision I made',
  },
  {
    id: 'worried',
    label: "I'm worried about...",
    icon: 'warning',
    category: 'emotional',
    defaultDescription: 'Something causing worry',
    stressLevel: 3,
  },
  {
    id: 'planning',
    label: 'I need to plan...',
    icon: 'calendar',
    category: 'planning',
    defaultDescription: 'Something that needs planning',
  },
  {
    id: 'tracking',
    label: "I'm tracking...",
    icon: 'eye',
    category: 'monitoring',
    defaultDescription: 'Something I need to monitor',
  },
  {
    id: 'prevented',
    label: 'I prevented...',
    icon: 'shield-checkmark',
    category: 'preventing',
    defaultDescription: 'A problem I prevented',
  },
];

const categoryColors: Record<MentalLoadCategory, string> = {
  remembering: '#7BA7BC',
  deciding: '#C4745C',
  planning: '#9B8FC4',
  monitoring: '#7AB8A0',
  preventing: '#D4B896',
  emotional: '#C4A4A7',
  administrative: '#8B9DC3',
  maintenance: '#86AB89',
};

export const QuickCapture: React.FC<QuickCaptureProps> = ({
  onCapture,
  templates = defaultTemplates,
  isVisible,
  onClose,
  captureType,
}) => {
  const { t } = useTranslation();
  const [selectedTemplate, setSelectedTemplate] = useState<QuickLogTemplate | null>(null);
  const [description, setDescription] = useState('');
  const [stressLevel, setStressLevel] = useState<StressLevel | undefined>();
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [decisionCount, setDecisionCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<MentalLoadCategory>('deciding');
  const slideAnim = useState(new Animated.Value(300))[0];

  useEffect(() => {
    if (isVisible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 10,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please enable microphone access to use voice capture.',
        );
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );

      setRecording(recording);
      setIsRecording(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Update duration every second
      const interval = setInterval(async () => {
        const status = await recording.getStatusAsync();
        if (status.isRecording) {
          setRecordingDuration(Math.floor(status.durationMillis / 1000));
        }
      }, 1000);

      recording.setOnRecordingStatusUpdate((status: any) => {
        if (!status.isRecording) {
          clearInterval(interval);
        }
      });
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start recording. Please try again.');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Create voice entry
      const voiceEntry: Partial<MentalLoadEntry> = {
        category: 'remembering',
        description: `Voice note (${recordingDuration}s)`,
        captureMethod: 'voice',
        timestamp: new Date(),
        context: {
          timeOfDay: getTimeOfDay(),
          dayType: isWeekend() ? 'weekend' : 'weekday',
        },
      };

      onCapture(voiceEntry);
      setRecording(null);
      setRecordingDuration(0);
      onClose();
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to save recording. Please try again.');
    }
  };

  const handleTemplatePress = (template: QuickLogTemplate) => {
    setSelectedTemplate(template);
    setDescription(template.defaultDescription);
    setStressLevel(template.stressLevel);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleQuickLog = () => {
    if (!selectedTemplate) return;

    const entry: Partial<MentalLoadEntry> = {
      category: selectedTemplate.category,
      description: description || selectedTemplate.defaultDescription,
      captureMethod: 'quick',
      stressLevel,
      timestamp: new Date(),
      context: {
        timeOfDay: getTimeOfDay(),
        dayType: isWeekend() ? 'weekend' : 'weekday',
      },
    };

    onCapture(entry);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    resetForm();
    onClose();
  };

  const handleDecisionCounter = () => {
    const newCount = decisionCount + 1;
    setDecisionCount(newCount);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Auto-save every 5 decisions
    if (newCount % 5 === 0) {
      const entry: Partial<MentalLoadEntry> = {
        category: selectedCategory,
        description: `${newCount} decisions made`,
        captureMethod: 'counter',
        timestamp: new Date(),
        context: {
          timeOfDay: getTimeOfDay(),
          dayType: isWeekend() ? 'weekend' : 'weekday',
        },
      };
      onCapture(entry);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const resetForm = () => {
    setSelectedTemplate(null);
    setDescription('');
    setStressLevel(undefined);
    setDecisionCount(0);
  };

  const getTimeOfDay = (): 'early_morning' | 'morning' | 'afternoon' | 'evening' | 'night' => {
    const hour = new Date().getHours();
    if (hour < 6) return 'early_morning';
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    if (hour < 21) return 'evening';
    return 'night';
  };

  const isWeekend = () => {
    const day = new Date().getDay();
    return day === 0 || day === 6;
  };

  const renderVoiceCapture = () => (
    <View style={styles.voiceContainer}>
      <Text style={styles.title}>Voice Capture</Text>
      <Text style={styles.subtitle}>
        Tap and hold to record your mental load
      </Text>

      <TouchableOpacity
        style={[
          styles.recordButton,
          isRecording && styles.recordingActive,
        ]}
        onPressIn={startRecording}
        onPressOut={stopRecording}
      >
        <Ionicons
          name={isRecording ? 'mic' : 'mic-outline'}
          size={48}
          color={isRecording ? '#FF4444' : '#8B7AB8'}
        />
        {isRecording && (
          <Text style={styles.recordingDuration}>
            {Math.floor(recordingDuration / 60)}:
            {(recordingDuration % 60).toString().padStart(2, '0')}
          </Text>
        )}
      </TouchableOpacity>

      {isRecording && (
        <Animated.View
          style={[
            styles.recordingIndicator,
            {
              opacity: slideAnim.interpolate({
                inputRange: [0, 300],
                outputRange: [1, 0],
              }),
            },
          ]}
        >
          <View style={styles.recordingDot} />
          <Text style={styles.recordingText}>Recording...</Text>
        </Animated.View>
      )}
    </View>
  );

  const renderQuickLog = () => (
    <View style={styles.logContainer}>
      <Text style={styles.title}>Quick Log</Text>
      <Text style={styles.subtitle}>
        Tap a template to quickly log mental work
      </Text>

      <ScrollView style={styles.templateList} showsVerticalScrollIndicator={false}>
        {templates.map((template) => (
          <TouchableOpacity
            key={template.id}
            style={[
              styles.templateCard,
              selectedTemplate?.id === template.id && styles.templateSelected,
            ]}
            onPress={() => handleTemplatePress(template)}
          >
            <View
              style={[
                styles.templateIcon,
                { backgroundColor: categoryColors[template.category] + '20' },
              ]}
            >
              <Ionicons
                name={template.icon as any}
                size={24}
                color={categoryColors[template.category]}
              />
            </View>
            <Text style={styles.templateLabel}>{template.label}</Text>
            {selectedTemplate?.id === template.id && (
              <Ionicons name="checkmark-circle" size={20} color="#8B7AB8" />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {selectedTemplate && (
        <View style={styles.detailsSection}>
          <TextInput
            style={styles.input}
            placeholder="Add details (optional)"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View style={styles.stressSection}>
            <Text style={styles.stressLabel}>Stress Level (optional)</Text>
            <View style={styles.stressButtons}>
              {[1, 2, 3, 4, 5].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.stressButton,
                    stressLevel === level && styles.stressSelected,
                  ]}
                  onPress={() => setStressLevel(level as StressLevel)}
                >
                  <Text
                    style={[
                      styles.stressButtonText,
                      stressLevel === level && styles.stressSelectedText,
                    ]}
                  >
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleQuickLog}>
            <Text style={styles.saveButtonText}>Save Entry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderDecisionCounter = () => (
    <View style={styles.counterContainer}>
      <Text style={styles.title}>Decision Counter</Text>
      <Text style={styles.subtitle}>
        Tap each time you make a decision
      </Text>

      <View style={styles.categorySelector}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {Object.keys(categoryColors).map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                selectedCategory === cat && styles.categoryChipSelected,
              ]}
              onPress={() => setSelectedCategory(cat as MentalLoadCategory)}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  selectedCategory === cat && styles.categoryChipSelectedText,
                ]}
              >
                {t(`mentalLoad.categories.${cat}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <TouchableOpacity
        style={styles.counterButton}
        onPress={handleDecisionCounter}
      >
        <Text style={styles.counterNumber}>{decisionCount}</Text>
        <Text style={styles.counterLabel}>Decisions Today</Text>
        <View style={styles.counterTapArea}>
          <Ionicons name="add-circle" size={48} color="#8B7AB8" />
          <Text style={styles.counterTapText}>Tap to Count</Text>
        </View>
      </TouchableOpacity>

      {decisionCount > 0 && (
        <TouchableOpacity
          style={styles.saveCountButton}
          onPress={() => {
            const entry: Partial<MentalLoadEntry> = {
              category: selectedCategory,
              description: `${decisionCount} decisions in ${t(`mentalLoad.categories.${selectedCategory}`)}`,
              captureMethod: 'counter',
              timestamp: new Date(),
              context: {
                timeOfDay: getTimeOfDay(),
                dayType: isWeekend() ? 'weekend' : 'weekday',
              },
            };
            onCapture(entry);
            setDecisionCount(0);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onClose();
          }}
        >
          <Text style={styles.saveCountButtonText}>Save & Close</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.modalContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          style={[
            styles.modalContent,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {captureType === 'voice' && renderVoiceCapture()}
          {captureType === 'log' && renderQuickLog()}
          {captureType === 'counter' && renderDecisionCounter()}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 34,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  voiceContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  recordButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 32,
  },
  recordingActive: {
    backgroundColor: '#FEE2E2',
  },
  recordingDuration: {
    fontSize: 14,
    color: '#FF4444',
    marginTop: 8,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4444',
    marginRight: 8,
  },
  recordingText: {
    fontSize: 14,
    color: '#FF4444',
  },
  logContainer: {
    paddingVertical: 20,
  },
  templateList: {
    maxHeight: 200,
  },
  templateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 8,
  },
  templateSelected: {
    backgroundColor: '#F3EFFF',
    borderColor: '#8B7AB8',
    borderWidth: 1,
  },
  templateIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  templateLabel: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
  },
  detailsSection: {
    marginTop: 16,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    minHeight: 60,
    fontSize: 14,
    color: '#1F2937',
  },
  stressSection: {
    marginTop: 16,
  },
  stressLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  stressButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stressButton: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 4,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    alignItems: 'center',
  },
  stressSelected: {
    backgroundColor: '#8B7AB8',
  },
  stressButtonText: {
    fontSize: 14,
    color: '#6B7280',
  },
  stressSelectedText: {
    color: 'white',
  },
  saveButton: {
    backgroundColor: '#8B7AB8',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  counterContainer: {
    paddingVertical: 20,
  },
  categorySelector: {
    marginBottom: 24,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: '#8B7AB8',
  },
  categoryChipText: {
    fontSize: 12,
    color: '#6B7280',
  },
  categoryChipSelectedText: {
    color: 'white',
  },
  counterButton: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
  },
  counterNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#8B7AB8',
  },
  counterLabel: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
  },
  counterTapArea: {
    alignItems: 'center',
  },
  counterTapText: {
    fontSize: 14,
    color: '#8B7AB8',
    marginTop: 8,
  },
  saveCountButton: {
    backgroundColor: '#8B7AB8',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  saveCountButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});