import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { LocalFamilyServiceStatic as LocalFamilyService } from '../services/localFamilyService';
import type { Family, FamilyMember, FamilySettings } from '../types/family';

// Re-export for backward compatibility
export type { Family, FamilyMember, FamilySettings } from '../types/family';

// Extended types for slice-specific needs
export interface ExtendedFamilyMember extends FamilyMember {
  email?: string;
  level?: number;
  xp?: number;
  tickets?: number;
  achievements?: string[];
  isOnline?: boolean;
  lastSeen?: string;
}

export interface SubscriptionInfo {
  plan: 'free' | 'premium' | 'family';
  status: 'active' | 'cancelled' | 'expired';
  expiresAt?: string;
  features: string[];
}

export interface ExtendedFamily extends Family {
  subscription?: SubscriptionInfo;
}

export interface FamilyState {
  family: ExtendedFamily | null;
  currentFamily: ExtendedFamily | null; // Alias for compatibility
  members: ExtendedFamilyMember[];
  invitations: FamilyInvitation[];
  isLoading: boolean;
  error: string | null;
}

export interface FamilyInvitation {
  id: string;
  familyId: string;
  email: string;
  role: 'parent' | 'child' | 'guardian';
  invitedBy: string;
  createdAt: string;
  expiresAt: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
}

const initialState: FamilyState = {
  family: null,
  currentFamily: null,
  members: [],
  invitations: [],
  isLoading: false,
  error: null,
};

// Async thunks for local storage operations
export const fetchFamily = createAsyncThunk(
  'family/fetchFamily',
  async (familyId: string) => {
    return await LocalFamilyService.getFamily(familyId);
  }
);

export const createFamily = createAsyncThunk(
  'family/createFamily',
  async (familyData: Omit<Family, 'id' | 'createdAt' | 'updatedAt'>) => {
    return await LocalFamilyService.createFamily(familyData);
  }
);

export const updateFamilyData = createAsyncThunk(
  'family/updateFamilyData',
  async ({ familyId, updates }: { familyId: string; updates: Partial<Family> }) => {
    return await LocalFamilyService.updateFamily(familyId, updates);
  }
);

export const fetchMembers = createAsyncThunk(
  'family/fetchMembers',
  async (familyId: string) => {
    return await LocalFamilyService.getMembers(familyId);
  }
);

export const addFamilyMember = createAsyncThunk(
  'family/addFamilyMember',
  async ({ familyId, member }: { familyId: string; member: Omit<FamilyMember, 'id'> }) => {
    return await LocalFamilyService.addMember(familyId, member);
  }
);

export const updateFamilyMember = createAsyncThunk(
  'family/updateFamilyMember',
  async ({ familyId, memberId, updates }: { familyId: string; memberId: string; updates: Partial<FamilyMember> }) => {
    return await LocalFamilyService.updateMember(familyId, memberId, updates);
  }
);

export const removeFamilyMember = createAsyncThunk(
  'family/removeFamilyMember',
  async ({ familyId, memberId }: { familyId: string; memberId: string }) => {
    await LocalFamilyService.removeMember(familyId, memberId);
    return memberId;
  }
);

export const updateFamilySettingsData = createAsyncThunk(
  'family/updateFamilySettingsData',
  async ({ familyId, settings }: { familyId: string; settings: Partial<FamilySettings> }) => {
    return await LocalFamilyService.updateFamilySettings(familyId, settings);
  }
);

