import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { formatDateWithFallback } from '../utils/dateUtils';

interface ApplicationsScreenProps {
  navigation: any;
  route: {
    params: {
      jobId: string;
    };
  };
}

interface Application {
  id: string;
  jobId: string;
  providerId: string;
  provider: {
    id: string;
    name: string;
    email: string;
    profilePhoto?: string;
    bio?: string;
    rating?: number;
    totalJobs?: number;
  };
  coverMessage: string;
  proposedPrice?: number;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export const ApplicationsScreen: React.FC<ApplicationsScreenProps> = ({ navigation, route }) => {
  const { jobId } = route.params;
  const { jobs, getJobApplications, updateApplicationStatus, updateJobStatus, banUser, banUserFromJob } = useApp();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const job = jobs.find(j => j.id.toString() === jobId.toString());

  useEffect(() => {
    loadApplications();
  }, [jobId]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const apps = await getJobApplications(jobId);
      setApplications(apps);
    } catch (error) {
      console.error('Error loading applications:', error);
      Alert.alert('Error', 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptApplication = async (applicationId: string) => {
    Alert.alert(
      'Accept Application',
      'Are you sure you want to accept this application? This will reject all other applications for this job.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            try {
              setActionLoading(applicationId);
              await updateApplicationStatus(applicationId, 'accepted');
              await loadApplications(); // Refresh the list
              Alert.alert('Success', 'Application accepted successfully');
            } catch (error) {
              console.error('Error accepting application:', error);
              Alert.alert('Error', 'Failed to accept application');
            } finally {
              setActionLoading(null);
            }
          }
        }
      ]
    );
  };

  const handleRejectApplication = async (applicationId: string) => {
    Alert.alert(
      'Reject Application',
      'Are you sure you want to reject this application?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoading(applicationId);
              await updateApplicationStatus(applicationId, 'rejected');
              await loadApplications(); // Refresh the list
              Alert.alert('Success', 'Application rejected');
            } catch (error) {
              console.error('Error rejecting application:', error);
              Alert.alert('Error', 'Failed to reject application');
            } finally {
              setActionLoading(null);
            }
          }
        }
      ]
    );
  };

  const handleViewProviderProfile = (providerId: string) => {
    navigation.navigate('VendorProfile', {
      vendorId: providerId,
      vendorName: applications.find(app => app.providerId === providerId)?.provider.name
    });
  };

  const handleContactProvider = (providerId: string, providerName: string) => {
    navigation.navigate('Messages', {
      recipientId: providerId,
      recipientName: providerName
    });
  };

  const handleCloseJob = () => {
    Alert.alert(
      'Close Job',
      'Are you sure you want to close this job? This will prevent new applications and notify all pending applicants.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Close Job',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await updateJobStatus(jobId, 'closed');
              if (result.success) {
                Alert.alert('Success', 'Job has been closed successfully', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              console.error('Error closing job:', error);
              Alert.alert('Error', 'Failed to close job');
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
              setActionLoading(userId);
              await banUser(userId, 'Banned from job application');
              Alert.alert('Success', 'User banned successfully');
            } catch (error) {
              console.error('Error banning user:', error);
              Alert.alert('Error', 'Failed to ban user');
            } finally {
              setActionLoading(null);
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
              setActionLoading(userId);
              await banUserFromJob(jobId, userId);
              Alert.alert('Success', 'User banned from this job');
            } catch (error) {
              console.error('Error banning user from job:', error);
              Alert.alert('Error', 'Failed to ban user from job');
            } finally {
              setActionLoading(null);
            }
          }
        }
      ]
    );
  };

  const renderApplication = ({ item }: { item: Application }) => (
    <View style={styles.applicationCard}>
      <View style={styles.applicationHeader}>
        <View style={styles.providerInfo}>
          <View style={styles.providerAvatar}>
            <Text style={styles.avatarText}>
              {item.provider.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.providerDetails}>
            <Text style={styles.providerName}>{item.provider.name}</Text>
            <View style={styles.providerMeta}>
              {item.provider.rating && (
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.ratingText}>{item.provider.rating.toFixed(1)}</Text>
                </View>
              )}
              {item.provider.totalJobs && (
                <Text style={styles.jobsCount}>
                  {item.provider.totalJobs} jobs completed
                </Text>
              )}
            </View>
          </View>
        </View>
        <View style={[
          styles.statusBadge,
          item.status === 'accepted' && styles.statusAccepted,
          item.status === 'rejected' && styles.statusRejected,
        ]}>
          <Text style={[
            styles.statusText,
            item.status === 'accepted' && styles.statusTextAccepted,
            item.status === 'rejected' && styles.statusTextRejected,
          ]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.applicationContent}>
        <Text style={styles.coverMessage}>{item.coverMessage}</Text>
        
        {item.proposedPrice && (
          <View style={styles.proposedPriceContainer}>
            <Text style={styles.proposedPriceLabel}>Proposed Price:</Text>
            <Text style={styles.proposedPrice}>${item.proposedPrice}</Text>
          </View>
        )}

        <Text style={styles.applicationDate}>
          Applied on {formatDateWithFallback(item.createdAt)}
        </Text>
      </View>

      <View style={styles.applicationActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleViewProviderProfile(item.providerId)}
        >
          <Ionicons name="person-outline" size={16} color="#666" />
          <Text style={styles.actionButtonText}>View Profile</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleContactProvider(item.providerId, item.provider.name)}
        >
          <Ionicons name="chatbubble-outline" size={16} color="#666" />
          <Text style={styles.actionButtonText}>Message</Text>
        </TouchableOpacity>

        {item.status === 'pending' && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={() => handleAcceptApplication(item.id)}
              disabled={actionLoading === item.id}
            >
              {actionLoading === item.id ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark" size={16} color="#fff" />
                  <Text style={[styles.actionButtonText, styles.acceptButtonText]}>Accept</Text>
                </>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={() => handleRejectApplication(item.id)}
              disabled={actionLoading === item.id}
            >
              <Ionicons name="close" size={16} color="#fff" />
              <Text style={[styles.actionButtonText, styles.rejectButtonText]}>Reject</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          style={[styles.actionButton, styles.banButton]}
          onPress={() => handleBanUserFromJob(jobId, item.providerId, item.provider.name)}
          disabled={actionLoading === item.providerId}
        >
          <Ionicons name="ban" size={16} color="#fff" />
          <Text style={[styles.actionButtonText, styles.banButtonText]}>Ban from Job</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.globalBanButton]}
          onPress={() => handleBanUser(item.providerId, item.provider.name)}
          disabled={actionLoading === item.providerId}
        >
          <Ionicons name="shield" size={16} color="#fff" />
          <Text style={[styles.actionButtonText, styles.globalBanButtonText]}>Global Ban</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading applications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          Applications for "{job?.title || 'Job'}"
        </Text>
        <TouchableOpacity onPress={handleCloseJob} style={styles.closeJobButton}>
          <Ionicons name="close-circle" size={24} color="#ff4444" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {applications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-outline" size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No Applications Yet</Text>
            <Text style={styles.emptyText}>
              Applications from service providers will appear here when they apply for your job.
            </Text>
          </View>
        ) : (
          <FlatList
            data={applications}
            renderItem={renderApplication}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
          />
        )}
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  closeJobButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  listContainer: {
    paddingBottom: 20,
  },
  applicationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  applicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  providerInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  providerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  providerDetails: {
    flex: 1,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  providerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  ratingText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  jobsCount: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  statusAccepted: {
    backgroundColor: '#d4edda',
  },
  statusRejected: {
    backgroundColor: '#f8d7da',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  statusTextAccepted: {
    color: '#155724',
  },
  statusTextRejected: {
    color: '#721c24',
  },
  applicationContent: {
    marginBottom: 16,
  },
  coverMessage: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
    marginBottom: 12,
  },
  proposedPriceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  proposedPriceLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  proposedPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
  },
  applicationDate: {
    fontSize: 12,
    color: '#999',
  },
  applicationActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  acceptButton: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  rejectButton: {
    backgroundColor: '#dc3545',
    borderColor: '#dc3545',
  },
  banButton: {
    backgroundColor: '#ff9800',
    borderColor: '#ff9800',
  },
  globalBanButton: {
    backgroundColor: '#9c27b0',
    borderColor: '#9c27b0',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  acceptButtonText: {
    color: '#fff',
  },
  rejectButtonText: {
    color: '#fff',
  },
  banButtonText: {
    color: '#fff',
  },
  globalBanButtonText: {
    color: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 22,
  },
});
