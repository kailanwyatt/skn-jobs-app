import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import { useApp } from '../contexts/AppContext';
import { MOCK_SERVICES, MOCK_USERS } from '../constants/mockData';

const { width } = Dimensions.get('window');

interface ServiceDetailsScreenProps {
  navigation: any;
  route: any;
}

export const ServiceDetailsScreen: React.FC<ServiceDetailsScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { serviceId } = route.params;
  const { userPreference } = useApp();

  const service = MOCK_SERVICES.find(s => s.id === serviceId);
  
  if (!service) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Service not found</Text>
      </View>
    );
  }

  const handleContactProvider = () => {
    navigation.navigate('Messages', { 
      recipientId: service.provider.id,
      recipientName: service.provider.name 
    });
  };

  const handleViewProfile = () => {
    navigation.navigate('VendorProfile', { 
      vendorId: service.provider.id,
      vendorName: service.provider.name 
    });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header Image */}
      {service.images && service.images.length > 0 && (
        <Image source={{ uri: service.images[0] }} style={styles.headerImage} />
      )}

      {/* Service Info */}
      <View style={styles.content}>
        <Text style={styles.title}>{service.title}</Text>
        
        <View style={styles.metaInfo}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Price</Text>
            <Text style={styles.price}>
              ${service.price} {service.priceType === 'hourly' ? '/hour' : ''}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Location</Text>
            <Text style={styles.location}>
              {service.location === 'both' ? 'Both Islands' : 
               service.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Rating</Text>
            <Text style={styles.rating}>⭐ {service.rating} ({service.reviewsCount})</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{service.description}</Text>
        </View>

        {/* Provider Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Provider</Text>
          <TouchableOpacity style={styles.providerCard} onPress={handleViewProfile}>
            <Image 
              source={{ uri: service.provider.profilePhoto }} 
              style={styles.providerImage} 
            />
            <View style={styles.providerInfo}>
              <Text style={styles.providerName}>{service.provider.name}</Text>
              <Text style={styles.providerBio} numberOfLines={2}>
                {service.provider.bio}
              </Text>
              <View style={styles.providerStats}>
                <Text style={styles.providerRating}>
                  ⭐ {service.provider.rating} ({service.provider.totalJobs} jobs)
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Gallery */}
        {service.images && service.images.length > 1 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gallery</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {service.images.slice(1).map((image, index) => (
                <Image 
                  key={index} 
                  source={{ uri: image }} 
                  style={styles.galleryImage} 
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.contactButton} onPress={handleContactProvider}>
            <Text style={styles.contactButtonText}>Contact Provider</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.profileButton} onPress={handleViewProfile}>
            <Text style={styles.profileButtonText}>View Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  headerImage: {
    width: width,
    height: 250,
    resizeMode: 'cover',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  metaInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  metaItem: {
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  location: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  rating: {
    fontSize: 14,
    color: '#ffa726',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  providerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  providerImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  providerBio: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  providerStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  providerRating: {
    fontSize: 14,
    color: '#ffa726',
    fontWeight: '500',
  },
  galleryImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    marginRight: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 16,
  },
  contactButton: {
    flex: 1,
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginRight: 8,
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  profileButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2E7D32',
    marginLeft: 8,
  },
  profileButtonText: {
    color: '#2E7D32',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
  },
});
