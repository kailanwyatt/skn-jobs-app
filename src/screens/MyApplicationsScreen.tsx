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
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { formatDateWithFallback } from '../utils/dateUtils';

interface MyApplicationsScreenProps {
  navigation: any;
}

interface Application {
  id: string;
  jobId: string;
  job?: {
    id: string;
    title?: string;
    description?: string;
    budget?: number;
    location?: string;
    client?: {
      id?: string;
      name?: string;
      profilePhoto?: string;
    };
  };
  coverMessage?: string;
  proposedPrice?: number;
  status?: 'pending' | 'accepted' | 'rejected';
  createdAt?: string;
}

export const MyApplicationsScreen: React.FC<MyApplicationsScreenProps> = ({ navigation }) => {
  const { user, getMyApplications, withdrawApplication, banUser, banUserFromJob, getConversations } = useApp();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const apps = await getMyApplications();
      setApplications(apps);
    } catch (error) {
      console.error('Error loading applications:', error);
      Alert.alert('Error', 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadApplications();
    setRefreshing(false);
  };

  const handleViewJob = (jobId: string) => {
    navigation.navigate('JobDetails', { jobId });
  };

  const handleContactClient = async (clientId: string, clientName: string) => {
    try {
      // Find existing conversation or create a new one
      const conversations = await getConversations();
      let conversation = conversations.find(conv => 
        conv.other_user.id.toString() === clientId.toString()
      );
      
      if (!conversation) {
        // If no conversation exists, we'll create one when the first message is sent
        // For now, navigate with the recipient info
        navigation.navigate('Chat', {
          conversationId: null, // Will be created on first message
          otherUser: {
            id: clientId,
            name: clientName,
            avatar: null
          }
        });
      } else {
        // Navigate to existing conversation
        navigation.navigate('Chat', {
          conversationId: conversation.id,
          otherUser: conversation.other_user
        });
      }
    } catch (error) {
      console.error('Error finding conversation:', error);
      // Fallback: navigate with recipient info
      navigation.navigate('Chat', {
        conversationId: null,
        otherUser: {
          id: clientId,
          name: clientName,
          avatar: null
        }
      });
    }
  };

  const handleWithdrawApplication = async (applicationId: string) => {
    Alert.alert(
      'Withdraw Application',
      'Are you sure you want to withdraw this application?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await withdrawApplication(applicationId);
              if (result.success) {
                Alert.alert('Success', result.message);
                await loadApplications();
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              console.error('Error withdrawing application:', error);
              Alert.alert('Error', 'Failed to withdraw application');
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return '#2E7D32';
      case 'rejected': return '#dc3545';
      default: return '#ffc107';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return 'checkmark-circle';
      case 'rejected': return 'close-circle';
      default: return 'time';
    }
  };

  const formatBudget = (budget: number) => {
    if (!budget || typeof budget !== 'number') return '$0';
    return `$${budget.toFixed(0)}`;
  };

  const formatLocation = (location: string) => {
    if (!location) return 'Unknown';
    switch (location) {
      case 'both': return 'Both Islands';
      case 'st_kitts': return 'St. Kitts';
      case 'nevis': return 'Nevis';
      default: return location;
    }
  };

  const renderApplication = ({ item }: { item: Application }) => {
    // Add safety checks for required properties
    if (!item || !item.job) {
      return (
        <View style={styles.applicationCard}>
          <Text style={styles.errorText}>Invalid application data</Text>
        </View>
      );
    }

    return (
      <View style={styles.applicationCard}>
      <View style={styles.applicationHeader}>
        <View style={styles.jobInfo}>
          <Text style={styles.jobTitle}>{item.job.title || 'Untitled Job'}</Text>
          <View style={styles.jobMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="cash-outline" size={14} color="#2E7D32" />
              <Text style={styles.metaText}>{formatBudget(item.job.budget || 0)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={14} color="#666" />
              <Text style={styles.metaText}>{formatLocation(item.job.location || '')}</Text>
            </View>
          </View>
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(item.status || 'pending') + '20' }
        ]}>
          <Ionicons 
            name={getStatusIcon(item.status || 'pending')} 
            size={16} 
            color={getStatusColor(item.status || 'pending')} 
          />
          <Text style={[
            styles.statusText,
            { color: getStatusColor(item.status || 'pending') }
          ]}>
            {(item.status || 'pending').charAt(0).toUpperCase() + (item.status || 'pending').slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.applicationContent}>
        <Text style={styles.coverMessage} numberOfLines={3}>
          {item.coverMessage || 'No cover message provided'}
        </Text>
        
        {item.proposedPrice && (
          <View style={styles.proposedPriceContainer}>
            <Text style={styles.proposedPriceLabel}>Your Proposed Price:</Text>
            <Text style={styles.proposedPrice}>${item.proposedPrice}</Text>
          </View>
        )}

        <View style={styles.clientInfo}>
          <View style={styles.clientAvatar}>
            <Text style={styles.avatarText}>
              {item.job?.client?.name ? item.job.client.name.charAt(0).toUpperCase() : ''}
            </Text>
          </View>
          <View style={styles.clientDetails}>
            <Text style={styles.clientName}>{item.job?.client?.name ? item.job.client.name : 'Unknown'}</Text>
            <Text style={styles.applicationDate}>
              Applied on {formatDateWithFallback(item.createdAt, 'Unknown date')}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.applicationActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleViewJob(item.jobId || '')}
        >
          <Ionicons name="eye-outline" size={16} color="#666" />
          <Text style={styles.actionButtonText}>View Job</Text>
        </TouchableOpacity>
        
        {item.job?.client?.id && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleContactClient(item.job!.client!.id!, item.job!.client!.name || 'Unknown')}
          >
            <Ionicons name="chatbubble-outline" size={16} color="#666" />
            <Text style={styles.actionButtonText}>Message Client</Text>
          </TouchableOpacity>
        )}

        {(item.status === 'pending') && (
          <TouchableOpacity
            style={[styles.actionButton, styles.withdrawButton]}
            onPress={() => handleWithdrawApplication(item.id || '')}
          >
            <Ionicons name="close-outline" size={16} color="#dc3545" />
            <Text style={[styles.actionButtonText, styles.withdrawButtonText]}>Withdraw</Text>
          </TouchableOpacity>
        )}

        {/* Ban User Actions (for administrators) */}
        {user && user.roles && user.roles.includes('administrator') && (
          <>
            {item.job?.client?.id && (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, styles.banButton]}
                  onPress={() => handleBanUserFromJob(item.jobId || '', item.job!.client!.id!, item.job!.client!.name || 'Unknown')}
                >
                  <Ionicons name="ban" size={16} color="#fff" />
                  <Text style={[styles.actionButtonText, styles.banButtonText]}>Ban from Job</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.globalBanButton]}
                  onPress={() => handleBanUser(item.job!.client!.id!, item.job!.client!.name || 'Unknown')}
                >
                  <Ionicons name="shield" size={16} color="#fff" />
                  <Text style={[styles.actionButtonText, styles.globalBanButtonText]}>Global Ban</Text>
                </TouchableOpacity>
              </>
            )}
          </>
        )}
      </View>
    </View>
    );
  };

  const getFilteredApplications = () => {
    return applications;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading applications...</Text>
      </View>
    );
  }

  const filteredApplications = getFilteredApplications();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Applications</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        {filteredApplications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-outline" size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No Applications Yet</Text>
            <Text style={styles.emptyText}>
              Your job applications will appear here. Start applying to jobs to see them here.
            </Text>
            <TouchableOpacity
              style={styles.browseJobsButton}
              onPress={() => navigation.navigate('Jobs')}
            >
              <Text style={styles.browseJobsButtonText}>Browse Jobs</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredApplications.filter(app => app && app.id)}
            renderItem={renderApplication}
            keyExtractor={(item) => item?.id || 'unknown'}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#2E7D32']}
                tintColor="#2E7D32"
              />
            }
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
  jobInfo: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  jobMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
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
    marginBottom: 12,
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
  clientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  clientAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#666',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  clientDetails: {
    flex: 1,
  },
  clientName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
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
  withdrawButton: {
    backgroundColor: '#fff5f5',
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
  withdrawButtonText: {
    color: '#dc3545',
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
    marginBottom: 24,
  },
  browseJobsButton: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseJobsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 16,
    color: '#dc3545',
    textAlign: 'center',
    padding: 20,
  },
});
