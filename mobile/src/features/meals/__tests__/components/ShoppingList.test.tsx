/**
 * ShoppingList Component Tests
 * Tests for smart shopping list with aisle grouping and auto-generation
 */

import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { SmartShoppingList } from '../../components/ShoppingList/SmartShoppingList';
import {
  renderWithProviders,
  createMockAuthState,
} from '../../utils/testUtils.tsx';
import { ShoppingItem } from '../../types/meals';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

describe.skip('SmartShoppingList Component', () => {
  const mockShoppingItems: ShoppingItem[] = [
    {
      id: 'item-1',
      name: 'Chicken Breast',
      quantity: '500g',
      category: 'protein',
      aisle: 'Meat & Seafood',
      isChecked: false,
      recipeId: 'recipe-1',
      recipeName: 'Chicken Alfredo',
      estimatedPrice: 8.99,
    },
    {
      id: 'item-2',
      name: 'Pasta',
      quantity: '400g',
      category: 'grains',
      aisle: 'Pasta & Rice',
      isChecked: false,
      recipeId: 'recipe-1',
      recipeName: 'Chicken Alfredo',
      estimatedPrice: 2.49,
    },
    {
      id: 'item-3',
      name: 'Milk',
      quantity: '1L',
      category: 'dairy',
      aisle: 'Dairy',
      isChecked: true,
      recipeId: 'recipe-2',
      recipeName: 'Pancakes',
      estimatedPrice: 3.99,
    },
  ];

  const mockOnItemCheck = jest.fn();
  const mockOnItemRemove = jest.fn();
  const mockOnGenerateList = jest.fn();
  const mockOnShare = jest.fn();

  const defaultProps = {
    items: mockShoppingItems,
    onItemCheck: mockOnItemCheck,
    onItemRemove: mockOnItemRemove,
    onGenerateList: mockOnGenerateList,
    onShare: mockOnShare,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render shopping list items', () => {
    const { getByText } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />,
      {
        preloadedState: {
          auth: createMockAuthState(),
        },
      }
    );

    expect(getByText('Chicken Breast')).toBeTruthy();
    expect(getByText('Pasta')).toBeTruthy();
    expect(getByText('Milk')).toBeTruthy();
  });

  it('should group items by aisle', () => {
    const { getByText } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    expect(getByText('Meat & Seafood')).toBeTruthy();
    expect(getByText('Pasta & Rice')).toBeTruthy();
    expect(getByText('Dairy')).toBeTruthy();
  });

  it('should display item quantities', () => {
    const { getByText } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    expect(getByText('500g')).toBeTruthy();
    expect(getByText('400g')).toBeTruthy();
    expect(getByText('1L')).toBeTruthy();
  });

  it('should display total price estimate', () => {
    const { getByText } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    // Total should be sum of all items: 8.99 + 2.49 + 3.99 = 15.47
    expect(getByText(/15\.47/)).toBeTruthy();
  });

  it('should call onItemCheck when item is checked', async () => {
    const { getByTestId } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    const checkbox = getByTestId('checkbox-item-1');
    fireEvent.press(checkbox);

    await waitFor(() => {
      expect(mockOnItemCheck).toHaveBeenCalledWith('item-1', true);
    });
  });

  it('should call onItemRemove when item is swiped to delete', async () => {
    const { getByTestId } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    const deleteButton = getByTestId('delete-item-1');
    fireEvent.press(deleteButton);

    await waitFor(() => {
      expect(mockOnItemRemove).toHaveBeenCalledWith('item-1');
    });
  });

  it('should consolidate duplicate items', () => {
    const itemsWithDuplicates: ShoppingItem[] = [
      {
        id: 'item-1',
        name: 'Pasta',
        quantity: '200g',
        category: 'grains',
        aisle: 'Pasta & Rice',
        isChecked: false,
        recipeId: 'recipe-1',
        recipeName: 'Recipe 1',
      },
      {
        id: 'item-2',
        name: 'Pasta',
        quantity: '200g',
        category: 'grains',
        aisle: 'Pasta & Rice',
        isChecked: false,
        recipeId: 'recipe-2',
        recipeName: 'Recipe 2',
      },
    ];

    const { getByText, queryAllByText } = renderWithProviders(
      <SmartShoppingList {...defaultProps} items={itemsWithDuplicates} />
    );

    // Should show consolidated quantity
    expect(getByText('400g')).toBeTruthy(); // 200g + 200g
    // Should only show one "Pasta" item
    expect(queryAllByText('Pasta')).toHaveLength(1);
  });

  it('should display checked items with strikethrough', () => {
    const { getByTestId } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    const checkedItem = getByTestId('item-item-3');
    expect(checkedItem.props.style).toMatchObject(
      expect.objectContaining({
        textDecorationLine: 'line-through',
      })
    );
  });

  it('should call onGenerateList when auto-generate is pressed', () => {
    const { getByTestId } = renderWithProviders(
      <SmartShoppingList {...defaultProps} items={[]} />
    );

    const generateButton = getByTestId('generate-list-button');
    fireEvent.press(generateButton);

    expect(mockOnGenerateList).toHaveBeenCalled();
  });

  it('should call onShare when share button is pressed', () => {
    const { getByTestId } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    const shareButton = getByTestId('share-list-button');
    fireEvent.press(shareButton);

    expect(mockOnShare).toHaveBeenCalled();
  });

  it('should display empty state when no items', () => {
    const { getByText } = renderWithProviders(
      <SmartShoppingList {...defaultProps} items={[]} />
    );

    expect(getByText(/no items in your shopping list/i)).toBeTruthy();
  });

  it('should show progress indicator', () => {
    const { getByText } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    // 1 out of 3 items checked
    expect(getByText(/1.*3/)).toBeTruthy();
  });

  it('should be accessible', () => {
    const { getByTestId } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    const checkbox = getByTestId('checkbox-item-1');
    expect(checkbox.props.accessibilityRole).toBe('checkbox');
    expect(checkbox.props.accessibilityLabel).toBeDefined();
  });

  it('should display recipe association', () => {
    const { getByText } = renderWithProviders(
      <SmartShoppingList {...defaultProps} />
    );

    expect(getByText(/chicken alfredo/i)).toBeTruthy();
    expect(getByText(/pancakes/i)).toBeTruthy();
  });
});
