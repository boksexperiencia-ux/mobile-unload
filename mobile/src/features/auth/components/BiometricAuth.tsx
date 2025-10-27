import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../contexts/ThemeContext';
import { Button } from '../../../components/ui';
import { authService } from '../services/authService';

export interface BiometricAuthProps {
  onSuccess: () => void;
  onFallback: () => void;
  onCancel?: () => void;
}

export function BiometricAuth({ onSuccess, onFallback, onCancel }: BiometricAuthProps) {
  const { colors } = useTheme();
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
          'Authentication Failed',
          'Biometric authentication was not successful. Please try again.',
          [
            { text: 'Try Again', onPress: handleBiometricAuth },
            { text: 'Use Password', onPress: onFallback },
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        'Authentication Error',
        'An error occurred during biometric authentication.',
        [
          { text: 'Try Again', onPress: handleBiometricAuth },
          { text: 'Use Password', onPress: onFallback },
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
          Biometric Authentication
        </Text>
        
        <Text style={{
          fontSize: 16,
          color: colors.mutedForeground,
          textAlign: 'center',
          lineHeight: 22,
        }}>
          Use your fingerprint or face to securely access your NestQuest account
        </Text>
      </View>

      <View style={{ width: '100%', maxWidth: 300 }}>
        <Button
          title="Authenticate"
          onPress={handleBiometricAuth}
          loading={isLoading}
          style={{ marginBottom: 16 }}
        />
        
        <Button
          title="Use Password Instead"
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
              Cancel
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}