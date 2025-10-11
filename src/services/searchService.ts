import { Service, Job, User, Category, Island } from '../types';
import { apiService } from './apiService';

export interface SearchResult {
  id: string;
  type: 'service' | 'job' | 'user' | 'category';
  title: string;
  description?: string;
  category?: string;
  subcategory?: string;
  location?: Island;
  price?: number;
  priceType?: 'fixed' | 'hourly' | 'per_person';
  rating?: number;
  reviewsCount?: number;
  provider?: User;
  client?: User;
  images?: string[];
  status?: string;
  applicationsCount?: number;
  createdAt?: string;
  featured?: boolean;
  relevanceScore: number;
}

export interface SearchFilters {
  island?: Island;
  category?: string;
  subcategory?: string;
  priceRange?: {
    min: number;
    max: number;
  };
  rating?: number;
  availability?: string;
  status?: string;
}

export interface SearchSuggestion {
  id: string;
  text: string;
  type: 'recent' | 'popular' | 'category' | 'service' | 'job';
  category?: string;
  count?: number;
}

export class SearchService {
  private static instance: SearchService;
  private recentSearches: string[] = [];
  private popularSearches: string[] = [
    'house cleaning',
    'plumber',
    'electrician',
    'photography',
    'catering',
    'handyman',
    'gardening',
    'furniture assembly',
    'event planning',
    'delivery'
  ];

  static getInstance(): SearchService {
    if (!SearchService.instance) {
      SearchService.instance = new SearchService();
    }
    return SearchService.instance;
  }

  // Main search function
  async search(query: string, filters: SearchFilters = {}): Promise<SearchResult[]> {
    if (!query.trim()) return [];

    try {
      const searchResults = await apiService.search(query, {
        type: 'all',
        location: filters.island === 'both' ? undefined : filters.island,
        category: filters.category,
      });

      const results: SearchResult[] = [];

      // Convert services to SearchResult format
      searchResults.services.forEach(service => {
        results.push({
          id: service.id.toString(),
          type: 'service',
          title: service.title,
          description: service.description,
          category: service.categories?.[0]?.name,
          location: service.location as Island,
          price: service.price,
          priceType: service.price_type as 'fixed' | 'hourly' | 'negotiable',
          provider: service.provider,
          images: service.images,
          createdAt: service.created_at,
          relevanceScore: this.calculateServiceRelevance(service, query),
        });
      });

      // Convert jobs to SearchResult format
      searchResults.jobs.forEach(job => {
        results.push({
          id: job.id.toString(),
          type: 'job',
          title: job.title,
          description: job.description,
          category: job.categories?.[0]?.name,
          location: job.location as Island,
          price: job.budget,
          priceType: job.budget_type as 'fixed' | 'hourly' | 'negotiable',
          client: job.client,
          applicationsCount: job.applications_count,
          createdAt: job.created_at,
          relevanceScore: this.calculateJobRelevance(job, query),
        });
      });

      // Convert workers to SearchResult format
      searchResults.workers.forEach(worker => {
        results.push({
          id: worker.id.toString(),
          type: 'user',
          title: worker.name,
          description: worker.bio,
          location: worker.location as Island,
          provider: worker,
          createdAt: worker.joined_date,
          relevanceScore: this.calculateUserRelevance(worker, query),
        });
      });

      // Sort by relevance score
      return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
    } catch (error) {
      console.error('Search failed:', error);
      return [];
    }
  }

