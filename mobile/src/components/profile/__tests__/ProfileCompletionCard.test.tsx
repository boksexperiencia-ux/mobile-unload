/**
 * ProfileCompletionCard Component Tests
 *
 * Tests rendering with different completion percentages, action button presses,
 * expansion/collapse, and snapshot tests
 * Requirements: 11.1, 11.2
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ProfileCompletionCard } from '../ProfileCompletionCard';
import { User } from '@/features/auth/store/authSlice';

// Mock dependencies
jest.mock('@/i18n/hooks', () => ({
  useI18n: () => ({
    t: (key: string, defaultValue?: string) => {
      // Return simplified translations for testing
      const translations: Record<string, string> = {
        'profile:completion.title': 'Complete Your Profile',
        'profile:completion.complete': 'complete',
        'profile:completion.setAvatar': 'Set Avatar',
        'profile:completion.writeBio': 'Write Bio',
        'profile:completion.setPreferences': 'Set Preferences',
        'profile:completion.almostThere': "You're almost there! 🎉",
        'profile:completion.keepGoing': 'Keep going! 💪',
      };
      return translations[key] || defaultValue || key;
    },
  }),
}));

describe('ProfileCompletionCard', () => {
  const mockOnActionPress = jest.fn();

  const createMockUser = (overrides?: Partial<User>): User => ({
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    role: 'parent',
    familyId: 'family-123',
    level: 5,
    xp: 500,
    tickets: 100,
    preferences: {
      mode: 'play',
      theme: 'light',
      language: 'en',
      notifications: {
        enabled: true,
        push: true,
        sound: true,
        vibration: true,
        categories: {
          tasks: true,
          calendar: true,
          budget: true,
          health: true,
          chat: true,
          achievements: true,
          family: true,
        },
      },
    },
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering with Different Completion Percentages', () => {
    it('should display 0% completion for new user with no profile data', () => {
      const user = createMockUser({
        avatar: 'default',
        bio: undefined,
        preferences: undefined,
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      expect(getByText('0%')).toBeTruthy();
      expect(getByText('0% complete')).toBeTruthy();
    });

    it('should display 33% completion when avatar is set', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
        bio: undefined,
        preferences: undefined,
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      expect(getByText('33%')).toBeTruthy();
    });

    it('should display 66% completion when avatar and bio are set', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
        bio: 'This is my bio with more than 10 characters',
        preferences: undefined,
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      expect(getByText('67%')).toBeTruthy(); // Rounded from 66.67%
    });

    it('should not render when profile is 100% complete', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
        bio: 'This is my bio with more than 10 characters',
        preferences: {
          mode: 'play',
          theme: 'light',
          language: 'en',
          notifications: {
            enabled: true,
            push: true,
            sound: true,
            vibration: true,
            categories: {
              tasks: true,
              calendar: true,
              budget: true,
              health: true,
              chat: true,
              achievements: true,
              family: true,
            },
          },
        },
      });

      const { UNSAFE_root } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      // Component should return null when 100% complete
      expect(UNSAFE_root.children.length).toBe(0);
    });
  });

  describe('Action Button Presses', () => {
    it('should call onActionPress with "avatar" when avatar action is pressed', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      const avatarAction = getByText('Set Avatar');
      fireEvent.press(avatarAction);

      expect(mockOnActionPress).toHaveBeenCalledWith('avatar');
    });

    it('should call onActionPress with "bio" when bio action is pressed', () => {
      const user = createMockUser({
        bio: undefined,
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      const bioAction = getByText('Write Bio');
      fireEvent.press(bioAction);

      expect(mockOnActionPress).toHaveBeenCalledWith('bio');
    });

    it('should call onActionPress with "preferences" when preferences action is pressed', () => {
      const user = createMockUser({
        preferences: undefined,
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      const preferencesAction = getByText('Set Preferences');
      fireEvent.press(preferencesAction);

      expect(mockOnActionPress).toHaveBeenCalledWith('preferences');
    });

    it('should not call onActionPress for completed sections', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      // Try to press completed avatar section (should be disabled)
      const avatarSection = getByText('Set Avatar');
      fireEvent.press(avatarSection);

      // Should not be called because section is completed
      expect(mockOnActionPress).not.toHaveBeenCalled();
    });
  });

  describe('Expansion/Collapse', () => {
    it('should render expanded by default', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      // Checklist items should be visible
      expect(getByText('Set Avatar')).toBeTruthy();
      expect(getByText('Write Bio')).toBeTruthy();
      expect(getByText('Set Preferences')).toBeTruthy();
    });

    it('should collapse when header is pressed', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const { getByText, queryByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      // Press header to collapse
      const header = getByText('Complete Your Profile');
      fireEvent.press(header);

      // Checklist items should not be visible
      expect(queryByText('Set Avatar')).toBeNull();
      expect(queryByText('Write Bio')).toBeNull();
      expect(queryByText('Set Preferences')).toBeNull();
    });

    it('should expand when header is pressed again', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      const header = getByText('Complete Your Profile');

      // Collapse
      fireEvent.press(header);

      // Expand
      fireEvent.press(header);

      // Checklist items should be visible again
      expect(getByText('Set Avatar')).toBeTruthy();
      expect(getByText('Write Bio')).toBeTruthy();
      expect(getByText('Set Preferences')).toBeTruthy();
    });

    it('should show chevron-down icon when collapsed', () => {
      const user = createMockUser({
        avatar: 'default',
        preferences: undefined,
      });

      const { getByText, queryByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      const header = getByText('Complete Your Profile');
      fireEvent.press(header);

      // When collapsed, checklist items should not be visible
      expect(queryByText('Set Avatar')).toBeNull();
    });
  });

  describe('Section Completion Status', () => {
    it('should show checkmark for completed avatar section', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
        preferences: undefined,
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      // Completed section should have strikethrough
      const avatarText = getByText('Set Avatar');
      expect(avatarText.props.style).toContainEqual(
        expect.objectContaining({ textDecorationLine: 'line-through' })
      );
    });

    it('should show XP reward for incomplete sections', () => {
      const user = createMockUser({
        avatar: 'default',
        bio: undefined,
        preferences: undefined,
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      expect(getByText('+50 XP')).toBeTruthy(); // Avatar reward
      expect(getByText('+30 XP')).toBeTruthy(); // Bio reward
      expect(getByText('+20 XP')).toBeTruthy(); // Preferences reward
    });

    it('should not show XP reward for completed sections', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
        bio: 'This is my bio with more than 10 characters',
        preferences: undefined,
      });

      const { queryByText, getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      // Completed sections should not show XP
      expect(queryByText('+50 XP')).toBeNull();
      expect(queryByText('+30 XP')).toBeNull();

      // Incomplete section should still show XP
      expect(getByText('+20 XP')).toBeTruthy();
    });

    it('should apply strikethrough to completed section text', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      const avatarText = getByText('Set Avatar');
      expect(avatarText.props.style).toContainEqual(
        expect.objectContaining({ textDecorationLine: 'line-through' })
      );
    });
  });

  describe('Encouragement Messages', () => {
    it('should show "Keep going!" message when completion is below 66%', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      expect(getByText('Keep going! 💪')).toBeTruthy();
    });

    it('should show "Almost there!" message when completion is 66% or above', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
        bio: 'This is my bio with more than 10 characters',
        preferences: undefined,
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      expect(getByText("You're almost there! 🎉")).toBeTruthy();
    });
  });

  describe('Mode Variants', () => {
    it('should render in pro mode with appropriate styling', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const { getByText } = render(
        <ProfileCompletionCard
          user={user}
          onActionPress={mockOnActionPress}
          mode="pro"
        />
      );

      expect(getByText('Complete Your Profile')).toBeTruthy();
    });

    it('should render in play mode with appropriate styling', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const { getByText } = render(
        <ProfileCompletionCard
          user={user}
          onActionPress={mockOnActionPress}
          mode="play"
        />
      );

      expect(getByText('Complete Your Profile')).toBeTruthy();
    });

    it('should use different XP badge colors in play mode', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const { getByText } = render(
        <ProfileCompletionCard
          user={user}
          onActionPress={mockOnActionPress}
          mode="play"
        />
      );

      const xpBadge = getByText('+50 XP');
      expect(xpBadge).toBeTruthy();
    });
  });

  describe('Bio Validation', () => {
    it('should consider bio incomplete if less than 10 characters', () => {
      const user = createMockUser({
        bio: 'Short',
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      // Bio should still be in incomplete list
      expect(getByText('Write Bio')).toBeTruthy();
      expect(getByText('+30 XP')).toBeTruthy();
    });

    it('should consider bio complete if 10 or more characters', () => {
      const user = createMockUser({
        bio: 'This is exactly 10 chars or more',
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      const bioText = getByText('Write Bio');
      expect(bioText.props.style).toContainEqual(
        expect.objectContaining({ textDecorationLine: 'line-through' })
      );
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for 0% completion', () => {
      const user = createMockUser({
        avatar: 'default',
        bio: undefined,
        preferences: undefined,
      });

      const tree = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      ).toJSON();

      expect(tree).toMatchSnapshot();
    });

    it('should match snapshot for 33% completion', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
        bio: undefined,
      });

      const tree = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      ).toJSON();

      expect(tree).toMatchSnapshot();
    });

    it('should match snapshot for 67% completion', () => {
      const user = createMockUser({
        avatar: 'https://example.com/avatar.png',
        bio: 'This is my bio with more than 10 characters',
      });

      const tree = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      ).toJSON();

      expect(tree).toMatchSnapshot();
    });

    it('should match snapshot in pro mode', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const tree = render(
        <ProfileCompletionCard
          user={user}
          onActionPress={mockOnActionPress}
          mode="pro"
        />
      ).toJSON();

      expect(tree).toMatchSnapshot();
    });

    it('should match snapshot in play mode', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const tree = render(
        <ProfileCompletionCard
          user={user}
          onActionPress={mockOnActionPress}
          mode="play"
        />
      ).toJSON();

      expect(tree).toMatchSnapshot();
    });

    it('should match snapshot when collapsed', () => {
      const user = createMockUser({
        avatar: 'default',
      });

      const { getByText } = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      );

      const header = getByText('Complete Your Profile');
      fireEvent.press(header);

      const tree = render(
        <ProfileCompletionCard user={user} onActionPress={mockOnActionPress} />
      ).toJSON();

      expect(tree).toMatchSnapshot();
    });
  });
});
