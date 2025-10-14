import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { Header } from '../components/Header';

interface NotificationSettingsScreenProps {
  navigation: any;
}

interface NotificationSettings {
  job_applications: boolean;
  job_updates: boolean;
  messages: boolean;
  promotions: boolean;
  system_updates: boolean;
}

export const NotificationSettingsScreen: React.FC<NotificationSettingsScreenProps> = ({ navigation }) => {
  const { 
    getNotificationSettings, 
    updateNotificationSettings,
    getNotificationPermissions,
    requestNotificationPermissions,
    scheduleLocalNotification 
  } = useApp();
  
  const [settings, setSettings] = useState<NotificationSettings>({
    job_applications: true,
    job_updates: true,
    messages: true,
    promotions: false,
    system_updates: true,
  });
  
  const [permissions, setPermissions] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      
      // Load notification permissions
      const perms = await getNotificationPermissions();
      setPermissions(perms);
      
      // Load notification settings from backend
      const notificationSettings = await getNotificationSettings();
      if (notificationSettings && notificationSettings.settings) {
        setSettings(notificationSettings.settings);
      }
    } catch (error) {
      console.error('Failed to load notification settings:', error);
      Alert.alert('Error', 'Failed to load notification settings');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (key: keyof NotificationSettings, value: boolean) => {
    try {
      setSaving(true);
      
      const newSettings = { ...settings, [key]: value };
      setSettings(newSettings);
      
      await updateNotificationSettings(newSettings);
    } catch (error) {
      console.error('Failed to update notification settings:', error);
      Alert.alert('Error', 'Failed to update notification settings');
      // Revert the change
      setSettings({ ...settings, [key]: !value });
    } finally {
      setSaving(false);
    }
  };

  const handleRequestPermissions = async () => {
    try {
      const newPermissions = await requestNotificationPermissions();
      setPermissions(newPermissions);
      
      if (newPermissions.status === 'granted') {
        Alert.alert('Success', 'Notification permissions granted!');
      } else {
        Alert.alert('Permission Denied', 'Please enable notifications in your device settings to receive updates.');
      }
    } catch (error) {
      console.error('Failed to request permissions:', error);
      Alert.alert('Error', 'Failed to request notification permissions');
    }
  };

  const handleTestNotification = async () => {
    try {
      await scheduleLocalNotification(
        'Test Notification',
        'This is a test notification to verify your settings are working correctly.'
      );
      Alert.alert('Success', 'Test notification sent!');
    } catch (error) {
      console.error('Failed to send test notification:', error);
      Alert.alert('Error', 'Failed to send test notification');
    }
  };

  const renderPermissionStatus = () => {
    if (!permissions) return null;

    const getStatusColor = () => {
      switch (permissions.status) {
        case 'granted': return '#4CAF50';
        case 'denied': return '#F44336';
        case 'undetermined': return '#FF9800';
        default: return '#9E9E9E';
      }
    };

    const getStatusText = () => {
      switch (permissions.status) {
        case 'granted': return 'Enabled';
        case 'denied': return 'Disabled';
        case 'undetermined': return 'Not Set';
        default: return 'Unknown';
      }
    };

    return (
      <View style={styles.permissionSection}>
        <View style={styles.permissionHeader}>
          <Text style={styles.permissionTitle}>Device Permissions</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
            <Text style={styles.statusText}>{getStatusText()}</Text>
          </View>
        </View>
        
        {permissions.status !== 'granted' && (
          <TouchableOpacity 
            style={styles.permissionButton}
            onPress={handleRequestPermissions}
          >
            <Ionicons name="notifications-outline" size={20} color="#FF6B35" />
            <Text style={styles.permissionButtonText}>
              {permissions.status === 'denied' ? 'Enable in Settings' : 'Grant Permission'}
            </Text>
          </TouchableOpacity>
        )}
        
        {permissions.status === 'granted' && (
          <TouchableOpacity 
            style={styles.testButton}
            onPress={handleTestNotification}
          >
            <Ionicons name="send-outline" size={20} color="#FF6B35" />
            <Text style={styles.testButtonText}>Send Test Notification</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderSettingItem = (key: string, title: string, description: string) => (
    <View key={key} style={styles.settingItem}>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Switch
        value={settings[key as keyof NotificationSettings]}
        onValueChange={(value) => handleToggle(key as keyof NotificationSettings, value)}
        trackColor={{ false: '#E0E0E0', true: '#FF6B35' }}
        thumbColor={settings[key as keyof NotificationSettings] ? '#FFFFFF' : '#F4F3F4'}
        disabled={saving}
      />
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header 
          navigation={navigation}
          showGoBack={true}
          title="Notification Settings"
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header 
        navigation={navigation}
        showGoBack={true}
        title="Notification Settings"
      />
      
      <ScrollView style={styles.content}>
        
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Notification Types</Text>
          
          {renderSettingItem(
            'job_applications',
            'Job Applications',
            'Get notified when someone applies to your job postings'
          )}
          
          {renderSettingItem(
            'job_updates',
            'Job Updates',
            'Get notified about updates to jobs you\'ve applied to'
          )}
          
          {renderSettingItem(
            'messages',
            'Messages',
            'Get notified when you receive new messages'
          )}
          
          {renderSettingItem(
            'promotions',
            'Promotions',
            'Get notified about special offers and promotions'
          )}
          
          {renderSettingItem(
            'system_updates',
            'System Updates',
            'Get notified about important app updates and announcements'
          )}
        </View>
        
        <View style={styles.infoSection}>
          <View style={styles.infoHeader}>
            <Ionicons name="information-circle-outline" size={20} color="#666" />
            <Text style={styles.infoTitle}>About Notifications</Text>
          </View>
          <Text style={styles.infoText}>
            You can customize which types of notifications you receive. 
            All notifications respect your device's Do Not Disturb settings.
          </Text>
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
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  permissionSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  permissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  permissionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  permissionButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#FF6B35',
    fontWeight: '500',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  testButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#FF6B35',
    fontWeight: '500',
  },
  settingsSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingContent: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  infoSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoTitle: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});