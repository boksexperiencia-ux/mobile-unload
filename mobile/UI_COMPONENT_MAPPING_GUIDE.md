# UI Component Mapping Guide
## Complete shadcn/ui to NativeBase Conversion Reference

This guide provides exact code examples for converting every shadcn/ui component to NativeBase for React Native.

---

## 1. Card Components

### Web (shadcn/ui)
```tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

<Card className="border-2 border-white/20 bg-white/10 backdrop-blur-md">
  <CardHeader>
    <CardTitle className="text-white flex items-center gap-2">
      <Target className="h-5 w-5 text-yellow-300" />
      Budget Details
    </CardTitle>
  </CardHeader>
  <CardContent className="space-y-4">
    {/* Content */}
  </CardContent>
</Card>
```

### Mobile (NativeBase)
```tsx
import { Box, Heading, HStack, VStack } from 'native-base';
import { Ionicons } from '@expo/vector-icons';

<Box
  borderWidth={2}
  borderColor="white:alpha.20"
  bg="white:alpha.10"
  rounded="lg"
  shadow="2"
>
  {/* Header */}
  <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
    <HStack alignItems="center" space={2}>
      <Ionicons name="target" size={20} color="#FDE047" />
      <Heading size="md" color="white">
        Budget Details
      </Heading>
    </HStack>
  </Box>

  {/* Content */}
  <VStack space={4} p={4}>
    {/* Content */}
  </VStack>
</Box>
```

---

## 2. Button Components

### Web
```tsx
import { Button } from "@/components/ui/button";

<Button
  variant="outline"
  size="icon"
  onClick={handleClick}
  className="rounded-full border-2 border-white/20 bg-white/10"
>
  <ArrowLeft className="h-4 w-4" />
</Button>

<Button
  onClick={handleSave}
  className="rounded-full bg-gradient-to-r from-green-400 to-emerald-500"
>
  <Save className="h-4 w-4 mr-2" />
  Save Budget
</Button>
```

### Mobile
```tsx
import { Button, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

<Button
  variant="outline"
  rounded="full"
  borderWidth={2}
  borderColor="white:alpha.20"
  bg="white:alpha.10"
  onPress={handleClick}
  leftIcon={<Icon as={Ionicons} name="arrow-back" size="sm" />}
/>

<Button
  rounded="full"
  bg={{
    linearGradient: {
      colors: ['green.400', 'emerald.500'],
      start: [0, 0],
      end: [1, 0],
    },
  }}
  leftIcon={<Icon as={Ionicons} name="save" size="sm" />}
  onPress={handleSave}
>
  Save Budget
</Button>

{/* OR with LinearGradient wrapper */}
<Box
  as={LinearGradient}
  colors={['#4ade80', '#10b981']}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 0 }}
  rounded="full"
>
  <Button
    bg="transparent"
    _pressed={{ bg: 'transparent' }}
    leftIcon={<Icon as={Ionicons} name="save" size="sm" color="white" />}
    onPress={handleSave}
  >
    Save Budget
  </Button>
</Box>
```

---

## 3. Form Components

### Input

#### Web
```tsx
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

<div className="space-y-2">
  <Label htmlFor="name" className="text-white font-medium">
    Budget Name
  </Label>
  <Input
    id="name"
    value={budgetData.name}
    onChange={(e) => setBudgetData({ ...budgetData, name: e.target.value })}
    placeholder="e.g., Family Groceries"
    className="bg-white/10 border-white/20 text-white"
  />
</div>
```

#### Mobile
```tsx
import { FormControl, Input } from 'native-base';

<FormControl>
  <FormControl.Label
    _text={{ color: 'white', fontWeight: 'medium' }}
  >
    Budget Name
  </FormControl.Label>
  <Input
    value={budgetData.name}
    onChangeText={(text) => setBudgetData({ ...budgetData, name: text })}
    placeholder="e.g., Family Groceries"
    placeholderTextColor="white:alpha.60"
    bg="white:alpha.10"
    borderColor="white:alpha.20"
    color="white"
    rounded="xl"
  />
</FormControl>
```

