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
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { MOCK_SERVICES, MOCK_CATEGORIES } from '../constants/mockData';
import { IslandToggle } from '../components/IslandToggle';

const { width } = Dimensions.get('window');

interface LandingPageProps {
  navigation: any;
}

export const LandingPage: React.FC<LandingPageProps> = ({ navigation }) => {
  const { selectedIsland } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredServices = MOCK_SERVICES.filter(service => {
    if (selectedIsland === 'both') return true;
    return service.location === selectedIsland || service.location === 'both';
  });

  const popularServices = filteredServices.slice(0, 4);

  const serviceCategories = [
    { id: 'painter', name: 'Painter', icon: 'brush-outline' },
    { id: 'plumber', name: 'Plumber', icon: 'construct-outline' },
    { id: 'electrician', name: 'Electrician', icon: 'flash-outline' },
    { id: 'carpenter', name: 'Carpenter', icon: 'hammer-outline' },
    { id: 'cleaner', name: 'Cleaner', icon: 'home-outline' },
    { id: 'gardener', name: 'Gardener', icon: 'leaf-outline' },
  ];

  return (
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
              <Ionicons name="chevron-down" size={16} color="#666" />
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Island Toggle */}
      <IslandToggle />

      {/* Search Section */}
      <View style={styles.searchSection}>
        <Text style={styles.searchPrompt}>What service do you want?</Text>
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search for services"
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Ionicons name="search" size={20} color="#666" />
        </View>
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
              onPress={() => navigation.navigate('CategoryDetails', { categoryId: category.id })}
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

      {/* Popular Services */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular services</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.servicesScroll}>
          {popularServices.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={styles.serviceCard}
              onPress={() => navigation.navigate('ServiceDetails', { serviceId: service.id })}
            >
              <Image source={{ uri: service.images[0] }} style={styles.serviceImage} />
              <View style={styles.ratingOverlay}>
                <Ionicons name="star" size={12} color="#fff" />
                <Text style={styles.ratingText}>{service.rating} ({service.reviewsCount})</Text>
              </View>
              <Text style={styles.serviceName}>{service.provider.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Bottom Spacing for Tab Bar */}
      <View style={styles.bottomSpacing} />
    </ScrollView>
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
  notificationButton: {
    padding: 8,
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
  servicesScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  serviceCard: {
    width: 140,
    marginRight: 16,
  },
  serviceImage: {
    width: 140,
    height: 100,
    borderRadius: 12,
    marginBottom: 8,
  },
  ratingOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '500',
    marginLeft: 4,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 100,
  },
});
