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
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../utils/designSystem';
import { formatCreatedDate } from '../utils/dateUtils';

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
    navigation.navigate('EditService', {
      serviceId: service.id,
      service: service
    });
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
          {formatCreatedDate((item as any).created_at)}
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

      {/* Enhanced Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <View style={styles.statIconContainer}>
            <Ionicons name="briefcase" size={20} color={Colors.primary} />
          </View>
          <Text style={styles.statValue}>{myServices.length}</Text>
          <Text style={styles.statLabel}>Total Services</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <View style={[styles.statIconContainer, { backgroundColor: Colors.successLight }]}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
          </View>
          <Text style={[styles.statValue, { color: Colors.success }]}>
            {myServices.filter(service => (service as any).availability === 'available').length}
          </Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <View style={[styles.statIconContainer, { backgroundColor: Colors.infoLight }]}>
            <Ionicons name="people" size={20} color={Colors.info} />
          </View>
          <Text style={[styles.statValue, { color: Colors.info }]}>
            {myServices.reduce((total, service) => total + ((service as any).bookings_count || 0), 0)}
          </Text>
          <Text style={styles.statLabel}>Requests</Text>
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
            <View style={styles.emptyIconContainer}>
              <Ionicons name="add-circle" size={64} color={Colors.gray300} />
            </View>
            <Text style={styles.emptyTitle}>No services yet</Text>
            <Text style={styles.emptySubtext}>
              Start earning by creating your first service{'\n'}and connecting with clients
            </Text>
            <TouchableOpacity 
              style={styles.createServiceButton} 
              onPress={handleCreateNewService}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={20} color={Colors.textInverse} style={{ marginRight: 8 }} />
              <Text style={styles.createServiceButtonText}>Create Your First Service</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.backgroundElevated,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    ...Shadows.sm,
  },
  backButton: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  headerTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.weights.semiBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  addButton: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary + '15',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.backgroundElevated,
    margin: Spacing.md,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.sm,
  },
  statValue: {
    fontSize: Typography['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
    marginBottom: 2,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.weights.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  listContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  serviceCard: {
    backgroundColor: Colors.backgroundElevated,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  serviceTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.weights.semiBold,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
    lineHeight: Typography.base * 1.4,
  },
  serviceActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  actionButton: {
    padding: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  serviceDescription: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.sm * 1.5,
    marginBottom: Spacing.md,
  },
  serviceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  servicePrice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  priceText: {
    fontSize: Typography.sm,
    fontWeight: Typography.weights.semiBold,
    color: Colors.success,
    marginLeft: 4,
  },
  serviceLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  locationText: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginLeft: 4,
    fontWeight: Typography.weights.medium,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  serviceDate: {
    fontSize: Typography.xs,
    color: Colors.textTertiary,
  },
  availabilityBadge: {
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  availabilityText: {
    fontSize: Typography.xs,
    color: Colors.success,
    fontWeight: Typography.weights.semiBold,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: Typography.xl,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    fontWeight: Typography.weights.semiBold,
  },
  emptySubtext: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.base * 1.5,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  createServiceButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    ...Shadows.md,
  },
  createServiceButtonText: {
    color: Colors.textInverse,
    fontSize: Typography.base,
    fontWeight: Typography.weights.semiBold,
  },
  noticeContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    margin: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
  },
  noticeText: {
    flex: 1,
    fontSize: Typography.sm,
    color: Colors.warning + 'DD',
    marginLeft: Spacing.sm,
    lineHeight: Typography.sm * 1.5,
  },
});
