# JoinFamilyScreen Component Structure

## Visual Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│ LinearGradient (#667eea → #764ba2 → #f093fb)                │
│ ┌───────────────────────────────────────────────────────┐   │
│ │ KeyboardAvoidingView                                  │   │
│ │ ┌─────────────────────────────────────────────────┐   │   │
│ │ │ ScrollView                                      │   │   │
│ │ │ ┌───────────────────────────────────────────┐   │   │   │
│ │ │ │ VStack (px=6, py=8, space=6)            │   │   │   │
│ │ │ │                                          │   │   │   │
│ │ │ │ ┌─────────────────────────────────────┐ │   │   │   │
│ │ │ │ │ HEADER                              │ │   │   │   │
│ │ │ │ │ ┌───────────────────────────────┐   │ │   │   │   │
│ │ │ │ │ │ Icon (people) - White bg      │   │ │   │   │   │
│ │ │ │ │ └───────────────────────────────┘   │ │   │   │   │
│ │ │ │ │ Heading: "Join Family"              │ │   │   │   │
│ │ │ │ │ Subtitle text                       │ │   │   │   │
│ │ │ │ └─────────────────────────────────────┘ │   │   │   │
│ │ │ │                                          │   │   │   │
│ │ │ │ ┌─────────────────────────────────────┐ │   │   │   │
│ │ │ │ │ MAIN FORM CARD (white bg, shadow)   │ │   │   │   │
│ │ │ │ │ ┌───────────────────────────────┐   │ │   │   │   │
│ │ │ │ │ │ FormControl: Invite Code      │   │ │   │   │   │
│ │ │ │ │ │ - Label                       │   │ │   │   │   │
│ │ │ │ │ │ - Input (6 chars, centered)   │   │ │   │   │   │
│ │ │ │ │ │ - Helper text                 │   │ │   │   │   │
│ │ │ │ │ │ - Spinner/Check icon          │   │ │   │   │   │
│ │ │ │ │ └───────────────────────────────┘   │ │   │   │   │
│ │ │ │ │                                     │ │   │   │   │
│ │ │ │ │ ┌───────────────────────────────┐   │ │   │   │   │
│ │ │ │ │ │ FAMILY PREVIEW (conditional)  │   │ │   │   │   │
│ │ │ │ │ │ - "Family Preview" label      │   │ │   │   │   │
│ │ │ │ │ │ - Avatar + Name               │   │ │   │   │   │
│ │ │ │ │ │ - Member count + Level        │   │ │   │   │   │
│ │ │ │ │ │ - Admin badge                 │   │ │   │   │   │
│ │ │ │ │ └───────────────────────────────┘   │ │   │   │   │
│ │ │ │ │                                     │ │   │   │   │
│ │ │ │ │ ┌───────────────────────────────┐   │ │   │   │   │
│ │ │ │ │ │ FormControl: Your Name        │   │ │   │   │   │
│ │ │ │ │ │ - Label                       │   │ │   │   │   │
│ │ │ │ │ │ - Input                       │   │ │   │   │   │
│ │ │ │ │ └───────────────────────────────┘   │ │   │   │   │
│ │ │ │ │                                     │ │   │   │   │
│ │ │ │ │ ┌───────────────────────────────┐   │ │   │   │   │
│ │ │ │ │ │ FormControl: Your Role        │   │ │   │   │   │
│ │ │ │ │ │ - Label                       │   │ │   │   │   │
│ │ │ │ │ │ - Select dropdown             │   │ │   │   │   │
│ │ │ │ │ └───────────────────────────────┘   │ │   │   │   │
│ │ │ │ │                                     │ │   │   │   │
│ │ │ │ │ ┌───────────────────────────────┐   │ │   │   │   │
│ │ │ │ │ │ Error Message (conditional)   │   │ │   │   │   │
│ │ │ │ │ │ - Alert icon + Text           │   │ │   │   │   │
│ │ │ │ │ └───────────────────────────────┘   │ │   │   │   │
│ │ │ │ │                                     │ │   │   │   │
│ │ │ │ │ ┌───────────────────────────────┐   │ │   │   │   │
│ │ │ │ │ │ Join Button                   │   │ │   │   │   │
│ │ │ │ │ │ - Icon + "Join Family"        │   │ │   │   │   │
│ │ │ │ │ │ - Loading state               │   │ │   │   │   │
│ │ │ │ │ └───────────────────────────────┘   │ │   │   │   │
│ │ │ │ └─────────────────────────────────────┘ │   │   │   │
│ │ │ │                                          │   │   │   │
│ │ │ │ ┌─────────────────────────────────────┐ │   │   │   │
│ │ │ │ │ HELPER TEXT BOX                     │ │   │   │   │
│ │ │ │ │ - Info icon + Helper text           │ │   │   │   │
│ │ │ │ └─────────────────────────────────────┘ │   │   │   │
│ │ │ └───────────────────────────────────────┘   │   │   │
│ │ └─────────────────────────────────────────────┘   │   │
│ └───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Component Tree

