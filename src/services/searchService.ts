import { Service, Job, User, Category, Island } from '../types';
import { apiService } from './apiService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SearchResult {
  id: string;
  type: 'service' | 'job' | 'user' | 'category';
  title: string;
  description?: string;
  category?: string;
  subcategory?: string;
  location?: Island;
  price?: number;
  priceType?: 'fixed' | 'hourly' | 'per_person' | 'negotiable';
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
  availability?: 'available' | 'busy' | 'unavailable';
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled';
}

export interface SearchSuggestion {
  id: string;
  text: string;
  type: 'recent' | 'popular' | 'category' | 'service' | 'job';
  count?: number;
}

export class SearchService {
  private static instance: SearchService;
  private recentSearches: string[] = [];
  private popularSearches: string[] = [
    'house cleaning',
    'transportation',
    'plumbing',
    'electrical work',
    'gardening',
    'babysitting',
    'pet care',
    'moving help',
    'carpentry',
    'painting',
    'delivery service',
    'computer repair',
    'photography',
    'tutoring',
    'catering'
  ];

  private constructor() {
    // Initialize with empty array, load from storage asynchronously
    this.recentSearches = [];
    this.loadRecentSearches();
  }

  public static getInstance(): SearchService {
    if (!SearchService.instance) {
      SearchService.instance = new SearchService();
    }
    return SearchService.instance;
  }

  // Main search function
  async search(query: string, filters: SearchFilters = {}): Promise<SearchResult[]> {
    if (!query.trim() || query.trim().length < 3) return [];

    console.log('SearchService: Starting search for:', query, 'with filters:', filters);

    try {
      const searchResults = await apiService.search(query, {
        type: 'all',
        location: filters.island === 'both' ? undefined : filters.island,
        category: filters.category,
      });

      console.log('SearchService: API returned:', searchResults);

      // Check if searchResults is valid
      if (!searchResults || typeof searchResults !== 'object') {
        console.warn('Search API returned invalid results:', searchResults);
        return [];
      }

      const results: SearchResult[] = [];

      // Convert services to SearchResult format
      if (searchResults.services && Array.isArray(searchResults.services)) {
        searchResults.services.forEach(service => {
          if (service && service.id) {
            results.push({
              id: service.id.toString(),
              type: 'service',
              title: service.title || 'Untitled Service',
              description: service.description || '',
              category: service.categories?.[0]?.name,
              location: service.location as Island,
              price: service.price,
              priceType: service.price_type as 'fixed' | 'hourly' | 'negotiable',
              provider: service.provider,
              images: service.images,
              createdAt: service.created_at,
              relevanceScore: this.calculateServiceRelevance(service, query),
            });
          }
        });
      }

      // Convert jobs to SearchResult format
      if (searchResults.jobs && Array.isArray(searchResults.jobs)) {
        searchResults.jobs.forEach(job => {
          if (job && job.id) {
            results.push({
              id: job.id.toString(),
              type: 'job',
              title: job.title || 'Untitled Job',
              description: job.description || '',
              category: job.categories?.[0]?.name,
              location: job.location as Island,
              price: job.budget,
              priceType: job.budget_type as 'fixed' | 'hourly' | 'negotiable',
              client: job.client,
              applicationsCount: job.applications_count,
              createdAt: job.created_at,
              relevanceScore: this.calculateJobRelevance(job, query),
            });
          }
        });
      }

      // Convert workers to SearchResult format
      if (searchResults.workers && Array.isArray(searchResults.workers)) {
        searchResults.workers.forEach(worker => {
          if (worker && worker.id) {
            results.push({
              id: worker.id.toString(),
              type: 'user',
              title: worker.name || worker.display_name || 'Unknown User',
              description: worker.bio || '',
              location: worker.location as Island,
              provider: worker,
              createdAt: worker.joined_date || worker.registered_date,
              relevanceScore: this.calculateUserRelevance(worker, query),
            });
          }
        });
      }

      // Sort by relevance score
      const sortedResults = results.sort((a, b) => b.relevanceScore - a.relevanceScore);
      console.log('SearchService: Returning', sortedResults.length, 'results');
      return sortedResults;
    } catch (error) {
      console.error('Search failed:', error);
      return [];
    }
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
    const description = category.description?.toLowerCase() || '';

    if (name.includes(query)) {
      score += 100;
    }
    if (name.split(' ').some(word => word.includes(query))) {
      score += 50;
    }
    if (description.includes(query)) {
      score += 30;
    }
    return score;
  }

  // Get search suggestions
  getSuggestions(query: string): SearchSuggestion[] {
    const suggestions: SearchSuggestion[] = [];
    const normalizedQuery = query.toLowerCase();

    // Add recent searches
    this.recentSearches.forEach(search => {
      if (search.toLowerCase().includes(normalizedQuery)) {
        suggestions.push({
          id: `recent-${search}`,
          text: search,
          type: 'recent'
        });
      }
    });

    // Add popular searches
    this.popularSearches.forEach(search => {
      if (search.toLowerCase().includes(normalizedQuery) && 
          !this.recentSearches.includes(search)) {
        suggestions.push({
          id: `popular-${search}`,
          text: search,
          type: 'popular'
        });
      }
    });

    return suggestions.slice(0, 10);
  }

  // Add recent search
  addRecentSearch(query: string): void {
    if (!query.trim()) return;

    // Remove if already exists
    this.recentSearches = this.recentSearches.filter(search => search !== query);
    
    // Add to beginning
    this.recentSearches.unshift(query);
    
    // Keep only last 10
    this.recentSearches = this.recentSearches.slice(0, 10);
    
    // Save asynchronously (don't await to avoid blocking)
    this.saveRecentSearches();
  }

  // Get recent searches
  getRecentSearches(): string[] {
    return [...this.recentSearches];
  }

  // Get popular searches
  getPopularSearches(): string[] {
    return [...this.popularSearches];
  }

  // Clear recent searches
  clearRecentSearches(): void {
    this.recentSearches = [];
    // Save asynchronously (don't await to avoid blocking)
    this.saveRecentSearches();
  }

  // Load recent searches from storage
  private async loadRecentSearches(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('skn_jobs_recent_searches');
      if (stored) {
        this.recentSearches = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load recent searches:', error);
    }
  }

  // Save recent searches to storage
  private async saveRecentSearches(): Promise<void> {
    try {
      await AsyncStorage.setItem('skn_jobs_recent_searches', JSON.stringify(this.recentSearches));
    } catch (error) {
      console.error('Failed to save recent searches:', error);
    }
  }

  // Get search statistics
  async getSearchStats(): Promise<{ totalServices: number; totalJobs: number; totalUsers: number; totalCategories: number }> {
    try {
      const stats = await apiService.getStats();
      return {
        totalServices: stats.total_services,
        totalJobs: stats.total_jobs,
        totalUsers: stats.total_users,
        totalCategories: stats.total_categories
      };
    } catch (error) {
      console.error('Failed to get search stats:', error);
      return {
        totalServices: 0,
        totalJobs: 0,
        totalUsers: 0,
        totalCategories: 0
      };
    }
  }
}