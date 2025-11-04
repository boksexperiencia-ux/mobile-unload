/**
 * Mock Data Generator
 * Generates realistic mock data for a family using the app for one month
 * This helps with UI/UX review and development
 */

import { format, subDays, addDays, startOfMonth, endOfMonth } from 'date-fns';

// Mock Family Members
export const mockFamily = {
  id: 'family-001',
  name: 'The Rodriguez Family',
  members: [
    {
      id: 'user-001',
      name: 'Maria Rodriguez',
      role: 'parent',
      avatar: '👩',
      email: 'maria@example.com',
      age: 38,
      points: 1250,
      level: 8,
    },
    {
      id: 'user-002',
      name: 'Carlos Rodriguez',
      role: 'parent',
      avatar: '👨',
      email: 'carlos@example.com',
      age: 40,
      points: 980,
      level: 7,
    },
    {
      id: 'user-003',
      name: 'Sofia Rodriguez',
      role: 'child',
      avatar: '👧',
      email: 'sofia@example.com',
      age: 12,
      points: 2100,
      level: 12,
    },
    {
      id: 'user-004',
      name: 'Diego Rodriguez',
      role: 'child',
      avatar: '👦',
      email: 'diego@example.com',
      age: 9,
      points: 1650,
      level: 10,
    },
    {
      id: 'user-005',
      name: 'Isabella Rodriguez',
      role: 'child',
      avatar: '👶',
      email: 'isabella@example.com',
      age: 5,
      points: 850,
      level: 5,
    },
  ],
};

// Helper function to get random item from array
const random = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Helper function to get random number in range
const randomInRange = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// Helper function to get date in the past month
const getRandomDateInPastMonth = (): Date => {
  const daysAgo = randomInRange(0, 30);
  return subDays(new Date(), daysAgo);
};

// Generate Budget Data
export const generateMockBudgetData = () => {
  const categories = [
    { id: 'groceries', name: 'Groceries', icon: '🛒', budget: 800 },
    { id: 'utilities', name: 'Utilities', icon: '💡', budget: 300 },
    { id: 'entertainment', name: 'Entertainment', icon: '🎬', budget: 200 },
    { id: 'dining', name: 'Dining Out', icon: '🍽️', budget: 300 },
    { id: 'transportation', name: 'Transportation', icon: '🚗', budget: 400 },
    { id: 'healthcare', name: 'Healthcare', icon: '⚕️', budget: 250 },
    { id: 'education', name: 'Education', icon: '📚', budget: 350 },
    { id: 'clothing', name: 'Clothing', icon: '👕', budget: 200 },
    { id: 'savings', name: 'Savings', icon: '💰', budget: 500 },
  ];

  const transactions: any[] = [];
  const transactionTypes = [
    // Groceries
    { category: 'groceries', merchant: 'Whole Foods', amount: [45, 120] },
    { category: 'groceries', merchant: 'Trader Joe\'s', amount: [35, 85] },
    { category: 'groceries', merchant: 'Safeway', amount: [55, 150] },
    // Utilities
    { category: 'utilities', merchant: 'PG&E', amount: [80, 150] },
    { category: 'utilities', merchant: 'Comcast Internet', amount: [70, 90] },
    { category: 'utilities', merchant: 'Water District', amount: [40, 60] },
    // Entertainment
    { category: 'entertainment', merchant: 'Netflix', amount: [15, 20] },
    { category: 'entertainment', merchant: 'Movie Theater', amount: [40, 80] },
    { category: 'entertainment', merchant: 'Spotify', amount: [10, 15] },
    { category: 'entertainment', merchant: 'Zoo Tickets', amount: [60, 100] },
    // Dining
    { category: 'dining', merchant: 'Pizza Palace', amount: [30, 60] },
    { category: 'dining', merchant: 'Olive Garden', amount: [50, 90] },
    { category: 'dining', merchant: 'Starbucks', amount: [5, 15] },
    { category: 'dining', merchant: 'Chipotle', amount: [25, 45] },
    // Transportation
    { category: 'transportation', merchant: 'Shell Gas', amount: [45, 70] },
    { category: 'transportation', merchant: 'Car Wash', amount: [15, 25] },
    { category: 'transportation', merchant: 'Uber', amount: [12, 35] },
    // Healthcare
    { category: 'healthcare', merchant: 'CVS Pharmacy', amount: [20, 80] },
    { category: 'healthcare', merchant: 'Dr. Smith Office', amount: [35, 150] },
    // Education
    { category: 'education', merchant: 'School Supplies', amount: [30, 80] },
    { category: 'education', merchant: 'Piano Lessons', amount: [60, 80] },
    { category: 'education', merchant: 'Soccer Registration', amount: [100, 150] },
    // Clothing
    { category: 'clothing', merchant: 'Target', amount: [40, 100] },
    { category: 'clothing', merchant: 'Old Navy', amount: [35, 85] },
  ];

  // Generate 60-80 transactions over the past month
  const numTransactions = randomInRange(60, 80);
  for (let i = 0; i < numTransactions; i++) {
    const txType = random(transactionTypes);
    const date = getRandomDateInPastMonth();
    const amount = randomInRange(txType.amount[0], txType.amount[1]);

    transactions.push({
      id: `tx-${i + 1}`,
      date: date.toISOString(),
      merchant: txType.merchant,
      amount: -amount, // Negative for expenses
      category: txType.category,
      categoryName: categories.find(c => c.id === txType.category)?.name,
      type: 'expense',
      userId: random(mockFamily.members).id,
      notes: '',
    });
  }

  // Add some income transactions
  const incomeTransactions = [
    { date: subDays(new Date(), 15), merchant: 'Salary - Maria', amount: 3500 },
    { date: subDays(new Date(), 15), merchant: 'Salary - Carlos', amount: 4200 },
    { date: subDays(new Date(), 20), merchant: 'Freelance Work', amount: 850 },
  ];

  incomeTransactions.forEach((income, idx) => {
    transactions.push({
      id: `income-${idx + 1}`,
      date: income.date.toISOString(),
      merchant: income.merchant,
      amount: income.amount,
      category: 'income',
      categoryName: 'Income',
      type: 'income',
      userId: mockFamily.members[idx % 2].id,
      notes: '',
    });
  });

  // Sort by date (most recent first)
  transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Calculate spending by category
  const spendingByCategory = categories.map(cat => {
    const spent = transactions
      .filter(tx => tx.category === cat.id && tx.amount < 0)
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

    return {
      ...cat,
      spent: Math.round(spent),
      remaining: cat.budget - Math.round(spent),
      percentage: Math.round((spent / cat.budget) * 100),
    };
  });

  return {
    categories,
    transactions,
    spendingByCategory,
    totalIncome: incomeTransactions.reduce((sum, tx) => sum + tx.amount, 0),
    totalExpenses: Math.abs(transactions.filter(tx => tx.amount < 0).reduce((sum, tx) => sum + tx.amount, 0)),
  };
};

