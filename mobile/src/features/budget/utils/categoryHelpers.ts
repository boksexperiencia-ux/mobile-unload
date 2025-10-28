export const DEFAULT_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Groceries',
  'Gas & Fuel',
  'Insurance',
  'Rent/Mortgage',
  'Subscriptions',
  'Gifts & Donations',
  'Personal Care',
  'Home & Garden',
  'Pets',
  'Other',
];

export const CATEGORY_ICONS: Record<string, string> = {
  'Food & Dining': 'restaurant-outline',
  'Transportation': 'car-outline',
  'Shopping': 'bag-outline',
  'Entertainment': 'film-outline',
  'Bills & Utilities': 'receipt-outline',
  'Healthcare': 'medical-outline',
  'Education': 'school-outline',
  'Travel': 'airplane-outline',
  'Groceries': 'basket-outline',
  'Gas & Fuel': 'car-sport-outline',
  'Insurance': 'shield-checkmark-outline',
  'Rent/Mortgage': 'home-outline',
  'Subscriptions': 'repeat-outline',
  'Gifts & Donations': 'gift-outline',
  'Personal Care': 'person-outline',
  'Home & Garden': 'leaf-outline',
  'Pets': 'paw-outline',
  'Other': 'ellipsis-horizontal-outline',
};

export const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#EF4444',
  'Transportation': '#F59E0B',
  'Shopping': '#8B5CF6',
  'Entertainment': '#EC4899',
  'Bills & Utilities': '#10B981',
  'Healthcare': '#3B82F6',
  'Education': '#14B8A6',
  'Travel': '#F97316',
  'Groceries': '#84CC16',
  'Gas & Fuel': '#6B7280',
  'Insurance': '#0EA5E9',
  'Rent/Mortgage': '#DC2626',
  'Subscriptions': '#7C3AED',
  'Gifts & Donations': '#DB2777',
  'Personal Care': '#059669',
  'Home & Garden': '#65A30D',
  'Pets': '#D97706',
  'Other': '#6B7280',
};

export class CategoryHelpers {
  /**
   * Get icon for a category
   */
  static getIcon(category: string): string {
    return CATEGORY_ICONS[category] || CATEGORY_ICONS['Other'];
  }

  /**
   * Get color for a category
   */
  static getColor(category: string): string {
    return CATEGORY_COLORS[category] || CATEGORY_COLORS['Other'];
  }

  /**
   * Suggest category based on description
   */
  static suggestCategory(description: string): string {
    const desc = description.toLowerCase();
    
    // Food & Dining
    if (desc.includes('restaurant') || desc.includes('food') || desc.includes('coffee') || 
        desc.includes('lunch') || desc.includes('dinner') || desc.includes('breakfast')) {
      return 'Food & Dining';
    }
    
    // Transportation
    if (desc.includes('uber') || desc.includes('taxi') || desc.includes('bus') || 
        desc.includes('train') || desc.includes('parking') || desc.includes('metro')) {
      return 'Transportation';
    }
    
    // Gas & Fuel
    if (desc.includes('gas') || desc.includes('fuel') || desc.includes('shell') || 
        desc.includes('exxon') || desc.includes('bp') || desc.includes('chevron')) {
      return 'Gas & Fuel';
    }
    
    // Groceries
    if (desc.includes('grocery') || desc.includes('supermarket') || desc.includes('walmart') || 
        desc.includes('target') || desc.includes('costco') || desc.includes('safeway')) {
      return 'Groceries';
    }
    
    // Shopping
    if (desc.includes('amazon') || desc.includes('store') || desc.includes('mall') || 
        desc.includes('shop') || desc.includes('purchase')) {
      return 'Shopping';
    }
    
    // Bills & Utilities
    if (desc.includes('electric') || desc.includes('water') || desc.includes('internet') || 
        desc.includes('phone') || desc.includes('utility') || desc.includes('bill')) {
      return 'Bills & Utilities';
    }
    
    // Healthcare
    if (desc.includes('doctor') || desc.includes('hospital') || desc.includes('pharmacy') || 
        desc.includes('medical') || desc.includes('dentist') || desc.includes('clinic')) {
      return 'Healthcare';
    }
    
    // Entertainment
    if (desc.includes('movie') || desc.includes('theater') || desc.includes('concert') || 
        desc.includes('game') || desc.includes('entertainment') || desc.includes('netflix')) {
      return 'Entertainment';
    }
    
    // Subscriptions
    if (desc.includes('subscription') || desc.includes('monthly') || desc.includes('spotify') || 
        desc.includes('netflix') || desc.includes('hulu') || desc.includes('prime')) {
      return 'Subscriptions';
    }
    
    return 'Other';
  }

  /**
   * Get categories sorted by usage frequency
   */
  static getSortedCategories(transactionCounts: Record<string, number>): string[] {
    const sortedByUsage = Object.entries(transactionCounts)
      .sort(([, a], [, b]) => b - a)
      .map(([category]) => category);
    
    // Add unused categories at the end
    const unusedCategories = DEFAULT_CATEGORIES.filter(
      cat => !sortedByUsage.includes(cat)
    );
    
    return [...sortedByUsage, ...unusedCategories];
  }

  /**
   * Validate category name
   */
  static validateCategory(category: string): boolean {
    return category.trim().length > 0 && category.trim().length <= 50;
  }

  /**
   * Format category name for display
   */
  static formatCategoryName(category: string): string {
    return category
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  /**
   * Get category suggestions based on partial input
   */
  static getCategorySuggestions(input: string, limit: number = 5): string[] {
    const query = input.toLowerCase();
    
    return DEFAULT_CATEGORIES
      .filter(category => category.toLowerCase().includes(query))
      .slice(0, limit);
  }

  /**
   * Check if category is a default category
   */
  static isDefaultCategory(category: string): boolean {
    return DEFAULT_CATEGORIES.includes(category);
  }

  /**
   * Get category statistics
   */
  static getCategoryStats(transactions: Array<{ category: string; amount: number; type: 'income' | 'expense' }>) {
    const stats: Record<string, { 
      total: number; 
      count: number; 
      average: number; 
      percentage: number;
    }> = {};
    
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const totalExpenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
    
    expenseTransactions.forEach(transaction => {
      const { category, amount } = transaction;
      
      if (!stats[category]) {
        stats[category] = { total: 0, count: 0, average: 0, percentage: 0 };
      }
      
      stats[category].total += amount;
      stats[category].count += 1;
    });
    
    // Calculate averages and percentages
    Object.keys(stats).forEach(category => {
      const categoryStats = stats[category];
      categoryStats.average = categoryStats.total / categoryStats.count;
      categoryStats.percentage = totalExpenses > 0 ? (categoryStats.total / totalExpenses) * 100 : 0;
    });
    
    return stats;
  }
}