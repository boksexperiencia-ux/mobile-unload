import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button } from '../../../../components/ui/Button';
import { useI18n } from '@/i18n/hooks';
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
  const { t } = useI18n();

  const handleDelete = () => {
    Alert.alert(
      t('missions:components.actionButtons.deleteMission'),
      t('missions:components.actionButtons.deleteConfirmation'),
      [
        { text: t('missions:components.actionButtons.cancel'), style: 'cancel' },
        { text: t('missions:components.actionButtons.delete'), style: 'destructive', onPress: onDelete },
      ]
    );
  };

  const getPrimaryAction = () => {
    switch (mission.status) {
      case 'available':
        return (
          <Button
            title={t('missions:components.actionButtons.startMission')}
            onPress={onStart}
            style={styles.primaryButton}
          />
        );
      case 'in_progress':
        return (
          <Button
            title={t('missions:components.actionButtons.markComplete')}
            onPress={onComplete}
            style={styles.primaryButton}
          />
        );
      case 'completed':
        return (
          <Button
            title={t('missions:components.actionButtons.completed')}
            onPress={() => {}}
            disabled
            style={[styles.primaryButton, styles.completedButton] as any}
          />
        );
      case 'expired':
        return (
          <Button
            title={t('missions:components.actionButtons.expired')}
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
              title={t('missions:components.actionButtons.edit')}
              onPress={onEdit}
              variant="outline"
              style={styles.secondaryButton}
            />
          )}
          {canDelete && (
            <Button
              title={t('missions:components.actionButtons.delete')}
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