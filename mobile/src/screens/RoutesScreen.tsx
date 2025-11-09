import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { useI18n } from '../i18n/hooks';

const RoutesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { t } = useI18n();

  const routes = [
    { name: 'Home', description: t('navigation:routes.descriptions.home', 'Main dashboard screen') },
    { name: 'Profile', description: t('navigation:routes.descriptions.profile', 'User profile information') },
    { name: 'Achievements', description: t('navigation:routes.descriptions.achievements', 'User accomplishments and badges') },
    { name: 'Settings', description: t('navigation:routes.descriptions.settings', 'App configuration and preferences') },
    { name: 'Routes', description: t('navigation:routes.descriptions.routes', 'This screen - shows all available routes') },
  ];

  const handleRoutePress = (routeName: string) => {
    if (routeName !== 'Routes') {
      navigation.navigate(routeName as never);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('navigation:routes.title', 'Available Routes')}</Text>
        <Text style={styles.subtitle}>{t('navigation:routes.subtitle', 'Tap any route to navigate')}</Text>
      </View>

      <View style={styles.routesList}>
        {routes.map((route, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.routeItem,
              route.name === 'Routes' && styles.currentRoute
            ]}
            onPress={() => handleRoutePress(route.name)}
            disabled={route.name === 'Routes'}
          >
            <View style={styles.routeHeader}>
              <Text style={[
                styles.routeName,
                route.name === 'Routes' && styles.currentRouteName
              ]}>
                {route.name}
              </Text>
              {route.name === 'Routes' && (
                <Text style={styles.currentLabel}>{t('navigation:routes.currentLabel', 'CURRENT')}</Text>
              )}
            </View>
            <Text style={styles.routeDescription}>{route.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {t('navigation:routes.footer.totalRoutes', 'Total Routes: {{count}}', { count: routes.length })}
        </Text>
        <Text style={styles.footerSubtext}>
          {t('navigation:routes.footer.builtWith', 'Built with React Navigation')}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  routesList: {
    padding: 15,
  },
  routeItem: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  currentRoute: {
    backgroundColor: '#f0f9ff',
    borderWidth: 2,
    borderColor: '#8B5CF6',
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  routeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  currentRouteName: {
    color: '#8B5CF6',
  },
  currentLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#8B5CF6',
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  routeDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    marginTop: 20,
  },
  footerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#666',
  },
});

export default RoutesScreen;