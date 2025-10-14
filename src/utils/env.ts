import { getCurrentApiConfig } from '../config/api';

// Environment configuration - Hardcoded for production
export const ENV = {
  API_BASE_URL: 'https://sknjobs.com/wp-json/skn-jobs/v1',
  JWT_AUTH_URL: 'https://sknjobs.com/wp-json/jwt-auth/v1',
  APP_NAME: 'SKN Jobs',
  APP_VERSION: '1.0.0',
  IS_DEV: false,
  ENABLE_MOCK_DATA: false,
  ENABLE_DEV_BYPASS: false,
};