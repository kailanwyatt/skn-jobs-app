import { User, Service, Job, Category } from '../types';
import { getCurrentApiConfig } from '../config/api';

const API_BASE_URL = getCurrentApiConfig().BASE_URL;

class ApiService {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  // Set authentication token
  setToken(token: string) {
    this.token = token;
  }

  // Get headers for API requests
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Generic API request method
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Authentication endpoints
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const response = await this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: email, password }),
    });
    
    if (response.success) {
      this.setToken(response.token);
      return {
        token: response.token,
        user: response.user
      };
    }
    throw new Error(response.message || 'Login failed');
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    location: string;
  }): Promise<{ token: string; user: User }> {
    const response = await this.request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: userData.email,
        email: userData.email,
        password: userData.password,
        first_name: userData.name,
        last_name: ''
      }),
    });
    
    if (response.success) {
      this.setToken(response.token);
      return {
        token: response.token,
        user: response.user
      };
    }
    throw new Error(response.message || 'Registration failed');
  }

  // User/Worker endpoints
  async getUsers(params?: {
    location?: string;
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<User[]> {
    const queryParams = new URLSearchParams();
    if (params?.location) queryParams.append('location', params.location);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/workers?${queryString}` : '/workers';
    
    const response = await this.request<any>(endpoint);
    return response.success ? response.data : [];
  }

  async getUser(id: string): Promise<User> {
    const response = await this.request<any>(`/workers/${id}`);
    if (response.success) {
      return response.data;
    }
    throw new Error('User not found');
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.request<any>('/auth/me');
    if (response.success) {
      return response.user;
    }
    throw new Error('User not found');
  }

  async updateUserProfile(userData: Partial<User>): Promise<User> {
    const response = await this.request<any>('/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
    if (response.success) {
      return response.data;
    }
    throw new Error('Update failed');
  }

  // Service endpoints
  async getServices(params?: {
    category?: string;
    location?: string;
    search?: string;
    price_min?: number;
    price_max?: number;
    page?: number;
    per_page?: number;
  }): Promise<Service[]> {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.location) queryParams.append('location', params.location);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.price_min) queryParams.append('price_min', params.price_min.toString());
    if (params?.price_max) queryParams.append('price_max', params.price_max.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/services?${queryString}` : '/services';
    
    const response = await this.request<any>(endpoint);
    return response.success ? response.data : [];
  }

  async getService(id: string): Promise<Service> {
    const response = await this.request<any>(`/services/${id}`);
    if (response.success) {
      return response.data;
    }
    throw new Error('Service not found');
  }

  async createService(serviceData: {
    title: string;
    content: string;
    price: number;
    price_type: string;
    location: string;
    category: string;
    images?: string[];
  }): Promise<Service> {
    const response = await this.request<any>('/services', {
      method: 'POST',
      body: JSON.stringify(serviceData),
    });
    if (response.success) {
      return response.data;
    }
    throw new Error('Service creation failed');
  }

  // Job endpoints
  async getJobs(params?: {
    category?: string;
    location?: string;
    search?: string;
    budget_min?: number;
    budget_max?: number;
    urgency?: string;
    page?: number;
    per_page?: number;
  }): Promise<Job[]> {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.location) queryParams.append('location', params.location);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.budget_min) queryParams.append('budget_min', params.budget_min.toString());
    if (params?.budget_max) queryParams.append('budget_max', params.budget_max.toString());
    if (params?.urgency) queryParams.append('urgency', params.urgency);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/jobs?${queryString}` : '/jobs';
    
    const response = await this.request<any>(endpoint);
    return response.success ? response.data : [];
  }

  async getJob(id: string): Promise<Job> {
    const response = await this.request<any>(`/jobs/${id}`);
    if (response.success) {
      return response.data;
    }
    throw new Error('Job not found');
  }

  async createJob(jobData: {
    title: string;
    content: string;
    budget: number;
    budget_type: string;
    location: string;
    category: string;
    deadline?: string;
    urgency?: string;
  }): Promise<Job> {
    const response = await this.request<any>('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
    if (response.success) {
      return response.data;
    }
    throw new Error('Job creation failed');
  }

  // Category endpoints
  async getCategories(type?: 'service' | 'job'): Promise<Category[]> {
    if (type === 'service') {
      return this.getServiceCategories();
    } else if (type === 'job') {
      return this.getJobCategories();
    }
    // Return both service and job categories
    const [serviceCategories, jobCategories] = await Promise.all([
      this.getServiceCategories(),
      this.getJobCategories()
    ]);
    return [...serviceCategories, ...jobCategories];
  }

  async getServiceCategories(): Promise<Category[]> {
    const response = await this.request<any>('/categories/services');
    return response.success ? response.data : [];
  }

  async getJobCategories(): Promise<Category[]> {
    const response = await this.request<any>('/categories/jobs');
    return response.success ? response.data : [];
  }

  // Search endpoint
  async search(query: string, params?: {
    type?: 'all' | 'services' | 'jobs' | 'workers';
    location?: string;
    category?: string;
  }): Promise<{
    services: Service[];
    jobs: Job[];
    workers: User[];
  }> {
    const queryParams = new URLSearchParams();
    queryParams.append('q', query);
    if (params?.type) queryParams.append('type', params.type);
    if (params?.location) queryParams.append('location', params.location);
    if (params?.category) queryParams.append('category', params.category);

    const response = await this.request<any>(`/search?${queryParams.toString()}`);
    return response.success ? response.data : { services: [], jobs: [], workers: [] };
  }

  // Chat endpoints
  async getConversations(): Promise<any[]> {
    const response = await this.request<any>('/chat/conversations');
    return response.success ? response.data : [];
  }

  async getMessages(conversationId: string, params?: {
    page?: number;
    per_page?: number;
  }): Promise<any[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());

    const queryString = queryParams.toString();
    const endpoint = queryString 
      ? `/chat/messages/${conversationId}?${queryString}` 
      : `/chat/messages/${conversationId}`;
    
    const response = await this.request<any>(endpoint);
    return response.success ? response.data : [];
  }

  async sendMessage(recipientId: number, message: string, messageType: string = 'text'): Promise<any> {
    const response = await this.request<any>('/chat/send', {
      method: 'POST',
      body: JSON.stringify({
        recipient_id: recipientId,
        message: message,
        message_type: messageType
      }),
    });
    if (response.success) {
      return response.data;
    }
    throw new Error('Failed to send message');
  }

  async markMessageRead(conversationId: string): Promise<void> {
    await this.request<any>(`/chat/conversations/${conversationId}/read`, {
      method: 'PUT',
    });
  }

  // Statistics endpoint
  async getStats(): Promise<{
    total_services: number;
    total_jobs: number;
    total_users: number;
    total_categories: number;
  }> {
    const response = await this.request<any>('/stats');
    return response.success ? response.data : {
      total_services: 0,
      total_jobs: 0,
      total_users: 0,
      total_categories: 0
    };
  }

  // Logout endpoint
  async logout(): Promise<void> {
    await this.request<any>('/auth/logout', {
      method: 'POST',
    });
  }

  // Refresh token endpoint
  async refreshToken(): Promise<{ token: string }> {
    const response = await this.request<any>('/auth/refresh', {
      method: 'POST',
    });
    if (response.success) {
      this.setToken(response.token);
      return { token: response.token };
    }
    throw new Error('Token refresh failed');
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
