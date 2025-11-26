import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Box, HStack, VStack, Icon, Progress, Badge } from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import {
  LOAD_INTENSITY_COLORS,
  LoadIntensity,
  LOAD_THRESHOLDS,
} from '../types/calendar';

interface MentalLoadLegendProps {
  currentScore?: number;
  currentIntensity?: LoadIntensity;
  showDetails?: boolean;
  compact?: boolean;
  orientation?: 'horizontal' | 'vertical';
}

export const MentalLoadLegend: React.FC<MentalLoadLegendProps> = ({
  currentScore,
  currentIntensity,
  showDetails = true,
  compact = false,
  orientation = 'horizontal',
}) => {
  const { t } = useTranslation();

  const intensityLevels: LoadIntensity[] = ['low', 'moderate', 'high', 'overwhelming'];

  const getIntensityIcon = (intensity: LoadIntensity): string => {
    switch (intensity) {
      case 'low':
        return 'battery-charging-full';
      case 'moderate':
        return 'battery-std';
      case 'high':
        return 'battery-alert';
      case 'overwhelming':
        return 'battery-unknown';
      default:
        return 'battery-full';
    }
  };

  const getIntensityDescription = (intensity: LoadIntensity): string => {
    return t(`calendar.mentalLoad.intensity.${intensity}.description`);
  };

  const renderCompactLegend = () => {
    return (
      <HStack space={2} alignItems="center">
        {intensityLevels.map(intensity => (
          <HStack key={intensity} space={1} alignItems="center">
            <Box
              width={4}
              height={4}
              backgroundColor={LOAD_INTENSITY_COLORS[intensity]}
              borderRadius="full"
              opacity={currentIntensity === intensity ? 1 : 0.6}
              borderWidth={currentIntensity === intensity ? 2 : 0}
              borderColor="primary.500"
            />
            <Text style={[
              styles.compactLabel,
              currentIntensity === intensity && styles.selectedLabel
            ]}>
              {t(`calendar.mentalLoad.intensity.${intensity}.short`)}
            </Text>
          </HStack>
        ))}
      </HStack>
    );
  };

  const renderDetailedLegend = () => {
    const Container = orientation === 'horizontal' ? HStack : VStack;

    return (
      <Container space={3}>
        {intensityLevels.map(intensity => {
          const isActive = currentIntensity === intensity;
          const threshold = LOAD_THRESHOLDS[intensity];

          return (
            <Box
              key={intensity}
              flex={orientation === 'horizontal' ? 1 : undefined}
              p={3}
              bg={isActive ? `${LOAD_INTENSITY_COLORS[intensity]}20` : 'white'}
              borderRadius="md"
              borderWidth={isActive ? 2 : 1}
              borderColor={isActive ? LOAD_INTENSITY_COLORS[intensity] : 'gray.200'}
            >
              <HStack space={2} alignItems="center" mb={1}>
                <Icon
                  as={MaterialIcons}
                  name={getIntensityIcon(intensity)}
                  size="sm"
                  color={LOAD_INTENSITY_COLORS[intensity]}
                />
                <Text style={[
                  styles.intensityTitle,
                  { color: LOAD_INTENSITY_COLORS[intensity] }
                ]}>
                  {t(`calendar.mentalLoad.intensity.${intensity}`)}
                </Text>
                {isActive && <Badge colorScheme="success" variant="solid" rounded="full">
                  <Text style={styles.activeBadge}>{t('common.current')}</Text>
                </Badge>}
              </HStack>

              <Text style={styles.thresholdText}>
                {intensity === 'overwhelming'
                  ? t('calendar.mentalLoad.threshold.above', { value: LOAD_THRESHOLDS.high })
                  : intensity === 'low'
                  ? t('calendar.mentalLoad.threshold.below', { value: threshold })
                  : t('calendar.mentalLoad.threshold.range', {
                      min: LOAD_THRESHOLDS[
                        intensityLevels[intensityLevels.indexOf(intensity) - 1]
                      ] || 0,
                      max: threshold
                    })
                }
              </Text>

              {showDetails && (
                <Text style={styles.description}>
                  {getIntensityDescription(intensity)}
                </Text>
              )}
            </Box>
          );
        })}
      </Container>
    );
  };

  const renderCurrentScore = () => {
    if (currentScore === undefined) return null;

    return (
      <Box mb={4} p={3} bg="white" borderRadius="md" shadow={1}>
        <HStack justifyContent="space-between" alignItems="center" mb={2}>
          <Text style={styles.currentScoreLabel}>
            {t('calendar.mentalLoad.currentLoad')}
          </Text>
          <Text style={styles.currentScoreValue}>{Math.round(currentScore)}/100</Text>
        </HStack>
        <Progress
          value={currentScore}
          max={100}
          size="sm"
          colorScheme={
            currentIntensity === 'low' ? 'success' :
            currentIntensity === 'moderate' ? 'warning' :
            currentIntensity === 'high' ? 'orange' :
            'danger'
          }
        />
        {currentIntensity && (
          <HStack mt={2} alignItems="center" space={1}>
            <Icon
              as={MaterialIcons}
              name={getIntensityIcon(currentIntensity)}
              size="xs"
              color={LOAD_INTENSITY_COLORS[currentIntensity]}
            />
            <Text style={[
              styles.currentIntensityText,
              { color: LOAD_INTENSITY_COLORS[currentIntensity] }
            ]}>
              {t(`calendar.mentalLoad.intensity.${currentIntensity}`)}
            </Text>
          </HStack>
        )}
      </Box>
    );
  };

  const renderTips = () => {
    if (!currentIntensity || currentIntensity === 'low') return null;

    const tips = {
      moderate: [
        t('calendar.mentalLoad.tips.moderate.1'),
        t('calendar.mentalLoad.tips.moderate.2'),
      ],
      high: [
        t('calendar.mentalLoad.tips.high.1'),
        t('calendar.mentalLoad.tips.high.2'),
        t('calendar.mentalLoad.tips.high.3'),
      ],
      overwhelming: [
        t('calendar.mentalLoad.tips.overwhelming.1'),
        t('calendar.mentalLoad.tips.overwhelming.2'),
        t('calendar.mentalLoad.tips.overwhelming.3'),
      ],
    };

    return (
      <Box mt={3} p={3} bg="info.50" borderRadius="md">
        <HStack space={2} alignItems="center" mb={2}>
          <Icon as={MaterialIcons} name="lightbulb" size="sm" color="info.600" />
          <Text style={styles.tipsTitle}>{t('calendar.mentalLoad.tips.title')}</Text>
        </HStack>
        <VStack space={1}>
          {tips[currentIntensity]?.map((tip, index) => (
            <HStack key={index} space={2} alignItems="flex-start">
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>{tip}</Text>
            </HStack>
          ))}
        </VStack>
      </Box>
    );
  };

  return (
    <View style={styles.container}>
      {currentScore !== undefined && renderCurrentScore()}
      {compact ? renderCompactLegend() : renderDetailedLegend()}
      {showDetails && renderTips()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 8,
  },
  compactLabel: {
    fontSize: 12,
    color: '#666',
  },
  selectedLabel: {
    fontWeight: '600',
    color: '#333',
  },
  intensityTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  thresholdText: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  description: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    lineHeight: 16,
  },
  currentScoreLabel: {
    fontSize: 14,
    color: '#666',
  },
  currentScoreValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  currentIntensityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activeBadge: {
    fontSize: 10,
    color: 'white',
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0369a1',
  },
  tipBullet: {
    fontSize: 12,
    color: '#0369a1',
    marginTop: 2,
  },
  tipText: {
    fontSize: 12,
    color: '#0369a1',
    flex: 1,
    lineHeight: 18,
  },
});