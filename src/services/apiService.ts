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
  public async request<T>(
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

    console.log('API Request:', {
      url,
      method: options.method || 'GET',
      hasToken: !!this.token,
      tokenPreview: this.token ? this.token.substring(0, 20) + '...' : 'none'
    });
    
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
    phone_verified?: boolean;
  }): Promise<{ token: string; user: User }> {
    const response = await this.request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: userData.email,
        email: userData.email,
        password: userData.password,
        first_name: userData.name,
        last_name: '',
        phone: userData.phone,
        location: userData.location,
        phone_verified: userData.phone_verified || false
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
    description: string;
    price: number;
    category?: string;
    location: string;
    price_type?: string;
    images?: string[];
  }): Promise<{ success: boolean; service: Service; message: string }> {
    const response = await this.request<any>('/services', {
      method: 'POST',
      body: JSON.stringify({
        title: serviceData.title,
        content: serviceData.description,
        price: serviceData.price,
        price_type: serviceData.price_type || 'fixed',
        location: serviceData.location,
        category: serviceData.category,
        images: serviceData.images || []
      }),
    });
    
    if (response.success) {
      return {
        success: true,
        service: response.data,
        message: response.message || 'Service created successfully'
      };
    }
    throw new Error(response.message || 'Failed to create service');
  }

  async updateService(serviceId: string, serviceData: {
    title?: string;
    description?: string;
    price?: number;
    category?: string;
    location?: string;
    price_type?: string;
    images?: string[];
  }): Promise<{ success: boolean; service: Service; message: string }> {
    const response = await this.request<any>(`/services/${serviceId}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: serviceData.title,
        content: serviceData.description,
        price: serviceData.price,
        price_type: serviceData.price_type,
        location: serviceData.location,
        category: serviceData.category,
        images: serviceData.images || []
      }),
    });
    
    if (response.success) {
      return {
        success: true,
        service: response.data,
        message: response.message || 'Service updated successfully'
      };
    }
    throw new Error(response.message || 'Failed to update service');
  }

  async deleteService(serviceId: string): Promise<{ success: boolean; message: string }> {
    const response = await this.request<any>(`/services/${serviceId}`, {
      method: 'DELETE',
    });
    
    if (response.success) {
      return {
        success: true,
        message: response.message || 'Service deleted successfully'
      };
    }
    throw new Error(response.message || 'Failed to delete service');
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
    description: string;
    budget: number;
    category?: string;
    location: string;
    budget_type?: string;
    deadline?: string;
    urgency?: string;
    images?: string[];
  }): Promise<{ success: boolean; job: Job; message: string }> {
    const response = await this.request<any>('/jobs', {
      method: 'POST',
      body: JSON.stringify({
        title: jobData.title,
        content: jobData.description,
        budget: jobData.budget,
        budget_type: jobData.budget_type || 'fixed',
        location: jobData.location,
        category: jobData.category,
        deadline: jobData.deadline,
        urgency: jobData.urgency || 'normal',
        images: jobData.images || []
      }),
    });
    
    if (response.success) {
      return {
        success: true,
        job: response.data,
        message: response.message || 'Job created successfully'
      };
    }
    throw new Error(response.message || 'Failed to create job');
  }

  async updateJob(jobId: string, jobData: {
    title?: string;
    description?: string;
    budget?: number;
    category?: string;
    location?: string;
    budget_type?: string;
    deadline?: string;
    urgency?: string;
    images?: string[];
  }): Promise<{ success: boolean; job: Job; message: string }> {
    const response = await this.request<any>(`/jobs/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: jobData.title,
        content: jobData.description,
        budget: jobData.budget,
        budget_type: jobData.budget_type,
        location: jobData.location,
        category: jobData.category,
        deadline: jobData.deadline,
        urgency: jobData.urgency,
        images: jobData.images || []
      }),
    });
    
    if (response.success) {
      return {
        success: true,
        job: response.data,
        message: response.message || 'Job updated successfully'
      };
    }
    throw new Error(response.message || 'Failed to update job');
  }

  async deleteJob(jobId: string): Promise<{ success: boolean; message: string }> {
    const response = await this.request<any>(`/jobs/${jobId}`, {
      method: 'DELETE',
    });
    
    if (response.success) {
      return {
        success: true,
        message: response.message || 'Job deleted successfully'
      };
    }
    throw new Error(response.message || 'Failed to delete job');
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

    console.log('API Service: Making search request to:', `/search?${queryParams.toString()}`);
    const response = await this.request<any>(`/search?${queryParams.toString()}`);
    console.log('API Service: Search response:', response);
    
    if (response.success && response.data) {
      return response.data;
    } else {
      console.warn('API Service: Search failed or returned invalid data:', response);
      return { services: [], jobs: [], workers: [] };
    }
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
