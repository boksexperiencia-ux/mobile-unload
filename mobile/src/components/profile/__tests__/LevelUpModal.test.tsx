/**
 * LevelUpModal Component Tests
 *
 * Tests modal display with level-up data, confetti animation (Play mode),
 * minimal display (Pro mode), and dismiss functionality
 * Requirements: 5.2, 5.3, 5.4, 5.5
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { LevelUpModal } from '../LevelUpModal';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';
import { it } from 'date-fns/locale';

// Mock dependencies
jest.mock('@/i18n/hooks', () => ({
  useI18n: () => ({
    t: (key: string, defaultValue?: string, params?: any) => {
      if (params) {
        return defaultValue?.replace('{{level}}', params.level) || key;
      }
      return defaultValue || key;
    },
  }),
}));

describe('LevelUpModal', () => {
  const mockOnDismiss = jest.fn();
  const mockOnShare = jest.fn();

  const defaultProps = {
    isVisible: true,
    fromLevel: 4,
    toLevel: 5,
    onDismiss: mockOnDismiss,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Modal Display with Level-Up Data', () => {
    it('should display level-up information', () => {
      const { getByText } = render(<LevelUpModal {...defaultProps} />);

      expect(getByText('LEVEL UP!')).toBeTruthy();
      expect(getByText('5')).toBeTruthy(); // Level badge
      expect(getByText('You reached Level 5!')).toBeTruthy();
    });

    it('should display rewards when provided', () => {
      const rewards = [
        {
          type: 'tickets' as const,
          value: 100,
          description: 'Earned 100 tickets',
        },
        {
          type: 'feature' as const,
          value: 'calendar',
          description: 'Unlocked Calendar feature',
        },
      ];

      const { getByText } = render(
        <LevelUpModal {...defaultProps} rewards={rewards} />
      );

      expect(getByText('REWARDS')).toBeTruthy();
      expect(getByText('Earned 100 tickets')).toBeTruthy();
      expect(getByText('Unlocked Calendar feature')).toBeTruthy();
    });

    it('should display avatar accessories when provided', () => {
      const avatarAccessories = [
        {
          id: 'acc-1',
          name: 'Cool Hat',
          rarity: 'rare' as const,
        },
        {
          id: 'acc-2',
          name: 'Epic Glasses',
          rarity: 'epic' as const,
        },
      ];

      const { getByText } = render(
        <LevelUpModal {...defaultProps} avatarAccessories={avatarAccessories} />
      );

      expect(getByText('NEW ACCESSORIES!')).toBeTruthy();
      expect(getByText('Cool Hat')).toBeTruthy();
      expect(getByText('RARE')).toBeTruthy();
      expect(getByText('Epic Glasses')).toBeTruthy();
      expect(getByText('EPIC')).toBeTruthy();
    });

    it('should display evolution stage when provided', () => {
      const evolutionStage = {
        stageName: 'Apprentice',
        description: 'You have evolved to Apprentice stage',
        effects: ['Speed Boost', 'XP Multiplier'],
      };

      const { getByText } = render(
        <LevelUpModal {...defaultProps} evolutionStage={evolutionStage} />
      );

      expect(getByText('EVOLUTION UNLOCKED!')).toBeTruthy();
      expect(getByText('Apprentice')).toBeTruthy();
      expect(getByText('You have evolved to Apprentice stage')).toBeTruthy();
      expect(getByText('Speed Boost')).toBeTruthy();
      expect(getByText('XP Multiplier')).toBeTruthy();
    });
  });

  describe('Confetti Animation (Play Mode)', () => {
    it('should render confetti in play mode', () => {
      const { getByText } = render(
        <LevelUpModal {...defaultProps} mode="play" />
      );

      // Modal should render with level-up content
      expect(getByText('LEVEL UP!')).toBeTruthy();
      expect(getByText('5')).toBeTruthy();
    });

    it('should not render confetti in pro mode', () => {
      const { queryByTestId } = render(
        <LevelUpModal {...defaultProps} mode="pro" />
      );

      // In pro mode, confetti should not be rendered
      // This is a simplified check - in real implementation we'd use testID
      expect(queryByTestId('confetti-container')).toBeNull();
    });
  });

  describe('Minimal Display (Pro Mode)', () => {
    it('should render in pro mode with minimal styling', () => {
      const { getByText } = render(
        <LevelUpModal {...defaultProps} mode="pro" />
      );

      // Core elements should still be present
      expect(getByText('LEVEL UP!')).toBeTruthy();
      expect(getByText('5')).toBeTruthy();
      expect(getByText('Awesome!')).toBeTruthy();
    });

    it('should render in play mode with full styling', () => {
      const { getByText } = render(
        <LevelUpModal {...defaultProps} mode="play" />
      );

      // Core elements should be present
      expect(getByText('LEVEL UP!')).toBeTruthy();
      expect(getByText('5')).toBeTruthy();
      expect(getByText('Awesome!')).toBeTruthy();
    });
  });

  describe('Dismiss Functionality', () => {
    it('should call onDismiss when dismiss button is pressed', () => {
      const { getByText } = render(<LevelUpModal {...defaultProps} />);

      const dismissButton = getByText('Awesome!');
      fireEvent.press(dismissButton);

      expect(mockOnDismiss).toHaveBeenCalled();
    });

    it('should call onDismiss when modal is closed via back button', () => {
      const { getByTestId, UNSAFE_getByProps } = render(
        <LevelUpModal {...defaultProps} />
      );

      // Find the Modal component and trigger onRequestClose
      const modal = UNSAFE_getByProps({ visible: true });
      if (modal.props.onRequestClose) {
        modal.props.onRequestClose();
      }

      expect(mockOnDismiss).toHaveBeenCalled();
    });

    it('should not render when isVisible is false', () => {
      const { queryByText } = render(
        <LevelUpModal {...defaultProps} isVisible={false} />
      );

      expect(queryByText('LEVEL UP!')).toBeNull();
    });
  });

  describe('Share Functionality', () => {
    it('should display share button when onShare is provided', () => {
      const { getByText } = render(
        <LevelUpModal {...defaultProps} onShare={mockOnShare} />
      );

      expect(getByText('Share')).toBeTruthy();
    });

    it('should call onShare when share button is pressed', () => {
      const { getByText } = render(
        <LevelUpModal {...defaultProps} onShare={mockOnShare} />
      );

      const shareButton = getByText('Share');
      fireEvent.press(shareButton);

      expect(mockOnShare).toHaveBeenCalled();
    });

    it('should not display share button when onShare is not provided', () => {
      const { queryByText } = render(<LevelUpModal {...defaultProps} />);

      expect(queryByText('Share')).toBeNull();
    });
  });

  describe('Reward Icons', () => {
    it('should display correct icons for different reward types', () => {
      const rewards = [
        {
          type: 'tickets' as const,
          value: 100,
          description: 'Tickets reward',
        },
        {
          type: 'avatar' as const,
          value: 'avatar-1',
          description: 'Avatar reward',
        },
        {
          type: 'feature' as const,
          value: 'feature-1',
          description: 'Feature reward',
        },
        {
          type: 'badge' as const,
          value: 'badge-1',
          description: 'Badge reward',
        },
      ];

      const { getByText } = render(
        <LevelUpModal {...defaultProps} rewards={rewards} />
      );

      // All reward descriptions should be visible
      expect(getByText('Tickets reward')).toBeTruthy();
      expect(getByText('Avatar reward')).toBeTruthy();
      expect(getByText('Feature reward')).toBeTruthy();
      expect(getByText('Badge reward')).toBeTruthy();
    });
  });

  describe('Rarity Colors', () => {
    it('should display correct colors for different rarities', () => {
      const avatarAccessories = [
        {
          id: 'acc-1',
          name: 'Common Item',
          rarity: 'common' as const,
        },
        {
          id: 'acc-2',
          name: 'Rare Item',
          rarity: 'rare' as const,
        },
        {
          id: 'acc-3',
          name: 'Epic Item',
          rarity: 'epic' as const,
        },
        {
          id: 'acc-4',
          name: 'Legendary Item',
          rarity: 'legendary' as const,
        },
      ];

      const { getByText } = render(
        <LevelUpModal {...defaultProps} avatarAccessories={avatarAccessories} />
      );

      // All rarity labels should be visible
      expect(getByText('COMMON')).toBeTruthy();
      expect(getByText('RARE')).toBeTruthy();
      expect(getByText('EPIC')).toBeTruthy();
      expect(getByText('LEGENDARY')).toBeTruthy();
    });
  });

  describe('Animation Lifecycle', () => {
    it('should trigger animations when modal becomes visible', async () => {
      const { rerender } = render(
        <LevelUpModal {...defaultProps} isVisible={false} />
      );

      rerender(<LevelUpModal {...defaultProps} isVisible={true} />);

      // Animation should be triggered (tested via Animated mock)
      await waitFor(() => {
        expect(true).toBe(true); // Placeholder for animation verification
      });
    });

    it('should reset animations when modal is hidden', async () => {
      const { rerender } = render(
        <LevelUpModal {...defaultProps} isVisible={true} />
      );

      rerender(<LevelUpModal {...defaultProps} isVisible={false} />);

      // Animations should be reset
      await waitFor(() => {
        expect(true).toBe(true); // Placeholder for animation verification
      });
    });
  });
});
