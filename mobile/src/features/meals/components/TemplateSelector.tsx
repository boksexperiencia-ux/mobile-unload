import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Badge,
  Icon,
  useTheme,
  useColorModeValue,
  Pressable,
  Center,
  Skeleton,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {
  MEAL_PLAN_TEMPLATES,
  MealPlanTemplate,
  filterTemplatesByDiet,
} from '../constants/mealPlanTemplates';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 40;

interface TemplateSelectorProps {
  onSelectTemplate: (template: MealPlanTemplate) => void;
  dietaryPreferences?: {
    vegetarian?: boolean;
    vegan?: boolean;
    glutenFree?: boolean;
    dairyFree?: boolean;
    nutFree?: boolean;
  };
}

interface TemplateCardProps {
  template: MealPlanTemplate;
  onSelect: () => void;
  index: number;
}

const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onSelect,
  index,
}) => {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.700', 'gray.200');
  const subtextColor = useColorModeValue('gray.500', 'gray.400');

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'quick':
        return 'lightning-bolt';
      case 'family':
        return 'home-heart';
      case 'budget':
        return 'piggy-bank';
      case 'healthy':
        return 'leaf';
      default:
        return 'food';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'quick':
        return 'orange';
      case 'family':
        return 'blue';
      case 'budget':
        return 'green';
      case 'healthy':
        return 'emerald';
      default:
        return 'gray';
    }
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).springify()}
      style={[animatedStyle, { marginBottom: 16 }]}
    >
      <Pressable
        onPress={onSelect}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Box
          bg={cardBg}
          borderRadius="xl"
          overflow="hidden"
          shadow={3}
          width={CARD_WIDTH}
        >
          {/* Image Header */}
          <Box height={140} position="relative">
            <ImageBackground
              source={{ uri: template.imageUrl }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            >
              <Box
                position="absolute"
                top={0}
                left={0}
                right={0}
                bottom={0}
                bg="rgba(0,0,0,0.3)"
              />

              {/* Category Badge */}
              <Badge
                position="absolute"
                top={3}
                left={3}
                colorScheme={getCategoryColor(template.category)}
                variant="solid"
                borderRadius="lg"
                px={3}
                py={1}
              >
                <HStack space={1} alignItems="center">
                  <Icon
                    as={MaterialCommunityIcons}
                    name={getCategoryIcon(template.category)}
                    size="xs"
                    color="white"
                  />
                  <Text color="white" fontSize="xs" fontWeight="bold">
                    {template.category.toUpperCase()}
                  </Text>
                </HStack>
              </Badge>

              {/* Template Name */}
              <Box position="absolute" bottom={3} left={3} right={3}>
                <Heading size="lg" color="white">
                  {template.name}
                </Heading>
              </Box>
            </ImageBackground>
          </Box>

          {/* Content */}
          <VStack p={4} space={3}>
            <Text fontSize="sm" color={textColor}>
              {template.description}
            </Text>

            {/* Stats Grid */}
            <HStack space={2} flexWrap="wrap">
              <StatBadge
                icon="calendar"
                value={`${template.duration} days`}
                color="blue"
              />
              <StatBadge
                icon="silverware-fork-knife"
                value={`${template.totalMeals} meals`}
                color="purple"
              />
              <StatBadge
                icon="clock-outline"
                value={`~${template.avgPrepTime} min`}
                color="orange"
              />
              <StatBadge
                icon="currency-usd"
                value={`$${template.estimatedCost}`}
                color="green"
              />
            </HStack>

            {/* Tags */}
            <HStack space={2} flexWrap="wrap">
              {template.tags.slice(0, 3).map((tag, i) => (
                <Badge
                  key={i}
                  variant="subtle"
                  colorScheme="gray"
                  borderRadius="full"
                  px={2}
                  py={1}
                >
                  <Text fontSize="xs">{tag}</Text>
                </Badge>
              ))}
              {template.tags.length > 3 && (
                <Badge
                  variant="subtle"
                  colorScheme="gray"
                  borderRadius="full"
                  px={2}
                  py={1}
                >
                  <Text fontSize="xs">+{template.tags.length - 3} more</Text>
                </Badge>
              )}
            </HStack>

            {/* Select Button */}
            <TouchableOpacity
              onPress={onSelect}
              style={{
                backgroundColor: theme.colors.primary[500],
                borderRadius: 12,
                paddingVertical: 12,
                alignItems: 'center',
              }}
            >
              <HStack space={2} alignItems="center">
                <Text color="white" fontWeight="bold" fontSize="md">
                  Use This Template
                </Text>
                <Icon
                  as={MaterialCommunityIcons}
                  name="arrow-right"
                  size="sm"
                  color="white"
                />
              </HStack>
            </TouchableOpacity>
          </VStack>
        </Box>
      </Pressable>
    </Animated.View>
  );
};

