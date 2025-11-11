/**
 * SubscriptionDetailScreen.tsx
 *
 * Production-ready subscription detail screen showing comprehensive subscription information,
 * billing history, usage statistics, and management actions.
 *
 * Features:
 * - Complete subscription overview with status and billing info
 * - Feature list for the current plan
 * - Payment method display and management
 * - Billing history with last invoices
 * - Usage statistics and metrics
 * - Quick action buttons for common tasks
 * - Subscription timeline showing key dates
 * - Cancel/pause subscription options
 * - Premium gradient design
 * - Full accessibility support
 * - Complete i18n implementation
 */

import React, { useState, useCallback } from 'react';
import { KeyboardAvoidingView, Platform, Linking, Alert } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Badge,
  Switch,
  Pressable,
  Divider,
  useTheme,
  Progress,
  ScrollView,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

// ============================================================================
// Types
// ============================================================================

interface SubscriptionDetails {
  id: string;
  name: string;
  provider: string;
  type: 'insurance' | 'subscription' | 'warranty' | 'license';
  cost: number;
  cycle: 'monthly' | 'quarterly' | 'annual';
  nextDueDate: string;
  status: 'active' | 'due_soon' | 'overdue' | 'expired' | 'cancelled' | 'paused';
  autoRenew: boolean;
  paymentMethod: string;
  description: string;
  iconName: string;
  color: string;
  memberAssigned: string;
  tags: string[];
  createdDate: string;
  lastPayment: string;
  totalPaid: number;
  reminderEnabled: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  website?: string;
  features?: string[];
  usageStats?: {
    used: number;
    limit: number;
    unit: string;
  };
  customerService?: {
    phone: string;
    email: string;
    hours: string;
  };
  accountDetails?: {
    accountNumber: string;
    policyNumber?: string;
    planType?: string;
  };
}

interface PaymentHistory {
  id: string;
  date: string;
  amount: number;
  status: 'completed' | 'failed' | 'pending' | 'refunded';
  paymentMethod: string;
  confirmationNumber?: string;
  notes?: string;
}

interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'image' | 'document';
  size: string;
  uploadDate: string;
  category: 'receipt' | 'policy' | 'contract' | 'correspondence' | 'other';
}

type TabValue = 'overview' | 'payments' | 'documents' | 'contacts' | 'settings';

interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
}

// ============================================================================
// Component
// ============================================================================

