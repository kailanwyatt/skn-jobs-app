import { apiService } from './apiService';

export interface OTPVerificationResult {
  success: boolean;
  message: string;
  token?: string;
  user?: any;
}

export interface SendOTPResult {
  success: boolean;
  message: string;
  sessionId?: string;
}

class OTPService {
  private static instance: OTPService;

  public static getInstance(): OTPService {
    if (!OTPService.instance) {
      OTPService.instance = new OTPService();
    }
    return OTPService.instance;
  }

  /**
   * Send OTP to phone number
   */
  async sendOTP(phoneNumber: string): Promise<SendOTPResult> {
    try {
      console.log('OTPService: Sending OTP to', phoneNumber);
      
      const response = await apiService.request<any>('/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({ phone: phoneNumber }),
      });

      if (response.success) {
        console.log('OTPService: OTP sent successfully');
        return {
          success: true,
          message: response.message || 'OTP sent successfully',
          sessionId: response.session_id
        };
      } else {
        console.error('OTPService: Failed to send OTP:', response.message);
        return {
          success: false,
          message: response.message || 'Failed to send OTP'
        };
      }
    } catch (error) {
      console.error('OTPService: Error sending OTP:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.'
      };
    }
  }

  /**
   * Verify OTP code
   */
  async verifyOTP(phoneNumber: string, otpCode: string, sessionId?: string): Promise<OTPVerificationResult> {
    try {
      console.log('OTPService: Verifying OTP for', phoneNumber);
      
      const response = await apiService.request<any>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ 
          phone: phoneNumber, 
          otp: otpCode,
          session_id: sessionId 
        }),
      });

      if (response.success) {
        console.log('OTPService: OTP verified successfully');
        return {
          success: true,
          message: response.message || 'Phone number verified successfully',
          token: response.token,
          user: response.user
        };
      } else {
        console.error('OTPService: OTP verification failed:', response.message);
        return {
          success: false,
          message: response.message || 'Invalid OTP code'
        };
      }
    } catch (error) {
      console.error('OTPService: Error verifying OTP:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.'
      };
    }
  }

  /**
   * Resend OTP code
   */
  async resendOTP(phoneNumber: string, sessionId?: string): Promise<SendOTPResult> {
    try {
      console.log('OTPService: Resending OTP to', phoneNumber);
      
      const response = await apiService.request<any>('/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ 
          phone: phoneNumber,
          session_id: sessionId 
        }),
      });

      if (response.success) {
        console.log('OTPService: OTP resent successfully');
        return {
          success: true,
          message: response.message || 'OTP resent successfully',
          sessionId: response.session_id
        };
      } else {
        console.error('OTPService: Failed to resend OTP:', response.message);
        return {
          success: false,
          message: response.message || 'Failed to resend OTP'
        };
      }
    } catch (error) {
      console.error('OTPService: Error resending OTP:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.'
      };
    }
  }

  /**
   * Format phone number for display
   */
  formatPhoneNumber(phone: string): string {
    // Remove all non-digits
    const digits = phone.replace(/\D/g, '');
    
    // Format as +1-869-XXX-XXXX for St. Kitts/Nevis
    if (digits.length === 11 && digits.startsWith('1')) {
      return `+${digits.slice(0, 1)}-${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
    } else if (digits.length === 10) {
      return `+1-869-${digits.slice(0, 3)}-${digits.slice(3)}`;
    }
    
    return phone;
  }

  /**
   * Validate phone number format
   */
  validatePhoneNumber(phone: string): boolean {
    const digits = phone.replace(/\D/g, '');
    // Accept 10 digits (869-XXX-XXXX) or 11 digits (1-869-XXX-XXXX)
    return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'));
  }

  /**
   * Normalize phone number for API calls
   */
  normalizePhoneNumber(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    
    if (digits.length === 10) {
      return `+1${digits}`;
    } else if (digits.length === 11 && digits.startsWith('1')) {
      return `+${digits}`;
    }
    
    return phone;
  }
}

export const otpService = OTPService.getInstance();
