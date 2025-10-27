# SOLID & Clean Architecture Improvements Design

## Overview

This design document outlines the technical approach for transforming the NestQuest repository from a monolithic mixed frontend/backend structure into a clean, multi-application architecture that follows SOLID principles and Clean Architecture patterns. The primary focus is separating web, mobile, and backend applications while implementing industry best practices.

## Architecture

### Current State Analysis

The existing codebase has several architectural issues:

```
Current Structure (Problematic):
├── src/features/          # Backend domain logic
├── client/               # React web components
├── screens/              # React Native screens
├── server/               # Express API routes
├── App.tsx               # Mobile app entry
├── package.json          # Mixed dependencies
└── vite.config.ts        # Mixed build config
```

**Problems:**

- Frontend and backend code intermingled
- Single package.json with conflicting dependencies
- Teams cannot work independently
- Cannot deploy applications separately
- Build process confusion (Vite + Metro + Node.js)

### Target Architecture

```
Target Structure (Clean):
nestquest/
├── backend/              # Node.js API Server
│   ├── src/
│   │   ├── features/     # Domain-driven modules
│   │   ├── shared/       # Cross-cutting concerns
│   │   └── main.ts       # Application entry
│   ├── package.json      # Backend dependencies
│   ├── Dockerfile        # Backend container
│   └── tsconfig.json     # Backend TypeScript config
├── web/                  # React Web Application
│   ├── src/
│   │   ├── pages/        # Web pages
│   │   ├── components/   # Reusable UI components
│   │   └── main.tsx      # Web app entry
│   ├── package.json      # Web dependencies
│   ├── Dockerfile        # Web container
│   └── vite.config.ts    # Web build config
├── mobile/               # React Native Application
│   ├── src/
│   │   ├── screens/      # Mobile screens
│   │   ├── components/   # Mobile UI components
│   │   └── App.tsx       # Mobile app entry
│   ├── package.json      # Mobile dependencies
│   ├── app.json          # Expo configuration
│   └── metro.config.js   # Metro bundler config
├── shared/               # Shared Types & Contracts
│   ├── types/            # TypeScript interfaces
│   ├── api/              # API contract definitions
│   └── package.json      # Shared package config
├── docker-compose.yml    # Development orchestration
└── README.md             # Project documentation
```

## Components and Interfaces

### 1. Multi-Application Separation

#### Backend Application Structure

```typescript
// backend/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DependencyContainer } from './shared/infrastructure/di/Container';

async function bootstrap() {
  const container = new DependencyContainer();
  await container.initialize();

  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT || 3000);
}

bootstrap();
```

#### Web Application Structure

```typescript
// web/src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { App } from './App'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
)
```

#### Mobile Application Structure

```typescript
// mobile/src/App.tsx
import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RootNavigator } from './navigation/RootNavigator'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </QueryClientProvider>
  )
}
```

### 2. Dependency Injection Container

#### Container Interface

```typescript
// backend/src/shared/infrastructure/di/interfaces/Container.ts
export interface Container {
  register<T>(token: string, implementation: new (...args: any[]) => T): void;
  registerSingleton<T>(
    token: string,
    implementation: new (...args: any[]) => T
  ): void;
  resolve<T>(token: string): T;
  registerFactory<T>(token: string, factory: () => T): void;
}
```

#### Container Implementation

```typescript
// backend/src/shared/infrastructure/di/Container.ts
export class DependencyContainer implements Container {
  private services = new Map<string, any>();
  private singletons = new Map<string, any>();

  register<T>(token: string, implementation: new (...args: any[]) => T): void {
    this.services.set(token, implementation);
  }

  registerSingleton<T>(
    token: string,
    implementation: new (...args: any[]) => T
  ): void {
    this.singletons.set(token, implementation);
  }

  resolve<T>(token: string): T {
    if (this.singletons.has(token)) {
      const implementation = this.singletons.get(token);
      if (typeof implementation === 'function') {
        const instance = new implementation();
        this.singletons.set(token, instance);
        return instance;
      }
      return implementation;
    }

    const implementation = this.services.get(token);
    if (!implementation) {
      throw new Error(`Service ${token} not registered`);
    }

    return new implementation();
  }
}
```

