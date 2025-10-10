import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Island, UserPreference } from '../types';
import { StorageService } from '../services/storage';

interface AppContextType {
  selectedIsland: Island;
  setSelectedIsland: (island: Island) => void;
  userPreference: UserPreference;
  setUserPreference: (preference: UserPreference) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (authenticated: boolean) => void;
  user: any;
  setUser: (user: any) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [selectedIsland, setSelectedIslandState] = useState<Island>('both');
  const [userPreference, setUserPreferenceState] = useState<UserPreference>('looking');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Load preferences from storage on app start
  useEffect(() => {
    const loadPreferences = async () => {
      const islandPref = await StorageService.getIslandPreference();
      const userPref = await StorageService.getUserPreference();
      const userToken = await StorageService.getUserToken();
      const userData = await StorageService.getUserData();

      setSelectedIslandState(islandPref);
      setUserPreferenceState(userPref);
      setIsAuthenticated(!!userToken);
      setUser(userData);
    };

    loadPreferences();
  }, []);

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
