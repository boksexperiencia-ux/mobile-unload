import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';

const { width: screenWidth } = Dimensions.get('window');

interface FeatureCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  benefits: string[];
  estimatedTime: number;
}

const features: FeatureCard[] = [
  {
    id: 'missions',
    title: 'Family Missions',
    description: 'Turn everyday tasks into engaging adventures that motivate your family',
    icon: 'checkmark-circle-outline',
    color: '#10B981',
    benefits: [
      'Gamify chores and responsibilities',
      'Earn XP and rewards for completion',
      'Build good habits together',
      'Track progress and celebrate success',
    ],
    estimatedTime: 3,
  },
  {
    id: 'budget',
    title: 'Smart Budget Management',
    description: 'Track expenses, set goals, and teach financial responsibility',
    icon: 'wallet-outline',
    color: '#3B82F6',
    benefits: [
      'Track family expenses easily',
      'Set and achieve savings goals',
      'AI-powered spending insights',
      'Teach kids about money',
    ],
    estimatedTime: 4,
  },
  {
    id: 'calendar',
    title: 'Family Calendar',
    description: 'Keep everyone synchronized with shared schedules and events',
    icon: 'calendar-outline',
    color: '#8B5CF6',
    benefits: [
      'Shared family scheduling',
      'Event reminders and notifications',
      'Google Calendar integration',
      'Never miss important dates',
    ],
    estimatedTime: 3,
  },
  {
    id: 'chat',
    title: 'Family Communication',
    description: 'Stay connected with real-time messaging and file sharing',
    icon: 'chatbubbles-outline',
    color: '#F59E0B',
    benefits: [
      'Real-time family messaging',
      'Topic-based chat channels',
      'Share photos and files',
      'Coordinate activities easily',
    ],
    estimatedTime: 2,
  },
];

interface FeatureDiscoveryTourProps {
  onFeatureSelect: (featureId: string) => void;
  onSkipAll: () => void;
  onComplete: () => void;
}

export const FeatureDiscoveryTour: React.FC<FeatureDiscoveryTourProps> = ({
  onFeatureSelect,
  onSkipAll,
  onComplete,
}) => {
  const { colors } = useTheme();
  const [selectedFeatures, setSelectedFeatures] = useState<Set<string>>(new Set());

  const handleFeatureToggle = (featureId: string) => {
    const newSelected = new Set(selectedFeatures);
    if (newSelected.has(featureId)) {
      newSelected.delete(featureId);
    } else {
      newSelected.add(featureId);
    }
    setSelectedFeatures(newSelected);
  };

  const handleStartTours = () => {
    if (selectedFeatures.size === 0) {
      onComplete();
      return;
    }

    // Start tours for selected features
    const firstFeature = Array.from(selectedFeatures)[0];
    onFeatureSelect(firstFeature);
  };

  const totalEstimatedTime = Array.from(selectedFeatures).reduce((total, featureId) => {
    const feature = features.find(f => f.id === featureId);
    return total + (feature?.estimatedTime || 0);
  }, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onSkipAll} style={styles.skipButton}>
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>
            Skip All
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: colors.text }]}>
            Discover Key Features
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Choose which features you'd like to explore with guided tours
          </Text>
        </View>

        <View style={styles.featuresContainer}>
          {features.map((feature) => {
            const isSelected = selectedFeatures.has(feature.id);
            
            return (
              <TouchableOpacity
                key={feature.id}
                style={[
                  styles.featureCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: isSelected ? feature.color : colors.border,
                    borderWidth: isSelected ? 2 : 1,
                  },
                ]}
                onPress={() => handleFeatureToggle(feature.id)}
              >
                <View style={styles.featureHeader}>
                  <View style={[styles.featureIcon, { backgroundColor: feature.color + '20' }]}>
                    <Ionicons name={feature.icon as any} size={24} color={feature.color} />
                  </View>
                  
                  <View style={styles.featureInfo}>
                    <Text style={[styles.featureTitle, { color: colors.text }]}>
                      {feature.title}
                    </Text>
                    <Text style={[styles.featureTime, { color: colors.textSecondary }]}>
                      {feature.estimatedTime} min tour
                    </Text>
                  </View>

                  <View style={[
                    styles.checkbox,
                    {
                      backgroundColor: isSelected ? feature.color : 'transparent',
                      borderColor: isSelected ? feature.color : colors.border,
                    },
                  ]}>
                    {isSelected && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </View>
                </View>

                <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
                  {feature.description}
                </Text>

                <View style={styles.benefitsList}>
                  {feature.benefits.map((benefit, index) => (
                    <View key={index} style={styles.benefitItem}>
                      <Ionicons name="checkmark-circle" size={16} color={feature.color} />
                      <Text style={[styles.benefitText, { color: colors.text }]}>
                        {benefit}
                      </Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selection Summary */}
        {selectedFeatures.size > 0 && (
          <View style={[styles.summaryCard, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '30' }]}>
            <View style={styles.summaryHeader}>
              <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
              <Text style={[styles.summaryTitle, { color: colors.text }]}>
                Tour Summary
              </Text>
            </View>
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
              You've selected {selectedFeatures.size} feature{selectedFeatures.size !== 1 ? 's' : ''} to explore.
              Estimated time: {totalEstimatedTime} minutes.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.startButton, { backgroundColor: colors.primary }]}
          onPress={handleStartTours}
        >
          <Text style={styles.startButtonText}>
            {selectedFeatures.size === 0 ? 'Continue Without Tours' : `Start ${selectedFeatures.size} Tour${selectedFeatures.size !== 1 ? 's' : ''}`}
          </Text>
          <Ionicons name="arrow-forward" size={20} color="white" />
        </TouchableOpacity>

        <TouchableOpacity onPress={onComplete} style={styles.skipAllButton}>
          <Text style={[styles.skipAllText, { color: colors.textSecondary }]}>
            I'll explore on my own
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  skipButton: {
    padding: 8,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  titleContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  featuresContainer: {
    paddingHorizontal: 20,
  },
  featureCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  featureTime: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureDescription: {
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 16,
  },
  benefitsList: {
    marginTop: 8,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  summaryCard: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  startButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  skipAllButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  skipAllText: {
    fontSize: 14,
    fontWeight: '500',
  },
});