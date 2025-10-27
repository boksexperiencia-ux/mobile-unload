import { HelpArticle, HelpCategory, FAQ } from '../types/help';

export const helpCategories: HelpCategory[] = [
  {
    id: 'getting-started',
    name: 'Getting Started',
    icon: 'rocket-outline',
    description: 'Learn the basics of NestQuest',
    articles: ['welcome', 'family-setup', 'first-mission'],
    order: 1,
  },
  {
    id: 'missions-tasks',
    name: 'Missions & Tasks',
    icon: 'checkmark-circle-outline',
    description: 'Create and complete family missions',
    articles: ['creating-missions', 'mission-types', 'rewards-system'],
    order: 2,
  },
  {
    id: 'budget-management',
    name: 'Budget Management',
    icon: 'wallet-outline',
    description: 'Track expenses and manage family finances',
    articles: ['budget-setup', 'adding-transactions', 'budget-goals'],
    order: 3,
  },
  {
    id: 'calendar-events',
    name: 'Calendar & Events',
    icon: 'calendar-outline',
    description: 'Organize family schedules and events',
    articles: ['calendar-basics', 'creating-events', 'calendar-sync'],
    order: 4,
  },
  {
    id: 'family-chat',
    name: 'Family Chat',
    icon: 'chatbubbles-outline',
    description: 'Communicate with family members',
    articles: ['chat-basics', 'creating-channels', 'sharing-files'],
    order: 5,
  },
  {
    id: 'health-wellness',
    name: 'Health & Wellness',
    icon: 'heart-outline',
    description: 'Track family health and medications',
    articles: ['health-records', 'medication-reminders', 'emergency-contacts'],
    order: 6,
  },
  {
    id: 'meal-planning',
    name: 'Meal Planning',
    icon: 'restaurant-outline',
    description: 'Plan meals and manage grocery lists',
    articles: ['meal-planner', 'recipe-finder', 'grocery-lists'],
    order: 7,
  },
  {
    id: 'settings-privacy',
    name: 'Settings & Privacy',
    icon: 'settings-outline',
    description: 'Customize your app experience',
    articles: ['app-settings', 'privacy-controls', 'parental-controls'],
    order: 8,
  },
];

