import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface RecipeFormProps {
  onSubmit?: (recipe: any) => void;
  onCancel?: () => void;
}

export const RecipeForm: React.FC<RecipeFormProps> = ({ onSubmit, onCancel }) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [recipeName, setRecipeName] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [prepTime, setPrepTime] = useState('');
  const [cookTime, setCookTime] = useState('');

  const handleSubmit = () => {
    if (!recipeName.trim()) {
      Alert.alert(
        t('meals:recipeForm.errors.title', 'Error'),
        t('meals:recipeForm.errors.nameRequired', 'Please enter a recipe name')
      );
      return;
    }

    const recipe = {
      name: recipeName,
      description,
      ingredients: ingredients.split('\n').filter(i => i.trim()),
      instructions: instructions.split('\n').filter(i => i.trim()),
      prepTime: parseInt(prepTime) || 0,
      cookTime: parseInt(cookTime) || 0,
    };

    onSubmit?.(recipe);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('meals:recipeForm.title', 'Add New Recipe')}
        </Text>
      </View>
      
      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('meals:recipeForm.recipeName', 'Recipe Name *')}
          </Text>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text }]}
            value={recipeName}
            onChangeText={setRecipeName}
            placeholder={t('meals:recipeForm.recipeNamePlaceholder', 'Enter recipe name')}
            placeholderTextColor={colors.text + '80'}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('meals:recipeForm.description', 'Description')}
          </Text>
          <TextInput
            style={[styles.input, styles.textArea, { borderColor: colors.border, color: colors.text }]}
            value={description}
            onChangeText={setDescription}
            placeholder={t('meals:recipeForm.descriptionPlaceholder', 'Brief description of the recipe')}
            placeholderTextColor={colors.text + '80'}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.timeContainer}>
          <View style={styles.timeInput}>
            <Text style={[styles.label, { color: colors.text }]}>
              {t('meals:recipeForm.prepTime', 'Prep Time (min)')}
            </Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.text }]}
              value={prepTime}
              onChangeText={setPrepTime}
              placeholder={t('meals:recipeForm.prepTimePlaceholder', '30')}
              placeholderTextColor={colors.text + '80'}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.timeInput}>
            <Text style={[styles.label, { color: colors.text }]}>
              {t('meals:recipeForm.cookTime', 'Cook Time (min)')}
            </Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.text }]}
              value={cookTime}
              onChangeText={setCookTime}
              placeholder={t('meals:recipeForm.cookTimePlaceholder', '45')}
              placeholderTextColor={colors.text + '80'}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('meals:recipeForm.ingredients', 'Ingredients')}
          </Text>
          <TextInput
            style={[styles.input, styles.textArea, { borderColor: colors.border, color: colors.text }]}
            value={ingredients}
            onChangeText={setIngredients}
            placeholder={t('meals:recipeForm.ingredientsPlaceholder', 'Enter each ingredient on a new line')}
            placeholderTextColor={colors.text + '80'}
            multiline
            numberOfLines={6}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('meals:recipeForm.instructions', 'Instructions')}
          </Text>
          <TextInput
            style={[styles.input, styles.textArea, { borderColor: colors.border, color: colors.text }]}
            value={instructions}
            onChangeText={setInstructions}
            placeholder={t('meals:recipeForm.instructionsPlaceholder', 'Enter each step on a new line')}
            placeholderTextColor={colors.text + '80'}
            multiline
            numberOfLines={8}
          />
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.cancelButton]} 
            onPress={onCancel}
          >
            <Text style={styles.cancelButtonText}>
              {t('meals:recipeForm.cancel', 'Cancel')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, styles.submitButton]} 
            onPress={handleSubmit}
          >
            <Text style={styles.submitButtonText}>
              {t('meals:recipeForm.saveRecipe', 'Save Recipe')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  timeInput: {
    flex: 0.48,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  button: {
    flex: 0.48,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E5E7EB',
  },
  submitButton: {
    backgroundColor: '#8B5CF6',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RecipeForm;