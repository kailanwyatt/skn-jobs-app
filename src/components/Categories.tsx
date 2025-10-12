import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  count?: number;
}

interface CategoriesProps {
  categories: Category[];
  selectedCategory: string | null;
  onCategorySelect: (categoryId: string | null) => void;
  showAll?: boolean;
  maxItems?: number;
  navigation?: any;
}

export const Categories: React.FC<CategoriesProps> = ({
  categories,
  selectedCategory,
  onCategorySelect,
  showAll = true,
  maxItems = 6,
  navigation
}) => {
  const displayCategories = showAll ? categories.slice(0, maxItems) : categories;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Categories</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesScroll}
      >
        {showAll && (
          <TouchableOpacity
            style={[
              styles.categoryCard,
              !selectedCategory && styles.selectedCategoryCard,
            ]}
            onPress={() => onCategorySelect(null)}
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
        )}
        {displayCategories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryCard,
              selectedCategory === category.id.toString() && styles.selectedCategoryCard,
            ]}
            onPress={() => {
              if (navigation) {
                // Navigate to CategoryDetailsScreen
                navigation.navigate('CategoryDetails', { 
                  categoryId: category.id,
                  categoryName: category.name 
                });
              } else {
                // Fallback to filtering
                onCategorySelect(category.id.toString());
              }
            }}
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
            {category.count && (
              <Text style={[
                styles.categoryCount,
                selectedCategory === category.id.toString() && styles.selectedCategoryCount
              ]}>
                {category.count}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
  },
  categoryCard: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 12,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    minWidth: 80,
  },
  selectedCategoryCard: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  categoryIcon: {
    marginBottom: 6,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
    textAlign: 'center',
  },
  selectedCategoryText: {
    color: '#fff',
    fontWeight: '600',
  },
  categoryCount: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
    textAlign: 'center',
  },
  selectedCategoryCount: {
    color: '#fff',
    fontWeight: '500',
  },
});
