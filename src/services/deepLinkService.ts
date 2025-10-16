import { NavigationContainerRef } from '@react-navigation/native';

// Conditionally import expo-linking to handle Expo Go compatibility
let Linking: any = null;
try {
  Linking = require('expo-linking');
} catch (error) {
  console.warn('expo-linking not available in Expo Go. Deep linking will be disabled.');
}

export interface DeepLinkData {
  screen: string;
  params?: Record<string, any>;
}

export interface NotificationDeepLink {
  type: 'job' | 'service' | 'profile' | 'chat' | 'application' | 'category' | 'landing';
  id?: string;
  userId?: string;
  conversationId?: string;
  applicationId?: string;
  categoryId?: string;
  screen?: string;
  params?: Record<string, any>;
}

class DeepLinkService {
  private static instance: DeepLinkService;
  private navigationRef: NavigationContainerRef<any> | null = null;

  public static getInstance(): DeepLinkService {
    if (!DeepLinkService.instance) {
      DeepLinkService.instance = new DeepLinkService();
    }
    return DeepLinkService.instance;
  }

  /**
   * Set the navigation reference
   */
  public setNavigationRef(ref: NavigationContainerRef<any>) {
    this.navigationRef = ref;
  }

  /**
   * Parse deep link URL and extract data
   */
  public parseDeepLink(url: string): DeepLinkData | null {
    if (!Linking) {
      console.warn('DeepLinkService: expo-linking not available');
      return null;
    }
    
    try {
      console.log('DeepLinkService: Parsing URL:', url);
      
      // Handle both custom scheme and web URLs
      const parsedUrl = Linking.parse(url);
      console.log('DeepLinkService: Parsed URL:', parsedUrl);

      if (!parsedUrl.path) {
        return null;
      }

      const pathSegments = parsedUrl.path.split('/').filter(Boolean);
      console.log('DeepLinkService: Path segments:', pathSegments);

      // Parse different deep link patterns
      if (pathSegments.length === 0) {
        // Root path - go to landing page
        return { screen: 'MainTabs' };
      }

      const [screen, ...params] = pathSegments;
      
      switch (screen) {
        case 'job':
          if (params[0]) {
            return {
              screen: 'JobDetails',
              params: { jobId: params[0] }
            };
          }
          break;
          
        case 'service':
          if (params[0]) {
            return {
              screen: 'ServiceDetails',
              params: { serviceId: params[0] }
            };
          }
          break;
          
        case 'profile':
          if (params[0]) {
            return {
              screen: 'VendorProfile',
              params: { userId: params[0] }
            };
          }
          break;
          
        case 'chat':
          if (params[0]) {
            return {
              screen: 'Chat',
              params: { conversationId: params[0] }
            };
          }
          break;
          
        case 'application':
          if (params[0]) {
            return {
              screen: 'ApplyJob',
              params: { jobId: params[0] }
            };
          }
          break;
          
        case 'category':
          if (params[0]) {
            return {
              screen: 'CategoryDetails',
              params: { categoryId: params[0] }
            };
          }
          break;
          
        case 'jobs':
          return { screen: 'Jobs' };
          
        case 'services':
          return { screen: 'Services' };
          
        case 'categories':
          return { screen: 'Categories' };
          
        case 'profile':
          return { screen: 'Profile' };
          
        case 'messages':
          return { screen: 'Messages' };
          
        case 'my-jobs':
          return { screen: 'MyJobs' };
          
        case 'my-services':
          return { screen: 'MyServices' };
          
        case 'my-applications':
          return { screen: 'MyApplications' };
      }

      // Handle query parameters for more complex navigation
      if (parsedUrl.queryParams) {
        const { type, id, userId, conversationId, applicationId, categoryId, screen: targetScreen } = parsedUrl.queryParams;
        
        if (type && id) {
          switch (type) {
            case 'job':
              return {
                screen: 'JobDetails',
                params: { jobId: id }
              };
            case 'service':
              return {
                screen: 'ServiceDetails',
                params: { serviceId: id }
              };
            case 'profile':
              return {
                screen: 'VendorProfile',
                params: { userId: id }
              };
            case 'chat':
              return {
                screen: 'Chat',
                params: { conversationId: id }
              };
            case 'application':
              return {
                screen: 'ApplyJob',
                params: { jobId: id }
              };
            case 'category':
              return {
                screen: 'CategoryDetails',
                params: { categoryId: id }
              };
          }
        }
        
        // Direct screen navigation
        if (targetScreen) {
          return {
            screen: targetScreen,
            params: parsedUrl.queryParams
          };
        }
      }

      return null;
    } catch (error) {
      console.error('DeepLinkService: Error parsing deep link:', error);
      return null;
    }
  }

