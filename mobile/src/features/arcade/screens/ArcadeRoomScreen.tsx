import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ArcadeApi } from '../services/arcadeApi';
import { GameConfig, GameStats, GameLeaderboard } from '../types/games';
import { useI18n } from '@/i18n/hooks';

interface ArcadeRoomScreenProps {
  familyId: string;
  playerId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface GameCardProps {
  game: GameConfig;
  stats?: GameStats;
  onPress: () => void;
  onMultiplayer: () => void;
}

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2; // 16px margin on each side, 16px gap between cards

const GameCard: React.FC<GameCardProps> = ({
  game,
  stats,
  onPress,
  onMultiplayer,
}) => {
  const { t } = useI18n();

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return '#4CAF50';
      case 'medium':
        return '#FF9800';
      case 'hard':
        return '#F44336';
      default:
        return '#666';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'puzzle':
        return 'extension-puzzle';
      case 'action':
        return 'flash';
      case 'strategy':
        return 'chess-knight';
      case 'trivia':
        return 'help-circle';
      default:
        return 'game-controller';
    }
  };

  return (
    <TouchableOpacity style={styles.gameCard} onPress={onPress}>
      <View style={styles.gameHeader}>
        <View style={styles.gameIcon}>
          <Ionicons name={game.icon as any} size={32} color="#2196F3" />
        </View>
        
        {stats?.favoriteGame && (
          <View style={styles.favoriteIndicator}>
            <Ionicons name="heart" size={16} color="#F44336" />
          </View>
        )}
      </View>

      <Text style={styles.gameTitle} numberOfLines={2}>
        {game.name}
      </Text>

      <Text style={styles.gameDescription} numberOfLines={2}>
        {game.description}
      </Text>

      <View style={styles.gameMetadata}>
        <View style={styles.metadataItem}>
          <Ionicons
            name={getCategoryIcon(game.category) as any}
            size={14}
            color="#666"
          />
          <Text style={styles.metadataText}>
            {game.category.charAt(0).toUpperCase() + game.category.slice(1)}
          </Text>
        </View>

        <View style={styles.metadataItem}>
          <View
            style={[
              styles.difficultyDot,
              { backgroundColor: getDifficultyColor(game.difficulty) },
            ]}
          />
          <Text style={styles.metadataText}>
            {game.difficulty.charAt(0).toUpperCase() + game.difficulty.slice(1)}
          </Text>
        </View>

        <View style={styles.metadataItem}>
          <Ionicons name="time" size={14} color="#666" />
          <Text style={styles.metadataText}>{game.estimatedDuration}m</Text>
        </View>
      </View>

      {stats && (
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.highScore}</Text>
            <Text style={styles.gameStatLabel}>{t('arcade:stats.highScore')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalSessions}</Text>
            <Text style={styles.gameStatLabel}>{t('arcade:actions.played')}</Text>
          </View>
        </View>
      )}

      <View style={styles.gameActions}>
        <TouchableOpacity style={styles.playButton} onPress={onPress}>
          <Ionicons name="play" size={16} color="#fff" />
          <Text style={styles.playButtonText}>{t('arcade:actions.play')}</Text>
        </TouchableOpacity>
        
        {game.isMultiplayer && (
          <TouchableOpacity style={styles.multiplayerButton} onPress={onMultiplayer}>
            <Ionicons name="people" size={16} color="#2196F3" />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

export const ArcadeRoomScreen: React.FC<ArcadeRoomScreenProps> = ({
  familyId,
  playerId,
  onNavigate,
}) => {
  const { t } = useI18n();
  const [games, setGames] = useState<GameConfig[]>([]);
  const [playerStats, setPlayerStats] = useState<{ [gameId: string]: GameStats }>({});
  const [leaderboards, setLeaderboards] = useState<{ [gameId: string]: GameLeaderboard }>({});
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = ['puzzle', 'action', 'strategy', 'trivia'];

  useEffect(() => {
    loadArcadeData();
  }, []);

  const loadArcadeData = async () => {
    setLoading(true);
    try {
      const [gamesData, statsData] = await Promise.all([
        ArcadeApi.getGameConfigs(),
        ArcadeApi.getPlayerStats(playerId),
      ]);

      setGames(gamesData);
      
      // Convert stats array to object keyed by gameId
      const statsMap = statsData.reduce((acc, stat) => {
        acc[stat.gameId] = stat;
        return acc;
      }, {} as { [gameId: string]: GameStats });
      setPlayerStats(statsMap);

      // Load leaderboards for each game
      const leaderboardPromises = gamesData.map(game =>
        ArcadeApi.getFamilyLeaderboard(familyId, game.id)
      );
      const leaderboardsData = await Promise.all(leaderboardPromises);
      
      const leaderboardsMap = leaderboardsData.reduce((acc, leaderboard) => {
        acc[leaderboard.gameId] = leaderboard;
        return acc;
      }, {} as { [gameId: string]: GameLeaderboard });
      setLeaderboards(leaderboardsMap);

    } catch (error) {
      console.error('Error loading arcade data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadArcadeData();
    setRefreshing(false);
  };

  const handlePlayGame = (game: GameConfig) => {
    const gameScreenMap: { [key: string]: string } = {
      'claw-quest': 'ClawQuestGame',
      'family-fortune': 'FamilyFortuneGame',
      'spin-and-build': 'SpinAndBuildGame',
      'quest-dice': 'QuestDiceGame',
    };

    const screenName = gameScreenMap[game.id] || 'GameScreen';
    onNavigate(screenName, { gameId: game.id, gameConfig: game });
  };

  const handleMultiplayerGame = (game: GameConfig) => {
    onNavigate('MultiplayerLobby', { gameId: game.id, gameConfig: game });
  };

  const filteredGames = selectedCategory
    ? games.filter(game => game.category === selectedCategory)
    : games;

  const getFeaturedGame = () => {
    // Return the game with the highest play count or a random featured game
    const gamesWithStats = games.filter(game => playerStats[game.id]);
    if (gamesWithStats.length > 0) {
      return gamesWithStats.reduce((prev, current) =>
        (playerStats[prev.id]?.totalSessions || 0) > (playerStats[current.id]?.totalSessions || 0)
          ? prev
          : current
      );
    }
    return games[0];
  };

  const featuredGame = getFeaturedGame();

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* Featured Game Section */}
        {featuredGame && (
          <View style={styles.featuredSection}>
            <Text style={styles.sectionTitle}>{t('arcade:dashboard.featuredGame')}</Text>
            <TouchableOpacity
              style={styles.featuredCard}
              onPress={() => handlePlayGame(featuredGame)}
            >
              <View style={styles.featuredContent}>
                <View style={styles.featuredIcon}>
                  <Ionicons name={featuredGame.icon as any} size={48} color="#fff" />
                </View>
                <View style={styles.featuredInfo}>
                  <Text style={styles.featuredTitle}>{featuredGame.name}</Text>
                  <Text style={styles.featuredDescription}>
                    {featuredGame.description}
                  </Text>
                  {playerStats[featuredGame.id] && (
                    <Text style={styles.featuredStats}>
                      {t('arcade:widget.highScore', { score: playerStats[featuredGame.id].highScore })}
                    </Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {Object.values(playerStats).reduce((sum, stat) => sum + stat.totalSessions, 0)}
            </Text>
            <Text style={styles.statLabel}>{t('arcade:dashboard.gamesPlayed')}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {Object.values(playerStats).reduce((sum, stat) => sum + stat.totalAchievements, 0)}
            </Text>
            <Text style={styles.statLabel}>{t('arcade:dashboard.achievements')}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {Math.round(Object.values(playerStats).reduce((sum, stat) => sum + stat.totalPlayTime, 0) / 60)}
            </Text>
            <Text style={styles.statLabel}>{t('arcade:dashboard.hoursPlayed')}</Text>
          </View>
        </View>

        {/* Category Filter */}
        <View style={styles.categoryFilter}>
          <TouchableOpacity
            style={[
              styles.categoryButton,
              selectedCategory === null && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text
              style={[
                styles.categoryButtonText,
                selectedCategory === null && styles.categoryButtonTextActive,
              ]}
            >
              {t('arcade:dashboard.allGames')}
            </Text>
          </TouchableOpacity>
          
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.categoryButtonActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  selectedCategory === category && styles.categoryButtonTextActive,
                ]}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Games Grid */}
        <View style={styles.gamesSection}>
          <Text style={styles.sectionTitle}>
            {selectedCategory
              ? t('arcade:dashboard.categoryGames', { category: selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1) })
              : t('arcade:dashboard.allGames')}
          </Text>
          
          <View style={styles.gamesGrid}>
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                stats={playerStats[game.id]}
                onPress={() => handlePlayGame(game)}
                onMultiplayer={() => handleMultiplayerGame(game)}
              />
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onNavigate('ArcadeLeaderboard')}
          >
            <Ionicons name="trophy" size={24} color="#FFD700" />
            <Text style={styles.actionButtonText}>{t('arcade:dashboard.leaderboard')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onNavigate('ArcadeAchievements')}
          >
            <Ionicons name="medal" size={24} color="#FF9800" />
            <Text style={styles.actionButtonText}>{t('arcade:dashboard.achievements')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onNavigate('ArcadeStats')}
          >
            <Ionicons name="stats-chart" size={24} color="#2196F3" />
            <Text style={styles.actionButtonText}>{t('arcade:dashboard.statistics')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 16,
  },
  featuredSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  featuredCard: {
    backgroundColor: '#2196F3',
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  featuredContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featuredInfo: {
    flex: 1,
  },
  featuredTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  featuredDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
  },
  featuredStats: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  categoryFilter: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  categoryButtonActive: {
    backgroundColor: '#2196F3',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  categoryButtonTextActive: {
    color: '#fff',
  },
  gamesSection: {
    marginBottom: 24,
  },
  gamesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gameCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    width: cardWidth,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  gameIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIndicator: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  gameTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  gameDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
    marginBottom: 12,
  },
  gameMetadata: {
    marginBottom: 12,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metadataText: {
    fontSize: 11,
    color: '#666',
    marginLeft: 4,
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  gameStatLabel: {
    fontSize: 10,
    color: '#666',
  },
  gameActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  playButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  multiplayerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginHorizontal: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
    marginTop: 4,
  },
});
export default ArcadeRoomScreen;
