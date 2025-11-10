/**
 * MilestoneCompletionScreen.tsx
 *
 * Migrated from: src/pages/MilestoneCompletion.tsx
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

interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
  initials: string;
  role: string;
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  progress: number;
  estimatedReward: number;
}

interface Goal {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  assignedMembers: FamilyMember[];
  milestone: Milestone;
  totalRewardTickets: number;
  rewardItems: string[];
  createdBy: FamilyMember;
}

const familyMembers: FamilyMember[] = [
  { id: '1', name: 'Dad', avatar: '/avatars/dad.png', initials: 'D', role: 'parent' },
  { id: '2', name: 'Mom', avatar: '/avatars/mom.png', initials: 'M', role: 'parent' },
  { id: '3', name: 'Alex', avatar: '/avatars/alex.png', initials: 'A', role: 'teen' },
  { id: '4', name: 'Emma', avatar: '/avatars/emma.png', initials: 'E', role: 'child' },
  { id: '5', name: 'Sam', avatar: '/avatars/sam.png', initials: 'S', role: 'child' }
];

const mockGoal: Goal = {
  id: '1',
  title: 'Family Vacation Fund',
  description: 'Save $5,000 for our dream family vacation to Disney World',
  icon: '✈️',
  category: 'finance',
  assignedMembers: [familyMembers[0], familyMembers[1], familyMembers[2]],
  milestone: {
    id: '4',
    title: 'Save $3,400 (68% of goal)',
    description: 'Continue building our vacation fund through consistent monthly savings',
    isCompleted: false,
    progress: 95,
    estimatedReward: 125
  },
  totalRewardTickets: 500,
  rewardItems: ['Family Movie Night', 'Special Dinner Out', 'New Board Game'],
  createdBy: familyMembers[1]
};

const celebrationMessages = [
  "🎉 Amazing work, team! You're absolutely crushing this goal!",
  "⭐ Incredible progress! The whole family is working so well together!",
  "🚀 You're on fire! This milestone brings you so much closer to your dream!",
  "👏 Outstanding effort! Everyone should be proud of this achievement!",
  "💫 Fantastic job! Your dedication is truly paying off!",
  "🌟 Wow! You're making dreams come true one milestone at a time!"
];

const achievementTitles = [
  { title: "Milestone Master", description: "Completed a major milestone", icon: "🏆" },
  { title: "Team Player", description: "Great collaboration effort", icon: "🤝" },
  { title: "Progress Pioneer", description: "Leading the way to success", icon: "🚀" },
  { title: "Goal Getter", description: "Making dreams happen", icon: "⭐" },
  { title: "Family Champion", description: "Working together perfectly", icon: "👑" }
];

export default function MilestoneCompletion() {
  const { goalId, milestoneId } = useParams();
  const navigate = useNavigate();
  
  const [completionStep, setCompletionStep] = useState<'confirm' | 'celebrating' | 'rewards' | 'complete'>('confirm');
  const [celebrationMessage, setCelebrationMessage] = useState('');
  const [selectedAchievement, setSelectedAchievement] = useState(achievementTitles[0]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [progressAnimation, setProgressAnimation] = useState(0);
  const [ticketAnimation, setTicketAnimation] = useState(false);
  const [completedBy] = useState(familyMembers[0]); // Current user
  const [completionNote, setCompletionNote] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);

  const goal = mockGoal; // In real app, fetch by goalId and milestoneId

  useEffect(() => {
    if (completionStep === 'celebrating') {
      // Start celebration animations
      setShowConfetti(true);
      setCelebrationMessage(celebrationMessages[Math.floor(Math.random() * celebrationMessages.length)]);
      setSelectedAchievement(achievementTitles[Math.floor(Math.random() * achievementTitles.length)]);
      
      // Animate progress to 100%
      const timer = setTimeout(() => {
        setProgressAnimation(100);
      }, 500);

      // Show ticket animation
      const ticketTimer = setTimeout(() => {
        setTicketAnimation(true);
      }, 1500);

      // Auto-advance to rewards after celebration
      const advanceTimer = setTimeout(() => {
        setCompletionStep('rewards');
      }, 4000);

      return () => {
        clearTimeout(timer);
        clearTimeout(ticketTimer);
        clearTimeout(advanceTimer);
      };
    }
  }, [completionStep]);

  const handleConfirmCompletion = () => {
    setCompletionStep('celebrating');
  };

  const handleComplete = () => {
    // In real app, submit completion to backend
    console.log('Milestone completed:', {
      goalId,
      milestoneId,
      completedBy: completedBy.id,
      completionNote,
      photo,
      timestamp: new Date().toISOString()
    });
    
    setCompletionStep('complete');
    
    // Navigate back to goal detail after a short delay
    setTimeout(() => {
      navigate(`/goals/${goalId}`);
    }, 2000);
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhoto(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const renderConfirmationStep = () => (
    <VStack space={6}>
      <div>
        <div>
          <Flag />
        </Box>
        <h2>Mark Milestone Complete?</Heading>
        <Text>
          You're about to complete this milestone and award tickets to all team members!
        </Text>
      </Box>

      <Box bg="white" rounded="lg" shadow="2">
        <VStack space={4} p={4}>
          <div>
            <div>
              {goal.icon}
            </Box>
            <div>
              <h3>{goal.milestone.title}</Heading>
              <Text>{goal.milestone.description}</Text>
              <HStack alignItems="center">
                <HStack alignItems="center">
                  <Target />
                  <Text>Goal: {goal.title}</Text>
                </Box>
                <HStack alignItems="center">
                  <Icon as={Ionicons} name="people" size="md" />
                  <Text>{goal.assignedMembers.length} members</Text>
                </Box>
              </Box>
            </Box>
          </Box>
        </VStack>
      </Box>

      <Box bg="white" rounded="lg" shadow="2">
        <VStack space={4} p={4}>
          <h3>
            <Gift />
            Rewards to be Distributed
          </Heading>
          
          <VStack>
            <Box>
              <h4>Tickets per Member</Heading>
              <HStack alignItems="center">
                <Coins />
                <Text>{goal.milestone.estimatedReward}</Text>
              </Box>
            </Box>
            
            <Box>
              <h4>Team Members</Heading>
              <div>
                {goal.assignedMembers.map((member) => (
                  <Avatar key={member.id}>
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>
                      {member.initials}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </Box>
            </Box>
          </Box>
        </VStack>
      </Box>

      <VStack space={4}>
        <Box>
          <label>
            Add a completion note (optional)
          </label>
          <Textarea
            value={completionNote}
            onChangeText={(text) => setCompletionNote(text)}
            placeholder="Share what you accomplished or how you feel about reaching this milestone..."
          />
        </Box>

        <Box>
          <label>
            Add a celebration photo (optional)
          </label>
          <div>
            <Button 
              variant="outline"
              onPress={() => document.getElementById('photo-upload')?.click()}
            >
              <Icon as={Ionicons} name="camera" size="md" />
              {photo ? 'Change Photo' : 'Take Photo'}
            </Button>
            {photo && (
              <div>
                <img src={photo} alt="Completion" />
              </Box>
            )}
          </Box>
          <input
            id="photo-upload"
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
          />
        </Box>
      </Box>

      <div>
        <Button 
          variant="outline"
          asChild
        >
          <Link to={`/goals/${goalId}`}>Cancel</Link>
        </Button>
        <Button 
          onPress={handleConfirmCompletion}
        >
          <Icon as={Ionicons} name="checkmark-circle" size="md" />
          Complete Milestone
        </Button>
      </Box>
    </Box>
  );

  const renderCelebrationStep = () => (
    <div>
      {showConfetti && (
        <div>
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            >
              {['🎉', '⭐', '🎊', '✨', '🏆', '🎈'][Math.floor(Math.random() * 6)]}
            </Box>
          ))}
        </Box>
      )}

      <div>
        <div>
          <Trophy />
        </Box>

        <h2>
          🎉 MILESTONE COMPLETED! 🎉
        </Heading>

        <Text>
          {celebrationMessage}
        </Text>

        <Box bg="white" rounded="lg" shadow="2">
          <VStack space={4} p={4}>
            <HStack alignItems="center">
              <div>{selectedAchievement.icon}</Box>
              <Box>
                <h3>{selectedAchievement.title}</Heading>
                <Text>{selectedAchievement.description}</Text>
              </Box>
            </Box>

            <div>
              <h4>Progress Update</Heading>
              <Progress value={progressAnimation}>
                <div
                  style={{ width: `${progressAnimation}%` }}
                />
              </Progress>
              <div>
                <Text>Milestone Progress</Text>
                <Text>{progressAnimation}%</Text>
              </Box>
            </Box>

            {ticketAnimation && (
              <div>
                <HStack alignItems="center">
                  <Coins />
                  <Text>+{goal.milestone.estimatedReward}</Text>
                  <span>tickets each!</Text>
                </Box>
                <Text>
                  Awarded to all {goal.assignedMembers.length} team members
                </Text>
              </Box>
            )}
          </VStack>
        </Box>
      </Box>
    </Box>
  );

  const renderRewardsStep = () => (
    <VStack space={6}>
      <div>
        <div>
          <Gift />
        </Box>
        <h2>Rewards Distributed!</Heading>
        <Text>
          Everyone on the team has received their tickets and achievements!
        </Text>
      </Box>

      <VStack>
        <Box bg="white" rounded="lg" shadow="2">
          <VStack space={4} p={4}>
            <h3>
              <Coins />
              Tickets Awarded
            </Heading>
            <VStack space={3}>
              {goal.assignedMembers.map((member) => (
                <div key={member.id}>
                  <HStack alignItems="center">
                    <Avatar>
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback>
                        {member.initials}
                      </AvatarFallback>
                    </Avatar>
                    <span>{member.name}</Text>
                  </Box>
                  <HStack alignItems="center">
                    <Coins />
                    <Text>+{goal.milestone.estimatedReward}</Text>
                  </Box>
                </Box>
              ))}
            </Box>
          </VStack>
        </Box>

        <Box bg="white" rounded="lg" shadow="2">
          <VStack space={4} p={4}>
            <h3>
              <Award />
              Achievement Unlocked
            </Heading>
            <div>
              <div>{selectedAchievement.icon}</Box>
              <h4>{selectedAchievement.title}</Heading>
              <Text>{selectedAchievement.description}</Text>
            </Box>
            
            {goal.rewardItems.length > 0 && (
              <div>
                <h4>Special Rewards Available:</Heading>
                <VStack space={2}>
                  {goal.rewardItems.map((item, index) => (
                    <div key={index}>
                      <Gift />
                      <Text>{item}</Text>
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
          </VStack>
        </Box>
      </Box>

      <Box bg="white" rounded="lg" shadow="2">
        <VStack space={4} p={4}>
          <h3>
            <Share />
            Share Your Success
          </Heading>
          <div>
            <Button>
              <Share />
              Share with Family
            </Button>
            <Button>
              <Icon as={Ionicons} name="download" size="md" />
              Download Certificate
            </Button>
          </Box>
        </VStack>
      </Box>

      <div>
        <Button 
          onPress={handleComplete}
        >
          <Icon as={Ionicons} name="checkmark-circle" size="md" />
          Continue to Goal
        </Button>
      </Box>
    </Box>
  );

  const renderCompleteStep = () => (
    <div>
      <div>
        <Icon as={Ionicons} name="checkmark-circle" size="md" />
      </Box>
      
      <h2>
        Milestone Successfully Completed!
      </Heading>
      
      <Text>
        Great job team! You're one step closer to achieving your goal.
      </Text>

      <div>
        <Text>Redirecting you back to your goal...</Text>
        <div>
          <div />
        </Box>
      </Box>
    </Box>
  );

  return (
    <div>
      {/* Header */}
      <HStack alignItems="center">
        <Button variant="ghost" size="sm" asChild>
          <Link to={`/goals/${goalId}`}>
            <Icon as={Ionicons} name="arrow-back" size="md" />
            Back to Goal
          </Link>
        </Button>
      </Box>

      {/* Main Content */}
      <div>
        <Box bg="white" rounded="lg" shadow="2">
          <div className={"absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"2\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"} />
          <VStack space={4} p={4}>
            {completionStep === 'confirm' && renderConfirmationStep()}
            {completionStep === 'celebrating' && renderCelebrationStep()}
            {completionStep === 'rewards' && renderRewardsStep()}
            {completionStep === 'complete' && renderCompleteStep()}
          </VStack>
        </Box>
      </Box>
    </Box>
  );
}
