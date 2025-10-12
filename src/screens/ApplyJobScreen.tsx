import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

interface ApplyJobScreenProps {
  navigation: any;
  route: {
    params: {
      jobId: string;
    };
  };
}

export const ApplyJobScreen: React.FC<ApplyJobScreenProps> = ({ navigation, route }) => {
  const { jobId } = route.params;
  const { jobs, user, applyForJob, banUser, banUserFromJob } = useApp();
  const [coverMessage, setCoverMessage] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');
  const [loading, setLoading] = useState(false);

  const job = jobs.find(j => j.id.toString() === jobId.toString());

  if (!job) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Job not found</Text>
      </View>
    );
  }

  const handleApply = async () => {
    if (!coverMessage.trim()) {
      Alert.alert('Error', 'Please write a cover message');
      return;
    }

    if (coverMessage.trim().length < 20) {
      Alert.alert('Error', 'Cover message must be at least 20 characters long');
      return;
    }

    setLoading(true);

    try {
      const result = await applyForJob(
        jobId,
        coverMessage.trim(),
        proposedPrice ? parseFloat(proposedPrice) : undefined
      );

      if (result.success) {
        Alert.alert(
          'Application Submitted',
          'Your application has been submitted successfully. The client will review it and get back to you.',
          [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]
        );
      } else {
        Alert.alert('Error', result.message || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Apply job error:', error);
      Alert.alert('Error', 'Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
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

  const formatBudget = (budget: number) => {
    return `$${budget.toFixed(0)}`;
  };

  const formatLocation = (location: string) => {
    switch (location) {
      case 'both': return 'Both Islands';
      case 'st_kitts': return 'St. Kitts';
      case 'nevis': return 'Nevis';
      default: return location;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Apply for Job</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Job Summary */}
        <View style={styles.jobSummary}>
          <Text style={styles.jobTitle}>{job.title}</Text>
          <Text style={styles.jobDescription}>{job.description}</Text>
          
          <View style={styles.jobDetails}>
            <View style={styles.detailRow}>
              <Ionicons name="cash-outline" size={16} color="#2E7D32" />
              <Text style={styles.detailText}>Budget: {formatBudget(job.budget)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{formatLocation(job.location)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="person-outline" size={16} color="#666" />
              <Text style={styles.detailText}>Posted by {job.client?.name || 'Client'}</Text>
            </View>
          </View>
        </View>

        {/* Application Form */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cover Message *</Text>
            <Text style={styles.labelHint}>
              Tell the client why you're the right person for this job. Include your relevant experience and availability.
            </Text>
            <TextInput
              style={styles.textArea}
              placeholder="I'm interested in this job because..."
              value={coverMessage}
              onChangeText={setCoverMessage}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            <Text style={styles.characterCount}>
              {coverMessage.length}/500 characters
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Proposed Price (Optional)</Text>
            <Text style={styles.labelHint}>
              If you'd like to propose a different price than the budget, enter it here.
            </Text>
            <View style={styles.priceInputContainer}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="0"
                value={proposedPrice}
                onChangeText={setProposedPrice}
                keyboardType="numeric"
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.applyButton, loading && styles.disabledButton]}
            onPress={handleApply}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.applyButtonText}>Submit Application</Text>
            )}
          </TouchableOpacity>

          {/* Ban User Actions (for job posters) */}
          {user && user.roles && user.roles.includes('administrator') && (
            <View style={styles.banActions}>
              <TouchableOpacity 
                style={styles.banButton} 
                onPress={() => handleBanUserFromJob(jobId, job.client.id.toString(), job.client.name)}
              >
                <Text style={styles.banButtonText}>Ban Client from Job</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.globalBanButton} 
                onPress={() => handleBanUser(job.client.id.toString(), job.client.name)}
              >
                <Text style={styles.globalBanButtonText}>Global Ban Client</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  jobSummary: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  jobTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  jobDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
    marginBottom: 16,
  },
  jobDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  form: {
    backgroundColor: '#fff',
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
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  labelHint: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    minHeight: 120,
  },
  characterCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  currencySymbol: {
    fontSize: 16,
    color: '#666',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  priceInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    paddingRight: 12,
  },
  applyButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  applyButtonText: {
    color: '#fff',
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
    fontSize: 16,
    color: '#e74c3c',
    textAlign: 'center',
    marginTop: 50,
  },
});
