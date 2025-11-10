import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ArcadeApi } from '../services/arcadeApi';
import { ClawQuestGame, GameSession, ClawPrize } from '../types/games';
import { useI18n } from '@/i18n/hooks';

interface ClawQuestGameScreenProps {
  gameId: string;
  familyId: string;
  playerId: string;
  onNavigate: (screen: string, params?: any) => void;
  onGameEnd: (score: number) => void;
}

const { width, height } = Dimensions.get('window');
const GAME_AREA_WIDTH = width - 32;
const GAME_AREA_HEIGHT = height * 0.6;
const CLAW_SIZE = 40;
const PRIZE_SIZE = 30;

export const ClawQuestGameScreen: React.FC<ClawQuestGameScreenProps> = ({
  gameId,
  familyId,
  playerId,
  onNavigate,
  onGameEnd,
}) => {
  const [gameSession, setGameSession] = useState<GameSession | null>(null);
  const [gameState, setGameState] = useState<ClawQuestGame | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const clawPosition = useRef(new Animated.ValueXY({ x: GAME_AREA_WIDTH / 2, y: 50 })).current;
  const clawRotation = useRef(new Animated.Value(0)).current;
  const gameTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    initializeGame();
    return () => {
      if (gameTimer.current) {
        clearInterval(gameTimer.current);
      }
    };
  }, []);

  const initializeGame = async () => {
    try {
      const session = await ArcadeApi.createGameSession({
        gameId,
        familyId,
        playerId,
        gameSettings: {
          difficulty: 'medium',
          soundEnabled: true,
          vibrationEnabled: true,
          musicEnabled: false
        },
      });

      setGameSession(session);

      // Initialize game state
      const initialGameState: ClawQuestGame = {
        level: 1,
        score: 0,
        lives: 3,
        timeRemaining: 120, // 2 minutes
        prizes: generatePrizes(),
        clawPosition: { x: GAME_AREA_WIDTH / 2, y: 50 },
        isClawMoving: false,
        isClawGrabbing: false,
        powerUps: [],
      };

      setGameState(initialGameState);
      startGameTimer();
    } catch (error) {
      console.error('Error initializing game:', error);
      Alert.alert('Error', 'Failed to start game');
    } finally {
      setIsLoading(false);
    }
  };

  const generatePrizes = (): ClawPrize[] => {
    const prizes: ClawPrize[] = [];
    const prizeTypes = ['toy', 'candy', 'ticket', 'bonus'];
    const prizeSizes = ['small', 'medium', 'large'];

    for (let i = 0; i < 15; i++) {
      prizes.push({
        id: `prize-${i}`,
        type: prizeTypes[Math.floor(Math.random() * prizeTypes.length)] as any,
        value: Math.floor(Math.random() * 100) + 10,
        position: {
          x: Math.random() * (GAME_AREA_WIDTH - PRIZE_SIZE),
          y: Math.random() * (GAME_AREA_HEIGHT - 200) + 150, // Keep prizes in lower area
        },
        size: prizeSizes[Math.floor(Math.random() * prizeSizes.length)] as any,
        weight: Math.random() * 5 + 1,
        isGrabbed: false,
        isSpecial: Math.random() < 0.1, // 10% chance for special prizes
      });
    }

    return prizes;
  };

  const startGameTimer = () => {
    gameTimer.current = setInterval(() => {
      setGameState(prev => {
        if (!prev || prev.timeRemaining <= 0) {
          endGame();
          return prev;
        }
        return { ...prev, timeRemaining: prev.timeRemaining - 1 };
      });
    }, 1000);
  };

  const moveClaw = async (direction: 'up' | 'down' | 'left' | 'right') => {
    if (!gameState || gameState.isClawMoving || gameState.isClawGrabbing) return;

    setGameState(prev => prev ? { ...prev, isClawMoving: true } : prev);

    const moveDistance = 20;
    let newX = gameState.clawPosition.x;
    let newY = gameState.clawPosition.y;

    switch (direction) {
      case 'left':
        newX = Math.max(0, newX - moveDistance);
        break;
      case 'right':
        newX = Math.min(GAME_AREA_WIDTH - CLAW_SIZE, newX + moveDistance);
        break;
      case 'up':
        newY = Math.max(0, newY - moveDistance);
        break;
      case 'down':
        newY = Math.min(GAME_AREA_HEIGHT - CLAW_SIZE, newY + moveDistance);
        break;
    }

    // Animate claw movement
    Animated.timing(clawPosition, {
      toValue: { x: newX, y: newY },
      duration: 200,
      useNativeDriver: false,
    }).start(() => {
      setGameState(prev => prev ? {
        ...prev,
        clawPosition: { x: newX, y: newY },
        isClawMoving: false,
      } : prev);
    });

    try {
      await ArcadeApi.moveClawQuest(gameSession!.id, direction);
    } catch (error) {
      console.error('Error moving claw:', error);
    }
  };

  const grabPrize = async () => {
    if (!gameState || gameState.isClawGrabbing || gameState.isClawMoving) return;

    setGameState(prev => prev ? { ...prev, isClawGrabbing: true } : prev);

    // Animate claw grab
    Animated.sequence([
      Animated.timing(clawRotation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(clawRotation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Check for prize collision
    const clawX = gameState.clawPosition.x;
    const clawY = gameState.clawPosition.y;

    const grabbedPrize = gameState.prizes.find(prize => {
      if (prize.isGrabbed) return false;

      const distance = Math.sqrt(
        Math.pow(prize.position.x - clawX, 2) + Math.pow(prize.position.y - clawY, 2)
      );

      return distance < PRIZE_SIZE;
    });

    if (grabbedPrize) {
      // Success probability based on prize weight and claw strength
      const successChance = Math.max(0.3, 1 - (grabbedPrize.weight / 10));
      const success = Math.random() < successChance;

      if (success) {
        const newScore = gameState.score + grabbedPrize.value;
        const updatedPrizes = gameState.prizes.map(prize =>
          prize.id === grabbedPrize.id ? { ...prize, isGrabbed: true } : prize
        );

        setGameState(prev => prev ? {
          ...prev,
          score: newScore,
          prizes: updatedPrizes,
          grabbedPrize,
          isClawGrabbing: false,
        } : prev);

        // Update session score
        try {
          await ArcadeApi.updateGameSession({
            sessionId: gameSession!.id,
            score: newScore,
            gameData: { ...gameState, score: newScore, prizes: updatedPrizes },
          });
        } catch (error) {
          console.error('Error updating game session:', error);
        }
      } else {
        setGameState(prev => prev ? { ...prev, isClawGrabbing: false } : prev);
      }
    } else {
      setGameState(prev => prev ? { ...prev, isClawGrabbing: false } : prev);
    }

    try {
      await ArcadeApi.grabClawQuest(gameSession!.id);
    } catch (error) {
      console.error('Error grabbing prize:', error);
    }
  };

  const pauseGame = () => {
    setIsPaused(true);
    if (gameTimer.current) {
      clearInterval(gameTimer.current);
    }
  };

  const resumeGame = () => {
    setIsPaused(false);
    startGameTimer();
  };

  const endGame = async () => {
    if (gameTimer.current) {
      clearInterval(gameTimer.current);
    }

    if (gameSession && gameState) {
      try {
        await ArcadeApi.endGameSession(gameSession.id);
        onGameEnd(gameState.score);
      } catch (error) {
        console.error('Error ending game:', error);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getPrizeIcon = (type: string) => {
    switch (type) {
      case 'toy':
        return 'gift';
      case 'candy':
        return 'ice-cream';
      case 'ticket':
        return 'ticket';
      case 'bonus':
        return 'star';
      default:
        return 'gift';
    }
  };

  const getPrizeColor = (type: string) => {
    switch (type) {
      case 'toy':
        return '#FF9800';
      case 'candy':
        return '#E91E63';
      case 'ticket':
        return '#2196F3';
      case 'bonus':
        return '#FFD700';
      default:
        return '#666';
    }
  };

  const { t } = useI18n();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>{t('arcade:clawQuest.messages.loading', 'Loading Claw Quest...')}</Text>
      </View>
    );
  }

  if (!gameState) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{t('arcade:clawQuest.messages.loadFailed', 'Failed to load game')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Game Header */}
      <View style={styles.gameHeader}>
        <View style={styles.gameStats}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{t('arcade:clawQuest.stats.score', 'Score')}</Text>
            <Text style={styles.statValue}>{gameState.score}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{t('arcade:clawQuest.stats.lives', 'Lives')}</Text>
            <Text style={styles.statValue}>{gameState.lives}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{t('arcade:clawQuest.stats.time', 'Time')}</Text>
            <Text style={styles.statValue}>{formatTime(gameState.timeRemaining)}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{t('arcade:clawQuest.stats.level', 'Level')}</Text>
            <Text style={styles.statValue}>{gameState.level}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.pauseButton}
          onPress={isPaused ? resumeGame : pauseGame}
        >
          <Ionicons
            name={isPaused ? 'play' : 'pause'}
            size={24}
            color="#fff"
          />
        </TouchableOpacity>
      </View>

      {/* Game Area */}
      <View style={styles.gameArea}>
        {/* Claw */}
        <Animated.View
          style={[
            styles.claw,
            {
              transform: [
                { translateX: clawPosition.x },
                { translateY: clawPosition.y },
                {
                  rotate: clawRotation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '15deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <Ionicons name="hand-left" size={CLAW_SIZE} color="#FFD700" />
        </Animated.View>

        {/* Prizes */}
        {gameState.prizes.map((prize) => (
          !prize.isGrabbed && (
            <View
              key={prize.id}
              style={[
                styles.prize,
                {
                  left: prize.position.x,
                  top: prize.position.y,
                  opacity: prize.isSpecial ? 1 : 0.8,
                },
              ]}
            >
              <Ionicons
                name={getPrizeIcon(prize.type) as any}
                size={PRIZE_SIZE}
                color={getPrizeColor(prize.type)}
              />
              {prize.isSpecial && (
                <View style={styles.specialIndicator}>
                  <Ionicons name="key" size={12} color="#FFD700" />
                </View>
              )}
            </View>
          )
        ))}

        {/* Grabbed Prize Display */}
        {gameState.grabbedPrize && (
          <View style={styles.grabbedPrizeDisplay}>
            <Text style={styles.grabbedPrizeText}>
              +{gameState.grabbedPrize.value} points!
            </Text>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <View style={styles.dpadContainer}>
          <TouchableOpacity
            style={[styles.dpadButton, styles.dpadUp]}
            onPress={() => moveClaw('up')}
          >
            <Ionicons name="chevron-up" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.dpadMiddle}>
            <TouchableOpacity
              style={[styles.dpadButton, styles.dpadLeft]}
              onPress={() => moveClaw('left')}
            >
              <Ionicons name="chevron-back" size={24} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dpadButton, styles.dpadRight]}
              onPress={() => moveClaw('right')}
            >
              <Ionicons name="chevron-forward" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.dpadButton, styles.dpadDown]}
            onPress={() => moveClaw('down')}
          >
            <Ionicons name="chevron-down" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.grabButton}
          onPress={grabPrize}
          disabled={gameState.isClawGrabbing || gameState.isClawMoving}
        >
          <Ionicons name="hand-right" size={32} color="#fff" />
          <Text style={styles.grabButtonText}>{t('arcade:clawQuest.messages.grab', 'GRAB')}</Text>
        </TouchableOpacity>
      </View>

      {/* Pause Overlay */}
      {isPaused && (
        <View style={styles.pauseOverlay}>
          <View style={styles.pauseModal}>
            <Text style={styles.pauseTitle}>{t('arcade:clawQuest.messages.gamePaused', 'Game Paused')}</Text>
            <TouchableOpacity style={styles.resumeButton} onPress={resumeGame}>
              <Text style={styles.resumeButtonText}>{t('arcade:clawQuest.messages.resume', 'Resume')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quitButton} onPress={endGame}>
              <Text style={styles.quitButtonText}>{t('arcade:clawQuest.messages.quitGame', 'Quit Game')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
  },
  errorText: {
    color: '#F44336',
    fontSize: 18,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#16213e',
  },
  gameStats: {
    flexDirection: 'row',
    flex: 1,
  },
  statItem: {
    alignItems: 'center',
    marginRight: 20,
  },
  statLabel: {
    color: '#ccc',
    fontSize: 12,
    marginBottom: 2,
  },
  statValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  pauseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameArea: {
    flex: 1,
    backgroundColor: '#0f3460',
    margin: 16,
    borderRadius: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  claw: {
    position: 'absolute',
    width: CLAW_SIZE,
    height: CLAW_SIZE,
    zIndex: 10,
  },
  prize: {
    position: 'absolute',
    width: PRIZE_SIZE,
    height: PRIZE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  specialIndicator: {
    position: 'absolute',
    top: -6,
    right: -6,
  },
  grabbedPrizeDisplay: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  grabbedPrizeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#16213e',
  },
  dpadContainer: {
    alignItems: 'center',
  },
  dpadButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 2,
  },
  dpadUp: {},
  dpadMiddle: {
    flexDirection: 'row',
  },
  dpadLeft: {},
  dpadRight: {},
  dpadDown: {},
  grabButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
  },
  grabButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  pauseOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pauseModal: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    minWidth: 200,
  },
  pauseTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  resumeButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 12,
    minWidth: 120,
  },
  resumeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  quitButton: {
    backgroundColor: '#F44336',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    minWidth: 120,
  },
  quitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
export default ClawQuestGameScreen;
