# Detailed Plan to Missing Deployment
# NestQuest Mobile - Sprint Plan & Ticket Breakdown

**Product Manager**: Deployment Readiness Initiative
**Team**: Mobile Architect, UX/UI Lead, Senior Developer, QA Engineer
**Timeline**: 7 weeks (35 working days)
**Target Launch Date**: Week 7
**Team Size**: 2-3 developers + 1 designer + PM + QA

---

## Table of Contents

1. [Team Structure & Roles](#team-structure--roles)
2. [Sprint Overview](#sprint-overview)
3. [Sprint 1: Foundation & Blockers](#sprint-1-foundation--blockers-week-1-2)
4. [Sprint 2: Quality & Testing](#sprint-2-quality--testing-week-3-4)
5. [Sprint 3: Polish & Assets](#sprint-3-polish--assets-week-5)
6. [Sprint 4: Beta & Launch](#sprint-4-beta--launch-week-6-7)
7. [Risk Management](#risk-management)
8. [Success Metrics](#success-metrics)
9. [Appendix: All Tickets](#appendix-all-tickets-reference)

---

## Team Structure & Roles

### Core Team

| Role | Responsibilities | Time Commitment |
|------|-----------------|-----------------|
| **Product Manager** | Sprint planning, stakeholder communication, roadmap | 100% |
| **Senior Mobile Dev 1** | Backend integration, architecture, TypeScript fixes | 100% |
| **Senior Mobile Dev 2** | Feature implementation, testing, bug fixes | 100% |
| **UX/UI Designer** | App assets, UX improvements, design system | 50% |
| **QA Engineer** | Test creation, manual testing, automation | 100% |
| **Backend Developer** | API endpoints, database, authentication (if needed) | 50-100% |

### Decision Makers

| Person | Role | Approval Authority |
|--------|------|-------------------|
| CTO | Technical decisions | Architecture, tech stack |
| Head of Product | Feature scope | MVP definition, timeline |
| Legal Counsel | Compliance | Privacy policy, COPPA |
| Design Lead | Visual design | App icon, branding |

---

## Sprint Overview

### 7-Week Roadmap

```
Week 1-2: SPRINT 1 - Foundation & Critical Blockers
├── TypeScript fixes
├── ESLint fixes
├── Authentication implementation
├── Backend integration decision
└── COPPA compliance

Week 3-4: SPRINT 2 - Quality & Testing
├── Unit tests (target: 40% coverage)
├── E2E tests (critical flows)
├── Security fixes
├── Performance optimization
└── Bug fixes

Week 5: SPRINT 3 - Polish & Assets
├── App store assets
├── UX improvements (dark mode, navigation)
├── Accessibility
└── Legal docs finalization

Week 6-7: SPRINT 4 - Beta & Launch
├── Beta testing (TestFlight + Internal Testing)
├── Bug fixes from beta
├── App store submission
├── Launch preparation
└── Marketing coordination
```

### Velocity Assumptions

- **Story Points**: Fibonacci (1, 2, 3, 5, 8, 13)
- **Team Velocity**: 40-50 points per 2-week sprint
- **Buffer**: 20% for unknowns/blockers
- **Daily Standup**: 15 min
- **Sprint Review**: Every 2 weeks
- **Retrospective**: Every 2 weeks

---

## Sprint 1: Foundation & Blockers (Week 1-2)

**Goal**: Fix all P0 critical blockers preventing deployment

**Total Story Points**: 47
**Team Capacity**: 50 points (2 weeks × 2 devs)
**Risk**: Medium (dependency on backend team)

### Sprint 1 Backlog

---

### EPIC: Build System Fixes

#### **Ticket #001: Fix TypeScript Compilation Errors**
**Type**: Bug
**Priority**: P0 - Critical Blocker
**Assignee**: Senior Dev 1
**Story Points**: 8
**Sprint**: 1
**Status**: To Do

**Description**:
The codebase has 1,179 TypeScript errors preventing production builds. Root causes identified:
1. Missing Jest type definitions (affects 87 test files)
2. Role type case mismatch ('parent' vs 'PARENT')
3. Redux type incompatibilities

**Acceptance Criteria**:
- [ ] `npm run type-check` passes with 0 errors
- [ ] All test files have proper Jest types
- [ ] Role types standardized to lowercase across codebase
- [ ] Redux slice types aligned with service layer types
- [ ] CI/CD pipeline runs type-check successfully

**Technical Tasks**:
1. Install `@types/jest` and `@jest/globals`
   ```bash
   npm install --save-dev @types/jest @jest/globals
   ```
2. Create canonical type definitions in `src/types/`:
   - `roles.ts` - Role type definitions
   - `preferences.ts` - User preference types
   - `api.ts` - API response types
3. Update all 34 files with role comparisons:
   - Find: `user.role === 'PARENT'`
   - Replace: `user.role === 'parent'`
4. Align Redux types with service types:
   - Update `src/features/profile/store/profileSlice.ts`
   - Update `src/services/sync/profileSyncService.ts`
5. Run type-check iteratively until 0 errors

**Blockers**:
- None

**Files Affected**:
- `src/__tests__/integration/*.test.tsx` (87 files)
- `src/app/(drawer)/admin/role-management.tsx`
- `src/services/monetizationService.ts`
- `src/services/sync/profileSyncService.ts`
- `src/types/` (new directory)

**Effort**: 2 days

---

#### **Ticket #002: Fix ESLint Critical Errors**
**Type**: Bug
**Priority**: P0 - Critical Blocker
**Assignee**: Senior Dev 2
**Story Points**: 5
**Sprint**: 1
**Status**: To Do

**Description**:
311 ESLint violations (35 errors, 276 warnings) are blocking the CI/CD pipeline. The repo has `--max-warnings 0` flag, so warnings cause build failures.

**Acceptance Criteria**:
- [ ] `npm run lint` passes with 0 errors
- [ ] Warnings reduced to <50 (i18n violations can be deferred)
- [ ] All unreachable code removed
- [ ] All nested component definitions extracted
- [ ] CI/CD lint check passes

**Technical Tasks**:
1. Fix unreachable code:
   - `src/services/profile/avatarService.ts:344` - Complete API implementation
   - `src/services/renewal/renewalCalendarService.ts:12,40` - Fix logic flow
   - `src/services/renewal/renewalService.ts:327,337` - Implement actual renewal
2. Extract nested components:
   ```typescript
   // Before (in render function):
   const NestedComponent = () => <View>...</View>;

   // After (outside component):
   const NestedComponent = memo(() => <View>...</View>);
   ```
   - Extract 17 nested components in `app/(drawer)/(tabs)/_layout.tsx`
3. Fix variable shadowing issues
4. Run `npm run lint:fix` for auto-fixable issues

**Blockers**:
- None

**Files Affected**:
- `src/services/profile/avatarService.ts`
- `src/services/renewal/renewalCalendarService.ts`
- `src/services/renewal/renewalService.ts`
- `app/(drawer)/(tabs)/_layout.tsx`
- `app/(drawer)/_layout.tsx`

**Effort**: 1.5 days

---

### EPIC: Authentication & User Management

#### **Ticket #003: Implement Working Authentication System**
**Type**: Feature
**Priority**: P0 - Critical Blocker
**Assignee**: Senior Dev 1
**Story Points**: 13
**Sprint**: 1
**Status**: To Do

**Description**:
Current authentication is non-functional (mock only). Users cannot actually sign up or log in. This is the #1 blocker preventing any real user from using the app.

**Acceptance Criteria**:
- [ ] Users can sign up with email/password
- [ ] Email validation and duplicate checking
- [ ] Users can log in and receive JWT token
- [ ] Token stored securely in expo-secure-store
- [ ] Session persists across app restarts
- [ ] Automatic token refresh before expiration
- [ ] Logout functionality clears session
- [ ] "Forgot Password" flow implemented
- [ ] Integration tests for all auth flows

**Technical Tasks**:

**Phase 1: Backend API Integration** (if backend exists)
1. Create auth API endpoints:
   ```typescript
   // src/services/api/authApi.ts
   export const authApi = {
     signup: (email, password, name) => api.post('/auth/signup', { email, password, name }),
     login: (email, password) => api.post('/auth/login', { email, password }),
     refreshToken: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
     logout: () => api.post('/auth/logout'),
     forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
     resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }),
   };
   ```

2. Implement JWT token management:
   ```typescript
   // src/services/auth/tokenService.ts
   import * as SecureStore from 'expo-secure-store';

   export const tokenService = {
     async saveTokens(accessToken: string, refreshToken: string) {
       await SecureStore.setItemAsync('accessToken', accessToken);
       await SecureStore.setItemAsync('refreshToken', refreshToken);
     },

     async getAccessToken(): Promise<string | null> {
       return await SecureStore.getItemAsync('accessToken');
     },

     async refreshAccessToken(): Promise<string> {
       const refreshToken = await SecureStore.getItemAsync('refreshToken');
       const response = await authApi.refreshToken(refreshToken);
       await this.saveTokens(response.accessToken, refreshToken);
       return response.accessToken;
     },

     async clearTokens() {
       await SecureStore.deleteItemAsync('accessToken');
       await SecureStore.deleteItemAsync('refreshToken');
     },
   };
   ```

3. Update Redux auth slice:
   ```typescript
   // src/features/auth/store/authSlice.ts
   export const login = createAsyncThunk(
     'auth/login',
     async ({ email, password }: LoginCredentials) => {
       const response = await authApi.login(email, password);
       await tokenService.saveTokens(response.accessToken, response.refreshToken);
       return response.user;
     }
   );
   ```

4. Add session management:
   - Implement token expiry check
   - Auto-refresh token before expiration
   - Handle refresh token failure (force logout)

**Phase 2: Update UI Components**
1. Update LoginForm:
   - Remove mock authentication
   - Add proper error handling
   - Show loading states
   - Display API errors to user

2. Update SignUpScreen:
   - Add email validation (regex + API check)
   - Add password strength indicator
   - Add terms & privacy acceptance checkboxes
   - Show success message before redirect

3. Implement ForgotPasswordScreen:
   - Email input form
   - Send reset email
   - Show success message
   - Link to check email

**Phase 3: Testing**
1. Write integration tests:
   - Signup → Success → Redirects to dashboard
   - Signup → Duplicate email → Shows error
   - Login → Success → Token stored
   - Login → Invalid credentials → Shows error
   - Token expiry → Auto-refresh → Continues session
   - Logout → Token cleared → Redirects to login

**Dependencies**:
- Backend authentication API must exist
- If no backend: Must implement Ticket #004 (Firebase Auth)

**Blockers**:
- **DECISION REQUIRED**: Which backend? (Custom API, Firebase, Supabase, AWS Amplify)

**Files Affected**:
- `src/services/api/authApi.ts` (new)
- `src/services/auth/tokenService.ts` (new)
- `src/features/auth/store/authSlice.ts` (major refactor)
- `src/features/auth/components/LoginForm.tsx`
- `src/features/auth/screens/SignUpScreen.tsx`
- `src/features/auth/screens/ForgotPasswordScreen.tsx` (new)

**Effort**: 4 days

---

#### **Ticket #004: [ALTERNATIVE] Implement Firebase Authentication**
**Type**: Feature
**Priority**: P0 - Critical Blocker (if no custom backend)
**Assignee**: Senior Dev 1
**Story Points**: 8
**Sprint**: 1
**Status**: Blocked (pending backend decision)

**Description**:
If custom backend doesn't exist or isn't ready, implement Firebase Authentication as a faster alternative to get to market quickly.

**Acceptance Criteria**:
- [ ] Firebase project created and configured
- [ ] Email/password authentication working
- [ ] Social auth (Google, Apple) working
- [ ] User profile synced to Firestore
- [ ] Session persistence working
- [ ] Password reset working

**Technical Tasks**:
1. Install Firebase:
   ```bash
   npm install firebase @react-native-firebase/app @react-native-firebase/auth
   ```

2. Configure Firebase:
   ```typescript
   // src/config/firebase.ts
   import { initializeApp } from 'firebase/app';
   import { getAuth } from 'firebase/auth';

   const firebaseConfig = {
     apiKey: process.env.FIREBASE_API_KEY,
     authDomain: process.env.FIREBASE_AUTH_DOMAIN,
     projectId: process.env.FIREBASE_PROJECT_ID,
   };

   const app = initializeApp(firebaseConfig);
   export const auth = getAuth(app);
   ```

3. Implement auth methods:
   ```typescript
   import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';

   export const authService = {
     async signup(email: string, password: string, name: string) {
       const userCredential = await createUserWithEmailAndPassword(auth, email, password);
       await updateProfile(userCredential.user, { displayName: name });
       return userCredential.user;
     },

     async login(email: string, password: string) {
       const userCredential = await signInWithEmailAndPassword(auth, email, password);
       return userCredential.user;
     },
   };
   ```

4. Update Redux to use Firebase
5. Add social authentication (Google, Apple Sign-In)

**Pros**:
- Fast to implement (2-3 days vs 5+ days for custom backend)
- Free tier supports 10k+ users
- Battle-tested, reliable
- Built-in email verification, password reset

**Cons**:
- Vendor lock-in
- Less control over auth flow
- Costs scale with usage

**Effort**: 3 days

---

### EPIC: Backend Integration

#### **Ticket #005: Backend Integration Decision & Planning**
**Type**: Decision
**Priority**: P0 - Critical Blocker
**Assignee**: Product Manager + CTO
**Story Points**: 1
**Sprint**: 1
**Status**: To Do

**Description**:
CRITICAL DECISION needed before proceeding with development. All feature APIs currently point to localhost and use mock data. We must decide on backend architecture.

**Options**:

| Option | Pros | Cons | Timeline | Cost |
|--------|------|------|----------|------|
| **A: Custom Backend** | Full control, custom features | Requires backend dev, more complex | 2-3 weeks | High |
| **B: Firebase** | Fast, scalable, managed | Vendor lock-in, less control | 1 week | Medium |
| **C: Supabase** | Open-source Firebase alternative | Newer, less mature | 1-2 weeks | Medium |
| **D: AWS Amplify** | Enterprise-grade, integrates well | Complex setup, learning curve | 2 weeks | High |
| **E: Mobile-Only** | No backend needed, fastest | No sync, no collaboration | 1 week | Low |

**Decision Criteria**:
1. Time to market (how fast can we launch?)
2. Budget (development + operational costs)
3. Scalability (can it handle 100k+ users?)
4. Team expertise (do we have backend developers?)
5. Feature requirements (real-time chat, family sync)

**Acceptance Criteria**:
- [ ] Decision documented with rationale
- [ ] Technical approach defined
- [ ] Timeline estimated
- [ ] Budget approved
- [ ] Team assigned

**Action Items**:
1. Schedule decision meeting with CTO, PM, Tech Lead
2. Review current backend status (if custom API exists)
3. Evaluate each option against criteria
4. Make decision and communicate to team
5. Create implementation tickets

**Effort**: 4 hours (meetings + documentation)

---

#### **Ticket #006: Create Environment Configuration**
**Type**: Task
**Priority**: P0 - Critical Blocker
**Assignee**: Senior Dev 2
**Story Points**: 3
**Sprint**: 1
**Status**: Blocked (depends on #005)

**Description**:
All API endpoints are hardcoded to `http://localhost:3000/api`. Need environment-based configuration for dev/staging/prod.

**Acceptance Criteria**:
- [ ] `.env.example` file created with all required variables
- [ ] `.env` files for dev/staging/prod environments
- [ ] Environment variables validated with Zod schema
- [ ] API base URLs use environment config
- [ ] Expo Constants configured for runtime access
- [ ] Documentation updated with setup instructions

**Technical Tasks**:
1. Create `.env.example`:
   ```bash
   # API Configuration
   API_BASE_URL=https://api.nestquest.com
   API_TIMEOUT=10000

   # Firebase (if using)
   FIREBASE_API_KEY=your_api_key
   FIREBASE_AUTH_DOMAIN=your_domain
   FIREBASE_PROJECT_ID=your_project_id

   # Features
   ENABLE_ANALYTICS=true
   ENABLE_CRASH_REPORTING=true

   # Environment
   ENVIRONMENT=development
   ```

2. Create environment loader:
   ```typescript
   // src/config/env.ts
   import { z } from 'zod';

   const envSchema = z.object({
     API_BASE_URL: z.string().url(),
     API_TIMEOUT: z.string().transform(Number),
     FIREBASE_API_KEY: z.string().optional(),
     ENVIRONMENT: z.enum(['development', 'staging', 'production']),
   });

   const env = envSchema.parse({
     API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
     API_TIMEOUT: process.env.EXPO_PUBLIC_API_TIMEOUT,
     FIREBASE_API_KEY: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
     ENVIRONMENT: process.env.EXPO_PUBLIC_ENVIRONMENT,
   });

   export default env;
   ```

3. Update all API files to use config:
   ```typescript
   // Before:
   const API_BASE_URL = 'http://localhost:3000/api';

   // After:
   import env from '@/config/env';
   const API_BASE_URL = env.API_BASE_URL;
   ```

4. Configure EAS Build profiles:
   ```json
   // eas.json
   {
     "build": {
       "development": {
         "env": {
           "EXPO_PUBLIC_API_BASE_URL": "http://localhost:3000/api"
         }
       },
       "staging": {
         "env": {
           "EXPO_PUBLIC_API_BASE_URL": "https://staging-api.nestquest.com"
         }
       },
       "production": {
         "env": {
           "EXPO_PUBLIC_API_BASE_URL": "https://api.nestquest.com"
         }
       }
     }
   }
   ```

**Files Affected**:
- `.env.example` (new)
- `src/config/env.ts` (new)
- All API service files (10+ files)
- `eas.json`

**Effort**: 1 day

---

#### **Ticket #007: Implement Centralized API Client**
**Type**: Refactor
**Priority**: P0 - High Priority
**Assignee**: Senior Dev 1
**Story Points**: 5
**Sprint**: 1
**Status**: Blocked (depends on #006)

**Description**:
Currently every feature has duplicated fetch logic. Need centralized API client with interceptors for auth, error handling, and retry logic.

**Acceptance Criteria**:
- [ ] Axios-based API client created
- [ ] Request interceptor adds auth token
- [ ] Response interceptor handles 401 (token refresh)
- [ ] Global error handler implemented
- [ ] Retry logic for network failures
- [ ] Request timeout configured
- [ ] All feature APIs migrated to use client

**Technical Tasks**:
1. Install axios:
   ```bash
   npm install axios
   ```

2. Create API client:
   ```typescript
   // src/services/api/client.ts
   import axios from 'axios';
   import env from '@/config/env';
   import { tokenService } from '@/services/auth/tokenService';

   const client = axios.create({
     baseURL: env.API_BASE_URL,
     timeout: env.API_TIMEOUT,
     headers: {
       'Content-Type': 'application/json',
     },
   });

   // Request interceptor: Add auth token
   client.interceptors.request.use(
     async (config) => {
       const token = await tokenService.getAccessToken();
       if (token) {
         config.headers.Authorization = `Bearer ${token}`;
       }
       return config;
     },
     (error) => Promise.reject(error)
   );

   // Response interceptor: Handle token refresh
   client.interceptors.response.use(
     (response) => response,
     async (error) => {
       const originalRequest = error.config;

       if (error.response?.status === 401 && !originalRequest._retry) {
         originalRequest._retry = true;

         try {
           const newToken = await tokenService.refreshAccessToken();
           originalRequest.headers.Authorization = `Bearer ${newToken}`;
           return client(originalRequest);
         } catch (refreshError) {
           // Refresh failed, logout user
           await tokenService.clearTokens();
           // Navigate to login
           return Promise.reject(refreshError);
         }
       }

       return Promise.reject(error);
     }
   );

   export default client;
   ```

3. Create API error handler:
   ```typescript
   // src/services/api/errorHandler.ts
   import { AxiosError } from 'axios';

   export function handleApiError(error: AxiosError) {
     if (error.response) {
       // Server responded with error
       switch (error.response.status) {
         case 400:
           return { message: 'Invalid request. Please check your input.' };
         case 401:
           return { message: 'Session expired. Please log in again.' };
         case 403:
           return { message: 'You don\'t have permission to do that.' };
         case 404:
           return { message: 'Resource not found.' };
         case 500:
           return { message: 'Server error. Please try again later.' };
         default:
           return { message: 'Something went wrong. Please try again.' };
       }
     } else if (error.request) {
       // Network error
       return { message: 'Network error. Please check your connection.' };
     } else {
       // Unknown error
       return { message: 'An unexpected error occurred.' };
     }
   }
   ```

4. Migrate existing API files:
   ```typescript
   // Before (in budgetApi.ts):
   const response = await fetch(`http://localhost:3000/api/budgets`, {
     method: 'GET',
     headers: { 'Authorization': `Bearer ${token}` },
   });

   // After:
   import client from '@/services/api/client';
   const response = await client.get('/budgets');
   ```

5. Add retry logic for failed requests:
   ```bash
   npm install axios-retry
   ```

**Files Affected**:
- `src/services/api/client.ts` (new)
- `src/services/api/errorHandler.ts` (new)
- All 10+ API service files (refactor)

**Effort**: 2 days

---

### EPIC: Legal & Compliance

#### **Ticket #008: Implement COPPA Compliance**
**Type**: Feature
**Priority**: P0 - Critical Blocker (Legal Risk)
**Assignee**: Senior Dev 2 + Legal Counsel
**Story Points**: 8
**Sprint**: 1
**Status**: To Do

**Description**:
NestQuest is a family app with child users, making it subject to COPPA (Children's Online Privacy Protection Act). Current implementation violates COPPA by:
1. No age gate
2. No parental consent for children <13
3. No parental controls dashboard
4. Collecting data from children without consent

**Acceptance Criteria**:
- [ ] Age gate implemented on signup
- [ ] Parental consent flow for children <13
- [ ] Parent email verification system
- [ ] Parental controls dashboard
- [ ] Privacy policy updated with children's section
- [ ] Data collection minimized for children
- [ ] Legal review approval

**Technical Tasks**:

**Phase 1: Age Gate** (1 day)
1. Add birthdate input to signup:
   ```typescript
   // SignUpScreen.tsx
   <DateTimePicker
     label="Birth Date"
     value={birthdate}
     onChange={setBirthdate}
     maximumDate={new Date()} // Can't be in future
     required
   />
   ```

2. Calculate age and branch flow:
   ```typescript
   const age = calculateAge(birthdate);

   if (age < 13) {
     navigation.navigate('ParentalConsent');
   } else if (age < 18) {
     // Teen: collect parent email but simplified flow
     navigation.navigate('TeenSignup');
   } else {
     // Adult: normal flow
     navigation.navigate('CompleteProfile');
   }
   ```

**Phase 2: Parental Consent Flow** (2 days)
1. Create ParentalConsentScreen:
   ```typescript
   // For children <13:
   // 1. Collect parent email
   // 2. Send verification email to parent
   // 3. Parent clicks link → consent page
   // 4. Parent reviews data collection
   // 5. Parent explicitly consents
   // 6. Child account created
   ```

2. Create backend API endpoints:
   ```typescript
   POST /auth/parental-consent/request
   {
     childName: string,
     childAge: number,
     parentEmail: string,
   }
   // → Sends email to parent

   POST /auth/parental-consent/verify
   {
     token: string,
     consent: boolean,
   }
   // → Creates child account if consent=true
   ```

3. Email template for parents:
   ```
   Subject: Your child wants to join NestQuest

   Hi Parent,

   Your child [Child Name] has requested to create a NestQuest account.

   NestQuest is a family organization app that helps families:
   - Manage tasks and chores
   - Track achievements
   - Earn rewards

   We need your permission to create an account for your child.

   Data we'll collect:
   - First name only (no last name)
   - Age (not exact birthdate)
   - Avatar (cartoon only, no photos)

   Data we won't collect:
   - Email address
   - Location
   - Photos
   - Personal information

   [Approve] [Deny]

   Questions? Read our Children's Privacy Policy: [link]
   ```

**Phase 3: Parental Controls Dashboard** (2 days)
1. Create parent dashboard showing:
   - Child's tasks and achievements
   - Points earned
   - Rewards redeemed
   - Time spent in app
   - Messages sent (if using chat)

2. Parent controls:
   - View child's data
   - Delete child's data
   - Disable/enable features
   - Set time limits
   - Export data

**Phase 4: Data Minimization** (1 day)
1. Create separate user schemas:
   ```typescript
   // Adult user
   interface AdultUser {
     email: string;
     name: string;
     birthdate: Date;
     location?: string;
     // ... full data
   }

   // Child user (<13)
   interface ChildUser {
     firstName: string;      // ✓ OK
     age: number;            // ✓ OK (not birthdate)
     avatar: string;         // ✓ OK (cartoon only)
     parentEmail: string;    // ✓ OK (for parent access)
     // NO email, location, device ID, etc.
   }
   ```

2. Disable certain features for children:
   - No chat with strangers (family only)
   - No public profiles
   - No location sharing
   - No photo uploads

**Phase 5: Privacy Policy Update** (1 day)
1. Add "Children's Privacy" section to privacy policy:
   ```markdown
   ## Children's Privacy

   NestQuest is designed for families, including children under 13.

   **Parental Consent**:
   We require parental consent before creating accounts for children under 13.

   **Data Collection from Children**:
   We collect only the minimum data necessary:
   - First name
   - Age
   - Avatar (cartoon)

   **Parental Rights**:
   Parents can:
   - View their child's data
   - Delete their child's account
   - Export their child's data
   - Contact us: privacy@nestquest.com

   **COPPA Compliance**:
   We comply with the Children's Online Privacy Protection Act (COPPA).
   ```

2. Legal review and approval

**Dependencies**:
- Legal counsel review
- Backend API for parental consent flow
- Email service for verification emails

**Blockers**:
- None (can start immediately)

**Files Affected**:
- `src/features/auth/screens/SignUpScreen.tsx`
- `src/features/auth/screens/ParentalConsentScreen.tsx` (new)
- `src/features/family/screens/ParentalControlsScreen.tsx` (new)
- `src/types/user.ts` (add ChildUser type)
- Privacy policy document

**Effort**: 3-4 days

---

### EPIC: Console & Code Quality

#### **Ticket #009: Remove All Console Statements**
**Type**: Refactor
**Priority**: P1 - High Priority
**Assignee**: Senior Dev 2
**Story Points**: 3
**Sprint**: 1
**Status**: To Do

**Description**:
1,179 console statements found across codebase. These cause performance issues and potential security risks (logging sensitive data).

**Acceptance Criteria**:
- [ ] Custom logger service created
- [ ] All console.log replaced with logger
- [ ] Babel plugin strips logs in production
- [ ] Sensitive data no longer logged
- [ ] Log levels implemented (debug, info, warn, error)

**Technical Tasks**:
1. Create logger service:
   ```typescript
   // src/services/logger/logger.ts
   import { Platform } from 'react-native';
   import env from '@/config/env';

   type LogLevel = 'debug' | 'info' | 'warn' | 'error';

   class Logger {
     private isDev = env.ENVIRONMENT === 'development';

     debug(...args: any[]) {
       if (this.isDev) {
         console.log('[DEBUG]', ...args);
       }
     }

     info(...args: any[]) {
       if (this.isDev) {
         console.info('[INFO]', ...args);
       }
     }

     warn(...args: any[]) {
       console.warn('[WARN]', ...args);
       // Send to monitoring service
       if (!this.isDev) {
         this.sendToMonitoring('warn', args);
       }
     }

     error(error: Error | string, context?: any) {
       console.error('[ERROR]', error, context);
       // Always send errors to monitoring
       this.sendToMonitoring('error', { error, context });
     }

     private sendToMonitoring(level: LogLevel, data: any) {
       // TODO: Integrate with Sentry/Bugsnag
     }
   }

   export const logger = new Logger();
   ```

2. Replace console statements:
   ```bash
   # Find all console statements:
   grep -r "console\." src/ --exclude-dir=node_modules

   # Replace with logger:
   # console.log(...) → logger.debug(...)
   # console.warn(...) → logger.warn(...)
   # console.error(...) → logger.error(...)
   ```

3. Add babel plugin to strip logs:
   ```bash
   npm install --save-dev babel-plugin-transform-remove-console
   ```

   ```javascript
   // babel.config.js
   module.exports = function(api) {
     const plugins = [];

     if (process.env.NODE_ENV === 'production') {
       plugins.push('transform-remove-console');
     }

     return {
       presets: ['babel-preset-expo'],
       plugins,
     };
   };
   ```

4. Audit for sensitive data logging:
   ```bash
   # Search for potential sensitive data logs:
   grep -r "password" src/
   grep -r "token" src/
   grep -r "email" src/
   ```

**Files Affected**:
- 20+ files with console statements
- `src/services/logger/logger.ts` (new)
- `babel.config.js`

**Effort**: 1.5 days

---

#### **Ticket #010: Downgrade React to 18.2.0**
**Type**: Bug
**Priority**: P1 - High Priority
**Assignee**: Senior Dev 1
**Story Points**: 2
**Sprint**: 1
**Status**: To Do

**Description**:
App is using React 19.1.0 (bleeding edge) which is not officially supported by React Native 0.81.5. This causes peer dependency warnings and potential runtime issues.

**Acceptance Criteria**:
- [ ] React downgraded to 18.2.0
- [ ] React DOM downgraded to 18.2.0
- [ ] No peer dependency warnings
- [ ] Full regression test passes
- [ ] App runs without errors on iOS/Android

**Technical Tasks**:
1. Downgrade React:
   ```bash
   npm install react@18.2.0 react-dom@18.2.0
   ```

2. Remove React 19-specific features:
   - Search for `use()` hook usage
   - Check for `useDeferredValue` (exists in 18 but verify usage)
   - Remove any experimental features

3. Test thoroughly:
   - Run on iOS simulator
   - Run on Android emulator
   - Test all major features
   - Check for any console errors/warnings

4. Update dependency list:
   ```bash
   npm install  # Reinstall all dependencies
   npm audit    # Check for new vulnerabilities
   ```

**Rollback Plan**:
If downgrade causes issues:
```bash
git checkout package.json package-lock.json
npm install
```

**Files Affected**:
- `package.json`
- `package-lock.json`
- Potentially `src/components/ui/OptimizedFlatList.tsx` (if using React 19 features)

**Effort**: 4 hours + testing

---

### Sprint 1 Summary

**Total Tickets**: 10
**Total Story Points**: 47
**Duration**: 2 weeks
**Team**: 2 developers

**Sprint Goal**: Fix all P0 critical blockers preventing deployment

**Definition of Done**:
- [ ] All tickets completed and tested
- [ ] TypeScript compiles with 0 errors
- [ ] ESLint passes with 0 errors
- [ ] Authentication works end-to-end
- [ ] Backend integration decision made
- [ ] COPPA compliance implemented
- [ ] Code review completed
- [ ] Sprint demo delivered

**Risks**:
1. Backend decision may delay Sprint 1 by 2-3 days
2. COPPA legal review may require revisions
3. Authentication implementation depends on backend choice

**Mitigation**:
- Make backend decision by Day 2 of sprint
- Engage legal counsel early
- Prepare fallback (Firebase) if backend delayed

---

## Sprint 2: Quality & Testing (Week 3-4)

**Goal**: Achieve 40% test coverage and ensure production quality

**Total Story Points**: 42
**Team Capacity**: 50 points
**Risk**: Low (clear deliverables)

### Sprint 2 Backlog

---

### EPIC: Unit Testing

#### **Ticket #011: Write Unit Tests for Services Layer**
**Type**: Testing
**Priority**: P0 - Critical
**Assignee**: Senior Dev 1 + QA Engineer
**Story Points**: 13
**Sprint**: 2
**Status**: To Do

**Description**:
Services layer currently has 1.1% test coverage. Need tests for all critical services (auth, API, gamification, sync, storage).

**Acceptance Criteria**:
- [ ] All service functions have unit tests
- [ ] Services layer coverage >70%
- [ ] Edge cases covered (null, undefined, errors)
- [ ] Mock external dependencies (API calls, storage)
- [ ] All tests pass in CI/CD

**Technical Tasks**:

**Priority 1: Authentication Service** (2 days)
```typescript
// src/services/auth/__tests__/tokenService.test.ts
import { tokenService } from '../tokenService';
import * as SecureStore from 'expo-secure-store';

jest.mock('expo-secure-store');

describe('tokenService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('saveTokens', () => {
    it('should save tokens to secure store', async () => {
      await tokenService.saveTokens('access123', 'refresh456');

      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('accessToken', 'access123');
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('refreshToken', 'refresh456');
    });

    it('should throw error if save fails', async () => {
      (SecureStore.setItemAsync as jest.Mock).mockRejectedValue(new Error('Storage full'));

      await expect(tokenService.saveTokens('access', 'refresh'))
        .rejects.toThrow('Storage full');
    });
  });

  describe('getAccessToken', () => {
    it('should retrieve token from secure store', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('access123');

      const token = await tokenService.getAccessToken();

      expect(token).toEqual('access123');
      expect(SecureStore.getItemAsync).toHaveBeenCalledWith('accessToken');
    });

    it('should return null if no token exists', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);

      const token = await tokenService.getAccessToken();

      expect(token).toBeNull();
    });
  });

  describe('refreshAccessToken', () => {
    it('should fetch new token and save it', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('refresh456');
      // Mock API call
      const mockRefresh = jest.fn().mockResolvedValue({
        accessToken: 'newAccess',
        refreshToken: 'refresh456',
      });

      const newToken = await tokenService.refreshAccessToken();

      expect(newToken).toEqual('newAccess');
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('accessToken', 'newAccess');
    });

    it('should throw error if refresh token is missing', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);

      await expect(tokenService.refreshAccessToken())
        .rejects.toThrow('No refresh token');
    });

    it('should throw error if API refresh fails', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('refresh456');
      // Mock API failure
      const mockRefresh = jest.fn().mockRejectedValue(new Error('Invalid refresh token'));

      await expect(tokenService.refreshAccessToken())
        .rejects.toThrow('Invalid refresh token');
    });
  });

  describe('clearTokens', () => {
    it('should delete both tokens', async () => {
      await tokenService.clearTokens();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('accessToken');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('refreshToken');
    });
  });
});
```

**Priority 2: Gamification Service** (2 days)
- Test XP calculation
- Test level progression
- Test achievement unlocking
- Test streak tracking

**Priority 3: API Client** (1 day)
- Test request interceptor (adds auth token)
- Test response interceptor (handles 401)
- Test error handling
- Test retry logic

**Priority 4: Storage/Sync Services** (2 days)
- Test offline queue
- Test data persistence
- Test conflict resolution
- Test sync logic

**Coverage Target**: 70% for services layer

**Effort**: 6-7 days

---

#### **Ticket #012: Write Unit Tests for Redux Slices**
**Type**: Testing
**Priority**: P0 - Critical
**Assignee**: Senior Dev 2 + QA Engineer
**Story Points**: 8
**Sprint**: 2
**Status**: To Do

**Description**:
Redux slices have 2.8% coverage. Need tests for all slices, reducers, thunks, and selectors.

**Acceptance Criteria**:
- [ ] All reducers tested
- [ ] All async thunks tested
- [ ] All selectors tested
- [ ] Redux state immutability verified
- [ ] Coverage >70% for Redux code

**Technical Tasks**:

**Example: Mission Slice Tests**
```typescript
// src/features/missions/store/__tests__/missionSlice.test.ts
import { configureStore } from '@reduxjs/toolkit';
import missionReducer, {
  addMission,
  completeMission,
  selectAllMissions,
  selectMissionById,
  selectCompletedMissionsCount,
} from '../missionSlice';

