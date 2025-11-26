/**
 * Delegation Impact Card Component
 *
 * Shows the mental load reduction achieved through effective delegation.
 */

import React from 'react';
import {
  Box,
  Text,
  VStack,
  HStack,
  useColorModeValue,
  Progress,
  Icon,
  Badge,
  Pressable,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { AnimatedCircularProgress } from 'react-native-circular-progress';

interface DelegationImpactCardProps {
  totalDelegated: number;
  successRate: number;
  loadReduction: number; // Percentage
  delegationTrend: 'increasing' | 'stable' | 'decreasing';
  isLoading?: boolean;
  onPress?: () => void;
}

export const DelegationImpactCard: React.FC<DelegationImpactCardProps> = ({
  totalDelegated,
  successRate,
  loadReduction,
  delegationTrend,
  isLoading = false,
  onPress,
}) => {
  const { t } = useTranslation();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const successColor = useColorModeValue('#48BB78', '#68D391');
  const warningColor = useColorModeValue('#ED8936', '#F6AD55');

  const getTrendIcon = () => {
    switch (delegationTrend) {
      case 'increasing':
        return 'trending-up';
      case 'decreasing':
        return 'trending-down';
      default:
        return 'trending-flat';
    }
  };

  const getTrendColor = () => {
    switch (delegationTrend) {
      case 'increasing':
        return 'success.500';
      case 'decreasing':
        return 'warning.500';
      default:
        return 'info.500';
    }
  };

  const getImpactLevel = () => {
    if (loadReduction >= 30) return { label: 'High Impact', color: 'success' };
    if (loadReduction >= 15) return { label: 'Moderate Impact', color: 'info' };
    return { label: 'Low Impact', color: 'warning' };
  };

  const impactLevel = getImpactLevel();

  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center" mb={4}>
          <HStack space={2} alignItems="center">
            <Icon as={MaterialIcons} name="group-work" size="md" color="primary.500" />
            <Text fontSize="md" fontWeight="bold" color={textColor}>
              {t('mentalLoad.metrics.delegation.title')}
            </Text>
          </HStack>
          <Icon as={MaterialIcons} name={getTrendIcon()} size="sm" color={getTrendColor()} />
        </HStack>

        {/* Main metrics */}
        <HStack justifyContent="space-around" alignItems="center" mb={4}>
          {/* Load reduction circle */}
          <VStack alignItems="center">
            <AnimatedCircularProgress
              size={80}
              width={8}
              fill={loadReduction}
              tintColor={successColor}
              backgroundColor={borderColor}
              rotation={0}
              lineCap="round"
            >
              {() => (
                <VStack alignItems="center">
                  <Text fontSize="lg" fontWeight="bold" color={textColor}>
                    {Math.round(loadReduction)}%
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {t('mentalLoad.metrics.delegation.reduced')}
                  </Text>
                </VStack>
              )}
            </AnimatedCircularProgress>
          </VStack>

          {/* Tasks delegated */}
          <VStack alignItems="center" space={1}>
            <Text fontSize="2xl" fontWeight="bold" color={textColor}>
              {totalDelegated}
            </Text>
            <Text fontSize="xs" color="gray.500" textAlign="center">
              {t('mentalLoad.metrics.delegation.tasksDelegated')}
            </Text>
          </VStack>

          {/* Success rate */}
          <VStack alignItems="center" space={1}>
            <Text fontSize="2xl" fontWeight="bold" color={successRate > 70 ? 'success.500' : 'warning.500'}>
              {Math.round(successRate)}%
            </Text>
            <Text fontSize="xs" color="gray.500" textAlign="center">
              {t('mentalLoad.metrics.delegation.successRate')}
            </Text>
          </VStack>
        </HStack>

        {/* Impact badge */}
        <HStack justifyContent="center" mb={3}>
          <Badge colorScheme={impactLevel.color} variant="subtle">
            {t(`mentalLoad.metrics.delegation.impact.${impactLevel.label.toLowerCase().replace(' ', '_')}`)}
          </Badge>
        </HStack>

        {/* Success rate progress bar */}
        <VStack space={2}>
          <HStack justifyContent="space-between">
            <Text fontSize="xs" color="gray.600">
              {t('mentalLoad.metrics.delegation.effectiveness')}
            </Text>
            <Text fontSize="xs" fontWeight="bold" color={successRate > 70 ? 'success.500' : 'warning.500'}>
              {successRate > 70 ? t('common.excellent') : successRate > 50 ? t('common.good') : t('common.needsImprovement')}
            </Text>
          </HStack>
          <Progress
            value={successRate}
            size="sm"
            colorScheme={successRate > 70 ? 'success' : successRate > 50 ? 'info' : 'warning'}
          />
        </VStack>

        {/* Insights */}
        <VStack space={2} mt={4} pt={3} borderTopWidth={1} borderTopColor={borderColor}>
          {loadReduction >= 20 && (
            <HStack space={2} alignItems="center">
              <Icon as={MaterialIcons} name="check-circle" size="xs" color="success.500" />
              <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }} flex={1}>
                {t('mentalLoad.metrics.delegation.significantReduction', { percentage: Math.round(loadReduction) })}
              </Text>
            </HStack>
          )}

          {successRate < 60 && (
            <HStack space={2} alignItems="center">
              <Icon as={MaterialIcons} name="info" size="xs" color="warning.500" />
              <Text fontSize="xs" color="warning.600" flex={1}>
                {t('mentalLoad.metrics.delegation.improveDelegation')}
              </Text>
            </HStack>
          )}

          {delegationTrend === 'decreasing' && (
            <HStack space={2} alignItems="center">
              <Icon as={MaterialIcons} name="warning" size="xs" color="warning.500" />
              <Text fontSize="xs" color="warning.600" flex={1}>
                {t('mentalLoad.metrics.delegation.decliningTrend')}
              </Text>
            </HStack>
          )}

          {totalDelegated > 10 && successRate > 80 && (
            <HStack space={2} alignItems="center">
              <Icon as={MaterialIcons} name="star" size="xs" color="success.500" />
              <Text fontSize="xs" color="success.600" flex={1}>
                {t('mentalLoad.metrics.delegation.excellentPerformance')}
              </Text>
            </HStack>
          )}
        </VStack>

        {/* Call to action */}
        {onPress && (
          <HStack justifyContent="center" mt={3}>
            <Text fontSize="xs" color="primary.500" fontWeight="medium">
              {t('mentalLoad.metrics.delegation.viewDetails')} →
            </Text>
          </HStack>
        )}
      </Box>
    </Pressable>
  );
};