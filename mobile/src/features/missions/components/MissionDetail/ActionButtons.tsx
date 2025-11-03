import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button } from '../../../../components/ui/Button';
import { Mission } from '../../store/missionSlice';

interface ActionButtonsProps {
  mission: Mission;
  onStart: () => void;
  onComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export function ActionButtons({
  mission,
  onStart,
  onComplete,
  onEdit,
  onDelete,
  canEdit = false,
  canDelete = false,
}: ActionButtonsProps) {
  
  const handleDelete = () => {
    Alert.alert(
      'Delete Mission',
      'Are you sure you want to delete this mission? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onDelete },
      ]
    );
  };

  const getPrimaryAction = () => {
    switch (mission.status) {
      case 'available':
        return (
          <Button
            title="Start Mission"
            onPress={onStart}
            style={styles.primaryButton}
          />
        );
      case 'in_progress':
        return (
          <Button
            title="Mark Complete"
            onPress={onComplete}
            style={styles.primaryButton}
          />
        );
      case 'completed':
        return (
          <Button
            title="Completed ✓"
            onPress={() => {}}
            disabled
            style={[styles.primaryButton, styles.completedButton] as any}
          />
        );
      case 'expired':
        return (
          <Button
            title="Expired"
            onPress={() => {}}
            disabled
            style={[styles.primaryButton, styles.expiredButton] as any}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.primaryActions}>
        {getPrimaryAction()}
      </View>
      
      {(canEdit || canDelete) && (
        <View style={styles.secondaryActions}>
          {canEdit && (
            <Button
              title="Edit"
              onPress={onEdit}
              variant="outline"
              style={styles.secondaryButton}
            />
          )}
          {canDelete && (
            <Button
              title="Delete"
              onPress={handleDelete}
              variant="outline"
              style={[styles.secondaryButton, styles.deleteButton] as any}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  primaryActions: {
    width: '100%',
  },
  primaryButton: {
    width: '100%',
  },
  completedButton: {
    backgroundColor: '#10B981',
  },
  expiredButton: {
    backgroundColor: '#6B7280',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
  },
  deleteButton: {
    borderColor: '#EF4444',
  },
});