import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Alert } from 'react-native';
import { useTheme } from '../../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface QuestDiceGameProps {
  onGameEnd?: (score: number) => void;
}

export const QuestDiceGame: React.FC<QuestDiceGameProps> = ({ onGameEnd }) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [score, setScore] = useState(0);
  const [rolls, setRolls] = useState(10);
  const [gameStarted, setGameStarted] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [lastRoll, setLastRoll] = useState<number[]>([]);
  
  const diceAnimation = useRef(new Animated.Value(0)).current;

  const questSpaces = [
    { type: 'start', name: 'Start', icon: '🏁', points: 0 },
    { type: 'treasure', name: 'Treasure', icon: '💰', points: 50 },
    { type: 'monster', name: 'Monster', icon: '👹', points: -20 },
    { type: 'magic', name: 'Magic', icon: '✨', points: 30 },
    { type: 'trap', name: 'Trap', icon: '🕳️', points: -10 },
    { type: 'potion', name: 'Potion', icon: '🧪', points: 25 },
    { type: 'dragon', name: 'Dragon', icon: '🐉', points: -30 },
    { type: 'castle', name: 'Castle', icon: '🏰', points: 100 },
    { type: 'forest', name: 'Forest', icon: '🌲', points: 15 },
    { type: 'village', name: 'Village', icon: '🏘️', points: 40 },
  ];

  const startGame = () => {
    setGameStarted(true);
    setScore(0);
    setRolls(10);
    setCurrentPosition(0);
    setLastRoll([]);
  };

  const rollDice = () => {
    if (rolls <= 0 || isRolling) return;

    setIsRolling(true);
    setRolls(prev => prev - 1);

    // Animate dice roll
    Animated.sequence([
      Animated.timing(diceAnimation, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(diceAnimation, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsRolling(false);
      
      // Roll two dice
      const dice1 = Math.floor(Math.random() * 6) + 1;
      const dice2 = Math.floor(Math.random() * 6) + 1;
      const total = dice1 + dice2;
      
      setLastRoll([dice1, dice2]);
      
      // Move player
      const newPosition = (currentPosition + total) % questSpaces.length;
      setCurrentPosition(newPosition);
      
      // Handle space effect
      const space = questSpaces[newPosition];
      setScore(prev => Math.max(0, prev + space.points));
      
      let message = `${t('arcade:questDice.messages.rolled', 'Rolled {{dice1}} + {{dice2}} = {{total}}', { dice1, dice2, total })}\n${t('arcade:questDice.messages.landedOn', 'Landed on {{icon}} {{name}}', { icon: space.icon, name: space.name })}`;
      if (space.points > 0) {
        message += `\n${t('arcade:questDice.messages.pointsGained', '+{{points}} points!', { points: space.points })}`;
      } else if (space.points < 0) {
        message += `\n${t('arcade:questDice.messages.pointsLost', '{{points}} points!', { points: space.points })}`;
      }
      
      Alert.alert(t('arcade:questDice.messages.rollResult', 'Dice Roll Result'), message);

      if (rolls - 1 <= 0) {
        endGame();
      }
    });
  };

  const endGame = () => {
    setGameStarted(false);
    onGameEnd?.(score);
    
    const message = score > 300 
      ? t('arcade:questDice.messages.legendaryAdventurer', 'Legendary Adventurer!') 
      : score > 200 
        ? t('arcade:questDice.messages.braveHero', 'Brave Hero!') 
        : score > 100 
          ? t('arcade:questDice.messages.skilledExplorer', 'Skilled Explorer!') 
          : t('arcade:questDice.messages.keepAdventuring', 'Keep Adventuring!');
    
    Alert.alert(
      t('arcade:questDice.messages.questComplete', 'Quest Complete!'),
      `${t('arcade:questDice.messages.finalScore', 'Final Score: {{score}} points', { score })}\n${message}`,
      [
        { text: t('arcade:questDice.messages.newQuest', 'New Quest'), onPress: startGame },
        { text: t('arcade:questDice.messages.exit', 'Exit') }
      ]
    );
  };

  const getDiceIcon = (value: number) => {
    const diceIcons = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    return diceIcons[value - 1] || '⚀';
  };

  if (!gameStarted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.welcomeContainer}>
          <Text style={[styles.gameTitle, { color: colors.text }]}>🎲 {t('arcade:questDice.title', 'Quest Dice')}</Text>
          <Text style={[styles.gameDescription, { color: colors.text }]}>
            {t('arcade:questDice.description', 'Roll the dice to move through the quest board and collect points!')}
          </Text>
          <Text style={[styles.gameInstructions, { color: colors.text }]}>
            {t('arcade:questDice.instructions.line1', '• Roll two dice to move')}{'\n'}
            {t('arcade:questDice.instructions.line2', '• Land on different spaces for rewards or challenges')}{'\n'}
            {t('arcade:questDice.instructions.line3', '• Collect points to become a legendary adventurer!')}
          </Text>
          <TouchableOpacity style={styles.startButton} onPress={startGame}>
            <Text style={styles.startButtonText}>{t('arcade:questDice.actions.startQuest', 'Start Quest')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const diceScale = diceAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.5],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.scoreText, { color: colors.text }]}>{t('arcade:questDice.stats.score', 'Score')}: {score}</Text>
        <Text style={[styles.rollsText, { color: colors.text }]}>{t('arcade:questDice.stats.rolls', 'Rolls')}: {rolls}</Text>
      </View>

      {/* Quest Board */}
      <View style={styles.questBoard}>
        <Text style={[styles.boardTitle, { color: colors.text }]}>{t('arcade:questDice.board.title', 'Quest Board')}</Text>
        <View style={styles.spacesContainer}>
          {questSpaces.map((space, index) => (
            <View
              key={index}
              style={[
                styles.questSpace,
                {
                  backgroundColor: index === currentPosition ? '#8B5CF6' : colors.card,
                  borderColor: index === currentPosition ? '#6D28D9' : colors.border,
                }
              ]}
            >
              <Text style={styles.spaceIcon}>{space.icon}</Text>
              <Text style={[
                styles.spaceName,
                { color: index === currentPosition ? 'white' : colors.text }
              ]}>
                {space.name}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Dice Area */}
      <View style={styles.diceContainer}>
        <Text style={[styles.diceTitle, { color: colors.text }]}>{t('arcade:questDice.actions.rollDice', 'Roll the Dice')}</Text>
        <View style={styles.diceArea}>
          {lastRoll.length > 0 ? (
            <View style={styles.diceResults}>
              <Animated.View style={[styles.dice, { transform: [{ scale: diceScale }] }]}>
                <Text style={styles.diceText}>{getDiceIcon(lastRoll[0])}</Text>
              </Animated.View>
              <Animated.View style={[styles.dice, { transform: [{ scale: diceScale }] }]}>
                <Text style={styles.diceText}>{getDiceIcon(lastRoll[1])}</Text>
              </Animated.View>
            </View>
          ) : (
            <View style={styles.diceResults}>
              <View style={styles.dice}>
                <Text style={styles.diceText}>⚀</Text>
              </View>
              <View style={styles.dice}>
                <Text style={styles.diceText}>⚀</Text>
              </View>
            </View>
          )}
          
          {lastRoll.length > 0 && (
            <Text style={[styles.rollTotal, { color: colors.text }]}>
              {t('arcade:questDice.board.total', 'Total: {{total}}', { total: lastRoll[0] + lastRoll[1] })}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.rollButton, { opacity: rolls > 0 && !isRolling ? 1 : 0.5 }]}
          onPress={rollDice}
          disabled={rolls <= 0 || isRolling}
        >
          <Text style={styles.rollButtonText}>
            {isRolling ? t('arcade:questDice.actions.rolling', 'Rolling...') : t('arcade:questDice.actions.rollDice', 'ROLL DICE')}
          </Text>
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
  rollsText: {
    fontSize: 18,
    fontWeight: '600',
  },
  questBoard: {
    flex: 1,
    marginBottom: 20,
  },
  boardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  spacesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  questSpace: {
    width: '18%',
    aspectRatio: 1,
    borderWidth: 2,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  spaceIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  spaceName: {
    fontSize: 8,
    fontWeight: '500',
    textAlign: 'center',
  },
  diceContainer: {
    alignItems: 'center',
  },
  diceTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  diceArea: {
    alignItems: 'center',
    marginBottom: 20,
  },
  diceResults: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  dice: {
    width: 60,
    height: 60,
    backgroundColor: '#4a1c40',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  diceText: {
    fontSize: 32,
    color: 'white',
  },
  rollTotal: {
    fontSize: 16,
    fontWeight: '600',
  },
  rollButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  rollButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default QuestDiceGame;