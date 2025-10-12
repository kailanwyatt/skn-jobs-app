// API Configuration
export const API_CONFIG = {
  // Development
  DEVELOPMENT: {
    BASE_URL: 'http://127.0.0.1:10052/wp-json/skn-jobs/v1',
    JWT_AUTH_URL: 'http://127.0.0.1:10052/wp-json/jwt-auth/v1',
    TIMEOUT: 10000,
  },
  
  // Production (update when deploying)
  PRODUCTION: {
    BASE_URL: 'https://your-domain.com/wp-json/skn-jobs/v1',
    JWT_AUTH_URL: 'https://your-domain.com/wp-json/jwt-auth/v1',
    TIMEOUT: 15000,
  },
  
  // Current environment
  CURRENT: 'DEVELOPMENT', // Change to 'PRODUCTION' when deploying
};

// Get current API configuration
export const getCurrentApiConfig = () => {
  const currentEnv = API_CONFIG.CURRENT as 'DEVELOPMENT' | 'PRODUCTION';
  return API_CONFIG[currentEnv];
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    RESEND_OTP: '/auth/resend-otp',
    REQUEST_RESET: '/auth/request-reset',
    RESET_PASSWORD: '/auth/reset-password',
    LOGIN_OTP: '/auth/login-otp',
    ME: '/auth/me',
  },
  USERS: {
    LIST: '/users',
    DETAIL: (id: string) => `/users/${id}`,
    UPDATE: (id: string) => `/users/${id}`,
    BAN: (id: string) => `/users/${id}/ban`,
    UNBAN: (id: string) => `/users/${id}/unban`,
  },
  PROFILE: {
    GET: '/profile',
    UPDATE: '/profile',
    UPDATE_STATUS: '/user/status',
    CHANGE_PASSWORD: '/user/change-password',
    EXPORT_DATA: '/user/export-data',
    DELETE_ACCOUNT: '/user/delete-account',
  },
  NOTIFICATION_SETTINGS: {
    GET: '/user/notification-settings',
    UPDATE: '/user/notification-settings',
  },
  PRIVACY_SETTINGS: {
    GET: '/user/privacy-settings',
    UPDATE: '/user/privacy-settings',
  },
  STATS: {
    GET: '/stats',
  },
  SERVICES: {
    LIST: '/services',
    DETAIL: (id: string) => `/services/${id}`,
    CREATE: '/services',
    UPDATE: (id: string) => `/services/${id}`,
    DELETE: (id: string) => `/services/${id}`,
    UPDATE_STATUS: (id: string) => `/services/${id}/status`,
  },
  JOBS: {
    LIST: '/jobs',
    DETAIL: (id: string) => `/jobs/${id}`,
    CREATE: '/jobs',
    UPDATE: (id: string) => `/jobs/${id}`,
    DELETE: (id: string) => `/jobs/${id}`,
    UPDATE_STATUS: (id: string) => `/jobs/${id}/status`,
    BAN_USER: (jobId: string, userId: string) => `/jobs/${jobId}/ban-user/${userId}`,
    UNBAN_USER: (jobId: string, userId: string) => `/jobs/${jobId}/unban-user/${userId}`,
  },
  APPLICATIONS: {
    LIST: '/applications',
    CREATE: '/applications',
    JOB_APPLICATIONS: (jobId: string) => `/applications/job/${jobId}`,
    MY_APPLICATIONS: '/applications/my',
    UPDATE_STATUS: (applicationId: string) => `/applications/${applicationId}/status`,
    CHECK_USER_APPLICATION: (jobId: string) => `/applications/check/${jobId}`,
  },
  CATEGORIES: {
    LIST: '/categories',
    SERVICE: '/categories/services',
    JOB: '/categories/jobs',
  },
  SEARCH: '/search',
  CHAT: {
    CONVERSATIONS: '/chat/conversations',
    MESSAGES: (conversationId: string) => `/chat/conversations/${conversationId}/messages`,
    SEND_MESSAGE: '/chat/messages',
  },
  UPLOAD: '/upload',
  USERS: {
    BAN: (id: string) => `/users/${id}/ban`,
    UNBAN: (id: string) => `/users/${id}/unban`,
  },
  JOB_BANNING: {
    BAN_USER: (jobId: string, userId: string) => `/jobs/${jobId}/ban-user/${userId}`,
    UNBAN_USER: (jobId: string, userId: string) => `/jobs/${jobId}/unban-user/${userId}`,
  },
  // TODO: Implement notification endpoints in WordPress plugin
  // NOTIFICATIONS: {
  //   LIST: '/notifications',
  //   MARK_READ: (id: string) => `/notifications/${id}/read`,
  // },
};

export default API_CONFIG;
