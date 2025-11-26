import * as LocalAuthentication from 'expo-local-authentication';

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  success: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
  };
  token?: string;
  error?: string;
}

class AuthService {
  async isBiometricAvailable(): Promise<boolean> {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      return hasHardware && isEnrolled;
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      return false;
    }
  }

  async authenticateWithBiometrics(): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate with biometrics',
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Password',
      });
      return result.success;
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return false;
    }
  }

  async isBiometricEnabled(): Promise<boolean> {

    // This would typically check a user setting stored locally
    return true; // Default to enabled if biometric hardware is available
  }

  async getStoredCredentials(): Promise<{ token?: string; refreshToken?: string }> {

    // This would typically use expo-secure-store or similar
    return {
      token: undefined,
      refreshToken: undefined
    };
  }

  async validateToken(token: string): Promise<any> {

    // This would typically make an API call to validate the token
    throw new Error('Token validation not implemented yet');
  }

  async signIn(request: SignInRequest): Promise<AuthResponse> {

    return {
      success: false,
      error: 'Sign-in not implemented yet'
    };
  }

  async signUp(request: SignUpRequest): Promise<AuthResponse> {

    return {
      success: false,
      error: 'Sign-up not implemented yet'
    };
  }

  async signOut(): Promise<void> {

  }
}

export const authService = new AuthService();

// Default export for lazy loading compatibility
export default authService;