describe('missionSlice', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        missions: missionReducer,
      },
    });
  });

  describe('reducers', () => {
    it('should add a mission', () => {
      const mission = {
        id: '1',
        title: 'Test Mission',
        status: 'pending',
      };

      store.dispatch(addMission(mission));

      const state = store.getState().missions;
      expect(state.missions).toContainEqual(mission);
    });

    it('should not mutate state when adding mission', () => {
      const initialState = store.getState().missions;

      store.dispatch(addMission({ id: '1', title: 'Test', status: 'pending' }));

      expect(store.getState().missions).not.toBe(initialState); // New reference
    });

    it('should complete a mission', () => {
      store.dispatch(addMission({ id: '1', title: 'Test', status: 'pending' }));
      store.dispatch(completeMission('1'));

      const state = store.getState().missions;
      const mission = state.missions.find(m => m.id === '1');
      expect(mission?.status).toEqual('completed');
    });
  });

  describe('async thunks', () => {
    it('should fetch missions from API', async () => {
      const mockMissions = [{ id: '1', title: 'Mission 1' }];
      // Mock API call
      jest.spyOn(api, 'get').mockResolvedValue({ data: mockMissions });

      await store.dispatch(fetchMissions());

      const state = store.getState().missions;
      expect(state.missions).toEqual(mockMissions);
    });

    it('should handle API error when fetching missions', async () => {
      jest.spyOn(api, 'get').mockRejectedValue(new Error('Network error'));

      await store.dispatch(fetchMissions());

      const state = store.getState().missions;
      expect(state.error).toEqual('Network error');
    });
  });

  describe('selectors', () => {
    beforeEach(() => {
      store.dispatch(addMission({ id: '1', title: 'M1', status: 'pending' }));
      store.dispatch(addMission({ id: '2', title: 'M2', status: 'completed' }));
      store.dispatch(addMission({ id: '3', title: 'M3', status: 'pending' }));
    });

    it('should select all missions', () => {
      const state = store.getState();
      const missions = selectAllMissions(state);
      expect(missions).toHaveLength(3);
    });

    it('should select mission by ID', () => {
      const state = store.getState();
      const mission = selectMissionById(state, '2');
      expect(mission?.title).toEqual('M2');
    });

    it('should count completed missions', () => {
      const state = store.getState();
      const count = selectCompletedMissionsCount(state);
      expect(count).toEqual(1);
    });
  });
});
```

**Slices to Test**:
1. authSlice (highest priority)
2. missionSlice
3. gamificationSlice
4. budgetSlice
5. familySlice
6. chatSlice
7. settingsSlice

**Effort**: 4 days

---

### EPIC: Integration Testing

#### **Ticket #013: Write Integration Tests for Critical Flows**
**Type**: Testing
**Priority**: P0 - Critical
**Assignee**: QA Engineer + Senior Dev 2
**Story Points**: 8
**Sprint**: 2
**Status**: To Do

**Description**:
Need integration tests for end-to-end feature flows (auth, missions, gamification).

**Acceptance Criteria**:
- [ ] Authentication flow tested (signup → login → logout)
- [ ] Mission flow tested (create → assign → complete → earn XP)
- [ ] Budget flow tested (add transaction → update budget → view reports)
- [ ] Gamification flow tested (earn XP → level up → unlock achievement)
- [ ] All integration tests pass in CI/CD

**Technical Tasks**:

**Test 1: Authentication Flow**
```typescript
// src/__tests__/integration/auth.test.tsx
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { store } from '@/store';
import SignUpScreen from '@/features/auth/screens/SignUpScreen';

