export interface HelpArticle {
  id: string;
  title: string;
  content: string;
  category: HelpCategory;
  tags: string[];
  searchKeywords: string[];
  lastUpdated: Date;
  readTime: number; // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  relatedArticles: string[];
  videoUrl?: string;
  screenshots?: string[];
}

export interface HelpCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  articles: string[]; // article IDs
  order: number;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
  popularity: number;
  helpful: number;
  notHelpful: number;
}

export interface GuidedTour {
  id: string;
  name: string;
  description: string;
  feature: string;
  steps: TourStep[];
  isCompleted: boolean;
  estimatedTime: number; // in minutes
}

export interface TourStep {
  id: string;
  title: string;
  description: string;
  targetElement?: string;
  action?: 'tap' | 'swipe' | 'scroll' | 'wait';
  screenshot?: string;
  tooltip?: string;
}

export interface HelpSearchResult {
  type: 'article' | 'faq' | 'tour';
  id: string;
  title: string;
  snippet: string;
  relevanceScore: number;
  category: string;
}

export interface UserHelpProgress {
  completedTours: string[];
  viewedArticles: string[];
  bookmarkedArticles: string[];
  helpfulFeedback: { [key: string]: boolean };
  searchHistory: string[];
  preferredCategories: string[];
}