### Select

#### Web
```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

<Select value={period} onValueChange={setPeriod}>
  <SelectTrigger className="bg-white/10 border-white/20 text-white rounded-xl">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="weekly">Weekly</SelectItem>
    <SelectItem value="monthly">Monthly</SelectItem>
    <SelectItem value="yearly">Yearly</SelectItem>
  </SelectContent>
</Select>
```

#### Mobile
```tsx
import { Select } from 'native-base';

<Select
  selectedValue={period}
  onValueChange={setPeriod}
  bg="white:alpha.10"
  borderColor="white:alpha.20"
  color="white"
  rounded="xl"
  _selectedItem={{
    bg: 'purple.600',
    endIcon: <Icon as={Ionicons} name="checkmark" />
  }}
>
  <Select.Item label="Weekly" value="weekly" />
  <Select.Item label="Monthly" value="monthly" />
  <Select.Item label="Yearly" value="yearly" />
</Select>
```

### Textarea

#### Web
```tsx
import { Textarea } from "@/components/ui/textarea";

<Textarea
  value={description}
  onChange={(e) => setDescription(e.target.value)}
  placeholder="Add a description..."
  className="bg-white/10 border-white/20 text-white"
  rows={3}
/>
```

#### Mobile
```tsx
import { TextArea } from 'native-base';

<TextArea
  value={description}
  onChangeText={setDescription}
  placeholder="Add a description..."
  placeholderTextColor="white:alpha.60"
  bg="white:alpha.10"
  borderColor="white:alpha.20"
  color="white"
  rounded="xl"
  numberOfLines={3}
  autoCompleteType="off"
/>
```

### Switch

#### Web
```tsx
import { Switch } from "@/components/ui/switch";

<div className="flex items-center justify-between">
  <Label>Enable notifications</Label>
  <Switch
    checked={notifications}
    onCheckedChange={setNotifications}
  />
</div>
```

#### Mobile
```tsx
import { HStack, Text, Switch } from 'native-base';

<HStack alignItems="center" justifyContent="space-between">
  <Text>Enable notifications</Text>
  <Switch
    isChecked={notifications}
    onToggle={setNotifications}
    size="md"
    colorScheme="green"
  />
</HStack>
```

---

## 4. Dialog & Modal

### Web
```tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

<Dialog>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Are you sure?</DialogTitle>
      <DialogDescription>
        This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    {/* Content */}
  </DialogContent>
</Dialog>
```

### Mobile
```tsx
import { Modal, Button, Heading, Text } from 'native-base';

const [showModal, setShowModal] = useState(false);

<>
  <Button onPress={() => setShowModal(true)}>
    Open Dialog
  </Button>

  <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
    <Modal.Content maxWidth="400px">
      <Modal.CloseButton />
      <Modal.Header>Are you sure?</Modal.Header>
      <Modal.Body>
        <Text>This action cannot be undone.</Text>
      </Modal.Body>
      <Modal.Footer>
        <Button.Group space={2}>
          <Button variant="ghost" onPress={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button onPress={handleConfirm}>
            Confirm
          </Button>
        </Button.Group>
      </Modal.Footer>
    </Modal.Content>
  </Modal>
</>
```

### AlertDialog

#### Web
```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Delete</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
      <AlertDialogDescription>
        This action cannot be undone.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

#### Mobile
```tsx
import { AlertDialog, Button } from 'native-base';

const [isOpen, setIsOpen] = useState(false);
const onClose = () => setIsOpen(false);
const cancelRef = useRef(null);

<>
  <Button colorScheme="danger" onPress={() => setIsOpen(true)}>
    Delete
  </Button>

  <AlertDialog
    leastDestructiveRef={cancelRef}
    isOpen={isOpen}
    onClose={onClose}
  >
    <AlertDialog.Content>
      <AlertDialog.CloseButton />
      <AlertDialog.Header>Delete</AlertDialog.Header>
      <AlertDialog.Body>
        Are you absolutely sure? This action cannot be undone.
      </AlertDialog.Body>
      <AlertDialog.Footer>
        <Button.Group space={2}>
          <Button
            variant="unstyled"
            colorScheme="coolGray"
            onPress={onClose}
            ref={cancelRef}
          >
            Cancel
          </Button>
          <Button colorScheme="danger" onPress={handleDelete}>
            Delete
          </Button>
        </Button.Group>
      </AlertDialog.Footer>
    </AlertDialog.Content>
  </AlertDialog>
