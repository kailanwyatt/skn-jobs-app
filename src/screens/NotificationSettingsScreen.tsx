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

interface NotificationSettingsScreenProps {
  navigation: any;
}

interface NotificationSettings {
  pushNotifications: boolean;
  emailNotifications: boolean;
  jobAlerts: boolean;
  messageAlerts: boolean;
  applicationUpdates: boolean;
  marketingEmails: boolean;
}

export const NotificationSettingsScreen: React.FC<NotificationSettingsScreenProps> = ({ navigation }) => {
  const { getNotificationSettings, updateNotificationSettings, isAuthenticated } = useApp();
  const [settings, setSettings] = useState<NotificationSettings>({
    pushNotifications: true,
    emailNotifications: true,
    jobAlerts: true,
    messageAlerts: true,
    applicationUpdates: true,
    marketingEmails: false,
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
      const apiSettings = await getNotificationSettings();
      setSettings(apiSettings);
    } catch (error) {
      console.error('Error loading notification settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key: keyof NotificationSettings, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    if (!isAuthenticated) {
      return;
    }

    try {
      await updateNotificationSettings(newSettings);
    } catch (error) {
      console.error('Error saving notification settings:', error);
      Alert.alert('Error', 'Failed to save settings. Please try again.');
      // Revert the change
      setSettings(settings);
    }
  };

  const resetToDefaults = async () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all notification settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            const defaultSettings: NotificationSettings = {
              pushNotifications: true,
              emailNotifications: true,
              jobAlerts: true,
              messageAlerts: true,
              applicationUpdates: true,
              marketingEmails: false,
            };
            setSettings(defaultSettings);
            
            if (isAuthenticated) {
              try {
                await updateNotificationSettings(defaultSettings);
              } catch (error) {
                console.error('Error resetting settings:', error);
                Alert.alert('Error', 'Failed to reset settings. Please try again.');
              }
            }
          }
        }
      ]
    );
  };

  useEffect(() => {
    loadSettings();
  }, [isAuthenticated]);

  const SettingItem = ({ 
    icon, 
    title, 
    description, 
    value, 
    onValueChange, 
    disabled = false 
  }: {
    icon: string;
    title: string;
    description: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
    disabled?: boolean;
  }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Ionicons name={icon as any} size={24} color="#666" />
        <View style={styles.settingText}>
          <Text style={styles.settingLabel}>{title}</Text>
          <Text style={styles.settingDescription}>{description}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: '#E0E0E0', true: '#FF6B35' }}
        thumbColor={value ? '#fff' : '#f4f3f4'}
      />
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* General Notifications */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      ) : (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>General Notifications</Text>
        
        <SettingItem
          icon="notifications-outline"
          title="Push Notifications"
          description="Receive notifications on your device"
          value={settings.pushNotifications}
          onValueChange={(value) => updateSetting('pushNotifications', value)}
        />

        <SettingItem
          icon="mail-outline"
          title="Email Notifications"
          description="Receive notifications via email"
          value={settings.emailNotifications}
          onValueChange={(value) => updateSetting('emailNotifications', value)}
        />
      </View>

      {/* Activity Notifications */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activity Notifications</Text>
        
        <SettingItem
          icon="briefcase-outline"
          title="Job Alerts"
          description="Get notified about new job postings"
          value={settings.jobAlerts}
          onValueChange={(value) => updateSetting('jobAlerts', value)}
          disabled={!settings.pushNotifications}
        />

        <SettingItem
          icon="chatbubble-outline"
          title="Message Alerts"
          description="Get notified about new messages"
          value={settings.messageAlerts}
          onValueChange={(value) => updateSetting('messageAlerts', value)}
          disabled={!settings.pushNotifications}
        />

        <SettingItem
          icon="checkmark-circle-outline"
          title="Application Updates"
          description="Get notified about application status changes"
          value={settings.applicationUpdates}
          onValueChange={(value) => updateSetting('applicationUpdates', value)}
          disabled={!settings.pushNotifications}
        />
      </View>

      {/* Marketing */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Marketing</Text>
        
        <SettingItem
          icon="megaphone-outline"
          title="Marketing Emails"
          description="Receive promotional content and updates"
          value={settings.marketingEmails}
          onValueChange={(value) => updateSetting('marketingEmails', value)}
        />
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.actionButton} onPress={resetToDefaults}>
          <Ionicons name="refresh-outline" size={20} color="#FF6B35" />
          <Text style={styles.actionButtonText}>Reset to Defaults</Text>
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.infoContainer}>
        <Ionicons name="information-circle" size={20} color="#666" />
        <Text style={styles.infoText}>
          Notification settings are saved automatically. You can change these preferences at any time.
        </Text>
      </View>
        </>
      )}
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
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginHorizontal: 20,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF6B35',
    marginLeft: 8,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
});
