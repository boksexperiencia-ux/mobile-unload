export interface TransactionCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  isDefault: boolean;
}

export interface TransactionImportResult {
  imported: number;
  errors: string[];
  duplicates: number;
  warnings: string[];
}

export interface TransactionBulkImport {
  file: File;
  format: 'csv' | 'xlsx' | 'qif' | 'ofx';
  mapping: TransactionFieldMapping;
}

export interface TransactionFieldMapping {
  date: string;
  amount: string;
  description: string;
  category?: string;
  type?: string;
}

export interface TransactionSearchFilters {
  query?: string;
  startDate?: string;
  endDate?: string;
  category?: string;
  type?: 'income' | 'expense';
  minAmount?: number;
  maxAmount?: number;
  tags?: string[];
  sortBy?: 'date' | 'amount' | 'category' | 'description';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface TransactionSuggestion {
  id: string;
  description: string;
  category: string;
  amount?: number;
  confidence: number;
  source: 'history' | 'ai' | 'pattern';
}

export interface TransactionReceipt {
  id: string;
  transactionId: string;
  url: string;
  filename: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
  extractedData?: {
    merchant?: string;
    amount?: number;
    date?: string;
    items?: ReceiptItem[];
  };
}

export interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
  category?: string;
}

export interface TransactionValidation {
  isValid: boolean;
  errors: TransactionValidationError[];
  warnings: TransactionValidationWarning[];
}

export interface TransactionValidationError {
  field: string;
  message: string;
  code: string;
}

export interface TransactionValidationWarning {
  field: string;
  message: string;
  code: string;
}

// Default categories
export const DEFAULT_EXPENSE_CATEGORIES: TransactionCategory[] = [
  { id: 'food', name: 'Food & Dining', icon: 'restaurant', color: '#FF6B6B', type: 'expense', isDefault: true },
  { id: 'transportation', name: 'Transportation', icon: 'car', color: '#4ECDC4', type: 'expense', isDefault: true },
  { id: 'shopping', name: 'Shopping', icon: 'shopping-bag', color: '#45B7D1', type: 'expense', isDefault: true },
  { id: 'entertainment', name: 'Entertainment', icon: 'movie', color: '#96CEB4', type: 'expense', isDefault: true },
  { id: 'bills', name: 'Bills & Utilities', icon: 'receipt', color: '#FFEAA7', type: 'expense', isDefault: true },
  { id: 'healthcare', name: 'Healthcare', icon: 'medical-bag', color: '#DDA0DD', type: 'expense', isDefault: true },
  { id: 'education', name: 'Education', icon: 'school', color: '#98D8C8', type: 'expense', isDefault: true },
  { id: 'travel', name: 'Travel', icon: 'airplane', color: '#F7DC6F', type: 'expense', isDefault: true },
  { id: 'other', name: 'Other', icon: 'help-circle', color: '#BDC3C7', type: 'expense', isDefault: true },
];

export const DEFAULT_INCOME_CATEGORIES: TransactionCategory[] = [
  { id: 'salary', name: 'Salary', icon: 'briefcase', color: '#2ECC71', type: 'income', isDefault: true },
  { id: 'freelance', name: 'Freelance', icon: 'laptop', color: '#3498DB', type: 'income', isDefault: true },
  { id: 'investment', name: 'Investment', icon: 'trending-up', color: '#9B59B6', type: 'income', isDefault: true },
  { id: 'gift', name: 'Gift', icon: 'gift', color: '#E74C3C', type: 'income', isDefault: true },
  { id: 'refund', name: 'Refund', icon: 'refresh-ccw', color: '#F39C12', type: 'income', isDefault: true },
  { id: 'other-income', name: 'Other Income', icon: 'plus-circle', color: '#1ABC9C', type: 'income', isDefault: true },
];

export const ALL_DEFAULT_CATEGORIES = [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES];