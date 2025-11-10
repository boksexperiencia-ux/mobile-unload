/**
 * RenewalsCalendarScreen.tsx
 *
 * Migrated from: src/pages/RenewalsCalendar.tsx
 * Feature: renewal
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, VStack, HStack, Heading, Text, Button, Input, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface CalendarEvent {
  id: string;
  name: string;
  provider: string;
  type: 'insurance' | 'subscription' | 'warranty' | 'license';
  cost: number;
  date: string;
  status: 'upcoming' | 'due_today' | 'overdue';
  memberAssigned: string;
  icon: React.ReactNode;
  color: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

interface CalendarDay {
  date: Date;
  events: CalendarEvent[];
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
}

const RenewalsCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const [filterMember, setFilterMember] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterProvider, setFilterProvider] = useState<string>('all');

  const events: CalendarEvent[] = [
    {
      id: '1',
      name: 'Netflix Premium',
      provider: 'Netflix',
      type: 'subscription',
      cost: 19.99,
      date: '2024-02-01',
      status: 'upcoming',
      memberAssigned: 'family',
      icon: <Tv />,
      color: 'bg-red-500',
      priority: 'medium',
    },
    {
      id: '2',
      name: 'Health Insurance',
      provider: 'Blue Cross',
      type: 'insurance',
      cost: 450.00,
      date: '2024-01-25',
      status: 'upcoming',
      memberAssigned: 'family',
      icon: <Icon as={Ionicons} name="heart" size="md" />,
      color: 'bg-blue-600',
      priority: 'critical',
    },
    {
      id: '3',
      name: 'Car Insurance',
      provider: 'State Farm',
      type: 'insurance',
      cost: 1200.00,
      date: '2024-03-15',
      status: 'upcoming',
      memberAssigned: 'parents',
      icon: <Car />,
      color: 'bg-green-600',
      priority: 'critical',
    },
    {
      id: '4',
      name: 'iPhone AppleCare+',
      provider: 'Apple',
      type: 'warranty',
      cost: 199.00,
      date: '2024-02-10',
      status: 'upcoming',
      memberAssigned: 'alex',
      icon: <Smartphone />,
      color: 'bg-gray-600',
      priority: 'medium',
    },
    {
      id: '5',
      name: 'Home Security',
      provider: 'ADT',
      type: 'subscription',
      cost: 59.99,
      date: '2024-01-20',
      status: 'overdue',
      memberAssigned: 'family',
      icon: <Shield />,
      color: 'bg-orange-500',
      priority: 'high',
    },
  ];

  const familyMembers = [
    { id: 'all', name: 'All Members', avatar: '👨‍👩‍👧‍👦' },
    { id: 'family', name: 'Whole Family', avatar: '👨‍👩‍👧‍👦' },
    { id: 'parents', name: 'Parents', avatar: '👨‍👩' },
    { id: 'mom', name: 'Mom', avatar: '���‍💼' },
    { id: 'dad', name: 'Dad', avatar: '👨‍💻' },
    { id: 'alex', name: 'Alex', avatar: '👦' },
    { id: 'sofia', name: 'Sofia', avatar: '👧' },
  ];

  const providers = [
    'all', 'Netflix', 'Blue Cross', 'State Farm', 'Apple', 'ADT', 'Disney+', 'Spotify'
  ];

  const types = [
    { value: 'all', label: 'All Types' },
    { value: 'insurance', label: 'Insurance' },
    { value: 'subscription', label: 'Subscriptions' },
    { value: 'warranty', label: 'Warranties' },
    { value: 'license', label: 'Licenses' },
  ];

  const getCalendarDays = (): CalendarDay[] => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const endDate = new Date(lastDay);
    endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()));
    
    const days: CalendarDay[] = [];
    const currentDayDate = new Date(startDate);
    
    while (currentDayDate <= endDate) {
      const dateStr = currentDayDate.toISOString().split('T')[0];
      
      let dayEvents = events.filter(event => event.date === dateStr);
      
      // Apply filters
      if (filterMember !== 'all') {
        dayEvents = dayEvents.filter(event => event.memberAssigned === filterMember);
      }
      
      if (filterType !== 'all') {
        dayEvents = dayEvents.filter(event => event.type === filterType);
      }
      
      if (filterProvider !== 'all') {
        dayEvents = dayEvents.filter(event => event.provider === filterProvider);
      }
      
      const today = new Date();
      const isToday = dateStr === today.toISOString().split('T')[0];
      const isCurrentMonth = currentDayDate.getMonth() === month;
      const isWeekend = currentDayDate.getDay() === 0 || currentDayDate.getDay() === 6;
      
      days.push({
        date: new Date(currentDayDate),
        events: dayEvents,
        isCurrentMonth,
        isToday,
        isWeekend,
      });
      
      currentDayDate.setDate(currentDayDate.getDate() + 1);
    }
    
    return days;
  };

  const calendarDays = getCalendarDays();
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  
  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'border-red-400 bg-red-500/20';
      case 'high': return 'border-orange-400 bg-orange-500/20';
      case 'medium': return 'border-yellow-400 bg-yellow-500/20';
      case 'low': return 'border-green-400 bg-green-500/20';
      default: return 'border-blue-400 bg-blue-500/20';
    }
  };

  const getStatusIcon = (event: CalendarEvent) => {
    switch (event.status) {
      case 'overdue': return <AlertTriangle />;
      case 'due_today': return <Clock />;
      default: return <Icon as={Ionicons} name="calendar" size="md" />;
    }
  };

  const getTotalCostForMonth = () => {
    const monthEvents = events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.getMonth() === currentDate.getMonth() && 
             eventDate.getFullYear() === currentDate.getFullYear();
    });
    return monthEvents.reduce((sum, event) => sum + event.cost, 0);
  };

  const DayCell: React.FC<{ day: CalendarDay }> = ({ day }) => {
    const hasEvents = day.events.length > 0;
    const hasUrgentEvents = day.events.some(event => event.priority === 'critical' || event.status === 'overdue');
    
    return (
      <button
        onPress={() => setSelectedDay(day)}
        className={`aspect-square p-1 border border-white/20 transition-all duration-200 hover:bg-white/20 ${
          !day.isCurrentMonth 
            ? 'opacity-40 bg-white/5' 
            : day.isToday 
              ? 'bg-gradient-to-br from-yellow-400/20 to-orange-400/20 border-yellow-400/40' 
              : day.isWeekend
                ? 'bg-white/5'
                : 'bg-white/10'
        } ${hasEvents ? 'hover:scale-105' : ''}`}
      >
        <div>
          <div className={`text-xs font-bold mb-1 ${
            day.isToday ? 'text-yellow-300' : hasUrgentEvents ? 'text-red-300' : 'text-white'
          }`}>
            {day.date.getDate()}
          </Box>
          
          {hasEvents && (
            <div>
              {day.events.slice(0, 3).map((event, index) => (
                <div
                  key={event.id}
                  className={`${event.color} rounded-sm px-1 py-0.5 text-xs text-white flex items-center gap-1 truncate ${getPriorityColor(event.priority)}`}
                  title={`${event.name} - $${event.cost}`}
                >
                  {event.icon}
                  <span>${event.cost}</Text>
                  {event.status === 'overdue' && <AlertTriangle />}
                </Box>
              ))}
              
              {day.events.length > 3 && (
                <div>
                  +{day.events.length - 3} more
                </Box>
              )}
            </Box>
          )}
        </Box>
      </button>
    );
  };

  return (
    <div>
      <div>
        {/* Header */}
        <HStack alignItems="center">
          <Box>
            <h1>
              <Icon as={Ionicons} name="calendar" size="md" />
              Renewals Calendar
              <Sparkles />
            </Heading>
            <Text>View all your renewals and due dates in calendar format</Text>
          </Box>
          
          <Button>
            <Icon as={Ionicons} name="add" size="md" />
            Add Subscription
          </Button>
        </Box>

        {/* Filters */}
        <Box bg="white" rounded="lg" shadow="2">
          <VStack space={4} p={4}>
            <VStack>
              <HStack alignItems="center">
                <Filter />
                <span>Filters:</Text>
              </Box>
              
              <div>
                <Select value={filterMember} onValueChange={setFilterMember}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {familyMembers.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        <HStack alignItems="center">
                          <Text>{member.avatar}</Text>
                          {member.name}
                        </Box>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {types.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select value={filterProvider} onValueChange={setFilterProvider}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((provider) => (
                      <SelectItem key={provider} value={provider}>
                        {provider === 'all' ? 'All Providers' : provider}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Box>
            </Box>
          </VStack>
        </Box>

        {/* Month Summary */}
        <VStack>
          <Box bg="white" rounded="lg" shadow="2">
            <VStack space={4} p={4}>
              <HStack alignItems="center">
                <Box>
                  <Text>This Month</Text>
                  <Text>${getTotalCostForMonth().toFixed(2)}</Text>
                </Box>
                <Icon as={Ionicons} name="cash" size="md" />
              </Box>
            </VStack>
          </Box>

          <Box bg="white" rounded="lg" shadow="2">
            <VStack space={4} p={4}>
              <HStack alignItems="center">
                <Box>
                  <Text>Renewals</Text>
                  <Text>
                    {events.filter(e => {
                      const date = new Date(e.date);
                      return date.getMonth() === currentDate.getMonth() && date.getFullYear() === currentDate.getFullYear();
                    }).length}
                  </Text>
                </Box>
                <Icon as={Ionicons} name="calendar" size="md" />
              </Box>
            </VStack>
          </Box>

          <Box bg="white" rounded="lg" shadow="2">
            <VStack space={4} p={4}>
              <HStack alignItems="center">
                <Box>
                  <Text>Critical Items</Text>
                  <Text>
                    {events.filter(e => e.priority === 'critical').length}
                  </Text>
                </Box>
                <AlertTriangle />
              </Box>
            </VStack>
          </Box>

          <Box bg="white" rounded="lg" shadow="2">
            <VStack space={4} p={4}>
              <HStack alignItems="center">
                <Box>
                  <Text>Overdue</Text>
                  <Text>
                    {events.filter(e => e.status === 'overdue').length}
                  </Text>
                </Box>
                <Clock />
              </Box>
            </VStack>
          </Box>
        </Box>

        {/* Calendar */}
        <Box bg="white" rounded="lg" shadow="2">
          <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
            <HStack alignItems="center">
              <Button
                variant="ghost"
                onPress={() => navigateMonth('prev')}
              >
                <Icon as={Ionicons} name="chevron-back" size="md" />
              </Button>
              
              <h2>{monthName}</Heading>
              
              <Button
                variant="ghost"
                onPress={() => navigateMonth('next')}
              >
                <Icon as={Ionicons} name="chevron-forward" size="md" />
              </Button>
            </Box>
          </Box>
          
          <VStack space={4} p={4}>
            <VStack>
              {/* Week day headers */}
              {weekDays.map((day) => (
                <div key={day}>
                  {day}
                </Box>
              ))}
              
              {/* Calendar days */}
              {calendarDays.map((day, index) => (
                <DayCell key={index} day={day} />
              ))}
            </Box>
          </VStack>
        </Box>

        {/* Day Detail Modal */}
        <Dialog open={!!selectedDay} onOpenChange={() => setSelectedDay(null)}>
          <DialogContent>
            {selectedDay && (
              <>
                <DialogHeader>
                  <DialogTitle>
                    <Icon as={Ionicons} name="calendar" size="md" />
                    {selectedDay.date.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedDay.events.length} renewal{selectedDay.events.length !== 1 ? 's' : ''} scheduled for this day
                  </DialogDescription>
                </DialogHeader>
                
                <VStack space={4}>
                  {selectedDay.events.length === 0 ? (
                    <div>
                      <Icon as={Ionicons} name="calendar" size="md" />
                      <Text>No renewals scheduled for this day</Text>
                    </Box>
                  ) : (
                    selectedDay.events.map((event) => (
                      <Card key={event.id}>
                        <VStack space={4} p={4}>
                          <div>
                            <HStack alignItems="center">
                              <div className={`p-2 rounded-lg ${event.color} text-white`}>
                                {event.icon}
                              </Box>
                              <Box>
                                <h3>{event.name}</Heading>
                                <Text>{event.provider}</Text>
                                <HStack alignItems="center">
                                  <Badge className={getPriorityColor(event.priority)}>
                                    {event.priority}
                                  </Badge>
                                  <Badge variant="outline">
                                    {event.type}
                                  </Badge>
                                  {getStatusIcon(event)}
                                </Box>
                              </Box>
                            </Box>
                            
                            <div>
                              <div>${event.cost.toFixed(2)}</Box>
                              <div>
                                {familyMembers.find(m => m.id === event.memberAssigned)?.name}
                              </Box>
                            </Box>
                          </Box>
                        </VStack>
                      </Box>
                    ))
                  )}
                  
                  {selectedDay.events.length > 0 && (
                    <div>
                      <div>
                        <span>Total for this day:</Text>
                        <span>
                          ${selectedDay.events.reduce((sum, event) => sum + event.cost, 0).toFixed(2)}
                        </Text>
                      </Box>
                    </Box>
                  )}
                </Box>
              </>
            )}
          </DialogContent>
        </Dialog>
      </Box>
    </Box>
  );
};

export default RenewalsCalendar;