export const helpArticles: HelpArticle[] = [
  {
    id: 'welcome',
    title: 'Welcome to NestQuest',
    content: `# Welcome to NestQuest

NestQuest is a comprehensive family management app that helps you organize, communicate, and have fun together as a family.

## Key Features

### 🎯 Missions & Tasks
Create and complete family missions to earn XP and rewards. Turn chores and responsibilities into engaging activities.

### 💰 Budget Management
Track family expenses, set budget goals, and manage shared wallets with AI-powered insights.

### 📅 Family Calendar
Keep everyone synchronized with shared calendars, events, and reminders.

### 💬 Family Chat
Stay connected with real-time messaging, channels, and file sharing.

### 🏥 Health & Wellness
Manage health records, medication schedules, and emergency contacts.

### 🍽️ Meal Planning
Plan meals, find recipes, and create grocery lists collaboratively.

## Getting Started

1. **Set up your family** - Add family members and assign roles
2. **Create your first mission** - Start with simple tasks to get familiar
3. **Explore features** - Take guided tours of each major feature
4. **Customize settings** - Adjust the app to fit your family's needs

Ready to begin your family's quest? Let's get started!`,
    category: helpCategories[0],
    tags: ['welcome', 'overview', 'features'],
    searchKeywords: ['welcome', 'getting started', 'overview', 'features', 'introduction'],
    lastUpdated: new Date(),
    readTime: 3,
    difficulty: 'beginner',
    relatedArticles: ['family-setup', 'first-mission'],
    videoUrl: 'https://example.com/welcome-video',
  },
  {
    id: 'family-setup',
    title: 'Setting Up Your Family',
    content: `# Setting Up Your Family

Learn how to add family members and configure roles for the best NestQuest experience.

## Adding Family Members

1. **Go to Settings** - Tap the settings icon in the drawer menu
2. **Select Family Management** - Find the "Manage Family" option
3. **Add Member** - Tap the "+" button to invite a new member
4. **Send Invitation** - Enter their email address and send an invitation
5. **Assign Role** - Choose between Parent, Guardian, or Child

## Family Roles

### Parent
- Full access to all features
- Can create and assign missions
- Manages budget and financial settings
- Controls parental settings

### Guardian
- Most features available
- Can create missions for children
- Limited budget management access
- Cannot modify parental controls

### Child
- Age-appropriate feature access
- Can complete missions and earn rewards
- Limited budget visibility
- Parental controls apply

## Family Settings

Configure your family's preferences:
- **Family Name** - Set a fun name for your family
- **Time Zone** - Ensure everyone's schedules align
- **Currency** - Set your preferred currency for budget features
- **Language** - Choose your family's primary language

## Tips for Success

- Start with 2-3 family members to get comfortable
- Assign age-appropriate roles to children
- Set clear expectations about app usage
- Use the family chat to coordinate activities`,
    category: helpCategories[0],
    tags: ['family', 'setup', 'members', 'roles'],
    searchKeywords: ['family setup', 'add members', 'roles', 'permissions', 'invite'],
    lastUpdated: new Date(),
    readTime: 5,
    difficulty: 'beginner',
    relatedArticles: ['welcome', 'parental-controls'],
  },
  {
    id: 'creating-missions',
    title: 'Creating Family Missions',
    content: `# Creating Family Missions

Turn everyday tasks into engaging missions that motivate your family and build good habits.

## Mission Types

### Individual Missions
Perfect for personal responsibilities:
- Clean your room
- Complete homework
- Practice instrument
- Exercise routine

### Collaborative Missions
Great for family bonding:
- Plan weekend activity
- Cook dinner together
- Organize family photos
- Garden maintenance

### Recurring Missions
For ongoing responsibilities:
- Weekly chores
- Daily routines
- Monthly goals
- Seasonal activities

## Creating a Mission

1. **Open Mission Board** - Navigate to the missions screen
2. **Tap Create** - Use the "+" button to start a new mission
3. **Choose Type** - Select individual, collaborative, or recurring
4. **Set Details**:
   - Mission title and description
   - Difficulty level (Easy, Medium, Hard)
   - Due date and time
   - Assign to family members
5. **Set Rewards**:
   - XP points based on difficulty
   - Ticket rewards for the family store
   - Custom rewards (screen time, treats, etc.)
6. **Add Requirements** - Break down complex missions into steps
7. **Save Mission** - Review and create your mission

## Mission Difficulty Guide

### Easy Missions (10-25 XP)
- Simple, quick tasks
- 15-30 minutes to complete
- Basic household chores
- Daily routines

### Medium Missions (30-60 XP)
- More involved tasks
- 30-60 minutes to complete
- Weekly responsibilities
- Skill-building activities

### Hard Missions (70-100 XP)
- Complex or time-intensive tasks
- 1+ hours to complete
- Major projects
- Learning new skills

## Tips for Great Missions

- **Be Specific** - Clear instructions prevent confusion
- **Set Realistic Deadlines** - Allow adequate time for completion
- **Make it Fun** - Add creative elements or themes
- **Celebrate Success** - Acknowledge completed missions
- **Learn from Feedback** - Adjust difficulty based on results`,
    category: helpCategories[1],
    tags: ['missions', 'create', 'tasks', 'rewards'],
    searchKeywords: ['create mission', 'tasks', 'chores', 'rewards', 'XP', 'difficulty'],
    lastUpdated: new Date(),
    readTime: 7,
    difficulty: 'intermediate',
    relatedArticles: ['rewards-system', 'mission-types'],
  },
];

export const faqData: FAQ[] = [
  {
    id: 'faq-1',
    question: 'How do I add a new family member?',
    answer: 'Go to Settings > Family Management > Add Member. Enter their email address and send an invitation. They\'ll receive an email with instructions to join your family.',
    category: 'getting-started',
    tags: ['family', 'members', 'invite'],
    popularity: 95,
    helpful: 87,
    notHelpful: 8,
  },
  {
    id: 'faq-2',
    question: 'What happens if I complete a mission late?',
    answer: 'Late missions still award XP and tickets, but you may receive slightly reduced rewards. The mission will be marked as "completed late" in your history.',
    category: 'missions-tasks',
    tags: ['missions', 'late', 'rewards'],
    popularity: 78,
    helpful: 72,
    notHelpful: 6,
  },
  {
    id: 'faq-3',
    question: 'Can I sync with my existing calendar app?',
    answer: 'Yes! NestQuest supports Google Calendar sync and can export events to your device\'s native calendar app. Go to Calendar Settings to set up synchronization.',
    category: 'calendar-events',
    tags: ['calendar', 'sync', 'google'],
    popularity: 89,
    helpful: 81,
    notHelpful: 8,
  },
  {
    id: 'faq-4',
    question: 'How do I set up parental controls?',
    answer: 'Parents can access parental controls in Settings > Family Management > Parental Controls. You can restrict features, set time limits, and control content visibility for child accounts.',
    category: 'settings-privacy',
    tags: ['parental controls', 'children', 'restrictions'],
    popularity: 92,
    helpful: 88,
    notHelpful: 4,
  },
  {
    id: 'faq-5',
    question: 'Is my family\'s data secure?',
    answer: 'Absolutely. NestQuest uses end-to-end encryption for all sensitive data, secure cloud storage, and follows strict privacy guidelines. Your family\'s information is never shared with third parties.',
    category: 'settings-privacy',
    tags: ['security', 'privacy', 'data'],
    popularity: 85,
    helpful: 79,
    notHelpful: 6,
  },
];