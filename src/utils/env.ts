import { getCurrentApiConfig } from '../config/api';

// Environment configuration - Centralized from .env file
export const ENV = {
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || 'http://127.0.0.1:10052/wp-json/skn-jobs/v1',
  JWT_AUTH_URL: process.env.EXPO_PUBLIC_JWT_AUTH_URL || process.env.JWT_AUTH_URL || 'http://127.0.0.1:10052/wp-json/jwt-auth/v1',
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME || process.env.APP_NAME || 'SKN Jobs',
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION || process.env.APP_VERSION || '1.0.0',
  IS_DEV: process.env.EXPO_PUBLIC_IS_DEV === 'true' || process.env.IS_DEV === 'true' || true,
  ENABLE_MOCK_DATA: process.env.EXPO_PUBLIC_ENABLE_MOCK_DATA === 'true' || process.env.ENABLE_MOCK_DATA === 'true' || false,
  ENABLE_DEV_BYPASS: process.env.EXPO_PUBLIC_ENABLE_DEV_BYPASS === 'true' || process.env.ENABLE_DEV_BYPASS === 'true' || false,
};

// Debug logging
console.log('Environment variables loaded:', {
  EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
  EXPO_PUBLIC_JWT_AUTH_URL: process.env.EXPO_PUBLIC_JWT_AUTH_URL,
  EXPO_PUBLIC_APP_NAME: process.env.EXPO_PUBLIC_APP_NAME,
  EXPO_PUBLIC_APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION,
  EXPO_PUBLIC_IS_DEV: process.env.EXPO_PUBLIC_IS_DEV,
  EXPO_PUBLIC_ENABLE_MOCK_DATA: process.env.EXPO_PUBLIC_ENABLE_MOCK_DATA,
  EXPO_PUBLIC_ENABLE_DEV_BYPASS: process.env.EXPO_PUBLIC_ENABLE_DEV_BYPASS,
  // Fallback values from process.env (without EXPO_PUBLIC_ prefix)
  API_BASE_URL: process.env.API_BASE_URL,
  JWT_AUTH_URL: process.env.JWT_AUTH_URL,
  APP_NAME: process.env.APP_NAME,
  APP_VERSION: process.env.APP_VERSION,
  IS_DEV: process.env.IS_DEV,
  ENABLE_MOCK_DATA: process.env.ENABLE_MOCK_DATA,
  ENABLE_DEV_BYPASS: process.env.ENABLE_DEV_BYPASS,
  // Final resolved values
  final_API_BASE_URL: ENV.API_BASE_URL,
  final_JWT_AUTH_URL: ENV.JWT_AUTH_URL,
  final_APP_NAME: ENV.APP_NAME,
  final_APP_VERSION: ENV.APP_VERSION,
  final_IS_DEV: ENV.IS_DEV,
  final_ENABLE_MOCK_DATA: ENV.ENABLE_MOCK_DATA,
  final_ENABLE_DEV_BYPASS: ENV.ENABLE_DEV_BYPASS,
});