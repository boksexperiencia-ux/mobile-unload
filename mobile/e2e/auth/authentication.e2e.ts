/**
 * E2E Test: Authentication Flow
 * Tests sign in, sign up, sign out, and password reset flows
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Authentication E2E', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  describe('Sign In Flow', () => {
    it('should display the sign in screen on first launch', async () => {
      await detoxExpect(element(by.id('sign-in-screen'))).toBeVisible();
      await detoxExpect(element(by.id('email-input'))).toBeVisible();
      await detoxExpect(element(by.id('password-input'))).toBeVisible();
      await detoxExpect(element(by.id('sign-in-button'))).toBeVisible();
    });

    it('should show validation errors for empty fields', async () => {
      // Try to sign in without entering credentials
      await element(by.id('sign-in-button')).tap();

      // Verify error messages
      await detoxExpect(element(by.text(/email is required/i))).toBeVisible();
      await detoxExpect(element(by.text(/password is required/i))).toBeVisible();
    });

    it('should show validation error for invalid email', async () => {
      // Enter invalid email
      await element(by.id('email-input')).typeText('invalid-email');
      await element(by.id('password-input')).typeText('password123');
      await element(by.id('sign-in-button')).tap();

      // Verify error message
      await detoxExpect(element(by.text(/invalid email format/i))).toBeVisible();
    });

    it('should show error for incorrect credentials', async () => {
      // Enter incorrect credentials
      await element(by.id('email-input')).typeText('wrong@example.com');
      await element(by.id('password-input')).typeText('wrongpassword');
      await element(by.id('sign-in-button')).tap();

      // Wait for API response and error
      await waitFor(element(by.text(/invalid credentials/i)))
        .toBeVisible()
        .withTimeout(5000);
    });

    it('should successfully sign in with valid credentials', async () => {
      // Enter valid credentials
      await element(by.id('email-input')).typeText('test@nestquest.com');
      await element(by.id('password-input')).typeText('TestPassword123!');
      await element(by.id('sign-in-button')).tap();

      // Wait for sign in and navigation to dashboard
      await waitFor(element(by.id('dashboard-screen')))
        .toBeVisible()
        .withTimeout(10000);

      // Verify user is logged in
      await detoxExpect(element(by.id('user-greeting'))).toBeVisible();
    });

    it('should remember user with "Remember Me" option', async () => {
      // Enable remember me
      await element(by.id('remember-me-checkbox')).tap();

      // Sign in
      await element(by.id('email-input')).typeText('test@nestquest.com');
      await element(by.id('password-input')).typeText('TestPassword123!');
      await element(by.id('sign-in-button')).tap();

      // Wait for dashboard
      await waitFor(element(by.id('dashboard-screen')))
        .toBeVisible()
        .withTimeout(10000);

      // Reload app
      await device.reloadReactNative();

      // Should still be logged in
      await waitFor(element(by.id('dashboard-screen')))
        .toBeVisible()
        .withTimeout(5000);
    });

    it('should toggle password visibility', async () => {
      // Enter password
      await element(by.id('password-input')).typeText('TestPassword123!');

      // Toggle visibility
      await element(by.id('password-visibility-toggle')).tap();

      // Password should be visible (text input type changed)
      // Toggle back
      await element(by.id('password-visibility-toggle')).tap();
    });
  });

  describe('Sign Up Flow', () => {
    it('should navigate to sign up screen', async () => {
      await element(by.id('go-to-signup-link')).tap();
      await detoxExpect(element(by.id('sign-up-screen'))).toBeVisible();
    });

    it('should show validation errors for sign up form', async () => {
      await element(by.id('go-to-signup-link')).tap();

      // Try to sign up without filling form
      await element(by.id('sign-up-button')).tap();

      // Verify all required field errors
      await detoxExpect(element(by.text(/name is required/i))).toBeVisible();
      await detoxExpect(element(by.text(/email is required/i))).toBeVisible();
      await detoxExpect(element(by.text(/password is required/i))).toBeVisible();
    });

    it('should validate password requirements', async () => {
      await element(by.id('go-to-signup-link')).tap();

      await element(by.id('name-input')).typeText('Test User');
      await element(by.id('email-input')).typeText('newuser@example.com');
      await element(by.id('password-input')).typeText('weak');
      await element(by.id('confirm-password-input')).typeText('weak');
      await element(by.id('sign-up-button')).tap();

      // Should show password requirements error
      await detoxExpect(element(by.text(/password must be at least 8 characters/i))).toBeVisible();
    });

    it('should validate password confirmation match', async () => {
      await element(by.id('go-to-signup-link')).tap();

      await element(by.id('name-input')).typeText('Test User');
      await element(by.id('email-input')).typeText('newuser@example.com');
      await element(by.id('password-input')).typeText('TestPassword123!');
      await element(by.id('confirm-password-input')).typeText('DifferentPassword123!');
      await element(by.id('sign-up-button')).tap();

      // Should show mismatch error
      await detoxExpect(element(by.text(/passwords do not match/i))).toBeVisible();
    });

    it('should successfully create new account', async () => {
      await element(by.id('go-to-signup-link')).tap();

      // Fill in valid registration data
      await element(by.id('name-input')).typeText('New Test User');
      await element(by.id('email-input')).typeText(`newuser${Date.now()}@example.com`);
      await element(by.id('password-input')).typeText('SecurePassword123!');
      await element(by.id('confirm-password-input')).typeText('SecurePassword123!');

      // Accept terms
      await element(by.id('terms-checkbox')).tap();

      // Submit
      await element(by.id('sign-up-button')).tap();

      // Should navigate to onboarding or dashboard
      await waitFor(element(by.id('onboarding-screen')).or(element(by.id('dashboard-screen'))))
        .toBeVisible()
        .withTimeout(10000);
    });
  });

  describe('Password Reset Flow', () => {
    it('should navigate to forgot password screen', async () => {
      await element(by.id('forgot-password-link')).tap();
      await detoxExpect(element(by.id('forgot-password-screen'))).toBeVisible();
    });

    it('should validate email on password reset', async () => {
      await element(by.id('forgot-password-link')).tap();

      // Try without email
      await element(by.id('send-reset-button')).tap();
      await detoxExpect(element(by.text(/email is required/i))).toBeVisible();

      // Try with invalid email
      await element(by.id('email-input')).typeText('invalid');
      await element(by.id('send-reset-button')).tap();
      await detoxExpect(element(by.text(/invalid email format/i))).toBeVisible();
    });

    it('should send password reset email', async () => {
      await element(by.id('forgot-password-link')).tap();

      await element(by.id('email-input')).typeText('test@nestquest.com');
      await element(by.id('send-reset-button')).tap();

      // Should show success message
      await waitFor(element(by.text(/reset link sent/i)))
        .toBeVisible()
        .withTimeout(5000);
    });

    it('should navigate back to sign in from password reset', async () => {
      await element(by.id('forgot-password-link')).tap();
      await element(by.id('back-to-signin-link')).tap();
      await detoxExpect(element(by.id('sign-in-screen'))).toBeVisible();
    });
  });

  describe('Sign Out Flow', () => {
    beforeEach(async () => {
      // Sign in first
      await element(by.id('email-input')).typeText('test@nestquest.com');
      await element(by.id('password-input')).typeText('TestPassword123!');
      await element(by.id('sign-in-button')).tap();
      await waitFor(element(by.id('dashboard-screen')))
        .toBeVisible()
        .withTimeout(10000);
    });

    it('should sign out from settings', async () => {
      // Navigate to settings
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Settings')).tap();

      // Tap sign out
      await element(by.id('sign-out-button')).tap();

      // Confirm sign out
      await element(by.text('Sign Out')).tap();

      // Should return to sign in screen
      await waitFor(element(by.id('sign-in-screen')))
        .toBeVisible()
        .withTimeout(5000);
    });

    it('should clear session data on sign out', async () => {
      // Navigate to settings and sign out
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Settings')).tap();
      await element(by.id('sign-out-button')).tap();
      await element(by.text('Sign Out')).tap();

      // Wait for sign in screen
      await waitFor(element(by.id('sign-in-screen')))
        .toBeVisible()
        .withTimeout(5000);

      // Reload app - should still show sign in
      await device.reloadReactNative();
      await detoxExpect(element(by.id('sign-in-screen'))).toBeVisible();
    });
  });

  describe('Biometric Authentication', () => {
    it('should offer biometric setup after first sign in', async () => {
      // Sign in
      await element(by.id('email-input')).typeText('test@nestquest.com');
      await element(by.id('password-input')).typeText('TestPassword123!');
      await element(by.id('sign-in-button')).tap();

      // Wait for biometric prompt (if available)
      // This depends on device capabilities
      try {
        await waitFor(element(by.text(/enable face id|enable touch id|enable biometrics/i)))
          .toBeVisible()
          .withTimeout(3000);

        // Accept or decline
        await element(by.text('Enable')).tap();
      } catch {
        // Biometrics not available, continue
      }

      await waitFor(element(by.id('dashboard-screen')))
        .toBeVisible()
        .withTimeout(5000);
    });
  });
});
