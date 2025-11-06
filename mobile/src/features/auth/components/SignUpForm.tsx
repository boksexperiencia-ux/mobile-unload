import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAuth } from '../../../../app/contexts/AuthContext';
import { Button, Input } from '../../../components/ui';
import { FormField } from '../../../components/forms';
import { useI18n } from '@/i18n/hooks';

export interface SignUpFormProps {
  onSignInPress: () => void;
}

export function SignUpForm({ onSignInPress }: SignUpFormProps) {
  const { colors } = useTheme();
  const { signUp } = useAuth();
  const { t } = useI18n();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!formData.name.trim()) {
      newErrors.name = t('auth:validation.nameRequired', 'Name is required');
    } else if (formData.name.trim().length < 2) {
      newErrors.name = t('auth:validation.nameMinLength', 'Name must be at least 2 characters');
    }

    if (!formData.email.trim()) {
      newErrors.email = t('auth:validation.emailRequired', 'Email is required');
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t('auth:validation.emailInvalid', 'Please enter a valid email');
    }

    if (!formData.password.trim()) {
      newErrors.password = t('auth:validation.passwordRequired', 'Password is required');
    } else if (formData.password.length < 8) {
      newErrors.password = t('auth:validation.passwordMinLength', 'Password must be at least 8 characters');
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = t('auth:validation.passwordComplexity', 'Password must contain uppercase, lowercase, and number');
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = t('auth:validation.confirmPasswordRequired', 'Please confirm your password');
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('auth:validation.passwordsNoMatch', 'Passwords do not match');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await signUp(
        formData.email.trim(),
        formData.password,
        formData.name.trim()
      );
    } catch (error) {
      Alert.alert(
        t('auth:errors.signUpFailed', 'Sign Up Failed'),
        error instanceof Error ? error.message : t('auth:errors.unexpectedError', 'An unexpected error occurred')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const updateFormData = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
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
          {t('auth:signUp.title', 'Create Account')}
        </Text>
        <Text style={{
          fontSize: 16,
          color: colors.mutedForeground,
          textAlign: 'center',
        }}>
          {t('auth:signUp.subtitle', 'Join NestQuest and start your family journey')}
        </Text>
      </View>

      <FormField label={t('auth:signUp.name', 'Full Name')} error={errors.name} required>
        <Input
          value={formData.name}
          onChangeText={(value) => updateFormData('name', value)}
          placeholder={t('auth:signUp.namePlaceholder', 'Enter your full name')}
          autoCapitalize="words"
          autoCorrect={false}
        />
      </FormField>

      <FormField label={t('auth:signUp.email', 'Email')} error={errors.email} required>
        <Input
          value={formData.email}
          onChangeText={(value) => updateFormData('email', value)}
          placeholder={t('auth:signUp.emailPlaceholder', 'Enter your email')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </FormField>

      <FormField label={t('auth:signUp.password', 'Password')} error={errors.password} required>
        <View style={{ position: 'relative' }}>
          <Input
            value={formData.password}
            onChangeText={(value) => updateFormData('password', value)}
            placeholder={t('auth:signUp.passwordPlaceholder', 'Create a password')}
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

      <FormField label={t('auth:signUp.confirmPassword', 'Confirm Password')} error={errors.confirmPassword} required>
        <View style={{ position: 'relative' }}>
          <Input
            value={formData.confirmPassword}
            onChangeText={(value) => updateFormData('confirmPassword', value)}
            placeholder={t('auth:signUp.confirmPasswordPlaceholder', 'Confirm your password')}
            secureTextEntry={!showConfirmPassword}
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
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Ionicons
              name={showConfirmPassword ? 'eye-off' : 'eye'}
              size={20}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>
      </FormField>

      <Button
        title={t('auth:signUp.submit', 'Create Account')}
        onPress={handleSignUp}
        loading={isLoading}
        style={{ marginBottom: 24 }}
      />

      <View style={{
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <Text style={{
          color: colors.mutedForeground,
          fontSize: 14,
        }}>
          {t('auth:signUp.haveAccount', 'Already have an account?')}{' '}
        </Text>
        <TouchableOpacity onPress={onSignInPress}>
          <Text style={{
            color: colors.primary,
            fontSize: 14,
            fontWeight: '600',
          }}>
            {t('auth:signUp.signIn', 'Sign In')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}