import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { MOCK_CATEGORIES, MOCK_SERVICES, MOCK_JOBS, MOCK_USERS } from '../constants/mockData';
import { UserPreference } from '../types';
import { IslandToggle } from '../components/IslandToggle';

interface CategoryDetailsScreenProps {
  navigation: any;
  route: any;
}

export const CategoryDetailsScreen: React.FC<CategoryDetailsScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { categoryId } = route.params;
  const { selectedIsland } = useApp();
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [userPreference, setUserPreference] = useState<UserPreference>('looking');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const category = MOCK_CATEGORIES.find(cat => cat.id === categoryId);
  
  if (!category) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Category not found</Text>
      </View>
    );
  }

  // Filter services/jobs by category and island
  const filteredServices = MOCK_SERVICES.filter(service => {
    const matchesCategory = service.category === categoryId;
    const matchesIsland = selectedIsland === 'both' || 
      service.location === selectedIsland || 
      service.location === 'both';
    const matchesSubcategory = !selectedSubcategory || 
      service.subcategory === selectedSubcategory;
    
    return matchesCategory && matchesIsland && matchesSubcategory;
  });

  const filteredJobs = MOCK_JOBS.filter(job => {
    const matchesCategory = job.category === categoryId;
    const matchesIsland = selectedIsland === 'both' || 
      job.location === selectedIsland || 
      job.location === 'both';
    const matchesSubcategory = !selectedSubcategory || 
      job.subcategory === selectedSubcategory;
    
    return matchesCategory && matchesIsland && matchesSubcategory;
  });

  // Get featured vendors for this category
  const featuredVendors = MOCK_USERS.filter(user => 
    user.role === 'provider' || user.role === 'both'
  ).slice(0, 3);

  const items = userPreference === 'looking' ? filteredJobs : filteredServices;
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedItems = items.slice(startIndex, endIndex);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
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

      {/* Search Section */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder={`Find ${category.name.toLowerCase()} ${userPreference === 'looking' ? 'jobs' : 'services'}...`}
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Looking/Offering Toggle */}
      <View style={styles.preferenceContainer}>
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              userPreference === 'looking' && styles.activeToggle,
            ]}
            onPress={() => setUserPreference('looking')}
          >
            <Text
              style={[
                styles.toggleText,
                userPreference === 'looking' && styles.activeText,
              ]}
            >
              Looking for
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              userPreference === 'offering' && styles.activeToggle,
            ]}
            onPress={() => setUserPreference('offering')}
          >
            <Text
              style={[
                styles.toggleText,
                userPreference === 'offering' && styles.activeText,
              ]}
            >
              Offering
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('PostJob')}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="add-circle-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionTitle}>Post a Job</Text>
            <Text style={styles.actionSubtitle}>Get help with tasks</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CreateService')}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="briefcase-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionTitle}>Offer Services</Text>
            <Text style={styles.actionSubtitle}>Earn money</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Subcategories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subcategories</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.subcategoriesScroll}
        >
          <TouchableOpacity
            style={[
              styles.subcategoryCard,
              !selectedSubcategory && styles.selectedSubcategoryCard,
            ]}
            onPress={() => setSelectedSubcategory(null)}
          >
            <View style={styles.subcategoryIcon}>
              <Ionicons name="grid-outline" size={24} color={!selectedSubcategory ? "#fff" : "#666"} />
            </View>
            <Text style={[
              styles.subcategoryName,
              !selectedSubcategory && styles.selectedSubcategoryText
            ]}>
              All
            </Text>
          </TouchableOpacity>
          {category.subcategories?.slice(0, 6).map((subcategory) => (
            <TouchableOpacity
              key={subcategory}
              style={[
                styles.subcategoryCard,
                selectedSubcategory === subcategory && styles.selectedSubcategoryCard,
              ]}
              onPress={() => setSelectedSubcategory(subcategory)}
            >
              <View style={styles.subcategoryIcon}>
                <Ionicons name="briefcase-outline" size={24} color={selectedSubcategory === subcategory ? "#fff" : "#666"} />
              </View>
              <Text style={[
                styles.subcategoryName,
                selectedSubcategory === subcategory && styles.selectedSubcategoryText
              ]}>
                {subcategory}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Featured Vendors (when Offering is selected) */}
      {userPreference === 'offering' && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Vendors</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vendorsScroll}>
            {featuredVendors.map((vendor) => (
              <TouchableOpacity
                key={vendor.id}
                style={styles.vendorCard}
                onPress={() => navigation.navigate('VendorProfile', { 
                  vendorId: vendor.id,
                  vendorName: vendor.name 
                })}
              >
                <Image source={{ uri: vendor.profilePhoto }} style={styles.vendorImage} />
                <View style={styles.bookmarkIcon}>
                  <Ionicons name="bookmark" size={16} color="#FF6B35" />
                </View>
                <Text style={styles.vendorName}>{vendor.name}</Text>
                <Text style={styles.vendorProfession}>Service Provider</Text>
                <View style={styles.vendorRating}>
                  <Ionicons name="star" size={14} color="#ffa726" />
                  <Text style={styles.ratingText}>{vendor.rating}</Text>
                </View>
                <Text style={styles.vendorRate}>${Math.floor(Math.random() * 50) + 20}/hr</Text>
                <View style={styles.vendorBookings}>
                  <Ionicons name="people" size={12} color="#666" />
                  <Text style={styles.bookingsText}>{vendor.totalJobs}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Items List */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {userPreference === 'looking' ? 'Recent Job Requests' : 'Available Services'}
          </Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        {paginatedItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.itemCard}
            onPress={() => {
              if (userPreference === 'looking') {
                navigation.navigate('JobDetails', { 
                  jobId: item.id,
                  jobTitle: item.title 
                });
              } else {
                navigation.navigate('ServiceDetails', { 
                  serviceId: item.id,
                  serviceTitle: item.title 
                });
              }
            }}
          >
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.itemDescription} numberOfLines={2}>{item.description}</Text>
              <View style={styles.itemMeta}>
                <Text style={styles.itemPrice}>
                  {userPreference === 'looking' 
                    ? `Budget: $${(item as any).budget}` 
                    : `From $${(item as any).price}`
                  }
                </Text>
                <Text style={styles.itemLocation}>
                  {item.location === 'both' ? 'Both Islands' : 
                   item.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                </Text>
              </View>
              <View style={styles.itemFooter}>
                <Text style={styles.itemDate}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
                {userPreference === 'looking' && (
                  <View style={styles.applicationsBadge}>
                    <Text style={styles.applicationsText}>{(item as any).applicationsCount} applications</Text>
                  </View>
                )}
                {userPreference === 'offering' && (
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={12} color="#ffa726" />
                    <Text style={styles.ratingText}>{(item as any).rating}</Text>
                  </View>
                )}
              </View>
            </View>
            {item.images && item.images.length > 0 && (
              <Image source={{ uri: item.images[0] }} style={styles.itemImage} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Bottom Spacing */}
      {/* Pagination */}
      {totalPages > 1 && (
        <View style={styles.paginationContainer}>
          <TouchableOpacity
            style={[styles.paginationButton, currentPage === 1 && styles.paginationButtonDisabled]}
            onPress={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <Ionicons name="chevron-back" size={20} color={currentPage === 1 ? "#ccc" : "#FF6B35"} />
          </TouchableOpacity>
          
          <View style={styles.paginationInfo}>
            <Text style={styles.paginationText}>
              Page {currentPage} of {totalPages}
            </Text>
            <Text style={styles.paginationSubtext}>
              {startIndex + 1}-{Math.min(endIndex, items.length)} of {items.length} items
            </Text>
          </View>
          
          <TouchableOpacity
            style={[styles.paginationButton, currentPage === totalPages && styles.paginationButtonDisabled]}
            onPress={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            <Ionicons name="chevron-forward" size={20} color={currentPage === totalPages ? "#ccc" : "#FF6B35"} />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.bottomSpacing} />
    </ScrollView>
  </SafeAreaView>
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
  notificationButton: {
    padding: 8,
  },
  profileButton: {
    padding: 8,
    marginLeft: 8,
  },
  searchSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  filterButton: {
    backgroundColor: '#8B4513',
    borderRadius: 12,
    padding: 12,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preferenceContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  activeToggle: {
    backgroundColor: '#FF6B35',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeText: {
    color: '#fff',
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  viewAllText: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '500',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '48%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff5f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    fontWeight: '400',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemDate: {
    fontSize: 12,
    color: '#999',
  },
  applicationsBadge: {
    backgroundColor: '#f0f8f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  applicationsText: {
    fontSize: 11,
    color: '#2E7D32',
    fontWeight: '500',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff5f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ratingText: {
    fontSize: 11,
    color: '#ffa726',
    marginLeft: 4,
    fontWeight: '500',
  },
  subcategoriesScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  subcategoryCard: {
    alignItems: 'center',
    marginRight: 16,
    width: 80,
  },
  selectedSubcategoryCard: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    padding: 12,
    marginRight: 16,
    width: 80,
  },
  subcategoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  subcategoryName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  selectedSubcategoryText: {
    color: '#fff',
    fontWeight: '600',
  },
  vendorsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  vendorCard: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative',
  },
  vendorImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    marginBottom: 8,
  },
  bookmarkIcon: {
    position: 'absolute',
    top: 16,
    right: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
  },
  vendorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  vendorProfession: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  vendorRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  vendorRate: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
    marginBottom: 8,
  },
  vendorBookings: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingsText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  itemContent: {
    flex: 1,
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  itemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
  },
  itemLocation: {
    fontSize: 12,
    color: '#666',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  bottomSpacing: {
    height: 100,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#f8f9fa',
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  paginationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  paginationButtonDisabled: {
    backgroundColor: '#f0f0f0',
  },
  paginationInfo: {
    alignItems: 'center',
  },
  paginationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  paginationSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});