// Generate Calendar Data
export const generateMockCalendarData = () => {
  const eventTypes = [
    { type: 'family', title: 'Family Game Night', icon: '🎮', color: '#8B5CF6' },
    { type: 'family', title: 'Movie Night', icon: '🎬', color: '#8B5CF6' },
    { type: 'school', title: 'Parent-Teacher Conference', icon: '🏫', color: '#3B82F6' },
    { type: 'school', title: 'School Field Trip', icon: '🚌', color: '#3B82F6' },
    { type: 'school', title: 'Science Fair', icon: '🔬', color: '#3B82F6' },
    { type: 'medical', title: 'Dentist Appointment', icon: '🦷', color: '#EF4444' },
    { type: 'medical', title: 'Doctor Checkup', icon: '⚕️', color: '#EF4444' },
    { type: 'sports', title: 'Soccer Practice', icon: '⚽', color: '#10B981' },
    { type: 'sports', title: 'Soccer Game', icon: '🏆', color: '#10B981' },
    { type: 'sports', title: 'Swimming Lesson', icon: '🏊', color: '#10B981' },
    { type: 'birthday', title: 'Birthday Party', icon: '🎂', color: '#F59E0B' },
    { type: 'chore', title: 'Grocery Shopping', icon: '🛒', color: '#6366F1' },
    { type: 'personal', title: 'Hair Appointment', icon: '💇', color: '#EC4899' },
    { type: 'work', title: 'Work Meeting', icon: '💼', color: '#64748B' },
  ];

  const events = [];

  // Generate 30-40 events over the next month
  for (let i = 0; i < 35; i++) {
    const daysFromNow = randomInRange(-15, 45); // Some past, mostly future
    const date = addDays(new Date(), daysFromNow);
    const eventType = random(eventTypes);
    const hour = randomInRange(8, 20);
    const duration = random([1, 1.5, 2, 3]);

    const startTime = new Date(date);
    startTime.setHours(hour, 0, 0, 0);

    const endTime = new Date(startTime);
    endTime.setHours(hour + duration, 0, 0, 0);

    events.push({
      id: `event-${i + 1}`,
      title: eventType.title,
      description: `${eventType.title} for the family`,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      type: eventType.type,
      color: eventType.color,
      icon: eventType.icon,
      location: random(['Home', 'School', 'Community Center', 'Park', 'Library', '']),
      attendees: [random(mockFamily.members).id],
      isRecurring: Math.random() > 0.8,
      reminders: [
        { type: 'notification', minutesBefore: 60 },
      ],
    });
  }

  // Add some recurring weekly events
  const recurringEvents = [
    { day: 1, title: 'Soccer Practice', time: 16, type: 'sports' },
    { day: 3, title: 'Piano Lesson', time: 15, type: 'personal' },
    { day: 5, title: 'Family Dinner Out', time: 18, type: 'family' },
  ];

  recurringEvents.forEach((recurring, idx) => {
    for (let week = 0; week < 4; week++) {
      const date = addDays(new Date(), (week * 7) + recurring.day - new Date().getDay());
      const startTime = new Date(date);
      startTime.setHours(recurring.time, 0, 0, 0);
      const endTime = new Date(startTime);
      endTime.setHours(recurring.time + 1, 0, 0, 0);

      events.push({
        id: `recurring-${idx}-${week}`,
        title: recurring.title,
        description: `Weekly ${recurring.title}`,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        type: recurring.type,
        color: eventTypes.find(e => e.type === recurring.type)?.color || '#8B5CF6',
        icon: eventTypes.find(e => e.title.includes(recurring.title.split(' ')[0]))?.icon || '📅',
        isRecurring: true,
        attendees: [mockFamily.members[2].id], // Sofia
        reminders: [],
      });
    }
  });

  return events.sort((a, b) =>
    new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );
};

