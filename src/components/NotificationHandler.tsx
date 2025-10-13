import React, { useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../contexts/AppContext';

interface NotificationHandlerProps {}

export const NotificationHandler: React.FC<NotificationHandlerProps> = () => {
  const navigation = useNavigation();
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    // Handle notifications received while app is foregrounded
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
      
      // You can customize the notification display here
      // For now, we'll just log it
    });

    // Handle notification taps
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification tapped:', response);
      
      const data = response.notification.request.content.data;
      
      if (data) {
        handleNotificationNavigation(data);
      }
    });

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  const handleNotificationNavigation = (data: any) => {
    try {
      // Handle different notification types
      switch (data.type) {
        case 'job_application':
          if (data.job_id) {
            navigation.navigate('JobDetails', { jobId: data.job_id });
          }
          break;
          
        case 'job_update':
          if (data.job_id) {
            navigation.navigate('JobDetails', { jobId: data.job_id });
          }
          break;
          
        case 'message':
          if (data.conversation_id) {
            navigation.navigate('Chat', { 
              conversationId: data.conversation_id,
              recipientId: data.sender_id,
              recipientName: data.sender_name 
            });
          }
          break;
          
        case 'application_status':
          if (data.application_id) {
            navigation.navigate('MyApplications');
          }
          break;
          
        case 'promotion':
          // Navigate to promotions or offers screen
          navigation.navigate('MainTabs');
          break;
          
        case 'system_update':
          // Navigate to announcements or updates screen
          navigation.navigate('MainTabs');
          break;
          
        default:
          // Default navigation to main tabs
          navigation.navigate('MainTabs');
          break;
      }
    } catch (error) {
      console.error('Error handling notification navigation:', error);
      // Fallback to main tabs
      navigation.navigate('MainTabs');
    }
  };

  return null; // This component doesn't render anything
};

export default NotificationHandler;
