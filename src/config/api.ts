// API Configuration - Centralized from .env file
export const API_CONFIG = {
  BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || 'http://127.0.0.1:10052/wp-json/skn-jobs/v1',
  JWT_AUTH_URL: process.env.EXPO_PUBLIC_JWT_AUTH_URL || process.env.JWT_AUTH_URL || 'http://127.0.0.1:10052/wp-json/jwt-auth/v1',
  TIMEOUT: 10000,
  IS_DEV: process.env.EXPO_PUBLIC_IS_DEV === 'true' || process.env.IS_DEV === 'true' || true,
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME || process.env.APP_NAME || 'SKN Jobs',
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION || process.env.APP_VERSION || '1.0.0',
  ENABLE_MOCK_DATA: process.env.EXPO_PUBLIC_ENABLE_MOCK_DATA === 'true' || process.env.ENABLE_MOCK_DATA === 'true' || false,
  ENABLE_DEV_BYPASS: process.env.EXPO_PUBLIC_ENABLE_DEV_BYPASS === 'true' || process.env.ENABLE_DEV_BYPASS === 'true' || false,
};

// Get current API configuration
export const getCurrentApiConfig = () => {
  return API_CONFIG;
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    RESEND_OTP: '/auth/resend-otp',
    REQUEST_RESET: '/auth/request-reset',
    RESET_PASSWORD: '/auth/reset-password',
    LOGIN_OTP: '/auth/login-otp',
    ME: '/auth/me',
  },
  USERS: {
    LIST: '/workers',
    DETAIL: (id: string) => `/workers/${id}`,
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
  DATA_TIMESTAMPS: {
    GET: '/data-timestamps',
  },
  CHECK_NEW_DATA: {
    GET: '/check-new-data',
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
