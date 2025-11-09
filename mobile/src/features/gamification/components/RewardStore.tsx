import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Card, CardContent } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { Reward } from '../store/gamificationSlice';
import { useI18n } from '@/i18n/hooks';

interface RewardStoreProps {
  rewards: Reward[];
  userTickets: number;
  onPurchase: (reward: Reward) => void;
}

export function RewardStore({ rewards, userTickets, onPurchase }: RewardStoreProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'avatar': return '👤';
      case 'privilege': return '⭐';
      case 'physical': return '🎁';
      case 'digital': return '💻';
      default: return '🎫';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'avatar': return '#8B5CF6';
      case 'privilege': return '#F59E0B';
      case 'physical': return '#EF4444';
      case 'digital': return '#3B82F6';
      default: return colors.primary;
    }
  };

  const handlePurchase = (reward: Reward) => {
    if (userTickets < reward.cost) {
      Alert.alert(
        t('store:rewardStore.insufficientTickets', 'Insufficient Tickets'),
        t('store:rewardStore.needMoreMessage', 'You need {{amount}} more tickets to purchase this reward.', { amount: reward.cost - userTickets })
      );
      return;
    }

    Alert.alert(
      t('store:rewardStore.confirmPurchase', 'Confirm Purchase'),
      t('store:rewardStore.confirmMessage', 'Are you sure you want to purchase "{{title}}" for {{cost}} tickets?', { title: reward.title, cost: reward.cost }),
      [
        { text: t('store:rewardDetail.cancel', 'Cancel'), style: 'cancel' },
        { text: t('store:rewardStore.purchase', 'Purchase'), onPress: () => onPurchase(reward) },
      ]
    );
  };

  const renderReward = ({ item }: { item: Reward }) => {
    const canAfford = userTickets >= item.cost;
    const categoryColor = getCategoryColor(item.category);
    
    return (
      <Card style={styles.rewardCard}>
        <CardContent style={styles.rewardContent}>
          <View style={styles.rewardHeader}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
              <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
            </View>
            {!item.isAvailable && (
              <View style={styles.unavailableBadge}>
                <Text style={styles.unavailableText}>{t('store:rewardStore.unavailable', 'Unavailable')}</Text>
              </View>
            )}
          </View>
          
          <View style={styles.rewardIcon}>
            <Text style={styles.rewardEmoji}>{item.icon}</Text>
          </View>
          
          <Text style={[styles.rewardTitle, { color: colors.foreground }]}>
            {item.title}
          </Text>
          
          <Text style={[styles.rewardDescription, { color: colors.mutedForeground }]}>
            {item.description}
          </Text>
          
          <View style={styles.costContainer}>
            <Text style={styles.costIcon}>🎫</Text>
            <Text style={[styles.costValue, { color: colors.foreground }]}>
              {item.cost}
            </Text>
          </View>
          
          {item.isLimited && item.limitedQuantity && (
            <Text style={[styles.limitedText, { color: '#EF4444' }]}>
              {t('store:rewardStore.limited', 'Limited: {{quantity}} left', { quantity: item.limitedQuantity })}
            </Text>
          )}
          
          <Button
            title={canAfford ? t('store:rewardStore.purchase', 'Purchase') : t('store:rewardStore.notEnoughTickets', 'Not Enough Tickets')}
            onPress={() => handlePurchase(item)}
            disabled={!canAfford || !item.isAvailable}
            style={[
              styles.purchaseButton,
              !canAfford && styles.disabledButton
            ] as any}
          />
        </CardContent>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t('store:rewardStore.title', 'Reward Store')}</Text>
        <View style={styles.ticketsContainer}>
          <Text style={styles.ticketsIcon}>🎫</Text>
          <Text style={[styles.ticketsValue, { color: colors.foreground }]}>
            {userTickets}
          </Text>
        </View>
      </View>
      
      <FlatList
        data={rewards.filter(r => r.isAvailable)}
        renderItem={renderReward}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  ticketsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ticketsIcon: {
    fontSize: 16,
  },
  ticketsValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  rewardCard: {
    flex: 1,
    marginBottom: 16,
    marginHorizontal: 4,
    minHeight: 220,
  },
  rewardContent: {
    padding: 12,
    alignItems: 'center',
  },
  rewardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryIcon: {
    fontSize: 12,
  },
  unavailableBadge: {
    backgroundColor: '#6B7280',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  unavailableText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  rewardIcon: {
    marginBottom: 8,
  },
  rewardEmoji: {
    fontSize: 32,
  },
  rewardTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
  },
  rewardDescription: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 16,
  },
  costContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  costIcon: {
    fontSize: 14,
  },
  costValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  limitedText: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 8,
  },
  purchaseButton: {
    width: '100%',
    paddingVertical: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
});