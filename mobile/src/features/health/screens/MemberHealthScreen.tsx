/**
 * MemberHealthScreen.tsx
 *
 * Migrated from: src/pages/MemberHealth.tsx
 * Feature: health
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
  age: number;
  avatar: string;
  bloodType: string;
  primaryDoctor: {
    name: string;
    phone: string;
    specialty: string;
  };
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
}

interface MedicalVisit {
  id: string;
  date: string;
  clinic: string;
  doctor: string;
  reason: string;
  notes: string;
  attachments: string[];
  followUp?: string;
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  prescribedBy: string;
  instructions: string;
  sideEffects?: string[];
  isActive: boolean;
  refillDate?: string;
  reminderEnabled: boolean;
}

interface Allergy {
  id: string;
  allergen: string;
  severity: 'mild' | 'moderate' | 'severe';
  reaction: string;
  dateIdentified: string;
  notes?: string;
}

interface ChronicCondition {
  id: string;
  condition: string;
  diagnosedDate: string;
  severity: 'mild' | 'moderate' | 'severe';
  currentStatus: 'stable' | 'improving' | 'worsening';
  triggers?: string[];
  symptoms: string[];
  treatmentPlan: string;
  lastEpisode?: string;
}

const MemberHealth: React.FC = () => {
  const [selectedMember, setSelectedMember] = useState<string>('1');
  const [selectedTab, setSelectedTab] = useState<string>('medical-history');
  const [isLocked, setIsLocked] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const familyMembers: FamilyMember[] = [
    {
      id: '1',
      name: 'Sofia Martinez',
      age: 13,
      avatar: '👧',
      bloodType: 'O+',
      primaryDoctor: {
        name: 'Dr. Maria Rodriguez',
        phone: '(555) 123-4567',
        specialty: 'Pediatrics',
      },
      emergencyContact: {
        name: 'Sarah Martinez',
        relationship: 'Mother',
        phone: '(555) 987-6543',
      },
    },
    {
      id: '2',
      name: 'Alex Martinez',
      age: 16,
      avatar: '👦',
      bloodType: 'A+',
      primaryDoctor: {
        name: 'Dr. James Wilson',
        phone: '(555) 234-5678',
        specialty: 'Family Medicine',
      },
      emergencyContact: {
        name: 'John Martinez',
        relationship: 'Father',
        phone: '(555) 876-5432',
      },
    },
  ];

  const medicalVisits: MedicalVisit[] = [
    {
      id: '1',
      date: '2024-01-15',
      clinic: 'Children\'s Medical Center',
      doctor: 'Dr. Maria Rodriguez',
      reason: 'Annual Checkup',
      notes: 'Height: 5\'2", Weight: 110 lbs. All vitals normal. Recommended annual eye exam.',
      attachments: ['lab_results.pdf'],
      followUp: '2025-01-15',
    },
    {
      id: '2',
      date: '2023-12-10',
      clinic: 'Urgent Care Plus',
      doctor: 'Dr. Lisa Chen',
      reason: 'Flu Symptoms',
      notes: 'Diagnosed with seasonal flu. Prescribed rest and fluids. No fever after 3 days.',
      attachments: [],
    },
    {
      id: '3',
      date: '2023-09-05',
      clinic: 'Children\'s Medical Center',
      doctor: 'Dr. Maria Rodriguez',
      reason: 'School Physical',
      notes: 'Required for school sports participation. All systems normal. Cleared for athletics.',
      attachments: ['sports_clearance.pdf'],
    },
  ];

  const medications: Medication[] = [
    {
      id: '1',
      name: 'Children\'s Tylenol',
      dosage: '320mg',
      frequency: 'As needed',
      startDate: '2024-01-01',
      prescribedBy: 'Dr. Maria Rodriguez',
      instructions: 'Take for fever or pain. Do not exceed 5 doses in 24 hours.',
      isActive: true,
      reminderEnabled: false,
    },
    {
      id: '2',
      name: 'Albuterol Inhaler',
      dosage: '90mcg',
      frequency: '2 puffs every 4-6 hours as needed',
      startDate: '2023-08-15',
      prescribedBy: 'Dr. Sarah Kim',
      instructions: 'Use for asthma symptoms. Always carry with you.',
      sideEffects: ['Rapid heartbeat', 'Nervousness'],
      isActive: true,
      refillDate: '2024-02-15',
      reminderEnabled: true,
    },
    {
      id: '3',
      name: 'Amoxicillin',
      dosage: '250mg',
      frequency: '3 times daily',
      startDate: '2023-12-10',
      endDate: '2023-12-20',
      prescribedBy: 'Dr. Lisa Chen',
      instructions: 'Complete full course even if feeling better.',
      isActive: false,
      reminderEnabled: false,
    },
  ];

  const allergies: Allergy[] = [
    {
      id: '1',
      allergen: 'Peanuts',
      severity: 'severe',
      reaction: 'Anaphylaxis, difficulty breathing',
      dateIdentified: '2020-03-15',
      notes: 'Carries EpiPen at all times. Notify schools and camps.',
    },
    {
      id: '2',
      allergen: 'Penicillin',
      severity: 'moderate',
      reaction: 'Skin rash, itching',
      dateIdentified: '2022-06-20',
      notes: 'Alternative antibiotics should be used.',
    },
  ];

  const chronicConditions: ChronicCondition[] = [
    {
      id: '1',
      condition: 'Mild Asthma',
      diagnosedDate: '2021-04-10',
      severity: 'mild',
      currentStatus: 'stable',
      triggers: ['Exercise', 'Cold weather', 'Dust'],
      symptoms: ['Shortness of breath', 'Wheezing', 'Cough'],
      treatmentPlan: 'Albuterol inhaler as needed. Avoid known triggers. Annual pulmonology visits.',
      lastEpisode: '2023-11-28',
    },
  ];

  const currentMember = familyMembers.find(member => member.id === selectedMember) || familyMembers[0];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'mild': return 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30';
      case 'moderate': return 'bg-orange-500/20 text-orange-300 border-orange-400/30';
      case 'severe': return 'bg-red-500/20 text-red-300 border-red-400/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-400/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return 'bg-green-500/20 text-green-300 border-green-400/30';
      case 'improving': return 'bg-blue-500/20 text-blue-300 border-blue-400/30';
      case 'worsening': return 'bg-red-500/20 text-red-300 border-red-400/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-400/30';
    }
  };

  if (isLocked) {
    return (
      <div>
        <Box bg="white" rounded="lg" shadow="2">
          <VStack space={4} p={4}>
            <div>
              <Icon as={Ionicons} name="lock-closed" size="md" />
              <h2>Health Records Locked</Heading>
              <Text>Enter your PIN or use biometric authentication to access sensitive health information.</Text>
            </Box>
            <VStack space={4}>
              <Input
                type="password"
                placeholder="Enter PIN"
              />
              <Button
                onPress={() => setIsLocked(false)}
              >
                <Shield />
                Unlock with PIN
              </Button>
              <Button
                variant="outline"
                onPress={() => setIsLocked(false)}
              >
                <Icon as={Ionicons} name="eye" size="md" />
                Use Biometric
              </Button>
            </Box>
          </VStack>
        </Box>
      </Box>
    );
  }

  return (
    <div>
      <div>
        {/* Header */}
        <HStack alignItems="center">
          <Box>
            <h1>
              <Icon as={Ionicons} name="heart" size="md" />
              Family Health
              <Sparkles />
            </Heading>
            <Text>Manage your family's health records safely and securely</Text>
          </Box>
          
          <div>
            <Button
              variant="outline"
              onPress={() => setIsLocked(true)}
            >
              <Icon as={Ionicons} name="lock-closed" size="md" />
              Lock Records
            </Button>
            <Button>
              <Icon as={Ionicons} name="download" size="md" />
              Export All
            </Button>
          </Box>
        </Box>

        {/* Member Selection */}
        <Box bg="white" rounded="lg" shadow="2">
          <VStack space={4} p={4}>
            <HStack alignItems="center">
              <h2>Select Family Member</Heading>
              <div>
                {familyMembers.map((member) => (
                  <button
                    key={member.id}
                    onPress={() => setSelectedMember(member.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 ${
                      selectedMember === member.id
                        ? 'bg-gradient-to-r from-pink-400/30 to-purple-400/30 border-2 border-pink-300/50'
                        : 'bg-white/10 hover:bg-white/20 border-2 border-transparent'
                    }`}
                  >
                    <div>{member.avatar}</Box>
                    <div>
                      <div>{member.name}</Box>
                      <div>Age {member.age}</Box>
                    </Box>
                  </button>
                ))}
              </Box>
            </Box>
          </VStack>
        </Box>

        {/* Member Header */}
        <Box bg="white" rounded="lg" shadow="2">
          <VStack space={4} p={4}>
            <HStack alignItems="center">
              <HStack alignItems="center">
                <div>
                  <div>
                    {currentMember.avatar}
                  </Box>
                  <div>
                    <Icon as={Ionicons} name="heart" size="md" />
                  </Box>
                </Box>
                
                <VStack space={2}>
                  <h2>{currentMember.name}</Heading>
                  <HStack alignItems="center">
                    <Badge>
                      Age {currentMember.age}
                    </Badge>
                    <Badge>
                      Blood Type {currentMember.bloodType}
                    </Badge>
                  </Box>
                  <HStack alignItems="center">
                    <Stethoscope />
                    <Text>{currentMember.primaryDoctor.name}</Text>
                    <span>({currentMember.primaryDoctor.specialty})</Text>
                  </Box>
                </Box>
              </Box>
              
              <div>
                <HStack alignItems="center">
                  <Icon as={Ionicons} name="call" size="md" />
                  <Text>{currentMember.primaryDoctor.phone}</Text>
                </Box>
                <HStack alignItems="center">
                  <UserCheck />
                  <Text>{currentMember.emergencyContact.name}</Text>
                  <span>({currentMember.emergencyContact.relationship})</Text>
                </Box>
              </Box>
            </Box>
          </VStack>
        </Box>

        {/* Main Content with Sticky Tabs */}
        <VStack space={6}>
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            {/* Sticky Tabs */}
            <div>
              <TabsList>
                <TabsTrigger 
                  value="medical-history"
                >
                  <Clipboard />
                  Medical History
                </TabsTrigger>
                <TabsTrigger 
                  value="illness-log"
                >
                  <Activity />
                  Illness Log
                </TabsTrigger>
                <TabsTrigger 
                  value="medications"
                >
                  <Pill />
                  Medications
                </TabsTrigger>
                <TabsTrigger 
                  value="emergency"
                >
                  <AlertTriangle />
                  Emergency
                </TabsTrigger>
              </TabsList>
            </Box>

            {/* Medical History Tab */}
            <TabsContent value="medical-history">
              {/* Search and Filters */}
              <Box bg="white" rounded="lg" shadow="2">
                <VStack space={4} p={4}>
                  <VStack>
                    <div>
                      <Icon as={Ionicons} name="search" size="md" />
                      <Input
                        placeholder="Search medical records..."
                        value={searchTerm}
                        onChangeText={(text) => setSearchTerm(text)}
                      />
                    </Box>
                    
                    <div>
                      <Button
                        variant="outline"
                        onPress={() => setShowFilters(!showFilters)}
                      >
                        <Filter />
                        Filters
                      </Button>
                      <Button>
                        <Icon as={Ionicons} name="add" size="md" />
                        Add Visit
                      </Button>
                    </Box>
                  </Box>
                  
                  {showFilters && (
                    <div>
                      <VStack>
                        <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                          <SelectTrigger>
                            <SelectValue placeholder="Filter by type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Records</SelectItem>
                            <SelectItem value="visits">Visits Only</SelectItem>
                            <SelectItem value="medications">Medications</SelectItem>
                            <SelectItem value="allergies">Allergies</SelectItem>
                          </SelectContent>
                        </Select>
                      </Box>
                    </Box>
                  )}
                </VStack>
              </Box>

              {/* Medical History Accordion */}
              <Accordion type="multiple">
                {/* Visits & Consultations */}
                <AccordionItem value="visits">
                  <AccordionTrigger>
                    <HStack alignItems="center">
                      <div>
                        <Icon as={Ionicons} name="calendar" size="md" />
                      </Box>
                      <div>
                        <h3>Visits & Consultations</Heading>
                        <Text>{medicalVisits.length} records</Text>
                      </Box>
                    </Box>
                  </AccordionTrigger>
                  <AccordionContent>
                    <VStack space={4}>
                      {medicalVisits.map((visit) => (
                        <Card key={visit.id}>
                          <VStack space={4} p={4}>
                            <div>
                              <Box>
                                <h4>{visit.reason}</Heading>
                                <HStack alignItems="center">
                                  <span>
                                    <CalendarIcon />
                                    {new Date(visit.date).toLocaleDateString()}
                                  </Text>
                                  <span>
                                    <Icon as={Ionicons} name="location" size="md" />
                                    {visit.clinic}
                                  </Text>
                                  <span>
                                    <Stethoscope />
                                    {visit.doctor}
                                  </Text>
                                </Box>
                              </Box>
                              <div>
                                <Button variant="ghost" size="sm">
                                  <Icon as={Ionicons} name="create" size="md" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Icon as={Ionicons} name="trash" size="md" />
                                </Button>
                              </Box>
                            </Box>
                            
                            <Text>{visit.notes}</Text>
                            
                            {visit.attachments.length > 0 && (
                              <HStack alignItems="center">
                                <Paperclip />
                                <span>{visit.attachments.length} attachment(s)</Text>
                              </Box>
                            )}
                            
                            {visit.followUp && (
                              <HStack alignItems="center">
                                <Clock />
                                <span>Follow-up: {new Date(visit.followUp).toLocaleDateString()}</Text>
                              </Box>
                            )}
                          </VStack>
                        </Box>
                      ))}
                    </Box>
                  </AccordionContent>
                </AccordionItem>

                {/* Allergies */}
                <AccordionItem value="allergies">
                  <AccordionTrigger>
                    <HStack alignItems="center">
                      <div>
                        <AlertTriangle />
                      </Box>
                      <div>
                        <h3>Allergies</Heading>
                        <Text>{allergies.length} known allergies</Text>
                      </Box>
                    </Box>
                  </AccordionTrigger>
                  <AccordionContent>
                    <VStack space={4}>
                      {allergies.map((allergy) => (
                        <Card key={allergy.id}>
                          <VStack space={4} p={4}>
                            <div>
                              <div>
                                <HStack alignItems="center">
                                  <h4>{allergy.allergen}</Heading>
                                  <Badge className={getSeverityColor(allergy.severity)}>
                                    {allergy.severity}
                                  </Badge>
                                </Box>
                                <Text>{allergy.reaction}</Text>
                                <div>
                                  Identified: {new Date(allergy.dateIdentified).toLocaleDateString()}
                                </Box>
                                {allergy.notes && (
                                  <Text>{allergy.notes}</Text>
                                )}
                              </Box>
                            </Box>
                          </VStack>
                        </Box>
                      ))}
                    </Box>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>

            {/* Illness Log Tab */}
            <TabsContent value="illness-log">
              <HStack alignItems="center">
                <h2>Chronic Conditions & Episodes</Heading>
                <Button>
                  <Icon as={Ionicons} name="add" size="md" />
                  Add Condition
                </Button>
              </Box>

              <VStack space={4}>
                {chronicConditions.map((condition) => (
                  <Card key={condition.id}>
                    <VStack space={4} p={4}>
                      <div>
                        <Box>
                          <h3>{condition.condition}</Heading>
                          <HStack alignItems="center">
                            <Badge className={getSeverityColor(condition.severity)}>
                              {condition.severity}
                            </Badge>
                            <Badge className={getStatusColor(condition.currentStatus)}>
                              {condition.currentStatus}
                            </Badge>
                          </Box>
                        </Box>
                        <div>
                          <Box>Diagnosed: {new Date(condition.diagnosedDate).toLocaleDateString()}</Box>
                          {condition.lastEpisode && (
                            <Box>Last episode: {new Date(condition.lastEpisode).toLocaleDateString()}</Box>
                          )}
                        </Box>
                      </Box>

                      <VStack>
                        <Box>
                          <h4>Symptoms</Heading>
                          <VStack space={1}>
                            {condition.symptoms.map((symptom, index) => (
                              <div key={index}>
                                <div />
                                {symptom}
                              </Box>
                            ))}
                          </Box>
                        </Box>

                        <Box>
                          <h4>Triggers</Heading>
                          <div>
                            {condition.triggers?.map((trigger, index) => (
                              <Badge key={index} variant="outline">
                                {trigger}
                              </Badge>
                            ))}
                          </Box>
                        </Box>
                      </Box>

                      <div>
                        <h4>Treatment Plan</Heading>
                        <Text>{condition.treatmentPlan}</Text>
                      </Box>
                    </VStack>
                  </Box>
                ))}
              </Box>
            </TabsContent>

            {/* Medications Tab */}
            <TabsContent value="medications">
              <HStack alignItems="center">
                <h2>Current & Past Medications</Heading>
                <Button>
                  <Icon as={Ionicons} name="add" size="md" />
                  Add Medication
                </Button>
              </Box>

              <VStack>
                {/* Current Medications */}
                <VStack space={4}>
                  <h3>
                    <Icon as={Ionicons} name="checkmark-circle" size="md" />
                    Current Medications
                  </Heading>
                  
                  {medications.filter(med => med.isActive).map((medication) => (
                    <Card key={medication.id}>
                      <VStack space={4} p={4}>
                        <div>
                          <Box>
                            <h4>{medication.name}</Heading>
                            <Text>{medication.dosage} - {medication.frequency}</Text>
                          </Box>
                          <HStack alignItems="center">
                            {medication.reminderEnabled ? (
                              <Icon as={Ionicons} name="notifications" size="md" />
                            ) : (
                              <BellOff />
                            )}
                            <Button variant="ghost" size="sm">
                              <Icon as={Ionicons} name="create" size="md" />
                            </Button>
                          </Box>
                        </Box>
                        
                        <Text>{medication.instructions}</Text>
                        
                        <HStack alignItems="center">
                          <Text>Prescribed by {medication.prescribedBy}</Text>
                          {medication.refillDate && (
                            <span>
                              Refill: {new Date(medication.refillDate).toLocaleDateString()}
                            </Text>
                          )}
                        </Box>
                        
                        {medication.sideEffects && medication.sideEffects.length > 0 && (
                          <div>
                            <div>Side Effects:</Box>
                            <div>
                              {medication.sideEffects.join(', ')}
                            </Box>
                          </Box>
                        )}
                      </VStack>
                    </Box>
                  ))}
                </Box>

                {/* Past Medications */}
                <VStack space={4}>
                  <h3>
                    <Clock3 />
                    Past Medications
                  </Heading>
                  
                  {medications.filter(med => !med.isActive).map((medication) => (
                    <Card key={medication.id}>
                      <VStack space={4} p={4}>
                        <div>
                          <Box>
                            <h4>{medication.name}</Heading>
                            <Text>{medication.dosage} - {medication.frequency}</Text>
                          </Box>
                          <Badge variant="outline">
                            Completed
                          </Badge>
                        </Box>
                        
                        <div>
                          <Box>Started: {new Date(medication.startDate).toLocaleDateString()}</Box>
                          {medication.endDate && (
                            <Box>Ended: {new Date(medication.endDate).toLocaleDateString()}</Box>
                          )}
                          <Box>Prescribed by {medication.prescribedBy}</Box>
                        </Box>
                      </VStack>
                    </Box>
                  ))}
                </Box>
              </Box>
            </TabsContent>

            {/* Emergency Tab */}
            <TabsContent value="emergency">
              {/* Critical Info Card */}
              <Box bg="white" rounded="lg" shadow="2">
                <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
                  <CardTitle>
                    <AlertTriangle />
                    Emergency Information
                    <Badge>
                      CRITICAL
                    </Badge>
                  </Heading>
                </Box>
                <VStack space={4} p={4}>
                  {/* Patient Info */}
                  <VStack>
                    <Box>
                      <h3>
                        <User />
                        Patient Information
                      </Heading>
                      <div>
                        <Box><strong>Name:</strong> {currentMember.name}</Box>
                        <Box><strong>Age:</strong> {currentMember.age} years</Box>
                        <Box><strong>Blood Type:</strong> {currentMember.bloodType}</Box>
                        <Box><strong>Date of Birth:</strong> {new Date().getFullYear() - currentMember.age}-01-15</Box>
                      </Box>
                    </Box>

                    <Box>
                      <h3>
                        <Icon as={Ionicons} name="call" size="md" />
                        Emergency Contacts
                      </Heading>
                      <div>
                        <Box>
                          <strong>{currentMember.emergencyContact.name}</strong>
                          <div>{currentMember.emergencyContact.relationship}</Box>
                          <div>{currentMember.emergencyContact.phone}</Box>
                        </Box>
                        <Box>
                          <strong>{currentMember.primaryDoctor.name}</strong>
                          <div>{currentMember.primaryDoctor.specialty}</Box>
                          <div>{currentMember.primaryDoctor.phone}</Box>
                        </Box>
                      </Box>
                    </Box>
                  </Box>

                  {/* Critical Allergies */}
                  {allergies.length > 0 && (
                    <Box>
                      <h3>
                        <AlertTriangle />
                        CRITICAL ALLERGIES
                      </Heading>
                      <VStack>
                        {allergies.map((allergy) => (
                          <div key={allergy.id}>
                            <div>{allergy.allergen}</Box>
                            <div>{allergy.reaction}</Box>
                            <Badge className={getSeverityColor(allergy.severity)} size="sm">
                              {allergy.severity}
                            </Badge>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )}

                  {/* Current Medications */}
                  <Box>
                    <h3>
                      <Pill />
                      Current Medications
                    </Heading>
                    <VStack>
                      {medications.filter(med => med.isActive).map((medication) => (
                        <div key={medication.id}>
                          <div>{medication.name}</Box>
                          <div>{medication.dosage} - {medication.frequency}</Box>
                        </Box>
                      ))}
                    </Box>
                  </Box>

                  {/* Action Buttons */}
                  <div>
                    <Button>
                      <Share />
                      Share Info
                    </Button>
                    <Button variant="outline">
                      <Icon as={Ionicons} name="download" size="md" />
                      Print Card
                    </Button>
                    <Button variant="outline">
                      <QrCode />
                      Show QR Code
                    </Button>
                  </Box>
                </VStack>
              </Box>

              {/* 911 Quick Call */}
              <Box bg="white" rounded="lg" shadow="2">
                <VStack space={4} p={4}>
                  <h3>Emergency Services</Heading>
                  <div>
                    <Button size="lg">
                      <Icon as={Ionicons} name="call" size="md" />
                      Call 911
                    </Button>
                    <Button size="lg" variant="outline">
                      <Icon as={Ionicons} name="location" size="md" />
                      Find Hospital
                    </Button>
                  </Box>
                </VStack>
              </Box>
            </TabsContent>
          </Tabs>
        </Box>
      </Box>
    </Box>
  );
};

export default MemberHealth;
