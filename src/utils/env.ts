// Environment configuration
export const ENV = {
  IS_DEV: false,
  ENABLE_MOCK_DATA: process.env.ENABLE_MOCK_DATA === 'true' || true,
  ENABLE_DEV_BYPASS: process.env.ENABLE_DEV_BYPASS === 'true' || true,
  API_BASE_URL: process.env.API_BASE_URL || 'https://your-wordpress-site.com/wp-json/skn/v1',
  JWT_AUTH_URL: process.env.JWT_AUTH_URL || 'https://your-wordpress-site.com/wp-json/jwt-auth/v1',
  APP_NAME: process.env.APP_NAME || 'SKN Jobs',
  APP_VERSION: process.env.APP_VERSION || '1.0.0',
};
// process.env.IS_DEV === 'true' || true, // Default to true for development