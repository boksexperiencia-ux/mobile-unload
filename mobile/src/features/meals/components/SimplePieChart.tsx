import React from 'react';
import { Box, HStack, VStack, Text } from 'native-base';

interface PieChartData {
  label: string;
  value: number;
  color: string;
}

interface SimplePieChartProps {
  data: PieChartData[];
  size?: number;
}

/**
 * Simple Pie Chart Component (Legend Only)
 * Shows percentage breakdown with colored indicators
 */
export const SimplePieChart: React.FC<SimplePieChartProps> = ({
  data,
  size = 150,
}) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <VStack space={3}>
      {data.map((item, index) => {
        const percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;

        return (
          <HStack key={index} space={3} alignItems="center">
            <Box
              width={4}
              height={4}
              bg={item.color}
              borderRadius="sm"
            />
            <VStack flex={1}>
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontSize="sm" color="gray.700" flex={1}>
                  {item.label}
                </Text>
                <Text fontSize="sm" fontWeight="bold" color="gray.800">
                  {percentage}%
                </Text>
              </HStack>
              <Box bg="gray.200" height={1.5} borderRadius="full" mt={1}>
                <Box
                  bg={item.color}
                  height="100%"
                  width={`${percentage}%`}
                  borderRadius="full"
                />
              </Box>
            </VStack>
          </HStack>
        );
      })}
    </VStack>
  );
};
