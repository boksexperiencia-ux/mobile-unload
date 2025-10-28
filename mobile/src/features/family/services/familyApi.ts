export interface FamilyData {
  id: string;
  name: string;
  members: FamilyMember[];
  settings: FamilySettings;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  email: string;
  role: 'parent' | 'child' | 'guardian';
  avatar?: string;
  dateOfBirth?: string;
  joinedAt: string;
}

export interface FamilySettings {
  currency: string;
  timezone: string;
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  privacy: {
    shareData: boolean;
    allowInvites: boolean;
  };
}

export const FamilyApi = {
  getFamilyData: async (familyId: string): Promise<FamilyData> => {
    try {
      // For now, return mock data - replace with actual API call
      const familyData: FamilyData = {
        id: familyId,
        name: 'The Johnson Family',
        members: [
          {
            id: 'member1',
            name: 'John Johnson',
            email: 'john@example.com',
            role: 'parent',
            joinedAt: new Date().toISOString(),
          },
          {
            id: 'member2',
            name: 'Jane Johnson',
            email: 'jane@example.com',
            role: 'parent',
            joinedAt: new Date().toISOString(),
          },
        ],
        settings: {
          currency: 'USD',
          timezone: 'America/New_York',
          language: 'en',
          notifications: {
            email: true,
            push: true,
            sms: false,
          },
          privacy: {
            shareData: false,
            allowInvites: true,
          },
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return familyData;
    } catch (error) {
      console.error('Error fetching family data:', error);
      throw error;
    }
  },

  updateFamilyData: async (familyId: string, updates: Partial<FamilyData>): Promise<FamilyData> => {
    try {
      // For now, return mock data - replace with actual API call
      const updatedFamily: FamilyData = {
        id: familyId,
        name: updates.name || 'Family',
        members: updates.members || [],
        settings: updates.settings || {
          currency: 'USD',
          timezone: 'America/New_York',
          language: 'en',
          notifications: { email: true, push: true, sms: false },
          privacy: { shareData: false, allowInvites: true },
        },
        createdAt: updates.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return updatedFamily;
    } catch (error) {
      console.error('Error updating family data:', error);
      throw error;
    }
  },

  addFamilyMember: async (familyId: string, member: Omit<FamilyMember, 'id' | 'joinedAt'>): Promise<FamilyMember> => {
    try {
      // For now, return mock member - replace with actual API call
      const newMember: FamilyMember = {
        ...member,
        id: Date.now().toString(),
        joinedAt: new Date().toISOString(),
      };
      return newMember;
    } catch (error) {
      console.error('Error adding family member:', error);
      throw error;
    }
  },

  removeFamilyMember: async (familyId: string, memberId: string): Promise<void> => {
    try {
      console.log('Removing family member:', memberId, 'from family:', familyId);
      // Implement actual API call
    } catch (error) {
      console.error('Error removing family member:', error);
      throw error;
    }
  },

  updateFamilyMember: async (familyId: string, memberId: string, updates: Partial<FamilyMember>): Promise<FamilyMember> => {
    try {
      // For now, return mock member - replace with actual API call
      const updatedMember: FamilyMember = {
        id: memberId,
        name: updates.name || 'Member',
        email: updates.email || 'member@example.com',
        role: updates.role || 'child',
        avatar: updates.avatar,
        dateOfBirth: updates.dateOfBirth,
        joinedAt: updates.joinedAt || new Date().toISOString(),
      };
      return updatedMember;
    } catch (error) {
      console.error('Error updating family member:', error);
      throw error;
    }
  },
};