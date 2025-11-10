/**
 * EditableField Component
 *
 * Text field with inline editing, auto-save, and validation
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface EditableFieldProps {
  label: string;
  value: string;
  onSave: (value: string) => Promise<void>;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
  validate?: (value: string) => string | null; // Returns error message or null
  autoSave?: boolean; // Auto-save after delay
  autoSaveDelay?: number; // Delay in ms
  required?: boolean;
  mode?: 'pro' | 'play';
  editable?: boolean;
  style?: ViewStyle;
  inputProps?: Partial<TextInputProps>;
}

export const EditableField: React.FC<EditableFieldProps> = ({
  label,
  value: initialValue,
  onSave,
  placeholder,
  multiline = false,
  maxLength,
  validate,
  autoSave = true,
  autoSaveDelay = 3000,
  required = false,
  mode = 'play',
  editable = true,
  style,
  inputProps,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const autoSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hasChanges = value !== initialValue;
  const isPro = mode === 'pro';

  // Update local value when prop changes
  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  // Handle auto-save
  useEffect(() => {
    if (!autoSave || !hasChanges || !isEditing) return;

    // Clear existing timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // Set new timeout for auto-save
    autoSaveTimeoutRef.current = setTimeout(() => {
      handleSave();
    }, autoSaveDelay);

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [value, hasChanges, isEditing, autoSave, autoSaveDelay]);

  const handleSave = async () => {
    // Validate
    if (required && !value.trim()) {
      setError('This field is required');
      return;
    }

    if (validate) {
      const validationError = validate(value);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setError(null);
    setIsSaving(true);

    try {
      await onSave(value);
      setIsEditing(false);
      setSaveSuccess(true);

      // Clear success indicator after 2s
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setValue(initialValue);
    setError(null);
    setIsEditing(false);
  };

  const handleEdit = () => {
    if (editable) {
      setIsEditing(true);
    }
  };

  const renderStatusIcon = () => {
    if (isSaving) {
      return <ActivityIndicator size="small" color="#8B5CF6" />;
    }

    if (saveSuccess) {
      return <Ionicons name="checkmark-circle" size={20} color="#10B981" />;
    }

    if (error) {
      return <Ionicons name="alert-circle" size={20} color="#EF4444" />;
    }

    if (isEditing && !autoSave) {
      return (
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={handleSave} style={styles.actionButton}>
            <Ionicons name="checkmark" size={20} color="#10B981" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleCancel} style={styles.actionButton}>
            <Ionicons name="close" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      );
    }

    if (editable && !isEditing) {
      return (
        <TouchableOpacity onPress={handleEdit}>
          <Ionicons name="pencil" size={18} color="#9CA3AF" />
        </TouchableOpacity>
      );
    }

    return null;
  };

  return (
    <View style={[styles.container, style]}>
      {/* Label */}
      <View style={styles.labelContainer}>
        <Text style={[styles.label, isPro ? styles.labelPro : styles.labelPlay]}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
        {renderStatusIcon()}
      </View>

      {/* Input or Display */}
      {isEditing ? (
        <TextInput
          style={[
            styles.input,
            isPro ? styles.inputPro : styles.inputPlay,
            multiline && styles.inputMultiline,
            error && styles.inputError,
          ]}
          value={value}
          onChangeText={setValue}
          placeholder={placeholder}
          multiline={multiline}
          maxLength={maxLength}
          autoFocus
          {...inputProps}
        />
      ) : (
        <TouchableOpacity onPress={handleEdit} disabled={!editable}>
          <Text
            style={[
              styles.displayValue,
              isPro ? styles.displayValuePro : styles.displayValuePlay,
              !value && styles.placeholder,
            ]}
          >
            {value || placeholder || 'Tap to edit'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Character count */}
      {maxLength && isEditing && (
        <Text style={styles.characterCount}>
          {value.length} / {maxLength}
        </Text>
      )}

      {/* Error message */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Auto-save indicator */}
      {autoSave && isEditing && hasChanges && !isSaving && !error && (
        <Text style={styles.autoSaveHint}>Saving...</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontWeight: '600',
    color: '#1F2937',
  },
  labelPro: {
    fontSize: 13,
  },
  labelPlay: {
    fontSize: 14,
  },
  required: {
    color: '#EF4444',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
  },
  inputPro: {
    borderRadius: 6,
    padding: 10,
    fontSize: 14,
  },
  inputPlay: {
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  displayValue: {
    color: '#1F2937',
    lineHeight: 20,
  },
  displayValuePro: {
    fontSize: 14,
  },
  displayValuePlay: {
    fontSize: 15,
  },
  placeholder: {
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  characterCount: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
    marginTop: 4,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  autoSaveHint: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
});
