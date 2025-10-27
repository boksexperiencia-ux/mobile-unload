# Architecture Refactor Design Document

## Overview

This document outlines the technical design for refactoring NestQuest from its current layered architecture to a Feature-Driven Clean Architecture. The design focuses on creating maintainable, testable, and scalable code while preserving all existing functionality and enabling future gamification enhancements.

## Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│  ┌─────────────────┐  ┌─────────────────┐                  │
│  │   Web Client    │  │  Mobile Client  │                  │
│  │  (React + Vite) │  │ (React Native)  │                  │
│  └─────────────────┘  └─────────────────┘                  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway Layer                        │
│              (Express.js Routes + Middleware)               │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Mission   │ │Gamification │ │   Family    │          │
│  │ Use Cases   │ │ Use Cases   │ │ Use Cases   │   ...    │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                     Domain Layer                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Mission   │ │   Family    │ │   Member    │          │
│  │   Entity    │ │   Entity    │ │   Entity    │   ...    │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐│
│  │              Shared Kernel                              ││
│  │        (Events, Value Objects, Interfaces)             ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                 Infrastructure Layer                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │  Supabase   │ │   Event     │ │    Auth     │          │
│  │  Adapters   │ │    Bus      │ │  Service    │   ...    │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

### Feature Module Structure

Each feature will be organized as a self-contained module:

```
src/
├── features/
│   ├── missions/
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   ├── Mission.ts
│   │   │   │   └── MissionReward.ts
│   │   │   ├── value-objects/
│   │   │   │   ├── MissionId.ts
│   │   │   │   └── Difficulty.ts
│   │   │   ├── events/
│   │   │   │   └── MissionCompletedEvent.ts
│   │   │   └── repositories/
│   │   │       └── MissionRepository.ts
│   │   ├── application/
│   │   │   ├── use-cases/
│   │   │   │   ├── CompleteMissionUseCase.ts
│   │   │   │   └── CreateMissionUseCase.ts
│   │   │   └── services/
│   │   │       └── MissionService.ts
│   │   ├── infrastructure/
│   │   │   ├── repositories/
│   │   │   │   └── SupabaseMissionRepository.ts
│   │   │   └── adapters/
│   │   │       └── MissionApiAdapter.ts
│   │   └── presentation/
│   │       ├── web/
│   │       │   └── components/
│   │       └── mobile/
│   │           └── screens/
│   ├── gamification/
│   ├── family/
│   ├── chat/
│   └── calendar/
├── shared/
│   ├── domain/
│   │   ├── events/
│   │   ├── value-objects/
│   │   └── interfaces/
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── event-bus/
│   │   └── auth/
│   └── presentation/
│       ├── web/
│       └── mobile/
```

## Components and Interfaces

### Domain Layer Components

#### Core Entities

**Mission Entity**

```typescript
export class Mission {
  constructor(
    private readonly id: MissionId,
    private title: string,
    private description: string,
    private readonly difficulty: Difficulty,
    private readonly reward: MissionReward,
    private status: MissionStatus,
    private assignedMembers: MemberId[]
  ) {}

  complete(memberId: MemberId): MissionCompletedEvent {
    if (this.status !== MissionStatus.ACTIVE) {
      throw new Error('Mission is not active');
    }

    if (!this.assignedMembers.includes(memberId)) {
      throw new Error('Member not assigned to mission');
    }

    this.status = MissionStatus.COMPLETED;

    return new MissionCompletedEvent(
      this.id,
      memberId,
      this.reward,
      new Date()
    );
  }

  assign(memberId: MemberId): void {
    if (this.assignedMembers.includes(memberId)) {
      throw new Error('Member already assigned');
    }
    this.assignedMembers.push(memberId);
  }
}
```

**Family Entity**

```typescript
export class Family {
  constructor(
    private readonly id: FamilyId,
    private name: string,
    private members: Member[],
    private settings: FamilySettings
  ) {}

  addMember(member: Member): MemberAddedEvent {
    if (this.members.length >= this.settings.maxMembers) {
      throw new Error('Family has reached maximum member limit');
    }

    this.members.push(member);
    return new MemberAddedEvent(this.id, member.getId());
  }

  getTotalXP(): XP {
    return this.members.reduce(
      (total, member) => total.add(member.getXP()),
      XP.zero()
    );
  }
}
```

#### Value Objects

**MissionId**

```typescript
export class MissionId {
  constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('MissionId cannot be empty');
    }
  }

  toString(): string {
    return this.value;
  }

  equals(other: MissionId): boolean {
    return this.value === other.value;
  }

  static generate(): MissionId {
    return new MissionId(`mission_${Date.now()}_${Math.random()}`);
  }
}
```