### 3. Domain Services

#### Mission Assignment Service

```typescript
// backend/src/features/missions/domain/services/MissionAssignmentService.ts
export interface MissionAssignmentService {
  canAssignMission(mission: Mission, member: Member): Promise<AssignmentResult>;
  assignMissionToMember(
    missionId: MissionId,
    memberId: MemberId
  ): Promise<AssignmentResult>;
  getEligibleMembers(mission: Mission): Promise<Member[]>;
}

export class MissionAssignmentServiceImpl implements MissionAssignmentService {
  constructor(
    private readonly familyRepository: FamilyRepository,
    private readonly missionRepository: MissionRepository,
    private readonly memberRepository: MemberRepository
  ) {}

  async canAssignMission(
    mission: Mission,
    member: Member
  ): Promise<AssignmentResult> {
    // Complex business logic for mission assignment eligibility
    const family = await this.familyRepository.findByMemberId(member.getId());

    if (!family) {
      return AssignmentResult.failure('Member not part of any family');
    }

    if (!family.canMemberCreateMissions(member.getId())) {
      return AssignmentResult.failure(
        'Member lacks permission to be assigned missions'
      );
    }

    if (mission.getDifficulty().isAboveLevel(member.getLevel())) {
      return AssignmentResult.failure(
        'Mission difficulty too high for member level'
      );
    }

    return AssignmentResult.success();
  }
}
```

### 4. CQRS Implementation

#### Command Handler Interface

```typescript
// backend/src/shared/application/cqrs/CommandHandler.ts
export interface CommandHandler<TCommand, TResult> {
  handle(command: TCommand): Promise<TResult>;
}
```

#### Query Handler Interface

```typescript
// backend/src/shared/application/cqrs/QueryHandler.ts
export interface QueryHandler<TQuery, TResult> {
  handle(query: TQuery): Promise<TResult>;
}
```

#### Mission Command Handler

```typescript
// backend/src/features/missions/application/commands/CreateMissionCommandHandler.ts
export class CreateMissionCommandHandler
  implements CommandHandler<CreateMissionCommand, CreateMissionResult>
{
  constructor(
    private readonly missionRepository: MissionRepository,
    private readonly eventBus: EventBus,
    private readonly missionAssignmentService: MissionAssignmentService
  ) {}

  async handle(command: CreateMissionCommand): Promise<CreateMissionResult> {
    const mission = Mission.create({
      title: command.title,
      description: command.description,
      difficulty: command.difficulty,
      reward: command.reward,
    });

    // Validate assignment
    for (const memberId of command.assignedMembers) {
      const member = await this.memberRepository.findById(memberId);
      if (!member) {
        return CreateMissionResult.failure(`Member ${memberId} not found`);
      }

      const assignmentResult =
        await this.missionAssignmentService.canAssignMission(mission, member);
      if (!assignmentResult.isSuccess()) {
        return CreateMissionResult.failure(assignmentResult.getError());
      }
    }

    await this.missionRepository.save(mission);

    const event = new MissionCreatedEvent(mission.getId(), command.createdBy);
    await this.eventBus.publish(event);

    return CreateMissionResult.success(mission);
  }
}
```

### 5. Result Pattern Implementation

#### Result Base Class

