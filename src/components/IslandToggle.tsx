import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { Island } from '../types';

interface IslandToggleProps {
  style?: any;
}

export const IslandToggle: React.FC<IslandToggleProps> = ({ style }) => {
  const { selectedIsland, setSelectedIsland } = useApp();

  const islands: { value: Island; label: string; icon: string }[] = [
    { value: 'both', label: 'Both', icon: 'location-outline' },
    { value: 'st_kitts', label: 'St. Kitts', icon: 'location-outline' },
    { value: 'nevis', label: 'Nevis', icon: 'location-outline' },
  ];

  return (
    <View style={[styles.container, style]}>
      <View style={styles.toggleContainer}>
        {islands.map((island) => (
          <TouchableOpacity
            key={island.value}
            style={[
              styles.toggleButton,
              selectedIsland === island.value && styles.activeToggle,
            ]}
            onPress={() => setSelectedIsland(island.value)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={island.icon as any}
              size={16}
              color={selectedIsland === island.value ? '#fff' : '#666'}
              style={styles.icon}
            />
            <Text
              style={[
                styles.toggleText,
                selectedIsland === island.value && styles.activeText,
              ]}
            >
              {island.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  activeToggle: {
    backgroundColor: '#2E7D32',
    shadowColor: '#2E7D32',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  icon: {
    marginRight: 6,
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
});