**XP (Experience Points)**

```typescript
export class XP {
  constructor(private readonly value: number) {
    if (value < 0) {
      throw new Error('XP cannot be negative');
    }
  }

  add(other: XP): XP {
    return new XP(this.value + other.value);
  }

  getValue(): number {
    return this.value;
  }

  static zero(): XP {
    return new XP(0);
  }

  static from(value: number): XP {
    return new XP(value);
  }
}
```

#### Domain Events

**MissionCompletedEvent**

```typescript
export class MissionCompletedEvent implements DomainEvent {
  constructor(
    public readonly missionId: MissionId,
    public readonly completedBy: MemberId,
    public readonly reward: MissionReward,
    public readonly occurredAt: Date
  ) {}

  getEventName(): string {
    return 'MissionCompleted';
  }

  getAggregateId(): string {
    return this.missionId.toString();
  }
}
```

### Application Layer Components

#### Use Cases

**CompleteMissionUseCase**

```typescript
export class CompleteMissionUseCase {
  constructor(
    private readonly missionRepository: MissionRepository,
    private readonly memberRepository: MemberRepository,
    private readonly eventBus: EventBus,
    private readonly logger: Logger
  ) {}

  async execute(
    command: CompleteMissionCommand
  ): Promise<CompleteMissionResult> {
    try {
      // Fetch mission
      const mission = await this.missionRepository.findById(command.missionId);
      if (!mission) {
        throw new MissionNotFoundError(command.missionId);
      }

      // Fetch member
      const member = await this.memberRepository.findById(command.memberId);
      if (!member) {
        throw new MemberNotFoundError(command.memberId);
      }

      // Complete mission (domain logic)
      const event = mission.complete(command.memberId);

      // Award XP to member
      member.awardXP(mission.getReward().getXP());

      // Persist changes
      await this.missionRepository.save(mission);
      await this.memberRepository.save(member);

      // Publish event
      await this.eventBus.publish(event);

      this.logger.info(
        `Mission ${command.missionId} completed by ${command.memberId}`
      );

      return CompleteMissionResult.success(mission, member);
    } catch (error) {
      this.logger.error('Failed to complete mission', error);
      return CompleteMissionResult.failure(error.message);
    }
  }
}
```

#### Repository Interfaces

**MissionRepository**

```typescript
export interface MissionRepository {
  findById(id: MissionId): Promise<Mission | null>;
  findByFamily(familyId: FamilyId): Promise<Mission[]>;
  findByStatus(status: MissionStatus): Promise<Mission[]>;
  save(mission: Mission): Promise<void>;
  delete(id: MissionId): Promise<void>;
}
```

### Infrastructure Layer Components

#### Repository Implementations

**SupabaseMissionRepository**

```typescript
export class SupabaseMissionRepository implements MissionRepository {
  constructor(
    private readonly supabase: SupabaseClient,
    private readonly mapper: MissionMapper
  ) {}

  async findById(id: MissionId): Promise<Mission | null> {
    const { data, error } = await this.supabase
      .from('missions')
      .select('*')
      .eq('id', id.toString())
      .single();

    if (error || !data) {
      return null;
    }

    return this.mapper.toDomain(data);
  }

  async save(mission: Mission): Promise<void> {
    const data = this.mapper.toPersistence(mission);

    const { error } = await this.supabase.from('missions').upsert(data);

    if (error) {
      throw new Error(`Failed to save mission: ${error.message}`);
    }
  }
}
```

#### Event Bus Implementation

**InMemoryEventBus**

```typescript
export class InMemoryEventBus implements EventBus {
  private handlers: Map<string, EventHandler[]> = new Map();

  subscribe<T extends DomainEvent>(
    eventName: string,
    handler: EventHandler<T>
  ): void {
    const handlers = this.handlers.get(eventName) || [];
    handlers.push(handler);
    this.handlers.set(eventName, handlers);
  }

  async publish<T extends DomainEvent>(event: T): Promise<void> {
    const handlers = this.handlers.get(event.getEventName()) || [];

    await Promise.all(handlers.map(handler => handler.handle(event)));
  }
}
```

## Data Models

### Database Schema Mapping

The existing Supabase schema will be mapped to domain entities through mapper classes:

**MissionMapper**

