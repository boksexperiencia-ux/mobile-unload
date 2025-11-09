import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { Button } from '../../../components/ui';
import { authService } from '../services';
import { useI18n } from '@/i18n/hooks';

export interface BiometricAuthProps {
  onSuccess: () => void;
  onFallback: () => void;
  onCancel?: () => void;
}

export function BiometricAuth({ onSuccess, onFallback, onCancel }: BiometricAuthProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    const available = await authService.isBiometricAvailable();
    setIsAvailable(available);

    if (!available) {
      onFallback();
    }
  };

  const handleBiometricAuth = async () => {
    setIsLoading(true);
    try {
      const success = await authService.authenticateWithBiometrics();
      if (success) {
        onSuccess();
      } else {
        Alert.alert(
          t('auth:biometric.authenticationFailed', 'Authentication Failed'),
          t('auth:biometric.authenticationNotSuccessful', 'Biometric authentication was not successful. Please try again.'),
          [
            { text: t('auth:biometric.tryAgain', 'Try Again'), onPress: handleBiometricAuth },
            { text: t('auth:biometric.usePassword', 'Use Password'), onPress: onFallback },
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        t('auth:biometric.authenticationError', 'Authentication Error'),
        t('auth:biometric.errorOccurred', 'An error occurred during biometric authentication.'),
        [
          { text: t('auth:biometric.tryAgain', 'Try Again'), onPress: handleBiometricAuth },
          { text: t('auth:biometric.usePassword', 'Use Password'), onPress: onFallback },
        ]
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAvailable) {
    return null;
  }

  return (
    <View style={{
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    }}>
      <View style={{
        alignItems: 'center',
        marginBottom: 48,
      }}>
        <View style={{
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 24,
        }}>
          <Ionicons
            name="finger-print"
            size={60}
            color={colors.primaryForeground}
          />
        </View>

        <Text style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: colors.foreground,
          textAlign: 'center',
          marginBottom: 12,
        }}>
          {t('auth:biometric.title', 'Biometric Authentication')}
        </Text>

        <Text style={{
          fontSize: 16,
          color: colors.mutedForeground,
          textAlign: 'center',
          lineHeight: 22,
        }}>
          {t('auth:biometric.description', 'Use your fingerprint or face to securely access your NestQuest account')}
        </Text>
      </View>

      <View style={{ width: '100%', maxWidth: 300 }}>
        <Button
          title={t('auth:biometric.authenticate', 'Authenticate')}
          onPress={handleBiometricAuth}
          loading={isLoading}
          style={{ marginBottom: 16 }}
        />

        <Button
          title={t('auth:biometric.usePasswordInstead', 'Use Password Instead')}
          onPress={onFallback}
          variant="outline"
          style={{ marginBottom: 16 }}
        />

        {onCancel && (
          <TouchableOpacity
            onPress={onCancel}
            style={{
              alignItems: 'center',
              padding: 12,
            }}
          >
            <Text style={{
              color: colors.mutedForeground,
              fontSize: 14,
            }}>
              {t('common:buttons.cancel', 'Cancel')}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}