import React from 'react';
import {
  VStack,
  HStack,
  Text,
  Box,
  Icon,
  Pressable,
  Badge,
  Divider,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BriefingSection, BriefingItem } from '../types';
import { router } from '@/utils/navigation';

interface BriefingCardProps {
  section: BriefingSection;
  onItemPress?: (item: BriefingItem) => void;
  expanded?: boolean;
  onToggleExpand?: () => void;
}

const getSectionIcon = (type: string): string => {
  switch (type) {
    case 'mentalLoadSummary':
      return 'head-sync';
    case 'todaysTasks':
      return 'clipboard-check';
    case 'upcomingEvents':
      return 'calendar';
    case 'delegatedTasks':
      return 'account-switch';
    case 'mealPlan':
      return 'food';
    case 'budgetUpdate':
      return 'cash';
    case 'familyUpdates':
      return 'account-group';
    case 'healthReminders':
      return 'heart-pulse';
    case 'weatherInfo':
      return 'weather-partly-cloudy';
    default:
      return 'information';
  }
};

const getSectionColor = (priority: number, actionRequired?: boolean): string => {
  if (actionRequired) return 'error.500';
  if (priority <= 2) return 'warning.500';
  if (priority <= 4) return 'info.500';
  return 'muted.500';
};

export const BriefingCard: React.FC<BriefingCardProps> = ({
  section,
  onItemPress,
  expanded = true,
  onToggleExpand,
}) => {
  const handleItemPress = (item: BriefingItem) => {
    if (onItemPress) {
      onItemPress(item);
    } else if (item.link) {
      router.push(item.link);
    }
  };

  return (
    <Box
      bg="white"
      rounded="lg"
      shadow="2"
      p={4}
      mb={3}
      _dark={{ bg: 'gray.800' }}
    >
      <Pressable onPress={onToggleExpand}>
        <HStack alignItems="center" justifyContent="space-between" mb={2}>
          <HStack alignItems="center" flex={1}>
            <Icon
              as={MaterialCommunityIcons}
              name={getSectionIcon(section.type)}
              size={6}
              color={getSectionColor(section.priority, section.actionRequired)}
              mr={3}
            />
            <VStack flex={1}>
              <HStack alignItems="center">
                <Text fontSize="md" fontWeight="600">
                  {section.title}
                </Text>
                {section.actionRequired && (
                  <Badge
                    colorScheme="error"
                    ml={2}
                    variant="subtle"
                    rounded="full"
                  >
                    Action Required
                  </Badge>
                )}
              </HStack>
              <Text fontSize="sm" color="muted.500" numberOfLines={1}>
                {section.content}
              </Text>
            </VStack>
          </HStack>
          <Icon
            as={MaterialCommunityIcons}
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={5}
            color="muted.400"
          />
        </HStack>
      </Pressable>

      {expanded && (
        <>
          {section.insights && section.insights.length > 0 && (
            <Box bg="info.50" p={2} rounded="md" mb={3} _dark={{ bg: 'info.900' }}>
              {section.insights.map((insight, index) => (
                <Text key={index} fontSize="xs" color="info.700" _dark={{ color: 'info.300' }}>
                  • {insight}
                </Text>
              ))}
            </Box>
          )}

          {section.items && section.items.length > 0 && (
            <VStack space={2} divider={<Divider />}>
              {section.items.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => handleItemPress(item)}
                  _pressed={{ opacity: 0.8 }}
                >
                  <HStack alignItems="center" justifyContent="space-between" py={1}>
                    <HStack alignItems="center" flex={1}>
                      {item.completed !== undefined && (
                        <Icon
                          as={MaterialCommunityIcons}
                          name={item.completed ? 'check-circle' : 'circle-outline'}
                          size={5}
                          color={item.completed ? 'success.500' : 'muted.400'}
                          mr={2}
                        />
                      )}
                      <VStack flex={1}>
                        <HStack alignItems="center">
                          <Text
                            fontSize="sm"
                            flex={1}
                            strikeThrough={item.completed}
                            color={item.completed ? 'muted.400' : 'text.900'}
                          >
                            {item.text}
                          </Text>
                          {item.urgent && (
                            <Badge
                              colorScheme="error"
                              size="sm"
                              variant="outline"
                              ml={2}
                            >
                              Urgent
                            </Badge>
                          )}
                        </HStack>
                        <HStack space={2} alignItems="center">
                          {item.time && (
                            <HStack alignItems="center">
                              <Icon
                                as={MaterialCommunityIcons}
                                name="clock-outline"
                                size={3}
                                color="muted.400"
                                mr={1}
                              />
                              <Text fontSize="xs" color="muted.500">
                                {item.time}
                              </Text>
                            </HStack>
                          )}
                          {item.assignedTo && (
                            <HStack alignItems="center">
                              <Icon
                                as={MaterialCommunityIcons}
                                name="account"
                                size={3}
                                color="muted.400"
                                mr={1}
                              />
                              <Text fontSize="xs" color="muted.500">
                                {item.assignedTo}
                              </Text>
                            </HStack>
                          )}
                        </HStack>
                      </VStack>
                    </HStack>
                    {item.link && (
                      <Icon
                        as={MaterialCommunityIcons}
                        name="chevron-right"
                        size={5}
                        color="muted.400"
                      />
                    )}
                  </HStack>
                </Pressable>
              ))}
            </VStack>
          )}

          {section.stats && (
            <HStack
              mt={3}
              pt={3}
              borderTopWidth={1}
              borderTopColor="muted.200"
              justifyContent="space-around"
            >
              {Object.entries(section.stats).map(([key, value]) => (
                <VStack key={key} alignItems="center">
                  <Text fontSize="lg" fontWeight="600">
                    {value}
                  </Text>
                  <Text fontSize="xs" color="muted.500" textTransform="capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </Text>
                </VStack>
              ))}
            </HStack>
          )}
        </>
      )}
    </Box>
  );
};

export default BriefingCard;