describe('Authentication Flow', () => {
  it('should complete full signup flow', async () => {
    const { getByPlaceholderText, getByText } = render(
      <Provider store={store}>
        <SignUpScreen />
      </Provider>
    );

    // Fill form
    fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
    fireEvent.changeText(getByPlaceholderText('Password'), 'password123');
    fireEvent.changeText(getByPlaceholderText('Name'), 'Test User');

    // Submit
    fireEvent.press(getByText('Sign Up'));

    // Wait for success
    await waitFor(() => {
      expect(getByText('Account created!')).toBeTruthy();
    });

    // Verify user in Redux store
    const state = store.getState();
    expect(state.auth.user?.email).toEqual('test@example.com');
  });

  it('should show error for duplicate email', async () => {
    // Mock API error
    jest.spyOn(api, 'post').mockRejectedValue({
      response: { data: { message: 'Email already exists' } }
    });

    const { getByPlaceholderText, getByText } = render(
      <Provider store={store}>
        <SignUpScreen />
      </Provider>
    );

    fireEvent.changeText(getByPlaceholderText('Email'), 'existing@example.com');
    fireEvent.changeText(getByPlaceholderText('Password'), 'password123');
    fireEvent.press(getByText('Sign Up'));

    await waitFor(() => {
      expect(getByText('Email already exists')).toBeTruthy();
    });
  });
});
```

**Test 2: Mission Completion Flow**
```typescript
describe('Mission Flow', () => {
  it('should complete mission and earn XP', async () => {
    // Setup: User logged in, has mission assigned
    const initialXP = 100;

    // Complete mission
    await store.dispatch(completeMission('mission-1'));

    // Verify mission status
    const state = store.getState();
    const mission = selectMissionById(state, 'mission-1');
    expect(mission?.status).toEqual('completed');

    // Verify XP gained
    const userXP = selectUserXP(state);
    expect(userXP).toEqual(initialXP + 50); // Mission rewards 50 XP

    // Verify achievement unlocked if applicable
    if (userXP >= 200) {
      const achievements = selectUnlockedAchievements(state);
      expect(achievements).toContainEqual(expect.objectContaining({
        id: 'first-100-xp'
      }));
    }
  });
});
```

**Effort**: 4 days

---

### EPIC: E2E Testing

#### **Ticket #014: Set Up E2E Testing Infrastructure**
**Type**: Task
**Priority**: P1 - High Priority
**Assignee**: QA Engineer
**Story Points**: 5
**Sprint**: 2
**Status**: To Do

**Description**:
Detox is configured but no E2E tests exist. Need to set up infrastructure and create smoke tests.

**Acceptance Criteria**:
- [ ] Detox running on iOS simulator
- [ ] Detox running on Android emulator
- [ ] CI/CD integration configured
- [ ] 5+ smoke tests passing

**Technical Tasks**:
1. Verify Detox configuration
2. Create first E2E test:
   ```typescript
   // e2e/firstTest.e2e.ts
   describe('App Launch', () => {
     beforeAll(async () => {
       await device.launchApp();
     });

     it('should show onboarding screen for new users', async () => {
       await expect(element(by.id('onboarding-screen'))).toBeVisible();
     });

     it('should navigate through onboarding', async () => {
       await element(by.id('next-button')).tap();
       await expect(element(by.text('Welcome to NestQuest'))).toBeVisible();

       await element(by.id('next-button')).tap();
       await expect(element(by.text('Create tasks'))).toBeVisible();

       await element(by.id('get-started-button')).tap();
       await expect(element(by.id('signup-screen'))).toBeVisible();
     });
   });
   ```

3. Create authentication E2E test
4. Create mission completion E2E test
5. Set up CI/CD workflow:
   ```yaml
   # .github/workflows/e2e-tests.yml
   name: E2E Tests
   on: [pull_request]
   jobs:
     e2e-ios:
       runs-on: macos-latest
       steps:
         - uses: actions/checkout@v3
         - run: npm ci
         - run: npm run e2e:build:ios
         - run: npm run e2e:test:ios
   ```

**Effort**: 2-3 days

---

#### **Ticket #015: Write E2E Tests for Critical User Journeys**
**Type**: Testing
**Priority**: P1 - High Priority
**Assignee**: QA Engineer
**Story Points**: 8
**Sprint**: 2
**Status**: Blocked (depends on #014)

**Description**:
Create E2E tests for the most critical user flows that must work in production.

**Acceptance Criteria**:
- [ ] New user signup flow tested
- [ ] Login flow tested
- [ ] Create first task flow tested
- [ ] Complete task and earn XP flow tested
- [ ] Purchase reward flow tested
- [ ] All E2E tests pass on iOS and Android

**Test Scenarios**:

**Scenario 1: New User Onboarding**
```typescript
describe('New User Onboarding', () => {
  it('should complete full onboarding journey', async () => {
    await device.launchApp({ newInstance: true });

    // 1. See onboarding screens
    await expect(element(by.id('onboarding-welcome'))).toBeVisible();
    await element(by.id('next-button')).tap();

    // 2. Sign up
    await element(by.id('email-input')).typeText('newuser@example.com');
    await element(by.id('password-input')).typeText('password123');
    await element(by.id('name-input')).typeText('Test User');
    await element(by.id('signup-button')).tap();

    // 3. See dashboard
    await waitFor(element(by.id('dashboard-screen')))
      .toBeVisible()
      .withTimeout(5000);

    // 4. Verify welcome state
    await expect(element(by.text('Welcome, Test User!'))).toBeVisible();
  });
});
```

**Scenario 2: Create and Complete Task**
```typescript
describe('Task Management', () => {
  beforeAll(async () => {
    // Setup: Log in as existing user
    await device.launchApp();
    await element(by.id('email-input')).typeText('test@example.com');
    await element(by.id('password-input')).typeText('password123');
    await element(by.id('login-button')).tap();
  });

  it('should create task and complete it', async () => {
    // 1. Navigate to Tasks
    await element(by.id('tab-tasks')).tap();

    // 2. Create new task
    await element(by.id('create-task-button')).tap();
    await element(by.id('task-title-input')).typeText('Take out trash');
    await element(by.id('task-points-input')).typeText('10');
    await element(by.id('save-task-button')).tap();

    // 3. Verify task appears in list
    await expect(element(by.text('Take out trash'))).toBeVisible();

    // 4. Mark task complete
    await element(by.text('Take out trash')).tap();
    await element(by.id('complete-task-button')).tap();

    // 5. Verify XP earned
    await expect(element(by.text('+10 XP'))).toBeVisible();

    // 6. Verify task marked complete
    await expect(element(by.id('task-status-completed'))).toBeVisible();
  });
});
```

**Scenario 3: Gamification Flow**
```typescript
describe('Gamification', () => {
  it('should earn XP and unlock achievement', async () => {
    // Complete 10 tasks to unlock "Beginner" achievement
    for (let i = 0; i < 10; i++) {
      await element(by.id('create-task-button')).tap();
      await element(by.id('task-title-input')).typeText(`Task ${i+1}`);
      await element(by.id('save-task-button')).tap();
      await element(by.text(`Task ${i+1}`)).tap();
      await element(by.id('complete-task-button')).tap();
    }

    // Check achievements
    await element(by.id('tab-achievements')).tap();

    // Verify "Beginner" achievement unlocked
    await expect(element(by.id('achievement-beginner-unlocked'))).toBeVisible();
    await expect(element(by.text('Complete 10 tasks'))).toBeVisible();
  });
});
```

**Effort**: 4 days

---

### Sprint 2 Additional Tickets

#### **Ticket #016: Fix Security Vulnerabilities**
**Priority**: P1 | **Story Points**: 3 | **Sprint**: 2

- Update lodash.pick dependency
- Audit native-base alternatives
- Implement certificate pinning
- Add sensitive data encryption

#### **Ticket #017: Implement Proper Logging Service**
**Priority**: P1 | **Story Points**: 3 | **Sprint**: 2

- Integrate Sentry for crash reporting
- Add performance monitoring
- Set up error boundaries
- Configure source maps for production

#### **Ticket #018: Performance Optimization**
**Priority**: P2 | **Story Points**: 5 | **Sprint**: 2

- Implement code splitting
- Optimize images (PNG → WebP)
- Add lazy loading for heavy screens
- Reduce bundle size by 30%

---

### Sprint 2 Summary

**Total Tickets**: 8
**Total Story Points**: 42
**Duration**: 2 weeks
**Team**: 2 developers + 1 QA engineer

**Sprint Goal**: Achieve 40% test coverage and ensure quality

**Definition of Done**:
- [ ] 40% test coverage achieved
- [ ] All P0/P1 tests passing
- [ ] E2E infrastructure working
- [ ] Critical user flows tested
- [ ] Security vulnerabilities addressed
- [ ] Code review completed

---

## Sprint 3: Polish & Assets (Week 5)

**Goal**: Prepare app for app store submission

**Total Story Points**: 26
**Team Capacity**: 25 points (1 week × 2 devs + designer)
**Risk**: Low

### Sprint 3 Backlog

---

#### **Ticket #019: Design and Create App Icon**
**Type**: Design
**Priority**: P0 - Blocker
**Assignee**: UX/UI Designer
**Story Points**: 5
**Sprint**: 3

**Description**:
App needs icon for app stores and device home screen.

**Acceptance Criteria**:
- [ ] 1024x1024 app icon created (App Store requirement)
- [ ] Adaptive icon for Android (foreground + background)
- [ ] Icon works on light and dark backgrounds
- [ ] Icon follows iOS and Android design guidelines
- [ ] Icon integrated into app.json

**Design Requirements**:
- Represents family/home/nest theme
- Simple and recognizable at small sizes
- No text (doesn't scale well)
- Vibrant colors
- Unique/memorable

**Technical Tasks**:
1. Designer creates icon in Figma/Sketch
2. Export at multiple resolutions:
   - 1024x1024 (App Store)
   - 512x512 (Play Store)
   - Adaptive icon layers (Android)
3. Add to project:
   ```json
   // app.json
   {
     "expo": {
       "icon": "./assets/icon.png",
       "android": {
         "adaptiveIcon": {
           "foregroundImage": "./assets/adaptive-icon-foreground.png",
           "backgroundImage": "./assets/adaptive-icon-background.png"
         }
       }
     }
   }
   ```

**Effort**: 2 days (design + revisions)

---

#### **Ticket #020: Create Splash Screens**
**Type**: Design
**Priority**: P0 - Blocker
**Assignee**: UX/UI Designer
**Story Points**: 3
**Sprint**: 3

**Acceptance Criteria**:
- [ ] Splash screen designed
- [ ] Works on all device sizes
- [ ] Transitions smoothly to app
- [ ] Matches brand identity

**Effort**: 1 day

---

#### **Ticket #021: Take App Store Screenshots**
**Type**: Task
**Priority**: P0 - Blocker
**Assignee**: QA Engineer + Designer
**Story Points**: 3
**Sprint**: 3

**Description**:
App stores require screenshots for various device sizes.

**Requirements**:

**iOS (App Store)**:
- 6.7" (iPhone 14 Pro Max): 5 screenshots
- 5.5" (iPhone 8 Plus): 5 screenshots
- 12.9" (iPad Pro): 5 screenshots

**Android (Play Store)**:
- Phone (1080x1920): 8 screenshots
- 7" tablet (1024x600): 2 screenshots
- 10" tablet (1920x1200): 2 screenshots

**Screenshot Content**:
1. Dashboard (show XP, tasks, achievements)
2. Tasks screen (show active tasks)
3. Gamification (show level up animation)
4. Achievements (show unlocked achievements)
5. Reward store (show rewards)

**Technical Tasks**:
1. Set up demo data
2. Take screenshots on simulators/emulators
3. Add captions and highlights (in app store)
4. Organize in `app-store/screenshots/` directory

**Effort**: 1 day

---

#### **Ticket #022: Implement Dark Mode Across All Screens**
**Type**: Feature
**Priority**: P1 - High Priority
**Assignee**: Senior Dev 1
**Story Points**: 5
**Sprint**: 3

**Description**:
Dark mode defined but not implemented. Need to update all screens to use theme colors.

**Acceptance Criteria**:
- [ ] All screens use theme colors (no hardcoded colors)
- [ ] Dark mode toggle in Settings works
- [ ] Theme preference persists across app restarts
- [ ] All screens tested in both light and dark modes
- [ ] No visual glitches or unreadable text

**Technical Tasks**:
1. Audit all components for hardcoded colors
2. Replace with theme tokens:
   ```typescript
   // Before:
   <View style={{ backgroundColor: '#f9fafb' }}>

   // After:
   const { colors } = useTheme();
   <View style={{ backgroundColor: colors.background }}>
   ```
3. Test all screens in dark mode
4. Fix any contrast issues

**Files Affected**: 50+ screen and component files

**Effort**: 2-3 days

---

#### **Ticket #023: Simplify Navigation (23 → 7 Items)**
**Type**: UX Improvement
**Priority**: P1 - High Priority
**Assignee**: Senior Dev 2 + UX Designer
**Story Points**: 5
**Sprint**: 3

**Description**:
Drawer has 23 menu items causing decision paralysis. Consolidate to 5-7 primary items.

**Acceptance Criteria**:
- [ ] Primary navigation reduced to 7 items max
- [ ] Advanced features moved to "More" section
- [ ] User testing confirms improved UX
- [ ] Navigation feels less overwhelming

**Proposed Structure**:
```
🏠 Home
✅ Tasks
🎯 Missions
📅 Calendar
🏆 Rewards
💬 Chat
⚙️ More
  ├── Budget
  ├── Meals
  ├── Health
  ├── Arcade
  └── Settings
