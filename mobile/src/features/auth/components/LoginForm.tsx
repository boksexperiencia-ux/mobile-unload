import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAuth } from '../../../../app/contexts/AuthContext';
import { Button, Input } from '../../../components/ui';
import { FormField } from '../../../components/forms';
import { authService } from '../services';
import { useI18n } from '@/i18n/hooks';

export interface LoginFormProps {
  onSignUpPress: () => void;
  onForgotPasswordPress?: () => void;
}

export function LoginForm({ onSignUpPress, onForgotPasswordPress }: LoginFormProps) {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const { t } = useI18n();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  // Check biometric availability on mount
  React.useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    const available = await authService.isBiometricAvailable();
    const enabled = await authService.isBiometricEnabled();
    setBiometricAvailable(available && enabled);
  };

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password.trim()) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignIn = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      Alert.alert(
        'Sign In Failed',
        error instanceof Error ? error.message : 'An unexpected error occurred'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricSignIn = async () => {
    try {
      const success = await authService.authenticateWithBiometrics();
      if (success) {
        const { token, refreshToken } = await authService.getStoredCredentials();
        if (token && refreshToken) {
          // Validate stored token and sign in
          const user = await authService.validateToken(token);
          // This would typically be handled by the auth context
          console.log('Biometric sign in successful', user);
        }
      }
    } catch (error) {
      Alert.alert(
        'Biometric Authentication Failed',
        'Please try again or use your password'
      );
    }
  };

  return (
    <View style={{ padding: 24 }}>
      <View style={{ marginBottom: 32, alignItems: 'center' }}>
        <Text style={{
          fontSize: 28,
          fontWeight: 'bold',
          color: colors.foreground,
          marginBottom: 8,
        }}>
          {t('auth:loginForm.welcomeBack', 'Welcome Back')}
        </Text>
        <Text style={{
          fontSize: 16,
          color: colors.mutedForeground,
          textAlign: 'center',
        }}>
          {t('auth:loginForm.signInToAccount', 'Sign in to your NestQuest account')}
        </Text>
      </View>

      <FormField label="Email" error={errors.email} required>
        <Input
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </FormField>

      <FormField label="Password" error={errors.password} required>
        <View style={{ position: 'relative' }}>
          <Input
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TouchableOpacity
            style={{
              position: 'absolute',
              right: 12,
              top: 12,
              padding: 4,
            }}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons
              name={showPassword ? 'eye-off' : 'eye'}
              size={20}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>
      </FormField>

      {onForgotPasswordPress && (
        <TouchableOpacity
          onPress={onForgotPasswordPress}
          style={{ alignSelf: 'flex-end', marginBottom: 24 }}
        >
          <Text style={{
            color: colors.primary,
            fontSize: 14,
            fontWeight: '500',
          }}>
            {t('auth:loginForm.forgotPassword', 'Forgot Password?')}
          </Text>
        </TouchableOpacity>
      )}

      <Button
        title={t('auth:signIn.submit', 'Sign In')}
        onPress={handleSignIn}
        loading={isLoading}
        style={{ marginBottom: 16 }}
      />

      {biometricAvailable && (
        <Button
          title={t('auth:loginForm.signInWithBiometrics', 'Sign In with Biometrics')}
          onPress={handleBiometricSignIn}
          variant="outline"
          style={{ marginBottom: 24 }}
        />
      )}

      <View style={{
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <Text style={{
          color: colors.mutedForeground,
          fontSize: 14,
        }}>
          {t('auth:loginForm.dontHaveAccount', "Don't have an account?")}{' '}
        </Text>
        <TouchableOpacity onPress={onSignUpPress}>
          <Text style={{
            color: colors.primary,
            fontSize: 14,
            fontWeight: '600',
          }}>
            {t('auth:signUp.title', 'Sign Up')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}