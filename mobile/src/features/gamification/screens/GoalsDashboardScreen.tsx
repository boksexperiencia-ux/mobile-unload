/**
 * GoalsDashboardScreen.tsx
 *
 * Migrated from: src/pages/GoalsDashboard.tsx
 * Feature: gamification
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

type { Goal, GoalStats as GoalStatsType, AIMotivationalMessage } from '@/types/goal';
import { useToast } from '@/hooks/use-toast';

export default function GoalsDashboard() {
  const { toast } = useToast();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [goals, setGoals] = useState<Goal[]>([]);
  const [stats, setStats] = useState<GoalStatsType | null>(null);
  const [messages, setMessages] = useState<AIMotivationalMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      setIsLoading(true);
      const result = await fetchGoals();
      if (result.success && result.data) {
        setGoals(result.data);
      }

      const statsResult = await getGoalStats();
      if (statsResult.success && statsResult.data) {
        setStats(statsResult.data);
      }
    } catch (error) {
      toast({
        title: "Error loading goals",
        description: "Failed to load your goals. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (goalId: string) => {
    window.location.href = `/goals/${goalId}/edit`;
  };

  const handleDelete = async (goalId: string) => {
    if (confirm('Are you sure you want to delete this goal?')) {
      try {
        const result = await deleteGoal(goalId);
        if (result.success) {
          setGoals(goals.filter(g => g.id !== goalId));
          toast({
            title: "Goal deleted",
            description: "The goal has been removed from your list."
          });
        }
      } catch (error) {
        toast({
          title: "Error deleting goal",
          description: "Failed to delete the goal. Please try again.",
          variant: "destructive"
        });
      }
    }
  };

  const handleStatusChange = async (goalId: string, newStatus: Goal['status']) => {
    try {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;

      const result = await updateGoal(goalId, { status: newStatus });
      if (result.success) {
        setGoals(goals.map(g => g.id === goalId ? { ...g, status: newStatus } : g));
        const statusLabel = newStatus === 'paused' ? 'paused' : newStatus === 'active' ? 'resumed' : newStatus;
        toast({
          title: "Goal updated",
          description: `Goal has been ${statusLabel}.`
        });
      }
    } catch (error) {
      toast({
        title: "Error updating goal",
        description: "Failed to update the goal. Please try again.",
        variant: "destructive"
      });
    }
  };

  const filteredGoals = goals.filter(goal => {
    const matchesSearch = goal.title.toLowerCase().includes(search.toLowerCase()) ||
                         goal.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' ||
                         (filter === 'active' && goal.status === 'active') ||
                         (filter === 'completed' && goal.status === 'completed') ||
                         (filter === 'paused' && goal.status === 'paused') ||
                         (filter === goal.category);
    return matchesSearch && matchesFilter;
  });

  const categories = ['finances', 'health', 'education', 'household', 'personal', 'family', 'other'];

  return (
    <div>
      {/* Header Section */}
      <div>
        <div>
          <HStack alignItems="center">
            <Box>
              <h1>
                <Target />
                Family Goals
                <Sparkles />
              </Heading>
              <Text>
                🌟 Achieve amazing things together as a family! Track progress, celebrate milestones, and earn rewards.
              </Text>
            </Box>
            <Button
              size="lg"
              asChild
            >
              <Link to="/goals/create">
                <Icon as={Ionicons} name="add" size="md" />
                Create New Goal
              </Link>
            </Button>
          </Box>

          {/* Stats Grid */}
          <StatsGrid stats={stats || undefined} isLoading={isLoading} />
        </Box>
      </Box>

      {/* Main Content Grid */}
      <VStack>
        {/* Goals List */}
        <div>
          {/* Search and Filters */}
          <Box bg="white" rounded="lg" shadow="2">
            <VStack space={4} p={4}>
              <VStack>
                <HStack alignItems="center">
                  <div>
                    <Icon as={Ionicons} name="search" size="md" />
                    <Input
                      placeholder="Search goals..."
                      value={search}
                      onChangeText={(text) => setSearch(text)}
                    />
                  </Box>
                  <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Goals</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Box>

                <HStack alignItems="center">
                  <Button
                    variant={view === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onPress={() => setView('grid')}
                  >
                    <Grid3X3 />
                  </Button>
                  <Button
                    variant={view === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onPress={() => setView('list')}
                  >
                    <List />
                  </Button>
                </Box>
              </Box>
            </VStack>
          </Box>

          {/* Goals Grid/List */}
          {isLoading ? (
            <div className={`grid gap-6 ${view === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <VStack space={4} p={4}>
                    <div />
                  </VStack>
                </Box>
              ))}
            </Box>
          ) : filteredGoals.length > 0 ? (
            <div className={`grid gap-6 ${view === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
              {filteredGoals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </Box>
          ) : (
            <Box bg="white" rounded="lg" shadow="2">
              <VStack>
                <div>
                  <Target />
                </Box>
                <Box>
                  <h3>No Goals Found</Heading>
                  <Text>
                    {search || filter !== 'all'
                      ? 'Try adjusting your search or filters'
                      : 'Create your first family goal to get started!'
                    }
                  </Text>
                  <Button
                    asChild
                  >
                    <Link to="/goals/create">
                      <Icon as={Ionicons} name="add" size="md" />
                      Create Your First Goal
                    </Link>
                  </Button>
                </Box>
              </Box>
            </Box>
          )}
        </Box>

        {/* Sidebar - Motivation & Stats */}
        <VStack space={6}>
          {/* Quick Stats */}
          <Box bg="white" rounded="lg" shadow="2">
            <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
              <CardTitle>
                <TrendingUp />
                Quick Stats
              </Heading>
            </Box>
            <VStack space={4} p={4}>
              {stats ? (
                <>
                  <HStack alignItems="center">
                    <span>Total Goals</Text>
                    <span>{stats.totalGoals}</Text>
                  </Box>
                  <div />
                  <HStack alignItems="center">
                    <span>Active</Text>
                    <span>{stats.activeGoals}</Text>
                  </Box>
                  <HStack alignItems="center">
                    <span>Completion Rate</Text>
                    <span>{Math.round(stats.completionRate)}%</Text>
                  </Box>
                  <HStack alignItems="center">
                    <span>Streak</Text>
                    <span>{stats.streakDays}d</Text>
                  </Box>
                </>
              ) : (
                <div />
              )}
            </VStack>
          </Box>

          {/* Motivation Feed */}
          <Box>
            <h3>Motivation</Heading>
            <MotivationFeed
              messages={messages}
              isLoading={isLoading}
              maxMessages={2}
            />
          </Box>

          {/* Tips Card */}
          <Box bg="white" rounded="lg" shadow="2">
            <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
              <CardTitle>💡 Pro Tips</Heading>
            </Box>
            <VStack space={4} p={4}>
              <Text>✓ Break big goals into smaller subgoals</Text>
              <Text>✓ Set realistic deadlines</Text>
              <Text>✓ Track progress regularly</Text>
              <Text>✓ Celebrate small wins</Text>
              <Text>✓ Involve the whole family</Text>
            </VStack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
