import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Modal,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SearchService, SearchResult, SearchSuggestion, SearchFilters } from '../services/searchService';
import { Island } from '../types';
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

const { width, height } = Dimensions.get('window');

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
  onResultPress: (result: SearchResult) => void;
  initialQuery?: string;
  navigation?: any;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  visible,
  onClose,
  onResultPress,
  initialQuery = '',
  navigation
}) => {
  const { categories } = useApp();
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'services' | 'jobs' | 'providers' | 'categories'>('all');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  
  const searchService = SearchService.getInstance();
  const inputRef = useRef<TextInput>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (visible) {
      // Focus input when modal opens
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      
      // Load initial suggestions
      loadSuggestions('');
    }
  }, [visible]);

  useEffect(() => {
    if (query.trim()) {
      // Debounce search
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      
      searchTimeoutRef.current = setTimeout(() => {
        performSearch();
      }, 300);
    } else {
      setResults([]);
      loadSuggestions('');
    }
  }, [query, filters]);

  const loadSuggestions = (searchQuery: string) => {
    const newSuggestions = searchService.getSuggestions(searchQuery);
    setSuggestions(newSuggestions);
  };

  const performSearch = async () => {
    if (!query.trim()) return;

    // Don't search if query is too short
    if (query.trim().length < 3) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const searchResults = await searchService.search(query, filters);
      setResults(searchResults);
      searchService.addRecentSearch(query);
      
      // Don't automatically navigate - let users tap on results instead
      // This prevents the flicker/page change experience
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleQueryChange = (text: string) => {
    setQuery(text);
    loadSuggestions(text);
  };

  const handleSuggestionPress = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    setSuggestions([]);
  };

  const handleResultPress = (result: SearchResult) => {
    onResultPress(result);
    onClose();
  };

  const handleFilterChange = (newFilters: Partial<SearchFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setSuggestions([]);
  };

  const getFilteredResults = () => {
    if (!query.trim() || !results || !Array.isArray(results)) return [];
    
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

  const renderSuggestion = ({ item }: { item: SearchSuggestion }) => (
    <TouchableOpacity
      style={styles.suggestionItem}
      onPress={() => handleSuggestionPress(item)}
    >
      <View style={styles.suggestionIcon}>
        <Ionicons
          name={
            item.type === 'recent' ? 'time-outline' :
            item.type === 'popular' ? 'trending-up-outline' :
            item.type === 'category' ? 'grid-outline' :
            item.type === 'service' ? 'briefcase-outline' :
            'document-text-outline'
          }
          size={20}
          color="#666"
        />
      </View>
      <View style={styles.suggestionContent}>
        <Text style={styles.suggestionText}>{item.text}</Text>
        {item.count && (
          <Text style={styles.suggestionCount}>{item.count} services</Text>
        )}
      </View>
      {item.type === 'recent' && (
        <TouchableOpacity onPress={() => searchService.clearRecentSearches()}>
          <Ionicons name="close" size={16} color="#999" />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  const renderResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.resultItem}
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
          <Text style={styles.resultDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        <View style={styles.resultMeta}>
          {item.price && (
            <View style={styles.resultPrice}>
              <Ionicons name="cash-outline" size={14} color="#2E7D32" />
              <Text style={styles.priceText}>
                ${item.price} {item.priceType === 'hourly' ? '/hour' : ''}
              </Text>
            </View>
          )}
          
          {item.location && (
            <View style={styles.resultLocation}>
              <Ionicons name="location-outline" size={14} color="#666" />
              <Text style={styles.locationText}>
                {item.location === 'both' ? 'Both Islands' :
                 item.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
              </Text>
            </View>
          )}
        </View>

        {item.provider && (
          <Text style={styles.providerText}>by {item.provider.display_name || item.provider.first_name || 'Unknown'}</Text>
        )}
      </View>

      {item.images && item.images.length > 0 && (
        <Image source={{ uri: item.images[0] }} style={styles.resultImage} />
      )}
    </TouchableOpacity>
  );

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

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
            <TextInput
              ref={inputRef}
              style={styles.searchInput}
              placeholder="Search services, jobs, providers..."
              placeholderTextColor="#999"
              value={query}
              onChangeText={handleQueryChange}
              returnKeyType="search"
              onSubmitEditing={performSearch}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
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
                  More
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* Extended Filters */}
        {showFilters && (
          <View style={styles.extendedFilters}>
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
                      {decodeHtmlEntities(category.name)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Results Tabs */}
        {query.trim() && (
          <View style={styles.tabsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.tabsRow}>
                {[
                  { key: 'all', label: 'All' },
                  { key: 'services', label: 'Services' },
                  { key: 'jobs', label: 'Jobs' },
                  { key: 'providers', label: 'Providers' },
                  { key: 'categories', label: 'Categories' }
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
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Content */}
        <View style={styles.content}>
          {isSearching ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#FF6B35" />
              <Text style={styles.loadingText}>Searching...</Text>
            </View>
          ) : query.trim() && query.trim().length < 3 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>Type at least 3 characters</Text>
              <Text style={styles.emptySubtext}>Keep typing to search for services, jobs, and providers</Text>
            </View>
          ) : query.trim() ? (
            <>
              <FlatList
                data={getFilteredResults().filter(item => item && item.id)}
                renderItem={renderResult}
                keyExtractor={(item) => item?.id?.toString() || 'unknown'}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Ionicons name="search-outline" size={48} color="#ccc" />
                    <Text style={styles.emptyText}>No results found</Text>
                    <Text style={styles.emptySubtext}>Try adjusting your search terms or filters</Text>
                  </View>
                }
              />
              {getFilteredResults().length > 0 && (
                <TouchableOpacity
                  style={styles.viewAllButton}
                  onPress={() => {
                    if (navigation) {
                      navigation.navigate('SearchResults', {
                        query: query,
                        initialFilters: filters
                      });
                      onClose();
                    }
                  }}
                >
                  <Text style={styles.viewAllButtonText}>View All Results</Text>
                  <Ionicons name="arrow-forward" size={16} color="#FF6B35" />
                </TouchableOpacity>
              )}
            </>
          ) : (
            <View style={styles.suggestionsContainer}>
              <Text style={styles.suggestionsTitle}>Suggestions</Text>
              <FlatList
                data={suggestions.filter(item => item && item.id)}
                renderItem={renderSuggestion}
                keyExtractor={(item) => item?.id?.toString() || 'unknown'}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Ionicons name="search-outline" size={48} color="#ccc" />
                    <Text style={styles.emptyText}>Start typing to search</Text>
                    <Text style={styles.emptySubtext}>Find services, jobs, and providers</Text>
                  </View>
                }
              />
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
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
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    marginLeft: 8,
  },
  cancelButton: {
    paddingVertical: 8,
  },
  cancelText: {
    fontSize: 16,
    color: '#FF6B35',
    fontWeight: '500',
  },
  filtersContainer: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  filtersScroll: {
    paddingHorizontal: 16,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  extendedFilters: {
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
  },
  tabTextActive: {
    color: '#2E7D32',
    fontWeight: '600',
  },
  content: {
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
  suggestionsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  suggestionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    marginTop: 16,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    marginBottom: 8,
  },
  suggestionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  suggestionCount: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  resultItem: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resultContent: {
    flex: 1,
    marginRight: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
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
    marginBottom: 8,
    lineHeight: 18,
  },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  resultPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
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
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  providerText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  resultImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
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
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  viewAllButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B35',
    marginRight: 8,
  },
});