</>
```

---

## 5. Badge & Avatar

### Badge

#### Web
```tsx
import { Badge } from "@/components/ui/badge";

<Badge variant="default" className="bg-gradient-to-r from-blue-400 to-purple-500">
  {category}
</Badge>
```

#### Mobile
```tsx
import { Badge } from 'native-base';

<Badge
  colorScheme="purple"
  variant="solid"
  rounded="md"
>
  {category}
</Badge>

{/* OR with gradient */}
<Box
  as={LinearGradient}
  colors={['blue.400', 'purple.500']}
  px={2}
  py={1}
  rounded="md"
>
  <Text fontSize="xs" color="white" fontWeight="bold">
    {category}
  </Text>
</Box>
```

### Avatar

#### Web
```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

<Avatar>
  <AvatarImage src="/avatars/user.jpg" alt="User" />
  <AvatarFallback>JD</AvatarFallback>
</Avatar>
```

#### Mobile
```tsx
import { Avatar } from 'native-base';

<Avatar
  source={{ uri: '/avatars/user.jpg' }}
  size="md"
>
  JD
</Avatar>
```

---

## 6. Progress & Separator

### Progress

#### Web
```tsx
import { Progress } from "@/components/ui/progress";

<Progress value={75} className="w-full" />
```

#### Mobile
```tsx
import { Progress } from 'native-base';

<Progress value={75} size="md" colorScheme="green" w="full" />
```

### Separator

#### Web
```tsx
import { Separator } from "@/components/ui/separator";

<Separator className="my-4" />
```

#### Mobile
```tsx
import { Divider } from 'native-base';

<Divider my={4} />
```

---

## 7. Tabs

### Web
```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="details">Details</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">
    {/* Overview content */}
  </TabsContent>
  <TabsContent value="details">
    {/* Details content */}
  </TabsContent>
</Tabs>
```

### Mobile (Custom or react-native-tab-view)

#### Option 1: Simple tabs with state
```tsx
import { Box, HStack, Pressable, Text } from 'native-base';

const [activeTab, setActiveTab] = useState('overview');

<Box>
  {/* Tab Headers */}
  <HStack bg="white" rounded="lg" p={1}>
    <Pressable
      flex={1}
      onPress={() => setActiveTab('overview')}
      bg={activeTab === 'overview' ? 'primary.500' : 'transparent'}
      rounded="md"
      p={3}
    >
      <Text
        textAlign="center"
        color={activeTab === 'overview' ? 'white' : 'gray.600'}
        fontWeight="bold"
      >
        Overview
      </Text>
    </Pressable>

    <Pressable
      flex={1}
      onPress={() => setActiveTab('details')}
      bg={activeTab === 'details' ? 'primary.500' : 'transparent'}
      rounded="md"
      p={3}
    >
      <Text
        textAlign="center"
        color={activeTab === 'details' ? 'white' : 'gray.600'}
        fontWeight="bold"
      >
        Details
      </Text>
    </Pressable>
  </HStack>

  {/* Tab Content */}
  <Box mt={4}>
    {activeTab === 'overview' && (
      <Box>{/* Overview content */}</Box>
    )}
    {activeTab === 'details' && (
      <Box>{/* Details content */}</Box>
    )}
  </Box>
</Box>
```

#### Option 2: react-native-tab-view
```tsx
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';

const renderScene = SceneMap({
  overview: OverviewRoute,
  details: DetailsRoute,
});

<TabView
  navigationState={{ index, routes }}
  renderScene={renderScene}
  onIndexChange={setIndex}
  renderTabBar={(props) => (
    <TabBar
      {...props}
      indicatorStyle={{ backgroundColor: 'blue' }}
      style={{ backgroundColor: 'white' }}
    />
  )}
