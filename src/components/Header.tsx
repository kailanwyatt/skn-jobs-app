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
  showGoBack?: boolean;
  title?: string;
  onBackPress?: () => void;
  showLogo?: boolean; // Option to show/hide logo
}

export const Header: React.FC<HeaderProps> = ({
  navigation,
  showGoBack = false,
  title,
  onBackPress,
  showLogo = true,
}) => {
  const { selectedIsland } = useApp();

  const handleLogoPress = () => {
    // Navigate to home/main tab
    if (navigation) {
      navigation.navigate('MainTabs', { screen: 'Home' });
    }
  };

  return (
    <View style={styles.header}>
      {/* Left side: Logo icon (Facebook-style) */}
      {showLogo && !showGoBack && (
        <TouchableOpacity 
          style={styles.logoContainer}
          onPress={handleLogoPress}
          activeOpacity={0.7}
        >
          <Image 
            source={require('../../assets/icon.png')} 
            style={styles.logoIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
      )}

      {/* Back button (if needed) */}
      {showGoBack && (
        <TouchableOpacity 
          style={styles.goBackButton}
          onPress={onBackPress || (() => navigation.goBack())}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
      )}
      
      {/* Center/Right: Title or Location */}
      <View style={[styles.content, showGoBack && styles.contentWithBack, showLogo && !showGoBack && styles.contentWithLogo]}>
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
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    paddingTop: 10,
    minHeight: 50,
  },
  logoContainer: {
    marginRight: 12,
    padding: 4,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 8, // Slightly rounded for modern look
  },
  goBackButton: {
    padding: 8,
    marginRight: 8,
  },
  content: {
    flex: 1,
    alignItems: 'center',
  },
  contentWithBack: {
    alignItems: 'flex-start',
  },
  contentWithLogo: {
    alignItems: 'flex-start',
    marginLeft: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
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
});