const StatBadge: React.FC<{
  icon: string;
  value: string;
  color: string;
}> = ({ icon, value, color }) => {
  return (
    <Box
      bg={`${color}.50`}
      borderRadius="lg"
      px={2}
      py={1}
      flexDirection="row"
      alignItems="center"
    >
      <Icon
        as={MaterialCommunityIcons}
        name={icon as any}
        size="xs"
        color={`${color}.600`}
        mr={1}
      />
      <Text fontSize="xs" color={`${color}.700`} fontWeight="600">
        {value}
      </Text>
    </Box>
  );
};

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  onSelectTemplate,
  dietaryPreferences = {},
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const theme = useTheme();
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const headingColor = useColorModeValue('gray.800', 'gray.100');

  // Filter templates based on dietary preferences and selected category
  const filteredTemplates = useMemo(() => {
    let templates = filterTemplatesByDiet(MEAL_PLAN_TEMPLATES, dietaryPreferences);

    if (selectedCategory) {
      templates = templates.filter(t => t.category === selectedCategory);
    }

    return templates;
  }, [dietaryPreferences, selectedCategory]);

  const categories = [
    { id: 'quick', label: 'Quick & Easy', icon: 'lightning-bolt' },
    { id: 'family', label: 'Family', icon: 'home-heart' },
    { id: 'budget', label: 'Budget', icon: 'piggy-bank' },
    { id: 'healthy', label: 'Healthy', icon: 'leaf' },
  ];

  return (
    <Box flex={1} bg={bgColor}>
      <VStack space={4} flex={1}>
        {/* Header */}
        <Animated.View entering={FadeInUp.springify()}>
          <VStack space={2} px={5} pt={4}>
            <Heading size="xl" color={headingColor}>
              Choose a Template
            </Heading>
            <Text color="gray.500">
              Start with a pre-built meal plan and customize it to your needs
            </Text>
          </VStack>
        </Animated.View>

        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          <HStack space={3}>
            <TouchableOpacity
              onPress={() => setSelectedCategory(null)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: !selectedCategory
                  ? theme.colors.primary[500]
                  : theme.colors.gray[200],
              }}
            >
              <Text
                color={!selectedCategory ? 'white' : 'gray.700'}
                fontWeight="600"
              >
                All
              </Text>
            </TouchableOpacity>

            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor:
                    selectedCategory === cat.id
                      ? theme.colors.primary[500]
                      : theme.colors.gray[200],
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <Icon
                  as={MaterialCommunityIcons}
                  name={cat.icon as any}
                  size="xs"
                  color={selectedCategory === cat.id ? 'white' : 'gray.700'}
                  mr={1}
                />
                <Text
                  color={selectedCategory === cat.id ? 'white' : 'gray.700'}
                  fontWeight="600"
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </HStack>
        </ScrollView>

        {/* Templates List */}
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        >
          {filteredTemplates.length > 0 ? (
            filteredTemplates.map((template, index) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={() => onSelectTemplate(template)}
                index={index}
              />
            ))
          ) : (
            <Center flex={1} py={10}>
              <Icon
                as={MaterialCommunityIcons}
                name="food-off"
                size="6xl"
                color="gray.300"
                mb={4}
              />
              <Text color="gray.500" fontSize="lg" textAlign="center">
                No templates match your dietary preferences
              </Text>
              <Text color="gray.400" fontSize="sm" textAlign="center" mt={2}>
                Try adjusting your filters or create a custom plan
              </Text>
            </Center>
          )}
        </ScrollView>
      </VStack>
    </Box>
  );
};

export default TemplateSelector;