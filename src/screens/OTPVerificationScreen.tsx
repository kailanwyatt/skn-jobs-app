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
import { Ionicons } from '@expo/vector-icons';
import { otpService, SendOTPResult } from '../services/otpService';
import { useApp } from '../contexts/AppContext';

interface OTPVerificationScreenProps {
  navigation: any;
  route: {
    params: {
      phoneNumber: string;
      isRegistration: boolean;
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
  const { phoneNumber, isRegistration, userData } = route.params;
  const { register } = useApp();
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [error, setError] = useState('');
  
  const otpInputRef = useRef<TextInput>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Start countdown timer
    startCountdown();
    
    // Focus OTP input
    setTimeout(() => {
      otpInputRef.current?.focus();
    }, 500);

    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, []);

  const startCountdown = () => {
    setCountdown(60);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (countdownRef.current) {
            clearInterval(countdownRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVerifyOTP = async () => {
    if (!otpCode.trim() || otpCode.length !== 6) {
      setError('Please enter a valid 6-digit OTP code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await otpService.verifyOTP(phoneNumber, otpCode, sessionId);
      
      if (result.success) {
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
        } else {
          // Login with verified phone - user already exists
          Alert.alert(
            'Login Successful!',
            'Your phone number has been verified.',
            [{ text: 'OK', onPress: () => navigation.navigate('MainTabs') }]
          );
        }
      } else {
        setError(result.message);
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
      Alert.alert('Please wait', `You can resend OTP in ${countdown} seconds`);
      return;
    }

    setResendLoading(true);
    setError('');

    try {
      const result = await otpService.resendOTP(phoneNumber, sessionId);
      
      if (result.success) {
        setSessionId(result.sessionId);
        startCountdown();
        Alert.alert('OTP Sent', 'A new verification code has been sent to your phone.');
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      setError('Failed to resend OTP. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  const handleChangePhone = () => {
    navigation.goBack();
  };

  const formatDisplayPhone = otpService.formatPhoneNumber(phoneNumber);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          
          <View style={styles.headerContent}>
            <Text style={styles.title}>Verify Phone Number</Text>
            <Text style={styles.subtitle}>
              We sent a 6-digit code to
            </Text>
            <Text style={styles.phoneNumber}>{formatDisplayPhone}</Text>
          </View>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Enter Verification Code</Text>
            <TextInput
              ref={otpInputRef}
              style={styles.otpInput}
              placeholder="000000"
              value={otpCode}
              onChangeText={(text) => {
                setOtpCode(text.replace(/\D/g, '').slice(0, 6));
                setError('');
              }}
              keyboardType="numeric"
              maxLength={6}
              textAlign="center"
              autoFocus
            />
            {error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null}
          </View>

          <TouchableOpacity
            style={[styles.verifyButton, loading && styles.disabledButton]}
            onPress={handleVerifyOTP}
            disabled={loading || otpCode.length !== 6}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.verifyButtonText}>Verify Code</Text>
            )}
          </TouchableOpacity>

          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>Didn't receive the code?</Text>
            <TouchableOpacity
              style={styles.resendButton}
              onPress={handleResendOTP}
              disabled={resendLoading || countdown > 0}
            >
              {resendLoading ? (
                <ActivityIndicator color="#FF6B35" size="small" />
              ) : (
                <Text style={[
                  styles.resendButtonText,
                  countdown > 0 && styles.resendButtonDisabled
                ]}>
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.changePhoneButton}
            onPress={handleChangePhone}
          >
            <Text style={styles.changePhoneText}>Change Phone Number</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.infoItem}>
            <Ionicons name="shield-checkmark" size={20} color="#2E7D32" />
            <Text style={styles.infoText}>Your phone number is secure</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="time" size={20} color="#666" />
            <Text style={styles.infoText}>Code expires in 10 minutes</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginBottom: 40,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
    padding: 8,
  },
  headerContent: {
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  phoneNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E7D32',
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  otpInput: {
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    fontWeight: '600',
    backgroundColor: '#f9f9f9',
    letterSpacing: 8,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  verifyButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  resendText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  resendButton: {
    padding: 8,
  },
  resendButtonText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: '600',
  },
  resendButtonDisabled: {
    color: '#ccc',
  },
  changePhoneButton: {
    alignItems: 'center',
    padding: 8,
  },
  changePhoneText: {
    color: '#666',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  infoContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
  },
});
