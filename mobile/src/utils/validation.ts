// Validation utility types and functions

export interface ValidationRule<T> {
  validate: (value: T) => ValidationResult;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  message?: string; // Optional summary message
}

export class Validator<T> {
  private rules: ValidationRule<T>[] = [];

  addRule(rule: ValidationRule<T>): this {
    this.rules.push(rule);
    return this;
  }

  validate(value: T): ValidationResult {
    const errors: string[] = [];

    for (const rule of this.rules) {
      const result = rule.validate(value);
      if (!result.isValid) {
        errors.push(rule.message);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// Common validation rules
export const ValidationRules = {
  required: <T>(value: T): ValidationResult => ({
    isValid: value !== null && value !== undefined && value !== '',
    errors: [],
  }),

  minLength:
    (min: number) =>
    (value: string): ValidationResult => ({
      isValid: value.length >= min,
      errors: [],
    }),

  maxLength:
    (max: number) =>
    (value: string): ValidationResult => ({
      isValid: value.length <= max,
      errors: [],
    }),

  email: (value: string): ValidationResult => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return {
      isValid: emailRegex.test(value),
      errors: [],
    };
  },

  min:
    (min: number) =>
    (value: number): ValidationResult => ({
      isValid: value >= min,
      errors: [],
    }),

  max:
    (max: number) =>
    (value: number): ValidationResult => ({
      isValid: value <= max,
      errors: [],
    }),

  range:
    (min: number, max: number) =>
    (value: number): ValidationResult => ({
      isValid: value >= min && value <= max,
      errors: [],
    }),

  pattern:
    (regex: RegExp) =>
    (value: string): ValidationResult => ({
      isValid: regex.test(value),
      errors: [],
    }),

  oneOf:
    <T>(allowedValues: T[]) =>
    (value: T): ValidationResult => ({
      isValid: allowedValues.includes(value),
      errors: [],
    }),

  custom:
    <T>(predicate: (value: T) => boolean) =>
    (value: T): ValidationResult => ({
      isValid: predicate(value),
      errors: [],
    }),
};

// Validation error types
export interface FieldError {
  field: string;
  message: string;
  code: string;
}

export interface FormValidationResult {
  message: string;
  errors: FieldError[];
}

export class ValidationBuilder {
  static create(): ValidationBuilder {
    return new ValidationBuilder();
  }

  private errors: FieldError[] = [];

  field(name: string): FieldValidator {
    return new FieldValidator(name, this);
  }

  addError(field: string, message: string, code: string): this {
    this.errors.push({ field, message, code });
    return this;
  }

  build(): FormValidationResult | null {
    if (this.errors.length === 0) {
      return null;
    }

    return {
      message: 'Validation failed',
      errors: this.errors,
    };
  }

  isValid(): boolean {
    return this.errors.length === 0;
  }
}

export class FieldValidator {
  constructor(
    private fieldName: string,
    private builder: ValidationBuilder
  ) {}

  required(value: any, message?: string): this {
    if (value === null || value === undefined || value === '') {
      this.builder.addError(
        this.fieldName,
        message || `${this.fieldName} is required`,
        'REQUIRED'
      );
    }
    return this;
  }

  minLength(value: string, min: number, message?: string): this {
    if (value && value.length < min) {
      this.builder.addError(
        this.fieldName,
        message || `${this.fieldName} must be at least ${min} characters`,
        'MIN_LENGTH'
      );
    }
    return this;
  }

  maxLength(value: string, max: number, message?: string): this {
    if (value && value.length > max) {
      this.builder.addError(
        this.fieldName,
        message || `${this.fieldName} must be at most ${max} characters`,
        'MAX_LENGTH'
      );
    }
    return this;
  }

  email(value: string, message?: string): this {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value && !emailRegex.test(value)) {
      this.builder.addError(
        this.fieldName,
        message || `${this.fieldName} must be a valid email`,
        'INVALID_EMAIL'
      );
    }
    return this;
  }

  min(value: number, min: number, message?: string): this {
    if (value !== null && value !== undefined && value < min) {
      this.builder.addError(
        this.fieldName,
        message || `${this.fieldName} must be at least ${min}`,
        'MIN_VALUE'
      );
    }
    return this;
  }

  max(value: number, max: number, message?: string): this {
    if (value !== null && value !== undefined && value > max) {
      this.builder.addError(
        this.fieldName,
        message || `${this.fieldName} must be at most ${max}`,
        'MAX_VALUE'
      );
    }
    return this;
  }

  custom(
    value: any,
    predicate: (val: any) => boolean,
    message: string,
    code: string
  ): this {
    if (!predicate(value)) {
      this.builder.addError(this.fieldName, message, code);
    }
    return this;
  }
}