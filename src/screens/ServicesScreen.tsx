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
import { IslandToggle } from '../components/IslandToggle';
import { SearchSection } from '../components/SearchSection';
import { Header } from '../components/Header';
import { Categories } from '../components/Categories';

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

interface ServicesScreenProps {
  navigation: any;
}

export const ServicesScreen: React.FC<ServicesScreenProps> = ({ navigation }) => {
  const { selectedIsland, services, jobs, loading, categories, user, isAuthenticated } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredServices = services.filter(service => {
    const matchesIsland = selectedIsland === 'both' || 
      service.location === selectedIsland || 
      service.location === 'both';
    const matchesCategory = !selectedCategory || 
      service.categories?.some(cat => cat.id.toString() === selectedCategory);
    
    return matchesIsland && matchesCategory;
  });

  const filteredJobs = jobs.filter(job => {
    const matchesIsland = selectedIsland === 'both' || 
      job.location === selectedIsland || 
      job.location === 'both';
    const matchesCategory = !selectedCategory || 
      job.categories?.some(cat => cat.id.toString() === selectedCategory);
    
    return matchesIsland && matchesCategory;
  });

  const items = [...filteredJobs, ...filteredServices];
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedItems = items.slice(startIndex, endIndex);

  const renderService = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.serviceCard}
      onPress={() => navigation.navigate('ServiceDetails', { serviceId: item.id })}
    >
      <View style={styles.serviceContent}>
        <Text style={styles.serviceTitle} numberOfLines={2}>{decodeHtmlEntities(item.title)}</Text>
        <Text style={styles.serviceDescription} numberOfLines={2}>{decodeHtmlEntities(item.description)}</Text>
        <View style={styles.serviceMeta}>
          <View style={styles.servicePrice}>
            <Ionicons name="cash-outline" size={16} color="#2E7D32" />
            <Text style={styles.priceText}>
              ${(item as any).price} {(item as any).price_type === 'hourly' ? '/hour' : ''}
            </Text>
          </View>
        </View>
        <View style={styles.serviceFooter}>
          <Text style={styles.providerName}>by {item.provider.name}</Text>
          <View style={styles.locationBadge}>
            <Text style={styles.locationBadgeText}>
              {item.location === 'both' ? 'Both Islands' : 
               item.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
            </Text>
          </View>
        </View>
      </View>
      {item.images && item.images.length > 0 && (
        <Image source={{ uri: item.images[0] }} style={styles.serviceImage} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
      {/* Header with User Greeting */}
      <Header 
        navigation={navigation}
        showNotifications={true}
        showProfile={true}
        userName={isAuthenticated && user ? user.display_name || user.first_name || 'User' : 'Guest'}
        userImage={isAuthenticated && user && user.avatar_url ? user.avatar_url : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60'}
        showGoBack={false}
      />

      {/* Search Section */}
      <SearchSection 
        navigation={navigation} 
        placeholder="Find jobs and services..."
        prompt="Browse jobs and services"
      />


      {/* Categories */}
      <Categories 
        categories={categories}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
        showAll={true}
        maxItems={6}
        navigation={navigation}
      />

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
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Jobs and Services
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
              // Check if it's a job or service based on properties
              if ('budget' in item) {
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
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle} numberOfLines={2}>{decodeHtmlEntities(item.title)}</Text>
                <View style={styles.itemTypeBadge}>
                  <Text style={styles.itemTypeText}>
                    {'budget' in item ? 'Job' : 'Service'}
                  </Text>
                </View>
              </View>
              
              {/* Category */}
              {item.categories && item.categories.length > 0 && (
                <View style={styles.categoryContainer}>
                  <Ionicons name="pricetag-outline" size={12} color="#666" />
                  <Text style={styles.categoryText}>
                    {decodeHtmlEntities(item.categories[0].name)}
                  </Text>
                </View>
              )}
              
              <Text style={styles.itemDescription} numberOfLines={2}>{decodeHtmlEntities(item.description)}</Text>
              <View style={styles.itemMeta}>
                <Text style={styles.itemPrice}>
                  {'budget' in item 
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
                {'budget' in item && (
                  <View style={styles.applicationsBadge}>
                    <Text style={styles.applicationsText}>{(item as any).applications_count || 0} applications</Text>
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
  serviceCard: {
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
  serviceContent: {
    flex: 1,
    marginRight: 12,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  serviceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  servicePrice: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
    marginLeft: 4,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  providerName: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  locationBadge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  locationBadgeText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  serviceImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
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
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
    lineHeight: 20,
  },
  itemTypeBadge: {
    backgroundColor: '#f0f8f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  itemTypeText: {
    fontSize: 10,
    color: '#2E7D32',
    fontWeight: '600',
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    fontWeight: '500',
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
