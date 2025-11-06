import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../contexts/AppContext';
import { StorageService } from '../services/storage';
import { formatDateWithFallback } from '../utils/dateUtils';

// Utility function to decode HTML entities
const decodeHtmlEntities = (text: string): string => {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
};

interface ProfileScreenProps {
  navigation: any;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, logout, isAuthenticated, banUser, unbanUser, updateUserStatus } = useApp();

  // Show login prompt if user is not authenticated
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loginPrompt}>
          <Text style={styles.loginPromptTitle}>Welcome to SKN Jobs</Text>
          <Text style={styles.loginPromptText}>
            Sign in to access your profile, manage your jobs and services, and connect with the community.
          </Text>
          <TouchableOpacity 
            style={styles.loginButton} 
            onPress={() => navigation.navigate('Auth')}
          >
            <Text style={styles.loginButtonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.navigate('MainTabs');
          },
        },
      ]
    );
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile');
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
  };

  const handleMyJobs = () => {
    navigation.navigate('MyJobs');
  };

  const handleMyServices = () => {
    navigation.navigate('MyServices');
  };

  const handleMyApplications = () => {
    navigation.navigate('MyApplications');
  };

  const handleBanUser = async (userId: string, userName: string) => {
    Alert.alert(
      'Ban User',
      `Are you sure you want to ban ${userName}? This will prevent them from applying to any jobs.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Ban',
          style: 'destructive',
          onPress: async () => {
            try {
              await banUser(userId, 'Banned from job application');
              Alert.alert('Success', 'User banned successfully');
            } catch (error) {
              console.error('Error banning user:', error);
              Alert.alert('Error', 'Failed to ban user');
            }
          }
        }
      ]
    );
  };

  const handleUnbanUser = async (userId: string, userName: string) => {
    Alert.alert(
      'Unban User',
      `Are you sure you want to unban ${userName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unban',
          onPress: async () => {
            try {
              await unbanUser(userId);
              Alert.alert('Success', 'User unbanned successfully');
            } catch (error) {
              console.error('Error unbanning user:', error);
              Alert.alert('Error', 'Failed to unban user');
            }
          }
        }
      ]
    );
  };

  const handleMessages = () => {
    navigation.navigate('Messages');
  };

  const handleAccountDeactivation = async () => {
    const isCurrentlyActive = user?.account_status !== 'inactive';
    const action = isCurrentlyActive ? 'deactivate' : 'reactivate';
    const actionText = isCurrentlyActive ? 'Deactivate' : 'Reactivate';
    
    Alert.alert(
      `${actionText} Account`,
      isCurrentlyActive 
        ? 'Are you sure you want to deactivate your account? This will hide all your services and job requests from other users. You can reactivate it anytime.'
        : 'Are you sure you want to reactivate your account? This will make your services and job requests visible to other users again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: actionText,
          style: isCurrentlyActive ? 'destructive' : 'default',
          onPress: async () => {
            try {
              const newStatus = isCurrentlyActive ? 'inactive' : 'active';
              const result = await updateUserStatus(newStatus);
              if (result.success) {
                Alert.alert(
                  'Success', 
                  isCurrentlyActive 
                    ? 'Your account has been deactivated. Your services and jobs are now hidden from other users.'
                    : 'Your account has been reactivated. Your services and jobs are now visible to other users.'
                );
              } else {
                Alert.alert('Error', result.message || 'Failed to update account status');
              }
            } catch (error) {
              console.error('Error updating account status:', error);
              Alert.alert('Error', 'Failed to update account status');
            }
          }
        }
      ]
    );
  };


  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>User not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollContainer}>
        {/* Profile Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Image 
              source={{ uri: user.avatar_url || 'https://via.placeholder.com/100' }} 
              style={styles.profileImage} 
            />
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{decodeHtmlEntities(String(user.display_name || user?.name || user.first_name || 'User'))}</Text>
              {/* Account Status Indicator */}
              <View style={[
                styles.statusBadge,
                { backgroundColor: user.account_status === 'inactive' ? '#ffc107' : '#28a745' }
              ]}>
                <Text style={[
                  styles.statusText,
                  { color: user.account_status === 'inactive' ? '#856404' : '#155724' }
                ]}>
                  {user.account_status === 'inactive' ? 'Account Deactivated' : 'Account Active'}
                </Text>
              </View>
            </View>
          </View>
        </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{user.total_jobs || 0}</Text>
          <Text style={styles.statLabel}>Jobs</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {formatDateWithFallback(user.registered_date)}
          </Text>
          <Text style={styles.statLabel}>Joined</Text>
        </View>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        <TouchableOpacity style={styles.menuItem} onPress={handleMyJobs}>
          <Text style={styles.menuIcon}>📋</Text>
          <Text style={styles.menuText}>My Jobs</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={handleMyServices}>
          <Text style={styles.menuIcon}>🔧</Text>
          <Text style={styles.menuText}>My Services</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={handleMyApplications}>
          <Text style={styles.menuIcon}>📝</Text>
          <Text style={styles.menuText}>My Applications</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={handleMessages}>
          <Text style={styles.menuIcon}>💬</Text>
          <Text style={styles.menuText}>Messages</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={handleEditProfile}>
          <Text style={styles.menuIcon}>✏️</Text>
          <Text style={styles.menuText}>Edit Profile</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={handleSettings}>
          <Text style={styles.menuIcon}>⚙️</Text>
          <Text style={styles.menuText}>Settings</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        {/* Admin Actions */}
        {user.roles && user.roles.includes('administrator') && (
          <>
            <TouchableOpacity style={styles.menuItem} onPress={() => handleBanUser('1', 'Test User')}>
              <Text style={styles.menuIcon}>🚫</Text>
              <Text style={styles.menuText}>Ban User</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={() => handleUnbanUser('1', 'Test User')}>
              <Text style={styles.menuIcon}>✅</Text>
              <Text style={styles.menuText}>Unban User</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Account Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={[
            styles.deactivationButton,
            { backgroundColor: user.account_status === 'inactive' ? '#28a745' : '#dc3545' }
          ]} 
          onPress={handleAccountDeactivation}
        >
          <Text style={styles.deactivationButtonText}>
            {user.account_status === 'inactive' ? 'Reactivate Account' : 'Deactivate Account'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flex: 1,
  },
  header: {
    backgroundColor: '#2E7D32',
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
    borderWidth: 3,
    borderColor: '#fff',
  },
  userInfo: {
    flex: 1,
    alignItems: 'flex-end',
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'right',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  menuContainer: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 16,
    width: 24,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  menuArrow: {
    fontSize: 20,
    color: '#ccc',
    fontWeight: 'bold',
  },
  actionsContainer: {
    padding: 16,
  },
  deactivationButton: {
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  deactivationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#ff4444',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
  },
  loginPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loginPromptTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  loginPromptText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  loginButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
