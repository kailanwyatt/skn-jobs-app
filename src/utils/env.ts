import { getCurrentApiConfig } from '../config/api';

// Environment configuration
export const ENV = {
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL || getCurrentApiConfig().BASE_URL,
  JWT_AUTH_URL: process.env.EXPO_PUBLIC_JWT_AUTH_URL || getCurrentApiConfig().JWT_AUTH_URL,
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME || 'SKN Jobs',
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
};

// Debug logging
console.log('Environment variables loaded:', {
  EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
  EXPO_PUBLIC_JWT_AUTH_URL: process.env.EXPO_PUBLIC_JWT_AUTH_URL,
  final_API_BASE_URL: ENV.API_BASE_URL,
  final_JWT_AUTH_URL: ENV.JWT_AUTH_URL,
});