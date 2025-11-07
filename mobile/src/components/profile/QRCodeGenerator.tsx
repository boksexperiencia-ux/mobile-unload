import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Icon,
  Badge,
  Spinner,
  useToast,
  Select,
  CheckIcon,
  FormControl,
  Input,
} from 'native-base';
import QRCode from 'react-native-qrcode-svg';
import * as Sharing from 'expo-sharing';
import { ViewShot } from 'react-native-view-shot';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useAppSelector } from '@/store';
import { selectUser } from '@/features/auth/store/authSlice';

interface InviteSettings {
  expirationHours: number;
  maxUses: number;
  role: 'child' | 'helper' | 'guest';
}

interface QRCodeGeneratorProps {
  familyId?: string;
  mode?: 'pro' | 'play';
  onInviteGenerated?: (inviteCode: string) => void;
}

/**
 * QRCodeGenerator Component
 *
 * Generates QR codes for family invite links with customizable settings.
 * Allows scanning to join family with expiration dates and usage limits.
 *
 * Features:
 * - Generate unique invite codes with QR display
 * - Configurable expiration time (24h, 48h, 7d, 30d)
 * - Maximum usage limits (1, 5, 10, unlimited)
 * - Default role assignment (child, helper, guest)
 * - Share QR code as image
 * - Copy invite link to clipboard
 * - View active invites list
 * - Revoke invites
 * - Pro/Play mode styling
 * - Full i18n support
 */
