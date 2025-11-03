import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'calendar_events';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  allDay: boolean;
  location?: string;
  attendees?: string[];
  reminders?: number[]; // minutes before event
  recurrence?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    endDate?: string;
  };
  createdAt: string;
  updatedAt: string;
  userId: string;
}

// Mock data for development
const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: 'event_1',
    title: 'Family Dinner',
    description: 'Weekly family dinner at home',
    startDate: '2024-02-15T18:00:00Z',
    endDate: '2024-02-15T19:30:00Z',
    allDay: false,
    location: 'Home',
    attendees: ['user_123', 'user_456', 'user_789'],
    reminders: [30, 15],
    recurrence: {
      frequency: 'weekly',
      interval: 1,
    },
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    userId: 'user_123',
  },
];

const generateId = () => `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const getEvents = async (): Promise<{ success: boolean; data?: CalendarEvent[]; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const events = stored ? JSON.parse(stored) : MOCK_EVENTS;
    
    // Save mock data if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_EVENTS));
    }
    
    return { success: true, data: events };
  } catch (error) {
    return { success: false, error: 'Failed to fetch events' };
  }
};

export const createEvent = async (eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'userId'>, familyId?: string, userId?: string): Promise<{ success: boolean; data?: CalendarEvent; error?: string }> => {
  try {
    const eventsResult = await getEvents();
    if (!eventsResult.success || !eventsResult.data) {
      return { success: false, error: 'Failed to load events' };
    }
    
    const events = eventsResult.data;
    const newEvent: CalendarEvent = {
      id: generateId(),
      ...eventData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId: 'user_123', // In real app, get from auth context
    };
    
    events.push(newEvent);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    
    return { success: true, data: newEvent };
  } catch (error) {
    return { success: false, error: 'Failed to create event' };
  }
};

export const updateEvent = async (eventId: string, eventData: Partial<Omit<CalendarEvent, 'id' | 'createdAt' | 'userId'>>): Promise<{ success: boolean; data?: CalendarEvent; error?: string }> => {
  try {
    const eventsResult = await getEvents();
    if (!eventsResult.success || !eventsResult.data) {
      return { success: false, error: 'Failed to load events' };
    }
    
    const events = eventsResult.data;
    const eventIndex = events.findIndex(e => e.id === eventId);
    
    if (eventIndex === -1) {
      return { success: false, error: 'Event not found' };
    }
    
    events[eventIndex] = {
      ...events[eventIndex],
      ...eventData,
      updatedAt: new Date().toISOString(),
    };
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    
    return { success: true, data: events[eventIndex] };
  } catch (error) {
    return { success: false, error: 'Failed to update event' };
  }
};

export const deleteEvent = async (eventId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const eventsResult = await getEvents();
    if (!eventsResult.success || !eventsResult.data) {
      return { success: false, error: 'Failed to load events' };
    }
    
    const events = eventsResult.data.filter(e => e.id !== eventId);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete event' };
  }
};

export const getEventsByDateRange = async (startDate: string, endDate: string): Promise<{ success: boolean; data?: CalendarEvent[]; error?: string }> => {
  try {
    const eventsResult = await getEvents();
    if (!eventsResult.success || !eventsResult.data) {
      return { success: false, error: 'Failed to load events' };
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const filteredEvents = eventsResult.data.filter(event => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      
      return (eventStart >= start && eventStart <= end) || 
             (eventEnd >= start && eventEnd <= end) ||
             (eventStart <= start && eventEnd >= end);
    });
    
    return { success: true, data: filteredEvents };
  } catch (error) {
    return { success: false, error: 'Failed to fetch events by date range' };
  }
};