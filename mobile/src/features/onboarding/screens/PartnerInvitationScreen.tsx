import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  Share,
  Alert,
  Clipboard,
} from 'react-native';
import {
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Input,
  FormControl,
  Badge,
  useTheme,
  Divider,
  Avatar,
} from 'native-base';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import { router } from '@/utils/navigation';

interface InvitationMethod {
  id: string;
  name: string;
  icon: string;
  color: string;
  action: () => void;
}

export default function PartnerInvitationScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [invitationCode] = useState('NEST-' + Math.random().toString(36).substring(2, 8).toUpperCase());
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  const user = useAppSelector(state => state.auth.user);
  const familyMembers = useAppSelector(state => state.family.members);

  const handleEmailInvite = async () => {
    if (!email) {
      Alert.alert(t('onboarding.partner.error'), t('onboarding.partner.enterEmail'));
      return;
    }

    // In production, this would send an actual email
    Alert.alert(
      t('onboarding.partner.inviteSent'),
      t('onboarding.partner.emailSentTo', { email })
    );
    setEmail('');
  };

  const handleSMSInvite = async () => {
    if (!phoneNumber) {
      Alert.alert(t('onboarding.partner.error'), t('onboarding.partner.enterPhone'));
      return;
    }

    // In production, this would send an actual SMS
    Alert.alert(
      t('onboarding.partner.inviteSent'),
      t('onboarding.partner.smsSentTo', { phone: phoneNumber })
    );
    setPhoneNumber('');
  };

  const handleShareLink = async () => {
    const appLink = `https://nestquest.app/invite/${invitationCode}`;
    const message = t('onboarding.partner.shareMessage', {
      name: user?.name || 'Someone',
      link: appLink,
    });

    try {
      await Share.share({
        message,
        title: t('onboarding.partner.joinFamily'),
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleCopyCode = () => {
    Clipboard.setString(invitationCode);
    Alert.alert(t('common.copied'), t('onboarding.partner.codeCopied'));
  };

  const invitationMethods: InvitationMethod[] = [
    {
      id: 'email',
      name: t('onboarding.partner.inviteByEmail'),
      icon: 'email',
      color: theme.colors.blue[500],
      action: () => setSelectedMethod('email'),
    },
    {
      id: 'sms',
      name: t('onboarding.partner.inviteBySMS'),
      icon: 'message',
      color: theme.colors.green[500],
      action: () => setSelectedMethod('sms'),
    },
    {
      id: 'share',
      name: t('onboarding.partner.shareLink'),
      icon: 'share',
      color: theme.colors.purple[500],
      action: handleShareLink,
    },
    {
      id: 'code',
      name: t('onboarding.partner.useCode'),
      icon: 'qr-code',
      color: theme.colors.orange[500],
      action: () => setSelectedMethod('code'),
    },
  ];

  const renderInvitationForm = () => {
    switch (selectedMethod) {
      case 'email':
        return (
          <VStack space={4} mt={4}>
            <FormControl>
              <FormControl.Label>{t('onboarding.partner.partnerEmail')}</FormControl.Label>
              <Input
                placeholder={t('onboarding.partner.emailPlaceholder')}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                InputLeftElement={
                  <MaterialIcons
                    name="email"
                    size={20}
                    color={theme.colors.gray[400]}
                    style={{ marginLeft: 12 }}
                  />
                }
              />
            </FormControl>
            <Button onPress={handleEmailInvite} colorScheme="primary">
              {t('onboarding.partner.sendInvitation')}
            </Button>
          </VStack>
        );

      case 'sms':
        return (
          <VStack space={4} mt={4}>
            <FormControl>
              <FormControl.Label>{t('onboarding.partner.partnerPhone')}</FormControl.Label>
              <Input
                placeholder={t('onboarding.partner.phonePlaceholder')}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                InputLeftElement={
                  <MaterialIcons
                    name="phone"
                    size={20}
                    color={theme.colors.gray[400]}
                    style={{ marginLeft: 12 }}
                  />
                }
              />
            </FormControl>
            <Button onPress={handleSMSInvite} colorScheme="green">
              {t('onboarding.partner.sendSMS')}
            </Button>
          </VStack>
        );

      case 'code':
        return (
          <VStack space={4} mt={4} alignItems="center">
            <Text fontSize="sm" color="gray.600">
              {t('onboarding.partner.shareCode')}
            </Text>
            <TouchableOpacity onPress={handleCopyCode}>
              <Box
                bg="gray.100"
                p={6}
                rounded="xl"
                borderWidth={2}
                borderStyle="dashed"
                borderColor="gray.300"
              >
                <Text fontSize="3xl" fontWeight="bold" letterSpacing="widest">
                  {invitationCode}
                </Text>
              </Box>
            </TouchableOpacity>
            <HStack space={2} alignItems="center">
              <MaterialIcons name="content-copy" size={16} color={theme.colors.gray[500]} />
              <Text fontSize="xs" color="gray.500">
                {t('onboarding.partner.tapToCopy')}
              </Text>
            </HStack>
          </VStack>
        );

      default:
        return null;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <VStack space={6} p={6}>
        {/* Header */}
        <VStack space={3} alignItems="center">
          <Box bg="primary.100" p={4} rounded="full">
            <MaterialCommunityIcons
              name="account-multiple-plus"
              size={48}
              color={theme.colors.primary[600]}
            />
          </Box>
          <Text fontSize="2xl" fontWeight="bold" textAlign="center">
            {t('onboarding.partner.title')}
          </Text>
          <Text fontSize="md" color="gray.600" textAlign="center">
            {t('onboarding.partner.subtitle')}
          </Text>
        </VStack>

        {/* Benefits */}
        <Box bg="blue.50" p={4} rounded="lg">
          <VStack space={3}>
            <HStack space={2} alignItems="center">
              <MaterialIcons name="check-circle" size={20} color={theme.colors.blue[600]} />
              <Text fontSize="sm" flex={1}>
                {t('onboarding.partner.benefit1')}
              </Text>
            </HStack>
            <HStack space={2} alignItems="center">
              <MaterialIcons name="check-circle" size={20} color={theme.colors.blue[600]} />
              <Text fontSize="sm" flex={1}>
                {t('onboarding.partner.benefit2')}
              </Text>
            </HStack>
            <HStack space={2} alignItems="center">
              <MaterialIcons name="check-circle" size={20} color={theme.colors.blue[600]} />
              <Text fontSize="sm" flex={1}>
                {t('onboarding.partner.benefit3')}
              </Text>
            </HStack>
          </VStack>
        </Box>

        {/* Current Family Members */}
        {familyMembers.length > 1 && (
          <VStack space={2}>
            <Text fontSize="sm" fontWeight="medium" color="gray.700">
              {t('onboarding.partner.currentMembers')}
            </Text>
            <HStack space={2}>
              {familyMembers.slice(0, 5).map(member => (
                <Avatar
                  key={member.id}
                  size="sm"
                  source={{ uri: member.avatar }}
                  bg="gray.300"
                >
                  {member.name.charAt(0).toUpperCase()}
                </Avatar>
              ))}
              {familyMembers.length > 5 && (
                <Box
                  bg="gray.200"
                  size={10}
                  rounded="full"
                  justifyContent="center"
                  alignItems="center"
                >
                  <Text fontSize="xs" fontWeight="bold">
                    +{familyMembers.length - 5}
                  </Text>
                </Box>
              )}
            </HStack>
          </VStack>
        )}

        {/* Invitation Methods */}
        <VStack space={3}>
          <Text fontSize="lg" fontWeight="bold">
            {t('onboarding.partner.howToInvite')}
          </Text>
          <VStack space={2}>
            {invitationMethods.map(method => (
              <TouchableOpacity key={method.id} onPress={method.action}>
                <HStack
                  bg={selectedMethod === method.id ? 'primary.50' : 'white'}
                  p={4}
                  rounded="lg"
                  borderWidth={1}
                  borderColor={selectedMethod === method.id ? 'primary.500' : 'gray.200'}
                  space={3}
                  alignItems="center"
                >
                  <Box bg={`${method.color}20`} p={2} rounded="full">
                    <MaterialIcons
                      name={method.icon as any}
                      size={24}
                      color={method.color}
                    />
                  </Box>
                  <Text flex={1} fontWeight="medium">
                    {method.name}
                  </Text>
                  <MaterialIcons
                    name="chevron-right"
                    size={20}
                    color={theme.colors.gray[400]}
                  />
                </HStack>
              </TouchableOpacity>
            ))}
          </VStack>
        </VStack>

        {/* Selected Method Form */}
        {selectedMethod && renderInvitationForm()}

        <Divider my={2} />

        {/* Navigation */}
        <VStack space={3}>
          <Button
            onPress={() => router.push('/onboarding/delegation-preferences')}
            size="lg"
          >
            {t('common.continue')}
          </Button>
          <TouchableOpacity
            onPress={() => router.push('/onboarding/delegation-preferences')}
          >
            <Text style={styles.skipText}>{t('onboarding.partner.skipForNow')}</Text>
          </TouchableOpacity>
        </VStack>

        {/* Info Box */}
        <Box bg="yellow.50" p={3} rounded="lg">
          <HStack space={2}>
            <MaterialIcons name="info" size={20} color={theme.colors.yellow[700]} />
            <Text fontSize="xs" color="yellow.700" flex={1}>
              {t('onboarding.partner.infoText')}
            </Text>
          </HStack>
        </Box>
      </VStack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  skipText: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});