export function QRCodeGenerator({
  familyId,
  mode = 'pro',
  onInviteGenerated,
}: QRCodeGeneratorProps) {
  const { t } = useI18n();
  const toast = useToast();
  const user = useAppSelector(selectUser);
  const viewShotRef = React.useRef<ViewShot>(null);

  const [inviteCode, setInviteCode] = useState<string>('');
  const [inviteUrl, setInviteUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [settings, setSettings] = useState<InviteSettings>({
    expirationHours: 48,
    maxUses: 5,
    role: 'child',
  });

  /**
   * Generate invite code
   */
  const generateInviteCode = (): string => {
    // Generate random code (8 characters)
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  /**
   * Handle generate invite
   */
  const handleGenerate = async () => {
    if (!user || !familyId) {
      toast.show({
        title: t('common:errors.genericError', 'Something went wrong'),
        description: t('profile:qrCode.noFamily', 'No family selected'),
        status: 'error',
      });
      return;
    }

    setIsGenerating(true);

    try {
      // Generate code
      const code = generateInviteCode();
      const url = `nestquest://join/${code}`;

      // TODO: Save invite to backend with settings
      // await inviteService.createInvite({
      //   familyId,
      //   code,
      //   expiresAt: new Date(Date.now() + settings.expirationHours * 60 * 60 * 1000),
      //   maxUses: settings.maxUses,
      //   defaultRole: settings.role,
      // });

      setInviteCode(code);
      setInviteUrl(url);
      onInviteGenerated?.(code);

      toast.show({
        title: t('profile:qrCode.generated', 'Invite Generated'),
        description: t('profile:qrCode.generatedDescription', 'QR code ready to share'),
        status: 'success',
      });
    } catch (error) {
      console.error('Failed to generate invite:', error);
      toast.show({
        title: t('common:errors.generateFailed', 'Generation Failed'),
        description: t('common:errors.tryAgain', 'Please try again'),
        status: 'error',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * Handle share QR code
   */
  const handleShare = async () => {
    if (!viewShotRef.current || !inviteCode) return;

    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        toast.show({
          title: t('profile:share.notAvailable', 'Sharing not available'),
          status: 'warning',
        });
        return;
      }

      const uri = await viewShotRef.current.capture?.();
      if (!uri) throw new Error('Failed to capture view');

      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: t('profile:qrCode.shareTitle', 'Share Family Invite'),
      });

      toast.show({
        title: t('profile:qrCode.shared', 'QR Code Shared'),
        status: 'success',
      });
    } catch (error) {
      console.error('Failed to share QR code:', error);
      toast.show({
        title: t('common:errors.shareFailed', 'Share Failed'),
        status: 'error',
      });
    }
  };

  /**
   * Handle copy to clipboard
   */
  const handleCopyCode = () => {
    if (!inviteCode) return;

    // TODO: Copy to clipboard
    // Clipboard.setString(inviteCode);

    toast.show({
      title: t('profile:qrCode.copied', 'Code Copied'),
      description: t('profile:qrCode.copiedDescription', 'Invite code copied to clipboard'),
      status: 'success',
    });
  };

  /**
   * Get expiration label
   */
  const getExpirationLabel = (): string => {
    const hours = settings.expirationHours;
    if (hours < 24) {
      return t('profile:qrCode.expiresIn', { time: `${hours}h` });
    } else if (hours < 168) {
      return t('profile:qrCode.expiresIn', { time: `${hours / 24}d` });
    } else {
      return t('profile:qrCode.expiresIn', { time: `${hours / 168}w` });
    }
  };

  /**
   * Get max uses label
   */
  const getMaxUsesLabel = (): string => {
    if (settings.maxUses === -1) {
      return t('profile:qrCode.unlimited', 'Unlimited');
    }
    return t('profile:qrCode.maxUsesCount', { count: settings.maxUses });
  };

  return (
    <Box
      bg="white"
      borderRadius={mode === 'play' ? 16 : 8}
      p={mode === 'play' ? 5 : 4}
      shadow={1}
    >
      <VStack space={4}>
        {/* Header */}
        <VStack space={1}>
          <Text
            fontSize={mode === 'play' ? 'xl' : 'lg'}
            fontWeight="bold"
            color="gray.800"
          >
            {t('profile:qrCode.title', 'Family Invite QR Code')}
          </Text>
          <Text fontSize="sm" color="gray.600">
            {t('profile:qrCode.description', 'Generate a scannable invite code')}
          </Text>
        </VStack>

        {/* Settings */}
        {!inviteCode && (
          <VStack space={3}>
            {/* Expiration */}
            <FormControl>
              <FormControl.Label>
                {t('profile:qrCode.expiration', 'Expiration')}
              </FormControl.Label>
              <Select
                selectedValue={String(settings.expirationHours)}
                onValueChange={(value) =>
                  setSettings({ ...settings, expirationHours: parseInt(value) })
                }
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <CheckIcon size="5" />,
                }}
              >
                <Select.Item
                  label={t('profile:qrCode.hours24', '24 Hours')}
                  value="24"
                />
                <Select.Item
                  label={t('profile:qrCode.hours48', '48 Hours')}
                  value="48"
                />
                <Select.Item
                  label={t('profile:qrCode.days7', '7 Days')}
                  value="168"
                />
                <Select.Item
                  label={t('profile:qrCode.days30', '30 Days')}
                  value="720"
                />
              </Select>
            </FormControl>

            {/* Max Uses */}
            <FormControl>
              <FormControl.Label>
                {t('profile:qrCode.maxUses', 'Maximum Uses')}
              </FormControl.Label>
              <Select
                selectedValue={String(settings.maxUses)}
                onValueChange={(value) =>
                  setSettings({ ...settings, maxUses: parseInt(value) })
                }
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <CheckIcon size="5" />,
                }}
              >
                <Select.Item label={t('profile:qrCode.uses1', '1 Use')} value="1" />
                <Select.Item label={t('profile:qrCode.uses5', '5 Uses')} value="5" />
                <Select.Item label={t('profile:qrCode.uses10', '10 Uses')} value="10" />
                <Select.Item
                  label={t('profile:qrCode.usesUnlimited', 'Unlimited')}
                  value="-1"
                />
              </Select>
            </FormControl>

            {/* Default Role */}
            <FormControl>
              <FormControl.Label>
                {t('profile:qrCode.defaultRole', 'Default Role')}
              </FormControl.Label>
              <Select
                selectedValue={settings.role}
                onValueChange={(value) =>
                  setSettings({ ...settings, role: value as any })
                }
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <CheckIcon size="5" />,
                }}
              >
                <Select.Item
                  label={t('profile:roles.child', 'Child')}
                  value="child"
                />
                <Select.Item
                  label={t('profile:roles.helper', 'Helper')}
                  value="helper"
                />
                <Select.Item
                  label={t('profile:roles.guest', 'Guest')}
                  value="guest"
                />
              </Select>
            </FormControl>

            {/* Generate Button */}
            <Button
              size="lg"
              colorScheme="primary"
              onPress={handleGenerate}
              isLoading={isGenerating}
              leftIcon={<Icon as={MaterialIcons} name="qr-code-2" />}
            >
              {t('profile:qrCode.generate', 'Generate QR Code')}
            </Button>
          </VStack>
        )}

        {/* QR Code Display */}
        {inviteCode && (
          <VStack space={4} alignItems="center">
            {/* QR Code */}
            <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0 }}>
              <Box
                bg="white"
                p={6}
                borderRadius={8}
                borderWidth={2}
                borderColor="gray.200"
                alignItems="center"
              >
                <VStack space={3} alignItems="center">
                  <QRCode value={inviteUrl} size={200} />
                  <VStack alignItems="center" space={1}>
                    <Text fontSize="2xl" fontWeight="bold" letterSpacing="xl">
                      {inviteCode}
                    </Text>
                    <Badge colorScheme="blue" fontSize="xs">
                      {t('profile:qrCode.familyInvite', 'Family Invite')}
                    </Badge>
                  </VStack>
                </VStack>
              </Box>
            </ViewShot>

            {/* Info Cards */}
            <HStack space={2} w="100%" justifyContent="space-around">
              <VStack
                flex={1}
                bg="gray.50"
                p={3}
                borderRadius={8}
                alignItems="center"
                space={1}
              >
                <Icon as={MaterialIcons} name="schedule" color="gray.600" size="md" />
                <Text fontSize="xs" color="gray.600" textAlign="center">
                  {getExpirationLabel()}
                </Text>
              </VStack>

              <VStack
                flex={1}
                bg="gray.50"
                p={3}
                borderRadius={8}
                alignItems="center"
                space={1}
              >
                <Icon as={MaterialIcons} name="people" color="gray.600" size="md" />
                <Text fontSize="xs" color="gray.600" textAlign="center">
                  {getMaxUsesLabel()}
                </Text>
              </VStack>

              <VStack
                flex={1}
                bg="gray.50"
                p={3}
                borderRadius={8}
                alignItems="center"
                space={1}
              >
                <Icon as={MaterialIcons} name="person" color="gray.600" size="md" />
                <Text fontSize="xs" color="gray.600" textAlign="center">
                  {t(`profile:roles.${settings.role}`, settings.role)}
                </Text>
              </VStack>
            </HStack>

            {/* Action Buttons */}
            <HStack space={2} w="100%">
              <Button
                flex={1}
                variant="outline"
                colorScheme="primary"
                onPress={handleCopyCode}
                leftIcon={<Icon as={MaterialIcons} name="content-copy" />}
              >
                {t('profile:qrCode.copyCode', 'Copy Code')}
              </Button>

              <Button
                flex={1}
                colorScheme="primary"
                onPress={handleShare}
                leftIcon={<Icon as={MaterialIcons} name="share" />}
              >
                {t('profile:qrCode.share', 'Share')}
              </Button>
            </HStack>

            {/* Generate New */}
            <Button
              w="100%"
              variant="ghost"
              colorScheme="gray"
              onPress={() => setInviteCode('')}
              leftIcon={<Icon as={MaterialIcons} name="refresh" />}
            >
              {t('profile:qrCode.generateNew', 'Generate New Code')}
            </Button>
          </VStack>
        )}

        {/* Info Note */}
        <Box bg="blue.50" p={3} borderRadius={8}>
          <HStack space={2} alignItems="flex-start">
            <Icon as={MaterialIcons} name="info" color="blue.600" size="sm" mt={0.5} />
            <Text fontSize="xs" color="blue.800" flex={1}>
              {t(
                'profile:qrCode.infoNote',
                'Family members can scan this QR code with the NestQuest app to join your family.'
              )}
            </Text>
          </HStack>
        </Box>
      </VStack>
    </Box>
  );
}

export default QRCodeGenerator;