```typescript
<Box flex={1}>
  <LinearGradient>
    <KeyboardAvoidingView>
      <ScrollView>
        <VStack>
          {/* Header */}
          <VStack>
            <Box> {/* Icon container */}
              <Icon name="people" />
            </Box>
            <Heading>Join Family</Heading>
            <Text>Subtitle</Text>
          </VStack>

          {/* Main Form Card */}
          <Box bg="white" rounded="2xl" shadow={6}>
            <VStack space={5}>
              {/* Invite Code */}
              <FormControl>
                <FormControl.Label>
                  <Text>Family Invite Code</Text>
                </FormControl.Label>
                <Input
                  value={inviteCode}
                  onChangeText={handleInviteCodeChange}
                  InputRightElement={/* Spinner or Check */}
                />
                <FormControl.HelperText />
                <FormControl.ErrorMessage />
              </FormControl>

              {/* Family Preview (conditional) */}
              {familyPreview && (
                <Box bg="primary.50" rounded="xl">
                  <VStack space={3}>
                    <Text>Family Preview</Text>
                    <HStack space={3}>
                      <Avatar />
                      <VStack>
                        <Heading>{familyPreview.name}</Heading>
                        <HStack>
                          <Icon name="people" />
                          <Text>Member count</Text>
                          <Text>Level</Text>
                        </HStack>
                      </VStack>
                    </HStack>
                    <HStack>
                      <Badge>Admin: {adminName}</Badge>
                    </HStack>
                  </VStack>
                </Box>
              )}

              {/* Name Input */}
              <FormControl>
                <FormControl.Label>
                  <Text>Your Name</Text>
                </FormControl.Label>
                <Input
                  value={userName}
                  onChangeText={setUserName}
                />
                <FormControl.ErrorMessage />
              </FormControl>

              {/* Role Selection */}
              <FormControl>
                <FormControl.Label>
                  <Text>Your Role</Text>
                </FormControl.Label>
                <Select
                  selectedValue={selectedRole}
                  onValueChange={setSelectedRole}
                >
                  {roleOptions.map(option => (
                    <Select.Item key={option.value} />
                  ))}
                </Select>
                <FormControl.ErrorMessage />
              </FormControl>

              {/* Error Message (conditional) */}
              {validationError && (
                <Box bg="error.50">
                  <HStack>
                    <Icon name="alert-circle" />
                    <Text>{validationError}</Text>
                  </HStack>
                </Box>
              )}

              {/* Join Button */}
              <Button
                onPress={handleJoinFamily}
                isLoading={isJoining}
                isDisabled={!familyPreview || !userName || !selectedRole}
                leftIcon={<Icon name="enter" />}
              >
                <Text>Join Family</Text>
              </Button>
            </VStack>
          </Box>

          {/* Helper Text Box */}
          <Box bg="rgba(255,255,255,0.2)" rounded="xl">
            <HStack>
              <Icon name="information-circle" />
              <Text>Helper text</Text>
            </HStack>
          </Box>
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  </LinearGradient>
</Box>
```

## State Management Flow

```
┌──────────────────────────────────────────────────────────┐
│                    Component State                        │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Form State:                                              │
│  ┌────────────────────────────────────────────────┐      │
│  │ inviteCode: string                             │      │
│  │ userName: string                               │      │
│  │ selectedRole: 'parent' | 'child' | ...         │      │
│  └────────────────────────────────────────────────┘      │
│                                                           │
│  UI State:                                                │
│  ┌────────────────────────────────────────────────┐      │
│  │ familyPreview: FamilyPreview | null            │      │
│  │ isValidatingCode: boolean                      │      │
│  │ isJoining: boolean                             │      │
│  │ validationError: string                        │      │
│  └────────────────────────────────────────────────┘      │
│                                                           │
└──────────────────────────────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│                    Redux Store                            │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Dispatched Actions:                                      │
│  ┌────────────────────────────────────────────────┐      │
│  │ setLoading(true/false)                         │      │
│  │ setCredentials({ user, token, refreshToken })  │      │
│  │ setError(errorMessage)                         │      │
│  └────────────────────────────────────────────────┘      │
│                                                           │
│  Selected State:                                          │
│  ┌────────────────────────────────────────────────┐      │
│  │ isLoading: boolean                             │      │
│  └────────────────────────────────────────────────┘      │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

## Data Flow

```
User Input (Invite Code)
        │
        ▼
