import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { useI18n } from '../i18n/hooks';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { t } = useI18n();

  const handleViewRoutes = () => {
    navigation.navigate('Routes' as never);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('navigation:home.welcome', 'Welcome to NestQuest')}</Text>
      <Text style={styles.subtitle}>{t('navigation:home.subtitle', 'Your family gamification platform')}</Text>
      
      <TouchableOpacity style={styles.button} onPress={handleViewRoutes}>
        <Text style={styles.buttonText}>{t('navigation:home.viewAllRoutes', 'View All Routes')}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default HomeScreen;