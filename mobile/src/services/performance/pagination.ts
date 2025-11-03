import { useState, useEffect, useCallback, useMemo } from 'react';

export interface PaginationConfig {
  pageSize: number;
  initialPage?: number;
  prefetchPages?: number;
  cacheSize?: number;
}

export interface PaginationState<T> {
  data: T[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  error: string | null;
}

export interface PaginationActions {
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  goToPage: (page: number) => Promise<void>;
  reset: () => void;
}

export interface PaginationHookResult<T> extends PaginationState<T>, PaginationActions {}

// Generic pagination hook
export const usePagination = <T>(
  fetchFunction: (page: number, pageSize: number) => Promise<{ data: T[]; total: number }>,
  config: PaginationConfig
): PaginationHookResult<T> => {
  const {
    pageSize,
    initialPage = 1,
    prefetchPages = 1,
    cacheSize = 5,
  } = config;

  const [state, setState] = useState<PaginationState<T>>({
    data: [],
    currentPage: initialPage,
    totalPages: 0,
    totalItems: 0,
    isLoading: false,
    isLoadingMore: false,
    hasNextPage: false,
    hasPreviousPage: false,
    error: null,
  });

  // Cache for storing pages
  const [pageCache, setPageCache] = useState<Map<number, T[]>>(new Map());

  // Calculate pagination state
  const updatePaginationState = useCallback((
    data: T[],
    currentPage: number,
    totalItems: number,
    isLoading: boolean = false,
    isLoadingMore: boolean = false,
    error: string | null = null
  ) => {
    const totalPages = Math.ceil(totalItems / pageSize);
    
    setState({
      data,
      currentPage,
      totalPages,
      totalItems,
      isLoading,
      isLoadingMore,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
      error,
    });
  }, [pageSize]);

  // Load page data
  const loadPage = useCallback(async (
    page: number,
    isLoadingMore: boolean = false
  ): Promise<void> => {
    try {
      // Check cache first
      if (pageCache.has(page)) {
        const cachedData = pageCache.get(page)!;
        const allData = isLoadingMore 
          ? [...state.data, ...cachedData]
          : cachedData;
        
        updatePaginationState(
          allData,
          page,
          state.totalItems,
          false,
          false,
          null
        );
        return;
      }

      // Set loading state
      updatePaginationState(
        state.data,
        state.currentPage,
        state.totalItems,
        !isLoadingMore,
        isLoadingMore,
        null
      );

      // Fetch data
      const result = await fetchFunction(page, pageSize);
      
      // Update cache
      setPageCache(prev => {
        const newCache = new Map(prev);
        newCache.set(page, result.data);
        
        // Limit cache size
        if (newCache.size > cacheSize) {
          const oldestKey = newCache.keys().next().value;
          if (oldestKey !== undefined) {
            newCache.delete(oldestKey);
          }
        }
        
        return newCache;
      });

      // Update state
      const allData = isLoadingMore 
        ? [...state.data, ...result.data]
        : result.data;
      
      updatePaginationState(
        allData,
        page,
        result.total,
        false,
        false,
        null
      );

      // Prefetch next pages
      if (prefetchPages > 0) {
        prefetchNextPages(page, prefetchPages);
      }

    } catch (error) {
      console.error('Error loading page:', error);
      updatePaginationState(
        state.data,
        state.currentPage,
        state.totalItems,
        false,
        false,
        error instanceof Error ? error.message : 'Failed to load data'
      );
    }
  }, [fetchFunction, pageSize, pageCache, state, updatePaginationState, prefetchPages, cacheSize]);

  // Prefetch next pages
  const prefetchNextPages = useCallback(async (
    currentPage: number,
    pagesToPrefetch: number
  ): Promise<void> => {
    const totalPages = Math.ceil(state.totalItems / pageSize);
    
    for (let i = 1; i <= pagesToPrefetch; i++) {
      const nextPage = currentPage + i;
      if (nextPage <= totalPages && !pageCache.has(nextPage)) {
        try {
          const result = await fetchFunction(nextPage, pageSize);
          setPageCache(prev => {
            const newCache = new Map(prev);
            newCache.set(nextPage, result.data);
            return newCache;
          });
        } catch (error) {
          console.warn(`Failed to prefetch page ${nextPage}:`, error);
          break; // Stop prefetching on error
        }
      }
    }
  }, [fetchFunction, pageSize, state.totalItems, pageCache]);

  // Load more data (infinite scroll)
  const loadMore = useCallback(async (): Promise<void> => {
    if (state.isLoading || state.isLoadingMore || !state.hasNextPage) {
      return;
    }
    
    await loadPage(state.currentPage + 1, true);
  }, [state.isLoading, state.isLoadingMore, state.hasNextPage, state.currentPage, loadPage]);

  // Refresh data
  const refresh = useCallback(async (): Promise<void> => {
    // Clear cache
    setPageCache(new Map());
    
    // Reset to first page
    await loadPage(initialPage, false);
  }, [loadPage, initialPage]);

  // Go to specific page
  const goToPage = useCallback(async (page: number): Promise<void> => {
    if (page < 1 || (state.totalPages > 0 && page > state.totalPages)) {
      return;
    }
    
    await loadPage(page, false);
  }, [loadPage, state.totalPages]);

  // Reset pagination
  const reset = useCallback((): void => {
    setPageCache(new Map());
    setState({
      data: [],
      currentPage: initialPage,
      totalPages: 0,
      totalItems: 0,
      isLoading: false,
      isLoadingMore: false,
      hasNextPage: false,
      hasPreviousPage: false,
      error: null,
    });
  }, [initialPage]);

  // Load initial data
  useEffect(() => {
    loadPage(initialPage, false);
  }, []);

  return {
    ...state,
    loadMore,
    refresh,
    goToPage,
    reset,
  };
};

// Infinite scroll pagination hook
export const useInfiniteScroll = <T>(
  fetchFunction: (page: number, pageSize: number) => Promise<{ data: T[]; total: number }>,
  config: PaginationConfig
) => {
  const pagination = usePagination(fetchFunction, config);
  
  // Optimized for infinite scroll - always append data
  const loadMore = useCallback(async (): Promise<void> => {
    if (pagination.isLoading || pagination.isLoadingMore || !pagination.hasNextPage) {
      return;
    }
    
    await pagination.loadMore();
  }, [pagination]);

  return {
    ...pagination,
    loadMore,
  };
};

// Virtual list pagination for large datasets
export const useVirtualPagination = <T>(
  fetchFunction: (page: number, pageSize: number) => Promise<{ data: T[]; total: number }>,
  config: PaginationConfig & {
    itemHeight: number;
    containerHeight: number;
    overscan?: number;
  }
) => {
  const { itemHeight, containerHeight, overscan = 5 } = config;
  const pagination = usePagination(fetchFunction, config);
  
  const [scrollOffset, setScrollOffset] = useState(0);
  
  // Calculate visible range
  const visibleRange = useMemo(() => {
    const visibleStart = Math.floor(scrollOffset / itemHeight);
    const visibleEnd = Math.min(
      visibleStart + Math.ceil(containerHeight / itemHeight),
      pagination.data.length - 1
    );
    
    return {
      start: Math.max(0, visibleStart - overscan),
      end: Math.min(pagination.data.length - 1, visibleEnd + overscan),
    };
  }, [scrollOffset, itemHeight, containerHeight, overscan, pagination.data.length]);
  
  // Get visible items
  const visibleItems = useMemo(() => {
    return pagination.data.slice(visibleRange.start, visibleRange.end + 1);
  }, [pagination.data, visibleRange]);
  
  // Check if we need to load more data
  useEffect(() => {
    const threshold = pagination.data.length - (config.pageSize * 0.5); // Load more when 50% of last page is visible

    if (visibleRange.end >= threshold && pagination.hasNextPage && !pagination.isLoadingMore) {
      pagination.loadMore();
    }
  }, [visibleRange.end, pagination.data.length, pagination.hasNextPage, pagination.isLoadingMore, pagination.loadMore, config.pageSize]);
  
  return {
    ...pagination,
    visibleItems,
    visibleRange,
    scrollOffset,
    setScrollOffset,
    totalHeight: pagination.data.length * itemHeight,
  };
};

// Search with pagination
export const useSearchPagination = <T>(
  searchFunction: (query: string, page: number, pageSize: number) => Promise<{ data: T[]; total: number }>,
  config: PaginationConfig & {
    debounceMs?: number;
    minQueryLength?: number;
  }
) => {
  const { debounceMs = 300, minQueryLength = 2 } = config;
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  
  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);
    
    return () => clearTimeout(timer);
  }, [query, debounceMs]);
  
  // Create fetch function with search query
  const fetchWithSearch = useCallback(
    (page: number, pageSize: number) => {
      if (debouncedQuery.length < minQueryLength) {
        return Promise.resolve({ data: [], total: 0 });
      }
      return searchFunction(debouncedQuery, page, pageSize);
    },
    [searchFunction, debouncedQuery, minQueryLength]
  );
  
  const pagination = usePagination(fetchWithSearch, config);
  
  // Reset pagination when search query changes
  useEffect(() => {
    if (debouncedQuery.length >= minQueryLength) {
      pagination.reset();
      pagination.goToPage(1);
    }
  }, [debouncedQuery, minQueryLength]);
  
  return {
    ...pagination,
    query,
    setQuery,
    isSearching: query !== debouncedQuery,
  };
};