handleInviteCodeChange()
        │
        ├──> formatInviteCode()
        │    (uppercase, alphanumeric, max 6)
        │
        ├──> setInviteCode()
        │
        └──> if (code.length === 6)
                  │
                  ▼
             fetchFamilyPreview()
                  │
                  ├──> setIsValidatingCode(true)
                  │
                  ├──> API Call (mock)
                  │
                  ├──> setFamilyPreview(data)
                  │
                  └──> setIsValidatingCode(false)

User Input (Name + Role)
        │
        ▼
User Presses "Join Family"
        │
        ▼
handleJoinFamily()
        │
        ├──> validateForm()
        │    │
        │    ├──> Check inviteCode (6 chars)
        │    ├──> Check userName (non-empty)
        │    └──> Check selectedRole (selected)
        │
        ├──> setIsJoining(true)
        ├──> dispatch(setLoading(true))
        │
        ├──> API Call (mock)
        │
        ├──> dispatch(setCredentials())
        │
        ├──> toast.show(success)
        │
        ├──> router.replace('/(drawer)/(tabs)')
        │
        └──> setIsJoining(false)
             dispatch(setLoading(false))
```

## Function Call Graph

```
JoinFamilyScreen()
    │
    ├──> formatInviteCode(code: string): string
    │     └──> toUpperCase() + replace() + slice()
    │
    ├──> handleInviteCodeChange(text: string): void
    │     ├──> formatInviteCode(text)
    │     ├──> setInviteCode(formatted)
    │     ├──> setValidationError('')
    │     └──> if (formatted.length === 6)
    │            └──> fetchFamilyPreview(formatted)
    │
    ├──> fetchFamilyPreview(code: string): Promise<void>
    │     ├──> setIsValidatingCode(true)
    │     ├──> setValidationError('')
    │     ├──> try
    │     │    ├──> API call (mock)
    │     │    └──> setFamilyPreview(data)
    │     ├──> catch
    │     │    └──> setValidationError(message)
    │     └──> finally
    │          └──> setIsValidatingCode(false)
    │
    ├──> validateForm(): boolean
    │     ├──> Check inviteCode
    │     ├──> Check userName
    │     ├──> Check selectedRole
    │     └──> setValidationError() if invalid
    │
    └──> handleJoinFamily(): Promise<void>
          ├──> validateForm()
          ├──> setIsJoining(true)
          ├──> dispatch(setLoading(true))
          ├──> try
          │    ├──> API call (mock)
          │    ├──> dispatch(setCredentials())
          │    ├──> toast.show(success)
          │    └──> router.replace()
          ├──> catch
          │    ├──> setValidationError(message)
          │    ├──> dispatch(setError())
          │    └──> toast.show(error)
          └──> finally
               ├──> setIsJoining(false)
               └──> dispatch(setLoading(false))