```typescript
export class MissionMapper {
  toDomain(data: any): Mission {
    return new Mission(
      new MissionId(data.id),
      data.title,
      data.description,
      Difficulty.from(data.difficulty),
      new MissionReward(
        XP.from(data.reward_xp),
        Tickets.from(data.reward_tickets)
      ),
      MissionStatus.from(data.status),
      data.assigned_members.map(id => new MemberId(id))
    );
  }

  toPersistence(mission: Mission): any {
    return {
      id: mission.getId().toString(),
      title: mission.getTitle(),
      description: mission.getDescription(),
      difficulty: mission.getDifficulty().toString(),
      reward_xp: mission.getReward().getXP().getValue(),
      reward_tickets: mission.getReward().getTickets().getValue(),
      status: mission.getStatus().toString(),
      assigned_members: mission.getAssignedMembers().map(id => id.toString()),
      updated_at: new Date().toISOString(),
    };
  }
}
```

## Error Handling

### Domain Errors

```typescript
export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class MissionNotFoundError extends DomainError {
  constructor(missionId: MissionId) {
    super(`Mission with id ${missionId.toString()} not found`);
  }
}

export class InvalidMissionStateError extends DomainError {
  constructor(message: string) {
    super(`Invalid mission state: ${message}`);
  }
}
```

### Application Error Handling

```typescript
export class ErrorHandler {
  static handle(error: Error): ApiResponse {
    if (error instanceof DomainError) {
      return {
        success: false,
        error: error.message,
        code: 'DOMAIN_ERROR',
      };
    }

    if (error instanceof ValidationError) {
      return {
        success: false,
        error: error.message,
        code: 'VALIDATION_ERROR',
      };
    }

    // Log unexpected errors
    console.error('Unexpected error:', error);

    return {
      success: false,
      error: 'Internal server error',
      code: 'INTERNAL_ERROR',
    };
  }
}
```

## Testing Strategy

### Unit Testing Structure

**Domain Entity Tests**

```typescript
describe('Mission', () => {
  describe('complete', () => {
    it('should complete mission when member is assigned', () => {
      // Given
      const mission = new Mission(
        MissionId.generate(),
        'Clean room',
        'Organize and clean bedroom',
        Difficulty.EASY,
        new MissionReward(XP.from(50), Tickets.from(10)),
        MissionStatus.ACTIVE,
        [new MemberId('member1')]
      );

      // When
      const event = mission.complete(new MemberId('member1'));

      // Then
      expect(mission.getStatus()).toBe(MissionStatus.COMPLETED);
      expect(event).toBeInstanceOf(MissionCompletedEvent);
      expect(event.missionId).toEqual(mission.getId());
    });

    it('should throw error when member is not assigned', () => {
      // Given
      const mission = new Mission(/* ... */);

      // When & Then
      expect(() => {
        mission.complete(new MemberId('unassigned'));
      }).toThrow('Member not assigned to mission');
    });
  });
});
```

**Use Case Tests**

```typescript
describe('CompleteMissionUseCase', () => {
  let useCase: CompleteMissionUseCase;
  let mockMissionRepo: jest.Mocked<MissionRepository>;
  let mockMemberRepo: jest.Mocked<MemberRepository>;
  let mockEventBus: jest.Mocked<EventBus>;

  beforeEach(() => {
    mockMissionRepo = createMockMissionRepository();
    mockMemberRepo = createMockMemberRepository();
    mockEventBus = createMockEventBus();

    useCase = new CompleteMissionUseCase(
      mockMissionRepo,
      mockMemberRepo,
      mockEventBus,
      createMockLogger()
    );
  });

  it('should complete mission successfully', async () => {
    // Given
    const mission = createTestMission();
    const member = createTestMember();
    mockMissionRepo.findById.mockResolvedValue(mission);
    mockMemberRepo.findById.mockResolvedValue(member);

    // When
    const result = await useCase.execute({
      missionId: mission.getId(),
      memberId: member.getId(),
    });

    // Then
    expect(result.isSuccess()).toBe(true);
    expect(mockMissionRepo.save).toHaveBeenCalledWith(mission);
    expect(mockEventBus.publish).toHaveBeenCalled();
  });
});
```

### Integration Testing

**Repository Integration Tests**

```typescript
describe('SupabaseMissionRepository', () => {
  let repository: SupabaseMissionRepository;
  let supabase: SupabaseClient;

  beforeEach(async () => {
    supabase = createTestSupabaseClient();
    repository = new SupabaseMissionRepository(supabase, new MissionMapper());
    await setupTestDatabase();
  });

  afterEach(async () => {
    await cleanupTestDatabase();
  });

  it('should save and retrieve mission', async () => {
    // Given
    const mission = createTestMission();

    // When
    await repository.save(mission);
    const retrieved = await repository.findById(mission.getId());

    // Then
    expect(retrieved).toEqual(mission);
  });
});
```

This design provides a solid foundation for the Feature-Driven Clean Architecture refactor, ensuring maintainability, testability, and scalability while preserving all existing NestQuest functionality.
