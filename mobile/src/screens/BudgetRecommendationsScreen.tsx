import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Card,
  Badge,
  Button,
  useToast,
  Heading,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { AIRecommendation } from '../client/types/budget';
import {
  getBudgetStats,
  getGoals,
  getTransactions,
} from '../client/services/budgetService';
import { createRecommendationEngine } from '../services/aiRecommendationsService';
import { useI18n } from '@/i18n/hooks';

const BudgetRecommendationsScreen = () => {
  const { t } = useI18n();
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>(
    []
  );
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const householdId = 'household_1';

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      setLoading(true);

      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const [txns, gls, stats] = await Promise.all([
        getTransactions(householdId),
        getGoals(householdId),
        getBudgetStats(householdId, 'month'),
      ]);

      const engine = createRecommendationEngine();
      const financialData = { transactions: txns, goals: gls, stats };
      const recs = await engine.generateRecommendations('user_1', financialData);
      setRecommendations(recs);
    } catch (error) {
      toast.show({
        title: t('common:errors.title', 'Error'),
        description: t('budget:errors.loadFailed', 'Failed to load budget data'),
        bg: 'error.500',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = (id: string) => {
    setDismissed(new Set([...dismissed, id]));
  };

  const filtered = recommendations.filter(r => !dismissed.has(r.id));

  const getIcon = (type: string, severity?: string) => {
    if (severity === 'success') return 'check-circle';
    if (severity === 'warning') return 'alert-circle';
    if (type === 'savings_opportunity') return 'lightning-bolt';
    if (type === 'trend_alert') return 'trending-up';
    return 'lightning-bolt';
  };

  const getColorScheme = (severity?: string) => {
    if (severity === 'success') return 'success';
    if (severity === 'warning') return 'error';
    return 'info';
  };

  if (loading) {
    return (
      <VStack flex={1} justifyContent="center" alignItems="center">
        <MaterialCommunityIcons name="loading" size={40} color="#8B5CF6" />
      </VStack>
    );
  }

  return (
    <Box flex={1} bg="white">
      <ScrollView>
        <VStack space={4} p={4}>
          {/* Header */}
          <VStack space={2}>
            <Heading size="lg">{t('budget:ai.title', 'AI Recommendations')}</Heading>
            <Text fontSize="sm" color="gray.600">
              {t('budget:ai.personalizedSuggestions', '{{count}} personalized suggestions for you', { count: filtered.length })}
            </Text>
          </VStack>

          {/* AI Mascot */}
          <Card bg="purple.50" p={4} borderRadius="lg">
            <HStack space={3} alignItems="center">
              <Text fontSize="4xl">🤖</Text>
              <VStack flex={1}>
                <Text fontSize="sm" fontWeight="600" color="purple.900">
                  {t('budget:ai.assistant', 'AI Financial Assistant')}
                </Text>
                <Text fontSize="xs" color="purple.700">
                  {t('budget:ai.assistantMessage', 'Here to help you improve your finances')}
                </Text>
              </VStack>
            </HStack>
          </Card>

          {/* Recommendations */}
          {filtered.length === 0 ? (
            <Card p={8} bg="green.50" borderRadius="lg">
              <VStack alignItems="center" space={2}>
                <MaterialCommunityIcons
                  name="check-circle"
                  size={40}
                  color="#10B981"
                />
                <Text fontWeight="600" color="green.900">
                  {t('budget:ai.allGood', 'All good!')}
                </Text>
                <Text fontSize="sm" color="green.700" textAlign="center">
                  {t('budget:ai.noRecommendationsMessage', 'No recommendations at this time. Keep it up!')}
                </Text>
              </VStack>
            </Card>
          ) : (
            <VStack space={3}>
              {filtered.map(rec => (
                <Card
                  key={rec.id}
                  p={3}
                  borderRadius="lg"
                  bg={`${getColorScheme(rec.severity)}.50`}
                  borderLeftWidth={4}
                  borderLeftColor={`${getColorScheme(rec.severity)}.600`}
                >
                  <VStack space={2}>
                    {/* Header */}
                    <HStack
                      justifyContent="space-between"
                      alignItems="flex-start"
                    >
                      <VStack flex={1} space={1}>
                        <HStack alignItems="center" space={2}>
                          <MaterialCommunityIcons
                            name={getIcon(rec.type, rec.severity)}
                            size={20}
                            color={`${getColorScheme(rec.severity)}`}
                          />
                          <Text fontSize="sm" fontWeight="600" flex={1}>
                            {rec.title}
                          </Text>
                        </HStack>
                        <Badge
                          fontSize="xs"
                          colorScheme={getColorScheme(rec.severity)}
                          w="fit-content"
                        >
                          {rec.severity === 'warning' && t('budget:ai.attention', 'Attention')}
                          {rec.severity === 'success' && t('budget:ai.excellent', 'Excellent')}
                          {rec.severity === 'info' && t('budget:ai.information', 'Information')}
                        </Badge>
                      </VStack>
                      <Button
                        size="xs"
                        variant="ghost"
                        onPress={() => handleDismiss(rec.id)}
                      >
                        <MaterialCommunityIcons
                          name="close"
                          size={18}
                          color="gray"
                        />
                      </Button>
                    </HStack>

                    {/* Description */}
                    <Text
                      fontSize="xs"
                      color={`${getColorScheme(rec.severity)}.900`}
                    >
                      {rec.description}
                    </Text>

                    {/* Savings Potential */}
                    {rec.estimatedSavings && rec.estimatedSavings > 0 && (
                      <Card bg="white" p={2} borderRadius="md">
                        <HStack
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Text fontSize="xs" color="gray.600">
                            {t('budget:ai.savingsPotential', 'Savings potential')}
                          </Text>
                          <Text
                            fontSize="sm"
                            fontWeight="bold"
                            color="green.700"
                          >
                            {`$${rec.estimatedSavings.toFixed(2)}${t('budget:ai.perMonth', '/month')}`}
                          </Text>
                        </HStack>
                      </Card>
                    )}

                    {/* Action Button */}
                    {rec.action && (
                      <Button
                        size="sm"
                        colorScheme={getColorScheme(rec.severity)}
                      >
                        {rec.action.label}
                      </Button>
                    )}
                  </VStack>
                </Card>
              ))}
            </VStack>
          )}

          {/* Tips Section */}
          <Card p={4} bg="blue.50" borderRadius="lg">
            <VStack space={2}>
              <Text fontSize="sm" fontWeight="600" color="blue.900">
                {`💡 ${t('budget:ai.financialTips', 'Financial Tips')}`}
              </Text>
              <VStack space={1}>
                <Text fontSize="xs" color="blue.800">
                  {`✓ ${t('budget:ai.tip1', 'Establish an emergency fund of 3-6 months')}`}
                </Text>
                <Text fontSize="xs" color="blue.800">
                  {`✓ ${t('budget:ai.tip2', 'Allocate 20% of your income to savings')}`}
                </Text>
                <Text fontSize="xs" color="blue.800">
                  {`✓ ${t('budget:ai.tip3', 'Review your monthly subscriptions')}`}
                </Text>
                <Text fontSize="xs" color="blue.800">
                  {`✓ ${t('budget:ai.tip4', 'Limit discretionary expenses to 15%')}`}
                </Text>
              </VStack>
            </VStack>
          </Card>

          {/* Summary Stats */}
          <HStack space={2}>
            <Card flex={1} p={3} bg="yellow.50" borderRadius="lg">
              <VStack alignItems="center">
                <Text fontSize="xs" color="gray.700">
                  {t('budget:ai.opportunities', 'Opportunities')}
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="yellow.700">
                  {
                    filtered.filter(r => r.type === 'savings_opportunity')
                      .length
                  }
                </Text>
              </VStack>
            </Card>

            <Card flex={1} p={3} bg="red.50" borderRadius="lg">
              <VStack alignItems="center">
                <Text fontSize="xs" color="gray.700">
                  {t('budget:ai.alerts', 'Alerts')}
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="red.700">
                  {filtered.filter(r => r.severity === 'warning').length}
                </Text>
              </VStack>
            </Card>

            <Card flex={1} p={3} bg="green.50" borderRadius="lg">
              <VStack alignItems="center">
                <Text fontSize="xs" color="gray.700">
                  {t('budget:ai.successes', 'Successes')}
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="green.700">
                  {filtered.filter(r => r.severity === 'success').length}
                </Text>
              </VStack>
            </Card>
          </HStack>
        </VStack>
      </ScrollView>
    </Box>
  );
};

export default BudgetRecommendationsScreen;
