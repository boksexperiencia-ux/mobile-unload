/**
 * Mock Data Generator - Part 2
 * Chat, Meals, Gamification, Health, and more
 */

import { addDays, subDays, subHours, subMinutes } from 'date-fns';
import { mockFamily } from './mockDataGenerator';

const random = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInRange = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// Generate Chat/Messages Data
export const generateMockChatData = () => {
  const channels = [
    {
      id: 'channel-001',
      name: 'Family Chat',
      type: 'group',
      icon: '👨‍👩‍👧‍👦',
      members: mockFamily.members.map(m => m.id),
      description: 'Main family discussion',
    },
    {
      id: 'channel-002',
      name: 'Parents Only',
      type: 'group',
      icon: '👫',
      members: [mockFamily.members[0].id, mockFamily.members[1].id],
      description: 'Private parent chat',
    },
    {
      id: 'channel-003',
      name: 'Kids Corner',
      type: 'group',
      icon: '👧👦👶',
      members: mockFamily.members.slice(2).map(m => m.id),
      description: 'Kids chat room',
    },
  ];

  const messageTemplates = [
    // Family Chat messages
    { channel: 'channel-001', author: 0, text: 'Good morning everyone! 🌞' },
    { channel: 'channel-001', author: 2, text: 'Morning mom! What\'s for breakfast?' },
    { channel: 'channel-001', author: 1, text: 'I made pancakes!' },
    { channel: 'channel-001', author: 3, text: 'Yay! 🥞' },
    { channel: 'channel-001', author: 0, text: 'Don\'t forget, we have soccer practice at 4pm' },
    { channel: 'channel-001', author: 2, text: 'Can we go to the park after?' },
    { channel: 'channel-001', author: 1, text: 'Sure, if everyone finishes their homework' },
    { channel: 'channel-001', author: 4, text: 'I finished mine! ✓' },
    { channel: 'channel-001', author: 0, text: 'Great job Isabella! 👏' },
    { channel: 'channel-001', author: 2, text: 'Movie night this Friday?' },
    { channel: 'channel-001', author: 1, text: 'Sounds good! Let\'s vote on a movie' },
    { channel: 'channel-001', author: 3, text: 'I want to watch Encanto!' },
    { channel: 'channel-001', author: 4, text: 'Me too! 🎬' },
    { channel: 'channel-001', author: 0, text: 'Dinner will be ready in 30 minutes' },
    { channel: 'channel-001', author: 2, text: 'Can I help set the table?' },
    { channel: 'channel-001', author: 0, text: 'That would be wonderful, thank you Sofia!' },
    { channel: 'channel-001', author: 1, text: 'Remember to brush your teeth before bed' },
    { channel: 'channel-001', author: 3, text: 'Already did! 🦷' },
    { channel: 'channel-001', author: 0, text: 'Who wants to play board games tonight?' },
    { channel: 'channel-001', author: 2, text: 'Me! Me! 🎮' },
    { channel: 'channel-001', author: 3, text: 'Can we play Monopoly?' },
    { channel: 'channel-001', author: 1, text: 'Let\'s do something shorter 😄' },

    // Parents Only messages
    { channel: 'channel-002', author: 0, text: 'Did you schedule Sofia\'s dentist appointment?' },
    { channel: 'channel-002', author: 1, text: 'Yes, next Tuesday at 3pm' },
    { channel: 'channel-002', author: 0, text: 'Perfect. Also, we need to discuss the summer camp options' },
    { channel: 'channel-002', author: 1, text: 'I found a great STEM camp that Sofia would love' },
    { channel: 'channel-002', author: 0, text: 'Let\'s talk about it tonight after kids go to bed' },
    { channel: 'channel-002', author: 1, text: 'Sounds good 👍' },

    // Kids Corner messages
    { channel: 'channel-003', author: 2, text: 'Who wants to help me with my science project?' },
    { channel: 'channel-003', author: 3, text: 'What is it about?' },
    { channel: 'channel-003', author: 2, text: 'Volcanoes! 🌋' },
    { channel: 'channel-003', author: 3, text: 'Cool! I can help!' },
    { channel: 'channel-003', author: 4, text: 'Can I watch? 👀' },
    { channel: 'channel-003', author: 2, text: 'Sure Isabella!' },
  ];

  const messages: any[] = [];

  // Generate messages with timestamps over the past week
  messageTemplates.forEach((template, idx) => {
    const hoursAgo = randomInRange(1, 168); // Within past week
    const timestamp = subHours(new Date(), hoursAgo);

    messages.push({
      id: `msg-${idx + 1}`,
      channelId: template.channel,
      authorId: mockFamily.members[template.author].id,
      authorName: mockFamily.members[template.author].name,
      authorAvatar: mockFamily.members[template.author].avatar,
      text: template.text,
      timestamp: timestamp.toISOString(),
      reactions: randomInRange(0, 3) > 0 ? [
        { emoji: random(['❤️', '👍', '😊', '🎉', '👏']), userId: random(mockFamily.members).id }
      ] : [],
      readBy: randomInRange(0, 1) > 0 ? [random(mockFamily.members).id] : [],
    });
  });

  // Sort by timestamp
  messages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return {
    channels,
    messages,
  };
};

