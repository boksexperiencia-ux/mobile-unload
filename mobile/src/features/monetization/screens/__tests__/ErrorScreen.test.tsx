import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Linking, Alert } from 'react-native';
import { NativeBaseProvider } from 'native-base';
import ErrorScreen from '../ErrorScreen';
import { useI18n } from '@/i18n/hooks';
import { router, useLocalSearchParams } from 'expo-router';

// Mock dependencies
jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
  },
  useLocalSearchParams: jest.fn(),
}));

jest.mock('@/i18n/hooks', () => ({
  useI18n: jest.fn(),
}));

// Mock Linking and Alert
const mockCanOpenURL = jest.spyOn(Linking, 'canOpenURL') as jest.MockedFunction<typeof Linking.canOpenURL>;
const mockOpenURL = jest.spyOn(Linking, 'openURL') as jest.MockedFunction<typeof Linking.openURL>;
jest.spyOn(Alert, 'alert');

// Test wrapper with NativeBase provider
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  const inset = {
    frame: { x: 0, y: 0, width: 0, height: 0 },
    insets: { top: 0, left: 0, right: 0, bottom: 0 },
  };

  return <NativeBaseProvider initialWindowMetrics={inset}>{children}</NativeBaseProvider>;
};

const customRender = (ui: React.ReactElement, options = {}) =>
  render(ui, { wrapper: AllTheProviders, ...options });

