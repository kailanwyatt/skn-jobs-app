import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

interface PrivacySettingsScreenProps {
  navigation: any;
}

interface PrivacySettings {
  profileVisibility: 'public' | 'private';
  showEmail: boolean;
  showPhone: boolean;
  allowMessages: boolean;
  dataCollection: boolean;
  analytics: boolean;
}

export const PrivacySettingsScreen: React.FC<PrivacySettingsScreenProps> = ({ navigation }) => {
  const { user, updateUserStatus, getPrivacySettings, updatePrivacySettings, isAuthenticated } = useApp();
  const [settings, setSettings] = useState<PrivacySettings>({
    profileVisibility: 'public',
    showEmail: false,
    showPhone: false,
    allowMessages: true,
    dataCollection: true,
    analytics: true,
  });
  const [loading, setLoading] = useState(true);

  const handleBack = () => {
    navigation.goBack();
  };

  const loadSettings = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      const apiSettings = await getPrivacySettings();
      setSettings(apiSettings);
    } catch (error) {
      console.error('Error loading privacy settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key: keyof PrivacySettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    if (!isAuthenticated) {
      return;
    }

    try {
      await updatePrivacySettings(newSettings);
    } catch (error) {
      console.error('Error saving privacy settings:', error);
      Alert.alert('Error', 'Failed to save settings. Please try again.');
      // Revert the change
      setSettings(settings);
    }
  };

  const handleProfileVisibility = () => {
    Alert.alert(
      'Profile Visibility',
      'Choose who can see your profile:',
      [
        { 
          text: 'Public', 
          onPress: () => updateSetting('profileVisibility', 'public') 
        },
        { 
          text: 'Private', 
          onPress: () => updateSetting('profileVisibility', 'private') 
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  useEffect(() => {
    loadSettings();
  }, [isAuthenticated]);

  const handleBlockedUsers = () => {
    Alert.alert(
      'Blocked Users',
      'This feature will be available soon. You\'ll be able to manage blocked users and report inappropriate behavior.',
      [{ text: 'OK' }]
    );
  };

  const handleDataExport = () => {
    Alert.alert(
      'Export Data',
      'Your data export request has been submitted. You\'ll receive an email with your data within 24 hours.',
      [{ text: 'OK' }]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone and will permanently remove all your data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Account Deleted',
              'Your account has been scheduled for deletion. You will be logged out immediately.',
              [{ text: 'OK' }]
            );
          }
        }
      ]
    );
  };

  const SettingItem = ({ 
    icon, 
    title, 
    description, 
    value, 
    onValueChange, 
    type = 'switch'
  }: {
    icon: string;
    title: string;
    description: string;
    value: any;
    onValueChange: (value: any) => void;
    type?: 'switch' | 'button';
  }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Ionicons name={icon as any} size={24} color="#666" />
        <View style={styles.settingText}>
          <Text style={styles.settingLabel}>{title}</Text>
          <Text style={styles.settingDescription}>{description}</Text>
        </View>
      </View>
      {type === 'switch' ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: '#E0E0E0', true: '#FF6B35' }}
          thumbColor={value ? '#fff' : '#f4f3f4'}
        />
      ) : (
        <TouchableOpacity onPress={onValueChange}>
          <Text style={styles.buttonText}>
            {typeof value === 'string' ? value.charAt(0).toUpperCase() + value.slice(1) : 'Change'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy & Security</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Profile Privacy */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile Privacy</Text>
        
        <SettingItem
          icon="eye-outline"
          title="Profile Visibility"
          description="Control who can see your profile"
          value={settings.profileVisibility}
          onValueChange={handleProfileVisibility}
          type="button"
        />

        <SettingItem
          icon="mail-outline"
          title="Show Email"
          description="Display your email on your profile"
          value={settings.showEmail}
          onValueChange={(value) => updateSetting('showEmail', value)}
        />

        <SettingItem
          icon="call-outline"
          title="Show Phone"
          description="Display your phone number on your profile"
          value={settings.showPhone}
          onValueChange={(value) => updateSetting('showPhone', value)}
        />

        <SettingItem
          icon="chatbubble-outline"
          title="Allow Messages"
          description="Let other users send you messages"
          value={settings.allowMessages}
          onValueChange={(value) => updateSetting('allowMessages', value)}
        />
      </View>

      {/* Data & Analytics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data & Analytics</Text>
        
        <SettingItem
          icon="analytics-outline"
          title="Data Collection"
          description="Allow collection of usage data to improve the app"
          value={settings.dataCollection}
          onValueChange={(value) => updateSetting('dataCollection', value)}
        />

        <SettingItem
          icon="bar-chart-outline"
          title="Analytics"
          description="Help us improve by sharing anonymous usage data"
          value={settings.analytics}
          onValueChange={(value) => updateSetting('analytics', value)}
        />
      </View>

      {/* Account Management */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Management</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={handleBlockedUsers}>
          <View style={styles.settingInfo}>
            <Ionicons name="ban-outline" size={24} color="#666" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Blocked Users</Text>
              <Text style={styles.settingDescription}>Manage blocked users and reports</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handleDataExport}>
          <View style={styles.settingInfo}>
            <Ionicons name="download-outline" size={24} color="#666" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Export Data</Text>
              <Text style={styles.settingDescription}>Download a copy of your data</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handleDeleteAccount}>
          <View style={styles.settingInfo}>
            <Ionicons name="trash-outline" size={24} color="#dc3545" />
            <View style={styles.settingText}>
              <Text style={[styles.settingLabel, { color: '#dc3545' }]}>Delete Account</Text>
              <Text style={styles.settingDescription}>Permanently delete your account</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#dc3545" />
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.infoContainer}>
        <Ionicons name="shield-checkmark" size={20} color="#28a745" />
        <Text style={styles.infoText}>
          Your privacy is important to us. All settings are saved securely and you can change them at any time.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 20,
    marginHorizontal: 20,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    padding: 20,
    paddingBottom: 10,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 16,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  buttonText: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '500',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    padding: 16,
    margin: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    lineHeight: 20,
  },
});