// Generate Meals/Recipes Data
export const generateMockMealsData = () => {
  const recipes = [
    {
      id: 'recipe-001',
      name: 'Spaghetti Bolognese',
      category: 'Dinner',
      icon: '🍝',
      prepTime: 15,
      cookTime: 30,
      servings: 6,
      difficulty: 'Easy',
      ingredients: [
        '1 lb ground beef',
        '1 onion, diced',
        '3 cloves garlic',
        '2 cans tomato sauce',
        '1 lb spaghetti',
        'Italian seasoning',
        'Parmesan cheese',
      ],
      instructions: [
        'Brown ground beef with onion and garlic',
        'Add tomato sauce and seasonings',
        'Simmer for 20 minutes',
        'Cook spaghetti according to package',
        'Serve with parmesan cheese',
      ],
      nutrition: { calories: 450, protein: 25, carbs: 55, fat: 15 },
      tags: ['family-favorite', 'italian', 'easy'],
    },
    {
      id: 'recipe-002',
      name: 'Chicken Tacos',
      category: 'Dinner',
      icon: '🌮',
      prepTime: 10,
      cookTime: 20,
      servings: 4,
      difficulty: 'Easy',
      ingredients: [
        '1 lb chicken breast',
        'Taco seasoning',
        'Tortillas',
        'Lettuce',
        'Tomatoes',
        'Cheese',
        'Sour cream',
      ],
      instructions: [
        'Cook chicken with taco seasoning',
        'Warm tortillas',
        'Assemble tacos with toppings',
      ],
      nutrition: { calories: 380, protein: 28, carbs: 35, fat: 12 },
      tags: ['mexican', 'quick', 'kid-friendly'],
    },
    {
      id: 'recipe-003',
      name: 'Pancakes',
      category: 'Breakfast',
      icon: '🥞',
      prepTime: 5,
      cookTime: 15,
      servings: 4,
      difficulty: 'Easy',
      ingredients: [
        '2 cups flour',
        '2 eggs',
        '1.5 cups milk',
        '2 tbsp sugar',
        'Baking powder',
        'Butter',
        'Maple syrup',
      ],
      instructions: [
        'Mix dry ingredients',
        'Add wet ingredients',
        'Cook on griddle until golden',
        'Serve with butter and syrup',
      ],
      nutrition: { calories: 320, protein: 8, carbs: 52, fat: 8 },
      tags: ['breakfast', 'sweet', 'weekend'],
    },
    {
      id: 'recipe-004',
      name: 'Caesar Salad',
      category: 'Lunch',
      icon: '🥗',
      prepTime: 15,
      cookTime: 0,
      servings: 4,
      difficulty: 'Easy',
      ingredients: [
        'Romaine lettuce',
        'Caesar dressing',
        'Croutons',
        'Parmesan cheese',
        'Grilled chicken (optional)',
      ],
      instructions: [
        'Chop lettuce',
        'Add dressing and toss',
        'Top with croutons and cheese',
      ],
      nutrition: { calories: 250, protein: 12, carbs: 18, fat: 15 },
      tags: ['healthy', 'lunch', 'salad'],
    },
    {
      id: 'recipe-005',
      name: 'Homemade Pizza',
      category: 'Dinner',
      icon: '🍕',
      prepTime: 30,
      cookTime: 15,
      servings: 6,
      difficulty: 'Medium',
      ingredients: [
        'Pizza dough',
        'Tomato sauce',
        'Mozzarella cheese',
        'Pepperoni',
        'Vegetables',
        'Italian herbs',
      ],
      instructions: [
        'Roll out dough',
        'Spread sauce',
        'Add cheese and toppings',
        'Bake at 450°F for 12-15 min',
      ],
      nutrition: { calories: 420, protein: 18, carbs: 48, fat: 18 },
      tags: ['pizza', 'italian', 'fun'],
    },
  ];

  // Generate meal plan for the week
  const mealPlan: any[] = [];
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  daysOfWeek.forEach((day, idx) => {
    const date = addDays(new Date(), idx);
    mealPlan.push({
      id: `meal-plan-${idx + 1}`,
      date: date.toISOString(),
      day,
      breakfast: idx < 5 ? { name: 'Cereal & Fruit', icon: '🥣' } : random(recipes.filter(r => r.category === 'Breakfast')),
      lunch: { name: idx < 5 ? 'School Lunch' : 'Sandwiches', icon: '🥪' },
      dinner: random(recipes.filter(r => r.category === 'Dinner')),
    });
  });

  // Generate grocery list
  const groceryList = [
    { id: 'grocery-1', name: 'Milk', category: 'Dairy', quantity: '1 gallon', checked: true, icon: '🥛' },
    { id: 'grocery-2', name: 'Eggs', category: 'Dairy', quantity: '1 dozen', checked: true, icon: '🥚' },
    { id: 'grocery-3', name: 'Bread', category: 'Bakery', quantity: '2 loaves', checked: false, icon: '🍞' },
    { id: 'grocery-4', name: 'Chicken breast', category: 'Meat', quantity: '2 lbs', checked: false, icon: '🍗' },
    { id: 'grocery-5', name: 'Ground beef', category: 'Meat', quantity: '1 lb', checked: false, icon: '🥩' },
    { id: 'grocery-6', name: 'Apples', category: 'Produce', quantity: '6', checked: true, icon: '🍎' },
    { id: 'grocery-7', name: 'Bananas', category: 'Produce', quantity: '1 bunch', checked: true, icon: '🍌' },
    { id: 'grocery-8', name: 'Lettuce', category: 'Produce', quantity: '1 head', checked: false, icon: '🥬' },
    { id: 'grocery-9', name: 'Tomatoes', category: 'Produce', quantity: '4', checked: false, icon: '🍅' },
    { id: 'grocery-10', name: 'Pasta', category: 'Pantry', quantity: '2 boxes', checked: false, icon: '🍝' },
    { id: 'grocery-11', name: 'Rice', category: 'Pantry', quantity: '1 bag', checked: true, icon: '🍚' },
    { id: 'grocery-12', name: 'Cheese', category: 'Dairy', quantity: '1 block', checked: false, icon: '🧀' },
  ];

  return {
    recipes,
    mealPlan,
    groceryList,
  };
};