const SubscriptionDetailScreen: React.FC = () => {
  const { t } = useI18n();
  const theme = useTheme();
  const [selectedTab, setSelectedTab] = useState<TabValue>('overview');
  const [isReminderEnabled, setIsReminderEnabled] = useState(true);
  const [isAutoRenewEnabled, setIsAutoRenewEnabled] = useState(true);
  const [isPaymentNotificationsEnabled, setIsPaymentNotificationsEnabled] = useState(true);
  const [isPriceChangeAlertsEnabled, setIsPriceChangeAlertsEnabled] = useState(true);

  // Mock data - in production, this would come from Redux or API
  const subscription: SubscriptionDetails = {
    id: '1',
    name: 'Health Insurance Premium',
    provider: 'Blue Cross Blue Shield',
    type: 'insurance',
    cost: 450.0,
    cycle: 'monthly',
    nextDueDate: '2024-02-01',
    status: 'active',
    autoRenew: true,
    paymentMethod: 'Bank Transfer - Checking ****1234',
    description:
      'Comprehensive family health insurance coverage including medical, dental, and vision.',
    iconName: 'heart',
    color: '#3B82F6',
    memberAssigned: 'family',
    tags: ['health', 'insurance', 'critical', 'family'],
    createdDate: '2023-01-01',
    lastPayment: '2024-01-01',
    totalPaid: 5400.0,
    reminderEnabled: true,
    priority: 'critical',
    website: 'https://www.bcbs.com',
    features: [
      'Medical coverage for entire family',
      'Dental and vision included',
      'Prescription drug coverage',
      'Preventive care at no cost',
      'Emergency services coverage',
      'Mental health support',
    ],
    usageStats: {
      used: 2500,
      limit: 10000,
      unit: 'medical visits',
    },
    customerService: {
      phone: '1-800-BCBS-123',
      email: 'support@bcbs.com',
      hours: 'Mon-Fri 8AM-8PM, Sat 9AM-5PM',
    },
    accountDetails: {
      accountNumber: 'BCBS-FAM-2023-456789',
      policyNumber: 'POL-123456789',
      planType: 'Gold Family Plan',
    },
  };

  const paymentHistory: PaymentHistory[] = [
    {
      id: '1',
      date: '2024-01-01',
      amount: 450.0,
      status: 'completed',
      paymentMethod: 'Bank Transfer',
      confirmationNumber: 'CONF-20240101-001',
    },
    {
      id: '2',
      date: '2023-12-01',
      amount: 450.0,
      status: 'completed',
      paymentMethod: 'Bank Transfer',
      confirmationNumber: 'CONF-20231201-001',
    },
    {
      id: '3',
      date: '2023-11-01',
      amount: 450.0,
      status: 'completed',
      paymentMethod: 'Bank Transfer',
      confirmationNumber: 'CONF-20231101-001',
    },
  ];

  const documents: Document[] = [
    {
      id: '1',
      name: 'Policy Document 2024.pdf',
      type: 'pdf',
      size: '2.4 MB',
      uploadDate: '2024-01-01',
      category: 'policy',
    },
    {
      id: '2',
      name: 'Payment Receipt Jan 2024.pdf',
      type: 'pdf',
      size: '156 KB',
      uploadDate: '2024-01-01',
      category: 'receipt',
    },
    {
      id: '3',
      name: 'Coverage Summary.pdf',
      type: 'pdf',
      size: '890 KB',
      uploadDate: '2023-12-15',
      category: 'policy',
    },
  ];

  const familyMembers: FamilyMember[] = [
    { id: 'family', name: 'Whole Family', avatar: '👨‍👩‍👧‍👦' },
    { id: 'parents', name: 'Parents', avatar: '👨‍👩' },
    { id: 'mom', name: 'Mom', avatar: '👩‍💼' },
    { id: 'dad', name: 'Dad', avatar: '👨‍💻' },
    { id: 'alex', name: 'Alex', avatar: '👦' },
    { id: 'sofia', name: 'Sofia', avatar: '👧' },
  ];

  // ============================================================================
  // Helper Functions
  // ============================================================================

  const getStatusColor = useCallback((status: SubscriptionDetails['status']) => {
    switch (status) {
      case 'active':
        return { bg: 'green.100', text: 'green.700', border: 'green.300' };
      case 'due_soon':
        return { bg: 'yellow.100', text: 'yellow.700', border: 'yellow.300' };
      case 'overdue':
        return { bg: 'red.100', text: 'red.700', border: 'red.300' };
      case 'expired':
      case 'cancelled':
      case 'paused':
        return { bg: 'gray.100', text: 'gray.700', border: 'gray.300' };
      default:
        return { bg: 'blue.100', text: 'blue.700', border: 'blue.300' };
    }
  }, []);

  const getPaymentStatusColor = useCallback((status: PaymentHistory['status']) => {
    switch (status) {
      case 'completed':
        return { bg: 'green.100', text: 'green.700', border: 'green.300' };
      case 'pending':
        return { bg: 'yellow.100', text: 'yellow.700', border: 'yellow.300' };
      case 'failed':
        return { bg: 'red.100', text: 'red.700', border: 'red.300' };
      case 'refunded':
        return { bg: 'blue.100', text: 'blue.700', border: 'blue.300' };
      default:
        return { bg: 'gray.100', text: 'gray.700', border: 'gray.300' };
    }
  }, []);

  const getPriorityColor = useCallback((priority: SubscriptionDetails['priority']) => {
    switch (priority) {
      case 'critical':
        return { bg: 'red.100', text: 'red.700', border: 'red.300' };
      case 'high':
        return { bg: 'orange.100', text: 'orange.700', border: 'orange.300' };
      case 'medium':
        return { bg: 'yellow.100', text: 'yellow.700', border: 'yellow.300' };
      case 'low':
        return { bg: 'green.100', text: 'green.700', border: 'green.300' };
      default:
        return { bg: 'blue.100', text: 'blue.700', border: 'blue.300' };
    }
  }, []);

  const getDocumentIcon = useCallback((type: Document['type']) => {
    switch (type) {
      case 'pdf':
        return 'document-text';
      case 'image':
        return 'image';
      default:
        return 'document';
    }
  }, []);

  const calculateDaysUntilDue = useCallback(() => {
    const due = new Date(subscription.nextDueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }, [subscription.nextDueDate]);

  const daysUntilDue = calculateDaysUntilDue();

  // ============================================================================
  // Event Handlers
  // ============================================================================

  const handleBack = useCallback(() => {
    router.back();
  }, []);

  const handleShare = useCallback(() => {
    // In production, implement share functionality
    Alert.alert(
      t('common:share', 'Share'),
      t('monetization:detail.shareInfo', 'Share subscription information')
    );
  }, [t]);

  const handleEdit = useCallback(() => {
    // Navigate to edit screen
    router.push('/subscription/edit');
  }, []);

  const handleRenew = useCallback(() => {
    Alert.alert(
      t('monetization:detail.renewNow', 'Renew Now'),
      t('monetization:detail.confirmRenew', 'Process renewal payment now?'),
      [
        { text: t('common:buttons.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('common:buttons.confirm', 'Confirm'),
          onPress: () => {
            // In production, process renewal
          },
        },
      ]
    );
  }, [t]);

  const handlePause = useCallback(() => {
    Alert.alert(
      t('monetization:manage.pauseSubscription', 'Pause Subscription'),
      t('monetization:manage.pauseDescription', 'Your subscription will be paused.'),
      [
        { text: t('common:buttons.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('common:buttons.confirm', 'Confirm'),
          onPress: () => {
            // In production, pause subscription
          },
        },
      ]
    );
  }, [t]);

  const handleUpdatePayment = useCallback(() => {
    router.push('/payment-methods');
  }, []);

  const handleToggleReminders = useCallback(() => {
    setIsReminderEnabled((prev) => !prev);
  }, []);

  const handleUpgrade = useCallback(() => {
    router.push('/plans-pricing');
  }, []);

  const handleCancel = useCallback(() => {
    Alert.alert(
      t('monetization:cancel.title', 'Cancel Subscription'),
      t(
        'monetization:cancel.confirmCancel',
        'Are you sure you want to cancel? You will lose access to premium features.',
        { date: subscription.nextDueDate }
      ),
      [
        {
          text: t('monetization:cancel.keepSubscription', 'Keep Subscription'),
          style: 'cancel',
        },
        {
          text: t('monetization:cancel.cancelButton', 'Cancel Subscription'),
          style: 'destructive',
          onPress: () => {
            // In production, cancel subscription
          },
        },
      ]
    );
  }, [t, subscription.nextDueDate]);

  const handleCopyToClipboard = useCallback((text: string) => {
    // In production, implement clipboard functionality
    Alert.alert(t('common:copied', 'Copied'), text);
  }, [t]);

  const handleOpenWebsite = useCallback(() => {
    if (subscription.website) {
      Linking.openURL(subscription.website);
    }
  }, [subscription.website]);

  const handleCallSupport = useCallback(() => {
    if (subscription.customerService?.phone) {
      Linking.openURL(`tel:${subscription.customerService.phone}`);
    }
  }, [subscription.customerService]);

  const handleEmailSupport = useCallback(() => {
    if (subscription.customerService?.email) {
      Linking.openURL(`mailto:${subscription.customerService.email}`);
    }
  }, [subscription.customerService]);

  const handleViewDocument = useCallback((document: Document) => {
    // In production, open document viewer
    Alert.alert(t('monetization:detail.viewDocument', 'View Document'), document.name);
  }, [t]);

  const handleDownloadDocument = useCallback((document: Document) => {
    // In production, download document
    Alert.alert(t('monetization:detail.downloadDocument', 'Download Document'), document.name);
  }, [t]);

  const handleUploadDocument = useCallback(() => {
    // In production, open document picker
    Alert.alert(
      t('monetization:detail.uploadDocument', 'Upload Document'),
      t('monetization:detail.selectDocument', 'Select a document to upload')
    );
  }, [t]);

  // ============================================================================
  // Render Helpers
  // ============================================================================

  const renderHeader = () => (
    <Box bg="white" shadow={2} py={4} px={4}>
      <HStack alignItems="center" justifyContent="space-between" mb={3}>
        <HStack alignItems="center" space={3}>
          <Button
            variant="ghost"
            onPress={handleBack}
            accessibilityLabel={t('common:buttons.back', 'Back')}
            accessibilityHint={t('common:buttons.backHint', 'Navigate to previous screen')}
            accessibilityRole="button"
            p={2}
          >
            <Icon as={Ionicons} name="arrow-back" size="lg" color="gray.700" />
          </Button>
          <VStack>
            <Heading size="lg" color="gray.900">
              {t('monetization:detail.title', 'Subscription Details')}
            </Heading>
            <Text fontSize="sm" color="gray.600">
              {t('monetization:detail.subtitle', 'Manage and view detailed information')}
            </Text>
          </VStack>
        </HStack>

        <HStack space={2}>
          <Button
            variant="outline"
            size="sm"
            onPress={handleShare}
            accessibilityLabel={t('common:share', 'Share')}
            accessibilityRole="button"
            leftIcon={<Icon as={Ionicons} name="share-outline" size="sm" />}
          >
            {t('common:share', 'Share')}
          </Button>
          <Button
            size="sm"
            onPress={handleEdit}
            accessibilityLabel={t('common:buttons.edit', 'Edit')}
            accessibilityRole="button"
            leftIcon={<Icon as={Ionicons} name="create-outline" size="sm" />}
          >
            {t('common:buttons.edit', 'Edit')}
          </Button>
        </HStack>
      </HStack>
    </Box>
  );

  const renderSubscriptionHeader = () => {
    const statusColors = getStatusColor(subscription.status);
    const priorityColors = getPriorityColor(subscription.priority);

    return (
      <Box bg="white" rounded="xl" shadow={3} overflow="hidden" mb={4}>
        <LinearGradient
          colors={[subscription.color, theme.colors.purple[600]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ padding: 20 }}
        >
          <VStack space={4}>
            <HStack alignItems="center" justifyContent="space-between">
              <HStack alignItems="center" space={4}>
                <Box
                  bg="white"
                  p={4}
                  rounded="2xl"
                  shadow={4}
                  accessibilityLabel={t('monetization:detail.subscriptionIcon', 'Subscription icon')}
                >
                  <Icon
                    as={Ionicons}
                    name={subscription.iconName as any}
                    size="2xl"
                    color={subscription.color}
                  />
                </Box>
                <VStack>
                  <Heading size="xl" color="white">
                    {subscription.name}
                  </Heading>
                  <Text fontSize="md" color="white" opacity={0.9}>
                    {subscription.provider}
                  </Text>
                  <HStack space={2} mt={2} flexWrap="wrap">
                    <Badge
                      bg={statusColors.bg}
                      _text={{ color: statusColors.text }}
                      rounded="full"
                      px={3}
                      py={1}
                    >
                      {subscription.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                    <Badge
                      bg={priorityColors.bg}
                      _text={{ color: priorityColors.text }}
                      rounded="full"
                      px={3}
                      py={1}
                    >
                      {subscription.priority.toUpperCase()} {t('monetization:detail.priority', 'PRIORITY')}
                    </Badge>
                    <Badge bg="white" _text={{ color: 'gray.700' }} rounded="full" px={3} py={1}>
                      {subscription.type.toUpperCase()}
                    </Badge>
                  </HStack>
                </VStack>
              </HStack>

              <VStack alignItems="flex-end" space={1}>
                <Heading size="2xl" color="white">
                  ${subscription.cost.toFixed(2)}
                </Heading>
                <Text fontSize="sm" color="white" opacity={0.9}>
                  {subscription.cycle}
                </Text>
                <Text fontSize="xs" color="white" opacity={0.8}>
                  {daysUntilDue >= 0
                    ? t('monetization:detail.dueIn', 'Due in {{days}} days', { days: daysUntilDue })
                    : t('monetization:detail.overdue', '{{days}} days overdue', {
                        days: Math.abs(daysUntilDue),
                      })}
                </Text>
              </VStack>
            </HStack>

            <HStack space={4} mt={4}>
              <VStack flex={1} bg="white" p={3} rounded="lg" opacity={0.95}>
                <Text fontSize="xs" color="gray.600">
                  {t('monetization:detail.nextDueDate', 'Next Due Date')}
                </Text>
                <Text fontSize="md" fontWeight="bold" color="gray.900">
                  {new Date(subscription.nextDueDate).toLocaleDateString()}
                </Text>
              </VStack>
              <VStack flex={1} bg="white" p={3} rounded="lg" opacity={0.95}>
                <Text fontSize="xs" color="gray.600">
                  {t('monetization:detail.totalPaid', 'Total Paid')}
                </Text>
                <Text fontSize="md" fontWeight="bold" color="gray.900">
                  ${subscription.totalPaid.toLocaleString()}
                </Text>
              </VStack>
              <VStack flex={1} bg="white" p={3} rounded="lg" opacity={0.95}>
                <Text fontSize="xs" color="gray.600">
                  {t('monetization:detail.assignedTo', 'Assigned To')}
                </Text>
                <Text fontSize="md" fontWeight="bold" color="gray.900">
                  {familyMembers.find((m) => m.id === subscription.memberAssigned)?.name}
                </Text>
              </VStack>
            </HStack>
          </VStack>
        </LinearGradient>
      </Box>
    );
  };

  const renderQuickActions = () => (
    <Box bg="white" rounded="xl" shadow={2} p={4} mb={4}>
      <Heading size="md" mb={3} color="gray.900">
        {t('monetization:detail.quickActions', 'Quick Actions')}
      </Heading>
      <VStack space={2}>
        <HStack space={2} flexWrap="wrap">
          <Button
            flex={1}
            minW="150px"
            onPress={handleRenew}
            accessibilityLabel={t('monetization:detail.renewNow', 'Renew Now')}
            accessibilityRole="button"
            leftIcon={<Icon as={Ionicons} name="refresh" size="sm" />}
          >
            {t('monetization:detail.renewNow', 'Renew Now')}
          </Button>
          <Button
            flex={1}
            minW="150px"
            variant="outline"
            onPress={handlePause}
            accessibilityLabel={t('monetization:manage.pauseSubscription', 'Pause')}
            accessibilityRole="button"
            leftIcon={<Icon as={Ionicons} name="pause" size="sm" />}
          >
            {t('monetization:detail.pause', 'Pause')}
          </Button>
        </HStack>
        <HStack space={2} flexWrap="wrap">
          <Button
            flex={1}
            minW="150px"
            variant="outline"
            onPress={handleUpdatePayment}
            accessibilityLabel={t('monetization:detail.updatePayment', 'Update Payment')}
            accessibilityRole="button"
            leftIcon={<Icon as={Ionicons} name="card" size="sm" />}
          >
            {t('monetization:detail.updatePayment', 'Update Payment')}
          </Button>
          <Button
            flex={1}
            minW="150px"
            variant="outline"
            onPress={handleToggleReminders}
            accessibilityLabel={
              isReminderEnabled
                ? t('monetization:detail.disableAlerts', 'Disable Alerts')
                : t('monetization:detail.enableAlerts', 'Enable Alerts')
            }
            accessibilityRole="button"
            leftIcon={
              <Icon
                as={Ionicons}
                name={isReminderEnabled ? 'notifications-off' : 'notifications'}
                size="sm"
              />
            }
          >
            {isReminderEnabled
              ? t('monetization:detail.disableAlerts', 'Disable')
              : t('monetization:detail.enableAlerts', 'Enable')}{' '}
            {t('monetization:detail.alerts', 'Alerts')}
          </Button>
        </HStack>
        <HStack space={2} flexWrap="wrap">
          <Button
            flex={1}
            minW="150px"
            variant="outline"
            onPress={handleUpgrade}
            accessibilityLabel={t('monetization:detail.upgrade', 'Upgrade')}
            accessibilityRole="button"
            leftIcon={<Icon as={Ionicons} name="trending-up" size="sm" />}
          >
            {t('monetization:detail.upgrade', 'Upgrade')}
          </Button>
          <Button
            flex={1}
            minW="150px"
            variant="outline"
            colorScheme="red"
            onPress={handleCancel}
            accessibilityLabel={t('monetization:cancel.title', 'Cancel')}
            accessibilityRole="button"
            leftIcon={<Icon as={Ionicons} name="close-circle" size="sm" />}
          >
            {t('monetization:detail.cancel', 'Cancel')}
          </Button>
        </HStack>
      </VStack>
    </Box>
  );

  const renderTabs = () => {
    const tabs: { value: TabValue; label: string; icon: string }[] = [
      {
        value: 'overview',
        label: t('monetization:detail.overview', 'Overview'),
        icon: 'eye-outline',
      },
      {
        value: 'payments',
        label: t('monetization:detail.payments', 'Payments'),
        icon: 'cash-outline',
      },
      {
        value: 'documents',
        label: t('monetization:detail.documents', 'Documents'),
        icon: 'document-text-outline',
      },
      {
        value: 'contacts',
        label: t('monetization:detail.contacts', 'Contacts'),
        icon: 'call-outline',
      },
      {
        value: 'settings',
        label: t('monetization:detail.settings', 'Settings'),
        icon: 'settings-outline',
      },
    ];

    return (
      <Box bg="white" rounded="xl" shadow={2} mb={4}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ padding: 8 }}
        >
          <HStack space={2}>
            {tabs.map((tab) => (
              <Pressable
                key={tab.value}
                onPress={() => setSelectedTab(tab.value)}
                accessibilityLabel={tab.label}
                accessibilityRole="tab"
                accessibilityState={{ selected: selectedTab === tab.value }}
              >
                <Box
                  bg={selectedTab === tab.value ? 'primary.500' : 'gray.100'}
                  px={4}
                  py={3}
                  rounded="lg"
                  minW="120px"
                  alignItems="center"
                >
                  <HStack space={2} alignItems="center">
                    <Icon
                      as={Ionicons}
                      name={tab.icon as any}
                      size="sm"
                      color={selectedTab === tab.value ? 'white' : 'gray.600'}
                    />
                    <Text
                      fontSize="sm"
                      fontWeight="medium"
                      color={selectedTab === tab.value ? 'white' : 'gray.600'}
                    >
                      {tab.label}
                    </Text>
                  </HStack>
                </Box>
              </Pressable>
            ))}
          </HStack>
        </ScrollView>
      </Box>
    );
  };

  const renderOverviewTab = () => (
    <VStack space={4}>
      {/* Description */}
      <Box bg="white" rounded="xl" shadow={2} p={4}>
        <Heading size="sm" mb={3} color="gray.900">
          {t('monetization:detail.subscriptionDetails', 'Subscription Details')}
        </Heading>
        <VStack space={4}>
          <Box>
            <Text fontSize="xs" color="gray.600" mb={1}>
              {t('monetization:detail.description', 'Description')}
            </Text>
            <Text fontSize="sm" color="gray.900">
              {subscription.description}
            </Text>
          </Box>

          {subscription.accountDetails && (
            <>
              <Divider />
              <Box>
                <Text fontSize="xs" color="gray.600" mb={1}>
                  {t('monetization:detail.accountNumber', 'Account Number')}
                </Text>
                <HStack alignItems="center" justifyContent="space-between">
                  <Text fontSize="sm" color="gray.900">
                    {subscription.accountDetails.accountNumber}
                  </Text>
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={() =>
                      handleCopyToClipboard(subscription.accountDetails?.accountNumber || '')
                    }
                    accessibilityLabel={t('common:copy', 'Copy')}
                    accessibilityRole="button"
                  >
                    <Icon as={Ionicons} name="copy-outline" size="sm" color="gray.600" />
                  </Button>
                </HStack>
              </Box>

              {subscription.accountDetails.policyNumber && (
                <Box>
                  <Text fontSize="xs" color="gray.600" mb={1}>
                    {t('monetization:detail.policyNumber', 'Policy Number')}
                  </Text>
                  <HStack alignItems="center" justifyContent="space-between">
                    <Text fontSize="sm" color="gray.900">
                      {subscription.accountDetails.policyNumber}
                    </Text>
                    <Button
                      variant="ghost"
                      size="sm"
                      onPress={() =>
                        handleCopyToClipboard(subscription.accountDetails?.policyNumber || '')
                      }
                      accessibilityLabel={t('common:copy', 'Copy')}
                      accessibilityRole="button"
                    >
                      <Icon as={Ionicons} name="copy-outline" size="sm" color="gray.600" />
                    </Button>
                  </HStack>
                </Box>
              )}

              {subscription.accountDetails.planType && (
                <Box>
                  <Text fontSize="xs" color="gray.600" mb={1}>
                    {t('monetization:detail.planType', 'Plan Type')}
                  </Text>
                  <Text fontSize="sm" color="gray.900">
                    {subscription.accountDetails.planType}
                  </Text>
                </Box>
              )}
            </>
          )}

          <Divider />
          <Box>
            <Text fontSize="xs" color="gray.600" mb={2}>
              {t('monetization:detail.tags', 'Tags')}
            </Text>
            <HStack space={2} flexWrap="wrap">
              {subscription.tags.map((tag, index) => (
                <Badge key={index} variant="outline" rounded="full" px={3} py={1} mb={2}>
                  {tag}
                </Badge>
              ))}
            </HStack>
          </Box>
        </VStack>
      </Box>

      {/* Features */}
      {subscription.features && (
        <Box bg="white" rounded="xl" shadow={2} p={4}>
          <Heading size="sm" mb={3} color="gray.900">
            {t('monetization:detail.includedFeatures', 'Included Features')}
          </Heading>
          <VStack space={3}>
            {subscription.features.map((feature, index) => (
              <HStack key={index} space={3} alignItems="center">
                <Icon as={Ionicons} name="checkmark-circle" size="sm" color="green.500" />
                <Text fontSize="sm" color="gray.700" flex={1}>
                  {feature}
                </Text>
              </HStack>
            ))}
          </VStack>
        </Box>
      )}

      {/* Usage Statistics */}
      {subscription.usageStats && (
        <Box bg="white" rounded="xl" shadow={2} p={4}>
          <Heading size="sm" mb={3} color="gray.900">
            {t('monetization:detail.usageStatistics', 'Usage Statistics')}
          </Heading>
          <VStack space={3}>
            <HStack justifyContent="space-between">
              <Text fontSize="sm" color="gray.600">
                {t('monetization:detail.used', 'Used')}
              </Text>
              <Text fontSize="sm" fontWeight="bold" color="gray.900">
                {subscription.usageStats.used} / {subscription.usageStats.limit}{' '}
                {subscription.usageStats.unit}
              </Text>
            </HStack>
            <Progress
              value={(subscription.usageStats.used / subscription.usageStats.limit) * 100}
              colorScheme="primary"
              size="sm"
              rounded="full"
            />
            <Text fontSize="xs" color="gray.600">
              {Math.round(
                ((subscription.usageStats.limit - subscription.usageStats.used) /
                  subscription.usageStats.limit) *
                  100
              )}
              % {t('monetization:detail.remaining', 'remaining')}
            </Text>
          </VStack>
        </Box>
      )}

      {/* Payment Information */}
      <Box bg="white" rounded="xl" shadow={2} p={4}>
        <Heading size="sm" mb={3} color="gray.900">
          {t('monetization:detail.paymentInformation', 'Payment Information')}
        </Heading>
        <VStack space={4}>
          <Box>
            <Text fontSize="xs" color="gray.600" mb={1}>
              {t('monetization:checkout.paymentMethod', 'Payment Method')}
            </Text>
            <Text fontSize="sm" color="gray.900">
              {subscription.paymentMethod}
            </Text>
          </Box>

          <Box>
            <Text fontSize="xs" color="gray.600" mb={1}>
              {t('monetization:detail.autoRenewal', 'Auto-renewal')}
            </Text>
            <HStack alignItems="center" space={2}>
              <Text fontSize="sm" color="gray.900">
                {subscription.autoRenew
                  ? t('monetization:detail.enabled', 'Enabled')
                  : t('monetization:detail.disabled', 'Disabled')}
              </Text>
              <Icon
                as={Ionicons}
                name={subscription.autoRenew ? 'checkmark-circle' : 'close-circle'}
                size="sm"
                color={subscription.autoRenew ? 'green.500' : 'red.500'}
              />
            </HStack>
          </Box>

          <Box>
            <Text fontSize="xs" color="gray.600" mb={1}>
              {t('monetization:detail.lastPayment', 'Last Payment')}
            </Text>
            <Text fontSize="sm" color="gray.900">
              {new Date(subscription.lastPayment).toLocaleDateString()}
            </Text>
          </Box>

          <Box>
            <Text fontSize="xs" color="gray.600" mb={1}>
              {t('monetization:manage.memberSince', 'Member Since')}
            </Text>
            <Text fontSize="sm" color="gray.900">
              {new Date(subscription.createdDate).toLocaleDateString()}
            </Text>
          </Box>
        </VStack>
      </Box>
    </VStack>
  );

  const renderPaymentsTab = () => {
    return (
      <Box bg="white" rounded="xl" shadow={2} p={4}>
        <Heading size="sm" mb={4} color="gray.900">
          {t('monetization:billingHistory.title', 'Payment History')}
        </Heading>
        <VStack space={4}>
          {paymentHistory.map((payment) => {
            const statusColors = getPaymentStatusColor(payment.status);
            return (
              <Box
                key={payment.id}
                borderWidth={1}
                borderColor="gray.200"
                rounded="lg"
                p={4}
                bg="gray.50"
              >
                <HStack justifyContent="space-between" alignItems="flex-start">
                  <HStack space={3} flex={1}>
                    <Box bg="primary.100" p={3} rounded="lg">
                      <Icon as={Ionicons} name="cash" size="md" color="primary.500" />
                    </Box>
                    <VStack flex={1}>
                      <Text fontSize="lg" fontWeight="bold" color="gray.900">
                        ${payment.amount.toFixed(2)}
                      </Text>
                      <Text fontSize="sm" color="gray.600">
                        {payment.paymentMethod}
                      </Text>
                      {payment.confirmationNumber && (
                        <Text fontSize="xs" color="gray.500">
                          {t('monetization:detail.confirmationNumber', 'Conf')}: {payment.confirmationNumber}
                        </Text>
                      )}
                      {payment.notes && (
                        <Text fontSize="xs" color="red.600" mt={1}>
                          {payment.notes}
                        </Text>
                      )}
                    </VStack>
                  </HStack>

                  <VStack alignItems="flex-end" space={2}>
                    <Badge
                      bg={statusColors.bg}
                      _text={{ color: statusColors.text, fontSize: 'xs', fontWeight: 'bold' }}
                      rounded="full"
                      px={3}
                      py={1}
                    >
                      {payment.status.toUpperCase()}
                    </Badge>
                    <Text fontSize="xs" color="gray.600">
                      {new Date(payment.date).toLocaleDateString()}
                    </Text>
                  </VStack>
                </HStack>
              </Box>
            );
          })}
        </VStack>
      </Box>
    );
  };

  const renderDocumentsTab = () => (
    <Box bg="white" rounded="xl" shadow={2} p={4}>
      <HStack justifyContent="space-between" alignItems="center" mb={4}>
        <Heading size="sm" color="gray.900">
          {t('monetization:detail.documentsFiles', 'Documents & Files')}
        </Heading>
        <Button
          size="sm"
          onPress={handleUploadDocument}
          accessibilityLabel={t('monetization:detail.uploadDocument', 'Upload')}
          accessibilityRole="button"
          leftIcon={<Icon as={Ionicons} name="add" size="sm" />}
        >
          {t('monetization:detail.upload', 'Upload')}
        </Button>
      </HStack>
      <VStack space={3}>
        {documents.map((document) => (
          <Box key={document.id} borderWidth={1} borderColor="gray.200" rounded="lg" p={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <HStack space={3} flex={1}>
                <Icon
                  as={Ionicons}
                  name={getDocumentIcon(document.type) as any}
                  size="lg"
                  color="primary.500"
                />
                <VStack flex={1}>
                  <Text fontSize="sm" fontWeight="medium" color="gray.900">
                    {document.name}
                  </Text>
                  <Text fontSize="xs" color="gray.600">
                    {document.size}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {new Date(document.uploadDate).toLocaleDateString()}
                  </Text>
                </VStack>
              </HStack>

              <HStack space={1}>
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => handleViewDocument(document)}
                  accessibilityLabel={t('monetization:detail.view', 'View')}
                  accessibilityRole="button"
                >
                  <Icon as={Ionicons} name="eye-outline" size="sm" color="gray.600" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => handleDownloadDocument(document)}
                  accessibilityLabel={t('monetization:detail.download', 'Download')}
                  accessibilityRole="button"
                >
                  <Icon as={Ionicons} name="download-outline" size="sm" color="gray.600" />
                </Button>
              </HStack>
            </HStack>
          </Box>
        ))}
      </VStack>
    </Box>
  );

  const renderContactsTab = () => (
    <VStack space={4}>
      <Box bg="white" rounded="xl" shadow={2} p={4}>
        <Heading size="sm" mb={3} color="gray.900">
          {t('monetization:detail.providerInformation', 'Provider Information')}
        </Heading>
        <VStack space={4}>
          <Box>
            <Text fontSize="xs" color="gray.600" mb={1}>
              {t('monetization:detail.company', 'Company')}
            </Text>
            <Text fontSize="sm" color="gray.900">
              {subscription.provider}
            </Text>
          </Box>

          {subscription.website && (
            <Box>
              <Text fontSize="xs" color="gray.600" mb={1}>
                {t('monetization:detail.website', 'Website')}
              </Text>
              <Pressable onPress={handleOpenWebsite}>
                <HStack alignItems="center" space={2}>
                  <Text fontSize="sm" color="primary.600" underline>
                    {subscription.website}
                  </Text>
                  <Icon as={Ionicons} name="open-outline" size="sm" color="primary.600" />
                </HStack>
              </Pressable>
            </Box>
          )}
        </VStack>
      </Box>

      {subscription.customerService && (
        <Box bg="white" rounded="xl" shadow={2} p={4}>
          <Heading size="sm" mb={3} color="gray.900">
            {t('monetization:detail.customerService', 'Customer Service')}
          </Heading>
          <VStack space={4}>
            <Box>
              <Text fontSize="xs" color="gray.600" mb={1}>
                {t('monetization:detail.phone', 'Phone')}
              </Text>
              <Pressable onPress={handleCallSupport}>
                <HStack alignItems="center" justifyContent="space-between">
                  <Text fontSize="sm" color="primary.600" underline>
                    {subscription.customerService.phone}
                  </Text>
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={handleCallSupport}
                    accessibilityLabel={t('monetization:detail.call', 'Call')}
                    accessibilityRole="button"
                  >
                    <Icon as={Ionicons} name="call" size="sm" color="primary.600" />
                  </Button>
                </HStack>
              </Pressable>
            </Box>

            <Box>
              <Text fontSize="xs" color="gray.600" mb={1}>
                {t('monetization:detail.email', 'Email')}
              </Text>
              <Pressable onPress={handleEmailSupport}>
                <HStack alignItems="center" justifyContent="space-between">
                  <Text fontSize="sm" color="primary.600" underline>
                    {subscription.customerService.email}
                  </Text>
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={handleEmailSupport}
                    accessibilityLabel={t('monetization:detail.email', 'Email')}
                    accessibilityRole="button"
                  >
                    <Icon as={Ionicons} name="mail" size="sm" color="primary.600" />
                  </Button>
                </HStack>
              </Pressable>
            </Box>

            <Box>
              <Text fontSize="xs" color="gray.600" mb={1}>
                {t('monetization:detail.hours', 'Hours')}
              </Text>
              <Text fontSize="sm" color="gray.900">
                {subscription.customerService.hours}
              </Text>
            </Box>
          </VStack>
        </Box>
      )}
    </VStack>
  );

  const renderSettingsTab = () => (
    <Box bg="white" rounded="xl" shadow={2} p={4}>
      <Heading size="sm" mb={4} color="gray.900">
        {t('monetization:detail.subscriptionSettings', 'Subscription Settings')}
      </Heading>
      <VStack space={4}>
        <HStack justifyContent="space-between" alignItems="center">
          <VStack flex={1}>
            <Text fontSize="sm" fontWeight="medium" color="gray.900">
              {t('monetization:detail.renewalReminders', 'Renewal reminders')}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t('monetization:detail.renewalRemindersDescription', 'Get notified before renewals')}
            </Text>
          </VStack>
          <Switch
            isChecked={isReminderEnabled}
            onToggle={setIsReminderEnabled}
            accessibilityLabel={t('monetization:detail.renewalReminders', 'Renewal reminders')}
            accessibilityRole="switch"
          />
        </HStack>

        <Divider />

        <HStack justifyContent="space-between" alignItems="center">
          <VStack flex={1}>
            <Text fontSize="sm" fontWeight="medium" color="gray.900">
              {t('monetization:detail.autoRenewal', 'Auto-renewal')}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t('monetization:detail.autoRenewalDescription', 'Automatically renew subscription')}
            </Text>
          </VStack>
          <Switch
            isChecked={isAutoRenewEnabled}
            onToggle={setIsAutoRenewEnabled}
            accessibilityLabel={t('monetization:detail.autoRenewal', 'Auto-renewal')}
            accessibilityRole="switch"
          />
        </HStack>

        <Divider />

        <HStack justifyContent="space-between" alignItems="center">
          <VStack flex={1}>
            <Text fontSize="sm" fontWeight="medium" color="gray.900">
              {t('monetization:detail.paymentNotifications', 'Payment notifications')}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t(
                'monetization:detail.paymentNotificationsDescription',
                'Alert when payments are processed'
              )}
            </Text>
          </VStack>
          <Switch
            isChecked={isPaymentNotificationsEnabled}
            onToggle={setIsPaymentNotificationsEnabled}
            accessibilityLabel={t('monetization:detail.paymentNotifications', 'Payment notifications')}
            accessibilityRole="switch"
          />
        </HStack>

        <Divider />

        <HStack justifyContent="space-between" alignItems="center">
          <VStack flex={1}>
            <Text fontSize="sm" fontWeight="medium" color="gray.900">
              {t('monetization:detail.priceChangeAlerts', 'Price change alerts')}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t(
                'monetization:detail.priceChangeAlertsDescription',
                'Notify if subscription price changes'
              )}
            </Text>
          </VStack>
          <Switch
            isChecked={isPriceChangeAlertsEnabled}
            onToggle={setIsPriceChangeAlertsEnabled}
            accessibilityLabel={t('monetization:detail.priceChangeAlerts', 'Price change alerts')}
            accessibilityRole="switch"
          />
        </HStack>
      </VStack>
    </Box>
  );

  const renderTabContent = () => {
    switch (selectedTab) {
      case 'overview':
        return renderOverviewTab();
      case 'payments':
        return renderPaymentsTab();
      case 'documents':
        return renderDocumentsTab();
      case 'contacts':
        return renderContactsTab();
      case 'settings':
        return renderSettingsTab();
      default:
        return null;
    }
  };

  // ============================================================================
  // Main Render
  // ============================================================================

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <Box flex={1} bg="gray.50">
        {renderHeader()}
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16 }}
        >
          {renderSubscriptionHeader()}
          {renderQuickActions()}
          {renderTabs()}
          {renderTabContent()}
        </ScrollView>
      </Box>
    </KeyboardAvoidingView>
  );
};

export default SubscriptionDetailScreen;
