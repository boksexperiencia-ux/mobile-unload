/**
 * Format currency amount with proper locale and currency symbol
 */
export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0, // Round to nearest dollar
  }).format(Math.round(amount));
}

/**
 * Format currency amount in compact form (e.g., $1.2K, $1.5M)
 */
export function formatCurrencyCompact(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount);
}

/**
 * Format percentage with proper decimal places
 */
export function formatPercentage(
  value: number,
  decimals: number = 1
): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format date for display
 */
export function formatDate(
  date: string | Date,
  format: 'short' | 'medium' | 'long' = 'medium'
): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  const optionsMap: Record<string, Intl.DateTimeFormatOptions> = {
    short: { month: 'short', day: 'numeric' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
  };

  return dateObj.toLocaleDateString('en-US', optionsMap[format]);
}

/**
 * Format relative date (e.g., "2 days ago", "in 3 weeks")
 */
export function formatRelativeDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInMs = dateObj.getTime() - now.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  
  if (diffInDays === 0) return 'Today';
  if (diffInDays === 1) return 'Tomorrow';
  if (diffInDays === -1) return 'Yesterday';
  if (diffInDays > 0 && diffInDays <= 7) return `In ${diffInDays} days`;
  if (diffInDays < 0 && diffInDays >= -7) return `${Math.abs(diffInDays)} days ago`;
  if (diffInDays > 7) return `In ${Math.ceil(diffInDays / 7)} weeks`;
  if (diffInDays < -7) return `${Math.ceil(Math.abs(diffInDays) / 7)} weeks ago`;
  
  return formatDate(dateObj, 'short');
}

/**
 * Format number with proper thousand separators
 */
export function formatNumber(
  value: number,
  decimals: number = 0
): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format duration in days to human readable format
 */
export function formatDuration(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return '1 day';
  if (days < 7) return `${days} days`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    const remainingDays = days % 7;
    if (remainingDays === 0) {
      return weeks === 1 ? '1 week' : `${weeks} weeks`;
    }
    return `${weeks}w ${remainingDays}d`;
  }
  if (days < 365) {
    const months = Math.floor(days / 30);
    const remainingDays = days % 30;
    if (remainingDays === 0) {
      return months === 1 ? '1 month' : `${months} months`;
    }
    return `${months}m ${Math.floor(remainingDays)}d`;
  }
  
  const years = Math.floor(days / 365);
  const remainingDays = days % 365;
  if (remainingDays === 0) {
    return years === 1 ? '1 year' : `${years} years`;
  }
  const months = Math.floor(remainingDays / 30);
  return `${years}y ${months}m`;
}

/**
 * Format transaction amount with proper sign and color indication
 */
export function formatTransactionAmount(
  amount: number,
  type: 'income' | 'expense',
  currency: string = 'USD'
): {
  formatted: string;
  sign: '+' | '-';
  color: 'positive' | 'negative';
} {
  const formatted = formatCurrency(Math.abs(amount), currency);
  const sign = type === 'income' ? '+' : '-';
  const color = type === 'income' ? 'positive' : 'negative';
  
  return { formatted, sign, color };
}

/**
 * Format goal progress with percentage and remaining amount
 */
export function formatGoalProgress(
  current: number,
  target: number,
  currency: string = 'USD'
): {
  percentage: string;
  remaining: string;
  completed: boolean;
} {
  const percentage = target > 0 ? (current / target) * 100 : 0;
  const remaining = Math.max(0, target - current);
  const completed = current >= target;
  
  return {
    percentage: formatPercentage(Math.min(100, percentage)),
    remaining: formatCurrency(remaining, currency),
    completed,
  };
}

/**
 * Format budget health score with status
 */
export function formatBudgetHealth(score: number): {
  score: string;
  status: 'excellent' | 'good' | 'fair' | 'poor';
  color: string;
} {
  let status: 'excellent' | 'good' | 'fair' | 'poor';
  let color: string;
  
  if (score >= 80) {
    status = 'excellent';
    color = '#10B981';
  } else if (score >= 60) {
    status = 'good';
    color = '#3B82F6';
  } else if (score >= 40) {
    status = 'fair';
    color = '#F59E0B';
  } else {
    status = 'poor';
    color = '#EF4444';
  }
  
  return {
    score: score.toFixed(0),
    status,
    color,
  };
}

/**
 * Format file size in human readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Format category name for display
 */
export function formatCategoryName(category: string): string {
  return category
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Format spending velocity (amount per day)
 */
export function formatSpendingVelocity(
  amountPerDay: number,
  currency: string = 'USD'
): string {
  return `${formatCurrency(amountPerDay, currency)}/day`;
}