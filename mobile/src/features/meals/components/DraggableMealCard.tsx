import React, { useEffect, useRef } from 'react';
import { View, Dimensions, Vibration, Platform, TouchableOpacity, ScrollView } from 'react-native';
import {
  Box,
  Text,
  VStack,
  HStack,
  Icon,
  Badge,
  useTheme,
  useColorModeValue,
  useToast,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MealData {
  id: string;
  recipeName: string;
  prepTime: number;
  calories: number;
  imageUrl?: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  day: number;
}

interface DraggableMealCardProps {
  meal: MealData;
  index: number;
  onDragStart?: () => void;
  onDragEnd?: (targetDay: number, targetMealType: string) => void;
  onSwap?: (sourceId: string, targetId: string) => void;
  isDropZone?: boolean;
  dropZoneDay?: number;
  dropZoneMealType?: string;
  isDragging?: boolean;
  canDrop?: boolean;
}

interface DropZoneProps {
  day: number;
  mealType: string;
  onDrop: (meal: MealData) => void;
  isActive: boolean;
  canAccept: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({
  day,
  mealType,
  onDrop,
  isActive,
  canAccept,
}) => {
  const theme = useTheme();
  const bgColor = useColorModeValue('gray.100', 'gray.700');
  const borderColor = useColorModeValue('gray.300', 'gray.600');
  const activeColor = theme.colors.primary[500];

  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    if (isActive) {
      scale.value = withSpring(1.05);
      opacity.value = withSpring(1);
    } else {
      scale.value = withSpring(1);
      opacity.value = withSpring(0.5);
    }
  }, [isActive]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[animatedStyle]}>
      <Box
        bg={isActive && canAccept ? `${activeColor}20` : bgColor}
        borderWidth={2}
        borderColor={isActive && canAccept ? activeColor : borderColor}
        borderStyle="dashed"
        borderRadius="lg"
        p={4}
        minHeight={100}
        justifyContent="center"
        alignItems="center"
      >
        <VStack alignItems="center" space={2}>
          <Icon
            as={MaterialCommunityIcons}
            name={isActive ? 'plus-circle' : 'plus'}
            size="lg"
            color={isActive && canAccept ? activeColor : 'gray.400'}
          />
          <Text
            fontSize="sm"
            color={isActive && canAccept ? activeColor : 'gray.400'}
            textAlign="center"
          >
            {isActive ? 'Drop here' : 'Empty slot'}
          </Text>
        </VStack>
      </Box>
    </Animated.View>
  );
};

