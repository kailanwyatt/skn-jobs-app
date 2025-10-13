# SKN Jobs Mobile App - WordPress API Integration

This document describes the integration between the SKN Jobs mobile app and the WordPress backend.

## Overview

The mobile app now connects to a WordPress backend running at `http://localhost:10052` (development) to fetch real data instead of using mock data.

## API Configuration

### Development Setup
- **Base URL**: `http://localhost:10052/wp-json/skn-jobs/v1`
- **Authentication**: JWT tokens
- **Data Source**: WordPress custom post types and taxonomies

### Configuration File
The API configuration is managed in `src/config/api.ts`:

```typescript
export const API_CONFIG = {
  DEVELOPMENT: {
    BASE_URL: 'http://localhost:10052/wp-json/skn-jobs/v1',
    TIMEOUT: 10000,
  },
  PRODUCTION: {
    BASE_URL: 'https://your-domain.com/wp-json/skn-jobs/v1',
    TIMEOUT: 15000,
  },
  CURRENT: 'DEVELOPMENT', // Change to 'PRODUCTION' when deploying
};
```

## API Service

The `ApiService` class (`src/services/apiService.ts`) handles all API communication:

### Authentication
- `login(email, password)` - User login
- `register(userData)` - User registration
- `setToken(token)` - Set JWT token for authenticated requests

### Data Endpoints
- **Users**: `getUsers()`, `getUser(id)`, `updateUser(id, data)`
- **Services**: `getServices()`, `getService(id)`, `createService(data)`
- **Jobs**: `getJobs()`, `getJob(id)`, `createJob(data)`
- **Categories**: `getCategories()`, `getServiceCategories()`, `getJobCategories()`
- **Search**: `search(query, params)`

### Chat & Notifications
- **Chat**: `getConversations()`, `getMessages(conversationId)`, `sendMessage()`
- **Notifications**: `getNotifications()`, `markNotificationRead(id)`

## App Context Integration

The `AppContext` (`src/contexts/AppContext.tsx`) now manages:

### State Management
- **API Data**: `services`, `jobs`, `users`, `categories`
- **Loading States**: `loading.services`, `loading.jobs`, etc.
- **Authentication**: `isAuthenticated`, `user`, `token`

### API Methods
- `refreshServices()` - Fetch latest services
- `refreshJobs()` - Fetch latest jobs
- `refreshUsers()` - Fetch latest users
- `refreshCategories()` - Fetch latest categories
- `login(email, password)` - Authenticate user
- `register(userData)` - Register new user
- `logout()` - Clear authentication

## Updated Screens

The following screens now use real API data:

### LandingPage
- Displays real services and jobs from WordPress
- Uses API categories instead of mock data
- Filters by selected island

### ServicesScreen
- Shows real services from WordPress
- Supports pagination and filtering
- Real-time data updates

### JobsScreen
- Displays real job postings from WordPress
- Category filtering using real categories
- Island-based filtering

### AuthScreen
- Real authentication with WordPress backend
- JWT token management
- User registration and login

### ProfileScreen
- Real user data from WordPress
- Proper logout functionality
- Authentication state management

## Data Flow

1. **App Launch**: Context loads stored authentication token
2. **Authentication**: If token exists, user is logged in automatically
3. **Data Loading**: Once authenticated, API data is fetched
4. **Real-time Updates**: Data refreshes when island preference changes
5. **User Actions**: All user actions (login, logout, data changes) sync with WordPress

## WordPress Backend Requirements

The mobile app expects the WordPress backend to provide:

### Custom Post Types
- `skn_service` - Service listings
- `skn_job` - Job postings
- `skn_user_profile` - Extended user profiles

### Custom Taxonomies
- `skn_service_category` - Service categories
- `skn_job_category` - Job categories
- `skn_location` - Location terms (st_kitts, nevis, both)

### REST API Endpoints
- `/wp-json/skn-jobs/v1/auth/login`
- `/wp-json/skn-jobs/v1/auth/register`
- `/wp-json/skn-jobs/v1/services`
- `/wp-json/skn-jobs/v1/jobs`
- `/wp-json/skn-jobs/v1/users`
- `/wp-json/skn-jobs/v1/categories`

## Error Handling

The API service includes comprehensive error handling:

- **Network Errors**: Connection timeouts and failures
- **Authentication Errors**: Invalid tokens and expired sessions
- **Data Errors**: Invalid responses and missing data
- **User Feedback**: Alert messages for user-facing errors

## Development vs Production

### Development Mode
- Uses `localhost:10052` for WordPress backend
- Includes dev bypass for authentication
- Detailed error logging

### Production Mode
- Update `API_CONFIG.CURRENT` to `'PRODUCTION'`
- Set production domain in `API_CONFIG.PRODUCTION.BASE_URL`
- Enable production error handling

## Testing

To test the API integration:

1. **Start WordPress Backend**: Ensure WordPress is running on `localhost:10052`
2. **Generate Test Data**: Run `wp skn-jobs generate-data` in WordPress
3. **Launch Mobile App**: Start the React Native app
4. **Test Authentication**: Try login/registration
5. **Verify Data**: Check that services, jobs, and users load from WordPress

## Troubleshooting

### Common Issues

1. **Connection Refused**: WordPress backend not running
2. **CORS Errors**: WordPress CORS settings need configuration
3. **Authentication Failures**: JWT plugin not properly configured
4. **Empty Data**: No test data generated in WordPress

### Debug Steps

1. Check WordPress backend is running
2. Verify API endpoints are accessible
3. Check authentication token validity
4. Review console logs for API errors
5. Test API endpoints directly with Postman/curl

## Next Steps

1. **Production Deployment**: Update API configuration for production
2. **Error Monitoring**: Implement error tracking and reporting
3. **Offline Support**: Add offline data caching
4. **Push Notifications**: Integrate with WordPress notification system
5. **Real-time Updates**: Implement WebSocket connections for live updates
