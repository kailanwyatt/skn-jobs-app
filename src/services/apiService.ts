import { User, Service, Job, Category } from '../types';
import { getCurrentApiConfig, API_ENDPOINTS } from '../config/api';

class ApiService {
  private token: string | null = null;

  constructor() {
    console.log('ApiService constructor called');
  }

  // Get the current base URL dynamically
  private getBaseUrl(): string {
    const config = getCurrentApiConfig();
    console.log('Getting base URL dynamically:', config.BASE_URL);
    return config.BASE_URL;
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
    const baseUrl = this.getBaseUrl();
    const url = `${baseUrl}${endpoint}`;
    
    console.log('API Request URL construction:', {
      baseUrl: baseUrl,
      endpoint: endpoint,
      finalUrl: url
    });
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    };

    console.log('API Request:', {
      url,
      endpoint,
      method: options.method || 'GET',
      hasToken: !!this.token,
    });

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', {
          url,
          endpoint,
          method: options.method || 'GET',
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`API Error: ${response.status} - ${response.statusText} for ${endpoint}`);
      }

      const data = await response.json();
      console.log('API Response:', {
        endpoint,
        status: response.status,
        data,
      });
      return data;
    } catch (error) {
      console.error('API Request failed:', {
        url,
        endpoint,
        method: options.method || 'GET',
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  // Health check method
  async healthCheck(): Promise<{ success: boolean; message: string; endpoints?: any }> {
    try {
      console.log('Performing API health check...');
      console.log('Base URL:', this.getBaseUrl());
      console.log('Available endpoints:', API_ENDPOINTS);
      
      // Test a simple endpoint
      const response = await this.request<any>(API_ENDPOINTS.STATS.GET, {
        method: 'GET',
      });

      return {
        success: true,
        message: 'API is healthy',
        endpoints: API_ENDPOINTS,
      };
    } catch (error) {
      console.error('API Health Check failed:', error);
      return {
        success: false,
        message: `API Health Check failed: ${error}`,
        endpoints: API_ENDPOINTS,
      };
    }
  }

  // Test individual endpoint
  async testEndpoint(endpoint: string, method: string = 'GET'): Promise<{ success: boolean; message: string; status?: number }> {
    try {
      console.log(`Testing endpoint: ${endpoint} with method: ${method}`);
      const response = await this.request<any>(endpoint, {
        method: method as any,
      });

      return {
        success: true,
        message: `Endpoint ${endpoint} is working`,
        status: 200,
      };
    } catch (error) {
      console.error(`Endpoint ${endpoint} test failed:`, error);
      return {
        success: false,
        message: `Endpoint ${endpoint} failed: ${error}`,
        status: error instanceof Error && error.message.includes('404') ? 404 : 500,
      };
    }
  }

  // Authentication methods
  async login(email: string, password: string): Promise<{ token: string; user: User; pendingApplication: { success: boolean; message: string } | null }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.AUTH.LOGIN, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (response.success) {
        this.setToken(response.token);
        return {
          token: response.token,
          user: response.user,
          pendingApplication: response.pendingApplication || null,
        };
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login API Request failed:', error);
      throw new Error(`Login API Error: ${error}`);
    }
  }

  async register(userData: any): Promise<{ token: string; user: User; pendingApplication: { success: boolean; message: string } | null }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.AUTH.REGISTER, {
        method: 'POST',
        body: JSON.stringify(userData),
      });

      if (response.success) {
        this.setToken(response.token);
        return {
          token: response.token,
          user: response.user,
          pendingApplication: response.pendingApplication || null,
        };
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.AUTH.REQUEST_RESET, {
        method: 'POST',
        body: JSON.stringify({ email }),
      });

      return {
        success: response.success || false,
        message: response.message || 'Password reset request submitted',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async resetPasswordWithOTP(phone: string, otp: string, newPassword: string): Promise<{ success: boolean; token?: string; user?: User; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
        method: 'POST',
        body: JSON.stringify({ phone, otp, new_password: newPassword }),
      });

      if (response.success && response.token) {
        this.setToken(response.token);
      }

      return {
        success: response.success || false,
        token: response.token,
        user: response.user,
        message: response.message || 'Password reset completed',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async loginWithOTP(phone: string, otp: string, sessionId: string): Promise<{ success: boolean; token?: string; user?: User; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.AUTH.LOGIN_OTP, {
        method: 'POST',
        body: JSON.stringify({ phone, otp, session_id: sessionId }),
      });

      if (response.success && response.token) {
        this.setToken(response.token);
      }

      return {
        success: response.success || false,
        token: response.token,
        user: response.user,
        message: response.message || 'Login successful',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async logout(): Promise<{ success: boolean; message: string }> {
    try {
      // Clear the token locally first
      this.token = null;
      
      // Optionally call a logout endpoint if it exists
      try {
        const response = await this.request<any>(API_ENDPOINTS.AUTH.LOGOUT, {
          method: 'POST',
        });
        
        return {
          success: response.success || true,
          message: response.message || 'Logged out successfully',
        };
      } catch (endpointError) {
        // If logout endpoint doesn't exist or fails, that's okay
        // Logout is mainly a client-side operation
        console.log('Logout endpoint not available or failed, proceeding with local logout');
        return {
          success: true,
          message: 'Logged out successfully',
        };
      }
    } catch (error) {
      console.error('Logout failed:', error);
      // Even if logout fails, we should still clear the token
      this.token = null;
      throw new Error(`Logout Error: ${error}`);
    }
  }

  // Data fetching methods
  async getServices(categoryId?: string): Promise<Service[]> {
    try {
      const params = new URLSearchParams();
      if (categoryId) {
        params.append('category', categoryId);
      }

      const endpoint = params.toString() ? `${API_ENDPOINTS.SERVICES.LIST}?${params.toString()}` : API_ENDPOINTS.SERVICES.LIST;
      console.log('ApiService: getServices endpoint:', endpoint);
      
      const response = await this.request<any>(endpoint, {
        method: 'GET',
      });

      console.log('ApiService: getServices response:', response);

      if (response.success) {
        return response.data || [];
      } else {
        console.error('Failed to get services:', response.message);
        return [];
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      return [];
    }
  }

  async getJobs(categoryId?: string): Promise<Job[]> {
    try {
      const params = new URLSearchParams();
      if (categoryId) {
        params.append('category', categoryId);
      }

      const endpoint = params.toString() ? `${API_ENDPOINTS.JOBS.LIST}?${params.toString()}` : API_ENDPOINTS.JOBS.LIST;
      console.log('ApiService: getJobs endpoint:', endpoint);
      
      const response = await this.request<any>(endpoint, {
        method: 'GET',
      });

      console.log('ApiService: getJobs response:', response);

      if (response.success) {
        return response.data || [];
      } else {
        console.error('Failed to get jobs:', response.message);
        return [];
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      return [];
    }
  }

  async getUsers(): Promise<User[]> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.USERS.LIST, {
        method: 'GET',
      });

      if (response.success) {
        return response.data || [];
      } else {
        console.error('Failed to get users:', response.message);
        return [];
      }
    } catch (error) {
      console.error('API Request failed:', error);
      console.trace();
      return [];
    }
  }

  async getCategories(): Promise<Category[]> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.CATEGORIES.LIST, {
        method: 'GET',
      });

      if (response.success) {
        return response.data || [];
      } else {
        console.error('Failed to get categories:', response.message);
        return [];
      }
    } catch (error) {
      console.error('Get Categories API Request failed:', error);
      console.trace();
      return [];
    }
  }

  // Job and Service management
  async createJob(jobData: {
    title: string;
    description: string;
    budget: string | number;
    category?: string;
    location: string;
    budget_type?: string;
    deadline?: string;
    urgency?: string;
    images?: string[];
  }): Promise<{ success: boolean; job: Job; message: string }> {
    try {
      // Upload images first if they exist
      let uploadedImageUrls: string[] = [];
      if (jobData.images && jobData.images.length > 0) {
        uploadedImageUrls = await this.uploadImages(jobData.images);
      }

      // Transform the data to match WordPress API expectations
      const transformedData = {
        title: jobData.title,
        content: jobData.description, // API expects 'content', not 'description'
        budget: jobData.budget,
        category: jobData.category,
        location: jobData.location,
        budget_type: jobData.budget_type,
        deadline: jobData.deadline,
        urgency: jobData.urgency,
        images: uploadedImageUrls, // Use uploaded image URLs
      };

      const response = await this.request<any>(API_ENDPOINTS.JOBS.CREATE, {
        method: 'POST',
        body: JSON.stringify(transformedData),
      });

      if (response.success) {
        return {
          success: true,
          job: response.data,
          message: response.message || 'Job created successfully',
        };
      } else {
        throw new Error(response.message || 'Failed to create job');
      }
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async createService(serviceData: {
    title: string;
    description: string;
    price: string | number;
    category?: string;
    location: string;
    price_type?: string;
    images?: string[];
  }): Promise<{ success: boolean; service: Service; message: string }> {
    try {
      // Upload images first if they exist
      let uploadedImageUrls: string[] = [];
      if (serviceData.images && serviceData.images.length > 0) {
        uploadedImageUrls = await this.uploadImages(serviceData.images);
      }

      // Transform the data to match WordPress API expectations
      const transformedData = {
        title: serviceData.title,
        content: serviceData.description, // API expects 'content', not 'description'
        price: serviceData.price,
        category: serviceData.category,
        location: serviceData.location,
        price_type: serviceData.price_type,
        images: uploadedImageUrls, // Use uploaded image URLs
      };

      const response = await this.request<any>(API_ENDPOINTS.SERVICES.CREATE, {
        method: 'POST',
        body: JSON.stringify(transformedData),
      });

      if (response.success) {
        return {
          success: true,
          service: response.data,
          message: response.message || 'Service created successfully',
        };
      } else {
        throw new Error(response.message || 'Failed to create service');
      }
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async updateJob(jobId: string, jobData: any): Promise<{ success: boolean; job: Job; message: string }> {
    try {
      // Upload images first if they exist
      let uploadedImageUrls: string[] = [];
      if (jobData.images && jobData.images.length > 0) {
        uploadedImageUrls = await this.uploadImages(jobData.images);
      }

      // Transform the data to match WordPress API expectations
      const transformedData = {
        title: jobData.title,
        content: jobData.description, // API expects 'content', not 'description'
        budget: jobData.budget,
        category: jobData.category,
        location: jobData.location,
        budget_type: jobData.budget_type,
        deadline: jobData.deadline,
        urgency: jobData.urgency,
        images: uploadedImageUrls, // Use uploaded image URLs
      };

      const response = await this.request<any>(API_ENDPOINTS.JOBS.UPDATE(jobId), {
        method: 'PUT',
        body: JSON.stringify(transformedData),
      });

      if (response.success) {
        return {
          success: true,
          job: response.data,
          message: response.message || 'Job updated successfully',
        };
      } else {
        throw new Error(response.message || 'Failed to update job');
      }
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async deleteJob(jobId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.JOBS.DELETE(jobId), {
        method: 'DELETE',
      });

      return {
        success: response.success || false,
        message: response.message || 'Job deleted successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async updateService(serviceId: string, serviceData: any): Promise<{ success: boolean; service: Service; message: string }> {
    try {
      // Upload images first if they exist
      let uploadedImageUrls: string[] = [];
      if (serviceData.images && serviceData.images.length > 0) {
        uploadedImageUrls = await this.uploadImages(serviceData.images);
      }

      // Transform the data to match WordPress API expectations
      const transformedData = {
        title: serviceData.title,
        content: serviceData.description, // API expects 'content', not 'description'
        price: serviceData.price,
        category: serviceData.category,
        location: serviceData.location,
        price_type: serviceData.price_type,
        images: uploadedImageUrls, // Use uploaded image URLs
      };

      const response = await this.request<any>(API_ENDPOINTS.SERVICES.UPDATE(serviceId), {
        method: 'PUT',
        body: JSON.stringify(transformedData),
      });

      if (response.success) {
        return {
          success: true,
          service: response.data,
          message: response.message || 'Service updated successfully',
        };
      } else {
        throw new Error(response.message || 'Failed to update service');
      }
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async deleteService(serviceId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.SERVICES.DELETE(serviceId), {
        method: 'DELETE',
      });

      return {
        success: response.success || false,
        message: response.message || 'Service deleted successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  // User profile management
  async updateUserProfile(profileData: any): Promise<{ success: boolean; user: User; message: string }> {
    try {
      // Upload profile photo first if it exists
      let profilePhotoUrl: string | null = null;
      if (profileData.profile_photo) {
        const uploadedUrls = await this.uploadImages([profileData.profile_photo]);
        if (uploadedUrls.length > 0) {
          profilePhotoUrl = uploadedUrls[0];
        }
      }

      // Transform the data to include uploaded profile photo URL
      const transformedData = {
        ...profileData,
        profile_photo: profilePhotoUrl,
      };

      const response = await this.request<any>(API_ENDPOINTS.PROFILE.UPDATE, {
        method: 'PUT',
        body: JSON.stringify(transformedData),
      });

      if (response.success) {
        return {
          success: true,
          user: response.data,
          message: response.message || 'Profile updated successfully',
        };
      } else {
        throw new Error(response.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async updateUserStatus(status: 'active' | 'inactive'): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.PROFILE.UPDATE_STATUS, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      return {
        success: response.success || false,
        message: response.message || 'Status updated successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  // Application management
  async applyForJob(jobId: string, applicationData: any): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.CREATE, {
        method: 'POST',
        body: JSON.stringify({
          job_id: jobId,
          ...applicationData,
        }),
      });

      return {
        success: response.success || false,
        message: response.message || 'Application submitted successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async getJobApplications(jobId: string): Promise<any[]> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.JOB_APPLICATIONS(jobId), {
        method: 'GET',
      });

      return response.data || [];
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async getMyApplications(): Promise<any[]> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.MY_APPLICATIONS, {
        method: 'GET',
      });

      return response.data || [];
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async checkUserApplication(jobId: string): Promise<{ has_applied: boolean; application?: any }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.CHECK_USER_APPLICATION(jobId), {
        method: 'GET',
      });

      return {
        has_applied: response.has_applied || false,
        application: response.application || null,
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  // User banning
  async banUser(userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.USERS.BAN(userId), {
        method: 'POST',
      });

      return {
        success: response.success || false,
        message: response.message || 'User banned successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async unbanUser(userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.USERS.UNBAN(userId), {
        method: 'POST',
      });

      return {
        success: response.success || false,
        message: response.message || 'User unbanned successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async banUserFromJob(jobId: string, userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.JOBS.BAN_USER(jobId, userId), {
        method: 'POST',
      });

      return {
        success: response.success || false,
        message: response.message || 'User banned from job successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async unbanUserFromJob(jobId: string, userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.JOBS.UNBAN_USER(jobId, userId), {
        method: 'POST',
      });

      return {
        success: response.success || false,
        message: response.message || 'User unbanned from job successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  // Chat methods
  async getConversations(): Promise<any[]> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.CHAT.CONVERSATIONS, {
        method: 'GET',
      });

      return response.data || [];
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async getMessages(conversationId: string): Promise<any[]> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.CHAT.MESSAGES(conversationId), {
        method: 'GET',
      });

      return response.data || [];
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async sendMessage(recipientId: string, message: string, conversationId?: string): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      const body: any = {
        recipient_id: recipientId,
        message: message,
      };

      if (conversationId) {
        body.conversation_id = conversationId;
      }

      const response = await this.request<any>(API_ENDPOINTS.CHAT.SEND_MESSAGE, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      return {
        success: response.success || false,
        message: response.message || 'Message sent successfully',
        data: response.data,
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  // Notification Settings API
  async getNotificationSettings(): Promise<any> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.NOTIFICATION_SETTINGS.GET, {
        method: 'GET',
      });
      return response.data || {};
    } catch (error) {
      console.error('Get Notification Settings API Request failed:', error);
      throw new Error(`Get Notification Settings API Error: ${error}`);
    }
  }

  async updateNotificationSettings(settings: any): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.NOTIFICATION_SETTINGS.UPDATE, {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      return {
        success: response.success || false,
        message: response.message || 'Settings updated successfully',
      };
    } catch (error) {
      console.error('Update Notification Settings API Request failed:', error);
      throw new Error(`Update Notification Settings API Error: ${error}`);
    }
  }

  // Privacy Settings API
  async getPrivacySettings(): Promise<any> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.PRIVACY_SETTINGS.GET, {
        method: 'GET',
      });
      return response.data || {};
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async updatePrivacySettings(settings: any): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.PRIVACY_SETTINGS.UPDATE, {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      return {
        success: response.success || false,
        message: response.message || 'Settings updated successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  // Account Management API
  async changePassword(currentPassword: string, newPassword: string, confirmPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.PROFILE.CHANGE_PASSWORD, {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });
      return {
        success: response.success || false,
        message: response.message || 'Password changed successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async exportUserData(): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.PROFILE.EXPORT_DATA, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      return {
        success: response.success || false,
        message: response.message || 'Data export request submitted',
        data: response.data,
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async deleteUserAccount(confirmation: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.PROFILE.DELETE_ACCOUNT, {
        method: 'POST',
        body: JSON.stringify({
          confirmation: confirmation,
        }),
      });
      return {
        success: response.success || false,
        message: response.message || 'Account deleted successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  // Missing API methods that AppContext expects
  async updateApplicationStatus(applicationId: string, status: 'pending' | 'accepted' | 'rejected'): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.UPDATE_STATUS(applicationId), {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      return {
        success: response.success || false,
        message: response.message || 'Application status updated successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async withdrawApplication(applicationId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.APPLICATIONS.WITHDRAW(applicationId), {
        method: 'DELETE',
      });
      return {
        success: response.success || false,
        message: response.message || 'Application withdrawn successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  /**
   * Upload multiple images to WordPress media library
   */
  async uploadImages(imageUris: string[]): Promise<string[]> {
    const uploadedUrls: string[] = [];
    
    for (const imageUri of imageUris) {
      try {
        const uploadedUrl = await this.uploadSingleImage(imageUri);
        if (uploadedUrl) {
          uploadedUrls.push(uploadedUrl);
        }
      } catch (error) {
        console.error('Failed to upload image:', imageUri, error);
        // Continue with other images even if one fails
      }
    }
    
    return uploadedUrls;
  }

  /**
   * Test upload endpoint (for debugging)
   */
  async testUpload(imageUri: string): Promise<any> {
    try {
      const formData = new FormData();
      
      const file = {
        uri: imageUri,
        type: 'image/jpeg',
        name: `test_image_${Date.now()}.jpg`,
      } as any;
      
      console.log('Testing upload with file:', file);
      formData.append('file', file);
      
      const response = await fetch(`${this.getBaseUrl()}/upload-test`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
        body: formData,
      });

      const data = await response.json();
      console.log('Test upload response:', data);
      return data;
    } catch (error) {
      console.error('Test upload failed:', error);
      throw error;
    }
  }

  /**
   * Upload a single image to WordPress media library
   */
  async uploadSingleImage(imageUri: string): Promise<string | null> {
    try {
      // Create FormData for file upload
      const formData = new FormData();
      
      // Detect file type and extension from URI
      const fileExtension = this.getFileExtension(imageUri);
      const mimeType = this.getMimeType(fileExtension);
      
      console.log('Image upload debug:', {
        originalUri: imageUri,
        detectedExtension: fileExtension,
        detectedMimeType: mimeType
      });
      
      // For React Native, we need to create a file object
      const file = {
        uri: imageUri,
        type: mimeType,
        name: `image_${Date.now()}.${fileExtension}`,
      } as any;
      
      console.log('Uploading file:', file);
      
      // Try different approaches for FormData
      try {
        formData.append('file', file);
      } catch (error) {
        console.log('FormData append failed, trying alternative approach:', error);
        // Alternative approach for React Native
        formData.append('file', {
          uri: imageUri,
          type: mimeType,
          name: `image_${Date.now()}.${fileExtension}`,
        });
      }
      
      const response = await fetch(`${this.getBaseUrl()}${API_ENDPOINTS.UPLOAD}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          // Don't set Content-Type - let fetch handle it automatically for FormData
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Upload response error:', response.status, errorText);
        throw new Error(`Upload failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('Upload response data:', data);
      
      if (data.success && data.data && data.data.url) {
        return data.data.url;
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Image upload failed:', error);
      return null;
    }
  }

  async uploadFile(file: any): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(`${this.getBaseUrl()}${API_ENDPOINTS.UPLOAD}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: data.success || false,
        message: data.message || 'File uploaded successfully',
        data: data.data,
      };
    } catch (error) {
      console.error('File upload failed:', error);
      throw new Error(`Upload Error: ${error}`);
    }
  }

  async updateJobStatus(jobId: string, status: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'closed'): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.JOBS.UPDATE_STATUS(jobId), {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      return {
        success: response.success || false,
        message: response.message || 'Job status updated successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  async updateServiceStatus(serviceId: string, status: 'active' | 'inactive' | 'suspended' | 'archived'): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>(API_ENDPOINTS.SERVICES.UPDATE_STATUS(serviceId), {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      return {
        success: response.success || false,
        message: response.message || 'Service status updated successfully',
      };
    } catch (error) {
      console.error('API Request failed:', error);
      throw new Error(`API Error: ${error}`);
    }
  }

  /**
   * Test upload function for debugging
   */
  async testUpload(imageUri: string): Promise<any> {
    try {
      console.log('Testing upload with URI:', imageUri);
      
      const fileExtension = this.getFileExtension(imageUri);
      const mimeType = this.getMimeType(fileExtension);
      
      console.log('Test upload debug:', {
        originalUri: imageUri,
        detectedExtension: fileExtension,
        detectedMimeType: mimeType
      });
      
      const formData = new FormData();
      const file = {
        uri: imageUri,
        type: mimeType,
        name: `test_image_${Date.now()}.${fileExtension}`,
      } as any;
      
      formData.append('file', file);
      
      const response = await fetch(`${this.getBaseUrl()}${API_ENDPOINTS.UPLOAD}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
        body: formData,
      });

      const responseText = await response.text();
      console.log('Test upload response status:', response.status);
      console.log('Test upload response text:', responseText);
      
      return {
        status: response.status,
        response: responseText,
        fileInfo: file
      };
    } catch (error) {
      console.error('Test upload error:', error);
      return { error: error.message };
    }
  }

  /**
   * Get file extension from URI
   */
  private getFileExtension(uri: string): string {
    // Extract extension from URI
    const match = uri.match(/\.([a-zA-Z0-9]+)(\?|$)/);
    if (match) {
      return match[1].toLowerCase();
    }
    
    // For React Native ImagePicker, try to detect from URI path
    if (uri.includes('ImagePicker')) {
      // If it's from ImagePicker and no extension, default to jpg
      return 'jpg';
    }
    
    // Check if it's a data URI
    if (uri.startsWith('data:')) {
      const mimeMatch = uri.match(/data:image\/([a-zA-Z0-9]+);/);
      if (mimeMatch) {
        const mimeType = mimeMatch[1].toLowerCase();
        // Convert MIME type to extension
        const mimeToExt: { [key: string]: string } = {
          'jpeg': 'jpg',
          'jpg': 'jpg',
          'png': 'png',
          'gif': 'gif',
          'webp': 'webp',
          'heic': 'heic',
          'heif': 'heif',
          'bmp': 'bmp',
          'tiff': 'tiff',
        };
        return mimeToExt[mimeType] || 'jpg';
      }
    }
    
    // Default to jpg if no extension found
    return 'jpg';
  }

  /**
   * Get MIME type from file extension
   */
  private getMimeType(extension: string): string {
    const mimeTypes: { [key: string]: string } = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'webp': 'image/webp',
      'heic': 'image/heic',
      'heif': 'image/heif',
      'bmp': 'image/bmp',
      'tiff': 'image/tiff',
      'svg': 'image/svg+xml',
    };
    
    return mimeTypes[extension] || 'image/jpeg';
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