const familySlice = createSlice({
  name: 'family',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setFamily: (state, action: PayloadAction<Family>) => {
      state.family = action.payload as ExtendedFamily;
      state.currentFamily = action.payload as ExtendedFamily; // Keep in sync
      state.members = ((action.payload.members || []) as FamilyMember[]).map(m => m as ExtendedFamilyMember);
    },
    updateFamily: (state, action: PayloadAction<Partial<Family>>) => {
      if (state.family) {
        state.family = { ...state.family, ...action.payload } as ExtendedFamily;
        state.currentFamily = state.family; // Keep in sync
      }
    },
    setMembers: (state, action: PayloadAction<FamilyMember[]>) => {
      state.members = action.payload as ExtendedFamilyMember[];
      if (state.family) {
        state.family.members = action.payload;
      }
    },
    addMember: (state, action: PayloadAction<FamilyMember>) => {
      state.members.push(action.payload as ExtendedFamilyMember);
      if (state.family && state.family.members) {
        state.family.members.push(action.payload);
      }
    },
    updateMember: (state, action: PayloadAction<FamilyMember>) => {
      const index = state.members.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.members[index] = action.payload as ExtendedFamilyMember;
        if (state.family && state.family.members) {
          const familyIndex = state.family.members.findIndex(m => m.id === action.payload.id);
          if (familyIndex !== -1) {
            state.family.members[familyIndex] = action.payload;
          }
        }
      }
    },
    removeMember: (state, action: PayloadAction<string>) => {
      state.members = state.members.filter(m => m.id !== action.payload);
      if (state.family && state.family.members) {
        state.family.members = state.family.members.filter(m => m.id !== action.payload);
      }
    },
    updateMemberOnlineStatus: (state, action: PayloadAction<{ memberId: string; isOnline: boolean; lastSeen?: string }>) => {
      const { memberId, isOnline, lastSeen } = action.payload;
      const member = state.members.find(m => m.id === memberId);
      if (member) {
        member.isOnline = isOnline;
        if (lastSeen) {
          member.lastSeen = lastSeen;
        }
      }
    },
    setInvitations: (state, action: PayloadAction<FamilyInvitation[]>) => {
      state.invitations = action.payload;
    },
    addInvitation: (state, action: PayloadAction<FamilyInvitation>) => {
      state.invitations.push(action.payload);
    },
    updateInvitation: (state, action: PayloadAction<FamilyInvitation>) => {
      const index = state.invitations.findIndex(i => i.id === action.payload.id);
      if (index !== -1) {
        state.invitations[index] = action.payload;
      }
    },
    removeInvitation: (state, action: PayloadAction<string>) => {
      state.invitations = state.invitations.filter(i => i.id !== action.payload);
    },
    updateFamilySettings: (state, action: PayloadAction<Partial<FamilySettings>>) => {
      if (state.family) {
        state.family.settings = { ...state.family.settings, ...action.payload };
      }
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch family
    builder
      .addCase(fetchFamily.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFamily.fulfilled, (state, action) => {
        state.isLoading = false;
        state.family = action.payload as ExtendedFamily;
        state.currentFamily = action.payload as ExtendedFamily; // Keep in sync
        state.members = ((action.payload.members || []) as FamilyMember[]).map(m => m as ExtendedFamilyMember);
      })
      .addCase(fetchFamily.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch family';
      })
      
    // Create family
    builder
      .addCase(createFamily.fulfilled, (state, action) => {
        state.family = action.payload as ExtendedFamily;
        state.currentFamily = action.payload as ExtendedFamily; // Keep in sync
        state.members = ((action.payload.members || []) as FamilyMember[]).map(m => m as ExtendedFamilyMember);
      })

    // Update family
    builder
      .addCase(updateFamilyData.fulfilled, (state, action) => {
        state.family = action.payload as ExtendedFamily;
        state.currentFamily = action.payload as ExtendedFamily; // Keep in sync
        state.members = ((action.payload.members || []) as FamilyMember[]).map(m => m as ExtendedFamilyMember);
      })

    // Fetch members
    builder
      .addCase(fetchMembers.fulfilled, (state, action) => {
        state.members = action.payload as ExtendedFamilyMember[];
        if (state.family) {
          state.family.members = action.payload;
        }
      })

    // Add member
    builder
      .addCase(addFamilyMember.fulfilled, (state, action) => {
        state.members.push(action.payload as ExtendedFamilyMember);
        if (state.family && state.family.members) {
          state.family.members.push(action.payload);
        }
      })

    // Update member
    builder
      .addCase(updateFamilyMember.fulfilled, (state, action) => {
        const index = state.members.findIndex(m => m.id === action.payload.id);
        if (index !== -1) {
          state.members[index] = action.payload as ExtendedFamilyMember;
          if (state.family && state.family.members) {
            const familyIndex = state.family.members.findIndex(m => m.id === action.payload.id);
            if (familyIndex !== -1) {
              state.family.members[familyIndex] = action.payload;
            }
          }
        }
      })

    // Remove member
    builder
      .addCase(removeFamilyMember.fulfilled, (state, action) => {
        state.members = state.members.filter(m => m.id !== action.payload);
        if (state.family && state.family.members) {
          state.family.members = state.family.members.filter(m => m.id !== action.payload);
        }
      })

    // Update family settings
    builder
      .addCase(updateFamilySettingsData.fulfilled, (state, action) => {
        if (state.family) {
          state.family = action.payload as ExtendedFamily;
          state.currentFamily = action.payload as ExtendedFamily;
        }
      });
  },
});

export const {
  setLoading,
  setFamily,
  updateFamily,
  setMembers,
  addMember,
  updateMember,
  removeMember,
  updateMemberOnlineStatus,
  setInvitations,
  addInvitation,
  updateInvitation,
  removeInvitation,
  updateFamilySettings,
  setError,
  clearError,
} = familySlice.actions;

// Selectors
export const selectFamily = (state: { family: FamilyState }) => state.family.family;
export const selectCurrentFamily = (state: { family: FamilyState }) => state.family.currentFamily;
export const selectFamilyMembers = (state: { family: FamilyState }) => state.family.members;
export const selectFamilyInvitations = (state: { family: FamilyState }) => state.family.invitations;
export const selectFamilyLoading = (state: { family: FamilyState }) => state.family.isLoading;
export const selectFamilyError = (state: { family: FamilyState }) => state.family.error;

export default familySlice.reducer;