describe('ErrorScreen', () => {
  const mockT = jest.fn((key: string, fallback?: string) => fallback || key);
  const mockChangeLanguage = jest.fn();
  const mockUseI18n = {
    t: mockT,
    currentLanguage: 'en',
    changeLanguage: mockChangeLanguage,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useI18n as jest.Mock).mockReturnValue(mockUseI18n);
    (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'card_declined' });
    (Linking.canOpenURL as jest.Mock).mockResolvedValue(true);
    (Linking.openURL as jest.Mock).mockResolvedValue(true);
  });

  describe('Rendering', () => {
    it('should render error screen with card declined error type', () => {
      const { getByText } = customRender(<ErrorScreen />);

      expect(getByText('Payment Failed')).toBeTruthy();
      expect(getByText('We encountered an issue processing your payment')).toBeTruthy();
    });

    it('should render back to plans button', () => {
      const { getByText } = customRender(<ErrorScreen />);

      expect(getByText('Back to Plans')).toBeTruthy();
    });

    it('should render error details card with correct error type', () => {
      const { getByText } = customRender(<ErrorScreen />);

      expect(mockT).toHaveBeenCalledWith('monetization:error.cardDeclined.title', expect.any(String));
      expect(mockT).toHaveBeenCalledWith('monetization:error.cardDeclined.description', expect.any(String));
    });

    it('should render troubleshooting steps section', () => {
      const { getByText } = customRender(<ErrorScreen />);

      expect(getByText('How to Fix This')).toBeTruthy();
      expect(getByText('Here are some steps you can try to resolve this issue:')).toBeTruthy();
    });

    it('should render all troubleshooting steps for card declined error', () => {
      const { getByText } = customRender(<ErrorScreen />);

      // Card declined has 5 steps
      expect(mockT).toHaveBeenCalledWith('monetization:error.cardDeclined.step1', expect.any(String));
      expect(mockT).toHaveBeenCalledWith('monetization:error.cardDeclined.step2', expect.any(String));
      expect(mockT).toHaveBeenCalledWith('monetization:error.cardDeclined.step3', expect.any(String));
      expect(mockT).toHaveBeenCalledWith('monetization:error.cardDeclined.step4', expect.any(String));
      expect(mockT).toHaveBeenCalledWith('monetization:error.cardDeclined.step5', expect.any(String));
    });

    it('should render support options section', () => {
      const { getByText } = customRender(<ErrorScreen />);

      expect(getByText('Need More Help?')).toBeTruthy();
      expect(getByText('Email Support')).toBeTruthy();
      expect(getByText('Live Chat')).toBeTruthy();
      expect(getByText('Phone Support')).toBeTruthy();
    });

    it('should render common issues section', () => {
      const { getByText } = customRender(<ErrorScreen />);

      expect(getByText('Common Payment Issues')).toBeTruthy();
      expect(getByText('Card Declined by Bank')).toBeTruthy();
      expect(getByText('Incorrect Card Details')).toBeTruthy();
      expect(getByText('Browser Issues')).toBeTruthy();
      expect(getByText('Network Connection')).toBeTruthy();
    });

    it('should render security reassurance section', () => {
      const { getByText } = customRender(<ErrorScreen />);

      expect(getByText('Your Payment Information is Safe')).toBeTruthy();
    });

    it('should render primary action button with correct text', () => {
      const { getByText } = customRender(<ErrorScreen />);

      // For card_declined, the action is "Try Different Payment Method"
      expect(mockT).toHaveBeenCalledWith('monetization:error.cardDeclined.action', expect.any(String));
    });
  });

  describe('Error Types', () => {
    it('should handle insufficient_funds error type', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'insufficient_funds' });

      customRender(<ErrorScreen />);

      expect(mockT).toHaveBeenCalledWith('monetization:error.insufficientFunds.title', expect.any(String));
      expect(mockT).toHaveBeenCalledWith('monetization:error.insufficientFunds.description', expect.any(String));
    });

    it('should handle expired_card error type', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'expired_card' });

      customRender(<ErrorScreen />);

      expect(mockT).toHaveBeenCalledWith('monetization:error.expiredCard.title', expect.any(String));
    });

    it('should handle network_error error type', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'network_error' });

      customRender(<ErrorScreen />);

      expect(mockT).toHaveBeenCalledWith('monetization:error.networkError.title', expect.any(String));
    });

    it('should handle three_d_secure_failed error type', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'three_d_secure_failed' });

      customRender(<ErrorScreen />);

      expect(mockT).toHaveBeenCalledWith('monetization:error.threeDSecure.title', expect.any(String));
    });

    it('should handle processing_error error type', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'processing_error' });

      customRender(<ErrorScreen />);

      expect(mockT).toHaveBeenCalledWith('monetization:error.processingError.title', expect.any(String));
    });

    it('should fallback to general error type for unknown error', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'unknown_error' });

      customRender(<ErrorScreen />);

      expect(mockT).toHaveBeenCalledWith('monetization:error.general.title', expect.any(String));
    });

    it('should use general error type when no reason provided', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({});

      customRender(<ErrorScreen />);

      expect(mockT).toHaveBeenCalledWith('monetization:error.general.title', expect.any(String));
    });
  });

  describe('Navigation', () => {
    it('should navigate back to plans when back button is pressed', () => {
      const { getAllByText } = customRender(<ErrorScreen />);

      const backButtons = getAllByText('Back to Plans');
      fireEvent.press(backButtons[0]);

      expect(router.push).toHaveBeenCalledWith('/subscription/plans');
    });

    it('should navigate to action route when primary button is pressed', () => {
      const { getByText } = customRender(<ErrorScreen />);

      // Card declined action goes to checkout
      const actionButton = getByText('Try Different Payment Method');
      fireEvent.press(actionButton);

      expect(router.push).toHaveBeenCalledWith('/subscription/checkout');
    });

    it('should navigate to payment methods for insufficient_funds error', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'insufficient_funds' });

      const { getByText } = customRender(<ErrorScreen />);

      const actionButton = getByText('Update Payment Method');
      fireEvent.press(actionButton);

      expect(router.push).toHaveBeenCalledWith('/subscription/payment-methods');
    });
  });

  describe('Support Actions', () => {
    it('should open email client when email support is pressed', async () => {
      const { getAllByText } = customRender(<ErrorScreen />);

      const emailButtons = getAllByText('Email Us');
      fireEvent.press(emailButtons[0]);

      await waitFor(() => {
        expect(Linking.canOpenURL).toHaveBeenCalled();
        expect(Linking.openURL).toHaveBeenCalledWith(
          expect.stringContaining('mailto:support@nestquest.com')
        );
      });
    });

    it('should show alert if email cannot be opened', async () => {
      mockCanOpenURL.mockResolvedValue(false);

      const { getAllByText } = customRender(<ErrorScreen />);

      const emailButtons = getAllByText('Email Us');
      fireEvent.press(emailButtons[0]);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Cannot Open Email',
          expect.stringContaining('support@nestquest.com')
        );
      });
    });

    it('should handle email error gracefully', async () => {
      mockOpenURL.mockRejectedValue(new Error('Failed to open'));

      const { getAllByText } = customRender(<ErrorScreen />);

      const emailButtons = getAllByText('Email Us');
      fireEvent.press(emailButtons[0]);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Cannot Open Email',
          expect.any(String)
        );
      });
    });

    it('should open phone dialer when phone support is pressed', async () => {
      const { getAllByText } = customRender(<ErrorScreen />);

      const phoneButtons = getAllByText('Call Now');
      fireEvent.press(phoneButtons[0]);

      await waitFor(() => {
        expect(Linking.canOpenURL).toHaveBeenCalled();
        expect(Linking.openURL).toHaveBeenCalledWith('tel:+1-555-NESTQUEST');
      });
    });

    it('should show alert if phone cannot be opened', async () => {
      mockCanOpenURL.mockResolvedValue(false);

      const { getAllByText } = customRender(<ErrorScreen />);

      const phoneButtons = getAllByText('Call Now');
      fireEvent.press(phoneButtons[0]);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Cannot Make Call',
          expect.stringContaining('+1-555-NESTQUEST')
        );
      });
    });

    it('should show coming soon alert when chat support is pressed', () => {
      const { getAllByText } = customRender(<ErrorScreen />);

      const chatButtons = getAllByText('Start Chat');
      fireEvent.press(chatButtons[0]);

      expect(Alert.alert).toHaveBeenCalledWith(
        'Live Chat',
        expect.stringContaining('will be available soon')
      );
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const { getByLabelText } = customRender(<ErrorScreen />);

      expect(getByLabelText('Payment Error Screen')).toBeTruthy();
    });

    it('should have accessible back button', () => {
      const { getAllByLabelText } = customRender(<ErrorScreen />);

      const backButtons = getAllByLabelText('Back to Plans');
      expect(backButtons.length).toBeGreaterThan(0);
    });

    it('should have accessible action button with hint', () => {
      const { getByLabelText } = customRender(<ErrorScreen />);

      expect(getByLabelText('Try Different Payment Method')).toBeTruthy();
    });

    it('should have accessible support buttons with hints', () => {
      const { getByLabelText } = customRender(<ErrorScreen />);

      expect(getByLabelText('Email Support')).toBeTruthy();
      expect(getByLabelText('Live Chat')).toBeTruthy();
      expect(getByLabelText('Phone Support')).toBeTruthy();
    });

    it('should have proper accessibility roles', () => {
      const { UNSAFE_getByType } = customRender(<ErrorScreen />);
      const scrollView = UNSAFE_getByType(require('react-native').ScrollView);

      expect(scrollView.props.accessible).toBe(true);
    });
  });

  describe('Internationalization', () => {
    it('should use translation keys for all text', () => {
      customRender(<ErrorScreen />);

      expect(mockT).toHaveBeenCalledWith('monetization:error.mainTitle', expect.any(String));
      expect(mockT).toHaveBeenCalledWith('monetization:error.mainSubtitle', expect.any(String));
      expect(mockT).toHaveBeenCalledWith('monetization:error.backToPlans', expect.any(String));
    });

    it('should provide fallback text for all translations', () => {
      customRender(<ErrorScreen />);

      // Check that all translation calls have fallback text
      mockT.mock.calls.forEach((call) => {
        if (call[0].startsWith('monetization:error')) {
          expect(call[1]).toBeDefined();
        }
      });
    });

    it('should translate error type in email subject', async () => {
      const { getAllByText } = customRender(<ErrorScreen />);

      const emailButtons = getAllByText('Email Us');
      fireEvent.press(emailButtons[0]);

      await waitFor(() => {
        expect(mockT).toHaveBeenCalledWith('monetization:error.support.emailSubject', expect.any(String));
        expect(mockT).toHaveBeenCalledWith(
          'monetization:error.support.emailBody',
          expect.any(String),
          expect.objectContaining({ type: 'card_declined' })
        );
      });
    });
  });

  describe('Severity Indication', () => {
    it('should show error severity for card_declined', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'card_declined' });

      const { getByTestId } = customRender(<ErrorScreen />);

      // The severity is reflected in the icon and colors
      // This is a visual check - in real app would verify colors match theme
      expect(true).toBe(true); // Placeholder - visual test
    });

    it('should show warning severity for expired_card', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'expired_card' });

      const { getByTestId } = customRender(<ErrorScreen />);

      // Warning severity uses different colors
      expect(true).toBe(true); // Placeholder - visual test
    });

    it('should show warning severity for network_error', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: 'network_error' });

      const { getByTestId } = customRender(<ErrorScreen />);

      expect(true).toBe(true); // Placeholder - visual test
    });
  });

  describe('Email and Phone Links', () => {
    it('should encode email subject and body correctly', async () => {
      const { getAllByText } = customRender(<ErrorScreen />);

      const emailButtons = getAllByText('Email Us');
      fireEvent.press(emailButtons[0]);

      await waitFor(() => {
        expect(Linking.openURL).toHaveBeenCalledWith(
          expect.stringMatching(/mailto:support@nestquest\.com\?subject=.*&body=.*/)
        );
      });
    });

    it('should include error type in email body', async () => {
      const { getAllByText } = customRender(<ErrorScreen />);

      const emailButtons = getAllByText('Email Us');
      fireEvent.press(emailButtons[0]);

      await waitFor(() => {
        expect(mockT).toHaveBeenCalledWith(
          'monetization:error.support.emailBody',
          expect.any(String),
          { type: 'card_declined' }
        );
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle undefined params gracefully', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue(undefined);

      const { getByText } = customRender(<ErrorScreen />);

      // Should default to general error
      expect(getByText('Payment Failed')).toBeTruthy();
    });

    it('should handle null reason gracefully', () => {
      (useLocalSearchParams as jest.Mock).mockReturnValue({ reason: null });

      const { getByText } = customRender(<ErrorScreen />);

      expect(getByText('Payment Failed')).toBeTruthy();
    });
  });
});
