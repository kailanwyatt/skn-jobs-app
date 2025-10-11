import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { MOCK_SERVICES, MOCK_CATEGORIES, MOCK_JOBS } from '../constants/mockData';
import { IslandToggle } from '../components/IslandToggle';
import { SearchModal } from '../components/SearchModal';
import { SearchResult } from '../services/searchService';

const { width } = Dimensions.get('window');

interface LandingPageProps {
  navigation: any;
}

export const LandingPage: React.FC<LandingPageProps> = ({ navigation }) => {
  const { selectedIsland } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);

  const filteredServices = MOCK_SERVICES.filter(service => {
    if (selectedIsland === 'both') return true;
    return service.location === selectedIsland || service.location === 'both';
  });

  const filteredJobs = MOCK_JOBS.filter(job => {
    if (selectedIsland === 'both') return true;
    return job.location === selectedIsland || job.location === 'both';
  });

  const recentJobs = filteredJobs.slice(0, 3);
  const offeredServices = filteredServices.slice(0, 3);

  const serviceCategories = [
    { id: 'painter', name: 'Painter', icon: 'brush-outline' },
    { id: 'plumber', name: 'Plumber', icon: 'construct-outline' },
    { id: 'electrician', name: 'Electrician', icon: 'flash-outline' },
    { id: 'carpenter', name: 'Carpenter', icon: 'hammer-outline' },
    { id: 'cleaner', name: 'Cleaner', icon: 'home-outline' },
    { id: 'gardener', name: 'Gardener', icon: 'leaf-outline' },
  ];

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
              <Ionicons name="chevron-down" size={16} color="#666" />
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
        <Text style={styles.searchPrompt}>What service do you want?</Text>
        <TouchableOpacity 
          style={styles.searchBar}
          onPress={() => setShowSearchModal(true)}
        >
          <TextInput
            style={styles.searchInput}
            placeholder="Search for services"
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            editable={false}
            pointerEvents="none"
          />
          <Ionicons name="search" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Service Categories */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Service Categories</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          {serviceCategories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={styles.categoryCard}
              onPress={() => navigation.navigate('CategoryDetails', { 
                categoryId: category.id,
                categoryName: category.name 
              })}
            >
              <View style={styles.categoryIcon}>
                <Ionicons name={category.icon as any} size={24} color="#2E7D32" />
              </View>
              <Text style={styles.categoryName}>{category.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Promotional Banners */}
      <View style={styles.section}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bannersScroll}>
          <TouchableOpacity style={styles.promoBanner}>
            <View style={styles.promoContent}>
              <Text style={styles.promoTag}>#PromoToday</Text>
              <Text style={styles.promoTitle}>Work with our best service provider</Text>
              <TouchableOpacity style={styles.bookButton}>
                <Text style={styles.bookButtonText}>Book</Text>
              </TouchableOpacity>
            </View>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120' }} 
              style={styles.promoImage} 
            />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.promoBannerSecondary}>
            <View style={styles.promoContent}>
              <Text style={styles.promoTag}>#Pro</Text>
              <Text style={styles.promoTitle}>Professional services</Text>
              <TouchableOpacity style={styles.bookButton}>
                <Text style={styles.bookButtonText}>Book</Text>
              </TouchableOpacity>
            </View>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120' }} 
              style={styles.promoImage} 
            />
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Recent Job Requests */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Job Requests</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Jobs')}>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        {recentJobs.map((job) => (
          <TouchableOpacity
            key={job.id}
            style={styles.jobCard}
            onPress={() => navigation.navigate('JobDetails', { 
              jobId: job.id,
              jobTitle: job.title 
            })}
          >
            <View style={styles.jobContent}>
              <Text style={styles.jobTitle} numberOfLines={2}>{job.title}</Text>
              <Text style={styles.jobDescription} numberOfLines={2}>{job.description}</Text>
              <View style={styles.jobMeta}>
                <View style={styles.jobBudget}>
                  <Ionicons name="cash-outline" size={16} color="#2E7D32" />
                  <Text style={styles.budgetText}>${job.budget}</Text>
                </View>
                <View style={styles.jobLocation}>
                  <Ionicons name="location-outline" size={14} color="#666" />
                  <Text style={styles.locationText}>
                    {job.location === 'both' ? 'Both Islands' : 
                     job.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                  </Text>
                </View>
              </View>
              <View style={styles.jobFooter}>
                <Text style={styles.jobDate}>
                  {new Date(job.createdAt).toLocaleDateString()}
                </Text>
                <View style={styles.applicationsBadge}>
                  <Text style={styles.applicationsText}>{job.applicationsCount} applications</Text>
                </View>
              </View>
            </View>
            {job.images && job.images.length > 0 && (
              <Image source={{ uri: job.images[0] }} style={styles.jobImage} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Offered Services */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Offered Services</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Services')}>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        {offeredServices.map((service) => (
          <TouchableOpacity
            key={service.id}
            style={styles.serviceCard}
            onPress={() => navigation.navigate('ServiceDetails', { 
              serviceId: service.id,
              serviceTitle: service.title 
            })}
          >
            <View style={styles.serviceContent}>
              <Text style={styles.serviceTitle} numberOfLines={2}>{service.title}</Text>
              <Text style={styles.serviceDescription} numberOfLines={2}>{service.description}</Text>
              <View style={styles.serviceMeta}>
                <View style={styles.servicePrice}>
                  <Ionicons name="cash-outline" size={16} color="#2E7D32" />
                  <Text style={styles.priceText}>
                    ${service.price} {service.priceType === 'hourly' ? '/hour' : ''}
                  </Text>
                </View>
                <View style={styles.serviceRating}>
                  <Ionicons name="star" size={14} color="#ffa726" />
                  <Text style={styles.ratingText}>{service.rating} ({service.reviewsCount})</Text>
                </View>
              </View>
              <View style={styles.serviceFooter}>
                <Text style={styles.providerName}>by {service.provider.name}</Text>
                <View style={styles.locationBadge}>
                  <Text style={styles.locationBadgeText}>
                    {service.location === 'both' ? 'Both Islands' : 
                     service.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                  </Text>
                </View>
              </View>
            </View>
            {service.images && service.images.length > 0 && (
              <Image source={{ uri: service.images[0] }} style={styles.serviceImage} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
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

      {/* Bottom Spacing for Tab Bar */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onResultPress={handleSearchResultPress}
        initialQuery={searchQuery}
        navigation={navigation}
      />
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
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchPrompt: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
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
  categoriesScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 20,
    width: 80,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f8f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  bannersScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  promoBanner: {
    width: width * 0.8,
    height: 140,
    backgroundColor: '#FFE066',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginRight: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  promoBannerSecondary: {
    width: width * 0.8,
    height: 140,
    backgroundColor: '#FF6B35',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginRight: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  promoContent: {
    flex: 1,
    zIndex: 2,
  },
  promoTag: {
    fontSize: 12,
    color: '#FF6B35',
    fontWeight: '600',
    marginBottom: 8,
  },
  promoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
    lineHeight: 20,
  },
  bookButton: {
    backgroundColor: '#333',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  promoImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    position: 'absolute',
    right: 20,
    zIndex: 1,
  },
  // Job Cards
  jobCard: {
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
  jobContent: {
    flex: 1,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  jobDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  jobMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  jobBudget: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
    marginLeft: 4,
  },
  jobLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jobDate: {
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
  jobImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },

  // Service Cards
  serviceCard: {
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
  serviceContent: {
    flex: 1,
    marginRight: 12,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  serviceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  servicePrice: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
    marginLeft: 4,
  },
  serviceRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#ffa726',
    marginLeft: 4,
    fontWeight: '500',
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  providerName: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  locationBadge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  locationBadgeText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  serviceImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },

  // Quick Actions
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: (width - 60) / 2,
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
  bottomSpacing: {
    height: 100,
  },
});