/>
```

---

## 8. Radio Group

### Web
```tsx
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

<RadioGroup value={billing} onValueChange={setBilling}>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="monthly" id="monthly" />
    <Label htmlFor="monthly">Monthly</Label>
  </div>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="annual" id="annual" />
    <Label htmlFor="annual">Annual</Label>
  </div>
</RadioGroup>
```

### Mobile
```tsx
import { Radio, VStack } from 'native-base';

<Radio.Group
  name="billing"
  value={billing}
  onChange={setBilling}
>
  <VStack space={3}>
    <Radio value="monthly" colorScheme="green">
      Monthly
    </Radio>
    <Radio value="annual" colorScheme="green">
      Annual
    </Radio>
  </VStack>
</Radio.Group>
```

---

## 9. Layout Components

### Flex & Grid

#### Web
```tsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <div>Column 1</div>
  <div>Column 2</div>
  <div>Column 3</div>
</div>
```

#### Mobile
```tsx
import { VStack, HStack, Box } from 'native-base';

{/* Vertical stack (column) */}
<VStack space={6} w="full">
  <Box>Column 1</Box>
  <Box>Column 2</Box>
  <Box>Column 3</Box>
</VStack>

{/* Horizontal stack (row) */}
<HStack space={6} w="full">
  <Box flex={1}>Column 1</Box>
  <Box flex={1}>Column 2</Box>
  <Box flex={1}>Column 3</Box>
</HStack>
```

### Responsive Values

#### Web
```tsx
<div className="hidden lg:block">Desktop only</div>
<div className="block lg:hidden">Mobile only</div>
```

#### Mobile
```tsx
import { useBreakpointValue } from 'native-base';

const isDesktop = useBreakpointValue({ base: false, lg: true });

{isDesktop ? <Box>Desktop only</Box> : <Box>Mobile only</Box>}

{/* OR use responsive props */}
<Box display={{ base: 'none', lg: 'flex' }}>Desktop only</Box>
<Box display={{ base: 'flex', lg: 'none' }}>Mobile only</Box>
```

---

## 10. Date Picker

### Web
```tsx
<Input
  type="date"
  value={startDate}
  onChange={(e) => setStartDate(e.target.value)}
/>
```

### Mobile
```tsx
import DateTimePicker from '@react-native-community/datetimepicker';

const [date, setDate] = useState(new Date());
const [show, setShow] = useState(false);

<>
  <Pressable onPress={() => setShow(true)}>
    <Input
      value={date.toLocaleDateString()}
      isReadOnly
      placeholder="Select date"
    />
  </Pressable>

  {show && (
    <DateTimePicker
      value={date}
      mode="date"
      display="default"
      onChange={(event, selectedDate) => {
        setShow(false);
        if (selectedDate) {
          setDate(selectedDate);
        }
      }}
    />
  )}
</>
```

---

## 11. Icons Migration

### Web (lucide-react)
```tsx
import {
  ArrowLeft,
  Save,
  Settings,
  Calendar,
  DollarSign,
  Users,
  Star,
  Heart
} from 'lucide-react';

<ArrowLeft className="h-4 w-4" />
<Save className="h-5 w-5 mr-2" />
```

### Mobile (Ionicons - Recommended)
```tsx
import { Ionicons } from '@expo/vector-icons';

<Icon as={Ionicons} name="arrow-back" size="md" />
<Icon as={Ionicons} name="save" size="lg" mr={2} />
```

#### Icon Name Mapping

| lucide-react | Ionicons |
|-------------|----------|
| ArrowLeft | arrow-back |
| ArrowRight | arrow-forward |
| Save | save |
| Settings | settings |
| Calendar | calendar |
| DollarSign | cash |
| Users | people |
| Star | star |
| Heart | heart |
| Check | checkmark |
| X | close |
| Plus | add |
| Minus | remove |
| Edit | create |
| Trash | trash |
| Search | search |
| Bell | notifications |
| Menu | menu |
| Home | home |

[See full Ionicons directory](https://icons.expo.fyi/Index)

---

## 12. Special Components

### Skeleton Loading

#### Web
```tsx
import { Skeleton } from "@/components/ui/skeleton";