```typescript
// backend/src/shared/domain/Result.ts
export abstract class Result<T, E = string> {
  protected constructor(
    private readonly _isSuccess: boolean,
    private readonly _value?: T,
    private readonly _error?: E
  ) {}

  public isSuccess(): boolean {
    return this._isSuccess;
  }

  public isFailure(): boolean {
    return !this._isSuccess;
  }

  public getValue(): T {
    if (!this._isSuccess) {
      throw new Error('Cannot get value from failed result');
    }
    return this._value!;
  }

  public getError(): E {
    if (this._isSuccess) {
      throw new Error('Cannot get error from successful result');
    }
    return this._error!;
  }

  public static success<T>(value: T): Result<T> {
    return new SuccessResult(value);
  }

  public static failure<T, E>(error: E): Result<T, E> {
    return new FailureResult(error);
  }
}

class SuccessResult<T> extends Result<T> {
  constructor(value: T) {
    super(true, value);
  }
}

class FailureResult<T, E> extends Result<T, E> {
  constructor(error: E) {
    super(false, undefined, error);
  }
}
```

### 6. Specification Pattern

#### Base Specification

```typescript
// backend/src/shared/domain/specifications/Specification.ts
export abstract class Specification<T> {
  abstract isSatisfiedBy(candidate: T): boolean;

  and(other: Specification<T>): Specification<T> {
    return new AndSpecification(this, other);
  }

  or(other: Specification<T>): Specification<T> {
    return new OrSpecification(this, other);
  }

  not(): Specification<T> {
    return new NotSpecification(this);
  }
}
```

#### Mission Eligibility Specification

```typescript
// backend/src/features/missions/domain/specifications/MissionEligibilitySpecification.ts
export class MissionEligibilitySpecification extends Specification<{
  mission: Mission;
  member: Member;
}> {
  isSatisfiedBy(candidate: { mission: Mission; member: Member }): boolean {
    const { mission, member } = candidate;

    return (
      mission.getDifficulty().isWithinLevel(member.getLevel()) &&
      member.getIsActive() &&
      !mission.isAssignedTo(member.getId())
    );
  }
}
```

## Data Models

### 1. Shared Type Definitions

#### API Contract Types

```typescript
// shared/types/api/missions.ts
export interface CreateMissionRequest {
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
  reward: {
    xp: number;
    tickets: number;
  };
  assignedMembers: string[];
}

export interface MissionResponse {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  reward: {
    xp: number;
    tickets: number;
  };
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  assignedMembers: string[];
  createdAt: string;
  updatedAt: string;
}
```

### 2. Enhanced Value Objects

#### Immutable Mission Reward

```typescript
// backend/src/features/missions/domain/value-objects/MissionReward.ts
export class MissionReward {
  private constructor(
    private readonly xp: XP,
    private readonly tickets: Tickets,
    private readonly bonusMultiplier: number = 1.0
  ) {
    this.validateReward();
  }

  private validateReward(): void {
    if (this.xp.getValue() < 0) {
      throw new Error('XP reward cannot be negative');
    }

    if (this.tickets.getValue() < 0) {
      throw new Error('Ticket reward cannot be negative');
    }

    if (this.bonusMultiplier < 0 || this.bonusMultiplier > 10) {
      throw new Error('Bonus multiplier must be between 0 and 10');
    }

    const totalValue = this.getTotalValue();
    if (totalValue > 1000) {
      throw new Error('Total reward value cannot exceed 1000 points');
    }
  }

  public static create(
    xp: number,
    tickets: number,
    bonusMultiplier: number = 1.0
  ): MissionReward {
    return new MissionReward(
      XP.from(xp),
      Tickets.from(tickets),
      bonusMultiplier
    );
  }

  public getTotalValue(): number {
    return (
      (this.xp.getValue() + this.tickets.getValue() * 10) * this.bonusMultiplier
    );
  }

  public applyMultiplier(multiplier: number): MissionReward {
    return new MissionReward(
      this.xp.multiply(multiplier),
      this.tickets.multiply(multiplier),
      this.bonusMultiplier
    );
  }

  public equals(other: MissionReward): boolean {
    return (
      this.xp.equals(other.xp) &&
      this.tickets.equals(other.tickets) &&
      this.bonusMultiplier === other.bonusMultiplier
    );
  }
}
```

## Error Handling

