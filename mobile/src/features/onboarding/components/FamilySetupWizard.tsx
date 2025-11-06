import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { FamilySetupData, FamilyMemberSetup } from '../types/onboarding';
import { useI18n } from '@/i18n/hooks';

interface FamilySetupWizardProps {
  onComplete: (data: FamilySetupData) => void;
  onBack: () => void;
}

export const FamilySetupWizard: React.FC<FamilySetupWizardProps> = ({
  onComplete,
  onBack,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [currentStep, setCurrentStep] = useState(0);
  const [familyName, setFamilyName] = useState('');
  const [members, setMembers] = useState<FamilyMemberSetup[]>([
    {
      name: '',
      email: '',
      role: 'parent',
    },
  ]);

  const steps = [
    t('onboarding:familySetup.steps.familyName'),
    t('onboarding:familySetup.steps.addMembers'),
    t('onboarding:familySetup.steps.review'),
  ];

  const handleAddMember = () => {
    setMembers([
      ...members,
      {
        name: '',
        email: '',
        role: 'child',
      },
    ]);
  };

  const handleRemoveMember = (index: number) => {
    if (members.length > 1) {
      setMembers(members.filter((_, i) => i !== index));
    }
  };

  const handleMemberChange = (index: number, field: keyof FamilyMemberSetup, value: any) => {
    const updatedMembers = [...members];
    updatedMembers[index] = { ...updatedMembers[index], [field]: value };
    setMembers(updatedMembers);
  };

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 0:
        return familyName.trim().length > 0;
      case 1:
        return members.every(member => 
          member.name.trim().length > 0 && 
          member.email.trim().length > 0 &&
          member.email.includes('@')
        );
      case 2:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (!validateCurrentStep()) {
      Alert.alert(
        t('onboarding:familySetup.validation.incompleteTitle'),
        t('onboarding:familySetup.validation.incompleteMessage')
      );
      return;
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete setup
      const setupData: FamilySetupData = {
        familyName,
        members,
        preferences: {
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          currency: 'USD',
          language: 'en',
          theme: 'auto',
          notifications: {
            missions: true,
            budget: true,
            calendar: true,
            chat: true,
          },
          privacy: {
            shareLocation: false,
            shareActivity: true,
            allowInvitations: true,
          },
        },
      };
      onComplete(setupData);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      onBack();
    }
  };

  const renderProgressBar = () => (
    <View style={styles.progressContainer}>
      <View style={styles.progressBar}>
        {steps.map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressStep,
              {
                backgroundColor: index <= currentStep ? colors.primary : colors.border,
              },
            ]}
          />
        ))}
      </View>
      <Text style={[styles.progressText, { color: colors.textSecondary }]}>
        {t('onboarding:familySetup.progress.step', { current: currentStep + 1, total: steps.length })}
      </Text>
    </View>
  );

  const renderFamilyNameStep = () => (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>
        {t('onboarding:familySetup.familyName.title')}
      </Text>
      <Text style={[styles.stepDescription, { color: colors.textSecondary }]}>
        {t('onboarding:familySetup.familyName.description')}
      </Text>

      <TextInput
        style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
        placeholder={t('onboarding:familySetup.familyName.placeholder')}
        placeholderTextColor={colors.textSecondary}
        value={familyName}
        onChangeText={setFamilyName}
        autoCapitalize="words"
        autoFocus
      />

      <View style={styles.exampleContainer}>
        <Text style={[styles.exampleLabel, { color: colors.textSecondary }]}>
          {t('onboarding:familySetup.familyName.examplesLabel')}
        </Text>
        <Text style={[styles.exampleText, { color: colors.textSecondary }]}>
          {t('onboarding:familySetup.familyName.examplesText')}
        </Text>
      </View>
    </View>
  );

  const renderAddMembersStep = () => (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>
        {t('onboarding:familySetup.addMembers.title')}
      </Text>
      <Text style={[styles.stepDescription, { color: colors.textSecondary }]}>
        {t('onboarding:familySetup.addMembers.description')}
      </Text>

      <ScrollView style={styles.membersContainer} showsVerticalScrollIndicator={false}>
        {members.map((member, index) => (
          <View key={index} style={[styles.memberCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.memberHeader}>
              <Text style={[styles.memberTitle, { color: colors.text }]}>
                {t('onboarding:familySetup.addMembers.memberNumber', { number: index + 1 })}
              </Text>
              {members.length > 1 && (
                <TouchableOpacity
                  onPress={() => handleRemoveMember(index)}
                  style={styles.removeMemberButton}
                >
                  <Ionicons name="close-circle" size={20} color={colors.error} />
                </TouchableOpacity>
              )}
            </View>

            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
              placeholder={t('onboarding:familySetup.addMembers.namePlaceholder')}
              placeholderTextColor={colors.textSecondary}
              value={member.name}
              onChangeText={(value) => handleMemberChange(index, 'name', value)}
              autoCapitalize="words"
            />

            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
              placeholder={t('onboarding:familySetup.addMembers.emailPlaceholder')}
              placeholderTextColor={colors.textSecondary}
              value={member.email}
              onChangeText={(value) => handleMemberChange(index, 'email', value)}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <View style={styles.roleContainer}>
              <Text style={[styles.roleLabel, { color: colors.text }]}>{t('onboarding:familySetup.addMembers.roleLabel')}</Text>
              <View style={styles.roleButtons}>
                {(['parent', 'guardian', 'child'] as const).map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.roleButton,
                      {
                        backgroundColor: member.role === role ? colors.primary : colors.surface,
                        borderColor: member.role === role ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => handleMemberChange(index, 'role', role)}
                  >
                    <Text
                      style={[
                        styles.roleButtonText,
                        { color: member.role === role ? 'white' : colors.text },
                      ]}
                    >
                      {t(`onboarding:familySetup.addMembers.roles.${role}`)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.addMemberButton, { borderColor: colors.primary }]}
          onPress={handleAddMember}
        >
          <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
          <Text style={[styles.addMemberText, { color: colors.primary }]}>
            {t('onboarding:familySetup.addMembers.addButton')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  const renderReviewStep = () => (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>
        {t('onboarding:familySetup.review.title')}
      </Text>
      <Text style={[styles.stepDescription, { color: colors.textSecondary }]}>
        {t('onboarding:familySetup.review.description')}
      </Text>

      <View style={[styles.reviewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.reviewLabel, { color: colors.textSecondary }]}>
          {t('onboarding:familySetup.review.familyNameLabel')}
        </Text>
        <Text style={[styles.reviewValue, { color: colors.text }]}>
          {familyName}
        </Text>
      </View>

      <View style={[styles.reviewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.reviewLabel, { color: colors.textSecondary }]}>
          {t('onboarding:familySetup.review.membersLabel', { count: members.length })}
        </Text>
        {members.map((member, index) => (
          <View key={index} style={styles.reviewMember}>
            <View style={styles.reviewMemberInfo}>
              <Text style={[styles.reviewMemberName, { color: colors.text }]}>
                {member.name}
              </Text>
              <Text style={[styles.reviewMemberEmail, { color: colors.textSecondary }]}>
                {member.email}
              </Text>
            </View>
            <View style={[styles.roleBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.roleBadgeText, { color: colors.primary }]}>
                {member.role.toUpperCase()}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={[styles.invitationNote, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '30' }]}>
        <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
        <Text style={[styles.invitationNoteText, { color: colors.text }]}>
          {t('onboarding:familySetup.review.invitationNote')}
        </Text>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={handlePrevious} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {steps[currentStep]}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {renderProgressBar()}

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {currentStep === 0 && renderFamilyNameStep()}
        {currentStep === 1 && renderAddMembersStep()}
        {currentStep === 2 && renderReviewStep()}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[
            styles.nextButton,
            {
              backgroundColor: validateCurrentStep() ? colors.primary : colors.border,
            },
          ]}
          onPress={handleNext}
          disabled={!validateCurrentStep()}
        >
          <Text
            style={[
              styles.nextButtonText,
              { color: validateCurrentStep() ? 'white' : colors.textSecondary },
            ]}
          >
            {currentStep === steps.length - 1
              ? t('onboarding:familySetup.buttons.complete')
              : t('onboarding:familySetup.buttons.next')}
          </Text>
          <Ionicons
            name={currentStep === steps.length - 1 ? 'checkmark' : 'arrow-forward'}
            size={20}
            color={validateCurrentStep() ? 'white' : colors.textSecondary}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  progressBar: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  progressStep: {
    width: 60,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 2,
  },
  progressText: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
  },
  stepContent: {
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 32,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  exampleContainer: {
    marginTop: 16,
  },
  exampleLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  exampleText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  membersContainer: {
    flex: 1,
  },
  memberCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  memberTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  removeMemberButton: {
    padding: 4,
  },
  roleContainer: {
    marginTop: 8,
  },
  roleLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  roleButtons: {
    flexDirection: 'row',
  },
  roleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  roleButtonText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addMemberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    marginTop: 8,
  },
  addMemberText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  reviewCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  reviewLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  reviewValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  reviewMember: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.1)',
    marginTop: 8,
  },
  reviewMemberInfo: {
    flex: 1,
  },
  reviewMemberName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  reviewMemberEmail: {
    fontSize: 14,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  invitationNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  invitationNoteText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 12,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
});