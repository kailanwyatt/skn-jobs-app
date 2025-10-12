import React from 'react';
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

interface SettingsScreenProps {
  navigation: any;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const { userPreference, setUserPreference, selectedIsland, setSelectedIsland } = useApp();

  const handleBack = () => {
    navigation.goBack();
  };

  const handlePreferenceChange = () => {
    const newPreference = userPreference === 'looking' ? 'offering' : 'looking';
    setUserPreference(newPreference);
  };

  const handleIslandChange = () => {
    const newIsland = selectedIsland === 'both' ? 'st_kitts' : selectedIsland === 'st_kitts' ? 'nevis' : 'both';
    setSelectedIsland(newIsland);
  };

  const handleNotificationSettings = () => {
    Alert.alert(
      'Notification Settings',
      'Choose your notification preferences:',
      [
        { text: 'All Notifications', onPress: () => console.log('All notifications enabled') },
        { text: 'Important Only', onPress: () => console.log('Important notifications only') },
        { text: 'None', onPress: () => console.log('Notifications disabled') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handlePrivacySettings = () => {
    Alert.alert(
      'Privacy & Security',
      'Manage your privacy settings:',
      [
        { text: 'Profile Visibility', onPress: () => console.log('Profile visibility settings') },
        { text: 'Data Usage', onPress: () => console.log('Data usage settings') },
        { text: 'Blocked Users', onPress: () => console.log('Blocked users list') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleAccountSettings = () => {
    Alert.alert(
      'Account Settings',
      'Manage your account:',
      [
        { text: 'Change Password', onPress: () => console.log('Change password') },
        { text: 'Delete Account', onPress: () => console.log('Delete account') },
        { text: 'Export Data', onPress: () => console.log('Export data') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleHelpSupport = () => {
    Alert.alert(
      'Help & Support',
      'How can we help you?',
      [
        { text: 'FAQ', onPress: () => console.log('FAQ') },
        { text: 'Contact Support', onPress: () => console.log('Contact support') },
        { text: 'Report Bug', onPress: () => console.log('Report bug') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleAbout = () => {
    Alert.alert('About SKN Jobs', 'SKN Jobs v1.0.0\n\nConnecting St. Kitts and Nevis with local services and opportunities.');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Preferences Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="person-outline" size={24} color="#666" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Service Mode</Text>
              <Text style={styles.settingDescription}>
                {userPreference === 'looking' ? 'Looking for Services' : 'Offering Services'}
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={handlePreferenceChange} style={styles.switchButton}>
            <Text style={styles.switchText}>Switch</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="location-outline" size={24} color="#666" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Default Location</Text>
              <Text style={styles.settingDescription}>
                {selectedIsland === 'both' ? 'Both Islands' : 
                 selectedIsland === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={handleIslandChange} style={styles.switchButton}>
            <Text style={styles.switchText}>Change</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Account Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={handleNotificationSettings}>
          <View style={styles.settingInfo}>
            <Ionicons name="notifications-outline" size={24} color="#666" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Notifications</Text>
              <Text style={styles.settingDescription}>Manage your notification preferences</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handlePrivacySettings}>
          <View style={styles.settingInfo}>
            <Ionicons name="shield-outline" size={24} color="#666" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Privacy & Security</Text>
              <Text style={styles.settingDescription}>Control your privacy settings</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handleAccountSettings}>
          <View style={styles.settingInfo}>
            <Ionicons name="settings-outline" size={24} color="#666" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Account Settings</Text>
              <Text style={styles.settingDescription}>Manage your account details</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* Support Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={handleHelpSupport}>
          <View style={styles.settingInfo}>
            <Ionicons name="help-circle-outline" size={24} color="#666" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Help & Support</Text>
              <Text style={styles.settingDescription}>Get help and contact support</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handleAbout}>
          <View style={styles.settingInfo}>
            <Ionicons name="information-circle-outline" size={24} color="#666" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>About</Text>
              <Text style={styles.settingDescription}>App version and information</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* Coming Soon Notice */}
      <View style={styles.noticeContainer}>
        <Ionicons name="information-circle" size={24} color="#FF6B35" />
        <Text style={styles.noticeText}>
          More settings options are coming soon! You'll be able to customize notifications, manage privacy settings, and access advanced account features.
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
  switchButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  switchText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  noticeContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    padding: 16,
    margin: 20,
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
    color: '#e65100',
    marginLeft: 12,
    lineHeight: 20,
  },
});
