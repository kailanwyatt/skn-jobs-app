import { getCurrentApiConfig } from '../config/api';

// Environment configuration
export const ENV = {
  API_BASE_URL: process.env.API_BASE_URL || getCurrentApiConfig().BASE_URL,
  JWT_AUTH_URL: process.env.JWT_AUTH_URL || getCurrentApiConfig().JWT_AUTH_URL,
  APP_NAME: process.env.APP_NAME || 'SKN Jobs',
  APP_VERSION: process.env.APP_VERSION || '1.0.0',
};