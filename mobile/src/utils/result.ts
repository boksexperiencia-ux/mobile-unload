// Result pattern utility types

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

  public static success<T, E = string>(value: T): Result<T, E> {
    return new SuccessResult(value);
  }

  public static failure<T, E>(error: E): Result<T, E> {
    return new FailureResult(error);
  }

  public map<U>(fn: (value: T) => U): Result<U, E> {
    if (this.isSuccess()) {
      return Result.success<U, E>(fn(this.getValue()));
    }
    return Result.failure<U, E>(this.getError());
  }

  public flatMap<U>(fn: (value: T) => Result<U, E>): Result<U, E> {
    if (this.isSuccess()) {
      return fn(this.getValue());
    }
    return Result.failure<U, E>(this.getError());
  }

  public fold<U>(onSuccess: (value: T) => U, onFailure: (error: E) => U): U {
    if (this.isSuccess()) {
      return onSuccess(this.getValue());
    }
    return onFailure(this.getError());
  }
}

class SuccessResult<T, E = string> extends Result<T, E> {
  constructor(value: T) {
    super(true, value);
  }
}

class FailureResult<T, E> extends Result<T, E> {
  constructor(error: E) {
    super(false, undefined, error);
  }
}

// Domain-specific error types
export interface DomainError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export class ValidationError implements DomainError {
  readonly code = 'VALIDATION_ERROR';

  constructor(
    public readonly message: string,
    public readonly details?: Record<string, any>
  ) {}
}

export class NotFoundError implements DomainError {
  readonly code = 'NOT_FOUND';

  constructor(
    public readonly message: string,
    public readonly details?: Record<string, any>
  ) {}
}

export class BusinessRuleViolationError implements DomainError {
  readonly code = 'BUSINESS_RULE_VIOLATION';

  constructor(
    public readonly message: string,
    public readonly details?: Record<string, any>
  ) {}
}

export class ConflictError implements DomainError {
  readonly code = 'CONFLICT';

  constructor(
    public readonly message: string,
    public readonly details?: Record<string, any>
  ) {}
}

export class UnauthorizedError implements DomainError {
  readonly code = 'UNAUTHORIZED';

  constructor(
    public readonly message: string,
    public readonly details?: Record<string, any>
  ) {}
}

export class ForbiddenError implements DomainError {
  readonly code = 'FORBIDDEN';

  constructor(
    public readonly message: string,
    public readonly details?: Record<string, any>
  ) {}
}

export type ApplicationResult<T> = Result<T, DomainError>;