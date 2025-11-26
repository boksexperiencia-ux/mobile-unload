/**
 * Pantry Component Tests
 * Tests for pantry management with expiration tracking
 */

import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { PantryItemCard } from '../../components/Pantry/PantryItemCard';
import { PantryFilterTabs } from '../../components/Pantry/PantryFilterTabs';
import {
  renderWithProviders,
  createMockAuthState,
} from '../../utils/testUtils.tsx';
import { PantryItem } from '../../types/meals';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

describe.skip('Pantry Components', () => {
  const mockPantryItems: PantryItem[] = [
    {
      id: 'item-1',
      name: 'Pasta',
      quantity: '500g',
      category: 'grains',
      expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
      location: 'Pantry',
      addedDate: new Date().toISOString(),
      lowStockThreshold: '100g',
      barcode: '1234567890',
    },
    {
      id: 'item-2',
      name: 'Milk',
      quantity: '1L',
      category: 'dairy',
      expirationDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days
      location: 'Refrigerator',
      addedDate: new Date().toISOString(),
      lowStockThreshold: '0.5L',
    },
    {
      id: 'item-3',
      name: 'Rice',
      quantity: '50g',
      category: 'grains',
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
      location: 'Pantry',
      addedDate: new Date().toISOString(),
      lowStockThreshold: '100g',
      isLowStock: true,
    },
  ];

  describe('PantryItemCard', () => {
    const mockOnEdit = jest.fn();
    const mockOnDelete = jest.fn();
    const mockOnUse = jest.fn();

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should render pantry item information', () => {
      const { getByText } = renderWithProviders(
        <PantryItemCard
          item={mockPantryItems[0]}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
          onUse={mockOnUse}
        />,
        {
          preloadedState: {
            auth: createMockAuthState(),
          },
        }
      );

      expect(getByText('Pasta')).toBeTruthy();
      expect(getByText('500g')).toBeTruthy();
      expect(getByText(/pantry/i)).toBeTruthy();
    });

    it('should display expiration warning for items expiring soon', () => {
      const { getByText } = renderWithProviders(
        <PantryItemCard
          item={mockPantryItems[1]} // Milk expires in 3 days
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
          onUse={mockOnUse}
        />
      );

      expect(getByText(/expires soon/i)).toBeTruthy();
    });

    it('should display low stock warning', () => {
      const { getByText } = renderWithProviders(
        <PantryItemCard
          item={mockPantryItems[2]} // Rice is low stock
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
          onUse={mockOnUse}
        />
      );

      expect(getByText(/low stock/i)).toBeTruthy();
    });

    it('should call onEdit when edit button is pressed', () => {
      const { getByTestId } = renderWithProviders(
        <PantryItemCard
          item={mockPantryItems[0]}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
          onUse={mockOnUse}
        />
      );

      const editButton = getByTestId('edit-item-item-1');
      fireEvent.press(editButton);

      expect(mockOnEdit).toHaveBeenCalledWith(mockPantryItems[0]);
    });

    it('should call onDelete when delete button is pressed', async () => {
      const { getByTestId } = renderWithProviders(
        <PantryItemCard
          item={mockPantryItems[0]}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
          onUse={mockOnUse}
        />
      );

      const deleteButton = getByTestId('delete-item-item-1');
      fireEvent.press(deleteButton);

      await waitFor(() => {
        expect(mockOnDelete).toHaveBeenCalledWith('item-1');
      });
    });

    it('should call onUse when use button is pressed', () => {
      const { getByTestId } = renderWithProviders(
        <PantryItemCard
          item={mockPantryItems[0]}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
          onUse={mockOnUse}
        />
      );

      const useButton = getByTestId('use-item-item-1');
      fireEvent.press(useButton);

      expect(mockOnUse).toHaveBeenCalledWith('item-1');
    });

    it('should display category badge', () => {
      const { getByText } = renderWithProviders(
        <PantryItemCard
          item={mockPantryItems[0]}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
          onUse={mockOnUse}
        />
      );

      expect(getByText(/grains/i)).toBeTruthy();
    });

    it('should show barcode if available', () => {
      const { getByText } = renderWithProviders(
        <PantryItemCard
          item={mockPantryItems[0]}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
          onUse={mockOnUse}
        />
      );

      expect(getByText('1234567890')).toBeTruthy();
    });

    it('should calculate days until expiration', () => {
      const { getByText } = renderWithProviders(
        <PantryItemCard
          item={mockPantryItems[0]}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
          onUse={mockOnUse}
        />
      );

      expect(getByText(/30 days/i)).toBeTruthy();
    });
  });

  describe('PantryFilterTabs', () => {
    const mockOnFilterChange = jest.fn();

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should render filter tabs', () => {
      const { getByText } = renderWithProviders(
        <PantryFilterTabs
          activeFilter="all"
          onFilterChange={mockOnFilterChange}
        />
      );

      expect(getByText(/all items/i)).toBeTruthy();
      expect(getByText(/expiring soon/i)).toBeTruthy();
      expect(getByText(/low stock/i)).toBeTruthy();
    });

    it('should call onFilterChange when tab is pressed', () => {
      const { getByText } = renderWithProviders(
        <PantryFilterTabs
          activeFilter="all"
          onFilterChange={mockOnFilterChange}
        />
      );

      const expiringSoonTab = getByText(/expiring soon/i);
      fireEvent.press(expiringSoonTab);

      expect(mockOnFilterChange).toHaveBeenCalledWith('expiring');
    });

    it('should highlight active filter', () => {
      const { getByTestId } = renderWithProviders(
        <PantryFilterTabs
          activeFilter="expiring"
          onFilterChange={mockOnFilterChange}
        />
      );

      const expiringTab = getByTestId('filter-tab-expiring');
      expect(expiringTab.props.accessibilityState.selected).toBe(true);
    });

    it('should display item counts per category', () => {
      const { getByText } = renderWithProviders(
        <PantryFilterTabs
          activeFilter="all"
          onFilterChange={mockOnFilterChange}
          counts={{ all: 10, expiring: 2, lowStock: 3 }}
        />
      );

      expect(getByText('10')).toBeTruthy();
      expect(getByText('2')).toBeTruthy();
      expect(getByText('3')).toBeTruthy();
    });
  });

  describe('Pantry Integration', () => {
    it('should filter items by expiration status', () => {
      const expiringItems = mockPantryItems.filter((item) => {
        const daysUntilExpiration = Math.floor(
          (new Date(item.expirationDate).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        );
        return daysUntilExpiration <= 7;
      });

      expect(expiringItems).toHaveLength(1);
      expect(expiringItems[0].name).toBe('Milk');
    });

    it('should filter items by low stock status', () => {
      const lowStockItems = mockPantryItems.filter((item) => item.isLowStock);

      expect(lowStockItems).toHaveLength(1);
      expect(lowStockItems[0].name).toBe('Rice');
    });

    it('should organize items by category', () => {
      const categories = mockPantryItems.reduce((acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = [];
        }
        acc[item.category].push(item);
        return acc;
      }, {} as Record<string, PantryItem[]>);

      expect(categories['grains']).toHaveLength(2);
      expect(categories['dairy']).toHaveLength(1);
    });
  });
});
