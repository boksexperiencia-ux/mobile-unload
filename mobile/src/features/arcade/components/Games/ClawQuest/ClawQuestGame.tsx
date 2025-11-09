import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Alert } from 'react-native';
import { useTheme } from '../../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface ClawQuestGameProps {
  onGameEnd?: (score: number) => void;
  onPrizeWon?: (prize: string) => void;
}

export const ClawQuestGame: React.FC<ClawQuestGameProps> = ({ 
  onGameEnd,
  onPrizeWon 
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(3);
  const [isPlaying, setIsPlaying] = useState(false);
  const [clawPosition] = useState(new Animated.ValueXY({ x: 0, y: 0 }));
  const [gameStarted, setGameStarted] = useState(false);

  const prizes = [
    { id: 1, name: '🧸 Teddy Bear', points: 100 },
    { id: 2, name: '🎮 Game Controller', points: 150 },
    { id: 3, name: '🍭 Candy', points: 50 },
    { id: 4, name: '⭐ Star Badge', points: 200 },
  ];

  const startGame = () => {
    setGameStarted(true);
    setIsPlaying(true);
    setScore(0);
    setAttempts(3);
  };

  const moveClaw = (direction: 'left' | 'right' | 'up' | 'down') => {
    if (!isPlaying || attempts <= 0) return;

    const moveDistance = 20;
    // @ts-ignore - Animated.Value has private _value property for current value access
    let newX = clawPosition.x._value;
    // @ts-ignore - Animated.Value has private _value property for current value access
    let newY = clawPosition.y._value;

    switch (direction) {
      case 'left':
        newX = Math.max(-100, newX - moveDistance);
        break;
      case 'right':
        newX = Math.min(100, newX + moveDistance);
        break;
      case 'up':
        newY = Math.max(-50, newY - moveDistance);
        break;
      case 'down':
        newY = Math.min(50, newY + moveDistance);
        break;
    }

    Animated.spring(clawPosition, {
      toValue: { x: newX, y: newY },
      useNativeDriver: false,
    }).start();
  };

  const dropClaw = () => {
    if (!isPlaying || attempts <= 0) return;

    setAttempts(prev => prev - 1);
    
    // Simulate prize grab with random chance
    const grabSuccess = Math.random() > 0.6; // 40% success rate
    
    if (grabSuccess) {
      const randomPrize = prizes[Math.floor(Math.random() * prizes.length)];
      setScore(prev => prev + randomPrize.points);
      onPrizeWon?.(randomPrize.name);
      Alert.alert(
        t('arcade:clawQuest.messages.prizeWon', 'Prize Won!'), 
        t('arcade:clawQuest.messages.prizeWonDetail', 'You grabbed {{prize}}! +{{points}} points', { 
          prize: randomPrize.name, 
          points: randomPrize.points 
        })
      );
    } else {
      Alert.alert(
        t('arcade:clawQuest.messages.missed', 'Missed!'), 
        t('arcade:clawQuest.messages.missedDetail', 'The claw missed the prize. Try again!')
      );
    }

    if (attempts - 1 <= 0) {
      endGame();
    }
  };

  const endGame = () => {
    setIsPlaying(false);
    onGameEnd?.(score);
    const message = score > 200 
      ? t('arcade:clawQuest.messages.excellent', 'Excellent!') 
      : score > 100 
        ? t('arcade:clawQuest.messages.goodJob', 'Good job!') 
        : t('arcade:clawQuest.messages.keepPracticing', 'Keep practicing!');
    Alert.alert(
      t('arcade:clawQuest.messages.gameOver', 'Game Over!'), 
      `${t('arcade:clawQuest.messages.finalScore', 'Final Score: {{score}} points', { score })}\n${message}`,
      [
        { text: t('arcade:clawQuest.messages.playAgain', 'Play Again'), onPress: startGame },
        { text: t('arcade:clawQuest.messages.exit', 'Exit'), onPress: () => setGameStarted(false) }
      ]
    );
  };

  if (!gameStarted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.welcomeContainer}>
          <Text style={[styles.gameTitle, { color: colors.text }]}>🎯 {t('arcade:clawQuest.title', 'Claw Quest')}</Text>
          <Text style={[styles.gameDescription, { color: colors.text }]}>
            {t('arcade:clawQuest.description', 'Use the controls to move the claw and grab prizes!')}
          </Text>
          <Text style={[styles.gameInstructions, { color: colors.text }]}>
            {t('arcade:clawQuest.instructions.line1', '• Move the claw with arrow buttons')}{'\n'}
            {t('arcade:clawQuest.instructions.line2', '• Press DROP to grab prizes')}{'\n'}
            {t('arcade:clawQuest.instructions.line3', '• You have 3 attempts')}{'\n'}
            {t('arcade:clawQuest.instructions.line4', '• Earn points for each prize!')}
          </Text>
          <TouchableOpacity style={styles.startButton} onPress={startGame}>
            <Text style={styles.startButtonText}>{t('arcade:clawQuest.actions.startGame', 'Start Game')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Game Header */}
      <View style={styles.header}>
        <Text style={[styles.scoreText, { color: colors.text }]}>{t('arcade:clawQuest.stats.score', 'Score')}: {score}</Text>
        <Text style={[styles.attemptsText, { color: colors.text }]}>{t('arcade:clawQuest.stats.attempts', 'Attempts')}: {attempts}</Text>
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
                { translateY: clawPosition.y }
              ]
            }
          ]}
        >
          <Text style={styles.clawIcon}>🦾</Text>
        </Animated.View>

        {/* Prizes */}
        <View style={styles.prizeArea}>
          {prizes.map((prize, index) => (
            <View key={prize.id} style={[styles.prize, { left: `${index * 25}%` }]}>
              <Text style={styles.prizeIcon}>{prize.name.split(' ')[0]}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <View style={styles.directionControls}>
          <TouchableOpacity 
            style={styles.controlButton} 
            onPress={() => moveClaw('up')}
          >
            <Text style={styles.controlButtonText}>⬆️</Text>
          </TouchableOpacity>
          
          <View style={styles.horizontalControls}>
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={() => moveClaw('left')}
            >
              <Text style={styles.controlButtonText}>⬅️</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={() => moveClaw('right')}
            >
              <Text style={styles.controlButtonText}>➡️</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity 
            style={styles.controlButton} 
            onPress={() => moveClaw('down')}
          >
            <Text style={styles.controlButtonText}>⬇️</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.dropButton, { opacity: attempts > 0 ? 1 : 0.5 }]} 
          onPress={dropClaw}
          disabled={attempts <= 0}
        >
          <Text style={styles.dropButtonText}>{t('arcade:clawQuest.actions.dropClaw', 'DROP CLAW')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  gameTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  gameDescription: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  gameInstructions: {
    fontSize: 14,
    textAlign: 'left',
    marginBottom: 30,
    lineHeight: 20,
  },
  startButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '600',
  },
  attemptsText: {
    fontSize: 18,
    fontWeight: '600',
  },
  gameArea: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    position: 'relative',
    marginBottom: 20,
  },
  claw: {
    position: 'absolute',
    top: 20,
    left: '50%',
    marginLeft: -15,
    zIndex: 10,
  },
  clawIcon: {
    fontSize: 30,
  },
  prizeArea: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    height: 60,
    flexDirection: 'row',
  },
  prize: {
    position: 'absolute',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  prizeIcon: {
    fontSize: 24,
  },
  controls: {
    alignItems: 'center',
  },
  directionControls: {
    alignItems: 'center',
    marginBottom: 20,
  },
  horizontalControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 120,
    marginVertical: 10,
  },
  controlButton: {
    width: 50,
    height: 50,
    backgroundColor: '#8B5CF6',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonText: {
    fontSize: 20,
  },
  dropButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  dropButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ClawQuestGame;