// Generate Tasks/Missions Data
export const generateMockTasksData = () => {
  const tasks = [
    // Chores for kids
    { title: 'Clean bedroom', assignee: 'user-003', points: 50, category: 'chores' },
    { title: 'Take out trash', assignee: 'user-004', points: 30, category: 'chores' },
    { title: 'Feed the dog', assignee: 'user-005', points: 20, category: 'chores' },
    { title: 'Load dishwasher', assignee: 'user-003', points: 40, category: 'chores' },
    { title: 'Vacuum living room', assignee: 'user-004', points: 60, category: 'chores' },
    { title: 'Water plants', assignee: 'user-005', points: 25, category: 'chores' },
    { title: 'Set dinner table', assignee: 'user-003', points: 20, category: 'chores' },
    // Homework tasks
    { title: 'Math homework', assignee: 'user-003', points: 100, category: 'homework' },
    { title: 'Reading assignment', assignee: 'user-004', points: 80, category: 'homework' },
    { title: 'Science project', assignee: 'user-003', points: 150, category: 'homework' },
    { title: 'Spelling practice', assignee: 'user-005', points: 60, category: 'homework' },
    // Personal goals
    { title: 'Practice piano 30 min', assignee: 'user-003', points: 70, category: 'personal' },
    { title: 'Read for 20 minutes', assignee: 'user-004', points: 50, category: 'personal' },
    { title: 'Exercise 30 minutes', assignee: 'user-002', points: 80, category: 'health' },
  ];

  const statuses = ['pending', 'in_progress', 'completed', 'verified'];
  const priorities = ['low', 'medium', 'high'];

  return tasks.map((task, idx) => {
    const createdDate = getRandomDateInPastMonth();
    const status = random(statuses);
    const completedDate = status === 'completed' || status === 'verified'
      ? addDays(createdDate, randomInRange(0, 3))
      : null;

    return {
      id: `task-${idx + 1}`,
      ...task,
      description: `Complete ${task.title.toLowerCase()}`,
      status,
      priority: random(priorities),
      createdAt: createdDate.toISOString(),
      dueDate: addDays(createdDate, randomInRange(1, 7)).toISOString(),
      completedAt: completedDate?.toISOString(),
      verifiedBy: status === 'verified' ? mockFamily.members[0].id : null,
      recurring: Math.random() > 0.7 ? 'daily' : undefined,
    };
  });
};

// Generate Quests Data (larger missions)
export const generateMockQuestsData = () => {
  const quests = [
    {
      title: 'Week of Cleanliness',
      description: 'Keep your room clean for 7 days straight',
      difficulty: 'medium',
      points: 500,
      duration: 7,
      tasks: ['Clean bedroom', 'Organize desk', 'Make bed'],
    },
    {
      title: 'Reading Champion',
      description: 'Read 5 books this month',
      difficulty: 'hard',
      points: 800,
      duration: 30,
      tasks: ['Read book 1', 'Read book 2', 'Read book 3', 'Read book 4', 'Read book 5'],
    },
    {
      title: 'Homework Hero',
      description: 'Complete all homework on time for 2 weeks',
      difficulty: 'medium',
      points: 600,
      duration: 14,
      tasks: ['Week 1 homework', 'Week 2 homework'],
    },
    {
      title: 'Family Helper',
      description: 'Help with 10 family chores',
      difficulty: 'easy',
      points: 400,
      duration: 14,
      tasks: Array(10).fill('Help with chore'),
    },
  ];

  return quests.map((quest, idx) => {
    const startDate = getRandomDateInPastMonth();
    const progress = randomInRange(20, 90);

    return {
      id: `quest-${idx + 1}`,
      ...quest,
      assignedTo: random(mockFamily.members.slice(2)).id, // Kids only
      startDate: startDate.toISOString(),
      endDate: addDays(startDate, quest.duration).toISOString(),
      progress,
      status: progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'pending',
      rewards: {
        points: quest.points,
        badge: `${quest.title.split(' ')[0]}_badge`,
      },
    };
  });
};

export default {
  mockFamily,
  generateMockBudgetData,
  generateMockCalendarData,
  generateMockTasksData,
  generateMockQuestsData,
};
