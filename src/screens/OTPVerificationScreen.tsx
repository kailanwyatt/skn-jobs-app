import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { otpService, SendOTPResult } from '../services/otpService';
import { useApp } from '../contexts/AppContext';

interface OTPVerificationScreenProps {
  navigation: any;
  route: {
    params: {
      phoneNumber: string;
      isRegistration?: boolean;
      isPasswordReset?: boolean;
      isLogin?: boolean;
      email?: string;
      newPassword?: string;
      sessionId?: string;
      userData?: {
        name: string;
        email: string;
        password: string;
        location: string;
      };
    };
  };
}

export const OTPVerificationScreen: React.FC<OTPVerificationScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { phoneNumber, isRegistration, isPasswordReset, isLogin, email, newPassword, sessionId: initialSessionId, userData } = route.params;
  const { register, resetPasswordWithOTP, loginWithOTP } = useApp();
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [sessionId, setSessionId] = useState<string | undefined>(initialSessionId);
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const inputRefs = useRef<TextInput[]>([]);

  useEffect(() => {
    if (initialSessionId) {
      setSessionId(initialSessionId);
      setOtpSent(true);
      startCountdown();
    }
  }, [initialSessionId]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const startCountdown = () => {
    setCountdown(60);
  };

  const handleVerifyOTP = async () => {
    if (!otpCode.trim() || otpCode.length !== 6) {
      setError('Please enter a valid 6-digit access code');
      return;
    }

    if (isPasswordReset) {
      if (!newPassword || !newPassword.trim()) {
        setError('New password is required');
        return;
      }
      if (newPassword.length < 6) {
        setError('Password must be at least 6 characters long');
        return;
      }
    }

    setLoading(true);
    setError('');

    try {
      if (isPasswordReset) {
        // Handle password reset with access code
        const result = await resetPasswordWithOTP(phoneNumber, otpCode, newPassword!);
        
        if (result.success) {
          Alert.alert(
            'Password Reset Successful',
            'Your password has been reset and you are now logged in.',
            [
              { text: 'OK', onPress: () => {
                // Check if user came from a submission and complete it
                navigation.navigate('MainTabs');
              }}
            ]
          );
        } else {
          setError(result.message);
        }
      } else {
        // Handle registration verification
        if (!sessionId) {
          setError('Session expired. Please request a new access code.');
          return;
        }
        
        if (isRegistration && userData) {
          // Complete registration with verified phone
          const registrationData = {
            ...userData,
            phone: phoneNumber,
            phone_verified: true
          };
          
          try {
            // Call registration API with verified phone
            await register(registrationData);
            
            Alert.alert(
              'Registration Successful!',
              'Your phone number has been verified and account created.',
              [{ text: 'OK', onPress: () => navigation.navigate('MainTabs') }]
            );
          } catch (registrationError) {
            console.error('Registration failed:', registrationError);
            setError('Registration failed. Please try again.');
          }
        } else if (isLogin) {
          // Phone-based login - user already exists
          const result = await loginWithOTP(phoneNumber, otpCode, sessionId);
          if (result.success) {
            Alert.alert(
              'Login Successful!',
              'Your phone number has been verified.',
              [{ text: 'OK', onPress: () => navigation.navigate('MainTabs') }]
            );
          } else {
            setError(result.message);
          }
        } else {
          // Login with verified phone - user already exists
          const result = await loginWithOTP(phoneNumber, otpCode, sessionId);
          if (result.success) {
            Alert.alert(
              'Login Successful!',
              'Your phone number has been verified.',
              [{ text: 'OK', onPress: () => navigation.navigate('MainTabs') }]
            );
          } else {
            setError(result.message);
          }
        }
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) {
      Alert.alert('Please wait', `You can resend access code in ${countdown} seconds`);
      return;
    }

    setResendLoading(true);
    setError('');

    try {
      const result = await otpService.sendOTP(phoneNumber);
      if (result.success) {
        setSessionId(result.sessionId);
        setOtpSent(true);
        startCountdown();
        Alert.alert('Success', 'Access code sent successfully');
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      setError('Failed to resend access code. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  const handleChangePhone = () => {
    navigation.navigate('Auth');
  };

  const getHeaderTitle = () => {
    if (isPasswordReset) return 'Reset Password';
    if (isRegistration) return 'Verify Phone';
    if (isLogin) return 'Login with Phone';
    return 'Verify Phone';
  };

  const getHeaderSubtitle = () => {
    if (isPasswordReset) return 'Enter the access code sent to your phone to reset your password';
    if (isRegistration) return 'We sent a verification code to your phone number';
    if (isLogin) return 'Enter the access code sent to your phone to login';
    return 'We sent a verification code to your phone number';
  };

  const getVerifyButtonText = () => {
    if (isPasswordReset) return 'Reset Password';
    if (isRegistration) return 'Create Account';
    if (isLogin) return 'Login';
    return 'Verify';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.navigate('Auth')}
            >
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Content */}
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Ionicons 
                name={isPasswordReset ? "key-outline" : "phone-portrait-outline"} 
                size={48} 
                color="#2E7D32" 
              />
            </View>

            <Text style={styles.title}>{getHeaderTitle()}</Text>
            <Text style={styles.subtitle}>{getHeaderSubtitle()}</Text>

            <Text style={styles.phoneNumber}>{phoneNumber}</Text>

            {/* Access Code Input */}
            <View style={styles.otpContainer}>
              <TextInput
                style={styles.otpInput}
                placeholder="Enter access code"
                value={otpCode}
                onChangeText={setOtpCode}
                keyboardType="numeric"
                maxLength={6}
                autoFocus
                ref={(ref) => {
                  if (ref) inputRefs.current[0] = ref;
                }}
              />
            </View>

            {/* Error Message */}
            {error ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Verify Button */}
            <TouchableOpacity
              style={[styles.verifyButton, loading && styles.verifyButtonDisabled]}
              onPress={handleVerifyOTP}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.verifyButtonText}>{getVerifyButtonText()}</Text>
              )}
            </TouchableOpacity>

            {/* Resend Access Code */}
            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Didn't receive the code? </Text>
              <TouchableOpacity
                onPress={handleResendOTP}
                disabled={resendLoading || countdown > 0}
              >
                {resendLoading ? (
                  <ActivityIndicator size="small" color="#2E7D32" />
                ) : (
                  <Text style={[
                    styles.resendButton,
                    (countdown > 0) && styles.resendButtonDisabled
                  ]}>
                    {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Access Code'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Change Phone Number */}
            <TouchableOpacity
              style={styles.changePhoneButton}
              onPress={handleChangePhone}
            >
              <Text style={styles.changePhoneText}>Change Phone Number</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
    marginTop: 10,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f8f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  phoneNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 32,
  },
  otpContainer: {
    marginBottom: 24,
  },
  otpInput: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    width: 200,
    backgroundColor: '#fff',
  },
  errorContainer: {
    marginBottom: 16,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 14,
    textAlign: 'center',
  },
  verifyButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  verifyButtonDisabled: {
    backgroundColor: '#ccc',
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  resendText: {
    fontSize: 14,
    color: '#666',
  },
  resendButton: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '600',
  },
  resendButtonDisabled: {
    color: '#ccc',
  },
  changePhoneButton: {
    padding: 12,
  },
  changePhoneText: {
    fontSize: 14,
    color: '#666',
    textDecorationLine: 'underline',
  },
});