// Generate Achievements/Gamification Data
export const generateMockAchievementsData = () => {
  const achievements = [
    {
      id: 'achievement-001',
      name: 'Early Bird',
      description: 'Complete 5 morning tasks before 8am',
      icon: '🌅',
      category: 'habits',
      points: 100,
      rarity: 'common',
      progress: 5,
      total: 5,
      unlocked: true,
      unlockedAt: subDays(new Date(), 10).toISOString(),
    },
    {
      id: 'achievement-002',
      name: 'Bookworm',
      description: 'Read 10 books',
      icon: '📚',
      category: 'education',
      points: 250,
      rarity: 'rare',
      progress: 7,
      total: 10,
      unlocked: false,
    },
    {
      id: 'achievement-003',
      name: 'Clean Machine',
      description: 'Keep room clean for 30 days',
      icon: '✨',
      category: 'chores',
      points: 500,
      rarity: 'epic',
      progress: 18,
      total: 30,
      unlocked: false,
    },
    {
      id: 'achievement-004',
      name: 'Math Master',
      description: 'Score 100% on 5 math tests',
      icon: '🔢',
      category: 'education',
      points: 200,
      rarity: 'rare',
      progress: 5,
      total: 5,
      unlocked: true,
      unlockedAt: subDays(new Date(), 5).toISOString(),
    },
    {
      id: 'achievement-005',
      name: 'Team Player',
      description: 'Help family members 20 times',
      icon: '🤝',
      category: 'family',
      points: 150,
      rarity: 'common',
      progress: 20,
      total: 20,
      unlocked: true,
      unlockedAt: subDays(new Date(), 15).toISOString(),
    },
    {
      id: 'achievement-006',
      name: 'Fitness Fanatic',
      description: 'Exercise for 7 days straight',
      icon: '💪',
      category: 'health',
      points: 300,
      rarity: 'rare',
      progress: 4,
      total: 7,
      unlocked: false,
    },
    {
      id: 'achievement-007',
      name: 'Chef in Training',
      description: 'Help cook 15 family meals',
      icon: '👨‍🍳',
      category: 'life skills',
      points: 200,
      rarity: 'rare',
      progress: 12,
      total: 15,
      unlocked: false,
    },
    {
      id: 'achievement-008',
      name: 'Perfect Week',
      description: 'Complete all tasks for 7 days',
      icon: '⭐',
      category: 'habits',
      points: 400,
      rarity: 'epic',
      progress: 7,
      total: 7,
      unlocked: true,
      unlockedAt: subDays(new Date(), 3).toISOString(),
    },
  ];

  const rewards = [
    {
      id: 'reward-001',
      name: '30 Minutes Extra Screen Time',
      description: 'Get 30 extra minutes of screen time',
      icon: '📱',
      cost: 200,
      category: 'privileges',
      available: true,
      redeemed: 3,
    },
    {
      id: 'reward-002',
      name: 'Choose Dinner Menu',
      description: 'Pick what the family eats for dinner',
      icon: '🍽️',
      cost: 150,
      category: 'privileges',
      available: true,
      redeemed: 5,
    },
    {
      id: 'reward-003',
      name: 'Movie Night Pick',
      description: 'Choose the movie for family movie night',
      icon: '🎬',
      cost: 100,
      category: 'entertainment',
      available: true,
      redeemed: 4,
    },
    {
      id: 'reward-004',
      name: 'Skip One Chore',
      description: 'Skip one chore of your choice',
      icon: '🎫',
      cost: 250,
      category: 'privileges',
      available: true,
      redeemed: 2,
    },
    {
      id: 'reward-005',
      name: 'Ice Cream Trip',
      description: 'Family trip to ice cream shop',
      icon: '🍦',
      cost: 300,
      category: 'treats',
      available: true,
      redeemed: 3,
    },
    {
      id: 'reward-006',
      name: 'Toy Store Visit',
      description: 'Visit toy store and pick one item under $20',
      icon: '🧸',
      cost: 500,
      category: 'treats',
      available: true,
      redeemed: 1,
    },
    {
      id: 'reward-007',
      name: 'Stay Up Late',
      description: 'Stay up 1 hour past bedtime on weekend',
      icon: '🌙',
      cost: 180,
      category: 'privileges',
      available: true,
      redeemed: 4,
    },
    {
      id: 'reward-008',
      name: 'Video Game Time',
      description: '2 hours of video game time',
      icon: '🎮',
      cost: 220,
      category: 'entertainment',
      available: true,
      redeemed: 6,
    },
  ];

  // Generate points history
  const pointsHistory = [];
  for (let i = 0; i < 50; i++) {
    const daysAgo = randomInRange(0, 30);
    const date = subDays(new Date(), daysAgo);
    const points = randomInRange(10, 100);
    const isEarned = Math.random() > 0.3;

    pointsHistory.push({
      id: `points-${i + 1}`,
      userId: random(mockFamily.members.slice(2)).id,
      amount: isEarned ? points : -points,
      reason: isEarned
        ? random(['Completed task', 'Finished homework', 'Helped sibling', 'Clean room', 'Good behavior'])
        : random(['Redeemed reward', 'Screen time', 'Treat', 'Special privilege']),
      timestamp: date.toISOString(),
      type: isEarned ? 'earned' : 'spent',
    });
  }

  return {
    achievements,
    rewards,
    pointsHistory: pointsHistory.sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ),
  };
};

