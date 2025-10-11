import AsyncStorage from '@react-native-async-storage/async-storage';
import { Island, UserPreference } from '../types';

const STORAGE_KEYS = {
  ISLAND_PREFERENCE: 'island_preference',
  USER_PREFERENCE: 'user_preference',
  USER_TOKEN: 'user_token',
  USER_DATA: 'user_data',
} as const;

export const StorageService = {
  // Island preference
  async getIslandPreference(): Promise<Island> {
    try {
      const preference = await AsyncStorage.getItem(STORAGE_KEYS.ISLAND_PREFERENCE);
      return (preference as Island) || 'both';
    } catch (error) {
      console.error('Error getting island preference:', error);
      return 'both';
    }
  },

  async setIslandPreference(island: Island): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ISLAND_PREFERENCE, island);
    } catch (error) {
      console.error('Error setting island preference:', error);
    }
  },

  // User preference (looking/offering)
  async getUserPreference(): Promise<UserPreference> {
    try {
      const preference = await AsyncStorage.getItem(STORAGE_KEYS.USER_PREFERENCE);
      return (preference as UserPreference) || 'looking';
    } catch (error) {
      console.error('Error getting user preference:', error);
      return 'looking';
    }
  },

  async setUserPreference(preference: UserPreference): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PREFERENCE, preference);
    } catch (error) {
      console.error('Error setting user preference:', error);
    }
  },

  // User authentication
  async getUserToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.USER_TOKEN);
    } catch (error) {
      console.error('Error getting user token:', error);
      return null;
    }
  },

  async setUserToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_TOKEN, token);
    } catch (error) {
      console.error('Error setting user token:', error);
    }
  },

  async getUserData(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  },

  async setUserData(userData: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
    } catch (error) {
      console.error('Error setting user data:', error);
    }
  },

  async removeUserToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_TOKEN);
    } catch (error) {
      console.error('Error removing user token:', error);
    }
  },

  async removeUserData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
    } catch (error) {
      console.error('Error removing user data:', error);
    }
  },

  async clearUserData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER_TOKEN,
        STORAGE_KEYS.USER_DATA,
      ]);
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  },

  // Clear all preferences
  async clearAllPreferences(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.ISLAND_PREFERENCE,
        STORAGE_KEYS.USER_PREFERENCE,
      ]);
    } catch (error) {
      console.error('Error clearing preferences:', error);
    }
  }
};
