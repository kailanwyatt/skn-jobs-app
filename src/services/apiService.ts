import { User, Service, Job, Category } from '../types';
import { getCurrentApiConfig, API_ENDPOINTS } from '../config/api';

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
      console.trace('API Request faile Trace:' + error);
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Authentication endpoints
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const response = await this.request<any>(API_ENDPOINTS.AUTH.LOGIN, {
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
    const response = await this.request<any>(API_ENDPOINTS.AUTH.REGISTER, {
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

  // Password reset endpoints
  async requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    const response = await this.request<any>('/auth/request-password-reset', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    
    return {
      success: response.success || false,
      message: response.message || 'Password reset request processed'
    };
  }

  async resetPasswordWithOTP(phone: string, otp: string, newPassword: string): Promise<{ success: boolean; token?: string; user?: User; message: string }> {
    const response = await this.request<any>('/auth/reset-password-otp', {
      method: 'POST',
      body: JSON.stringify({ 
        phone, 
        otp, 
        new_password: newPassword 
      }),
    });
    
    if (response.success) {
      this.setToken(response.token);
      return {
        success: true,
        token: response.token,
        user: response.user,
        message: response.message || 'Password reset successfully'
      };
    }
    
    return {
      success: false,
      message: response.message || 'Password reset failed'
    };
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
    const response = await this.request<any>(API_ENDPOINTS.PROFILE.UPDATE, {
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
    const endpoint = queryString ? `${API_ENDPOINTS.SERVICES.LIST}?${queryString}` : API_ENDPOINTS.SERVICES.LIST;
    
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
    const response = await this.request<any>(API_ENDPOINTS.SERVICES.CREATE, {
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
    const endpoint = queryString ? `${API_ENDPOINTS.JOBS.LIST}?${queryString}` : API_ENDPOINTS.JOBS.LIST;
    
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
    const response = await this.request<any>(API_ENDPOINTS.JOBS.CREATE, {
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
    const response = await this.request<any>(API_ENDPOINTS.CATEGORIES.SERVICE);
    return response.success ? response.data : [];
  }

  async getJobCategories(): Promise<Category[]> {
    const response = await this.request<any>(API_ENDPOINTS.CATEGORIES.JOB);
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
    try {
      const response = await this.request<any>(API_ENDPOINTS.CHAT.CONVERSATIONS, {
        method: 'GET',
      });

      if (response.success) {
        return response.data || [];
      } else {
        console.error('Failed to get conversations:', response.message);
        return [];
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      return [];
    }
  }

  async getMessages(conversationId: string, params?: {
    page?: number;
    per_page?: number;
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.per_page) queryParams.append('per_page', params.per_page.toString());

      const response = await this.request<any>(`${API_ENDPOINTS.CHAT.MESSAGES(conversationId)}?${queryParams}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data || [];
      } else {
        console.error('Failed to get messages:', response.message);
        return [];
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      return [];
    }
  }

  async sendMessage(recipientId: number, message: string, conversationId?: number): Promise<any> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.CHAT.SEND_MESSAGE, {
        method: 'POST',
        body: JSON.stringify({
          recipient_id: recipientId,
          message: message,
          conversation_id: conversationId
        }),
      });

      if (response.success) {
        return response;
      } else {
        throw new Error(response.message || 'Failed to send message');
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      throw new Error(`API Error: ${error}`);
    }
  }

  async markMessageRead(conversationId: string): Promise<void> {
    try {
      await this.request<any>(`${API_ENDPOINTS.CHAT.MESSAGES(conversationId)}/read`, {
        method: 'PUT',
      });
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
    }
  }

  // File upload
  async uploadFile(file: any): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.UPLOAD}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        return result;
      } else {
        throw new Error(result.message || 'Failed to upload file');
      }
    } catch (error) {
      console.error('File upload failed:', error);
      console.trace();
      throw new Error(`Upload Error: ${error}`);
    }
  }

  // Status update methods
  async updateJobStatus(jobId: string, status: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'closed'): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.JOBS.UPDATE_STATUS(jobId), {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'Job status updated successfully'
        };
      } else {
        return {
          success: false,
          message: response.message || 'Failed to update job status'
        };
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      throw new Error(`API Error: ${error}`);
    }
  }

  async updateServiceStatus(serviceId: string, status: 'active' | 'inactive' | 'suspended' | 'archived'): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.SERVICES.UPDATE_STATUS(serviceId), {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'Service status updated successfully'
        };
      } else {
        return {
          success: false,
          message: response.message || 'Failed to update service status'
        };
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      throw new Error(`API Error: ${error}`);
    }
  }

  // Statistics endpoint
  async getStats(): Promise<{
    total_services: number;
    total_jobs: number;
    total_users: number;
    total_categories: number;
  }> {
    const response = await this.request<any>(API_ENDPOINTS.STATS.GET);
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
    const response = await this.request<any>(API_ENDPOINTS.AUTH.REFRESH, {
      method: 'POST',
    });
    if (response.success) {
      this.setToken(response.token);
      return { token: response.token };
    }
    throw new Error('Token refresh failed');
  }

  // Application methods
  async applyForJob(jobId: string, coverMessage: string, proposedPrice?: number): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.CREATE, {
        method: 'POST',
        body: JSON.stringify({
          job_id: jobId,
          cover_message: coverMessage,
          proposed_price: proposedPrice || 0
        }),
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'Application submitted successfully'
        };
      } else {
        return {
          success: false,
          message: response.message || 'Failed to submit application'
        };
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      throw new Error(`API Error: ${error}`);
    }
  }

  async getJobApplications(jobId: string): Promise<any[]> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.JOB_APPLICATIONS(jobId), {
        method: 'GET',
      });

      if (response.success) {
        return response.data || [];
      } else {
        console.error('Failed to get job applications:', response.message);
        return [];
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      return [];
    }
  }

  async getMyApplications(): Promise<any[]> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.MY_APPLICATIONS, {
        method: 'GET',
      });

      if (response.success) {
        return response.data || [];
      } else {
        console.error('Failed to get my applications:', response.message);
        return [];
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      return [];
    }
  }

  async updateApplicationStatus(applicationId: string, status: 'pending' | 'accepted' | 'rejected'): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.UPDATE_STATUS(applicationId), {
        method: 'PUT',
        body: JSON.stringify({
          status: status
        }),
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'Application status updated successfully'
        };
      } else {
        return {
          success: false,
          message: response.message || 'Failed to update application status'
        };
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      throw new Error(`API Error: ${error}`);
    }
  }

  // User banning methods
  async banUser(userId: string, reason?: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.USERS.BAN(userId), {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'User banned successfully'
        };
      } else {
        return {
          success: false,
          message: response.message || 'Failed to ban user'
        };
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      throw new Error(`API Error: ${error}`);
    }
  }

  async unbanUser(userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.USERS.UNBAN(userId), {
        method: 'POST',
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'User unbanned successfully'
        };
      } else {
        return {
          success: false,
          message: response.message || 'Failed to unban user'
        };
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      throw new Error(`API Error: ${error}`);
    }
  }

  async banUserFromJob(jobId: string, userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.JOB_BANNING.BAN_USER(jobId, userId), {
        method: 'POST',
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'User banned from job successfully'
        };
      } else {
        return {
          success: false,
          message: response.message || 'Failed to ban user from job'
        };
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      throw new Error(`API Error: ${error}`);
    }
  }

  async unbanUserFromJob(jobId: string, userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.JOB_BANNING.UNBAN_USER(jobId, userId), {
        method: 'POST',
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'User unbanned from job successfully'
        };
      } else {
        return {
          success: false,
          message: response.message || 'Failed to unban user from job'
        };
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      throw new Error(`API Error: ${error}`);
    }
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
