/**
 * Invisible Labor Card Component
 *
 * Highlights the percentage and impact of invisible labor in mental load.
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
  Divider,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { PieChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

interface InvisibleLaborCategory {
  category: string;
  percentage: number;
  examples: string[];
}

interface InvisibleLaborCardProps {
  invisibleLaborPercentage: number;
  categories: InvisibleLaborCategory[];
  trend: 'increasing' | 'stable' | 'decreasing';
  isLoading?: boolean;
  onPress?: () => void;
}

export const InvisibleLaborCard: React.FC<InvisibleLaborCardProps> = ({
  invisibleLaborPercentage,
  categories,
  trend,
  isLoading = false,
  onPress,
}) => {
  const { t } = useTranslation();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const warningBg = useColorModeValue('warning.50', 'warning.900');

  const screenWidth = Dimensions.get('window').width;

  const getStatusColor = () => {
    if (invisibleLaborPercentage > 60) return 'error';
    if (invisibleLaborPercentage > 40) return 'warning';
    return 'success';
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'increasing':
        return 'trending-up';
      case 'decreasing':
        return 'trending-down';
      default:
        return 'trending-flat';
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'increasing':
        return 'warning.500';
      case 'decreasing':
        return 'success.500';
      default:
        return 'info.500';
    }
  };

  // Prepare data for pie chart
  const pieData = [
    {
      name: t('mentalLoad.metrics.invisibleLabor.invisible'),
      population: invisibleLaborPercentage,
      color: '#F56565',
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
    },
    {
      name: t('mentalLoad.metrics.invisibleLabor.visible'),
      population: 100 - invisibleLaborPercentage,
      color: '#48BB78',
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
    },
  ];

  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center" mb={4}>
          <HStack space={2} alignItems="center">
            <Icon as={MaterialIcons} name="visibility-off" size="md" color="warning.500" />
            <Text fontSize="md" fontWeight="bold" color={textColor}>
              {t('mentalLoad.metrics.invisibleLabor.title')}
            </Text>
          </HStack>
          <Icon as={MaterialIcons} name={getTrendIcon()} size="sm" color={getTrendColor()} />
        </HStack>

        {/* Main percentage display */}
        <VStack alignItems="center" mb={4}>
          <Text fontSize="3xl" fontWeight="bold" color={`${getStatusColor()}.500`}>
            {Math.round(invisibleLaborPercentage)}%
          </Text>
          <Text fontSize="sm" color="gray.500">
            {t('mentalLoad.metrics.invisibleLabor.ofTotalLoad')}
          </Text>
          <Badge
            colorScheme={getStatusColor()}
            variant="subtle"
            mt={2}
          >
            {invisibleLaborPercentage > 60
              ? t('mentalLoad.metrics.invisibleLabor.critical')
              : invisibleLaborPercentage > 40
              ? t('mentalLoad.metrics.invisibleLabor.high')
              : t('mentalLoad.metrics.invisibleLabor.manageable')}
          </Badge>
        </VStack>

        {/* Mini pie chart */}
        <HStack justifyContent="center" mb={4}>
          <PieChart
            data={pieData}
            width={screenWidth - 120}
            height={100}
            chartConfig={{
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="0"
            hasLegend={false}
          />
        </HStack>

        {/* Top invisible labor categories */}
        {categories.length > 0 && (
          <>
            <Text fontSize="sm" fontWeight="bold" color={textColor} mb={2}>
              {t('mentalLoad.metrics.invisibleLabor.topCategories')}:
            </Text>
            <VStack space={2} mb={3}>
              {categories.slice(0, 3).map((cat, index) => (
                <HStack key={index} justifyContent="space-between" alignItems="center">
                  <HStack space={2} alignItems="center" flex={1}>
                    <Box w={2} h={2} bg={`warning.${600 - index * 100}`} rounded="full" />
                    <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }}>
                      {t(`mentalLoad.metrics.invisibleLabor.categories.${cat.category}`)}
                    </Text>
                  </HStack>
                  <Text fontSize="xs" fontWeight="bold" color={textColor}>
                    {Math.round(cat.percentage)}%
                  </Text>
                </HStack>
              ))}
            </VStack>
          </>
        )}

        {/* Alert box for high invisible labor */}
        {invisibleLaborPercentage > 50 && (
          <Box p={3} bg={warningBg} rounded="md" mb={3}>
            <HStack space={2} alignItems="flex-start">
              <Icon as={MaterialIcons} name="info" size="sm" color="warning.600" mt={0.5} />
              <VStack flex={1} space={1}>
                <Text fontSize="xs" fontWeight="bold" color="warning.600">
                  {t('mentalLoad.metrics.invisibleLabor.highAlert')}
                </Text>
                <Text fontSize="xs" color="warning.600">
                  {t('mentalLoad.metrics.invisibleLabor.alertMessage')}
                </Text>
              </VStack>
            </HStack>
          </Box>
        )}

        {/* Recommendations */}
        <VStack space={2} pt={3} borderTopWidth={1} borderTopColor={borderColor}>
          <Text fontSize="xs" fontWeight="bold" color={textColor}>
            {t('mentalLoad.metrics.invisibleLabor.recommendations')}:
          </Text>

          {invisibleLaborPercentage > 40 && (
            <HStack space={2} alignItems="flex-start">
              <Text fontSize="xs" color="gray.400">•</Text>
              <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }} flex={1}>
                {t('mentalLoad.metrics.invisibleLabor.makeVisible')}
              </Text>
            </HStack>
          )}

          <HStack space={2} alignItems="flex-start">
            <Text fontSize="xs" color="gray.400">•</Text>
            <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }} flex={1}>
              {t('mentalLoad.metrics.invisibleLabor.shareResponsibility')}
            </Text>
          </HStack>

          {categories.some(c => c.category === 'planning') && (
            <HStack space={2} alignItems="flex-start">
              <Text fontSize="xs" color="gray.400">•</Text>
              <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }} flex={1}>
                {t('mentalLoad.metrics.invisibleLabor.useTools')}
              </Text>
            </HStack>
          )}
        </VStack>

        {/* Call to action */}
        {onPress && (
          <HStack justifyContent="center" mt={3}>
            <Text fontSize="xs" color="primary.500" fontWeight="medium">
              {t('mentalLoad.metrics.invisibleLabor.viewBreakdown')} →
            </Text>
          </HStack>
        )}
      </Box>
    </Pressable>
  );
};