  // Search services
  private searchServices(query: string, filters: SearchFilters): SearchResult[] {
    return MOCK_SERVICES
      .filter(service => {
        // Apply island filter
        if (filters.island && filters.island !== 'both') {
          if (service.location !== filters.island && service.location !== 'both') {
            return false;
          }
        }

        // Apply category filter
        if (filters.category && service.category !== filters.category) {
          return false;
        }

        // Apply subcategory filter
        if (filters.subcategory && service.subcategory !== filters.subcategory) {
          return false;
        }

        // Apply price range filter
        if (filters.priceRange) {
          if (service.price < filters.priceRange.min || service.price > filters.priceRange.max) {
            return false;
          }
        }

        // Apply rating filter
        if (filters.rating && service.rating < filters.rating) {
          return false;
        }

        // Apply availability filter
        if (filters.availability && service.availability !== filters.availability) {
          return false;
        }

        return true;
      })
      .map(service => {
        const relevanceScore = this.calculateServiceRelevance(service, query);
        return {
          id: service.id,
          type: 'service' as const,
          title: service.title,
          description: service.description,
          category: service.category,
          subcategory: service.subcategory,
          location: service.location,
          price: service.price,
          priceType: service.priceType,
          rating: service.rating,
          reviewsCount: service.reviewsCount,
          provider: service.provider,
          images: service.images,
          featured: service.featured,
          createdAt: service.createdAt,
          relevanceScore
        };
      })
      .filter(result => result.relevanceScore > 0);
  }

  // Search jobs
  private searchJobs(query: string, filters: SearchFilters): SearchResult[] {
    return MOCK_JOBS
      .filter(job => {
        // Apply island filter
        if (filters.island && filters.island !== 'both') {
          if (job.location !== filters.island && job.location !== 'both') {
            return false;
          }
        }

        // Apply category filter
        if (filters.category && job.category !== filters.category) {
          return false;
        }

        // Apply subcategory filter
        if (filters.subcategory && job.subcategory !== filters.subcategory) {
          return false;
        }

        // Apply price range filter
        if (filters.priceRange) {
          if (job.budget < filters.priceRange.min || job.budget > filters.priceRange.max) {
            return false;
          }
        }

        // Apply status filter
        if (filters.status && job.status !== filters.status) {
          return false;
        }

        return true;
      })
      .map(job => {
        const relevanceScore = this.calculateJobRelevance(job, query);
        return {
          id: job.id,
          type: 'job' as const,
          title: job.title,
          description: job.description,
          category: job.category,
          subcategory: job.subcategory,
          location: job.location,
          price: job.budget,
          priceType: job.budgetType,
          client: job.client,
          images: job.images,
          status: job.status,
          applicationsCount: job.applicationsCount,
          createdAt: job.createdAt,
          relevanceScore
        };
      })
      .filter(result => result.relevanceScore > 0);
  }

  // Search users
  private searchUsers(query: string, filters: SearchFilters): SearchResult[] {
    return MOCK_USERS
      .filter(user => {
        // Apply island filter
        if (filters.island && filters.island !== 'both') {
          if (user.location !== filters.island && user.location !== 'both') {
            return false;
          }
        }

        // Only include providers
        if (user.role === 'client') {
          return false;
        }

        return true;
      })
      .map(user => {
        const relevanceScore = this.calculateUserRelevance(user, query);
        return {
          id: user.id,
          type: 'user' as const,
          title: user.name,
          description: user.bio,
          location: user.location,
          rating: user.rating,
          provider: user,
          relevanceScore
        };
      })
      .filter(result => result.relevanceScore > 0);
  }

  // Search categories
  private searchCategories(query: string): SearchResult[] {
    return MOCK_CATEGORIES
      .map(category => {
        const relevanceScore = this.calculateCategoryRelevance(category, query);
        return {
          id: category.id,
          type: 'category' as const,
          title: category.name,
          description: `${category.subcategories?.length || 0} services available`,
          category: category.id,
          relevanceScore
        };
      })
      .filter(result => result.relevanceScore > 0);
  }

  // Calculate relevance scores
  private calculateServiceRelevance(service: any, query: string): number {
    let score = 0;
    const title = service.title?.toLowerCase() || '';
    const description = service.description?.toLowerCase() || '';
    const category = service.categories?.[0]?.name?.toLowerCase() || '';

    // Exact title match
    if (title.includes(query)) {
      score += 100;
    }

    // Partial title match
    if (title.split(' ').some(word => word.includes(query))) {
      score += 50;
    }

    // Description match
    if (description.includes(query)) {
      score += 30;
    }

    // Category match
    if (category.includes(query)) {
      score += 40;
    }

    return score;
  }

