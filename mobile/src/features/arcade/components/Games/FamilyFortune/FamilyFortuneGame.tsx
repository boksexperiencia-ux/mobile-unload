import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../../../../app/contexts/ThemeContext';

interface FamilyFortuneGameProps {
  onGameEnd?: (score: number) => void;
}

export const FamilyFortuneGame: React.FC<FamilyFortuneGameProps> = ({ onGameEnd }) => {
  const { colors } = useTheme();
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
      'Great Answer!',
      `"${answer}" is worth ${points} points!`,
      [{ text: 'Continue', onPress: nextQuestion }]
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
    Alert.alert(
      'Game Over!',
      `Final Score: ${score} points\n${score > 150 ? 'Excellent!' : score > 100 ? 'Good job!' : 'Keep playing!'}`,
      [
        { text: 'Play Again', onPress: startGame },
        { text: 'Exit' }
      ]
    );
  };

  if (!gameStarted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.welcomeContainer}>
          <Text style={[styles.gameTitle, { color: colors.text }]}>🎯 Family Fortune</Text>
          <Text style={[styles.gameDescription, { color: colors.text }]}>
            Answer survey questions and earn points for popular answers!
          </Text>
          <TouchableOpacity style={styles.startButton} onPress={startGame}>
            <Text style={styles.startButtonText}>Start Game</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const current = questions[currentQuestion];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.scoreText, { color: colors.text }]}>Score: {score}</Text>
        <Text style={[styles.questionNumber, { color: colors.text }]}>
          Question {currentQuestion + 1} of {questions.length}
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