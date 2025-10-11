// API Configuration
export const API_CONFIG = {
  // Development
  DEVELOPMENT: {
    BASE_URL: 'http://127.0.0.1:10052/wp-json/skn-jobs/v1',
    TIMEOUT: 10000,
  },
  
  // Production (update when deploying)
  PRODUCTION: {
    BASE_URL: 'https://your-domain.com/wp-json/skn-jobs/v1',
    TIMEOUT: 15000,
  },
  
  // Current environment
  CURRENT: 'DEVELOPMENT', // Change to 'PRODUCTION' when deploying
};

// Get current API configuration
export const getCurrentApiConfig = () => {
  return API_CONFIG[API_CONFIG.CURRENT];
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
  },
  USERS: {
    LIST: '/users',
    DETAIL: (id: string) => `/users/${id}`,
    UPDATE: (id: string) => `/users/${id}`,
  },
  SERVICES: {
    LIST: '/services',
    DETAIL: (id: string) => `/services/${id}`,
    CREATE: '/services',
    UPDATE: (id: string) => `/services/${id}`,
    DELETE: (id: string) => `/services/${id}`,
  },
  JOBS: {
    LIST: '/jobs',
    DETAIL: (id: string) => `/jobs/${id}`,
    CREATE: '/jobs',
    UPDATE: (id: string) => `/jobs/${id}`,
    DELETE: (id: string) => `/jobs/${id}`,
  },
  CATEGORIES: {
    LIST: '/categories',
    SERVICE: '/categories/service',
    JOB: '/categories/job',
  },
  SEARCH: '/search',
  CHAT: {
    CONVERSATIONS: '/chat/conversations',
    MESSAGES: (conversationId: string) => `/chat/conversations/${conversationId}/messages`,
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: (id: string) => `/notifications/${id}/read`,
  },
};

export default API_CONFIG;