  private calculateJobRelevance(job: any, query: string): number {
    let score = 0;
    const title = job.title?.toLowerCase() || '';
    const description = job.description?.toLowerCase() || '';
    const category = job.categories?.[0]?.name?.toLowerCase() || '';

    // Exact title match
    if (title.includes(query)) {
      score += 100;
    }

    // Partial title match
    if (title.split(' ').some(word => word.includes(query))) {
      score += 50;
    }

    // Description match
    if (description.includes(query)) {
      score += 30;
    }

    // Category match
    if (category.includes(query)) {
      score += 40;
    }

    // Boost by applications count (popularity)
    score += (job.applications_count || 0) * 2;

    return score;
  }

  private calculateUserRelevance(user: any, query: string): number {
    let score = 0;
    const name = user.name?.toLowerCase() || '';
    const bio = user.bio?.toLowerCase() || '';

    // Name match
    if (name.includes(query)) {
      score += 80;
    }

    // Bio match
    if (bio.includes(query)) {
      score += 30;
    }

    return score;
  }

  private calculateCategoryRelevance(category: Category, query: string): number {
    let score = 0;
    const name = category.name.toLowerCase();

    // Exact name match
    if (name.includes(query)) {
      score += 100;
    }

    // Partial name match
    if (name.split(' ').some(word => word.includes(query))) {
      score += 50;
    }

    return score;
  }

  // Get search suggestions
  getSuggestions(query: string): SearchSuggestion[] {
    const suggestions: SearchSuggestion[] = [];
    const normalizedQuery = query.toLowerCase().trim();

    if (!normalizedQuery) {
      // Return recent and popular searches when no query
      suggestions.push(
        ...this.recentSearches.slice(0, 5).map(search => ({
          id: `recent-${search}`,
          text: search,
          type: 'recent' as const
        })),
        ...this.popularSearches.slice(0, 5).map(search => ({
          id: `popular-${search}`,
          text: search,
          type: 'popular' as const
        }))
      );
      return suggestions;
    }

    // Suggest categories
    MOCK_CATEGORIES.forEach(category => {
      if (category.name.toLowerCase().includes(normalizedQuery)) {
        suggestions.push({
          id: `category-${category.id}`,
          text: category.name,
          type: 'category',
          category: category.id,
          count: category.subcategories?.length || 0
        });
      }
    });

    // Suggest services
    MOCK_SERVICES.forEach(service => {
      if (service.title.toLowerCase().includes(normalizedQuery)) {
        suggestions.push({
          id: `service-${service.id}`,
          text: service.title,
          type: 'service',
          category: service.category
        });
      }
    });

    // Suggest jobs
    MOCK_JOBS.forEach(job => {
      if (job.title.toLowerCase().includes(normalizedQuery)) {
        suggestions.push({
          id: `job-${job.id}`,
          text: job.title,
          type: 'job',
          category: job.category
        });
      }
    });

    // Suggest popular searches that match
    this.popularSearches.forEach(search => {
      if (search.includes(normalizedQuery) && !suggestions.some(s => s.text === search)) {
        suggestions.push({
          id: `popular-${search}`,
          text: search,
          type: 'popular'
        });
      }
    });

    return suggestions.slice(0, 10);
  }

  // Add to recent searches
  addRecentSearch(query: string): void {
    if (!query.trim()) return;

    const normalizedQuery = query.toLowerCase().trim();
    
    // Remove if already exists
    this.recentSearches = this.recentSearches.filter(search => search !== normalizedQuery);
    
    // Add to beginning
    this.recentSearches.unshift(normalizedQuery);
    
    // Keep only last 10
    this.recentSearches = this.recentSearches.slice(0, 10);
  }

  // Clear recent searches
  clearRecentSearches(): void {
    this.recentSearches = [];
  }

  // Get search statistics
  getSearchStats(): { totalServices: number; totalJobs: number; totalUsers: number; totalCategories: number } {
    return {
      totalServices: MOCK_SERVICES.length,
      totalJobs: MOCK_JOBS.length,
      totalUsers: MOCK_USERS.filter(user => user.role !== 'client').length,
      totalCategories: MOCK_CATEGORIES.length
    };
  }
}