```

**Effort**: 2 days

---

#### **Ticket #024: Add Accessibility Labels**
**Type**: Accessibility
**Priority**: P1 - High Priority
**Assignee**: Senior Dev 1
**Story Points**: 3
**Sprint**: 3

**Description**:
Add accessibility labels for screen reader support.

**Acceptance Criteria**:
- [ ] All interactive elements have labels
- [ ] VoiceOver/TalkBack navigation works
- [ ] Critical flows accessible

**Effort**: 1.5 days

---

#### **Ticket #025: Finalize Legal Documents**
**Type**: Task
**Priority**: P0 - Blocker
**Assignee**: Product Manager + Legal
**Story Points**: 2
**Sprint**: 3

**Description**:
Privacy policy and ToS have placeholder dates.

**Acceptance Criteria**:
- [ ] Legal review completed
- [ ] Effective dates added
- [ ] Links updated in app
- [ ] COPPA compliance verified

**Effort**: 1 day

---

### Sprint 3 Summary

**Total Tickets**: 7
**Total Story Points**: 26
**Duration**: 1 week

**Sprint Goal**: Polish app and prepare store assets

---

## Sprint 4: Beta & Launch (Week 6-7)

**Goal**: Launch beta, gather feedback, submit to stores

**Duration**: 2 weeks
**Risk**: Medium (depends on beta feedback)

---

#### **Ticket #026: Set Up Crash Reporting (Sentry)**
**Priority**: P0 | **Story Points**: 3 | **Sprint**: 4

#### **Ticket #027: Set Up Analytics (Amplitude/Mixpanel)**
**Priority**: P1 | **Story Points**: 3 | **Sprint**: 4

#### **Ticket #028: Beta Testing with 20-50 Users**
**Priority**: P0 | **Story Points**: 8 | **Sprint**: 4

#### **Ticket #029: Fix Beta Bugs**
**Priority**: P0 | **Story Points**: 13 | **Sprint**: 4

#### **Ticket #030: Submit to App Stores**
**Priority**: P0 | **Story Points**: 5 | **Sprint**: 4

---

## Risk Management

### High-Risk Items

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **Backend not ready** | Medium | Critical | Use Firebase as fallback |
| **Legal review delays** | Low | High | Engage legal early (Sprint 1) |
| **App store rejection** | Medium | High | Follow guidelines, beta test first |
| **Beta reveals critical bugs** | Medium | Medium | Buffer time in Sprint 4 |
| **Team member unavailable** | Low | Medium | Cross-train, document well |

---

## Success Metrics

### Development Metrics

- **Code Quality**:
  - TypeScript: 0 errors ✓
  - ESLint: 0 errors ✓
  - Test Coverage: >40% ✓

- **Performance**:
  - App start time: <3s
  - Bundle size: <2MB
  - Crash-free rate: >99.5%

### User Metrics (Post-Launch)

- **Engagement**:
  - Day 1 retention: >70%
  - Day 7 retention: >40%
  - Day 30 retention: >30%

- **Quality**:
  - App Store rating: >4.0★
  - Play Store rating: >4.0★
  - Crash rate: <1%

---

## Appendix: All Tickets Reference

### Complete Ticket List (30 tickets)

**Sprint 1** (10 tickets, 47 points):
- #001: TypeScript fixes (8 pts)
- #002: ESLint fixes (5 pts)
- #003: Authentication (13 pts)
- #004: Firebase Auth (8 pts) [alternative]
- #005: Backend decision (1 pt)
- #006: Environment config (3 pts)
- #007: API client (5 pts)
- #008: COPPA compliance (8 pts)
- #009: Remove console logs (3 pts)
- #010: React downgrade (2 pts)

**Sprint 2** (8 tickets, 42 points):
- #011: Service tests (13 pts)
- #012: Redux tests (8 pts)
- #013: Integration tests (8 pts)
- #014: E2E infrastructure (5 pts)
- #015: E2E tests (8 pts)
- #016: Security fixes (3 pts)
- #017: Logging service (3 pts)
- #018: Performance optimization (5 pts)

**Sprint 3** (7 tickets, 26 points):
- #019: App icon (5 pts)
- #020: Splash screens (3 pts)
- #021: Screenshots (3 pts)
- #022: Dark mode (5 pts)
- #023: Simplify navigation (5 pts)
- #024: Accessibility (3 pts)
- #025: Legal docs (2 pts)

**Sprint 4** (5 tickets, 32 points):
- #026: Crash reporting (3 pts)
- #027: Analytics (3 pts)
- #028: Beta testing (8 pts)
- #029: Beta bug fixes (13 pts)
- #030: App store submission (5 pts)

**Total**: 30 tickets, 147 story points, 7 weeks

---

**Document Version**: 1.0
**Last Updated**: 2025-11-09
**Owner**: Product Manager
**Status**: Ready for Sprint Planning
