import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ScrollView,
} from 'react-native';
import { useApp } from '../contexts/AppContext';
import { MOCK_CATEGORIES, MOCK_SERVICES, MOCK_JOBS } from '../constants/mockData';

interface CategoryDetailsScreenProps {
  navigation: any;
  route: any;
}

export const CategoryDetailsScreen: React.FC<CategoryDetailsScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { categoryId } = route.params;
  const { userPreference, selectedIsland } = useApp();
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  const category = MOCK_CATEGORIES.find(cat => cat.id === categoryId);
  
  if (!category) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Category not found</Text>
      </View>
    );
  }

  // Filter services/jobs by category and island
  const filteredServices = MOCK_SERVICES.filter(service => {
    const matchesCategory = service.category === categoryId;
    const matchesIsland = selectedIsland === 'both' || 
      service.location === selectedIsland || 
      service.location === 'both';
    const matchesSubcategory = !selectedSubcategory || 
      service.subcategory === selectedSubcategory;
    
    return matchesCategory && matchesIsland && matchesSubcategory;
  });

  const filteredJobs = MOCK_JOBS.filter(job => {
    const matchesCategory = job.category === categoryId;
    const matchesIsland = selectedIsland === 'both' || 
      job.location === selectedIsland || 
      job.location === 'both';
    const matchesSubcategory = !selectedSubcategory || 
      job.subcategory === selectedSubcategory;
    
    return matchesCategory && matchesIsland && matchesSubcategory;
  });

  const items = userPreference === 'looking' ? filteredJobs : filteredServices;

  const renderSubcategory = (subcategory: string) => (
    <TouchableOpacity
      key={subcategory}
      style={[
        styles.subcategoryChip,
        selectedSubcategory === subcategory && styles.selectedChip,
      ]}
      onPress={() => setSelectedSubcategory(
        selectedSubcategory === subcategory ? null : subcategory
      )}
    >
      <Text
        style={[
          styles.subcategoryText,
          selectedSubcategory === subcategory && styles.selectedText,
        ]}
      >
        {subcategory}
      </Text>
    </TouchableOpacity>
  );

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.itemCard}
      onPress={() => {
        if (userPreference === 'looking') {
          navigation.navigate('JobDetails', { jobId: item.id });
        } else {
          navigation.navigate('ServiceDetails', { serviceId: item.id });
        }
      }}
    >
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.itemMeta}>
          <Text style={styles.itemPrice}>
            {userPreference === 'looking' 
              ? `Budget: $${item.budget}` 
              : `From $${item.price}`
            }
          </Text>
          <Text style={styles.itemLocation}>
            {item.location === 'both' ? 'Both Islands' : 
             item.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
          </Text>
        </View>
        {userPreference === 'offering' && (
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>⭐ {item.rating}</Text>
            <Text style={styles.reviewsCount}>({item.reviewsCount} reviews)</Text>
          </View>
        )}
      </View>
      {item.images && item.images.length > 0 && (
        <Image source={{ uri: item.images[0] }} style={styles.itemImage} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{category.name}</Text>
        <Text style={styles.subtitle}>
          {userPreference === 'looking' 
            ? `${filteredJobs.length} jobs available`
            : `${filteredServices.length} services available`
          }
        </Text>
      </View>

      {/* Subcategories */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.subcategoriesContainer}
        contentContainerStyle={styles.subcategoriesContent}
      >
        <TouchableOpacity
          style={[
            styles.subcategoryChip,
            !selectedSubcategory && styles.selectedChip,
          ]}
          onPress={() => setSelectedSubcategory(null)}
        >
          <Text
            style={[
              styles.subcategoryText,
              !selectedSubcategory && styles.selectedText,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        {category.subcategories?.map(renderSubcategory)}
      </ScrollView>

      {/* Items List */}
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {userPreference === 'looking' 
                ? 'No jobs found in this category'
                : 'No services found in this category'
              }
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#2E7D32',
    padding: 24,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#e8f5e8',
  },
  subcategoriesContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  subcategoriesContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  subcategoryChip: {
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  selectedChip: {
    backgroundColor: '#2E7D32',
  },
  subcategoryText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  selectedText: {
    color: '#fff',
  },
  listContainer: {
    padding: 16,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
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
  itemContent: {
    flex: 1,
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  itemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
  },
  itemLocation: {
    fontSize: 12,
    color: '#999',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    color: '#ffa726',
    marginRight: 4,
  },
  reviewsCount: {
    fontSize: 12,
    color: '#999',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
  },
});