  /**
   * Handle deep link navigation
   */
  public handleDeepLink(url: string): boolean {
    if (!this.navigationRef) {
      console.warn('DeepLinkService: Navigation ref not set');
      return false;
    }

    const deepLinkData = this.parseDeepLink(url);
    if (!deepLinkData) {
      console.warn('DeepLinkService: Could not parse deep link:', url);
      return false;
    }

    console.log('DeepLinkService: Navigating to:', deepLinkData);
    
    try {
      this.navigationRef.navigate(deepLinkData.screen, deepLinkData.params);
      return true;
    } catch (error) {
      console.error('DeepLinkService: Navigation error:', error);
      return false;
    }
  }

  /**
   * Generate deep link URL for notifications
   */
  public generateDeepLink(linkData: NotificationDeepLink): string {
    const baseUrl = 'sknjobs://';
    
    switch (linkData.type) {
      case 'job':
        if (linkData.id) {
          return `${baseUrl}job/${linkData.id}`;
        }
        return `${baseUrl}jobs`;
        
      case 'service':
        if (linkData.id) {
          return `${baseUrl}service/${linkData.id}`;
        }
        return `${baseUrl}services`;
        
      case 'profile':
        if (linkData.userId) {
          return `${baseUrl}profile/${linkData.userId}`;
        }
        return `${baseUrl}profile`;
        
      case 'chat':
        if (linkData.conversationId) {
          return `${baseUrl}chat/${linkData.conversationId}`;
        }
        return `${baseUrl}messages`;
        
      case 'application':
        if (linkData.id) {
          return `${baseUrl}application/${linkData.id}`;
        }
        return `${baseUrl}my-applications`;
        
      case 'category':
        if (linkData.categoryId) {
          return `${baseUrl}category/${linkData.categoryId}`;
        }
        return `${baseUrl}categories`;
        
      case 'landing':
      default:
        return `${baseUrl}`;
    }
  }

  /**
   * Generate web deep link URL (for sharing)
   */
  public generateWebDeepLink(linkData: NotificationDeepLink): string {
    const baseUrl = 'https://sknjobs.com/app';
    
    switch (linkData.type) {
      case 'job':
        if (linkData.id) {
          return `${baseUrl}/job/${linkData.id}`;
        }
        return `${baseUrl}/jobs`;
        
      case 'service':
        if (linkData.id) {
          return `${baseUrl}/service/${linkData.id}`;
        }
        return `${baseUrl}/services`;
        
      case 'profile':
        if (linkData.userId) {
          return `${baseUrl}/profile/${linkData.userId}`;
        }
        return `${baseUrl}/profile`;
        
      case 'chat':
        if (linkData.conversationId) {
          return `${baseUrl}/chat/${linkData.conversationId}`;
        }
        return `${baseUrl}/messages`;
        
      case 'application':
        if (linkData.id) {
          return `${baseUrl}/application/${linkData.id}`;
        }
        return `${baseUrl}/my-applications`;
        
      case 'category':
        if (linkData.categoryId) {
          return `${baseUrl}/category/${linkData.categoryId}`;
        }
        return `${baseUrl}/categories`;
        
      case 'landing':
      default:
        return `${baseUrl}`;
    }
  }

  /**
   * Initialize deep link listeners
   */
  public initializeDeepLinks() {
    if (!Linking) {
      console.warn('DeepLinkService: expo-linking not available, skipping initialization');
      return;
    }
    
    // Handle initial URL (when app is opened via deep link)
    Linking.getInitialURL().then((url) => {
      if (url) {
        console.log('DeepLinkService: Initial URL:', url);
        // Delay navigation to ensure app is fully loaded
        setTimeout(() => {
          this.handleDeepLink(url);
        }, 1000);
      }
    });

    // Handle URL changes (when app is already running)
    Linking.addEventListener('url', (event) => {
      console.log('DeepLinkService: URL event:', event.url);
      this.handleDeepLink(event.url);
    });
  }
}

export default DeepLinkService;
