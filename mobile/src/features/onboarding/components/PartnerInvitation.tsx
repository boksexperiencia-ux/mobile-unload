import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Input,
  FormControl,
  Select,
  CheckIcon,
  useToast,
  Heading,
  Card,
  Badge,
  IconButton,
  Divider,
  ScrollView,
  Modal,
  Alert,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Share, Clipboard } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  sendPartnerInvitation,
  selectPartnerInvitations,
  selectQuizResult,
  PartnerInvitation,
} from '../store/onboardingSlice';

interface PartnerInvitationProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export const PartnerInvitationScreen: React.FC<PartnerInvitationProps> = ({
  onComplete,
  onSkip,
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const invitations = useAppSelector(selectPartnerInvitations);
  const quizResult = useAppSelector(selectQuizResult);

  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<PartnerInvitation['role']>('partner');
  const [inviteMethod, setInviteMethod] = useState<'email' | 'sms' | 'link'>('email');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showInsightsModal, setShowInsightsModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhoneNumber = (phone: string): boolean => {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  };

  const handleSendInvitation = async () => {
    // Validation
    if (inviteMethod === 'email' && !validateEmail(email)) {
      toast.show({
        description: t('onboarding.partner.invalidEmail'),
      });
      return;
    }

    if (inviteMethod === 'sms' && !validatePhoneNumber(phoneNumber)) {
      toast.show({
        description: t('onboarding.partner.invalidPhone'),
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const invitation = {
        email: inviteMethod === 'email' ? email : '',
        phoneNumber: inviteMethod === 'sms' ? phoneNumber : '',
        name,
        role,
        method: inviteMethod,
      };

      dispatch(sendPartnerInvitation(invitation));

      // Simulate sending invitation
      if (inviteMethod === 'link') {
        const inviteLink = `https://nestquest.app/invite/${Math.random().toString(36).substring(7)}`;
        await Share.share({
          message: t('onboarding.partner.inviteMessage', { link: inviteLink }),
          title: t('onboarding.partner.inviteTitle'),
        });
      }

      toast.show({
        description: t('onboarding.partner.invitationSent'),
      });

      // Reset form
      setEmail('');
      setPhoneNumber('');
      setName('');
      setShowInviteModal(false);

      // If at least one invitation sent, enable continue button
      if (invitations.length === 0) {
        setTimeout(() => {
          toast.show({
            description: t('onboarding.partner.canContinue'),
          });
        }, 1000);
      }
    } catch (error) {
      toast.show({
        description: t('onboarding.partner.sendError'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyInviteCode = (code: string) => {
    Clipboard.setString(code);
    toast.show({
      description: t('onboarding.partner.codeCopied'),
    });
  };

  return (
    <Box flex={1} bg="gray.50">
      <ScrollView>
        <VStack space={4} p={4}>
          {/* Header */}
          <Card bg="white" p={6}>
            <VStack space={4}>
              <HStack alignItems="center" space={2}>
                <MaterialIcons name="people" size={32} color="#6366F1" />
                <VStack flex={1}>
                  <Heading size="md">{t('onboarding.partner.title')}</Heading>
                  <Text fontSize="sm" color="gray.600">
                    {t('onboarding.partner.subtitle')}
                  </Text>
                </VStack>
              </HStack>

              {/* Mental Load Insights */}
              {quizResult && quizResult.totalScore > 50 && (
                <Alert status="info" colorScheme="primary">
                  <HStack space={2} alignItems="center">
                    <Alert.Icon />
                    <VStack flex={1}>
                      <Text fontSize="sm" fontWeight="medium">
                        {t('onboarding.partner.highLoadDetected')}
                      </Text>
                      <Text fontSize="xs" color="gray.600" mt={1}>
                        {t('onboarding.partner.partnerCanHelp')}
                      </Text>
                    </VStack>
                  </HStack>
                </Alert>
              )}

              {/* Discussion Points Button */}
              {quizResult?.partnerDiscussionPoints && quizResult.partnerDiscussionPoints.length > 0 && (
                <Button
                  variant="outline"
                  leftIcon={<MaterialIcons name="lightbulb-outline" size={16} />}
                  onPress={() => setShowInsightsModal(true)}
                >
                  {t('onboarding.partner.viewDiscussionPoints')}
                </Button>
              )}
            </VStack>
          </Card>

          {/* Existing Invitations */}
          {invitations.length > 0 && (
            <Card bg="white" p={4}>
              <VStack space={3}>
                <Text fontSize="md" fontWeight="medium">
                  {t('onboarding.partner.sentInvitations')}
                </Text>
                {invitations.map((invitation) => (
                  <Box
                    key={invitation.id}
                    borderWidth={1}
                    borderColor="gray.200"
                    borderRadius="md"
                    p={3}
                  >
                    <HStack justifyContent="space-between" alignItems="center">
                      <VStack flex={1}>
                        <HStack alignItems="center" space={2}>
                          <Text fontWeight="medium">
                            {invitation.name || invitation.email || invitation.phoneNumber}
                          </Text>
                          <Badge
                            colorScheme={
                              invitation.status === 'accepted'
                                ? 'success'
                                : invitation.status === 'declined'
                                ? 'danger'
                                : 'warning'
                            }
                            variant="subtle"
                          >
                            {t(`onboarding.partner.status.${invitation.status}`)}
                          </Badge>
                        </HStack>
                        <HStack alignItems="center" space={2} mt={1}>
                          <Text fontSize="xs" color="gray.600">
                            {t(`onboarding.partner.role.${invitation.role}`)}
                          </Text>
                          <Text fontSize="xs" color="gray.500">
                            • {t('onboarding.partner.inviteCode')}: {invitation.invitationCode}
                          </Text>
                        </HStack>
                      </VStack>
                      <IconButton
                        icon={<MaterialIcons name="content-copy" size={16} />}
                        onPress={() => copyInviteCode(invitation.invitationCode)}
                        size="sm"
                        variant="ghost"
                      />
                    </HStack>
                  </Box>
                ))}
              </VStack>
            </Card>
          )}

          {/* Benefits of Partner Collaboration */}
          <Card bg="primary.50" p={4}>
            <VStack space={3}>
              <HStack alignItems="center" space={2}>
                <MaterialIcons name="star" size={20} color="#6366F1" />
                <Text fontSize="md" fontWeight="medium" color="primary.700">
                  {t('onboarding.partner.benefitsTitle')}
                </Text>
              </HStack>
              <VStack space={2} pl={7}>
                {[
                  'sharedResponsibility',
                  'betterCommunication',
                  'reducedStress',
                  'balancedWorkload',
                ].map((benefit) => (
                  <HStack key={benefit} alignItems="center" space={2}>
                    <MaterialIcons name="check-circle" size={16} color="#6366F1" />
                    <Text fontSize="sm" color="primary.700">
                      {t(`onboarding.partner.benefits.${benefit}`)}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </VStack>
          </Card>

          {/* Actions */}
          <VStack space={3}>
            <Button
              size="lg"
              leftIcon={<MaterialIcons name="person-add" size={20} />}
              onPress={() => setShowInviteModal(true)}
            >
              {t('onboarding.partner.invitePartner')}
            </Button>

            <HStack justifyContent="space-between">
              {onSkip && (
                <Button variant="ghost" onPress={onSkip}>
                  {t('onboarding.partner.skipForNow')}
                </Button>
              )}
              <Button
                variant="outline"
                onPress={onComplete}
                isDisabled={invitations.length === 0 && !onSkip}
              >
                {t('onboarding.partner.continue')}
              </Button>
            </HStack>
          </VStack>
        </VStack>
      </ScrollView>

      {/* Invitation Modal */}
      <Modal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} size="full">
        <Modal.Content maxHeight="90%">
          <Modal.CloseButton />
          <Modal.Header>{t('onboarding.partner.inviteModalTitle')}</Modal.Header>
          <Modal.Body>
            <VStack space={4}>
              {/* Invite Method */}
              <FormControl>
                <FormControl.Label>{t('onboarding.partner.inviteMethod')}</FormControl.Label>
                <Select
                  selectedValue={inviteMethod}
                  onValueChange={(value) => setInviteMethod(value as 'email' | 'sms' | 'link')}
                  _selectedItem={{
                    bg: 'primary.100',
                    endIcon: <CheckIcon size={5} />,
                  }}
                >
                  <Select.Item label={t('onboarding.partner.method.email')} value="email" />
                  <Select.Item label={t('onboarding.partner.method.sms')} value="sms" />
                  <Select.Item label={t('onboarding.partner.method.link')} value="link" />
                </Select>
              </FormControl>

              {/* Email Input */}
              {inviteMethod === 'email' && (
                <FormControl isRequired>
                  <FormControl.Label>{t('onboarding.partner.emailLabel')}</FormControl.Label>
                  <Input
                    value={email}
                    onChangeText={setEmail}
                    placeholder={t('onboarding.partner.emailPlaceholder')}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    leftElement={
                      <Box pl={3}>
                        <MaterialIcons name="email" size={20} color="gray" />
                      </Box>
                    }
                  />
                </FormControl>
              )}

              {/* Phone Input */}
              {inviteMethod === 'sms' && (
                <FormControl isRequired>
                  <FormControl.Label>{t('onboarding.partner.phoneLabel')}</FormControl.Label>
                  <Input
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    placeholder={t('onboarding.partner.phonePlaceholder')}
                    keyboardType="phone-pad"
                    leftElement={
                      <Box pl={3}>
                        <MaterialIcons name="phone" size={20} color="gray" />
                      </Box>
                    }
                  />
                </FormControl>
              )}

              {/* Name Input */}
              <FormControl>
                <FormControl.Label>{t('onboarding.partner.nameLabel')}</FormControl.Label>
                <Input
                  value={name}
                  onChangeText={setName}
                  placeholder={t('onboarding.partner.namePlaceholder')}
                  leftElement={
                    <Box pl={3}>
                      <MaterialIcons name="person" size={20} color="gray" />
                    </Box>
                  }
                />
              </FormControl>

              {/* Role Selection */}
              <FormControl>
                <FormControl.Label>{t('onboarding.partner.roleLabel')}</FormControl.Label>
                <Select
                  selectedValue={role}
                  onValueChange={(value) => setRole(value as 'partner' | 'co-parent' | 'caregiver' | 'helper')}
                  _selectedItem={{
                    bg: 'primary.100',
                    endIcon: <CheckIcon size={5} />,
                  }}
                >
                  <Select.Item label={t('onboarding.partner.role.partner')} value="partner" />
                  <Select.Item label={t('onboarding.partner.role.co-parent')} value="co-parent" />
                  <Select.Item label={t('onboarding.partner.role.caregiver')} value="caregiver" />
                  <Select.Item label={t('onboarding.partner.role.helper')} value="helper" />
                </Select>
              </FormControl>
            </VStack>
          </Modal.Body>
          <Modal.Footer>
            <Button.Group space={2}>
              <Button variant="ghost" onPress={() => setShowInviteModal(false)}>
                {t('common.cancel')}
              </Button>
              <Button onPress={handleSendInvitation} isLoading={isSubmitting}>
                {t('onboarding.partner.sendInvitation')}
              </Button>
            </Button.Group>
          </Modal.Footer>
        </Modal.Content>
      </Modal>

      {/* Discussion Points Modal */}
      <Modal isOpen={showInsightsModal} onClose={() => setShowInsightsModal(false)} size="lg">
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>{t('onboarding.partner.discussionPointsTitle')}</Modal.Header>
          <Modal.Body>
            <VStack space={3}>
              <Text fontSize="sm" color="gray.600" mb={2}>
                {t('onboarding.partner.discussionPointsSubtitle')}
              </Text>
              {quizResult?.partnerDiscussionPoints?.map((point, index) => (
                <HStack key={index} space={2} alignItems="flex-start">
                  <MaterialIcons name="chat-bubble-outline" size={16} color="#6366F1" />
                  <Text flex={1} fontSize="sm">
                    {point}
                  </Text>
                </HStack>
              ))}
            </VStack>
          </Modal.Body>
          <Modal.Footer>
            <Button onPress={() => setShowInsightsModal(false)}>
              {t('common.close')}
            </Button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    </Box>
  );
};

export default PartnerInvitationScreen;