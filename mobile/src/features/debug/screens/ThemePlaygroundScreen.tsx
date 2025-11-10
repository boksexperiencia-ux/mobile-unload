/**
 * ThemePlaygroundScreen.tsx
 *
 * Migrated from: src/pages/ThemePlayground.tsx
 * Feature: debug
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, VStack, HStack, Heading, Text, Button, Input, Icon, FormControl } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

function TokensDisplay({ mode }: { mode: ThemeMode }) {
  const tokens = mode === 'family' ? familyTokens : corporateTokens;
  
  return (
    <VStack space={6}>
      <Box>
        <h3 style={{ color: 'var(--color-foreground)' }}>
          {mode === 'family' ? 'Family Mode' : 'Corporate Mode'} Tokens
        </Heading>
        
        {/* Colors */}
        <div>
          <h4 style={{ color: 'var(--color-foregroundSecondary)' }}>
            Colors
          </Heading>
          <VStack>
            {Object.entries(tokens.colors).slice(0, 12).map(([key, value]) => (
              <div key={key}>
                <div 
                  style={{ backgroundColor: value }}
                />
                <Box>
                  <div>{key}</Box>
                  <div>{value}</Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
        
        {/* Radii */}
        <div>
          <h4 style={{ color: 'var(--color-foregroundSecondary)' }}>
            Border Radius
          </Heading>
          <div>
            {Object.entries(tokens.radii).map(([key, value]) => (
              <div 
                key={key}
                style={{ borderRadius: value }}
              >
                {key}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// Sample components to showcase theming
function SampleComponents() {
  const [progress, setProgress] = useState(65);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  return (
    <VStack space={6}>
      {/* Status Components */}
      <Card style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
          <CardTitle style={{ color: 'var(--color-cardForeground)' }}>
            Status & Feedback Components
          </Heading>
        </Box>
        <VStack space={4} p={4}>
          <div>
            <Badge style={{ backgroundColor: 'var(--color-success)', color: 'var(--color-successForeground)' }}>
              Success
            </Badge>
            <Badge style={{ backgroundColor: 'var(--color-warning)', color: 'var(--color-warningForeground)' }}>
              Warning
            </Badge>
            <Badge style={{ backgroundColor: 'var(--color-error)', color: 'var(--color-errorForeground)' }}>
              Error
            </Badge>
            <Badge style={{ backgroundColor: 'var(--color-info)', color: 'var(--color-infoForeground)' }}>
              Info
            </Badge>
          </Box>
          
          <VStack space={2}>
            <Label style={{ color: 'var(--color-foreground)' }}>Progress: {progress}%</Label>
            <Progress 
              value={progress}
              style={{ backgroundColor: 'var(--color-backgroundSecondary)' }}
            />
          </Box>
        </VStack>
      </Box>

      {/* Form Components */}
      <Card style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
          <CardTitle style={{ color: 'var(--color-cardForeground)' }}>
            Form Components
          </Heading>
        </Box>
        <VStack space={4} p={4}>
          <VStack>
            <VStack space={2}>
              <Label htmlFor="name" style={{ color: 'var(--color-foreground)' }}>Name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                style={{ 
                  backgroundColor: 'var(--color-input)', 
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-foreground)'
                }}
              />
            </Box>
            <VStack space={2}>
              <Label htmlFor="category" style={{ color: 'var(--color-foreground)' }}>Category</Label>
              <Select>
                <SelectTrigger
                  style={{ 
                    backgroundColor: 'var(--color-input)', 
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-foreground)'
                  }}
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="family">Family</SelectItem>
                  <SelectItem value="work">Work</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                </SelectContent>
              </Select>
            </Box>
          </Box>
          
          <VStack space={2}>
            <Label htmlFor="description" style={{ color: 'var(--color-foreground)' }}>Description</Label>
            <Textarea
              id="description"
              placeholder="Enter description..."
              style={{ 
                backgroundColor: 'var(--color-input)', 
                borderColor: 'var(--color-border)',
                color: 'var(--color-foreground)'
              }}
            />
          </Box>
          
          <HStack alignItems="center">
            <Switch id="notifications" />
            <Label htmlFor="notifications" style={{ color: 'var(--color-foreground)' }}>
              Enable notifications
            </Label>
          </Box>
        </VStack>
      </Box>

      {/* Interactive Components */}
      <Card style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
          <CardTitle style={{ color: 'var(--color-cardForeground)' }}>
            Interactive Components
          </Heading>
        </Box>
        <VStack space={4} p={4}>
          <div>
            <Button 
              style={{ 
                backgroundColor: 'var(--color-primary)', 
                color: 'var(--color-primaryForeground)' 
              }}
            >
              <Icon as={Ionicons} name="add" size="md" />
              Primary Action
            </Button>
            <Button 
              variant="outline"
              style={{ 
                borderColor: 'var(--color-border)', 
                color: 'var(--color-foreground)' 
              }}
            >
              <Icon as={Ionicons} name="create" size="md" />
              Secondary
            </Button>
            <Button 
              variant="ghost"
              style={{ color: 'var(--color-foreground)' }}
            >
              <Icon as={Ionicons} name="trash" size="md" />
              Ghost
            </Button>
          </Box>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">Open Dialog</Button>
            </DialogTrigger>
            <DialogContent 
              style={{ 
                backgroundColor: 'var(--color-card)', 
                borderColor: 'var(--color-border)' 
              }}
            >
              <DialogHeader>
                <DialogTitle style={{ color: 'var(--color-cardForeground)' }}>
                  Sample Dialog
                </DialogTitle>
                <DialogDescription style={{ color: 'var(--color-foregroundSecondary)' }}>
                  This dialog showcases the current theme styling.
                </DialogDescription>
              </DialogHeader>
              <VStack space={4}>
                <p style={{ color: 'var(--color-foreground)' }}>
                  This is how dialogs look in the current theme mode.
                </Text>
                <HStack alignItems="center">
                  <Icon as={Ionicons} name="checkmark-circle" size="md" />
                  <span style={{ color: 'var(--color-foreground)' }}>Feature enabled</Text>
                </Box>
              </Box>
              <DialogFooter>
                <Button variant="outline" onPress={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onPress={() => setIsDialogOpen(false)}
                  style={{ 
                    backgroundColor: 'var(--color-primary)', 
                    color: 'var(--color-primaryForeground)' 
                  }}
                >
                  Confirm
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </VStack>
      </Box>
    </Box>
  );
}

// Preview component wrapper for each theme
function ThemePreview({ mode, children }: { mode: ThemeMode; children: React.ReactNode }) {
  return (
    <ThemeProvider defaultMode={mode}>
      <div
        style={{ backgroundColor: 'var(--color-background)' }}
      >
        <div>
          {/* Theme Header */}
          <HStack alignItems="center">
            <HStack alignItems="center">
              {mode === 'family' ? (
                <Sparkles />
              ) : (
                <Building2 />
              )}
              <Box>
                <h1 style={{ color: 'var(--color-foreground)' }}>
                  {mode === 'family' ? 'Family Mode' : 'Corporate Mode'}
                </Heading>
                <p style={{ color: 'var(--color-foregroundSecondary)' }}>
                  {mode === 'family' 
                    ? 'Playful, magical, and colorful experience' 
                    : 'Clean, professional, and trustworthy design'
                  }
                </Text>
              </Box>
            </Box>
            <Badge 
              style={{ 
                backgroundColor: 'var(--color-primary)', 
                color: 'var(--color-primaryForeground)' 
              }}
            >
              {mode === 'family' ? 'Family' : 'Corporate'}
            </Badge>
          </Box>
          
          {children}
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default function ThemePlayground() {
  const [activeTab, setActiveTab] = useState('preview');
  
  return (
    <div>
      {/* Header */}
      <div>
        <div>
          <HStack alignItems="center">
            <HStack alignItems="center">
              <Button variant="ghost" size="sm" asChild>
                <a href="/">
                  <Icon as={Ionicons} name="arrow-back" size="md" />
                  Back to App
                </a>
              </Button>
              <div />
              <h1>Theme Playground</Heading>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Content */}
      <div>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="preview">Side-by-Side Preview</TabsTrigger>
            <TabsTrigger value="tokens">Theme Tokens</TabsTrigger>
            <TabsTrigger value="components">Component Gallery</TabsTrigger>
          </TabsList>

          <TabsContent value="preview">
            <VStack>
              {/* Family Mode Preview */}
              <div>
                <div>
                  <h3>
                    <Sparkles />
                    Family Mode
                  </Heading>
                </Box>
                <div>
                  <ThemePreview mode="family">
                    <SampleComponents />
                  </ThemePreview>
                </Box>
              </Box>

              {/* Corporate Mode Preview */}
              <div>
                <div>
                  <h3>
                    <Building2 />
                    Corporate Mode
                  </Heading>
                </Box>
                <div>
                  <ThemePreview mode="corporate">
                    <SampleComponents />
                  </ThemePreview>
                </Box>
              </Box>
            </Box>
          </TabsContent>

          <TabsContent value="tokens">
            <VStack>
              {/* Family Mode Tokens */}
              <Box bg="white" rounded="lg" shadow="2">
                <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
                  <CardTitle>
                    <Sparkles />
                    Family Mode Tokens
                  </Heading>
                </Box>
                <VStack space={4} p={4}>
                  <TokensDisplay mode="family" />
                </VStack>
              </Box>

              {/* Corporate Mode Tokens */}
              <Box bg="white" rounded="lg" shadow="2">
                <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
                  <CardTitle>
                    <Building2 />
                    Corporate Mode Tokens
                  </Heading>
                </Box>
                <VStack space={4} p={4}>
                  <TokensDisplay mode="corporate" />
                </VStack>
              </Box>
            </Box>
          </TabsContent>

          <TabsContent value="components">
            <VStack>
              <Box bg="white" rounded="lg" shadow="2">
                <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
                  <Heading size="md">Complete Component Gallery</Heading>
                  <Text>
                    All components automatically adapt to the current theme mode via design tokens.
                  </Text>
                </Box>
                <VStack space={4} p={4}>
                  <VStack>
                    <Box>
                      <h4>In Family Mode</Heading>
                      <div>
                        <ThemePreview mode="family">
                          <SampleComponents />
                        </ThemePreview>
                      </Box>
                    </Box>
                    <Box>
                      <h4>In Corporate Mode</Heading>
                      <div>
                        <ThemePreview mode="corporate">
                          <SampleComponents />
                        </ThemePreview>
                      </Box>
                    </Box>
                  </Box>
                </VStack>
              </Box>
            </Box>
          </TabsContent>
        </Tabs>
      </Box>
    </Box>
  );
}
