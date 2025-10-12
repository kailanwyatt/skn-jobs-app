import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import { useApp } from '../contexts/AppContext';
import { ImageModal } from '../components/ImageModal';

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
  const { services, users, banUser, banUserFromJob } = useApp();
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const service = services.find(s => s.id.toString() === serviceId.toString());
  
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

  const handleImagePress = (index: number) => {
    setSelectedImageIndex(index);
    setImageModalVisible(true);
  };

  const handleCloseImageModal = () => {
    setImageModalVisible(false);
  };

  const handleBanUser = async (userId: string, userName: string) => {
    Alert.alert(
      'Ban User',
      `Are you sure you want to ban ${userName}? This will prevent them from applying to any jobs.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Ban',
          style: 'destructive',
          onPress: async () => {
            try {
              await banUser(userId, 'Banned from job application');
              Alert.alert('Success', 'User banned successfully');
            } catch (error) {
              console.error('Error banning user:', error);
              Alert.alert('Error', 'Failed to ban user');
            }
          }
        }
      ]
    );
  };

  const handleBanUserFromJob = async (jobId: string, userId: string, userName: string) => {
    Alert.alert(
      'Ban User from Job',
      `Are you sure you want to ban ${userName} from this specific job?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Ban',
          style: 'destructive',
          onPress: async () => {
            try {
              await banUserFromJob(jobId, userId);
              Alert.alert('Success', 'User banned from this job');
            } catch (error) {
              console.error('Error banning user from job:', error);
              Alert.alert('Error', 'Failed to ban user from job');
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header Image */}
      {service.images && service.images.length > 0 && (
        <TouchableOpacity onPress={() => handleImagePress(0)}>
          <Image source={{ uri: service.images[0] }} style={styles.headerImage} />
        </TouchableOpacity>
      )}

      {/* Service Info */}
      <View style={styles.content}>
        <Text style={styles.title}>{service.title}</Text>
        
        <View style={styles.metaInfo}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Price</Text>
            <Text style={styles.price}>
              ${service.price} {service.price_type === 'hourly' ? '/hour' : ''}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Location</Text>
            <Text style={styles.location}>
              {service.location === 'both' ? 'Both Islands' : 
               service.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
            </Text>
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
              source={{ uri: service.provider.avatar }} 
              style={styles.providerImage} 
            />
            <View style={styles.providerInfo}>
              <Text style={styles.providerName}>{service.provider.name}</Text>
              <Text style={styles.providerBio} numberOfLines={2}>
                {(service.provider as any).bio || 'No bio available'}
              </Text>
              <View style={styles.providerStats}>
                <Text style={styles.providerJobs}>
                  {(service.provider as any).total_jobs || 0} jobs completed
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Gallery */}
        {service.images && service.images.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gallery</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {service.images.map((image, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleImagePress(index)}
                  style={styles.imageContainer}
                >
                  <Image 
                    source={{ uri: image }} 
                    style={styles.galleryImage} 
                  />
                </TouchableOpacity>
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
      
      {/* Image Modal */}
      <ImageModal
        visible={imageModalVisible}
        images={service.images || []}
        initialIndex={selectedImageIndex}
        onClose={handleCloseImageModal}
        title="Service Gallery"
      />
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
  providerJobs: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  galleryImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    marginRight: 12,
  },
  imageContainer: {
    marginRight: 8,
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
  banActions: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 8,
  },
  banButton: {
    flex: 1,
    backgroundColor: '#ff9800',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  banButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  globalBanButton: {
    flex: 1,
    backgroundColor: '#9c27b0',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  globalBanButtonText: {
    color: '#fff',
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
