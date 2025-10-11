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
