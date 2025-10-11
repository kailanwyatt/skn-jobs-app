import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { UserPreference } from '../types';
import { IslandToggle } from '../components/IslandToggle';
import { SearchSection } from '../components/SearchSection';
import { Header } from '../components/Header';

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

interface JobsScreenProps {
  navigation: any;
}

export const JobsScreen: React.FC<JobsScreenProps> = ({ navigation }) => {
  const { selectedIsland, services, jobs, categories, loading } = useApp();
  const [userPreference, setUserPreference] = useState<UserPreference>('looking');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredJobs = jobs.filter(job => {
    const matchesIsland = selectedIsland === 'both' || 
      job.location === selectedIsland || 
      job.location === 'both';
    const matchesCategory = !selectedCategory || (job as any).categories?.[0]?.name === selectedCategory;
    
    return matchesIsland && matchesCategory;
  });

  const filteredServices = services.filter(service => {
    const matchesIsland = selectedIsland === 'both' || 
      service.location === selectedIsland || 
      service.location === 'both';
    const matchesCategory = !selectedCategory || (service as any).categories?.[0]?.name === selectedCategory;
    
    return matchesIsland && matchesCategory;
  });

  const items = userPreference === 'looking' ? filteredJobs : filteredServices;
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedItems = items.slice(startIndex, endIndex);

  const renderJob = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.itemCard}
      onPress={() => navigation.navigate('JobDetails', { jobId: item.id })}
    >
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle} numberOfLines={2}>{decodeHtmlEntities(item.title)}</Text>
        <Text style={styles.itemDescription} numberOfLines={2}>{decodeHtmlEntities(item.description)}</Text>
        <View style={styles.itemMeta}>
          <View>
            <Ionicons name="cash-outline" size={16} color="#2E7D32" />
            <Text style={styles.itemPrice}>${(item as any).budget}</Text>
          </View>
          <View>
            <Ionicons name="location-outline" size={14} color="#666" />
            <Text style={styles.itemLocation}>
              {item.location === 'both' ? 'Both Islands' : 
               item.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
            </Text>
          </View>
        </View>
        <View style={styles.itemFooter}>
          <Text style={styles.itemDate}>
            {new Date((item as any).created_at).toLocaleDateString()}
          </Text>
          <View style={styles.applicationsBadge}>
            <Text style={styles.applicationsText}>{(item as any).applications_count} applications</Text>
          </View>
        </View>
      </View>
      {item.images && item.images.length > 0 && (
        <Image source={{ uri: item.images[0] }} style={styles.itemImage} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
      {/* Header with User Greeting */}
      <Header navigation={navigation} />

      {/* Island Toggle */}
      <IslandToggle />

      {/* Search Section */}
      <SearchSection 
        navigation={navigation} 
        placeholder={`Find ${userPreference === 'looking' ? 'jobs' : 'services'}...`}
        prompt={`${userPreference === 'looking' ? 'Looking for' : 'Offering'} ${userPreference === 'looking' ? 'jobs' : 'services'}`}
      />

      {/* Looking/Offering Toggle */}
      <View style={styles.preferenceContainer}>
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              userPreference === 'looking' && styles.activeToggle,
            ]}
            onPress={() => setUserPreference('looking')}
          >
            <Text
              style={[
                styles.toggleText,
                userPreference === 'looking' && styles.activeText,
              ]}
            >
              Looking for
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              userPreference === 'offering' && styles.activeToggle,
            ]}
            onPress={() => setUserPreference('offering')}
          >
            <Text
              style={[
                styles.toggleText,
                userPreference === 'offering' && styles.activeText,
              ]}
            >
              Offering
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
        >
          <TouchableOpacity
            style={[
              styles.categoryCard,
              !selectedCategory && styles.selectedCategoryCard,
            ]}
            onPress={() => setSelectedCategory(null)}
          >
            <View style={styles.categoryIcon}>
              <Ionicons name="grid-outline" size={24} color={!selectedCategory ? "#fff" : "#666"} />
            </View>
            <Text style={[
              styles.categoryName,
              !selectedCategory && styles.selectedCategoryText
            ]}>
              All
            </Text>
          </TouchableOpacity>
          {categories.slice(0, 6).map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryCard,
                selectedCategory === category.id.toString() && styles.selectedCategoryCard,
              ]}
              onPress={() => setSelectedCategory(category.id.toString())}
            >
              <View style={styles.categoryIcon}>
                <Ionicons name="briefcase-outline" size={24} color={selectedCategory === category.id.toString() ? "#fff" : "#666"} />
              </View>
              <Text style={[
                styles.categoryName,
                selectedCategory === category.id.toString() && styles.selectedCategoryText
              ]}>
                {decodeHtmlEntities(category.name)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('PostJob')}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="add-circle-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionTitle}>Post a Job</Text>
            <Text style={styles.actionSubtitle}>Get help with tasks</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CreateService')}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="briefcase-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionTitle}>Offer Services</Text>
            <Text style={styles.actionSubtitle}>Earn money</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Items List */}
      {paginatedItems.length > 0 && (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {userPreference === 'looking' ? 'Recent Job Requests' : 'Available Services'}
          </Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        {paginatedItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.itemCard}
            onPress={() => {
              if (userPreference === 'looking') {
                navigation.navigate('JobDetails', { 
                  jobId: item.id,
                  jobTitle: item.title 
                });
              } else {
                navigation.navigate('ServiceDetails', { 
                  serviceId: item.id,
                  serviceTitle: item.title 
                });
              }
            }}
          >
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle} numberOfLines={2}>{decodeHtmlEntities(item.title)}</Text>
              <Text style={styles.itemDescription} numberOfLines={2}>{decodeHtmlEntities(item.description)}</Text>
              <View style={styles.itemMeta}>
                <Text style={styles.itemPrice}>
                  {userPreference === 'looking' 
                    ? `Budget: $${(item as any).budget}` 
                    : `From $${(item as any).price}`
                  }
                </Text>
                <Text style={styles.itemLocation}>
                  {item.location === 'both' ? 'Both Islands' : 
                   item.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                </Text>
              </View>
              <View style={styles.itemFooter}>
                <Text style={styles.itemDate}>
                  {new Date((item as any).created_at).toLocaleDateString()}
                </Text>
                {userPreference === 'looking' && (
                  <View style={styles.applicationsBadge}>
                    <Text style={styles.applicationsText}>{(item as any).applications_count} applications</Text>
                  </View>
                )}
              </View>
            </View>
            {item.images && item.images.length > 0 && (
              <Image source={{ uri: item.images[0] }} style={styles.itemImage} />
            )}
          </TouchableOpacity>
        ))}
      </View>
      )}
      {/* Bottom Spacing */}
      {/* Pagination */}
      {totalPages > 1 && (
        <View style={styles.paginationContainer}>
          <TouchableOpacity
            style={[styles.paginationButton, currentPage === 1 && styles.paginationButtonDisabled]}
            onPress={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <Ionicons name="chevron-back" size={20} color={currentPage === 1 ? "#ccc" : "#FF6B35"} />
          </TouchableOpacity>
          
          <View style={styles.paginationInfo}>
            <Text style={styles.paginationText}>
              Page {currentPage} of {totalPages}
            </Text>
            <Text style={styles.paginationSubtext}>
              {startIndex + 1}-{Math.min(endIndex, items.length)} of {items.length} items
            </Text>
          </View>
          
          <TouchableOpacity
            style={[styles.paginationButton, currentPage === totalPages && styles.paginationButtonDisabled]}
            onPress={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            <Ionicons name="chevron-forward" size={20} color={currentPage === totalPages ? "#ccc" : "#FF6B35"} />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.bottomSpacing} />
    </ScrollView>
  </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  preferenceContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  activeToggle: {
    backgroundColor: '#FF6B35',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeText: {
    color: '#fff',
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  viewAllText: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '500',
  },
  categoriesScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 16,
    width: 80,
  },
  selectedCategoryCard: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    padding: 12,
    marginRight: 16,
    width: 80,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  selectedCategoryText: {
    color: '#fff',
    fontWeight: '600',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '48%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff5f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    fontWeight: '400',
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  itemContent: {
    flex: 1,
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  itemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
  },
  itemLocation: {
    fontSize: 12,
    color: '#666',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemDate: {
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
    fontSize: 11,
    color: '#2E7D32',
    fontWeight: '500',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  bottomSpacing: {
    height: 100,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#f8f9fa',
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  paginationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  paginationButtonDisabled: {
    backgroundColor: '#f0f0f0',
  },
  paginationInfo: {
    alignItems: 'center',
  },
  paginationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  paginationSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});
