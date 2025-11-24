import React, { useState } from 'react';
import {
  Modal,
  VStack,
  HStack,
  Text,
  Button,
  Checkbox,
  Radio,
  Slider,
  ScrollView,
  Box,
  Heading,
  Divider,
  Badge,
  Icon,
  IconButton,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { RecipeFilters } from '../../types/meals';
import { theme } from '@/config/theme';

interface RecipeFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: RecipeFilters) => void;
  initialFilters?: RecipeFilters;
}

const CUISINES = [
  'Italian',
  'Mexican',
  'Chinese',
  'Japanese',
  'Indian',
  'American',
  'French',
  'Thai',
  'Mediterranean',
  'Greek',
];

const CATEGORIES = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
  { value: 'dessert', label: 'Dessert' },
];

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const TAGS = [
  'healthy',
  'quick',
  'kid-friendly',
  'vegetarian',
  'vegan',
  'gluten-free',
  'low-carb',
  'keto',
  'comfort-food',
  'meal-prep',
];

export const RecipeFilterSheet: React.FC<RecipeFilterSheetProps> = ({
  isOpen,
  onClose,
  onApplyFilters,
  initialFilters = {},
}) => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<RecipeFilters>(initialFilters);

  const handleCuisineToggle = (cuisine: string) => {
    const current = filters.cuisine || [];
    const updated = current.includes(cuisine)
      ? current.filter((c) => c !== cuisine)
      : [...current, cuisine];
    setFilters({ ...filters, cuisine: updated });
  };

  const handleCategoryToggle = (category: string) => {
    const current = filters.category || [];
    const updated = current.includes(category)
      ? current.filter((c) => c !== category)
      : [...current, category];
    setFilters({ ...filters, category: updated });
  };

  const handleDifficultyToggle = (difficulty: string) => {
    const current = filters.difficulty || [];
    const updated = current.includes(difficulty)
      ? current.filter((d) => d !== difficulty)
      : [...current, difficulty];
    setFilters({ ...filters, difficulty: updated });
  };

  const handleTagToggle = (tag: string) => {
    const current = filters.tags || [];
    const updated = current.includes(tag)
      ? current.filter((t) => t !== tag)
      : [...current, tag];
    setFilters({ ...filters, tags: updated });
  };

  const handleReset = () => {
    setFilters({});
  };

  const handleApply = () => {
    onApplyFilters(filters);
    onClose();
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.cuisine?.length) count += filters.cuisine.length;
    if (filters.category?.length) count += filters.category.length;
    if (filters.difficulty?.length) count += filters.difficulty.length;
    if (filters.tags?.length) count += filters.tags.length;
    if (filters.maxPrepTime) count++;
    if (filters.maxCookTime) count++;
    if (filters.maxCalories) count++;
    if (filters.rating) count++;
    return count;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="full">
      <Modal.Content maxWidth="100%" height="90%" marginBottom={0} marginTop="auto">
        <Modal.Header>
          <HStack justifyContent="space-between" alignItems="center">
            <Heading size="md">{t('meals.filters')}</Heading>
            <HStack space={2} alignItems="center">
              {getActiveFilterCount() > 0 && (
                <Badge colorScheme="primary" rounded="full">
                  {getActiveFilterCount()}
                </Badge>
              )}
              <IconButton
                icon={<Icon as={Ionicons} name="close" size={6} />}
                onPress={onClose}
              />
            </HStack>
          </HStack>
        </Modal.Header>

        <Modal.Body>
          <ScrollView showsVerticalScrollIndicator={false}>
            <VStack space={6}>
              {/* Cuisine */}
              <Box>
                <Heading size="sm" mb={3}>
                  {t('meals.cuisine')}
                </Heading>
                <HStack flexWrap="wrap" space={2}>
                  {CUISINES.map((cuisine) => (
                    <Button
                      key={cuisine}
                      size="sm"
                      variant={filters.cuisine?.includes(cuisine) ? 'solid' : 'outline'}
                      colorScheme="primary"
                      onPress={() => handleCuisineToggle(cuisine)}
                      mb={2}
                      borderRadius={theme.borderRadius.lg}
                    >
                      {cuisine}
                    </Button>
                  ))}
                </HStack>
              </Box>

              <Divider />

              {/* Category */}
              <Box>
                <Heading size="sm" mb={3}>
                  {t('meals.category')}
                </Heading>
                <HStack flexWrap="wrap" space={2}>
                  {CATEGORIES.map((cat) => (
                    <Button
                      key={cat.value}
                      size="sm"
                      variant={filters.category?.includes(cat.value) ? 'solid' : 'outline'}
                      colorScheme="primary"
                      onPress={() => handleCategoryToggle(cat.value)}
                      mb={2}
                      borderRadius={theme.borderRadius.lg}
                    >
                      {cat.label}
                    </Button>
                  ))}
                </HStack>
              </Box>

              <Divider />

              {/* Difficulty */}
              <Box>
                <Heading size="sm" mb={3}>
                  {t('meals.difficulty')}
                </Heading>
                <HStack space={2}>
                  {DIFFICULTIES.map((diff) => (
                    <Button
                      key={diff.value}
                      size="sm"
                      flex={1}
                      variant={filters.difficulty?.includes(diff.value) ? 'solid' : 'outline'}
                      colorScheme={
                        diff.value === 'easy'
                          ? 'success'
                          : diff.value === 'medium'
                          ? 'warning'
                          : 'error'
                      }
                      onPress={() => handleDifficultyToggle(diff.value)}
                      borderRadius={theme.borderRadius.lg}
                    >
                      {diff.label}
                    </Button>
                  ))}
                </HStack>
              </Box>

              <Divider />

              {/* Time Filters */}
              <Box>
                <Heading size="sm" mb={3}>
                  {t('meals.maxPrepTime')}
                </Heading>
                <VStack space={2}>
                  <Slider
                    defaultValue={filters.maxPrepTime || 60}
                    minValue={5}
                    maxValue={120}
                    step={5}
                    onChange={(value) => setFilters({ ...filters, maxPrepTime: value })}
                  >
                    <Slider.Track>
                      <Slider.FilledTrack bg={theme.colors.primary} />
                    </Slider.Track>
                    <Slider.Thumb bg={theme.colors.primary} />
                  </Slider>
                  <Text fontSize="sm" color={theme.colors.text.secondary}>
                    {filters.maxPrepTime || 60} {t('meals.minutes')}
                  </Text>
                </VStack>
              </Box>

              <Box>
                <Heading size="sm" mb={3}>
                  {t('meals.maxCookTime')}
                </Heading>
                <VStack space={2}>
                  <Slider
                    defaultValue={filters.maxCookTime || 60}
                    minValue={5}
                    maxValue={240}
                    step={5}
                    onChange={(value) => setFilters({ ...filters, maxCookTime: value })}
                  >
                    <Slider.Track>
                      <Slider.FilledTrack bg={theme.colors.primary} />
                    </Slider.Track>
                    <Slider.Thumb bg={theme.colors.primary} />
                  </Slider>
                  <Text fontSize="sm" color={theme.colors.text.secondary}>
                    {filters.maxCookTime || 60} {t('meals.minutes')}
                  </Text>
                </VStack>
              </Box>

              <Divider />

              {/* Calories Filter */}
              <Box>
                <Heading size="sm" mb={3}>
                  {t('meals.maxCalories')}
                </Heading>
                <VStack space={2}>
                  <Slider
                    defaultValue={filters.maxCalories || 800}
                    minValue={100}
                    maxValue={1500}
                    step={50}
                    onChange={(value) => setFilters({ ...filters, maxCalories: value })}
                  >
                    <Slider.Track>
                      <Slider.FilledTrack bg={theme.colors.primary} />
                    </Slider.Track>
                    <Slider.Thumb bg={theme.colors.primary} />
                  </Slider>
                  <Text fontSize="sm" color={theme.colors.text.secondary}>
                    {filters.maxCalories || 800} {t('meals.calories')}
                  </Text>
                </VStack>
              </Box>

              <Divider />

              {/* Rating Filter */}
              <Box>
                <Heading size="sm" mb={3}>
                  {t('meals.minimumRating')}
                </Heading>
                <HStack space={2}>
                  {[3, 3.5, 4, 4.5, 5].map((rating) => (
                    <Button
                      key={rating}
                      size="sm"
                      flex={1}
                      variant={filters.rating === rating ? 'solid' : 'outline'}
                      colorScheme="warning"
                      onPress={() =>
                        setFilters({
                          ...filters,
                          rating: filters.rating === rating ? undefined : rating,
                        })
                      }
                      borderRadius={theme.borderRadius.lg}
                      leftIcon={<Icon as={Ionicons} name="star" size={4} />}
                    >
                      {rating}+
                    </Button>
                  ))}
                </HStack>
              </Box>

              <Divider />

              {/* Tags */}
              <Box>
                <Heading size="sm" mb={3}>
                  {t('meals.tags')}
                </Heading>
                <HStack flexWrap="wrap" space={2}>
                  {TAGS.map((tag) => (
                    <Button
                      key={tag}
                      size="sm"
                      variant={filters.tags?.includes(tag) ? 'solid' : 'outline'}
                      colorScheme="info"
                      onPress={() => handleTagToggle(tag)}
                      mb={2}
                      borderRadius={theme.borderRadius.lg}
                    >
                      #{tag}
                    </Button>
                  ))}
                </HStack>
              </Box>
            </VStack>
          </ScrollView>
        </Modal.Body>

        <Modal.Footer>
          <HStack space={3} width="100%">
            <Button
              variant="outline"
              flex={1}
              onPress={handleReset}
              borderRadius={theme.borderRadius.lg}
            >
              {t('meals.reset')}
            </Button>
            <Button
              flex={2}
              onPress={handleApply}
              colorScheme="primary"
              borderRadius={theme.borderRadius.lg}
            >
              {t('meals.applyFilters')} ({getActiveFilterCount()})
            </Button>
          </HStack>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
};

const styles = StyleSheet.create({});
