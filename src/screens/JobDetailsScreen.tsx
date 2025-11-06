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
import { formatJoinedDate, formatDateWithFallback } from '../utils/dateUtils';

const { width } = Dimensions.get('window');

interface JobDetailsScreenProps {
  navigation: any;
  route: any;
}

export const JobDetailsScreen: React.FC<JobDetailsScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { jobId } = route.params;
  const { jobs, users, banUser, banUserFromJob, getConversations } = useApp();
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const job = jobs.find(j => j.id.toString() === jobId.toString());
  
  if (!job) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Job not found</Text>
      </View>
    );
  }

  const handleApplyJob = () => {
    navigation.navigate('ApplyJob', { jobId: job.id });
  };

  const handleContactClient = async () => {
    try {
      // Find existing conversation or create a new one
      const conversations = await getConversations();
      let conversation = conversations.find(conv => 
        conv.other_user.id.toString() === job.client.id.toString()
      );
      
      if (!conversation) {
        // If no conversation exists, we'll create one when the first message is sent
        navigation.navigate('Chat', {
          conversationId: null, // Will be created on first message
          otherUser: {
            id: job.client.id,
            name: job.client.name,
            avatar: job.client.profilePhoto || job.client.avatar || job.client.avatar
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
          id: job.client.id,
          name: job.client.name,
          avatar: job.client.profilePhoto || job.client.avatar
        }
      });
    }
  };

  const handleViewClientProfile = () => {
    navigation.navigate('VendorProfile', { 
      vendorId: job.client.id,
      vendorName: job.client.name 
    });
  };

  const handleImagePress = (index: number) => {
    setSelectedImageIndex(index);
    setImageModalVisible(true);
  };

  const handleCloseImageModal = () => {
    setImageModalVisible(false);
  };

  const handleViewApplications = () => {
    navigation.navigate('Applications', { jobId: job.id });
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
      {job.images && job.images.length > 0 && (
        <TouchableOpacity onPress={() => handleImagePress(0)}>
          <Image source={{ uri: job.images[0] }} style={styles.headerImage} />
        </TouchableOpacity>
      )}

      {/* Job Info */}
      <View style={styles.content}>
        <Text style={styles.title}>{job.title}</Text>
        
        <View style={styles.metaInfo}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Budget</Text>
            <Text style={styles.budget}>
              ${job.budget} {job.budget_type === 'hourly' ? '/hour' : ''}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Location</Text>
            <Text style={styles.location}>
              {job.location === 'both' ? 'Both Islands' : 
               job.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Applications</Text>
            <Text style={styles.applications}>{job.applications_count || 0}</Text>
          </View>
        </View>

        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, styles.statusOpen]}>
            <Text style={styles.statusText}>OPEN</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Description</Text>
          <Text style={styles.description}>{job.description}</Text>
        </View>

        {/* Client Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Posted by</Text>
          <TouchableOpacity style={styles.clientCard} onPress={handleViewClientProfile}>
            <Image 
              source={{ uri: job.client.avatar }} 
              style={styles.clientImage} 
            />
            <View style={styles.clientInfo}>
              <Text style={styles.clientName}>{job.client.name}</Text>
              <Text style={styles.clientBio} numberOfLines={2}>
                No bio available
              </Text>
              <View style={styles.clientStats}>
                <Text style={styles.clientJobs}>
                  {job.client.jobs_count || 0} jobs posted
                </Text>
                <Text style={styles.clientJoined}>
                  {formatJoinedDate(job.client.joined_date)}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Job Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Details</Text>
          <View style={styles.detailsList}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Posted</Text>
              <Text style={styles.detailValue}>
                {formatDateWithFallback(job.created_at)}
              </Text>
            </View>
            {job.deadline && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Deadline</Text>
                <Text style={styles.detailValue}>
                  {formatDateWithFallback(job.deadline)}
                </Text>
              </View>
            )}
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Category</Text>
              <Text style={styles.detailValue}>General</Text>
            </View>
          </View>
        </View>

        {/* Gallery */}
        {job.images && job.images.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Images</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {job.images.map((image, index) => (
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
          <TouchableOpacity style={styles.applyButton} onPress={handleApplyJob}>
            <Text style={styles.applyButtonText}>Apply for Job</Text>
          </TouchableOpacity>
        </View>

      </View>
      
      {/* Image Modal */}
      <ImageModal
        visible={imageModalVisible}
        images={job.images || []}
        initialIndex={selectedImageIndex}
        onClose={handleCloseImageModal}
        title="Job Gallery"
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
    marginBottom: 16,
  },
  metaItem: {
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  budget: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  location: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  applications: {
    fontSize: 14,
    color: '#ff9800',
    fontWeight: '500',
  },
  statusContainer: {
    marginBottom: 24,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusOpen: {
    backgroundColor: '#e8f5e8',
  },
  statusInProgress: {
    backgroundColor: '#fff3e0',
  },
  statusCompleted: {
    backgroundColor: '#e3f2fd',
  },
  statusCancelled: {
    backgroundColor: '#ffebee',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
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
  clientCard: {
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
  clientImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  clientBio: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  clientStats: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  clientJobs: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  clientJoined: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  detailsList: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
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
  applyButton: {
    flex: 1,
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginRight: 8,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
  applicationsButton: {
    flex: 1,
    backgroundColor: '#ff9800',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginRight: 8,
  },
  applicationsButtonText: {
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
