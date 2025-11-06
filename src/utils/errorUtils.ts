/**
 * Error utility functions for user-friendly error messages
 */

export interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  code?: string;
  data?: any;
}

/**
 * Parse API error response to extract user-friendly message
 */
export function parseApiError(error: any): string {
  // Handle network errors
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return 'Unable to connect to the server. Please check your internet connection and try again.';
  }

  // Handle timeout errors
  if (error.name === 'AbortError' || error.message?.includes('timeout')) {
    return 'The request took too long. Please check your connection and try again.';
  }

  // Handle API error responses
  if (error.response) {
    const response = error.response as ApiErrorResponse;
    if (response.message) {
      return response.message;
    }
  }

  // Handle error objects with message property
  if (error.message) {
    const message = error.message;

    // Parse common HTTP status codes
    if (message.includes('401')) {
      return 'Your session has expired. Please log in again.';
    }
    if (message.includes('403')) {
      return 'You do not have permission to perform this action.';
    }
    if (message.includes('404')) {
      return 'The requested resource was not found.';
    }
    if (message.includes('500')) {
      return 'A server error occurred. Please try again later.';
    }
    if (message.includes('503')) {
      return 'The service is temporarily unavailable. Please try again later.';
    }

    // Return the message if it looks user-friendly
    if (!message.includes('API Error:') && !message.includes('Error:')) {
      return message;
    }
  }

  // Default fallback
  return 'An unexpected error occurred. Please try again.';
}

/**
 * Get actionable error message with recovery suggestions
 */
export function getActionableErrorMessage(error: any): {
  title: string;
  message: string;
  action?: string;
} {
  const message = parseApiError(error);

  // Network errors
  if (message.includes('connection') || message.includes('internet')) {
    return {
      title: 'Connection Problem',
      message,
      action: 'Check your internet connection',
    };
  }

  // Timeout errors
  if (message.includes('took too long') || message.includes('timeout')) {
    return {
      title: 'Request Timeout',
      message,
      action: 'Try again',
    };
  }

  // Authentication errors
  if (message.includes('expired') || message.includes('session')) {
    return {
      title: 'Session Expired',
      message,
      action: 'Log in again',
    };
  }

  // Permission errors
  if (message.includes('permission')) {
    return {
      title: 'Permission Denied',
      message,
    };
  }

  // Server errors
  if (message.includes('server error')) {
    return {
      title: 'Server Error',
      message,
      action: 'Try again later',
    };
  }

  // Generic errors
  return {
    title: 'Error',
    message,
    action: 'Try again',
  };
}

