import React from 'react';
import { Box, HStack, VStack, Text } from 'native-base';
import { Dimensions } from 'react-native';

interface BarChartData {
  label: string;
  value: number;
  color?: string;
}

interface SimpleBarChartProps {
  data: BarChartData[];
  height?: number;
  showValues?: boolean;
}

/**
 * Simple Bar Chart Component
 * Renders a basic bar chart using NativeBase components
 */
export const SimpleBarChart: React.FC<SimpleBarChartProps> = ({
  data,
  height = 200,
  showValues = true,
}) => {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <Box>
      <HStack height={height} alignItems="flex-end" space={2} px={2}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * height;
          const percentage = Math.round((item.value / maxValue) * 100);

          return (
            <VStack key={index} flex={1} alignItems="center" space={1}>
              <Box
                bg={item.color || 'primary.500'}
                height={`${percentage}%`}
                width="100%"
                borderRadius="md"
                justifyContent="flex-start"
                alignItems="center"
                pt={1}
              >
                {showValues && item.value > 0 && (
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    color="white"
                  >
                    {item.value}
                  </Text>
                )}
              </Box>
              <Text
                fontSize="xs"
                color="gray.600"
                textAlign="center"
                numberOfLines={2}
              >
                {item.label}
              </Text>
            </VStack>
          );
        })}
      </HStack>
    </Box>
  );
};
