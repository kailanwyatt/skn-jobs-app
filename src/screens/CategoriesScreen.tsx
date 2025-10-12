import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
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

interface CategoriesScreenProps {
  navigation: any;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({ navigation }) => {
  const { selectedIsland, categories, loading, user, isAuthenticated } = useApp();

  const renderCategory = (category: any) => (
    <TouchableOpacity
      key={category.id}
      style={styles.categoryCard}
      onPress={() => navigation.navigate('CategoryDetails', { 
        categoryId: category.id,
        categoryName: category.name 
      })}
    >
      <View style={styles.categoryIcon}>
        <Ionicons name="briefcase-outline" size={32} color="#FF6B35" />
      </View>
      <Text style={styles.categoryName}>{decodeHtmlEntities(category.name)}</Text>
      <Text style={styles.categorySubtext}>
        {category.count || 0} services
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Header 
          navigation={navigation}
          showNotifications={true}
          showProfile={true}
          userName={isAuthenticated && user ? user.display_name || user.first_name || 'User' : 'Guest'}
          userImage={isAuthenticated && user && user.avatar_url ? user.avatar_url : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60'}
          showGoBack={true}
          onBackPress={() => navigation.navigate('MainTabs')}
        />

        {/* Island Toggle */}
        <IslandToggle />

        {/* Search Section */}
        <SearchSection 
          navigation={navigation} 
          placeholder="Search categories and services"
          prompt="Find what you need"
        />

        {/* Categories Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Categories</Text>
          <View style={styles.categoriesGrid}>
        {loading.categories ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2E7D32" />
            <Text style={styles.loadingText}>Loading categories...</Text>
          </View>
        ) : (
          categories.map(renderCategory)
        )}
          </View>
        </View>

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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff5f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  categorySubtext: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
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
});