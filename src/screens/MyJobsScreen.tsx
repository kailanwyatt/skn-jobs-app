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

interface MyJobsScreenProps {
  navigation: any;
}

export const MyJobsScreen: React.FC<MyJobsScreenProps> = ({ navigation }) => {
  const { jobs, user, updateJob, deleteJob, banUser, banUserFromJob } = useApp();

  const handleBack = () => {
    navigation.goBack();
  };

  const handlePostNewJob = () => {
    navigation.navigate('PostJob');
  };

  const handleJobPress = (job: any) => {
    navigation.navigate('JobDetails', { jobId: job.id });
  };

  const handleEditJob = (job: any) => {
    Alert.alert(
      'Edit Job',
      'What would you like to edit?',
      [
        { text: 'Title', onPress: () => console.log('Edit title for job:', job.id) },
        { text: 'Description', onPress: () => console.log('Edit description for job:', job.id) },
        { text: 'Budget', onPress: () => console.log('Edit budget for job:', job.id) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleDeleteJob = (job: any) => {
    Alert.alert(
      'Delete Job',
      'Are you sure you want to delete this job? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteJob(job.id.toString());
              Alert.alert('Success', 'Job deleted successfully');
            } catch (error) {
              console.error('Delete job error:', error);
              Alert.alert('Error', 'Failed to delete job. Please try again.');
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

  // Filter jobs created by current user
  const myJobs = jobs.filter(job => job.client?.id === user?.id);

  const renderJobItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.jobCard} 
      onPress={() => handleJobPress(item)}
    >
      <View style={styles.jobHeader}>
        <Text style={styles.jobTitle} numberOfLines={2}>
          {decodeHtmlEntities(String(item.title || ''))}
        </Text>
        <View style={styles.jobActions}>
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => handleEditJob(item)}
          >
            <Ionicons name="create-outline" size={16} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => handleDeleteJob(item)}
          >
            <Ionicons name="trash-outline" size={16} color="#ff4444" />
          </TouchableOpacity>
          {/* Ban User Actions (for administrators) */}
          {user && user.roles && user.roles.includes('administrator') && (
            <>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => handleBanUserFromJob(item.id.toString(), item.client.id.toString(), item.client.name)}
              >
                <Ionicons name="ban" size={16} color="#ff9800" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => handleBanUser(item.client.id.toString(), item.client.name)}
              >
                <Ionicons name="shield" size={16} color="#9c27b0" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
      
      <Text style={styles.jobDescription} numberOfLines={3}>
        {decodeHtmlEntities(String(item.description || ''))}
      </Text>
      
      <View style={styles.jobMeta}>
        <View style={styles.jobBudget}>
          <Ionicons name="cash-outline" size={16} color="#2E7D32" />
          <Text style={styles.budgetText}>
            ${item.budget} {(item as any).budget_type === 'hourly' ? '/hour' : ''}
          </Text>
        </View>
        
        <View style={styles.jobLocation}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.locationText}>
            {(item as any).location === 'both' ? 'Both Islands' :
             (item as any).location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
          </Text>
        </View>
      </View>
      
      <View style={styles.jobFooter}>
        <Text style={styles.jobDate}>
          Posted {(item as any).created_at ? new Date((item as any).created_at).toLocaleDateString() : 'Unknown'}
        </Text>
        <View style={styles.applicationsBadge}>
          <Text style={styles.applicationsText}>
            {(item as any).applications_count || 0} applications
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
        <Text style={styles.headerTitle}>My Jobs</Text>
        <TouchableOpacity onPress={handlePostNewJob} style={styles.addButton}>
          <Ionicons name="add" size={24} color="#FF6B35" />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{myJobs.length}</Text>
          <Text style={styles.statLabel}>Total Jobs</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {myJobs.filter(job => (job as any).status === 'active').length}
          </Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {myJobs.reduce((total, job) => total + ((job as any).applications_count || 0), 0)}
          </Text>
          <Text style={styles.statLabel}>Applications</Text>
        </View>
      </View>

      {/* Jobs List */}
      <FlatList
        data={myJobs}
        renderItem={renderJobItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No jobs posted yet</Text>
            <Text style={styles.emptySubtext}>Start by posting your first job!</Text>
            <TouchableOpacity style={styles.postJobButton} onPress={handlePostNewJob}>
              <Text style={styles.postJobButtonText}>Post a Job</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Coming Soon Notice */}
      <View style={styles.noticeContainer}>
        <Ionicons name="information-circle" size={24} color="#FF6B35" />
        <Text style={styles.noticeText}>
          Advanced job management features are coming soon! You'll be able to edit jobs, manage applications, and track job performance.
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
  jobCard: {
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
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  jobActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 4,
    marginLeft: 8,
  },
  jobDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
    marginBottom: 12,
  },
  jobMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  jobBudget: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  budgetText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginLeft: 4,
  },
  jobLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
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
  postJobButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  postJobButtonText: {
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
