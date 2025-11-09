import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface MapLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  type: 'home' | 'work' | 'school' | 'store' | 'other';
}

interface MapViewProps {
  locations?: MapLocation[];
  onLocationPress?: (location: MapLocation) => void;
  showUserLocation?: boolean;
  title?: string;
}

export const MapView: React.FC<MapViewProps> = ({
  locations = [
    { id: '1', name: 'Home', latitude: 37.7749, longitude: -122.4194, type: 'home' },
    { id: '2', name: 'School', latitude: 37.7849, longitude: -122.4094, type: 'school' },
    { id: '3', name: 'Grocery Store', latitude: 37.7649, longitude: -122.4294, type: 'store' },
  ],
  onLocationPress,
  showUserLocation = true,
  title
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);
  
  const defaultTitle = t('common:pickers.map.title', 'Family Map');

  const getLocationIcon = (type: string) => {
    switch (type) {
      case 'home': return '🏠';
      case 'work': return '🏢';
      case 'school': return '🏫';
      case 'store': return '🏪';
      default: return '📍';
    }
  };

  const getLocationColor = (type: string) => {
    switch (type) {
      case 'home': return '#10B981';
      case 'work': return '#3B82F6';
      case 'school': return '#F59E0B';
      case 'store': return '#EF4444';
      default: return '#8B5CF6';
    }
  };

  const handleLocationPress = (location: MapLocation) => {
    setSelectedLocation(location);
    if (onLocationPress) {
      onLocationPress(location);
    } else {
      Alert.alert(
        location.name,
        `Location: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}\nType: ${location.type}`,
        [
          { text: 'Get Directions', onPress: () => Alert.alert('Directions', 'Navigation integration coming soon') },
          { text: 'Close' }
        ]
      );
    }
  };

  const handleMapPress = () => {
    Alert.alert(
      'Map Integration',
      'This component is ready for integration with:\n• react-native-maps\n• Google Maps\n• Apple Maps\n• Mapbox',
      [
        { text: 'Learn More', onPress: () => Alert.alert('Integration', 'Check the documentation for map library setup') },
        { text: 'OK' }
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {title || defaultTitle}
      </Text>
      
      {/* Map Area */}
      <TouchableOpacity 
        style={[styles.mapContainer, { backgroundColor: colors.background }]}
        onPress={handleMapPress}
        activeOpacity={0.8}
      >
        {/* Mock Map Background */}
        <View style={styles.mapBackground}>
          <Text style={styles.mapPlaceholder}>🗺️</Text>
          <Text style={[styles.mapText, { color: colors.text }]}>
            {t('common:pickers.map.interactiveMap', 'Interactive Map')}
          </Text>
          <Text style={[styles.mapSubtext, { color: colors.text }]}>
            {t('common:pickers.map.tapToIntegrate', 'Tap to integrate with map library')}
          </Text>
        </View>

        {/* Location Markers */}
        {locations.map((location, index) => (
          <TouchableOpacity
            key={location.id}
            style={[
              styles.marker,
              {
                backgroundColor: getLocationColor(location.type),
                left: `${20 + (index * 25)}%`,
                top: `${30 + (index * 15)}%`,
              }
            ]}
            onPress={() => handleLocationPress(location)}
          >
            <Text style={styles.markerIcon}>
              {getLocationIcon(location.type)}
            </Text>
          </TouchableOpacity>
        ))}

        {/* User Location */}
        {showUserLocation && (
          <View style={[styles.userMarker, { right: '30%', bottom: '40%' }]}>
            <Text style={styles.userIcon}>👤</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Location List */}
      <View style={styles.locationsList}>
        <Text style={[styles.locationsTitle, { color: colors.text }]}>
          {t('common:pickers.map.savedLocations', 'Saved Locations')}
        </Text>
        {locations.map((location) => (
          <TouchableOpacity
            key={location.id}
            style={[
              styles.locationItem,
              {
                backgroundColor: selectedLocation?.id === location.id ? 
                  'rgba(139, 92, 246, 0.1)' : 'transparent'
              }
            ]}
            onPress={() => handleLocationPress(location)}
          >
            <Text style={styles.locationIcon}>
              {getLocationIcon(location.type)}
            </Text>
            <View style={styles.locationInfo}>
              <Text style={[styles.locationName, { color: colors.text }]}>
                {location.name}
              </Text>
              <Text style={[styles.locationCoords, { color: colors.text }]}>
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </Text>
            </View>
            <View style={[
              styles.locationTypeIndicator,
              { backgroundColor: getLocationColor(location.type) }
            ]} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Map Controls */}
      <View style={styles.controls}>
        <TouchableOpacity 
          style={[styles.controlButton, { backgroundColor: colors.background }]}
          onPress={() => Alert.alert('Center Map', 'Centering on user location...')}
        >
          <Text style={styles.controlButtonText}>📍</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.controlButton, { backgroundColor: colors.background }]}
          onPress={() => Alert.alert('Add Location', 'Add new location functionality coming soon')}
        >
          <Text style={styles.controlButtonText}>➕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    height: 400,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  mapContainer: {
    flex: 1,
    borderRadius: 8,
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 12,
  },
  mapBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
  },
  mapPlaceholder: {
    fontSize: 48,
    marginBottom: 8,
  },
  mapText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  mapSubtext: {
    fontSize: 12,
    opacity: 0.7,
    textAlign: 'center',
  },
  marker: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  markerIcon: {
    fontSize: 16,
  },
  userMarker: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  userIcon: {
    fontSize: 12,
  },
  locationsList: {
    maxHeight: 120,
  },
  locationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginBottom: 4,
  },
  locationIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  locationCoords: {
    fontSize: 10,
    opacity: 0.7,
    fontFamily: 'monospace',
  },
  locationTypeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 8,
  },
  controlButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  controlButtonText: {
    fontSize: 16,
  },
});

export default MapView;