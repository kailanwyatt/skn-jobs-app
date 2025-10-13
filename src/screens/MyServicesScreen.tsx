import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

// Utility function to decode HTML entities
const decodeHtmlEntities = (text: string): string => {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
};

interface MyServicesScreenProps {
  navigation: any;
}

export const MyServicesScreen: React.FC<MyServicesScreenProps> = ({ navigation }) => {
  const { services, user, updateService, deleteService, banUser, banUserFromJob } = useApp();

  const handleBack = () => {
    navigation.goBack();
  };

  const handleCreateNewService = () => {
    navigation.navigate('CreateService');
  };

  const handleServicePress = (service: any) => {
    navigation.navigate('ServiceDetails', { serviceId: service.id });
  };

  const handleEditService = (service: any) => {
    Alert.alert(
      'Edit Service',
      'What would you like to edit?',
      [
        { text: 'Title', onPress: () => console.log('Edit title for service:', service.id) },
        { text: 'Description', onPress: () => console.log('Edit description for service:', service.id) },
        { text: 'Price', onPress: () => console.log('Edit price for service:', service.id) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleDeleteService = (service: any) => {
    Alert.alert(
      'Delete Service',
      'Are you sure you want to delete this service? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteService(service.id.toString());
              Alert.alert('Success', 'Service deleted successfully');
            } catch (error) {
              console.error('Delete service error:', error);
              Alert.alert('Error', 'Failed to delete service. Please try again.');
            }
          }
        }
      ]
    );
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

  // Filter services created by current user
  const myServices = services.filter(service => service.provider?.id === user?.id);

  const renderServiceItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.serviceCard} 
      onPress={() => handleServicePress(item)}
    >
      <View style={styles.serviceHeader}>
        <Text style={styles.serviceTitle} numberOfLines={2}>
          {decodeHtmlEntities(String(item.title || ''))}
        </Text>
        <View style={styles.serviceActions}>
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => handleEditService(item)}
          >
            <Ionicons name="create-outline" size={16} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => handleDeleteService(item)}
          >
            <Ionicons name="trash-outline" size={16} color="#ff4444" />
          </TouchableOpacity>
          {/* Ban User Actions (for administrators) */}
          {user && user.roles && user.roles.includes('administrator') && (
            <>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => handleBanUserFromJob(item.id.toString(), item.provider.id.toString(), item.provider.name)}
              >
                <Ionicons name="ban" size={16} color="#ff9800" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => handleBanUser(item.provider.id.toString(), item.provider.name)}
              >
                <Ionicons name="shield" size={16} color="#9c27b0" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
      
      <Text style={styles.serviceDescription} numberOfLines={3}>
        {decodeHtmlEntities(String(item.description || ''))}
      </Text>
      
      <View style={styles.serviceMeta}>
        <View style={styles.servicePrice}>
          <Ionicons name="cash-outline" size={16} color="#2E7D32" />
          <Text style={styles.priceText}>
            ${item.price} {(item as any).price_type === 'hourly' ? '/hour' : ''}
          </Text>
        </View>
        
        <View style={styles.serviceLocation}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.locationText}>
            {(item as any).location === 'both' ? 'Both Islands' :
             (item as any).location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
          </Text>
        </View>
      </View>
      
      <View style={styles.serviceFooter}>
        <Text style={styles.serviceDate}>
          Created {(item as any).created_at ? new Date((item as any).created_at).toLocaleDateString() : 'Unknown'}
        </Text>
        <View style={styles.availabilityBadge}>
          <Text style={styles.availabilityText}>
            {(item as any).availability === 'available' ? 'Available' : 'Unavailable'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Services</Text>
        <TouchableOpacity onPress={handleCreateNewService} style={styles.addButton}>
          <Ionicons name="add" size={24} color="#FF6B35" />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{myServices.length}</Text>
          <Text style={styles.statLabel}>Total Services</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {myServices.filter(service => (service as any).availability === 'available').length}
          </Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {myServices.reduce((total, service) => total + ((service as any).bookings_count || 0), 0)}
          </Text>
          <Text style={styles.statLabel}>Bookings</Text>
        </View>
      </View>

      {/* Services List */}
      <FlatList
        data={myServices}
        renderItem={renderServiceItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="briefcase-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No services created yet</Text>
            <Text style={styles.emptySubtext}>Start by creating your first service!</Text>
            <TouchableOpacity style={styles.createServiceButton} onPress={handleCreateNewService}>
              <Text style={styles.createServiceButtonText}>Create Service</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Coming Soon Notice */}
      <View style={styles.noticeContainer}>
        <Ionicons name="information-circle" size={24} color="#FF6B35" />
        <Text style={styles.noticeText}>
          Advanced service management features are coming soon! You'll be able to edit services, manage bookings, and track service performance.
        </Text>
      </View>
    </View>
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
  addButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  serviceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  serviceActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 4,
    marginLeft: 8,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
    marginBottom: 12,
  },
  serviceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  servicePrice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  priceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginLeft: 4,
  },
  serviceLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceDate: {
    fontSize: 12,
    color: '#999',
  },
  availabilityBadge: {
    backgroundColor: '#f0f8f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  availabilityText: {
    fontSize: 10,
    color: '#2E7D32',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
    marginBottom: 20,
  },
  createServiceButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  createServiceButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  noticeContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    padding: 16,
    margin: 20,
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
    color: '#e65100',
    marginLeft: 12,
    lineHeight: 20,
  },
});