// Generate Health/Medical Data
export const generateMockHealthData = () => {
  const medications = [
    {
      id: 'med-001',
      name: 'Children\'s Multivitamin',
      dosage: '1 tablet',
      frequency: 'daily',
      time: '08:00',
      forMember: mockFamily.members[2].id,
      startDate: subDays(new Date(), 90).toISOString(),
      icon: '💊',
    },
    {
      id: 'med-002',
      name: 'Allergy Medicine',
      dosage: '5ml',
      frequency: 'as needed',
      time: null,
      forMember: mockFamily.members[3].id,
      startDate: subDays(new Date(), 60).toISOString(),
      icon: '💊',
    },
  ];

  const appointments = [
    {
      id: 'appt-001',
      type: 'Dental Checkup',
      forMember: mockFamily.members[2].id,
      date: addDays(new Date(), 5).toISOString(),
      provider: 'Dr. Smith DDS',
      location: 'Smile Dental Clinic',
      icon: '🦷',
    },
    {
      id: 'appt-002',
      type: 'Annual Physical',
      forMember: mockFamily.members[3].id,
      date: addDays(new Date(), 12).toISOString(),
      provider: 'Dr. Johnson MD',
      location: 'Family Health Center',
      icon: '⚕️',
    },
  ];

  return {
    medications,
    appointments,
  };
};

export default {
  generateMockChatData,
  generateMockMealsData,
  generateMockAchievementsData,
  generateMockHealthData,
};
