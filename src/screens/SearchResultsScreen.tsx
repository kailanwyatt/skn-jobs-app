import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Image,
  TextInput,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SearchService, SearchResult, SearchFilters } from '../services/searchService';
import { Island } from '../types';
import { useApp } from '../contexts/AppContext';
import { formatDateWithFallback } from '../utils/dateUtils';
import { useIsTablet, getGridColumns } from '../utils/responsiveUtils';

const { width } = Dimensions.get('window');

interface SearchResultsScreenProps {
  navigation: any;
  route: {
    params?: {
      query?: string;
      initialFilters?: SearchFilters;
    };
  };
}

export const SearchResultsScreen = ({
  navigation,
  route
}: SearchResultsScreenProps) => {
  const { categories } = useApp();
  const { query: initialQuery = '', initialFilters = {} } = route.params || {};
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'services' | 'jobs' | 'providers' | 'categories'>('all');
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'price' | 'date'>('relevance');
  const { isTablet, isLargeTablet, width: screenWidth } = useIsTablet();
  const gridColumns = getGridColumns(screenWidth);

  const searchService = SearchService.getInstance();

  useEffect(() => {
    performSearch();
  }, [query, filters]);

  const performSearch = async () => {
    if (!query.trim() || query.trim().length < 3) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const searchResults = await searchService.search(query, filters);
      const sortedResults = sortResults(searchResults);
      setResults(sortedResults);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sortResults = (results: SearchResult[]): SearchResult[] => {
    switch (sortBy) {
      case 'price':
        return [...results].sort((a, b) => (a.price || 0) - (b.price || 0));
      case 'date':
        return [...results].sort((a, b) => {
          const dateA = new Date(a.createdAt || '').getTime();
          const dateB = new Date(b.createdAt || '').getTime();
          return dateB - dateA;
        });
      default:
        return results; // Already sorted by relevance
    }
  };

  const handleFilterChange = (newFilters: Partial<SearchFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const getFilteredResults = () => {
    if (!results || !Array.isArray(results)) return [];
    
    switch (activeTab) {
      case 'services':
        return results.filter(result => result.type === 'service');
      case 'jobs':
        return results.filter(result => result.type === 'job');
      case 'providers':
        return results.filter(result => result.type === 'user');
      case 'categories':
        return results.filter(result => result.type === 'category');
      default:
        return results;
    }
  };

  const renderResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.resultCard}
      onPress={() => handleResultPress(item)}
    >
      <View style={styles.resultContent}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultTitle} numberOfLines={2}>{item.title}</Text>
          <View style={styles.resultTypeBadge}>
            <Text style={styles.resultTypeText}>
              {item.type === 'service' ? 'Service' :
               item.type === 'job' ? 'Job' :
               item.type === 'user' ? 'Provider' : 'Category'}
            </Text>
          </View>
        </View>
        
        {item.description && (
          <Text style={styles.resultDescription} numberOfLines={3}>
            {item.description}
          </Text>
        )}

        <View style={styles.resultMeta}>
          {item.price && (
            <View style={styles.resultPrice}>
              <Ionicons name="cash-outline" size={16} color="#2E7D32" />
              <Text style={styles.priceText}>
                ${item.price} {item.priceType === 'hourly' ? '/hour' : ''}
              </Text>
            </View>
          )}
          
          {item.location && (
            <View style={styles.resultLocation}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.locationText}>
                {item.location === 'both' ? 'Both Islands' :
                 item.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
              </Text>
            </View>
          )}
        </View>

        {item.provider && (
          <View style={styles.providerInfo}>
            <Image 
              source={{ uri: item.provider.profilePhoto || 'https://via.placeholder.com/40' }} 
              style={styles.providerAvatar} 
            />
            <Text style={styles.providerText}>by {item.provider.name}</Text>
          </View>
        )}

        {item.applicationsCount && (
          <View style={styles.applicationsBadge}>
            <Text style={styles.applicationsText}>{item.applicationsCount} applications</Text>
          </View>
        )}

        {item.createdAt && (
          <Text style={styles.dateText}>
            {formatDateWithFallback(item.createdAt)}
          </Text>
        )}
      </View>

      {item.images && item.images.length > 0 && (
        <Image source={{ uri: item.images[0] }} style={styles.resultImage} />
      )}
    </TouchableOpacity>
  );

  const handleResultPress = (result: SearchResult) => {
    switch (result.type) {
      case 'service':
        navigation.navigate('ServiceDetails', { 
          serviceId: result.id,
          serviceTitle: result.title 
        });
        break;
      case 'job':
        navigation.navigate('JobDetails', { 
          jobId: result.id,
          jobTitle: result.title 
        });
        break;
      case 'user':
        navigation.navigate('VendorProfile', { 
          vendorId: result.id,
          vendorName: result.title 
        });
        break;
      case 'category':
        navigation.navigate('CategoryDetails', { 
          categoryId: result.category,
          categoryName: result.title 
        });
        break;
    }
  };

  const renderFilterButton = (island: Island, label: string) => (
    <TouchableOpacity
      key={island}
      style={[
        styles.filterButton,
        filters.island === island && styles.filterButtonActive
      ]}
      onPress={() => handleFilterChange({ island: filters.island === island ? undefined : island })}
    >
      <Text style={[
        styles.filterButtonText,
        filters.island === island && styles.filterButtonTextActive
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderSortButton = (sort: typeof sortBy, label: string) => (
    <TouchableOpacity
      key={sort}
      style={[
        styles.sortButton,
        sortBy === sort && styles.sortButtonActive
      ]}
      onPress={() => setSortBy(sort)}
    >
      <Text style={[
        styles.sortButtonText,
        sortBy === sort && styles.sortButtonTextActive
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            placeholderTextColor="#999"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={performSearch}
          />
          <Ionicons name="search" size={20} color="#666" />
        </View>
      </View>

      {/* Island Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            {renderFilterButton('both', 'Both Islands')}
            {renderFilterButton('st_kitts', 'St. Kitts')}
            {renderFilterButton('nevis', 'Nevis')}
            
            <TouchableOpacity
              style={[
                styles.filterButton,
                showFilters && styles.filterButtonActive
              ]}
              onPress={() => setShowFilters(!showFilters)}
            >
              <Ionicons name="options-outline" size={16} color={showFilters ? "#fff" : "#666"} />
              <Text style={[
                styles.filterButtonText,
                showFilters && styles.filterButtonTextActive
              ]}>
                Categories
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* Category Filters */}
      {showFilters && (
        <View style={styles.categoryFiltersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categoryFilters}>
              {categories.map(category => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryFilterButton,
                    filters.category === category.id.toString() && styles.categoryFilterButtonActive
                  ]}
                  onPress={() => handleFilterChange({ 
                    category: filters.category === category.id.toString() ? undefined : category.id.toString()
                  })}
                >
                  <Text style={[
                    styles.categoryFilterText,
                    filters.category === category.id.toString() && styles.categoryFilterTextActive
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Sort Options */}
      <View style={styles.sortContainer}>
        <Text style={styles.sortLabel}>Sort by:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.sortRow}>
            {renderSortButton('relevance', 'Relevance')}
            {renderSortButton('price', 'Price')}
            {renderSortButton('date', 'Date')}
          </View>
        </ScrollView>
      </View>

      {/* Results Tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.tabsRow}>
            {[
              { key: 'all', label: 'All', count: results?.length || 0 },
              { key: 'services', label: 'Services', count: results?.filter(r => r.type === 'service').length || 0 },
              { key: 'jobs', label: 'Jobs', count: results?.filter(r => r.type === 'job').length || 0 },
              { key: 'providers', label: 'Providers', count: results?.filter(r => r.type === 'user').length || 0 },
              { key: 'categories', label: 'Categories', count: results?.filter(r => r.type === 'category').length || 0 }
            ].map(tab => (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.tabButton,
                  activeTab === tab.key && styles.tabButtonActive
                ]}
                onPress={() => setActiveTab(tab.key as any)}
              >
                <Text style={[
                  styles.tabText,
                  activeTab === tab.key && styles.tabTextActive
                ]}>
                  {tab.label}
                </Text>
                <View style={[
                  styles.tabCount,
                  activeTab === tab.key && styles.tabCountActive
                ]}>
                  <Text style={[
                    styles.tabCountText,
                    activeTab === tab.key && styles.tabCountTextActive
                  ]}>
                    {tab.count}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Results */}
      <View style={styles.resultsContainer}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF6B35" />
            <Text style={styles.loadingText}>Searching...</Text>
          </View>
        ) : query.trim() && query.trim().length < 3 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Type at least 3 characters</Text>
            <Text style={styles.emptySubtext}>
              Keep typing to search for services, jobs, and providers
            </Text>
          </View>
        ) : (
          <FlatList
            data={getFilteredResults().filter(item => item && item.id)}
            renderItem={renderResult}
              keyExtractor={(item) => item?.id?.toString() || 'unknown'}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.resultsList}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={64} color="#ccc" />
                <Text style={styles.emptyText}>No results found</Text>
                <Text style={styles.emptySubtext}>
                  Try adjusting your search terms or filters
                </Text>
                <TouchableOpacity
                  style={styles.clearFiltersButton}
                  onPress={() => {
                    setFilters({});
                    setQuery(initialQuery);
                  }}
                >
                  <Text style={styles.clearFiltersText}>Clear Filters</Text>
                </TouchableOpacity>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  filtersContainer: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#FF6B35',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    marginLeft: 4,
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  categoryFiltersContainer: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryFilters: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  categoryFilterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f8f8f8',
    marginRight: 8,
  },
  categoryFilterButtonActive: {
    backgroundColor: '#FF6B35',
  },
  categoryFilterText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  categoryFilterTextActive: {
    color: '#fff',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sortLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 12,
  },
  sortRow: {
    flexDirection: 'row',
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f8f8f8',
    marginRight: 8,
  },
  sortButtonActive: {
    backgroundColor: '#2E7D32',
  },
  sortButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  sortButtonTextActive: {
    color: '#fff',
  },
  tabsContainer: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
  },
  tabButtonActive: {
    backgroundColor: '#f0f8f0',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    marginRight: 6,
  },
  tabTextActive: {
    color: '#2E7D32',
    fontWeight: '600',
  },
  tabCount: {
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  tabCountActive: {
    backgroundColor: '#2E7D32',
  },
  tabCountText: {
    fontSize: 10,
    color: '#666',
    fontWeight: '600',
  },
  tabCountTextActive: {
    color: '#fff',
  },
  resultsContainer: {
    flex: 1,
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
  resultsList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultCard: {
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
  resultContent: {
    flex: 1,
    marginRight: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  resultTypeBadge: {
    backgroundColor: '#f0f8f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  resultTypeText: {
    fontSize: 10,
    color: '#2E7D32',
    fontWeight: '600',
  },
  resultDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  resultPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  priceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginLeft: 4,
  },
  resultLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  providerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  providerAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  providerText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  applicationsBadge: {
    backgroundColor: '#f0f8f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  applicationsText: {
    fontSize: 11,
    color: '#2E7D32',
    fontWeight: '500',
  },
  dateText: {
    fontSize: 12,
    color: '#999',
  },
  resultImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    marginBottom: 20,
  },
  clearFiltersButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  clearFiltersText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
