// Pagination utility types

export interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  startIndex: number;
  endIndex: number;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export class Pagination {
  static create(options: PaginationOptions): PaginationOptions {
    return {
      page: Math.max(1, options.page || 1),
      limit: Math.min(100, Math.max(1, options.limit || 10)),
      sortBy: options.sortBy,
      sortOrder: options.sortOrder || 'asc',
    };
  }

  static createMeta(
    page: number,
    limit: number,
    total: number
  ): PaginationMeta {
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = Math.min(startIndex + limit - 1, total - 1);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
      startIndex,
      endIndex,
    };
  }

  static createResult<T>(
    items: T[],
    page: number,
    limit: number,
    total: number
  ): PaginatedResult<T> {
    return {
      items,
      meta: this.createMeta(page, limit, total),
    };
  }

  static getOffset(page: number, limit: number): number {
    return (page - 1) * limit;
  }
}

export interface SortOptions {
  field: string;
  direction: 'asc' | 'desc';
}

export interface FilterOptions {
  [key: string]: any;
}

export interface QueryOptions extends PaginationOptions {
  filters?: FilterOptions;
  search?: string;
  includes?: string[];
}