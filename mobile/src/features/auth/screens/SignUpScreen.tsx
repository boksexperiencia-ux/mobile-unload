import React from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '../../../components/layout';
import { SignUpForm } from '../components/SignUpForm';

export default function SignUpScreen() {
  const navigation = useNavigation();

  const handleSignInPress = () => {
    navigation.navigate('SignIn' as never);
  };

  return (
    <ScreenContainer scrollable safeArea>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <SignUpForm onSignInPress={handleSignInPress} />
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}