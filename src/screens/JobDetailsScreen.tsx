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
  const { userPreference, jobs, users } = useApp();

  const job = jobs.find(j => j.id.toString() === jobId.toString());
  
  if (!job) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Job not found</Text>
      </View>
    );
  }

  const handleApplyJob = () => {
    if (userPreference === 'offering') {
      navigation.navigate('ApplyJob', { jobId: job.id });
    } else {
      // Show message that only providers can apply
      alert('Only service providers can apply for jobs. Switch to "I\'m Offering" mode.');
    }
  };

  const handleContactClient = () => {
    navigation.navigate('Messages', { 
      recipientId: job.client.id,
      recipientName: job.client.name 
    });
  };

  const handleViewClientProfile = () => {
    navigation.navigate('VendorProfile', { 
      vendorId: job.client.id,
      vendorName: job.client.name 
    });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header Image */}
      {job.images && job.images.length > 0 && (
        <Image source={{ uri: job.images[0] }} style={styles.headerImage} />
      )}

      {/* Job Info */}
      <View style={styles.content}>
        <Text style={styles.title}>{job.title}</Text>
        
        <View style={styles.metaInfo}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Budget</Text>
            <Text style={styles.budget}>
              ${job.budget} {job.budgetType === 'hourly' ? '/hour' : ''}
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
            <Text style={styles.applications}>{job.applicationsCount}</Text>
          </View>
        </View>

        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, styles[`status${(job.status || 'active').charAt(0).toUpperCase() + (job.status || 'active').slice(1).replace('_', '')}`]]}>
            <Text style={styles.statusText}>{(job.status || 'active').replace('_', ' ').toUpperCase()}</Text>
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
              source={{ uri: job.client.profilePhoto }} 
              style={styles.clientImage} 
            />
            <View style={styles.clientInfo}>
              <Text style={styles.clientName}>{job.client.name}</Text>
              <Text style={styles.clientBio} numberOfLines={2}>
                {job.client.bio}
              </Text>
              <View style={styles.clientStats}>
                <Text style={styles.clientJobs}>
                  {job.client.totalJobs} jobs posted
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
                {new Date(job.createdAt).toLocaleDateString()}
              </Text>
            </View>
            {job.deadline && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Deadline</Text>
                <Text style={styles.detailValue}>
                  {new Date(job.deadline).toLocaleDateString()}
                </Text>
              </View>
            )}
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Category</Text>
              <Text style={styles.detailValue}>{job.category}</Text>
            </View>
            {job.subcategory && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Subcategory</Text>
                <Text style={styles.detailValue}>{job.subcategory}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Gallery */}
        {job.images && job.images.length > 1 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Images</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {job.images.slice(1).map((image, index) => (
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
          {userPreference === 'offering' ? (
            <TouchableOpacity style={styles.applyButton} onPress={handleApplyJob}>
              <Text style={styles.applyButtonText}>Apply for Job</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.contactButton} onPress={handleContactClient}>
              <Text style={styles.contactButtonText}>Contact Client</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.profileButton} onPress={handleViewClientProfile}>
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  clientJobs: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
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
