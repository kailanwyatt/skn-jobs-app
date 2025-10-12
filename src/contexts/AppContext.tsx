import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Island, UserPreference, User, Service, Job, Category } from '../types';
import { StorageService } from '../services/storage';
import { apiService } from '../services/apiService';

interface AppContextType {
  selectedIsland: Island;
  setSelectedIsland: (island: Island) => void;
  userPreference: UserPreference;
  setUserPreference: (preference: UserPreference) => void;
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
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [selectedIsland, setSelectedIslandState] = useState<Island>('both');
  const [userPreference, setUserPreferenceState] = useState<UserPreference>('looking');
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

  // Load preferences from storage on app start
  useEffect(() => {
    const loadPreferences = async () => {
      const islandPref = await StorageService.getIslandPreference();
      const userPref = await StorageService.getUserPreference();
      const userToken = await StorageService.getUserToken();
      const userData = await StorageService.getUserData();

      setSelectedIslandState(islandPref);
      setUserPreferenceState(userPref);
      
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

  const setUserPreference = async (preference: UserPreference) => {
    setUserPreferenceState(preference);
    await StorageService.setUserPreference(preference);
  };

  const value: AppContextType = {
    selectedIsland,
    setSelectedIsland,
    userPreference,
    setUserPreference,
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
    createJob,
    createService,
    updateUserProfile,
    updateJob,
    deleteJob,
    updateService,
    deleteService,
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
