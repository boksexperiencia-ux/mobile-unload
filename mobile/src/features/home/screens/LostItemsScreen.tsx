/**
 * LostItemsScreen.tsx
 *
 * Migrated from: src/pages/LostItems.tsx
 * Feature: home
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

interface LostItem {
  id: string;
  item: string;
  lastSeen: string;
  status: 'lost' | 'found' | 'pending';
  member: string;
  description: string;
  finder?: string;
}

export default function LostItems() {
  const [items, setItems] = useState<LostItem[]>([
    { id: '1', item: 'Blue backpack', lastSeen: 'School', status: 'lost', member: 'Emma', description: 'With red stripe', finder: '' },
    { id: '2', item: 'House keys', lastSeen: 'Kitchen table', status: 'found', member: 'John', description: 'Silver keyset', finder: 'Sarah' },
    { id: '3', item: 'Glasses', lastSeen: 'Living room', status: 'pending', member: 'Sarah', description: 'Black frames', finder: '' },
    { id: '4', item: 'Soccer ball', lastSeen: 'Park', status: 'lost', member: 'Emma', description: 'Black and white Adidas' },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    item: '',
    lastSeen: '',
    status: 'lost' as const,
    member: '',
    description: '',
    finder: '',
  });

  const handleAdd = () => {
    if (formData.item && formData.lastSeen && formData.member) {
      const newItem: LostItem = {
        id: Date.now().toString(),
        ...formData,
      };
      setItems([...items, newItem]);
      setFormData({ item: '', lastSeen: '', status: 'lost', member: '', description: '', finder: '' });
      setShowForm(false);
    }
  };

  const handleEdit = (lostItem: LostItem) => {
    setEditingId(lostItem.id);
    setFormData(lostItem);
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (editingId && formData.item && formData.lastSeen && formData.member) {
      setItems(items.map(i => i.id === editingId ? { id: editingId, ...formData } : i));
      setEditingId(null);
      setFormData({ item: '', lastSeen: '', status: 'lost', member: '', description: '', finder: '' });
      setShowForm(false);
    }
  };

  const handleDelete = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'lost': return 'bg-red-100 text-red-700 border-red-200';
      case 'found': return 'bg-green-100 text-green-700 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return '';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'lost': return '❌';
      case 'found': return '✅';
      case 'pending': return '⏳';
      default: return '';
    }
  };

  const lostItems = items.filter(i => i.status === 'lost');
  const foundItems = items.filter(i => i.status === 'found');
  const pendingItems = items.filter(i => i.status === 'pending');

  return (
    <VStack space={6}>
      <AppHeader
        title="🔍 Lost Items"
        subtitle="Track and find family belongings"
        action={{
          label: '+ Report Item',
          onClick: () => { setShowForm(true); setEditingId(null); },
          className: 'bg-slate-500 hover:bg-slate-600',
        }}
      />

      {(lostItems.length > 0 || pendingItems.length > 0) && (
        <Box bg="white" rounded="lg" shadow="2">
          <div>
            {lostItems.length > 0 && (
              <HStack alignItems="center">
                <Icon as={Ionicons} name="alert-circle" size="md" />
                <span>{lostItems.length} item(s) lost</Text>
              </Box>
            )}
            {pendingItems.length > 0 && (
              <HStack alignItems="center">
                <Icon as={Ionicons} name="alert-circle" size="md" />
                <span>{pendingItems.length} pending</Text>
              </Box>
            )}
          </Box>
        </Box>
      )}

      {showForm && (
        <Box bg="white" rounded="lg" shadow="2">
          <HStack alignItems="center">
            <h2>{editingId ? 'Edit' : 'Report'} Lost Item</Heading>
            <button onPress={() => { setShowForm(false); setEditingId(null); }}>
              <Icon as={Ionicons} name="close" size="md" />
            </button>
          </Box>
          <VStack space={4}>
            <Box>
              <label>Item Name</label>
              <Input value={formData.item} onChange={(e) => setFormData({ ...formData, item: e.target.value })} placeholder="Blue backpack" />
            </Box>
            <Box>
              <label>Last Seen Location</label>
              <Input value={formData.lastSeen} onChange={(e) => setFormData({ ...formData, lastSeen: e.target.value })} placeholder="School, Park, Home..." />
            </Box>
            <Box>
              <label>Member</label>
              <Input value={formData.member} onChange={(e) => setFormData({ ...formData, member: e.target.value })} placeholder="Emma" />
            </Box>
            <Box>
              <label>Description</label>
              <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Color, brand, distinctive marks..." />
            </Box>
            <Box>
              <label>Status</label>
              <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}>
                <option value="lost">Lost</option>
                <option value="pending">Pending</option>
                <option value="found">Found</option>
              </select>
            </Box>
            {formData.status === 'found' && (
              <Box>
                <label>Found By</label>
                <Input value={formData.finder} onChange={(e) => setFormData({ ...formData, finder: e.target.value })} placeholder="Name of finder" />
              </Box>
            )}
            <div>
              <Button onPress={editingId ? handleUpdate : handleAdd}>
                {editingId ? 'Update' : 'Report'}
              </Button>
              <Button onPress={() => { setShowForm(false); setEditingId(null); }} variant="outline">Cancel</Button>
            </Box>
          </Box>
        </Box>
      )}

      {lostItems.length > 0 && (
        <VStack space={3}>
          <h2>❌ Lost Items</Heading>
          <VStack>
            {lostItems.map(item => (
              <Card key={item.id}>
                <div>
                  <div>
                    <h3>{item.item}</Heading>
                    <div>
                      <Text>📍 Last seen: <span>{item.lastSeen}</Text></Text>
                      <Text>👤 Member: <span>{item.member}</Text></Text>
                      {item.description && <Text>📝 {item.description}</Text>}
                    </Box>
                  </Box>
                  <div>
                    <Button onPress={() => handleEdit(item)} variant="ghost" size="sm">
                      <Icon as={Ionicons} name="create" size="md" />
                    </Button>
                    <Button onPress={() => handleDelete(item.id)} variant="ghost" size="sm">
                      <Icon as={Ionicons} name="trash" size="md" />
                    </Button>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {pendingItems.length > 0 && (
        <VStack space={3}>
          <h2>⏳ Pending</Heading>
          <VStack>
            {pendingItems.map(item => (
              <Card key={item.id}>
                <div>
                  <div>
                    <h3>{item.item}</Heading>
                    <div>
                      <Text>📍 Last seen: <span>{item.lastSeen}</Text></Text>
                      <Text>👤 Member: <span>{item.member}</Text></Text>
                      {item.description && <Text>📝 {item.description}</Text>}
                    </Box>
                  </Box>
                  <div>
                    <Button onPress={() => handleEdit(item)} variant="ghost" size="sm">
                      <Icon as={Ionicons} name="create" size="md" />
                    </Button>
                    <Button onPress={() => handleDelete(item.id)} variant="ghost" size="sm">
                      <Icon as={Ionicons} name="trash" size="md" />
                    </Button>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {foundItems.length > 0 && (
        <VStack space={3}>
          <h2>✅ Found Items</Heading>
          <VStack>
            {foundItems.map(item => (
              <Card key={item.id}>
                <div>
                  <div>
                    <h3>{item.item}</Heading>
                    <div>
                      <Text>🎉 Found by: <span>{item.finder || 'Unknown'}</Text></Text>
                      <Text>📍 Last seen: <span>{item.lastSeen}</Text></Text>
                      <Text>👤 Member: <span>{item.member}</Text></Text>
                    </Box>
                  </Box>
                  <div>
                    <Button onPress={() => handleDelete(item.id)} variant="ghost" size="sm">
                      <Icon as={Ionicons} name="trash" size="md" />
                    </Button>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {items.length === 0 && !showForm && (
        <Box bg="white" rounded="lg" shadow="2">
          <Text>No items reported. Hopefully nothing is lost!</Text>
        </Box>
      )}
    </Box>
  );
}
