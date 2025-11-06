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
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { IslandToggle } from '../components/IslandToggle';
import { SearchSection } from '../components/SearchSection';
import { Header } from '../components/Header';
import { formatJoinedDate } from '../utils/dateUtils';
import { useIsTablet, getGridColumns } from '../utils/responsiveUtils';

// Utility function to decode HTML entities
const decodeHtmlEntities = (text: string): string => {
  return text ? text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ') : '';
};

interface WorkersScreenProps {
  navigation: any;
}

export const WorkersScreen: React.FC<WorkersScreenProps> = ({ navigation }) => {
  const { selectedIsland, users, loading } = useApp();
  const [currentPage, setCurrentPage] = useState(1);
  const { isTablet, isLargeTablet, width: screenWidth } = useIsTablet();
  const gridColumns = getGridColumns(screenWidth);
  const itemsPerPage = isTablet ? (isLargeTablet ? 12 : 9) : 10;

  const filteredWorkers = users.filter(user => {
    const matchesIsland = selectedIsland === 'both' || 
      user.location === selectedIsland || 
      user.location === 'both';
    
    return matchesIsland;
  });

  const totalPages = Math.ceil(filteredWorkers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedWorkers = filteredWorkers.slice(startIndex, endIndex);

  const renderWorker = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.workerCard}
      onPress={() => navigation.navigate('VendorProfile', { 
        vendorId: item.id,
        vendorName: item.display_name
      })}
    >
      <Image 
        source={{ uri: item.avatar_url || 'https://via.placeholder.com/60' }} 
        style={styles.workerImage} 
      />
      <View style={styles.workerContent}>
        <Text style={styles.workerName}>{decodeHtmlEntities(String(item.display_name || ''))}</Text>
        <Text style={styles.workerBio} numberOfLines={2}>
          {decodeHtmlEntities(String(item.bio || 'No bio available'))}
        </Text>
        <View style={styles.workerMeta}>
          <View style={styles.workerLocation}>
            <Ionicons name="location-outline" size={14} color="#666" />
            <Text style={styles.locationText}>
              {item.location === 'both' ? 'Both Islands' : 
               item.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
            </Text>
          </View>
          <View style={styles.workerServices}>
            <Ionicons name="briefcase-outline" size={14} color="#FF6B35" />
            <Text style={styles.servicesText}>
              {item.total_services || 0} Services
            </Text>
          </View>
        </View>
        <View style={styles.workerFooter}>
          <Text style={styles.joinedDate}>
            {formatJoinedDate(item.registered_date)}
          </Text>
          <TouchableOpacity style={styles.contactButton}>
            <Text style={styles.contactButtonText}>Contact</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    return (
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
            {startIndex + 1}-{Math.min(endIndex, filteredWorkers.length)} of {filteredWorkers.length} providers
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
    );
  };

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
        placeholder="Find service providers..."
        prompt="Find skilled workers"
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
            <Text style={styles.actionTitle}>Join as Provider</Text>
            <Text style={styles.actionSubtitle}>Earn money</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Service Providers List */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Service Providers</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Workers')}>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        
        {loading.users ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2E7D32" />
            <Text style={styles.loadingText}>Loading service providers...</Text>
          </View>
        ) : paginatedWorkers.length > 0 ? (
          isTablet ? (
            <View style={[styles.workersGrid, {
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 16,
            }]}>
              {paginatedWorkers.map((worker) => (
                <TouchableOpacity
                  key={worker.id}
                  style={[styles.workerCard, {
                    width: `${100 / gridColumns}%`,
                    minWidth: 280,
                    maxWidth: isLargeTablet ? '32%' : '48%',
                  }]}
                  onPress={() => navigation.navigate('VendorProfile', { 
                    vendorId: worker.id,
                    vendorName: worker.display_name
                  })}
                >
                  <Image 
                    source={{ uri: worker.avatar_url || 'https://via.placeholder.com/60' }} 
                    style={styles.workerImage} 
                  />
                  <View style={styles.workerContent}>
                    <Text style={styles.workerName}>{decodeHtmlEntities(String(worker.display_name || ''))}</Text>
                    <Text style={styles.workerBio} numberOfLines={2}>
                      {decodeHtmlEntities(String(worker.bio || 'No bio available'))}
                    </Text>
                    <View style={styles.workerMeta}>
                      <View style={styles.workerLocation}>
                        <Ionicons name="location-outline" size={14} color="#666" />
                        <Text style={styles.locationText}>
                          {worker.location === 'both' ? 'Both Islands' : 
                           worker.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.workerFooter}>
                      <Text style={styles.joinedDate}>
                        {formatJoinedDate(worker.registered_date)}
                      </Text>
                      <TouchableOpacity style={styles.contactButton}>
                        <Text style={styles.contactButtonText}>Contact</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <>
              {paginatedWorkers.map((worker) => (
                <TouchableOpacity
                  key={worker.id}
                  style={styles.workerCard}
                  onPress={() => navigation.navigate('VendorProfile', { 
                    vendorId: worker.id,
                    vendorName: worker.display_name
                  })}
                >
                  <Image 
                    source={{ uri: worker.avatar_url || 'https://via.placeholder.com/60' }} 
                    style={styles.workerImage} 
                  />
                  <View style={styles.workerContent}>
                    <Text style={styles.workerName}>{decodeHtmlEntities(String(worker.display_name || ''))}</Text>
                    <Text style={styles.workerBio} numberOfLines={2}>
                      {decodeHtmlEntities(String(worker.bio || 'No bio available'))}
                    </Text>
                    <View style={styles.workerMeta}>
                      <View style={styles.workerLocation}>
                        <Ionicons name="location-outline" size={14} color="#666" />
                        <Text style={styles.locationText}>
                          {worker.location === 'both' ? 'Both Islands' : 
                           worker.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.workerFooter}>
                      <Text style={styles.joinedDate}>
                        {formatJoinedDate(worker.registered_date)}
                      </Text>
                      <TouchableOpacity style={styles.contactButton}>
                        <Text style={styles.contactButtonText}>Contact</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )
        ) : (
          <View style={styles.noResultsContainer}>
            <Ionicons name="people-outline" size={50} color="#ccc" />
            <Text style={styles.noResultsText}>No service providers found for selected location.</Text>
          </View>
        )}
      </View>

      {/* Pagination */}
      {renderPagination()}

      {/* Bottom Spacing */}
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
  workerCard: {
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
  workerImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  workerContent: {
    flex: 1,
  },
  workerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  workerBio: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  workerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  workerServices: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  servicesText: {
    fontSize: 12,
    color: '#FF6B35',
    marginLeft: 4,
    fontWeight: '600',
  },
  workerLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  workerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  joinedDate: {
    fontSize: 12,
    color: '#999',
  },
  contactButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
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
  bottomSpacing: {
    height: 100,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  noResultsContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultsText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});