export const DraggableMealCard: React.FC<DraggableMealCardProps> = ({
  meal,
  index,
  onDragStart,
  onDragEnd,
  onSwap,
  isDropZone = false,
  dropZoneDay,
  dropZoneMealType,
  isDragging = false,
  canDrop = true,
}) => {
  const theme = useTheme();
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.700', 'gray.200');

  // Gesture values
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const zIndex = useSharedValue(0);
  const opacity = useSharedValue(1);
  const shadowOpacity = useSharedValue(0.1);

  // Drag state
  const isDraggingValue = useSharedValue(false);
  const startPosition = useSharedValue({ x: 0, y: 0 });

  // Helper functions
  const triggerHapticFeedback = (type: 'light' | 'medium' | 'heavy' = 'medium') => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      Haptics.impactAsync(
        type === 'light'
          ? Haptics.ImpactFeedbackStyle.Light
          : type === 'heavy'
          ? Haptics.ImpactFeedbackStyle.Heavy
          : Haptics.ImpactFeedbackStyle.Medium
      );
    }
  };

  const showUndoToast = () => {
    toast.show({
      description: 'Meal rearranged',
      duration: 3000,
      placement: 'bottom',
      render: () => (
        <Box bg="gray.800" px="4" py="2" rounded="md" mb={5}>
          <HStack space={2} alignItems="center">
            <Icon
              as={MaterialCommunityIcons}
              name="check-circle"
              color="white"
              size="sm"
            />
            <Text color="white">Meal rearranged</Text>
            <TouchableOpacity onPress={() => console.log('Undo')}>
              <Text color="primary.400" fontWeight="bold">
                Undo
              </Text>
            </TouchableOpacity>
          </HStack>
        </Box>
      ),
    });
  };

  // Long press gesture
  const longPressGesture = Gesture.LongPress()
    .minDuration(300)
    .onStart(() => {
      'worklet';
      isDraggingValue.value = true;
      scale.value = withSpring(1.1);
      zIndex.value = 1000;
      shadowOpacity.value = withSpring(0.3);
      runOnJS(triggerHapticFeedback)('medium');
      if (onDragStart) runOnJS(onDragStart)();
    });

  // Pan gesture
  const panGesture = Gesture.Pan()
    .manualActivation(true)
    .onTouchesMove((_, state) => {
      if (isDraggingValue.value) {
        state.activate();
      }
    })
    .onStart(() => {
      'worklet';
      startPosition.value = {
        x: translateX.value,
        y: translateY.value,
      };
    })
    .onUpdate((event) => {
      'worklet';
      if (isDraggingValue.value) {
        translateX.value = startPosition.value.x + event.translationX;
        translateY.value = startPosition.value.y + event.translationY;

        // Auto-scroll near edges
        if (event.absoluteY < 100) {
          // Near top - scroll up
        } else if (event.absoluteY > SCREEN_HEIGHT - 100) {
          // Near bottom - scroll down
        }
      }
    })
    .onEnd((event) => {
      'worklet';
      if (isDraggingValue.value) {
        // Check if dropped on a valid zone
        const dropSuccessful = false; // This would check collision detection

        if (dropSuccessful) {
          runOnJS(triggerHapticFeedback)('heavy');
          runOnJS(showUndoToast)();
          if (onDragEnd) {
            runOnJS(onDragEnd)(dropZoneDay || 0, dropZoneMealType || '');
          }
        } else {
          // Snap back if not dropped on valid zone
          runOnJS(triggerHapticFeedback)('light');
          translateX.value = withSpring(0);
          translateY.value = withSpring(0);
        }

        // Reset drag state
        isDraggingValue.value = false;
        scale.value = withSpring(1);
        zIndex.value = withTiming(0);
        shadowOpacity.value = withSpring(0.1);
      }
    })
    .onFinalize(() => {
      'worklet';
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      isDraggingValue.value = false;
      scale.value = withSpring(1);
      zIndex.value = 0;
      shadowOpacity.value = withSpring(0.1);
    });

  // Composed gesture
  const composedGesture = Gesture.Simultaneous(longPressGesture, panGesture);

  // Animated styles
  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    zIndex: zIndex.value,
    opacity: opacity.value,
    shadowOpacity: shadowOpacity.value,
    shadowRadius: interpolate(shadowOpacity.value, [0.1, 0.3], [4, 12]),
    shadowOffset: {
      width: 0,
      height: interpolate(shadowOpacity.value, [0.1, 0.3], [2, 6]),
    },
    elevation: interpolate(shadowOpacity.value, [0.1, 0.3], [3, 10]),
  }));

  const getMealIcon = (mealType: string) => {
    switch (mealType) {
      case 'breakfast':
        return 'coffee';
      case 'lunch':
        return 'food';
      case 'dinner':
        return 'silverware-fork-knife';
      case 'snack':
        return 'cookie';
      default:
        return 'food';
    }
  };

  if (isDropZone && !meal) {
    return (
      <DropZone
        day={dropZoneDay || 0}
        mealType={dropZoneMealType || ''}
        onDrop={(droppedMeal) => {
          if (onDragEnd) {
            onDragEnd(dropZoneDay || 0, dropZoneMealType || '');
          }
        }}
        isActive={isDragging}
        canAccept={canDrop}
      />
    );
  }

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View
        style={[animatedCardStyle]}
        entering={FadeIn.delay(index * 50)}
      >
        <Box
          bg={cardBg}
          borderRadius="lg"
          p={3}
          shadow={isDragging ? 5 : 2}
          borderWidth={isDragging ? 2 : 0}
          borderColor={isDragging ? 'primary.500' : 'transparent'}
        >
          <VStack space={2}>
            <HStack justifyContent="space-between" alignItems="flex-start">
              <VStack flex={1} space={1}>
                <Text
                  fontSize="md"
                  fontWeight="semibold"
                  color={textColor}
                  numberOfLines={2}
                >
                  {meal.recipeName}
                </Text>

                <HStack space={2} alignItems="center">
                  <Badge colorScheme="blue" variant="subtle" size="sm">
                    <HStack space={1} alignItems="center">
                      <Icon
                        as={MaterialCommunityIcons}
                        name={getMealIcon(meal.mealType)}
                        size="xs"
                      />
                      <Text fontSize="xs">
                        {meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)}
                      </Text>
                    </HStack>
                  </Badge>
                </HStack>
              </VStack>

              <Icon
                as={MaterialCommunityIcons}
                name="drag-vertical"
                size="md"
                color="gray.400"
              />
            </HStack>

            <HStack space={3}>
              <HStack space={1} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="clock-outline"
                  size="xs"
                  color="gray.500"
                />
                <Text fontSize="xs" color="gray.500">
                  {meal.prepTime} min
                </Text>
              </HStack>

              <HStack space={1} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="fire"
                  size="xs"
                  color="gray.500"
                />
                <Text fontSize="xs" color="gray.500">
                  {meal.calories} cal
                </Text>
              </HStack>
            </HStack>

            {isDragging && (
              <Box
                position="absolute"
                top={-8}
                right={-8}
                bg="primary.500"
                borderRadius="full"
                p={1}
              >
                <Icon
                  as={MaterialCommunityIcons}
                  name="hand-back-right"
                  size="xs"
                  color="white"
                />
              </Box>
            )}
          </VStack>
        </Box>
      </Animated.View>
    </GestureDetector>
  );
};

// Calendar wrapper with drag context
export const DraggableCalendar: React.FC<{
  meals: MealData[];
  onMealRearrange: (meal: MealData, targetDay: number, targetMealType: string) => void;
  onMealSwap: (sourceMeal: MealData, targetMeal: MealData) => void;
}> = ({ meals, onMealRearrange, onMealSwap }) => {
  const [draggedMeal, setDraggedMeal] = React.useState<MealData | null>(null);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ScrollView>
        <VStack space={3} p={4}>
          {/* Days and meal slots would be rendered here */}
          {meals.map((meal, index) => (
            <DraggableMealCard
              key={meal.id}
              meal={meal}
              index={index}
              onDragStart={() => setDraggedMeal(meal)}
              onDragEnd={(targetDay, targetMealType) => {
                if (draggedMeal) {
                  onMealRearrange(draggedMeal, targetDay, targetMealType);
                  setDraggedMeal(null);
                }
              }}
              isDragging={draggedMeal?.id === meal.id}
            />
          ))}
        </VStack>
      </ScrollView>
    </GestureHandlerRootView>
  );
};

export default DraggableMealCard;