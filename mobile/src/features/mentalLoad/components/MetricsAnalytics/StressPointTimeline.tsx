/**
 * Stress Point Timeline Component
 *
 * Visual timeline displaying stress events with severity indicators and interventions.
 */

import React, { useState } from 'react';
import {
  Box,
  Text,
  VStack,
  HStack,
  useColorModeValue,
  Skeleton,
  Badge,
  Pressable,
  Icon,
  ScrollView,
  Divider,
  Collapse,
  Button,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import type { StressPointMetric, StressRootCause } from '../../services/metricsCollectionService';

interface StressPointTimelineProps {
  stressPoints: StressPointMetric[];
  isLoading?: boolean;
  onStressPointPress?: (stressPoint: StressPointMetric) => void;
  showInterventions?: boolean;
  maxItems?: number;
}

export const StressPointTimeline: React.FC<StressPointTimelineProps> = ({
  stressPoints,
  isLoading = false,
  onStressPointPress,
  showInterventions = true,
  maxItems = 10,
}) => {
  const { t } = useTranslation();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const timelineBg = useColorModeValue('gray.100', 'gray.900');

  // Sort stress points by timestamp (most recent first)
  const sortedStressPoints = [...stressPoints].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Limit items if needed
  const displayedPoints = showAll ? sortedStressPoints : sortedStressPoints.slice(0, maxItems);

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'success';
      default:
        return 'gray';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info-outline';
      case 'low':
        return 'check-circle';
      default:
        return 'radio-button-unchecked';
    }
  };

  const getRootCauseLabel = (rootCause: StressRootCause): string => {
    return t(`mentalLoad.metrics.stressPoints.causes.${rootCause}`);
  };

  const formatTimestamp = (timestamp: Date) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `${t('common.today')} ${date.toLocaleTimeString('en', {
        hour: 'numeric',
        minute: '2-digit'
      })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `${t('common.yesterday')} ${date.toLocaleTimeString('en', {
        hour: 'numeric',
        minute: '2-digit'
      })}`;
    } else {
      return date.toLocaleDateString('en', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    }
  };

  if (isLoading) {
    return (
      <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
        <Skeleton h={6} w="40%" mb={4} />
        <VStack space={3}>
          {[1, 2, 3].map((i) => (
            <HStack key={i} space={3} alignItems="center">
              <Skeleton h={10} w={10} rounded="full" />
              <VStack flex={1} space={2}>
                <Skeleton h={4} />
                <Skeleton h={3} w="60%" />
              </VStack>
            </HStack>
          ))}
        </VStack>
      </Box>
    );
  }

  if (stressPoints.length === 0) {
    return (
      <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
        <VStack space={4} alignItems="center" py={8}>
          <Icon as={MaterialIcons} name="mood" size="2xl" color="success.500" />
          <Text fontSize="md" color="gray.500" textAlign="center">
            {t('mentalLoad.metrics.stressPoints.noStressPoints')}
          </Text>
          <Text fontSize="xs" color="gray.400" textAlign="center">
            {t('mentalLoad.metrics.stressPoints.keepItUp')}
          </Text>
        </VStack>
      </Box>
    );
  }

  return (
    <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
      {/* Header */}
      <HStack justifyContent="space-between" alignItems="center" mb={4}>
        <VStack>
          <Text fontSize="lg" fontWeight="bold" color={textColor}>
            {t('mentalLoad.metrics.stressPoints.title')}
          </Text>
          <Text fontSize="sm" color="gray.500">
            {t('mentalLoad.metrics.stressPoints.subtitle', { count: stressPoints.length })}
          </Text>
        </VStack>

        <Badge colorScheme={stressPoints.length > 5 ? 'warning' : 'info'} rounded="full">
          {stressPoints.length}
        </Badge>
      </HStack>

      {/* Timeline */}
      <ScrollView maxH={400} showsVerticalScrollIndicator={false}>
        <VStack space={0}>
          {displayedPoints.map((point, index) => (
            <Box key={point.id}>
              <HStack space={3}>
                {/* Timeline indicator */}
                <VStack alignItems="center" width={12}>
                  <Box
                    p={2}
                    rounded="full"
                    bg={`${getSeverityColor(point.severity)}.100`}
                    borderWidth={2}
                    borderColor={`${getSeverityColor(point.severity)}.500`}
                  >
                    <Icon
                      as={MaterialIcons}
                      name={getSeverityIcon(point.severity)}
                      size="sm"
                      color={`${getSeverityColor(point.severity)}.600`}
                    />
                  </Box>
                  {index < displayedPoints.length - 1 && (
                    <Box
                      width={0.5}
                      flex={1}
                      bg={borderColor}
                      mt={1}
                    />
                  )}
                </VStack>

                {/* Content */}
                <VStack flex={1} pb={index < displayedPoints.length - 1 ? 4 : 0}>
                  <Pressable
                    onPress={() => {
                      toggleExpanded(point.id);
                      onStressPointPress?.(point);
                    }}
                  >
                    <VStack space={1}>
                      {/* Time and severity */}
                      <HStack justifyContent="space-between" alignItems="center">
                        <Text fontSize="xs" color="gray.500">
                          {formatTimestamp(point.timestamp)}
                        </Text>
                        <Badge
                          colorScheme={getSeverityColor(point.severity)}
                          variant="subtle"
                          size="sm"
                        >
                          {t(`mentalLoad.metrics.stressPoints.severity.${point.severity}`)}
                        </Badge>
                      </HStack>

                      {/* Reason */}
                      <Text fontSize="sm" fontWeight="medium" color={textColor}>
                        {point.reason}
                      </Text>

                      {/* Root cause */}
                      <HStack space={2} alignItems="center">
                        <Icon as={MaterialIcons} name="lightbulb" size="xs" color="gray.400" />
                        <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }}>
                          {getRootCauseLabel(point.rootCause)}
                        </Text>
                      </HStack>

                      {/* Historical occurrences */}
                      {point.historicalOccurrences > 0 && (
                        <HStack space={1} alignItems="center">
                          <Icon as={MaterialIcons} name="history" size="xs" color="gray.400" />
                          <Text fontSize="xs" color="gray.500">
                            {t('mentalLoad.metrics.stressPoints.occurrences', {
                              count: point.historicalOccurrences,
                            })}
                          </Text>
                        </HStack>
                      )}

                      {/* Expand/collapse indicator */}
                      {showInterventions && point.suggestedInterventions.length > 0 && (
                        <HStack alignItems="center" mt={1}>
                          <Icon
                            as={MaterialIcons}
                            name={expandedItems.has(point.id) ? 'expand-less' : 'expand-more'}
                            size="sm"
                            color="primary.500"
                          />
                          <Text fontSize="xs" color="primary.500">
                            {expandedItems.has(point.id)
                              ? t('common.hideDetails')
                              : t('mentalLoad.metrics.stressPoints.viewInterventions')}
                          </Text>
                        </HStack>
                      )}
                    </VStack>
                  </Pressable>

                  {/* Expanded content - Interventions */}
                  <Collapse isOpen={expandedItems.has(point.id)}>
                    {showInterventions && point.suggestedInterventions.length > 0 && (
                      <Box mt={2} p={3} bg={timelineBg} rounded="md">
                        <Text fontSize="xs" fontWeight="bold" color={textColor} mb={2}>
                          {t('mentalLoad.metrics.stressPoints.suggestedActions')}:
                        </Text>
                        <VStack space={1}>
                          {point.suggestedInterventions.map((intervention, idx) => (
                            <HStack key={idx} space={2} alignItems="flex-start">
                              <Text fontSize="xs" color="gray.400">•</Text>
                              <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }} flex={1}>
                                {intervention}
                              </Text>
                            </HStack>
                          ))}
                        </VStack>

                        {/* Mark as addressed */}
                        {!point.wasAddressed && (
                          <Button
                            size="xs"
                            variant="subtle"
                            colorScheme="success"
                            mt={2}
                            leftIcon={<Icon as={MaterialIcons} name="check" size="xs" />}
                          >
                            {t('mentalLoad.metrics.stressPoints.markAddressed')}
                          </Button>
                        )}

                        {point.wasAddressed && (
                          <Badge colorScheme="success" variant="subtle" mt={2}>
                            {t('mentalLoad.metrics.stressPoints.addressed')}
                          </Badge>
                        )}
                      </Box>
                    )}
                  </Collapse>
                </VStack>
              </HStack>

              {index < displayedPoints.length - 1 && (
                <Divider ml={12} my={2} />
              )}
            </Box>
          ))}
        </VStack>
      </ScrollView>

      {/* Show more/less button */}
      {sortedStressPoints.length > maxItems && (
        <Button
          variant="ghost"
          size="sm"
          mt={4}
          onPress={() => setShowAll(!showAll)}
          rightIcon={
            <Icon
              as={MaterialIcons}
              name={showAll ? 'expand-less' : 'expand-more'}
              size="sm"
            />
          }
        >
          {showAll
            ? t('common.showLess')
            : t('common.showMore', { count: sortedStressPoints.length - maxItems })}
        </Button>
      )}

      {/* Summary statistics */}
      <Box mt={4} p={3} bg={timelineBg} rounded="md">
        <HStack justifyContent="space-around">
          <VStack alignItems="center">
            <Text fontSize="xs" color="gray.500">
              {t('mentalLoad.metrics.stressPoints.critical')}
            </Text>
            <Text fontSize="lg" fontWeight="bold" color="error.500">
              {stressPoints.filter(p => p.severity === 'critical').length}
            </Text>
          </VStack>
          <VStack alignItems="center">
            <Text fontSize="xs" color="gray.500">
              {t('mentalLoad.metrics.stressPoints.high')}
            </Text>
            <Text fontSize="lg" fontWeight="bold" color="warning.500">
              {stressPoints.filter(p => p.severity === 'high').length}
            </Text>
          </VStack>
          <VStack alignItems="center">
            <Text fontSize="xs" color="gray.500">
              {t('mentalLoad.metrics.stressPoints.addressed')}
            </Text>
            <Text fontSize="lg" fontWeight="bold" color="success.500">
              {stressPoints.filter(p => p.wasAddressed).length}
            </Text>
          </VStack>
        </HStack>
      </Box>
    </Box>
  );
};