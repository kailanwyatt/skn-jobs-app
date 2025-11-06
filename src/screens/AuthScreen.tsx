import React, { useState } from 'react';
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
  Modal,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { ENV } from '../utils/env';
import { otpService } from '../services/otpService';

interface AuthScreenProps {
  navigation: any;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ navigation }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loginMethod, setLoginMethod] = useState<'password' | 'phone'>('password');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const { login, register, requestPasswordReset, resetPasswordWithOTP } = useApp();

  const handleDirectLogin = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    setLoading(true);

    try {
      const result = await login(email.trim(), password);
      
      if (result.pendingApplication && result.pendingApplication.success) {
        Alert.alert('Success', result.pendingApplication.message, [
          { text: 'OK', onPress: () => navigation.navigate('MainTabs') }
        ]);
      } else {
        Alert.alert('Success', 'Login successful!', [
          { text: 'OK', onPress: () => navigation.navigate('MainTabs') }
        ]);
      }

    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'Login failed. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegistration = async () => {
    if (!phone.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }

    if (!otpService.validatePhoneNumber(phone)) {
      Alert.alert('Error', 'Please enter a valid phone number (e.g., 869-XXX-XXXX)');
      return;
    }

    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    if (!password.trim()) {
      Alert.alert('Error', 'Please enter a password');
      return;
    }

    setLoading(true);

    try {
      // Send OTP for phone verification during registration
      const normalizedPhone = otpService.normalizePhoneNumber(phone);
      const otpResult = await otpService.sendOTP(normalizedPhone);
      
      if (otpResult.success) {
        setOtpSent(true);
        
        // Navigate to OTP verification screen for registration
        navigation.navigate('OTPVerification', {
          phoneNumber: normalizedPhone,
          isRegistration: true,
          sessionId: otpResult.sessionId,
          userData: {
            name: name.trim(),
            email: email.trim(),
            password: password,
            location: 'both'
          }
        });
      } else {
        Alert.alert('Error', otpResult.message);
      }

    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('Error', 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordResetRequest = async () => {
    if (!phone.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }

    if (!otpService.validatePhoneNumber(phone)) {
      Alert.alert('Error', 'Please enter a valid phone number (e.g., 869-XXX-XXXX)');
      return;
    }

    if (!newPassword.trim()) {
      Alert.alert('Error', 'Please enter a new password');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      // Send OTP for password reset
      const normalizedPhone = otpService.normalizePhoneNumber(phone);
      const otpResult = await otpService.sendOTP(normalizedPhone);
      
      if (otpResult.success) {
        Alert.alert(
          'Password Reset Requested',
          'We have sent an access code to your phone number. Please check your messages.',
          [
            { text: 'OK', onPress: () => {
              // Navigate to OTP verification for password reset with new password
              navigation.navigate('OTPVerification', {
                phoneNumber: normalizedPhone,
                isPasswordReset: true,
                sessionId: otpResult.sessionId,
                newPassword: newPassword
              });
            }}
          ]
        );
      } else {
        Alert.alert('Error', otpResult.message);
      }

    } catch (error) {
      console.error('Password reset request error:', error);
      Alert.alert('Error', 'Failed to request password reset. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneLogin = async () => {
    if (!phone.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }

    if (!otpService.validatePhoneNumber(phone)) {
      Alert.alert('Error', 'Please enter a valid phone number (e.g., 869-XXX-XXXX)');
      return;
    }

    setLoading(true);

    try {
      // Send OTP for phone login
      const normalizedPhone = otpService.normalizePhoneNumber(phone);
      const otpResult = await otpService.sendOTP(normalizedPhone);
      
      if (otpResult.success) {
        Alert.alert(
          'Access Code Sent',
          'We have sent an access code to your phone number. Please check your messages.',
          [
            { text: 'OK', onPress: () => {
              // Navigate to OTP verification for login
              navigation.navigate('OTPVerification', {
                phoneNumber: normalizedPhone,
                isLogin: true,
                sessionId: otpResult.sessionId
              });
            }}
          ]
        );
      } else {
        Alert.alert('Error', otpResult.message);
      }

    } catch (error) {
      console.error('Phone login error:', error);
      Alert.alert('Error', 'Failed to send access code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Image 
            source={require('../../assets/skn-jobs-logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.subtitle}>
            {isLogin ? 'Welcome back!' : 'Join our community'}
          </Text>
        </View>

        <View style={styles.form}>
          {isLogin ? (
            <>
              {/* Login Method Toggle */}
              <View style={styles.loginMethodContainer}>
                <TouchableOpacity
                  style={[
                    styles.loginMethodButton,
                    loginMethod === 'password' && styles.loginMethodButtonActive
                  ]}
                  onPress={() => setLoginMethod('password')}
                >
                  <Text style={[
                    styles.loginMethodText,
                    loginMethod === 'password' && styles.loginMethodTextActive
                  ]}>
                    Email & Password
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.loginMethodButton,
                    loginMethod === 'phone' && styles.loginMethodButtonActive
                  ]}
                  onPress={() => setLoginMethod('phone')}
                >
                  <Text style={[
                    styles.loginMethodText,
                    loginMethod === 'phone' && styles.loginMethodTextActive
                  ]}>
                    Login with Phone
                  </Text>
                </TouchableOpacity>
              </View>

              {loginMethod === 'password' ? (
                <>
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Email Address</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your email"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Password</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your password"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                      autoCapitalize="none"
                    />
                  </View>

                  <TouchableOpacity
                    style={[styles.authButton, loading && styles.disabledButton]}
                    onPress={handleDirectLogin}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.authButtonText}>
                        {loading ? 'Logging in...' : 'Login'}
                      </Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.forgotPasswordButton}
                    onPress={() => setShowPasswordReset(true)}
                  >
                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Phone Number</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="869-XXX-XXXX"
                      value={phone}
                      onChangeText={setPhone}
                      keyboardType="phone-pad"
                      autoCapitalize="none"
                    />
                  </View>

                  <TouchableOpacity
                    style={[styles.authButton, loading && styles.disabledButton]}
                    onPress={handlePhoneLogin}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.authButtonText}>
                        {loading ? 'Sending...' : 'Send Access Code'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </>
              )}
            </>
          ) : (
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="869-XXX-XXXX"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email Address (optional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Create a password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                />
              </View>

              <TouchableOpacity
                style={[styles.authButton, loading && styles.disabledButton]}
                onPress={handleRegistration}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.authButtonText}>
                    {loading ? 'Please wait...' : 'Create Account'}
                  </Text>
                )}
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => setIsLogin(!isLogin)}
          >
            <Text style={styles.switchText}>
              {isLogin
                ? "Don't have an account? Register"
                : 'Already have an account? Login'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.navigate('MainTabs')}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>

        {/* Password Reset Modal */}
        <Modal
          visible={showPasswordReset}
          transparent
          animationType="slide"
          onRequestClose={() => setShowPasswordReset(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Reset Password</Text>
                <TouchableOpacity onPress={() => setShowPasswordReset(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.modalBody}>
                <Text style={styles.modalDescription}>
                  Enter your phone number and new password. We'll send an access code to verify your identity.
                </Text>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Phone Number</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="869-XXX-XXXX"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>New Password</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                    autoCapitalize="none"
                  />
                </View>

                <TouchableOpacity
                  style={[styles.authButton, loading && styles.disabledButton]}
                  onPress={handlePasswordResetRequest}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.authButtonText}>
                      {loading ? 'Sending...' : 'Send Access Code'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 200,
    height: 60,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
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
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  authButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  authButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  switchButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  switchText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '500',
  },
  cancelButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  cancelText: {
    color: '#666',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  forgotPasswordButton: {
    marginTop: 12,
    alignItems: 'center',
  },
  forgotPasswordText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  loginMethodContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  loginMethodButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  loginMethodButtonActive: {
    backgroundColor: '#2E7D32',
  },
  loginMethodText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  loginMethodTextActive: {
    color: '#fff',
  },
});
