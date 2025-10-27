import { HelpArticle, HelpCategory, FAQ, HelpSearchResult, UserHelpProgress } from '../types/help';
import { helpArticles, helpCategories, faqData } from '../data/helpContent';

class HelpService {
  private userProgress: UserHelpProgress = {
    completedTours: [],
    viewedArticles: [],
    bookmarkedArticles: [],
    helpfulFeedback: {},
    searchHistory: [],
    preferredCategories: [],
  };

  // Categories
  async getCategories(): Promise<HelpCategory[]> {
    return helpCategories.sort((a, b) => a.order - b.order);
  }

  async getCategoryById(id: string): Promise<HelpCategory | null> {
    return helpCategories.find(cat => cat.id === id) || null;
  }

  // Articles
  async getArticles(categoryId?: string): Promise<HelpArticle[]> {
    if (categoryId) {
      const category = await this.getCategoryById(categoryId);
      if (category) {
        return helpArticles.filter(article => 
          category.articles.includes(article.id)
        );
      }
      return [];
    }
    return helpArticles;
  }

  async getArticleById(id: string): Promise<HelpArticle | null> {
    const article = helpArticles.find(article => article.id === id);
    if (article) {
      this.markArticleAsViewed(id);
    }
    return article || null;
  }

  async getRelatedArticles(articleId: string): Promise<HelpArticle[]> {
    const article = await this.getArticleById(articleId);
    if (!article) return [];

    return helpArticles.filter(a => 
      article.relatedArticles.includes(a.id)
    );
  }

  // FAQ
  async getFAQs(categoryId?: string): Promise<FAQ[]> {
    if (categoryId) {
      return faqData.filter(faq => faq.category === categoryId);
    }
    return faqData.sort((a, b) => b.popularity - a.popularity);
  }

  async getFAQById(id: string): Promise<FAQ | null> {
    return faqData.find(faq => faq.id === id) || null;
  }

  // Search
  async searchHelp(query: string): Promise<HelpSearchResult[]> {
    const results: HelpSearchResult[] = [];
    const searchTerms = query.toLowerCase().split(' ');

    // Add to search history
    this.addToSearchHistory(query);

    // Search articles
    helpArticles.forEach(article => {
      const relevanceScore = this.calculateRelevance(
        searchTerms,
        [
          article.title,
          article.content,
          ...article.tags,
          ...article.searchKeywords,
        ]
      );

      if (relevanceScore > 0) {
        results.push({
          type: 'article',
          id: article.id,
          title: article.title,
          snippet: this.generateSnippet(article.content, searchTerms),
          relevanceScore,
          category: article.category.name,
        });
      }
    });

    // Search FAQs
    faqData.forEach(faq => {
      const relevanceScore = this.calculateRelevance(
        searchTerms,
        [faq.question, faq.answer, ...faq.tags]
      );

      if (relevanceScore > 0) {
        results.push({
          type: 'faq',
          id: faq.id,
          title: faq.question,
          snippet: this.generateSnippet(faq.answer, searchTerms),
          relevanceScore,
          category: faq.category,
        });
      }
    });

    // Sort by relevance score
    return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  // User Progress
  async getUserProgress(): Promise<UserHelpProgress> {
    return this.userProgress;
  }

  async markArticleAsViewed(articleId: string): Promise<void> {
    if (!this.userProgress.viewedArticles.includes(articleId)) {
      this.userProgress.viewedArticles.push(articleId);
      await this.saveUserProgress();
    }
  }

  async toggleBookmark(articleId: string): Promise<boolean> {
    const index = this.userProgress.bookmarkedArticles.indexOf(articleId);
    if (index > -1) {
      this.userProgress.bookmarkedArticles.splice(index, 1);
      await this.saveUserProgress();
      return false;
    } else {
      this.userProgress.bookmarkedArticles.push(articleId);
      await this.saveUserProgress();
      return true;
    }
  }

  async markTourCompleted(tourId: string): Promise<void> {
    if (!this.userProgress.completedTours.includes(tourId)) {
      this.userProgress.completedTours.push(tourId);
      await this.saveUserProgress();
    }
  }

  async submitFeedback(itemId: string, isHelpful: boolean): Promise<void> {
    this.userProgress.helpfulFeedback[itemId] = isHelpful;
    await this.saveUserProgress();

    // Update FAQ helpful counts (in real app, this would be sent to server)
    const faq = faqData.find(f => f.id === itemId);
    if (faq) {
      if (isHelpful) {
        faq.helpful++;
      } else {
        faq.notHelpful++;
      }
    }
  }

  // Private methods
  private calculateRelevance(searchTerms: string[], content: string[]): number {
    let score = 0;
    const combinedContent = content.join(' ').toLowerCase();

    searchTerms.forEach(term => {
      if (combinedContent.includes(term)) {
        // Exact matches get higher scores
        const exactMatches = (combinedContent.match(new RegExp(term, 'g')) || []).length;
        score += exactMatches * 10;

        // Partial matches get lower scores
        const partialMatches = (combinedContent.match(new RegExp(`\\b\\w*${term}\\w*\\b`, 'g')) || []).length;
        score += partialMatches * 5;
      }
    });

    return score;
  }

  private generateSnippet(content: string, searchTerms: string[]): string {
    const maxLength = 150;
    const sentences = content.split(/[.!?]+/);
    
    // Find sentence with search terms
    for (const sentence of sentences) {
      const lowerSentence = sentence.toLowerCase();
      if (searchTerms.some(term => lowerSentence.includes(term))) {
        const trimmed = sentence.trim();
        if (trimmed.length <= maxLength) {
          return trimmed + '...';
        }
        return trimmed.substring(0, maxLength - 3) + '...';
      }
    }

    // Fallback to first sentence
    const firstSentence = sentences[0]?.trim() || '';
    if (firstSentence.length <= maxLength) {
      return firstSentence + '...';
    }
    return firstSentence.substring(0, maxLength - 3) + '...';
  }

  private addToSearchHistory(query: string): void {
    const history = this.userProgress.searchHistory;
    const index = history.indexOf(query);
    
    if (index > -1) {
      history.splice(index, 1);
    }
    
    history.unshift(query);
    
    // Keep only last 10 searches
    if (history.length > 10) {
      history.splice(10);
    }
  }

  private async saveUserProgress(): Promise<void> {
    // In a real app, this would save to AsyncStorage or send to server
    console.log('Saving user progress:', this.userProgress);
  }
}

export const helpService = new HelpService();