<Skeleton className="h-12 w-full" />
```

#### Mobile
```tsx
import { Skeleton } from 'native-base';

<Skeleton h="12" w="full" rounded="md" />
<Skeleton.Text lines={3} />
```

### Toast/Alert

#### Web
```tsx
import { toast } from "@/components/ui/use-toast";

toast({
  title: "Success",
  description: "Budget saved successfully",
});
```

#### Mobile
```tsx
import { useToast } from 'native-base';

const toast = useToast();

toast.show({
  title: "Success",
  description: "Budget saved successfully",
  placement: "top",
  duration: 3000,
});
```

### ActionSheet

#### Web
```tsx
// Usually implemented as Dialog or dropdown
```

#### Mobile
```tsx
import { Actionsheet } from 'native-base';

const [isOpen, setIsOpen] = useState(false);

<Actionsheet isOpen={isOpen} onClose={() => setIsOpen(false)}>
  <Actionsheet.Content>
    <Actionsheet.Item onPress={handleEdit}>Edit</Actionsheet.Item>
    <Actionsheet.Item onPress={handleDelete}>Delete</Actionsheet.Item>
    <Actionsheet.Item onPress={() => setIsOpen(false)}>Cancel</Actionsheet.Item>
  </Actionsheet.Content>
</Actionsheet>
```

---

## Quick Reference Table

| Feature | Web | Mobile |
|---------|-----|--------|
| **Container** | `<div>` | `<Box>` or `<View>` |
| **Text** | `<p>`, `<span>` | `<Text>` |
| **Heading** | `<h1>` to `<h6>` | `<Heading>` |
| **Column layout** | `<div className="flex flex-col">` | `<VStack>` |
| **Row layout** | `<div className="flex flex-row">` | `<HStack>` |
| **Spacing** | `className="gap-4"` | `space={4}` |
| **Padding** | `className="p-4"` | `p={4}` |
| **Margin** | `className="mt-4"` | `mt={4}` |
| **Background** | `className="bg-blue-500"` | `bg="blue.500"` |
| **Color** | `className="text-white"` | `color="white"` |
| **Border radius** | `className="rounded-lg"` | `rounded="lg"` |
| **Shadow** | `className="shadow-md"` | `shadow="2"` |
| **Clickable** | `onClick` | `onPress` |
| **Scrollable** | Auto | Wrap in `<ScrollView>` |

---

## Complete Example

### Web Page
```tsx
// src/pages/Example.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save } from 'lucide-react';

export default function Example() {
  const [name, setName] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600 p-4">
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Create Item</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Item name"
          />
          <Button onClick={handleSave} className="w-full">
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
```

### Mobile Screen
```tsx
// src/features/example/screens/ExampleScreen.tsx
import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Box, Heading, VStack, Input, Button, Icon } from 'native-base';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

export default function ExampleScreen() {
  const { t } = useI18n();
  const [name, setName] = useState('');

  return (
    <Box
      flex={1}
      as={LinearGradient}
      colors={['purple.600', 'pink.600']}
      p={4}
    >
      <ScrollView>
        <Box
          maxW="md"
          mx="auto"
          bg="white"
          rounded="lg"
          shadow="2"
        >
          {/* Header */}
          <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
            <Heading size="md">
              {t('example:create.title', 'Create Item')}
            </Heading>
          </Box>

          {/* Content */}
          <VStack space={4} p={4}>
            <Input
              value={name}
              onChangeText={setName}
              placeholder={t('example:create.namePlaceholder', 'Item name')}
            />

            <Button
              onPress={handleSave}
              leftIcon={<Icon as={Ionicons} name="save" size="sm" />}
              w="full"
            >
              {t('common:buttons.save', 'Save')}
            </Button>
          </VStack>
        </Box>
      </ScrollView>
    </Box>
  );
}
```

---

This guide covers 95% of component conversions. For custom components, adapt the patterns shown above.

