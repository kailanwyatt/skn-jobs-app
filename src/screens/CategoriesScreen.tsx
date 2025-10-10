import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { MOCK_CATEGORIES } from '../constants/mockData';

interface CategoriesScreenProps {
  navigation: any;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({ navigation }) => {
  const { userPreference } = useApp();

  const getCategoryIcon = (iconName: string) => {
    const icons: { [key: string]: string } = {
      home: 'home-outline',
      build: 'construct-outline',
      help: 'help-circle-outline',
      'local-shipping': 'car-outline',
      'camera-alt': 'camera-outline',
    };
    return icons[iconName] || 'folder-outline';
  };

  const handleCategoryPress = (categoryId: string) => {
    navigation.navigate('CategoryDetails', { categoryId });
  };

  const renderCategory = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => handleCategoryPress(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.categoryIcon}>
        <Ionicons 
          name={getCategoryIcon(item.icon) as any} 
          size={28} 
          color="#2E7D32" 
        />
      </View>
      <View style={styles.categoryContent}>
        <Text style={styles.categoryName}>{item.name}</Text>
        <Text style={styles.categorySubtext}>
          {item.subcategories?.length || 0} subcategories
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {userPreference === 'looking' ? 'Browse Job Categories' : 'Service Categories'}
        </Text>
        <Text style={styles.subtitle}>
          {userPreference === 'looking' 
            ? 'Find the perfect job for your needs'
            : 'Choose a category for your service'
          }
        </Text>
      </View>

      <FlatList
        data={MOCK_CATEGORIES}
        renderItem={renderCategory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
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
    paddingTop: 50,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#e8f5e8',
    fontWeight: '400',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  categoryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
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
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  categoryContent: {
    flex: 1,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  categorySubtext: {
    fontSize: 14,
    color: '#666',
    fontWeight: '400',
  },
});
