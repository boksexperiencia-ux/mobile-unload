import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { Card, CardHeader, CardContent } from '../ui/Card';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

export function ArcadeWidget() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useI18n();
  
  // Mock data for arcade games
  const games = [
    { name: 'Claw Quest', highScore: 1250, icon: '🎯' },
    { name: 'Family Fortune', highScore: 890, icon: '🎰' },
    { name: 'Spin & Build', highScore: 2100, icon: '🎡' },
    { name: 'Quest Dice', highScore: 450, icon: '🎲' },
  ];
  
  const totalGames = games.length;
  const bestScore = Math.max(...games.map(g => g.highScore));
  const bestGame = games.find(g => g.highScore === bestScore);

  const handlePress = () => {
    navigation.navigate('ArcadeRoom' as never);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Card style={styles.container}>
        <CardHeader>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>{t('arcade:title')}</Text>
            <View style={[styles.badge, { backgroundColor: '#EF4444' }]}>
              <Text style={styles.badgeText}>{totalGames}</Text>
            </View>
          </View>
        </CardHeader>
        
        <CardContent>
          <View style={styles.statsSection}>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: '#EF4444' }]}>{totalGames}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{t('arcade:widget.games')}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: '#10B981' }]}>{bestScore}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{t('arcade:widget.bestScore')}</Text>
            </View>
          </View>
          
          {bestGame && (
            <View style={styles.bestGameSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('arcade:widget.topPerformance')}</Text>
              <View style={styles.bestGameItem}>
                <Text style={styles.gameIcon}>{bestGame.icon}</Text>
                <View style={styles.gameInfo}>
                  <Text style={[styles.gameName, { color: colors.foreground }]}>{bestGame.name}</Text>
                  <Text style={[styles.gameScore, { color: colors.mutedForeground }]}>
                    {t('arcade:widget.highScore', { score: bestGame.highScore })}
                  </Text>
                </View>
              </View>
            </View>
          )}
          
          <View style={styles.gamesGrid}>
            {games.slice(0, 4).map((game, index) => (
              <View key={index} style={styles.gameItem}>
                <Text style={styles.gameIcon}>{game.icon}</Text>
              </View>
            ))}
          </View>
        </CardContent>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
  },
  bestGameSection: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  bestGameItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gameIcon: {
    fontSize: 16,
  },
  gameInfo: {
    flex: 1,
  },
  gameName: {
    fontSize: 12,
    fontWeight: '600',
  },
  gameScore: {
    fontSize: 10,
  },
  gamesGrid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  gameItem: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
export default ArcadeWidget;
