import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Context
import { AppProvider, useApp } from './src/contexts/AppContext';

// Utils
import { ENV } from './src/utils/env';

// Screens
import { AuthScreen } from './src/screens/AuthScreen';
import { OTPVerificationScreen } from './src/screens/OTPVerificationScreen';
import { LandingPage } from './src/screens/LandingPage';
import { CategoriesScreen } from './src/screens/CategoriesScreen';
import { CategoryDetailsScreen } from './src/screens/CategoryDetailsScreen';
import { ServiceDetailsScreen } from './src/screens/ServiceDetailsScreen';
import { JobDetailsScreen } from './src/screens/JobDetailsScreen';
import { VendorProfileScreen } from './src/screens/VendorProfileScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { EditProfileScreen } from './src/screens/EditProfileScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { NotificationSettingsScreen } from './src/screens/NotificationSettingsScreen';
import { PrivacySettingsScreen } from './src/screens/PrivacySettingsScreen';
import { AccountSettingsScreen } from './src/screens/AccountSettingsScreen';
import { HelpSupportScreen } from './src/screens/HelpSupportScreen';
import { MyJobsScreen } from './src/screens/MyJobsScreen';
import { MyServicesScreen } from './src/screens/MyServicesScreen';
import { PostJobScreen } from './src/screens/PostJobScreen';
import { CreateServiceScreen } from './src/screens/CreateServiceScreen';
import { JobsScreen } from './src/screens/JobsScreen';
import { ServicesScreen } from './src/screens/ServicesScreen';
import { WorkersScreen } from './src/screens/WorkersScreen';
import { MessagesScreen } from './src/screens/MessagesScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { SearchResultsScreen } from './src/screens/SearchResultsScreen';
import { ApplyJobScreen } from './src/screens/ApplyJobScreen';
import { ApplicationsScreen } from './src/screens/ApplicationsScreen';
import { MyApplicationsScreen } from './src/screens/MyApplicationsScreen';
import { EditJobScreen } from './src/screens/EditJobScreen';
import { EditServiceScreen } from './src/screens/EditServiceScreen';

// Components
import { IslandToggle } from './src/components/IslandToggle';
import { SplashScreen } from './src/components/SplashScreen';
import NotificationHandler from './src/components/NotificationHandler';

// Services
import DeepLinkService from './src/services/deepLinkService';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Main Tab Navigator
const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderTopWidth: 0,
          paddingBottom: 8,
          paddingTop: 8,
          height: 70,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -4,
          },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 10,
        },
        tabBarActiveTintColor: '#FF6B35',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          marginTop: 2,
        },
        tabBarIconStyle: {
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={LandingPage}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "home" : "home-outline"} 
              size={size} 
              color={color} 
            />
          ),
          tabBarLabel: 'Home',
          title: 'Home',
        }}
      />
      <Tab.Screen
        name="Jobs"
        component={JobsScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "document-text" : "document-text-outline"} 
              size={size} 
              color={color} 
            />
          ),
          tabBarLabel: 'Jobs',
          title: 'Jobs',
        }}
      />
      <Tab.Screen
        name="Workers"
        component={WorkersScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "people" : "people-outline"} 
              size={size} 
              color={color} 
            />
          ),
          tabBarLabel: 'Workers',
          title: 'Workers',
        }}
      />
      <Tab.Screen
        name="Services"
        component={ServicesScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "list" : "list-outline"} 
              size={size} 
              color={color} 
            />
          ),
          tabBarLabel: 'Services',
          title: 'Services',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "person" : "person-outline"} 
              size={size} 
              color={color} 
            />
          ),
          tabBarLabel: 'Profile',
          title: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
};

// Main Stack Navigator
const AppNavigator = () => {
  const { isAuthenticated, user } = useApp();

  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2E7D32',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{ 
          headerShown: false,
          title: ''
        }}
      />
      <Stack.Screen
        name="CategoryDetails"
        component={CategoryDetailsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ServiceDetails"
        component={ServiceDetailsScreen}
        options={{
          headerShown: true,
          title: '',
        }}
      />
      <Stack.Screen
        name="JobDetails"
        component={JobDetailsScreen}
        options={{
          headerShown: true,
          title: '',
        }}
      />
      <Stack.Screen
        name="VendorProfile"
        component={VendorProfileScreen}
        options={{
          headerShown: true,
          title: '',
        }}
      />
      <Stack.Screen
        name="PostJob"
        component={PostJobScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="CreateService"
        component={CreateServiceScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
        }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="NotificationSettings"
        component={NotificationSettingsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="PrivacySettings"
        component={PrivacySettingsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AccountSettings"
        component={AccountSettingsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="HelpSupport"
        component={HelpSupportScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="MyJobs"
        component={MyJobsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="MyServices"
        component={MyServicesScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Messages"
        component={MessagesScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="SearchResults"
        component={SearchResultsScreen as any}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Auth"
        component={AuthScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="OTPVerification"
        component={OTPVerificationScreen as any}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ApplyJob"
        component={ApplyJobScreen as any}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Applications"
        component={ApplicationsScreen as any}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="MyApplications"
        component={MyApplicationsScreen as any}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="EditJob"
        component={EditJobScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="EditService"
        component={EditServiceScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};

// Loading Screen Component
const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#2E7D32" />
    <Text style={styles.loadingText}>Loading SKN Jobs...</Text>
  </View>
);

// App Content Component (inside AppProvider)
const AppContent = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const { isAuthenticated, user } = useApp();
  const deepLinkService = DeepLinkService.getInstance();

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Initialize deep links after app loads
    if (!isLoading) {
      deepLinkService.initializeDeepLinks();
    }
  }, [isLoading]);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onAnimationComplete={handleSplashComplete} />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer
      ref={(ref) => {
        if (ref) {
          deepLinkService.setNavigationRef(ref);
        }
      }}
    >
      <NotificationHandler />
      <AppNavigator />
    </NavigationContainer>
  );
};

// Main App Component
const App = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});

export default App;