```

## Accessibility Tree

```
Screen
  ├─ LinearGradient (decorative)
  ├─ ScrollView (scrollable)
  │   └─ VStack (group)
  │       ├─ Header Group
  │       │   ├─ Icon (image, labeled "Join Family")
  │       │   ├─ Heading (header, "Join Family")
  │       │   └─ Text (subtitle)
  │       │
  │       ├─ Form Card (group)
  │       │   ├─ FormControl (group)
  │       │   │   ├─ Label ("Family Invite Code")
  │       │   │   ├─ Input (text field, labeled, hinted)
  │       │   │   ├─ Helper Text (supportive)
  │       │   │   └─ Error Message (alert, announced)
  │       │   │
  │       │   ├─ Family Preview (summary, conditional)
  │       │   │   ├─ Avatar (image)
  │       │   │   ├─ Family Name (heading)
  │       │   │   ├─ Stats (text)
  │       │   │   └─ Badge (label)
  │       │   │
  │       │   ├─ FormControl (group)
  │       │   │   ├─ Label ("Your Name")
  │       │   │   ├─ Input (text field, labeled)
  │       │   │   └─ Error Message (alert, conditional)
  │       │   │
  │       │   ├─ FormControl (group)
  │       │   │   ├─ Label ("Your Role")
  │       │   │   ├─ Select (picker, labeled)
  │       │   │   └─ Error Message (alert, conditional)
  │       │   │
  │       │   ├─ Error Box (alert, conditional)
  │       │   │   ├─ Icon (image, "alert")
  │       │   │   └─ Text (error message)
  │       │   │
  │       │   └─ Button (button, "Join Family")
  │       │       ├─ Label ("Join Family")
  │       │       ├─ Hint (screen reader hint)
  │       │       └─ State (enabled/disabled/loading)
  │       │
  │       └─ Helper Box (group)
  │           ├─ Icon (image, "information")
  │           └─ Text (helper text)
  │
  └─ Toast (announcement, conditional)
      └─ Message (success or error)
```

## Style Breakdown

### Colors
```typescript
background: {
  gradient: ['#667eea', '#764ba2', '#f093fb'],
  card: 'white',
  preview: 'primary.50',
  error: 'error.50',
  helper: 'rgba(255,255,255,0.2)',
}

text: {
  title: 'white',
  subtitle: 'white (opacity 0.9)',
  label: 'gray.700',
  secondary: 'gray.600',
  error: 'error.700',
}

interactive: {
  primary: 'primary.600',
  primaryHover: 'primary.700',
  success: 'success.600',
  disabled: 'gray.300',
}
```

### Spacing
```typescript
container: { px: 6, py: 8 }
card: { p: 6, space: 5 }
preview: { p: 4, space: 3 }
helper: { p: 4 }
```

### Sizing
```typescript
icon: { size: '2xl', padding: 4 }
input: {
  code: { size: 'xl', letterSpacing: 2 },
  name: { size: 'lg' },
  role: { size: 'lg' },
}
button: { size: 'lg' }
avatar: { size: 'md' }
```

### Borders & Shadows
```typescript
card: { rounded: '2xl', shadow: 6 }
preview: { rounded: 'xl', borderWidth: 2, borderColor: 'primary.200' }
helper: { rounded: 'xl', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }
icon: { rounded: 'full', shadow: 3 }
```

## Performance Optimizations

1. **Conditional Rendering**: Family preview only renders when data exists
2. **Auto-fetch Throttle**: Only fetches on complete 6-digit code
3. **Form Validation**: Client-side validation before API call
4. **Loading States**: Prevents duplicate submissions
5. **Memoization Ready**: Functions can be wrapped in useCallback
6. **State Updates**: Batched where possible

## Memory Management

- Local state cleared on unmount
- Redux state persists across sessions
- No memory leaks from async operations
- Proper cleanup in useEffect

## Render Optimization

```
Initial Render
  └─ Header + Empty Form

User Types Code (1-5 chars)
  └─ Re-render Input only

User Types Code (6 chars)
  └─ Re-render Input + Show Spinner
  └─ Async fetch
  └─ Re-render Input + Family Preview

User Types Name
  └─ Re-render Name Input only

User Selects Role
  └─ Re-render Role Select only

User Presses Join
  └─ Re-render Button (loading state)
  └─ Re-render entire form (disabled state)
  └─ Async join
  └─ Navigate away (unmount)
```

## Integration Points

### API Endpoints (TODO)
```typescript
GET  /api/families/preview?code={inviteCode}
POST /api/families/join
     Body: { inviteCode, userName, role }
```

### Deep Links
```typescript
nestquest://join-family?code=ABC123
https://nestquest.app/join?code=ABC123
```

### Redux Actions
```typescript
setLoading(boolean)
setCredentials({ user, token, refreshToken })
setError(string)
```

### Navigation
```typescript
router.replace('/(drawer)/(tabs)') // On success
router.back()                       // On cancel
```

## Testing Points

1. Invite code formatting
2. Auto-fetch on 6 characters
3. Family preview display
4. Form validation
5. Submit button states
6. Success navigation
7. Error handling
8. Accessibility features
9. i18n translations
10. Redux integration

---

**Component**: JoinFamilyScreen
**Lines of Code**: 551
**Functions**: 5
**State Variables**: 8
**Props**: 0 (standalone screen)
**Dependencies**: 10+
