import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SearchModal } from './SearchModal';
import { SearchResult } from '../services/searchService';

interface SearchSectionProps {
  navigation: any;
  placeholder?: string;
  prompt?: string;
  showPrompt?: boolean;
  style?: any;
}

export const SearchSection: React.FC<SearchSectionProps> = ({
  navigation,
  placeholder = "Search for services",
  prompt = "What service do you want?",
  showPrompt = true,
  style
}) => {
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchResultPress = (result: SearchResult) => {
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

  return (
    <>
      <View style={[styles.searchSection, style]}>
        {showPrompt && (
          <Text style={styles.searchPrompt}>{prompt}</Text>
        )}
        <TouchableOpacity 
          style={styles.searchBar}
          onPress={() => setShowSearchModal(true)}
        >
          <TextInput
            style={styles.searchInput}
            placeholder={placeholder}
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            editable={false}
            pointerEvents="none"
          />
          <Ionicons name="search" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onResultPress={handleSearchResultPress}
        initialQuery={searchQuery}
        navigation={navigation}
      />
    </>
  );
};

const styles = StyleSheet.create({
  searchSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchPrompt: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
});
