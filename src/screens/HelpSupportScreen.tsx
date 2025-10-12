import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HelpSupportScreenProps {
  navigation: any;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    id: '1',
    question: 'How do I post a job?',
    answer: 'To post a job, go to the Jobs tab and tap the "+" button. Fill in the job details including title, description, budget, and location. You can also add photos to showcase your job better.'
  },
  {
    id: '2',
    question: 'How do I apply for a job?',
    answer: 'Browse jobs in the Jobs tab, tap on a job that interests you, and then tap "Apply Now". Fill in your application details including your proposed price and cover message.'
  },
  {
    id: '3',
    question: 'How do I create a service listing?',
    answer: 'Go to the Services tab and tap the "+" button. Fill in your service details including title, description, price, and location. Add photos to showcase your work.'
  },
  {
    id: '4',
    question: 'How do I contact other users?',
    answer: 'After applying to a job or viewing a service, you can contact the user through the chat feature. Messages are sent directly through the app.'
  },
  {
    id: '5',
    question: 'How do I manage my applications?',
    answer: 'Go to your Profile tab and tap "My Applications" to see all your job applications and their status. You can also withdraw applications if needed.'
  },
  {
    id: '6',
    question: 'How do I change my account settings?',
    answer: 'Go to Settings from your Profile tab. You can manage notifications, privacy settings, account information, and more.'
  },
  {
    id: '7',
    question: 'What if I have a problem with another user?',
    answer: 'You can block users or report inappropriate behavior through the Privacy & Security settings. Our team will review reports and take appropriate action.'
  },
  {
    id: '8',
    question: 'How do I delete my account?',
    answer: 'Go to Settings > Account Settings > Delete Account. This action is permanent and will remove all your data from the platform.'
  }
];

export const HelpSupportScreen: React.FC<HelpSupportScreenProps> = ({ navigation }) => {
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [reportMessage, setReportMessage] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);

  const handleBack = () => {
    navigation.goBack();
  };

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const handleContactSupport = () => {
    Alert.alert(
      'Contact Support',
      'Choose how you\'d like to contact us:',
      [
        { 
          text: 'Email', 
          onPress: () => Linking.openURL('mailto:support@sknjobs.com?subject=Support Request') 
        },
        { 
          text: 'Phone', 
          onPress: () => Linking.openURL('tel:+18694567890') 
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleReportBug = () => {
    setShowReportForm(true);
  };

  const submitBugReport = () => {
    if (!reportMessage.trim()) {
      Alert.alert('Error', 'Please describe the bug you encountered');
      return;
    }

    Alert.alert(
      'Bug Report Submitted',
      'Thank you for reporting this bug. Our development team will review it and work on a fix.',
      [
        { 
          text: 'OK', 
          onPress: () => {
            setReportMessage('');
            setShowReportForm(false);
          }
        }
      ]
    );
  };

  const handleRateApp = () => {
    Alert.alert(
      'Rate SKN Jobs',
      'We\'d love to hear your feedback! Please rate us on the App Store.',
      [
        { text: 'Later', style: 'cancel' },
        { 
          text: 'Rate Now', 
          onPress: () => {
            // In a real app, this would open the App Store rating page
            Alert.alert('Thank you!', 'Your rating helps us improve the app.');
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity style={styles.actionItem} onPress={handleContactSupport}>
          <View style={styles.actionInfo}>
            <Ionicons name="headset-outline" size={24} color="#FF6B35" />
            <View style={styles.actionText}>
              <Text style={styles.actionLabel}>Contact Support</Text>
              <Text style={styles.actionDescription}>Get help from our support team</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem} onPress={handleReportBug}>
          <View style={styles.actionInfo}>
            <Ionicons name="bug-outline" size={24} color="#dc3545" />
            <View style={styles.actionText}>
              <Text style={styles.actionLabel}>Report Bug</Text>
              <Text style={styles.actionDescription}>Report technical issues</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem} onPress={handleRateApp}>
          <View style={styles.actionInfo}>
            <Ionicons name="star-outline" size={24} color="#ffc107" />
            <View style={styles.actionText}>
              <Text style={styles.actionLabel}>Rate App</Text>
              <Text style={styles.actionDescription}>Share your feedback</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* FAQ Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        
        {faqData.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.faqItem}
            onPress={() => toggleFAQ(item.id)}
          >
            <View style={styles.faqHeader}>
              <Text style={styles.faqQuestion}>{item.question}</Text>
              <Ionicons 
                name={expandedFAQ === item.id ? "chevron-up" : "chevron-down"} 
                size={20} 
                color="#666" 
              />
            </View>
            {expandedFAQ === item.id && (
              <View style={styles.faqAnswer}>
                <Text style={styles.faqAnswerText}>{item.answer}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Contact Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        
        <View style={styles.contactItem}>
          <Ionicons name="mail-outline" size={24} color="#666" />
          <View style={styles.contactText}>
            <Text style={styles.contactLabel}>Email</Text>
            <Text style={styles.contactValue}>support@sknjobs.com</Text>
          </View>
        </View>

        <View style={styles.contactItem}>
          <Ionicons name="call-outline" size={24} color="#666" />
          <View style={styles.contactText}>
            <Text style={styles.contactLabel}>Phone</Text>
            <Text style={styles.contactValue}>+1 (869) 456-7890</Text>
          </View>
        </View>

        <View style={styles.contactItem}>
          <Ionicons name="time-outline" size={24} color="#666" />
          <View style={styles.contactText}>
            <Text style={styles.contactLabel}>Support Hours</Text>
            <Text style={styles.contactValue}>Monday - Friday, 9 AM - 5 PM AST</Text>
          </View>
        </View>
      </View>

      {/* Bug Report Modal */}
      {showReportForm && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Report Bug</Text>
              <TouchableOpacity onPress={() => setShowReportForm(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Describe the bug you encountered:</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Please provide details about the bug, including steps to reproduce it..."
                value={reportMessage}
                onChangeText={setReportMessage}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
            </View>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={() => setShowReportForm(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.submitButton} 
                onPress={submitBugReport}
              >
                <Text style={styles.submitButtonText}>Submit Report</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* App Info */}
      <View style={styles.infoContainer}>
        <Ionicons name="information-circle" size={20} color="#666" />
        <Text style={styles.infoText}>
          SKN Jobs v1.0.0 - Connecting St. Kitts and Nevis with local services and opportunities.
        </Text>
      </View>
    </ScrollView>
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
  section: {
    backgroundColor: '#fff',
    marginTop: 20,
    marginHorizontal: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    padding: 20,
    paddingBottom: 10,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  actionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionText: {
    marginLeft: 16,
    flex: 1,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: 14,
    color: '#666',
  },
  faqItem: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  faqAnswer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  faqAnswerText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  contactText: {
    marginLeft: 16,
    flex: 1,
  },
  contactLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
    minHeight: 120,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#FF6B35',
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    padding: 16,
    margin: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    lineHeight: 20,
  },
});
