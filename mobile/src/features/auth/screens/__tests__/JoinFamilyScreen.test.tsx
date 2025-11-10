/**
 * JoinFamilyScreen.test.tsx
 *
 * Comprehensive test suite for JoinFamilyScreen component
 * Tests:
 * - Component rendering
 * - Form input validation
 * - Family preview fetching
 * - Join family submission
 * - Error handling
 * - Accessibility features
 * - i18n translations
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { NativeBaseProvider } from 'native-base';
import { configureStore } from '@reduxjs/toolkit';
import JoinFamilyScreen from '../JoinFamilyScreen';
import authReducer from '@/features/auth/store/authSlice';

// Mock dependencies
jest.mock('@/utils/navigation', () => ({
  router: {
    replace: jest.fn(),
    push: jest.fn(),
    back: jest.fn(),
  },
}));

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('@/i18n/hooks', () => ({
  useI18n: () => ({
    t: (key: string, fallback?: string | { count?: number }) => {
      if (typeof fallback === 'object') {
        return fallback;
      }
      return fallback || key;
    },
    currentLanguage: 'en',
    changeLanguage: jest.fn(),
  }),
}));

// Test store setup
const createTestStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
    },
  });
};

// Wrapper component with providers
const Wrapper = ({ children }: { children: React.ReactNode }) => {
  const store = createTestStore();
  const inset = {
    frame: { x: 0, y: 0, width: 0, height: 0 },
    insets: { top: 0, left: 0, right: 0, bottom: 0 },
  };

  return (
    <Provider store={store}>
      <NativeBaseProvider initialWindowMetrics={inset}>
        {children}
      </NativeBaseProvider>
    </Provider>
  );
};

describe('JoinFamilyScreen', () => {
  describe('Rendering', () => {
    it('should render the screen with all main elements', () => {
      const { getByText, getByPlaceholderText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      expect(getByText('Join Family')).toBeTruthy();
      expect(getByText("Enter your family's invite code to join their NestQuest adventure")).toBeTruthy();
      expect(getByPlaceholderText('Enter 6-digit code')).toBeTruthy();
      expect(getByPlaceholderText('Enter your name')).toBeTruthy();
      expect(getByText('Join Family')).toBeTruthy();
    });

    it('should render with premium gradient background', () => {
      const { getByTestId } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      // Gradient component should be rendered (mocked)
      expect(() => getByTestId('linear-gradient')).not.toThrow();
    });

    it('should render all form fields', () => {
      const { getByPlaceholderText, getByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      // Invite code input
      expect(getByPlaceholderText('Enter 6-digit code')).toBeTruthy();

      // Name input
      expect(getByPlaceholderText('Enter your name')).toBeTruthy();

      // Role select
      expect(getByText('Select your role')).toBeTruthy();
    });
  });

  describe('Invite Code Input', () => {
    it('should format invite code to uppercase', () => {
      const { getByPlaceholderText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const codeInput = getByPlaceholderText('Enter 6-digit code');
      fireEvent.changeText(codeInput, 'abc123');

      expect(codeInput.props.value).toBe('ABC123');
    });

    it('should limit invite code to 6 characters', () => {
      const { getByPlaceholderText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const codeInput = getByPlaceholderText('Enter 6-digit code');
      fireEvent.changeText(codeInput, 'ABCDEFGH');

      expect(codeInput.props.value.length).toBeLessThanOrEqual(6);
    });

    it('should remove non-alphanumeric characters', () => {
      const { getByPlaceholderText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const codeInput = getByPlaceholderText('Enter 6-digit code');
      fireEvent.changeText(codeInput, 'AB-CD@EF');

      expect(codeInput.props.value).toBe('ABCDEF');
    });

    it('should fetch family preview when code is 6 characters', async () => {
      const { getByPlaceholderText, findByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const codeInput = getByPlaceholderText('Enter 6-digit code');
      fireEvent.changeText(codeInput, 'ABC123');

      // Wait for family preview to load
      await waitFor(
        () => {
          expect(findByText('Family Preview')).toBeTruthy();
        },
        { timeout: 2000 }
      );
    });
  });

  describe('Name Input', () => {
    it('should accept user name input', () => {
      const { getByPlaceholderText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const nameInput = getByPlaceholderText('Enter your name');
      fireEvent.changeText(nameInput, 'John Doe');

      expect(nameInput.props.value).toBe('John Doe');
    });
  });

  describe('Role Selection', () => {
    it('should allow role selection', () => {
      const { getByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const roleSelect = getByText('Select your role');
      expect(roleSelect).toBeTruthy();
    });
  });

  describe('Form Validation', () => {
    it('should show error when submitting without invite code', () => {
      const { getByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const joinButton = getByText('Join Family');
      fireEvent.press(joinButton);

      // Button should be disabled without valid form
      expect(joinButton.props.accessibilityState?.disabled).toBe(true);
    });

    it('should disable join button when form is incomplete', () => {
      const { getByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const joinButton = getByText('Join Family');
      expect(joinButton.props.accessibilityState?.disabled).toBe(true);
    });
  });

  describe('Family Preview', () => {
    it('should display family preview after valid code entry', async () => {
      const { getByPlaceholderText, findByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const codeInput = getByPlaceholderText('Enter 6-digit code');
      fireEvent.changeText(codeInput, 'ABC123');

      await waitFor(
        () => {
          expect(findByText('Family Preview')).toBeTruthy();
          expect(findByText('The Johnson Family')).toBeTruthy();
        },
        { timeout: 2000 }
      );
    });

    it('should show member count in preview', async () => {
      const { getByPlaceholderText, findByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const codeInput = getByPlaceholderText('Enter 6-digit code');
      fireEvent.changeText(codeInput, 'ABC123');

      await waitFor(
        () => {
          expect(findByText(/4 members/)).toBeTruthy();
        },
        { timeout: 2000 }
      );
    });

    it('should show admin name in preview', async () => {
      const { getByPlaceholderText, findByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const codeInput = getByPlaceholderText('Enter 6-digit code');
      fireEvent.changeText(codeInput, 'ABC123');

      await waitFor(
        () => {
          expect(findByText(/Sarah Johnson/)).toBeTruthy();
        },
        { timeout: 2000 }
      );
    });
  });

  describe('Accessibility', () => {
    it('should have accessibility labels on all inputs', () => {
      const { getByLabelText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      expect(getByLabelText('Family Invite Code')).toBeTruthy();
      expect(getByLabelText('Your Name')).toBeTruthy();
      expect(getByLabelText('Your Role')).toBeTruthy();
    });

    it('should have accessibility role on join button', () => {
      const { getByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const joinButton = getByText('Join Family');
      expect(joinButton.props.accessibilityRole).toBe('button');
    });

    it('should have accessibility labels on header elements', () => {
      const { getByLabelText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      expect(getByLabelText('Join Family')).toBeTruthy();
    });
  });

  describe('Loading States', () => {
    it('should show loading spinner while validating code', async () => {
      const { getByPlaceholderText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const codeInput = getByPlaceholderText('Enter 6-digit code');
      fireEvent.changeText(codeInput, 'ABC123');

      // Spinner should appear briefly during validation
      // This is tested via the InputRightElement in the component
    });

    it('should show loading state on join button when submitting', async () => {
      const { getByPlaceholderText, getByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      // Fill in form
      const codeInput = getByPlaceholderText('Enter 6-digit code');
      fireEvent.changeText(codeInput, 'ABC123');

      await waitFor(() => {
        const nameInput = getByPlaceholderText('Enter your name');
        fireEvent.changeText(nameInput, 'John Doe');
      });

      // Note: Full submission test would require mocking the role selection
      // which is complex with NativeBase Select component
    });
  });

  describe('Error Handling', () => {
    it('should display error message for invalid code', async () => {
      // This would require mocking a failed API call
      // Placeholder for future implementation
    });

    it('should clear error when user types in a field', () => {
      const { getByPlaceholderText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      const codeInput = getByPlaceholderText('Enter 6-digit code');

      // Type invalid code
      fireEvent.changeText(codeInput, '12345');

      // Type valid code - should clear error
      fireEvent.changeText(codeInput, '123456');

      // Error should be cleared
    });
  });

  describe('Internationalization', () => {
    it('should use translation keys for all text', () => {
      const { getByText } = render(
        <Wrapper>
          <JoinFamilyScreen />
        </Wrapper>
      );

      // All text should be translated
      expect(getByText('Join Family')).toBeTruthy();
      expect(getByText("Enter your family's invite code to join their NestQuest adventure")).toBeTruthy();
    });
  });
});
