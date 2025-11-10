/**
 * MovePlanningScreen.tsx
 *
 * Migrated from: src/pages/MovePlanning.tsx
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

interface MoveTask {
  id: string;
  title: string;
  category: string;
  completed: boolean;
  completedDate?: string;
}

interface MovePlan {
  id: string;
  newAddress: string;
  moveDate: string;
  budget: number;
  tasks: MoveTask[];
}

export default function MovePlanning() {
  const [movePlans, setMovePlans] = useState<MovePlan[]>([
    {
      id: '1',
      newAddress: '123 Oak Street, Springfield',
      moveDate: '2025-04-15',
      budget: 8000,
      tasks: [
        { id: 't1', title: 'Pack bedroom', category: 'Packing', completed: true, completedDate: '2025-04-01' },
        { id: 't2', title: 'Pack kitchen', category: 'Packing', completed: false },
        { id: 't3', title: 'Book movers', category: 'Services', completed: true, completedDate: '2025-03-15' },
        { id: 't4', title: 'Update address', category: 'Admin', completed: false },
      ],
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    newAddress: '',
    moveDate: '',
    budget: 0,
  });

  const handleAdd = () => {
    if (formData.newAddress && formData.moveDate && formData.budget > 0) {
      const newPlan: MovePlan = {
        id: Date.now().toString(),
        ...formData,
        tasks: [],
      };
      setMovePlans([...movePlans, newPlan]);
      setFormData({ newAddress: '', moveDate: '', budget: 0 });
      setShowForm(false);
    }
  };

  const handleEdit = (plan: MovePlan) => {
    setEditingId(plan.id);
    setFormData({
      newAddress: plan.newAddress,
      moveDate: plan.moveDate,
      budget: plan.budget,
    });
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (editingId && formData.newAddress && formData.moveDate) {
      setMovePlans(movePlans.map(p => p.id === editingId ? {
        id: editingId,
        ...formData,
        tasks: movePlans.find(mp => mp.id === editingId)?.tasks || [],
      } : p));
      setEditingId(null);
      setFormData({ newAddress: '', moveDate: '', budget: 0 });
      setShowForm(false);
    }
  };

  const handleDelete = (id: string) => {
    setMovePlans(movePlans.filter(p => p.id !== id));
  };

  const toggleTaskComplete = (planId: string, taskId: string) => {
    setMovePlans(movePlans.map(p => p.id === planId ? {
      ...p,
      tasks: p.tasks.map(t => t.id === taskId ? {
        ...t,
        completed: !t.completed,
        completedDate: !t.completed ? new Date().toISOString().split('T')[0] : undefined,
      } : t),
    } : p));
  };

  const addTask = (planId: string, taskTitle: string) => {
    if (taskTitle.trim()) {
      setMovePlans(movePlans.map(p => p.id === planId ? {
        ...p,
        tasks: [...p.tasks, { id: `t${Date.now()}`, title: taskTitle, category: 'General', completed: false }],
      } : p));
    }
  };

  return (
    <VStack space={6}>
      <AppHeader
        title="🏡 Move Planning"
        subtitle="Organize your family move"
        action={{
          label: '+ Plan Move',
          onClick: () => { setShowForm(true); setEditingId(null); },
          className: 'bg-amber-600 hover:bg-amber-700',
        }}
      />

      {showForm && (
        <Box bg="white" rounded="lg" shadow="2">
          <HStack alignItems="center">
            <h2>{editingId ? 'Edit' : 'Plan New'} Move</Heading>
            <button onPress={() => { setShowForm(false); setEditingId(null); }}>
              <Icon as={Ionicons} name="close" size="md" />
            </button>
          </Box>
          <VStack space={4}>
            <Box>
              <label>New Address</label>
              <Input value={formData.newAddress} onChange={(e) => setFormData({ ...formData, newAddress: e.target.value })} placeholder="123 Oak Street, Springfield" />
            </Box>
            <Box>
              <label>Move Date</label>
              <Input type="date" value={formData.moveDate} onChange={(e) => setFormData({ ...formData, moveDate: e.target.value })} />
            </Box>
            <Box>
              <label>Budget ($)</label>
              <Input type="number" value={formData.budget} onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })} min="0" step="100" />
            </Box>
            <div>
              <Button onPress={editingId ? handleUpdate : handleAdd}>
                {editingId ? 'Update' : 'Plan'}
              </Button>
              <Button onPress={() => { setShowForm(false); setEditingId(null); }} variant="outline">Cancel</Button>
            </Box>
          </Box>
        </Box>
      )}

      <VStack>
        {movePlans.map(plan => {
          const completedTasks = plan.tasks.filter(t => t.completed).length;
          const progress = plan.tasks.length > 0 ? Math.round((completedTasks / plan.tasks.length) * 100) : 0;

          return (
            <Card key={plan.id}>
              <div>
                <div>
                  <HStack alignItems="center">
                    <Icon as={Ionicons} name="location" size="md" />
                    <h3>{plan.newAddress}</Heading>
                  </Box>
                  <Text>Moving: {plan.moveDate} | Budget: ${plan.budget}</Text>
                </Box>
                <div>
                  <Button onPress={() => handleEdit(plan)} variant="ghost" size="sm">
                    <Icon as={Ionicons} name="create" size="md" />
                  </Button>
                  <Button onPress={() => handleDelete(plan.id)} variant="ghost" size="sm">
                    <Icon as={Ionicons} name="trash" size="md" />
                  </Button>
                </Box>
              </Box>

              <div>
                <HStack alignItems="center">
                  <span>Progress</Text>
                  <span>{completedTasks}/{plan.tasks.length}</Text>
                </Box>
                <div>
                  <div style={{ width: `${progress}%` }} />
                </Box>
              </Box>

              <VStack space={2}>
                {plan.tasks.map(task => (
                  <div
                    key={task.id}
                    onPress={() => toggleTaskComplete(plan.id, task.id)}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      task.completed
                        ? 'bg-green-50 border border-green-200'
                        : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <HStack alignItems="center">
                      <div className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
                        task.completed ? 'bg-green-600 border-green-600' : 'border-gray-300'
                      }`}>
                        {task.completed && <Icon as={Ionicons} name="checkmark" size="md" />}
                      </Box>
                      <div>
                        <span className={task.completed ? 'text-gray-600 line-through' : 'text-gray-900 font-medium'}>
                          {task.title}
                        </Text>
                        <span>{task.category}</Text>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          );
        })}
      </Box>

      {movePlans.length === 0 && !showForm && (
        <Box bg="white" rounded="lg" shadow="2">
          <Text>No moves planned yet. Let's organize your new home!</Text>
        </Box>
      )}
    </Box>
  );
}
