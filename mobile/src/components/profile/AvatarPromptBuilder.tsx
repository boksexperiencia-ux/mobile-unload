import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Button,
  Icon,
  Input,
  Select,
  CheckIcon,
  FormControl,
  TextArea,
  Badge,
  Pressable,
  useToast,
  Modal,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import type { AvatarPromptTemplate, AvatarGenerationParams } from '@/types/avatar';

interface AvatarPromptBuilderProps {
  templates?: AvatarPromptTemplate[];
  onGenerate?: (params: AvatarGenerationParams) => void;
  onSaveTemplate?: (template: AvatarPromptTemplate) => void;
  mode?: 'pro' | 'play';
  isGenerating?: boolean;
}

/**
 * AvatarPromptBuilder Component
 *
 * Interactive UI for building AI avatar generation prompts.
 * Provides templates, customization options, and preview.
 *
 * Features:
 * - Template library with categories
 * - Variable inputs for template placeholders
 * - Style selector (realistic, cartoon, anime, pixel)
 * - Color scheme picker
 * - Mood/emotion selector
 * - Prompt preview with real-time updates
 * - Advanced settings (steps, guidance, seed)
 * - Save custom templates
 * - Example images
 * - Pro/Play mode styling
 * - Full i18n support
 */
export function AvatarPromptBuilder({
  templates = [],
  onGenerate,
  onSaveTemplate,
  mode = 'pro',
  isGenerating = false,
}: AvatarPromptBuilderProps) {
  const { t } = useI18n();
  const toast = useToast();

  const [selectedTemplate, setSelectedTemplate] = useState<AvatarPromptTemplate | null>(null);
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [style, setStyle] = useState<string>('cartoon');
  const [colorScheme, setColorScheme] = useState<string[]>([]);
  const [mood, setMood] = useState<string>('happy');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [advancedSettings, setAdvancedSettings] = useState({
    width: 512,
    height: 512,
    steps: 30,
    guidanceScale: 7.5,
  });
  const [showSaveModal, setShowSaveModal] = useState(false);

  /**
   * Available color options
   */
  const colorOptions = [
    { name: 'blue', hex: '#3B82F6' },
    { name: 'purple', hex: '#8B5CF6' },
    { name: 'pink', hex: '#EC4899' },
    { name: 'red', hex: '#EF4444' },
    { name: 'orange', hex: '#F97316' },
    { name: 'yellow', hex: '#EAB308' },
    { name: 'green', hex: '#10B981' },
    { name: 'teal', hex: '#14B8A6' },
  ];

  /**
   * Initialize variables when template changes
   */
  useEffect(() => {
    if (selectedTemplate) {
      const initialVars: Record<string, string> = {};
      selectedTemplate.variables.forEach((v) => {
        initialVars[v.name] = v.defaultValue || '';
      });
      setVariables(initialVars);
    }
  }, [selectedTemplate]);

  /**
   * Build final prompt from template and variables
   */
  const buildPrompt = (): string => {
    if (customPrompt) {
      return customPrompt;
    }

    if (!selectedTemplate) {
      return '';
    }

    let prompt = selectedTemplate.promptTemplate;

    // Replace variables
    Object.entries(variables).forEach(([key, value]) => {
      prompt = prompt.replace(new RegExp(`{{${key}}}`, 'g'), value);
    });

    // Add style modifier
    if (style) {
      prompt += `, ${style} style`;
    }

    // Add color scheme
    if (colorScheme.length > 0) {
      prompt += `, ${colorScheme.join(' and ')} colors`;
    }

    // Add mood
    if (mood) {
      prompt += `, ${mood} mood`;
    }

    return prompt;
  };

  /**
   * Handle generate avatar
   */
  const handleGenerate = () => {
    const finalPrompt = buildPrompt();

    if (!finalPrompt.trim()) {
      toast.show({
        title: t('profile:aiAvatar.emptyPrompt', 'Empty Prompt'),
        description: t(
          'profile:aiAvatar.emptyPromptDescription',
          'Please create a prompt first'
        ),
        status: 'warning',
      });
      return;
    }

    const params: AvatarGenerationParams = {
      basePrompt: finalPrompt,
      style,
      colorScheme,
      mood,
      ...advancedSettings,
    };

    onGenerate?.(params);
  };

  /**
   * Handle save template
   */
  const handleSaveTemplate = () => {
    const finalPrompt = buildPrompt();

    if (!finalPrompt.trim()) {
      toast.show({
        title: t('profile:aiAvatar.emptyPrompt', 'Empty Prompt'),
        status: 'warning',
      });
      return;
    }

    // TODO: Show modal to collect template details
    setShowSaveModal(true);
  };

  /**
   * Toggle color in scheme
   */
  const toggleColor = (colorName: string) => {
    if (colorScheme.includes(colorName)) {
      setColorScheme(colorScheme.filter((c) => c !== colorName));
    } else {
      setColorScheme([...colorScheme, colorName]);
    }
  };

  /**
   * Render template selector
   */
  const renderTemplateSelector = () => (
    <FormControl>
      <FormControl.Label>
        {t('profile:aiAvatar.template', 'Template')}
      </FormControl.Label>
      <Select
        selectedValue={selectedTemplate?.id || ''}
        onValueChange={(value) => {
          const template = templates.find((t) => t.id === value);
          setSelectedTemplate(template || null);
          setCustomPrompt('');
        }}
        _selectedItem={{
          bg: 'primary.100',
          endIcon: <CheckIcon size="5" />,
        }}
        placeholder={t('profile:aiAvatar.selectTemplate', 'Select a template')}
      >
        {templates.map((template) => (
          <Select.Item
            key={template.id}
            label={template.name}
            value={template.id}
          />
        ))}
      </Select>
      {selectedTemplate && (
        <FormControl.HelperText>
          {selectedTemplate.description}
        </FormControl.HelperText>
      )}
    </FormControl>
  );

  /**
   * Render variable inputs
   */
  const renderVariables = () => {
    if (!selectedTemplate || selectedTemplate.variables.length === 0) {
      return null;
    }

    return (
      <VStack space={3}>
        <Text fontWeight="600" fontSize="md">
          {t('profile:aiAvatar.customization', 'Customization')}
        </Text>
        {selectedTemplate.variables.map((variable) => (
          <FormControl key={variable.name}>
            <FormControl.Label>{variable.description}</FormControl.Label>
            {variable.options ? (
              <Select
                selectedValue={variables[variable.name] || ''}
                onValueChange={(value) =>
                  setVariables({ ...variables, [variable.name]: value })
                }
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <CheckIcon size="5" />,
                }}
              >
                {variable.options.map((option) => (
                  <Select.Item key={option} label={option} value={option} />
                ))}
              </Select>
            ) : (
              <Input
                value={variables[variable.name] || ''}
                onChangeText={(value) =>
                  setVariables({ ...variables, [variable.name]: value })
                }
                placeholder={variable.defaultValue}
              />
            )}
          </FormControl>
        ))}
      </VStack>
    );
  };

  /**
   * Render style selector
   */
  const renderStyleSelector = () => (
    <FormControl>
      <FormControl.Label>
        {t('profile:aiAvatar.style', 'Art Style')}
      </FormControl.Label>
      <HStack space={2} flexWrap="wrap">
        {['realistic', 'cartoon', 'anime', 'pixel', 'watercolor', 'oil-painting'].map(
          (styleOption) => (
            <Pressable
              key={styleOption}
              onPress={() => setStyle(styleOption)}
              mb={2}
            >
              <Badge
                colorScheme={style === styleOption ? 'primary' : 'gray'}
                variant={style === styleOption ? 'solid' : 'outline'}
                px={3}
                py={2}
                borderRadius={8}
              >
                {t(`profile:aiAvatar.styles.${styleOption}`, styleOption)}
              </Badge>
            </Pressable>
          )
        )}
      </HStack>
    </FormControl>
  );

  /**
   * Render color picker
   */
  const renderColorPicker = () => (
    <FormControl>
      <FormControl.Label>
        {t('profile:aiAvatar.colors', 'Color Scheme')}
      </FormControl.Label>
      <HStack space={2} flexWrap="wrap">
        {colorOptions.map((color) => (
          <Pressable
            key={color.name}
            onPress={() => toggleColor(color.name)}
            mb={2}
          >
            <Box
              w="50px"
              h="50px"
              borderRadius="full"
              bg={color.hex}
              borderWidth={3}
              borderColor={
                colorScheme.includes(color.name) ? 'primary.500' : 'transparent'
              }
              alignItems="center"
              justifyContent="center"
            >
              {colorScheme.includes(color.name) && (
                <Icon as={MaterialIcons} name="check" size="md" color="white" />
              )}
            </Box>
          </Pressable>
        ))}
      </HStack>
      <FormControl.HelperText>
        {t('profile:aiAvatar.selectMultiple', 'Select one or more colors')}
      </FormControl.HelperText>
    </FormControl>
  );

  /**
   * Render mood selector
   */
  const renderMoodSelector = () => (
    <FormControl>
      <FormControl.Label>
        {t('profile:aiAvatar.mood', 'Mood')}
      </FormControl.Label>
      <Select
        selectedValue={mood}
        onValueChange={setMood}
        _selectedItem={{
          bg: 'primary.100',
          endIcon: <CheckIcon size="5" />,
        }}
      >
        {['happy', 'serious', 'playful', 'mysterious', 'heroic', 'peaceful'].map(
          (moodOption) => (
            <Select.Item
              key={moodOption}
              label={t(`profile:aiAvatar.moods.${moodOption}`, moodOption)}
              value={moodOption}
            />
          )
        )}
      </Select>
    </FormControl>
  );

  /**
   * Render custom prompt
   */
  const renderCustomPrompt = () => (
    <FormControl>
      <FormControl.Label>
        {t('profile:aiAvatar.customPrompt', 'Custom Prompt')}
      </FormControl.Label>
      <TextArea
        value={customPrompt}
        onChangeText={(text) => {
          setCustomPrompt(text);
          setSelectedTemplate(null);
        }}
        placeholder={t(
          'profile:aiAvatar.customPromptPlaceholder',
          'Describe your avatar...'
        )}
        h={100}
        autoCompleteType={undefined}
      />
      <FormControl.HelperText>
        {t(
          'profile:aiAvatar.customPromptHelp',
          'Or write your own description from scratch'
        )}
      </FormControl.HelperText>
    </FormControl>
  );

  /**
   * Render prompt preview
   */
  const renderPromptPreview = () => {
    const finalPrompt = buildPrompt();

    if (!finalPrompt) {
      return null;
    }

    return (
      <Box bg="gray.50" p={4} borderRadius={8}>
        <VStack space={2}>
          <Text fontWeight="600" fontSize="md">
            {t('profile:aiAvatar.preview', 'Prompt Preview')}
          </Text>
          <Text fontSize="sm" color="gray.700">
            {finalPrompt}
          </Text>
          <Text fontSize="xs" color="gray.500">
            {finalPrompt.length} {t('profile:aiAvatar.characters', 'characters')}
          </Text>
        </VStack>
      </Box>
    );
  };

  /**
   * Render advanced settings
   */
  const renderAdvancedSettings = () => {
    if (!showAdvanced) {
      return (
        <Button
          variant="ghost"
          colorScheme="gray"
          onPress={() => setShowAdvanced(true)}
          leftIcon={<Icon as={MaterialIcons} name="tune" />}
        >
          {t('profile:aiAvatar.advancedSettings', 'Advanced Settings')}
        </Button>
      );
    }

    return (
      <VStack space={3} bg="gray.50" p={4} borderRadius={8}>
        <HStack justifyContent="space-between" alignItems="center">
          <Text fontWeight="600" fontSize="md">
            {t('profile:aiAvatar.advancedSettings', 'Advanced Settings')}
          </Text>
          <Pressable onPress={() => setShowAdvanced(false)}>
            <Icon as={MaterialIcons} name="close" size="sm" color="gray.600" />
          </Pressable>
        </HStack>

        <FormControl>
          <FormControl.Label>{t('profile:aiAvatar.dimensions', 'Dimensions')}</FormControl.Label>
          <HStack space={2}>
            <Input
              flex={1}
              keyboardType="numeric"
              value={String(advancedSettings.width)}
              onChangeText={(value) =>
                setAdvancedSettings({
                  ...advancedSettings,
                  width: parseInt(value) || 512,
                })
              }
              placeholder="Width"
            />
            <Text alignSelf="center">×</Text>
            <Input
              flex={1}
              keyboardType="numeric"
              value={String(advancedSettings.height)}
              onChangeText={(value) =>
                setAdvancedSettings({
                  ...advancedSettings,
                  height: parseInt(value) || 512,
                })
              }
              placeholder="Height"
            />
          </HStack>
        </FormControl>

        <FormControl>
          <FormControl.Label>
            {t('profile:aiAvatar.steps', 'Generation Steps')}: {advancedSettings.steps}
          </FormControl.Label>
          <Text fontSize="xs" color="gray.600">
            {t('profile:aiAvatar.stepsHelp', 'Higher = better quality, slower')}
          </Text>
        </FormControl>

        <FormControl>
          <FormControl.Label>
            {t('profile:aiAvatar.guidance', 'Guidance Scale')}: {advancedSettings.guidanceScale}
          </FormControl.Label>
          <Text fontSize="xs" color="gray.600">
            {t('profile:aiAvatar.guidanceHelp', 'How closely to follow the prompt')}
          </Text>
        </FormControl>
      </VStack>
    );
  };

  return (
    <Box
      bg="white"
      borderRadius={mode === 'play' ? 16 : 8}
      p={mode === 'play' ? 5 : 4}
      shadow={1}
    >
      <ScrollView>
        <VStack space={4}>
          {/* Header */}
          <VStack space={1}>
            <Text
              fontSize={mode === 'play' ? 'xl' : 'lg'}
              fontWeight="bold"
              color="gray.800"
            >
              {t('profile:aiAvatar.title', 'AI Avatar Generator')}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {t('profile:aiAvatar.description', 'Create a unique AI-generated avatar')}
            </Text>
          </VStack>

          {/* Template selector */}
          {renderTemplateSelector()}

          {/* Variable inputs */}
          {renderVariables()}

          {/* Style selector */}
          {renderStyleSelector()}

          {/* Color picker */}
          {renderColorPicker()}

          {/* Mood selector */}
          {renderMoodSelector()}

          {/* Custom prompt */}
          {renderCustomPrompt()}

          {/* Preview */}
          {renderPromptPreview()}

          {/* Advanced settings */}
          {renderAdvancedSettings()}

          {/* Actions */}
          <HStack space={2}>
            <Button
              flex={1}
              variant="outline"
              colorScheme="gray"
              onPress={handleSaveTemplate}
              leftIcon={<Icon as={MaterialIcons} name="save" />}
            >
              {t('profile:aiAvatar.saveTemplate', 'Save Template')}
            </Button>
            <Button
              flex={1}
              colorScheme="primary"
              onPress={handleGenerate}
              isLoading={isGenerating}
              leftIcon={<Icon as={MaterialIcons} name="auto-awesome" />}
            >
              {t('profile:aiAvatar.generate', 'Generate')}
            </Button>
          </HStack>

          {/* Info note */}
          <Box bg="blue.50" p={3} borderRadius={8}>
            <HStack space={2} alignItems="flex-start">
              <Icon as={MaterialIcons} name="info" color="blue.600" size="sm" mt={0.5} />
              <Text fontSize="xs" color="blue.800" flex={1}>
                {t(
                  'profile:aiAvatar.note',
                  'AI generation may take 30-60 seconds. You can continue using the app while it processes.'
                )}
              </Text>
            </HStack>
          </Box>
        </VStack>
      </ScrollView>
    </Box>
  );
}

export default AvatarPromptBuilder;
