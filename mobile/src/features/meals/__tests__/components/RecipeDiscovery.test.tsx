/**
 * RecipeDiscovery Component Tests
 * Tests for recipe search, filters, and discovery features
 */

import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { RecipeSearchBar } from '../../components/RecipeDiscovery/RecipeSearchBar';
import { RecipeCard } from '../../components/RecipeDiscovery/RecipeCard';
import { RecipeFilterSheet } from '../../components/RecipeDiscovery/RecipeFilterSheet';
import {
  renderWithProviders,
  createMockAuthState,
  createMockGamificationState,
} from '../../utils/testUtils.tsx';
import { Recipe } from '../../types/meals';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

describe.skip('RecipeDiscovery Components', () => {
  const mockRecipe: Recipe = {
    id: 'recipe-1',
    name: 'Chicken Alfredo',
    description: 'Creamy chicken pasta',
    cuisine: 'Italian',
    difficulty: 'medium',
    prepTime: 15,
    cookTime: 25,
    totalTime: 40,
    servings: 4,
    ingredients: [
      { name: 'Chicken', amount: '500g', category: 'protein' },
      { name: 'Pasta', amount: '400g', category: 'grains' },
    ],
    instructions: [
      { step: 1, description: 'Cook pasta' },
      { step: 2, description: 'Cook chicken' },
    ],
    nutrition: {
      calories: 550,
      protein: 35,
      carbs: 60,
      fat: 18,
      fiber: 3,
      sodium: 750,
    },
    imageUrl: 'https://example.com/recipe.jpg',
    tags: ['dinner', 'italian', 'pasta'],
    rating: 4.5,
    reviewCount: 120,
    isFavorite: false,
    createdBy: 'test-user-001',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  describe('RecipeSearchBar', () => {
    const mockOnSearch = jest.fn();
    const mockOnFilterPress = jest.fn();

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should render search input', () => {
      const { getByPlaceholderText } = renderWithProviders(
        <RecipeSearchBar
          onSearch={mockOnSearch}
          onFilterPress={mockOnFilterPress}
        />
      );

      expect(getByPlaceholderText(/search recipes/i)).toBeTruthy();
    });

    it('should call onSearch when text is entered', async () => {
      const { getByPlaceholderText } = renderWithProviders(
        <RecipeSearchBar
          onSearch={mockOnSearch}
          onFilterPress={mockOnFilterPress}
        />
      );

      const searchInput = getByPlaceholderText(/search recipes/i);
      fireEvent.changeText(searchInput, 'pasta');

      await waitFor(() => {
        expect(mockOnSearch).toHaveBeenCalledWith('pasta');
      }, { timeout: 500 }); // Allow for debounce
    });

    it('should call onFilterPress when filter button is pressed', () => {
      const { getByTestId } = renderWithProviders(
        <RecipeSearchBar
          onSearch={mockOnSearch}
          onFilterPress={mockOnFilterPress}
        />
      );

      const filterButton = getByTestId('filter-button');
      fireEvent.press(filterButton);

      expect(mockOnFilterPress).toHaveBeenCalled();
    });

    it('should debounce search input', async () => {
      jest.useFakeTimers();
      const { getByPlaceholderText } = renderWithProviders(
        <RecipeSearchBar
          onSearch={mockOnSearch}
          onFilterPress={mockOnFilterPress}
        />
      );

      const searchInput = getByPlaceholderText(/search recipes/i);

      fireEvent.changeText(searchInput, 'p');
      fireEvent.changeText(searchInput, 'pa');
      fireEvent.changeText(searchInput, 'pas');
      fireEvent.changeText(searchInput, 'past');
      fireEvent.changeText(searchInput, 'pasta');

      // Should not call immediately
      expect(mockOnSearch).not.toHaveBeenCalled();

      // Fast-forward time
      jest.advanceTimersByTime(300);

      await waitFor(() => {
        expect(mockOnSearch).toHaveBeenCalledTimes(1);
        expect(mockOnSearch).toHaveBeenCalledWith('pasta');
      });

      jest.useRealTimers();
    });
  });

  describe('RecipeCard', () => {
    const mockOnPress = jest.fn();
    const mockOnFavorite = jest.fn();

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should render recipe information', () => {
      const { getByText } = renderWithProviders(
        <RecipeCard
          recipe={mockRecipe}
          onPress={mockOnPress}
          onFavorite={mockOnFavorite}
        />
      );

      expect(getByText('Chicken Alfredo')).toBeTruthy();
      expect(getByText(/creamy chicken pasta/i)).toBeTruthy();
      expect(getByText(/40/)).toBeTruthy(); // Total time
    });

    it('should display recipe rating', () => {
      const { getByText } = renderWithProviders(
        <RecipeCard
          recipe={mockRecipe}
          onPress={mockOnPress}
          onFavorite={mockOnFavorite}
        />
      );

      expect(getByText('4.5')).toBeTruthy();
      expect(getByText('(120)')).toBeTruthy();
    });

    it('should call onPress when card is tapped', () => {
      const { getByTestId } = renderWithProviders(
        <RecipeCard
          recipe={mockRecipe}
          onPress={mockOnPress}
          onFavorite={mockOnFavorite}
        />
      );

      const card = getByTestId('recipe-card-recipe-1');
      fireEvent.press(card);

      expect(mockOnPress).toHaveBeenCalledWith(mockRecipe);
    });

    it('should call onFavorite when favorite button is pressed', () => {
      const { getByTestId } = renderWithProviders(
        <RecipeCard
          recipe={mockRecipe}
          onPress={mockOnPress}
          onFavorite={mockOnFavorite}
        />
      );

      const favoriteButton = getByTestId('favorite-button-recipe-1');
      fireEvent.press(favoriteButton);

      expect(mockOnFavorite).toHaveBeenCalledWith(mockRecipe.id);
    });

    it('should show favorite state correctly', () => {
      const favoriteRecipe = { ...mockRecipe, isFavorite: true };
      const { getByTestId } = renderWithProviders(
        <RecipeCard
          recipe={favoriteRecipe}
          onPress={mockOnPress}
          onFavorite={mockOnFavorite}
        />
      );

      const favoriteButton = getByTestId('favorite-button-recipe-1');
      expect(favoriteButton.props.accessibilityState.selected).toBe(true);
    });

    it('should display difficulty badge', () => {
      const { getByText } = renderWithProviders(
        <RecipeCard
          recipe={mockRecipe}
          onPress={mockOnPress}
          onFavorite={mockOnFavorite}
        />
      );

      expect(getByText(/medium/i)).toBeTruthy();
    });
  });

  describe('RecipeFilterSheet', () => {
    const mockOnApply = jest.fn();
    const mockOnClose = jest.fn();

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should render filter options', () => {
      const { getByText } = renderWithProviders(
        <RecipeFilterSheet
          isOpen={true}
          onApply={mockOnApply}
          onClose={mockOnClose}
        />
      );

      expect(getByText(/cuisine/i)).toBeTruthy();
      expect(getByText(/difficulty/i)).toBeTruthy();
      expect(getByText(/cooking time/i)).toBeTruthy();
    });

    it('should call onApply with selected filters', () => {
      const { getByText, getByTestId } = renderWithProviders(
        <RecipeFilterSheet
          isOpen={true}
          onApply={mockOnApply}
          onClose={mockOnClose}
        />
      );

      // Select Italian cuisine
      const italianChip = getByText('Italian');
      fireEvent.press(italianChip);

      // Apply filters
      const applyButton = getByTestId('apply-filters-button');
      fireEvent.press(applyButton);

      expect(mockOnApply).toHaveBeenCalledWith(
        expect.objectContaining({
          cuisine: expect.arrayContaining(['Italian']),
        })
      );
    });

    it('should call onClose when close button is pressed', () => {
      const { getByTestId } = renderWithProviders(
        <RecipeFilterSheet
          isOpen={true}
          onApply={mockOnApply}
          onClose={mockOnClose}
        />
      );

      const closeButton = getByTestId('close-filters-button');
      fireEvent.press(closeButton);

      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should reset filters when reset button is pressed', () => {
      const { getByText, getByTestId } = renderWithProviders(
        <RecipeFilterSheet
          isOpen={true}
          onApply={mockOnApply}
          onClose={mockOnClose}
          initialFilters={{ cuisine: ['Italian'], difficulty: ['medium'] }}
        />
      );

      const resetButton = getByTestId('reset-filters-button');
      fireEvent.press(resetButton);

      const applyButton = getByTestId('apply-filters-button');
      fireEvent.press(applyButton);

      expect(mockOnApply).toHaveBeenCalledWith({});
    });
  });
});
