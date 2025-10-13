import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface NewDataNotificationProps {
  hasNewJobs: boolean;
  hasNewServices: boolean;
  newJobsCount: number;
  newServicesCount: number;
  onPress: () => void;
  visible: boolean;
}

export const NewDataNotification: React.FC<NewDataNotificationProps> = ({
  hasNewJobs,
  hasNewServices,
  newJobsCount,
  newServicesCount,
  onPress,
  visible,
}) => {
  if (!visible || (!hasNewJobs && !hasNewServices)) {
    return null;
  }

  const getNotificationText = () => {
    if (hasNewJobs && hasNewServices) {
      return `${newJobsCount} new job${newJobsCount > 1 ? 's' : ''} and ${newServicesCount} new service${newServicesCount > 1 ? 's' : ''} added`;
    } else if (hasNewJobs) {
      return `${newJobsCount} new job${newJobsCount > 1 ? 's' : ''} added`;
    } else if (hasNewServices) {
      return `${newServicesCount} new service${newServicesCount > 1 ? 's' : ''} added`;
    }
    return '';
  };

  return (
    <Animated.View style={styles.container}>
      <TouchableOpacity style={styles.notification} onPress={onPress}>
        <View style={styles.content}>
          <Ionicons name="refresh" size={16} color="#fff" />
          <Text style={styles.text}>{getNotificationText()}</Text>
          <Ionicons name="chevron-up" size={16} color="#fff" />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  notification: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 8,
    flex: 1,
    textAlign: 'center',
  },
});
