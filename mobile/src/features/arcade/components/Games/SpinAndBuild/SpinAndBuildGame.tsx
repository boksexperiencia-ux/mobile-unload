import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Alert } from 'react-native';
import { useTheme } from '../../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface SpinAndBuildGameProps {
  onGameEnd?: (score: number) => void;
}

export const SpinAndBuildGame: React.FC<SpinAndBuildGameProps> = ({ onGameEnd }) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [score, setScore] = useState(0);
  const [spins, setSpins] = useState(5);
  const [gameStarted, setGameStarted] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;

  const resources = [
    { name: 'Wood', icon: '🪵', points: 10 },
    { name: 'Stone', icon: '🪨', points: 15 },
    { name: 'Gold', icon: '🪙', points: 25 },
    { name: 'Diamond', icon: '💎', points: 50 },
    { name: 'Energy', icon: '⚡', points: 20 },
    { name: 'Magic', icon: '✨', points: 30 },
  ];

  const buildings = [
    { name: 'House', cost: 50, icon: '🏠' },
    { name: 'Castle', cost: 150, icon: '🏰' },
    { name: 'Tower', cost: 100, icon: '🗼' },
    { name: 'Bridge', cost: 75, icon: '🌉' },
  ];

  const [inventory, setInventory] = useState<{[key: string]: number}>({});
  const [built, setBuilt] = useState<string[]>([]);

  const startGame = () => {
    setGameStarted(true);
    setScore(0);
    setSpins(5);
    setInventory({});
    setBuilt([]);
  };

  const spinWheel = () => {
    if (spins <= 0 || isSpinning) return;

    setIsSpinning(true);
    setSpins(prev => prev - 1);

    // Animate spin
    Animated.timing(spinValue, {
      toValue: 1,
      duration: 2000,
      useNativeDriver: true,
    }).start(() => {
      // Reset animation
      spinValue.setValue(0);
      setIsSpinning(false);

      // Get random resource
      const randomResource = resources[Math.floor(Math.random() * resources.length)];
      const amount = Math.floor(Math.random() * 3) + 1;
      
      setInventory(prev => ({
        ...prev,
        [randomResource.name]: (prev[randomResource.name] || 0) + amount
      }));

      setScore(prev => prev + (randomResource.points * amount));

      Alert.alert(
        t('arcade:spinAndBuild.messages.spinResult', 'Spin Result!'),
        `${t('arcade:spinAndBuild.messages.gotResource', 'You got {{amount}}x {{icon}} {{name}}!', { 
          amount, 
          icon: randomResource.icon, 
          name: randomResource.name 
        })}\n${t('arcade:spinAndBuild.messages.pointsAdded', '+{{points}} points', { points: randomResource.points * amount })}`
      );

      if (spins - 1 <= 0) {
        endGame();
      }
    });
  };

  const buildStructure = (building: any) => {
    if (score < building.cost) {
      Alert.alert(
        t('arcade:spinAndBuild.messages.notEnoughResources', 'Not Enough Resources'), 
        t('arcade:spinAndBuild.messages.needPoints', 'You need {{cost}} points to build {{name}}', { 
          cost: building.cost, 
          name: building.name 
        })
      );
      return;
    }

    setScore(prev => prev - building.cost);
    setBuilt(prev => [...prev, building.name]);
    
    Alert.alert(
      t('arcade:spinAndBuild.messages.buildingComplete', 'Building Complete!'),
      t('arcade:spinAndBuild.messages.built', 'You built a {{icon}} {{name}}!', { 
        icon: building.icon, 
        name: building.name 
      })
    );
  };

  const endGame = () => {
    setGameStarted(false);
    const finalScore = score + (built.length * 25);
    onGameEnd?.(finalScore);
    
    const message = finalScore > 200 
      ? t('arcade:spinAndBuild.messages.masterBuilder', 'Master Builder!') 
      : finalScore > 100 
        ? t('arcade:spinAndBuild.messages.greatBuilder', 'Great Builder!') 
        : t('arcade:spinAndBuild.messages.keepBuilding', 'Keep Building!');
    
    Alert.alert(
      t('arcade:spinAndBuild.messages.gameOver', 'Game Over!'),
      `${t('arcade:spinAndBuild.messages.finalScore', 'Final Score: {{score}} points', { score: finalScore })}\n${t('arcade:spinAndBuild.messages.buildingsCount', 'Buildings: {{count}}', { count: built.length })}\n${message}`,
      [
        { text: t('arcade:spinAndBuild.messages.playAgain', 'Play Again'), onPress: startGame },
        { text: t('arcade:spinAndBuild.messages.exit', 'Exit') }
      ]
    );
  };

  if (!gameStarted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.welcomeContainer}>
          <Text style={[styles.gameTitle, { color: colors.text }]}>🎡 {t('arcade:spinAndBuild.title', 'Spin & Build')}</Text>
          <Text style={[styles.gameDescription, { color: colors.text }]}>
            {t('arcade:spinAndBuild.description', 'Spin the wheel to collect resources and build amazing structures!')}
          </Text>
          <TouchableOpacity style={styles.startButton} onPress={startGame}>
            <Text style={styles.startButtonText}>{t('arcade:spinAndBuild.actions.startGame', 'Start Game')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '1440deg'],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.scoreText, { color: colors.text }]}>{t('arcade:spinAndBuild.stats.score', 'Score')}: {score}</Text>
        <Text style={[styles.spinsText, { color: colors.text }]}>{t('arcade:spinAndBuild.stats.spins', 'Spins')}: {spins}</Text>
      </View>

      {/* Spin Wheel */}
      <View style={styles.wheelContainer}>
        <Animated.View style={[styles.wheel, { transform: [{ rotate: spin }] }]}>
          <Text style={styles.wheelText}>🎡</Text>
        </Animated.View>
        <TouchableOpacity 
          style={[styles.spinButton, { opacity: spins > 0 && !isSpinning ? 1 : 0.5 }]}
          onPress={spinWheel}
          disabled={spins <= 0 || isSpinning}
        >
          <Text style={styles.spinButtonText}>
            {isSpinning ? t('arcade:spinAndBuild.actions.spinning', 'Spinning...') : t('arcade:spinAndBuild.actions.spin', 'SPIN')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Inventory */}
      <View style={styles.inventoryContainer}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('arcade:spinAndBuild.sections.inventory', 'Inventory')}</Text>
        <View style={styles.inventoryGrid}>
          {Object.entries(inventory).map(([resource, amount]) => {
            const resourceData = resources.find(r => r.name === resource);
            return (
              <View key={resource} style={styles.inventoryItem}>
                <Text style={styles.inventoryIcon}>{resourceData?.icon}</Text>
                <Text style={[styles.inventoryAmount, { color: colors.text }]}>{amount}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Buildings */}
      <View style={styles.buildingsContainer}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('arcade:spinAndBuild.sections.buildings', 'Buildings ({{count}})', { count: built.length })}</Text>
        <View style={styles.buildingsGrid}>
          {buildings.map((building, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.buildingButton,
                { 
                  backgroundColor: score >= building.cost ? '#8B5CF6' : colors.card,
                  opacity: built.includes(building.name) ? 0.5 : 1
                }
              ]}
              onPress={() => buildStructure(building)}
              disabled={built.includes(building.name)}
            >
              <Text style={styles.buildingIcon}>{building.icon}</Text>
              <Text style={[styles.buildingName, { color: colors.text }]}>
                {building.name}
              </Text>
              <Text style={[styles.buildingCost, { color: colors.text }]}>
                {building.cost}pts
              </Text>
            </TouchableOpacity>
          ))}
        </View>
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
    marginBottom: 20,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '600',
  },
  spinsText: {
    fontSize: 18,
    fontWeight: '600',
  },
  wheelContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  wheel: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  wheelText: {
    fontSize: 60,
  },
  spinButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  spinButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  inventoryContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  inventoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  inventoryItem: {
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  inventoryIcon: {
    fontSize: 24,
  },
  inventoryAmount: {
    fontSize: 12,
    fontWeight: '600',
  },
  buildingsContainer: {
    flex: 1,
  },
  buildingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  buildingButton: {
    width: '48%',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  buildingIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  buildingName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  buildingCost: {
    fontSize: 12,
    opacity: 0.7,
  },
});

export default SpinAndBuildGame;