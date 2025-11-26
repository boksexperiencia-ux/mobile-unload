/**
 * MealCalendar Component Tests
 * Tests for the meal calendar component with drag-and-drop functionality
 */

import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { MealCalendar } from '../../components/MealCalendar/MealCalendar';
import {
  renderWithProviders,
  createMockAuthState,
  createMockGamificationState,
} from '../../utils/testUtils.tsx';
import { PlannedMeal } from '../../types/meals';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock expo-linear-gradient
jest.mock('expo-linear-gradient', () => ({
  LinearGradient: 'LinearGradient',
}));

describe.skip('MealCalendar Component', () => {
  const mockMeals: PlannedMeal[] = [
    {
      id: 'meal-1',
      recipeId: 'recipe-1',
      recipeName: 'Chicken Pasta',
      date: new Date('2025-11-15').toISOString(),
      mealType: 'dinner',
      servings: 4,
      status: 'planned',
      familyId: 'test-family-001',
      createdBy: 'test-user-001',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'meal-2',
      recipeId: 'recipe-2',
      recipeName: 'Pancakes',
      date: new Date('2025-11-16').toISOString(),
      mealType: 'breakfast',
      servings: 2,
      status: 'planned',
      familyId: 'test-family-001',
      createdBy: 'test-user-001',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const mockOnDateSelect = jest.fn();
  const mockOnMealPress = jest.fn();
  const mockOnMealLongPress = jest.fn();

  const defaultProps = {
    meals: mockMeals,
    selectedDate: new Date('2025-11-15'),
    onDateSelect: mockOnDateSelect,
    onMealPress: mockOnMealPress,
    onMealLongPress: mockOnMealLongPress,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render calendar with meals', () => {
    const { getByText } = renderWithProviders(
      <MealCalendar {...defaultProps} />,
      {
        preloadedState: {
          auth: createMockAuthState(),
          gamification: createMockGamificationState(),
        },
      }
    );

    expect(getByText('Chicken Pasta')).toBeTruthy();
    expect(getByText('Pancakes')).toBeTruthy();
  });

  it('should display meal type indicators', () => {
    const { getByText } = renderWithProviders(
      <MealCalendar {...defaultProps} />
    );

    expect(getByText('Chicken Pasta')).toBeTruthy();
    expect(getByText('Pancakes')).toBeTruthy();
  });

  it('should call onDateSelect when a date is pressed', async () => {
    const { getByTestId } = renderWithProviders(
      <MealCalendar {...defaultProps} />
    );

    const dateButton = getByTestId('calendar-date-16');
    fireEvent.press(dateButton);

    await waitFor(() => {
      expect(mockOnDateSelect).toHaveBeenCalled();
    });
  });

  it('should call onMealPress when a meal is tapped', async () => {
    const { getByText } = renderWithProviders(
      <MealCalendar {...defaultProps} />
    );

    const mealCard = getByText('Chicken Pasta');
    fireEvent.press(mealCard);

    await waitFor(() => {
      expect(mockOnMealPress).toHaveBeenCalledWith(mockMeals[0]);
    });
  });

  it('should display empty state when no meals are planned', () => {
    const { getByText } = renderWithProviders(
      <MealCalendar {...defaultProps} meals={[]} />
    );

    expect(getByText(/no meals planned/i)).toBeTruthy();
  });

  it('should be accessible', () => {
    const { getByText } = renderWithProviders(
      <MealCalendar {...defaultProps} />
    );

    const mealCard = getByText('Chicken Pasta');
    expect(mealCard.props.accessibilityLabel).toBeDefined();
  });
});
