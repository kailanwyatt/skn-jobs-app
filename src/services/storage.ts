import AsyncStorage from '@react-native-async-storage/async-storage';
import { Island } from '../types';

const STORAGE_KEYS = {
  ISLAND_PREFERENCE: 'island_preference',
  USER_TOKEN: 'user_token',
  USER_DATA: 'user_data',
  REFRESH_TOKEN: 'refresh_token',
} as const;

export const StorageService = {
  // Island preference
  async getIslandPreference(): Promise<Island> {
    try {
      const preference = await AsyncStorage.getItem(STORAGE_KEYS.ISLAND_PREFERENCE);
      return (preference as Island) || 'both';
    } catch (error) {
      if (__DEV__) {
        console.error('Error getting island preference:', error);
      }
      return 'both';
    }
  },

  async setIslandPreference(island: Island): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ISLAND_PREFERENCE, island);
    } catch (error) {
      if (__DEV__) {
        console.error('Error setting island preference:', error);
      }
    }
  },


  // User authentication
  async getUserToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.USER_TOKEN);
    } catch (error) {
      if (__DEV__) {
        console.error('Error getting user token:', error);
      }
      return null;
    }
  },

  async setUserToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_TOKEN, token);
    } catch (error) {
      if (__DEV__) {
        console.error('Error setting user token:', error);
      }
    }
  },

  async getUserData(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      if (__DEV__) {
        console.error('Error getting user data:', error);
      }
      return null;
    }
  },

  async setUserData(userData: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
    } catch (error) {
      if (__DEV__) {
        console.error('Error setting user data:', error);
      }
    }
  },

  async removeUserToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_TOKEN);
    } catch (error) {
      if (__DEV__) {
        console.error('Error removing user token:', error);
      }
    }
  },

  async removeUserData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
    } catch (error) {
      if (__DEV__) {
        console.error('Error removing user data:', error);
      }
    }
  },

  // Refresh token (optional - for token refresh functionality)
  async getRefreshToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      if (__DEV__) {
        console.error('Error getting refresh token:', error);
      }
      return null;
    }
  },

  async setRefreshToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
    } catch (error) {
      if (__DEV__) {
        console.error('Error setting refresh token:', error);
      }
    }
  },

  async removeRefreshToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      if (__DEV__) {
        console.error('Error removing refresh token:', error);
      }
    }
  },

  async clearUserData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER_TOKEN,
        STORAGE_KEYS.USER_DATA,
      ]);
    } catch (error) {
      if (__DEV__) {
        console.error('Error clearing user data:', error);
      }
    }
  },

  // Clear all preferences
  async clearAllPreferences(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.ISLAND_PREFERENCE);
    } catch (error) {
      if (__DEV__) {
        console.error('Error clearing preferences:', error);
      }
    }
  }
};
