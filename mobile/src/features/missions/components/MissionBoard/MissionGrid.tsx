import React from 'react';
import { View, StyleSheet, FlatList, RefreshControlProps } from 'react-native';
import { Mission } from '../../store/missionSlice';
import { MissionCard } from './MissionCard';

interface MissionGridProps {
  missions: Mission[];
  onMissionPress: (mission: Mission) => void;
  numColumns?: number;
  refreshControl?: React.ReactElement<RefreshControlProps>;
}

export function MissionGrid({ missions, onMissionPress, numColumns = 2, refreshControl }: MissionGridProps) {
  const renderMission = ({ item }: { item: Mission }) => (
    <View style={styles.missionContainer}>
      <MissionCard mission={item} onPress={() => onMissionPress(item)} />
    </View>
  );

  return (
    <FlatList
      data={missions}
      renderItem={renderMission}
      keyExtractor={(item) => item.id}
      numColumns={numColumns}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
      refreshControl={refreshControl}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  missionContainer: {
    flex: 1,
    marginBottom: 16,
    marginHorizontal: 4,
  },
});