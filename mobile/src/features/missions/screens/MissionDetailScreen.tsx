import React from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@/utils/navigation';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { updateMission, removeMission, updateMissionProgress } from '../store/missionSlice';
import { MissionHeader, ProgressTracker, RewardDisplay, ActionButtons } from '../components';

export function MissionDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  
  const { missionId } = route.params as { missionId: string };
  const mission = useAppSelector(state => 
    state.missions.missions.find((m: any) => m.id === missionId)
  );
  
  const currentUser = useAppSelector(state => state.family.members[0]); // Assuming first member is current user

  if (!mission) {
    Alert.alert('Error', 'Mission not found', [
      { text: 'OK', onPress: () => navigation.goBack() }
    ]);
    return null;
  }

  const handleStartMission = () => {
    const updatedMission = {
      ...mission,
      status: 'in_progress' as const,
      progress: {
        ...mission.progress,
        startedAt: new Date().toISOString(),
      },
    };
    dispatch(updateMission(updatedMission));
    Alert.alert('Success', 'Mission started! Good luck! 🚀');
  };

  const handleCompleteMission = () => {
    Alert.alert(
      'Complete Mission',
      'Are you sure you want to mark this mission as complete?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: () => {
            const updatedProgress = {
              ...mission.progress,
              currentStep: mission.progress.totalSteps,
              completedAt: new Date().toISOString(),
            };
            
            const updatedMission = {
              ...mission,
              status: 'completed' as const,
              progress: updatedProgress,
            };
            
            dispatch(updateMission(updatedMission));
            
            // TODO: Award XP and tickets to user
            Alert.alert(
              'Congratulations! 🎉',
              `Mission completed! You earned ${mission.reward.xp} XP and ${mission.reward.tickets} tickets!`
            );
          }
        }
      ]
    );
  };

  const handleEditMission = () => {
    (navigation as any).navigate('EditMission', { missionId: mission.id });
  };

  const handleDeleteMission = () => {
    dispatch(removeMission(mission.id));
    navigation.goBack();
    Alert.alert('Success', 'Mission deleted successfully');
  };

  const canEdit = mission.createdBy === currentUser?.id;
  const canDelete = mission.createdBy === currentUser?.id && mission.status === 'available';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <MissionHeader mission={mission} />
        
        <ProgressTracker 
          progress={mission.progress} 
          difficulty={mission.difficulty}
        />
        
        <RewardDisplay
          xp={mission.reward.xp}
          tickets={mission.reward.tickets}
          isCompleted={mission.status === 'completed'}
        />
        
        <ActionButtons
          mission={mission}
          onStart={handleStartMission}
          onComplete={handleCompleteMission}
          onEdit={handleEditMission}
          onDelete={handleDeleteMission}
          canEdit={canEdit}
          canDelete={canDelete}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
});
export default MissionDetailScreen;
