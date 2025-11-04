import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Input } from '../../../../components/ui/Input';
import { Button } from '../../../../components/ui/Button';
import { Card, CardContent } from '../../../../components/ui/Card';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { DifficultySelector } from './DifficultySelector';
import { RewardCalculator } from './RewardCalculator';
import { CategoryPicker } from './CategoryPicker';

interface CreateMissionFormProps {
  onSubmit: (missionData: any) => void;
  onCancel: () => void;
  categories: string[];
}

export function CreateMissionForm({ onSubmit, onCancel, categories }: CreateMissionFormProps) {
  const { colors } = useTheme();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    category: categories[0] || 'Other',
    totalSteps: 1,
    dueDate: '',
    isCollaborative: false,
  });
  
  const [calculatedReward, setCalculatedReward] = useState({ xp: 50, tickets: 5 });

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Please enter a mission title');
      return;
    }
    
    if (!formData.description.trim()) {
      Alert.alert('Error', 'Please enter a mission description');
      return;
    }

    const missionData = {
      ...formData,
      reward: calculatedReward,
      progress: {
        currentStep: 0,
        totalSteps: formData.totalSteps,
        completedSteps: [],
        completedBy: {},
      },
      status: 'available',
      assignedTo: [],
      createdAt: new Date().toISOString(),
    };

    onSubmit(missionData);
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.formCard}>
        <CardContent style={styles.cardContent}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Create New Mission
          </Text>
          
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Basic Information
            </Text>

            <Input
              label="Mission Title"
              value={formData.title}
              onChangeText={(value) => updateFormData('title', value)}
              placeholder="Enter mission title..."
              containerStyle={styles.input}
            />

            <Input
              label="Description"
              value={formData.description}
              onChangeText={(value) => updateFormData('description', value)}
              placeholder="Describe what needs to be done..."
              multiline
              numberOfLines={4}
              containerStyle={styles.input}
              inputStyle={styles.textArea}
            />
          </View>
          
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Mission Settings
            </Text>
            
            <CategoryPicker
              categories={categories}
              selectedCategory={formData.category}
              onCategorySelect={(category) => updateFormData('category', category)}
            />
            
            <DifficultySelector
              selectedDifficulty={formData.difficulty}
              onDifficultySelect={(difficulty) => updateFormData('difficulty', difficulty)}
            />

            <Input
              label="Number of Steps"
              value={formData.totalSteps.toString()}
              onChangeText={(value) => updateFormData('totalSteps', parseInt(value) || 1)}
              keyboardType="numeric"
              placeholder="1"
              containerStyle={styles.input}
            />

            <Input
              label="Due Date (Optional)"
              value={formData.dueDate}
              onChangeText={(value) => updateFormData('dueDate', value)}
              placeholder="YYYY-MM-DD"
              containerStyle={styles.input}
            />
          </View>
          
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Rewards
            </Text>
            
            <RewardCalculator
              difficulty={formData.difficulty}
              totalSteps={formData.totalSteps}
              isCollaborative={formData.isCollaborative}
              onRewardCalculated={setCalculatedReward}
            />
          </View>
          
          <View style={styles.actions}>
            <Button
              title="Cancel"
              onPress={onCancel}
              variant="outline"
              style={styles.cancelButton}
            />
            <Button
              title="Create Mission"
              onPress={handleSubmit}
              style={styles.submitButton}
            />
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  formCard: {
    marginBottom: 20,
  },
  cardContent: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  textArea: {
    minHeight: 100,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
});
export default CreateMissionForm;
