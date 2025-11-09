import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface FamilyFortuneGameProps {
  onGameEnd?: (score: number) => void;
}

export const FamilyFortuneGame: React.FC<FamilyFortuneGameProps> = ({ onGameEnd }) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);

  const questions = [
    {
      question: "Name something you do every morning",
      answers: ["Brush teeth", "Shower", "Eat breakfast", "Check phone", "Get dressed"]
    },
    {
      question: "Name a popular family pet",
      answers: ["Dog", "Cat", "Fish", "Bird", "Hamster"]
    },
    {
      question: "Name something you find in a kitchen",
      answers: ["Refrigerator", "Stove", "Sink", "Microwave", "Dishes"]
    }
  ];

  const startGame = () => {
    setGameStarted(true);
    setScore(0);
    setCurrentQuestion(0);
  };

  const handleAnswer = (answer: string) => {
    const points = Math.floor(Math.random() * 50) + 10;
    setScore(prev => prev + points);
    
    Alert.alert(
      t('arcade:familyFortune.messages.greatAnswer', 'Great Answer!'),
      t('arcade:familyFortune.messages.answerWorth', '"{{answer}}" is worth {{points}} points!', { answer, points }),
      [{ text: t('arcade:familyFortune.messages.continue', 'Continue'), onPress: nextQuestion }]
    );
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      endGame();
    }
  };

  const endGame = () => {
    setGameStarted(false);
    onGameEnd?.(score);
    const message = score > 150 
      ? t('arcade:familyFortune.messages.excellent', 'Excellent!') 
      : score > 100 
        ? t('arcade:familyFortune.messages.goodJob', 'Good job!') 
        : t('arcade:familyFortune.messages.keepPlaying', 'Keep playing!');
    Alert.alert(
      t('arcade:familyFortune.messages.gameOver', 'Game Over!'),
      `${t('arcade:familyFortune.messages.finalScore', 'Final Score: {{score}} points', { score })}\n${message}`,
      [
        { text: t('arcade:familyFortune.messages.playAgain', 'Play Again'), onPress: startGame },
        { text: t('arcade:familyFortune.messages.exit', 'Exit') }
      ]
    );
  };

  if (!gameStarted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.welcomeContainer}>
          <Text style={[styles.gameTitle, { color: colors.text }]}>🎯 {t('arcade:familyFortune.title', 'Family Fortune')}</Text>
          <Text style={[styles.gameDescription, { color: colors.text }]}>
            {t('arcade:familyFortune.description', 'Answer survey questions and earn points for popular answers!')}
          </Text>
          <TouchableOpacity style={styles.startButton} onPress={startGame}>
            <Text style={styles.startButtonText}>{t('arcade:familyFortune.actions.startGame', 'Start Game')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const current = questions[currentQuestion];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.scoreText, { color: colors.text }]}>{t('arcade:familyFortune.stats.score', 'Score')}: {score}</Text>
        <Text style={[styles.questionNumber, { color: colors.text }]}>
          {t('arcade:familyFortune.stats.questionNumber', 'Question {{current}} of {{total}}', { 
            current: currentQuestion + 1, 
            total: questions.length 
          })}
        </Text>
      </View>

      <View style={styles.questionContainer}>
        <Text style={[styles.questionText, { color: colors.text }]}>
          {current.question}
        </Text>
      </View>

      <View style={styles.answersContainer}>
        {current.answers.map((answer, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.answerButton, { backgroundColor: colors.card }]}
            onPress={() => handleAnswer(answer)}
          >
            <Text style={[styles.answerText, { color: colors.text }]}>
              {index + 1}. {answer}
            </Text>
          </TouchableOpacity>
        ))}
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
    marginBottom: 30,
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
    marginBottom: 30,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '600',
  },
  questionNumber: {
    fontSize: 16,
    opacity: 0.7,
  },
  questionContainer: {
    backgroundColor: '#0f3460',
    padding: 20,
    borderRadius: 12,
    marginBottom: 30,
  },
  questionText: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    color: 'white',
  },
  answersContainer: {
    flex: 1,
  },
  answerButton: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  answerText: {
    fontSize: 16,
    fontWeight: '500',
  },
});

export default FamilyFortuneGame;