import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Island, User, Service, Job, Category } from '../types';
import { StorageService } from '../services/storage';
import { apiService } from '../services/apiService';
import { otpService } from '../services/otpService';

interface AppContextType {
  selectedIsland: Island;
  setSelectedIsland: (island: Island) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (authenticated: boolean) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  
  // API data states
  services: Service[];
  jobs: Job[];
  users: User[];
  categories: Category[];
  
  // Loading states
  loading: {
    services: boolean;
    jobs: boolean;
    users: boolean;
    categories: boolean;
  };
  
  // API methods
  refreshServices: () => Promise<void>;
  refreshJobs: () => Promise<void>;
  refreshUsers: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; message: string }>;
  resetPasswordWithOTP: (phone: string, otp: string, newPassword: string) => Promise<{ success: boolean; token?: string; user?: User; message: string }>;
  loginWithOTP: (phone: string, otp: string, sessionId: string) => Promise<{ success: boolean; token?: string; user?: User; message: string }>;
  createJob: (jobData: {
    title: string;
    description: string;
    budget: number;
    category?: string;
    location: string;
    budget_type?: string;
    deadline?: string;
    urgency?: string;
    images?: string[];
  }) => Promise<{ success: boolean; job: Job; message: string }>;
  createService: (serviceData: {
    title: string;
    description: string;
    price: number;
    category?: string;
    location: string;
    price_type?: string;
    images?: string[];
  }) => Promise<{ success: boolean; service: Service; message: string }>;
  updateUserProfile: (profileData: {
    display_name?: string;
    email?: string;
    phone?: string;
    bio?: string;
  }) => Promise<void>;
  updateJob: (jobId: string, jobData: any) => Promise<{ success: boolean; job: Job; message: string }>;
  deleteJob: (jobId: string) => Promise<{ success: boolean; message: string }>;
  updateService: (serviceId: string, serviceData: any) => Promise<{ success: boolean; service: Service; message: string }>;
  deleteService: (serviceId: string) => Promise<{ success: boolean; message: string }>;
  
  // Application methods
  applyForJob: (jobId: string, coverMessage: string, proposedPrice?: number) => Promise<{ success: boolean; message: string }>;
  getJobApplications: (jobId: string) => Promise<any[]>;
  getMyApplications: () => Promise<any[]>;
  updateApplicationStatus: (applicationId: string, status: 'pending' | 'accepted' | 'rejected') => Promise<{ success: boolean; message: string }>;
  
  // File upload
  uploadFile: (file: any) => Promise<any>;
  
  // Status management
  updateJobStatus: (jobId: string, status: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'closed') => Promise<{ success: boolean; message: string }>;
  updateServiceStatus: (serviceId: string, status: 'active' | 'inactive' | 'suspended' | 'archived') => Promise<{ success: boolean; message: string }>;
  
  // User banning methods
  banUser: (userId: string, reason?: string) => Promise<{ success: boolean; message: string }>;
  unbanUser: (userId: string) => Promise<{ success: boolean; message: string }>;
  banUserFromJob: (jobId: string, userId: string) => Promise<{ success: boolean; message: string }>;
  unbanUserFromJob: (jobId: string, userId: string) => Promise<{ success: boolean; message: string }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [selectedIsland, setSelectedIslandState] = useState<Island>('both');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  
  // API data states
  const [services, setServices] = useState<Service[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Loading states
  const [loading, setLoading] = useState({
    services: false,
    jobs: false,
    users: false,
    categories: false,
  });

  // API methods
  const refreshServices = async () => {
    setLoading(prev => ({ ...prev, services: true }));
    try {
      const data = await apiService.getServices({ 
        location: selectedIsland === 'both' ? undefined : selectedIsland,
        per_page: 50,
      });
      setServices(data);
    } catch (error) {
      console.error('Failed to fetch services:', error);
      setServices([]);
    } finally {
      setLoading(prev => ({ ...prev, services: false }));
    }
  };

  const refreshJobs = async () => {
    setLoading(prev => ({ ...prev, jobs: true }));
    try {
      const data = await apiService.getJobs({ 
        location: selectedIsland === 'both' ? undefined : selectedIsland,
        per_page: 50,
      });
      setJobs(data);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
      setJobs([]);
    } finally {
      setLoading(prev => ({ ...prev, jobs: false }));
    }
  };

  const refreshUsers = async () => {
    setLoading(prev => ({ ...prev, users: true }));
    try {
      const data = await apiService.getUsers({ 
        location: selectedIsland === 'both' ? undefined : selectedIsland,
        per_page: 50,
      });
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setUsers([]);
    } finally {
      setLoading(prev => ({ ...prev, users: false }));
    }
  };

  const refreshCategories = async () => {
    setLoading(prev => ({ ...prev, categories: true }));
    try {
      const data = await apiService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      setCategories([]);
    } finally {
      setLoading(prev => ({ ...prev, categories: false }));
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await apiService.login(email, password);
      apiService.setToken(response.token);
      setUser(response.user);
      setIsAuthenticated(true);
      await StorageService.setUserToken(response.token);
      await StorageService.setUserData(response.user);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const register = async (userData: any) => {
    try {
      const response = await apiService.register(userData);
      apiService.setToken(response.token);
      setUser(response.user);
      setIsAuthenticated(true);
      await StorageService.setUserToken(response.token);
      await StorageService.setUserData(response.user);
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  const requestPasswordReset = async (email: string) => {
    try {
      const result = await apiService.requestPasswordReset(email);
      return result;
    } catch (error) {
      console.error('Password reset request failed:', error);
      throw error;
    }
  };

  const resetPasswordWithOTP = async (phone: string, otp: string, newPassword: string) => {
    try {
      const result = await apiService.resetPasswordWithOTP(phone, otp, newPassword);
      if (result.success && result.token && result.user) {
        apiService.setToken(result.token);
        setUser(result.user);
        setIsAuthenticated(true);
        await StorageService.setUserToken(result.token);
        await StorageService.setUserData(result.user);
      }
      return result;
    } catch (error) {
      console.error('Password reset failed:', error);
      throw error;
    }
  };

  const loginWithOTP = async (phone: string, otp: string, sessionId: string) => {
    try {
      const result = await otpService.verifyOTP(phone, otp, sessionId);
      if (result.success && result.token && result.user) {
        apiService.setToken(result.token);
        setUser(result.user);
        setIsAuthenticated(true);
        await StorageService.setUserToken(result.token);
        await StorageService.setUserData(result.user);
      }
      return result;
    } catch (error) {
      console.error('OTP login failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
      apiService.setToken('');
      setUser(null);
      setIsAuthenticated(false);
      await StorageService.removeUserToken();
      await StorageService.removeUserData();
    } catch (error) {
      console.error('Logout failed:', error);
      // Still clear local state even if API call fails
      apiService.setToken('');
      setUser(null);
      setIsAuthenticated(false);
      await StorageService.removeUserToken();
      await StorageService.removeUserData();
    }
  };

  const createJob = async (jobData: {
    title: string;
    description: string;
    budget: number;
    category?: string;
    location: string;
    budget_type?: string;
    deadline?: string;
    urgency?: string;
    images?: string[];
  }) => {
    try {
      console.log('AppContext createJob - isAuthenticated:', isAuthenticated);
      console.log('AppContext createJob - user:', user);
      console.log('AppContext createJob - jobData:', jobData);
      
      const result = await apiService.createJob(jobData);
      // Refresh jobs list to include the new job
      await refreshJobs();
      return result;
    } catch (error) {
      console.error('Job creation failed:', error);
      throw error;
    }
  };

  const createService = async (serviceData: {
    title: string;
    description: string;
    price: number;
    category?: string;
    location: string;
    price_type?: string;
    images?: string[];
  }) => {
    try {
      const result = await apiService.createService(serviceData);
      // Refresh services list to include the new service
      await refreshServices();
      return result;
    } catch (error) {
      console.error('Service creation failed:', error);
      throw error;
    }
  };

  const updateUserProfile = async (profileData: {
    display_name?: string;
    email?: string;
    phone?: string;
    bio?: string;
  }) => {
    try {
      await apiService.updateUserProfile(profileData);
      // Update the user state with the new data
      setUser(prev => prev ? { ...prev, ...profileData } : null);
    } catch (error) {
      console.error('Profile update failed:', error);
      throw error;
    }
  };

  const updateJob = async (jobId: string, jobData: any) => {
    try {
      const result = await apiService.updateJob(jobId, jobData);
      // Refresh jobs list to reflect the update
      await refreshJobs();
      return result;
    } catch (error) {
      console.error('Job update failed:', error);
      throw error;
    }
  };

  const deleteJob = async (jobId: string) => {
    try {
      const result = await apiService.deleteJob(jobId);
      // Refresh jobs list to reflect the deletion
      await refreshJobs();
      return result;
    } catch (error) {
      console.error('Job deletion failed:', error);
      throw error;
    }
  };

  const updateService = async (serviceId: string, serviceData: any) => {
    try {
      const result = await apiService.updateService(serviceId, serviceData);
      // Refresh services list to reflect the update
      await refreshServices();
      return result;
    } catch (error) {
      console.error('Service update failed:', error);
      throw error;
    }
  };

  const deleteService = async (serviceId: string) => {
    try {
      const result = await apiService.deleteService(serviceId);
      // Refresh services list to reflect the deletion
      await refreshServices();
      return result;
    } catch (error) {
      console.error('Service deletion failed:', error);
      throw error;
    }
  };

  // Application methods
  const applyForJob = async (jobId: string, coverMessage: string, proposedPrice?: number) => {
    try {
      const result = await apiService.applyForJob(jobId, coverMessage, proposedPrice);
      return result;
    } catch (error) {
      console.error('Job application failed:', error);
      throw error;
    }
  };

  const getJobApplications = async (jobId: string) => {
    try {
      const applications = await apiService.getJobApplications(jobId);
      return applications;
    } catch (error) {
      console.error('Failed to fetch job applications:', error);
      throw error;
    }
  };

  const getMyApplications = async () => {
    try {
      const applications = await apiService.getMyApplications();
      return applications;
    } catch (error) {
      console.error('Failed to fetch my applications:', error);
      throw error;
    }
  };

  const updateApplicationStatus = async (applicationId: string, status: 'pending' | 'accepted' | 'rejected') => {
    try {
      const result = await apiService.updateApplicationStatus(applicationId, status);
      return result;
    } catch (error) {
      console.error('Application status update failed:', error);
      throw error;
    }
  };

  const uploadFile = async (file: any) => {
    try {
      const result = await apiService.uploadFile(file);
      return result;
    } catch (error) {
      console.error('File upload failed:', error);
      throw error;
    }
  };

  const updateJobStatus = async (jobId: string, status: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'closed') => {
    try {
      const result = await apiService.updateJobStatus(jobId, status);
      return result;
    } catch (error) {
      console.error('Job status update failed:', error);
      throw error;
    }
  };

  const updateServiceStatus = async (serviceId: string, status: 'active' | 'inactive' | 'suspended' | 'archived') => {
    try {
      const result = await apiService.updateServiceStatus(serviceId, status);
      return result;
    } catch (error) {
      console.error('Service status update failed:', error);
      throw error;
    }
  };

  // User banning methods
  const banUser = async (userId: string, reason?: string) => {
    try {
      const result = await apiService.banUser(userId, reason);
      return result;
    } catch (error) {
      console.error('User ban failed:', error);
      throw error;
    }
  };

  const unbanUser = async (userId: string) => {
    try {
      const result = await apiService.unbanUser(userId);
      return result;
    } catch (error) {
      console.error('User unban failed:', error);
      throw error;
    }
  };

  const banUserFromJob = async (jobId: string, userId: string) => {
    try {
      const result = await apiService.banUserFromJob(jobId, userId);
      return result;
    } catch (error) {
      console.error('Job user ban failed:', error);
      throw error;
    }
  };

  const unbanUserFromJob = async (jobId: string, userId: string) => {
    try {
      const result = await apiService.unbanUserFromJob(jobId, userId);
      return result;
    } catch (error) {
      console.error('Job user unban failed:', error);
      throw error;
    }
  };

  // Load preferences from storage on app start
  useEffect(() => {
    const loadPreferences = async () => {
      const islandPref = await StorageService.getIslandPreference();
      const userToken = await StorageService.getUserToken();
      const userData = await StorageService.getUserData();

      setSelectedIslandState(islandPref);
      
      if (userToken && userData) {
        apiService.setToken(userToken);
        setIsAuthenticated(true);
      setUser(userData);
      }
    };

    loadPreferences();
  }, []);

  // Load initial data (public data available to all users)
  useEffect(() => {
    refreshServices();
    refreshJobs();
    refreshUsers();
    refreshCategories();
  }, [selectedIsland]);

  // Load user-specific data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      // Additional user-specific data loading can go here
      console.log('User authenticated, loading user-specific data');
    }
  }, [isAuthenticated]);

  const setSelectedIsland = async (island: Island) => {
    setSelectedIslandState(island);
    await StorageService.setIslandPreference(island);
  };

  const value: AppContextType = {
    selectedIsland,
    setSelectedIsland,
    isAuthenticated,
    setIsAuthenticated,
    user,
    setUser,
    
    // API data states
    services,
    jobs,
    users,
    categories,
    
    // Loading states
    loading,
    
    // API methods
    refreshServices,
    refreshJobs,
    refreshUsers,
    refreshCategories,
    login,
    register,
    logout,
    requestPasswordReset,
    resetPasswordWithOTP,
    loginWithOTP,
    createJob,
    createService,
    updateUserProfile,
    updateJob,
    deleteJob,
    updateService,
    deleteService,
    applyForJob,
    getJobApplications,
    getMyApplications,
    updateApplicationStatus,
    uploadFile,
    updateJobStatus,
    updateServiceStatus,
    banUser,
    unbanUser,
    banUserFromJob,
    unbanUserFromJob,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
