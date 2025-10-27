import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '../../../components/layout';
import { LoginForm } from '../components/LoginForm';
import { BiometricAuth } from '../components/BiometricAuth';
import { authService } from '../services/authService';

export default function SignInScreen() {
  const navigation = useNavigation();
  const [showBiometric, setShowBiometric] = useState(false);

  React.useEffect(() => {
    checkForBiometricAuth();
  }, []);

  const checkForBiometricAuth = async () => {
    const isAvailable = await authService.isBiometricAvailable();
    const isEnabled = await authService.isBiometricEnabled();
    const { token } = await authService.getStoredCredentials();
    
    // Show biometric auth if available, enabled, and we have stored credentials
    if (isAvailable && isEnabled && token) {
      setShowBiometric(true);
    }
  };

  const handleBiometricSuccess = () => {
    // Biometric auth successful - user will be automatically signed in
    // by the auth context
    setShowBiometric(false);
  };

  const handleBiometricFallback = () => {
    setShowBiometric(false);
  };

  const handleSignUpPress = () => {
    navigation.navigate('SignUp' as never);
  };

  const handleForgotPasswordPress = () => {
    // TODO: Implement forgot password flow
    console.log('Forgot password pressed');
  };

  if (showBiometric) {
    return (
      <ScreenContainer safeArea>
        <BiometricAuth
          onSuccess={handleBiometricSuccess}
          onFallback={handleBiometricFallback}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable safeArea>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <LoginForm
          onSignUpPress={handleSignUpPress}
          onForgotPasswordPress={handleForgotPasswordPress}
        />
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}