### Domain-Specific Error Types

```typescript
// backend/src/shared/domain/errors/DomainError.ts
export abstract class DomainError extends Error {
  abstract readonly code: string;
  abstract readonly statusCode: number;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationError extends DomainError {
  readonly code = 'VALIDATION_ERROR';
  readonly statusCode = 400;
}

export class NotFoundError extends DomainError {
  readonly code = 'NOT_FOUND';
  readonly statusCode = 404;
}

export class BusinessRuleViolationError extends DomainError {
  readonly code = 'BUSINESS_RULE_VIOLATION';
  readonly statusCode = 422;
}
```

## Testing Strategy

### 1. Unit Testing Approach

#### Domain Entity Tests

```typescript
// backend/src/features/missions/domain/entities/__tests__/Mission.test.ts
describe('Mission Entity', () => {
  describe('complete', () => {
    it('should complete mission when member is assigned and mission is active', () => {
      // Arrange
      const mission = Mission.create({
        title: 'Test Mission',
        description: 'Test Description',
        difficulty: Difficulty.EASY,
        reward: MissionReward.create(100, 10),
      });

      const memberId = MemberId.generate();
      mission.assign(memberId);
      mission.activate();

      // Act
      const event = mission.complete(memberId);

      // Assert
      expect(mission.isCompleted()).toBe(true);
      expect(event).toBeInstanceOf(MissionCompletedEvent);
      expect(event.getMissionId()).toEqual(mission.getId());
    });

    it('should throw error when completing mission that is not active', () => {
      // Arrange
      const mission = Mission.create({
        title: 'Test Mission',
        description: 'Test Description',
        difficulty: Difficulty.EASY,
        reward: MissionReward.create(100, 10),
      });

      const memberId = MemberId.generate();
      mission.assign(memberId);
      // Note: not activating mission

      // Act & Assert
      expect(() => mission.complete(memberId)).toThrow(
        'Mission cannot be completed. Current status: DRAFT'
      );
    });
  });
});
```

### 2. Integration Testing

#### API Integration Tests

```typescript
// backend/src/features/missions/presentation/api/__tests__/MissionController.integration.test.ts
describe('Mission API Integration', () => {
  let app: INestApplication;
  let container: DependencyContainer;

  beforeEach(async () => {
    container = new DependencyContainer();
    await container.initialize();

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  describe('POST /api/missions', () => {
    it('should create mission successfully', async () => {
      // Arrange
      const createMissionRequest: CreateMissionRequest = {
        title: 'Clean Room',
        description: 'Clean your bedroom thoroughly',
        difficulty: 'EASY',
        reward: { xp: 100, tickets: 10 },
        assignedMembers: [],
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/api/missions')
        .send(createMissionRequest)
        .expect(201);

      // Assert
      expect(response.body).toMatchObject({
        id: expect.any(String),
        title: 'Clean Room',
        description: 'Clean your bedroom thoroughly',
        difficulty: 'EASY',
        status: 'DRAFT',
      });
    });
  });
});
```

### 3. End-to-End Testing

#### Cross-Application E2E Tests

```typescript
// e2e/mission-workflow.e2e.test.ts
describe('Mission Workflow E2E', () => {
  it('should complete full mission lifecycle across web and mobile', async () => {
    // 1. Create mission via web interface
    await webApp.createMission({
      title: 'Take out trash',
      difficulty: 'EASY',
    });

    // 2. Assign mission via mobile app
    await mobileApp.assignMission({
      missionId: 'mission-123',
      memberId: 'child-456',
    });

    // 3. Complete mission via mobile app
    await mobileApp.completeMission('mission-123');

    // 4. Verify completion via web interface
    const mission = await webApp.getMission('mission-123');
    expect(mission.status).toBe('COMPLETED');
  });
});
```

This comprehensive design provides a clear roadmap for implementing the multi-application architecture with SOLID principles, ensuring teams can work independently while maintaining code quality and system reliability.
