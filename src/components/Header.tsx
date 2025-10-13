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
}

export const Header: React.FC<HeaderProps> = ({
  navigation,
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
      
      <View style={[styles.content, showGoBack && styles.contentWithBack]}>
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
