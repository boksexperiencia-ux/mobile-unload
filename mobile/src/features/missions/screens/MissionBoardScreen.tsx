import React, { useState, useEffect } from 'react';
import { View, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@/utils/navigation';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { Mission, setFilters } from '../store/missionSlice';
import { MissionGrid, CategoryTabs, MissionFilters } from '../components';

function MissionBoardScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  
  const { missions, categories, filters, isLoading } = useAppSelector(state => state.missions);
  
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Filter missions based on selected category and filters
  const filteredMissions = missions.filter((mission: Mission) => {
    // Category filter
    if (selectedCategory && mission.category !== selectedCategory) {
      return false;
    }
    
    // Difficulty filter
    if (filters.difficulty.length > 0 && !filters.difficulty.includes(mission.difficulty)) {
      return false;
    }
    
    // Status filter
    if (filters.status.length > 0 && !filters.status.includes(mission.status)) {
      return false;
    }
    
    // Category filter from filters
    if (filters.category.length > 0 && !filters.category.includes(mission.category)) {
      return false;
    }
    
    return true;
  });

  const handleMissionPress = (mission: Mission) => {
    (navigation as any).navigate('MissionDetail', { missionId: mission.id });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // TODO: Implement refresh logic
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleFilterChange = (filterType: string, values: string[]) => {
    dispatch(setFilters({ [filterType]: values }));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <CategoryTabs
        categories={categories}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
      />
      
      {showFilters && (
        <View style={styles.filtersContainer}>
          <MissionFilters
            selectedDifficulty={filters.difficulty}
            selectedCategory={filters.category}
            selectedStatus={filters.status}
            onDifficultyChange={(values) => handleFilterChange('difficulty', values)}
            onCategoryChange={(values) => handleFilterChange('category', values)}
            onStatusChange={(values) => handleFilterChange('status', values)}
            categories={categories}
          />
        </View>
      )}
      
      <MissionGrid
        missions={filteredMissions}
        onMissionPress={handleMissionPress}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
});
// Named export for backward compatibility
export { MissionBoardScreen };

// Default export for lazy loading
export default MissionBoardScreen;
