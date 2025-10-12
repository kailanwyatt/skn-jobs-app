import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

interface HeaderProps {
  navigation: any;
  showNotifications?: boolean;
  showProfile?: boolean;
  userName?: string;
  userImage?: string;
  showGoBack?: boolean;
  title?: string;
  onBackPress?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  navigation,
  showNotifications = true,
  showProfile = true,
  userName = 'Guest',
  userImage = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60',
  showGoBack = false,
  title,
  onBackPress
}) => {
  const { selectedIsland } = useApp();

  return (
    <View style={styles.header}>
      {showGoBack && (
        <TouchableOpacity 
          style={styles.goBackButton}
          onPress={onBackPress || (() => navigation.goBack())}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
      )}
      
      <View style={[styles.userSection, showGoBack && styles.userSectionWithBack]}>
        <Image 
          source={{ uri: userImage }} 
          style={styles.profileImage} 
        />
        <View style={styles.userInfo}>
          <Text style={styles.greeting}>
            {userName === 'Guest' ? 'Welcome!' : `Hi ${userName}`}
          </Text>
          {title ? (
            <Text style={styles.title}>{title}</Text>
          ) : (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.locationText}>
                {selectedIsland === 'both' ? 'Both Islands' : 
                 selectedIsland === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
              </Text>
              <TouchableOpacity onPress={() => { /* Open island selection */ }}>
                <Ionicons name="chevron-down" size={16} color="#666" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
      
      {showNotifications && (
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color="#333" />
        </TouchableOpacity>
      )}
      
      {showProfile && (
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Ionicons name="person-outline" size={24} color="#333" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
  },
  goBackButton: {
    padding: 8,
    marginRight: 8,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userSectionWithBack: {
    flex: 1,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
    marginRight: 4,
  },
  notificationButton: {
    padding: 8,
  },
  profileButton: {
    padding: 8,
    marginLeft: 8,
  },
});
