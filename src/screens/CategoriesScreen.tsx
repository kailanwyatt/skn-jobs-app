import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { MOCK_CATEGORIES } from '../constants/mockData';
import { IslandToggle } from '../components/IslandToggle';
import { SearchModal } from '../components/SearchModal';
import { SearchResult } from '../services/searchService';

interface CategoriesScreenProps {
  navigation: any;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({ navigation }) => {
  const { selectedIsland } = useApp();
  const [showSearchModal, setShowSearchModal] = useState(false);

  const handleSearchResultPress = (result: SearchResult) => {
    switch (result.type) {
      case 'service':
        navigation.navigate('ServiceDetails', { 
          serviceId: result.id,
          serviceTitle: result.title 
        });
        break;
      case 'job':
        navigation.navigate('JobDetails', { 
          jobId: result.id,
          jobTitle: result.title 
        });
        break;
      case 'user':
        navigation.navigate('VendorProfile', { 
          vendorId: result.id,
          vendorName: result.title 
        });
        break;
      case 'category':
        navigation.navigate('CategoryDetails', { 
          categoryId: result.category,
          categoryName: result.title 
        });
        break;
    }
  };

  const renderCategory = (category: any) => (
    <TouchableOpacity
      key={category.id}
      style={styles.categoryCard}
      onPress={() => navigation.navigate('CategoryDetails', { 
        categoryId: category.id,
        categoryName: category.name 
      })}
    >
      <View style={styles.categoryIcon}>
        <Ionicons name={category.icon as any} size={32} color="#FF6B35" />
      </View>
      <Text style={styles.categoryName}>{category.name}</Text>
      <Text style={styles.categorySubtext}>
        {category.subcategories?.length || 0} services
      </Text>
    </TouchableOpacity>
  );

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header with User Greeting */}
        <View style={styles.header}>
          <View style={styles.userSection}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60' }} 
              style={styles.profileImage} 
            />
            <View style={styles.userInfo}>
              <Text style={styles.greeting}>Hi John Doe</Text>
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
            </View>
          </View>
          <TouchableOpacity 
            style={styles.searchButton}
            onPress={() => setShowSearchModal(true)}
          >
            <Ionicons name="search-outline" size={24} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={24} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="person-outline" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        {/* Island Toggle */}
        <IslandToggle />

        {/* Categories Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Categories</Text>
          <View style={styles.categoriesGrid}>
            {MOCK_CATEGORIES.map(renderCategory)}
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onResultPress={handleSearchResultPress}
        navigation={navigation}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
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
  searchButton: {
    padding: 8,
    marginRight: 8,
  },
  notificationButton: {
    padding: 8,
  },
  profileButton: {
    padding: 8,
    marginLeft: 8,
  },
  section: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff5f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  categorySubtext: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 100,
  },
});