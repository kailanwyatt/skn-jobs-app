# SKN Jobs Mobile App

A modern service marketplace mobile app for St. Kitts & Nevis, built with React Native and Expo.

## Features

- **Modern Interface**: Clean, user-friendly design suitable for all ages
- **Island Toggle**: Switch between Both Islands, St. Kitts, and Nevis
- **Looking/Offering Modes**: Toggle between seeking services and offering services
- **Session Storage**: Preferences persist across app sessions
- **Development Mode**: Mock data and authentication bypass for testing
- **Category Browsing**: Browse jobs and services by category
- **User Profiles**: View vendor profiles and service listings
- **Authentication**: Phone number and password-based registration/login

## Screens

- **Landing Page**: Modern interface with advertisements and featured listings
- **Categories**: Browse available service categories
- **Category Details**: View jobs/services filtered by island and subcategory
- **Service Details**: Detailed service information with provider contact
- **Job Details**: Job posting details with application functionality
- **Vendor Profile**: Complete vendor profile with all services
- **User Profile**: Account settings and preferences

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development) or Android Studio (for Android)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd skn-jobs
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```
IS_DEV=true
ENABLE_MOCK_DATA=true
ENABLE_DEV_BYPASS=true
API_BASE_URL=https://your-wordpress-site.com/wp-json/skn/v1
JWT_AUTH_URL=https://your-wordpress-site.com/wp-json/jwt-auth/v1
```

### Running the App

1. Start the development server:
```bash
npm start
```

2. Run on specific platforms:
```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## Development Features

### Mock Data
The app includes comprehensive mock data for development:
- Sample users (clients and providers)
- Service listings across all categories
- Job postings with various statuses
- Featured advertisements
- Reviews and ratings

### Development Bypass
In development mode:
- Click "Login" or "Register" to bypass authentication
- Mock user is created automatically
- All features are accessible without real authentication

### Island Filtering
- Global island toggle (Both Islands, St. Kitts, Nevis)
- Filters services and jobs by selected island
- Preference persists in session storage

### User Preferences
- Looking/Offering mode toggle
- Preference persists across app sessions
- Affects navigation and content display

## Project Structure

```
src/
├── components/          # Reusable UI components
├── contexts/           # React context providers
├── screens/            # Screen components
├── services/           # API and storage services
├── types/             # TypeScript type definitions
├── constants/          # Mock data and constants
└── utils/             # Utility functions
```

## Technologies Used

- **React Native** with Expo
- **TypeScript** for type safety
- **React Navigation** for navigation
- **AsyncStorage** for local data persistence
- **React Context** for state management

## Future Enhancements

- Real WordPress API integration
- Push notifications
- In-app messaging
- Payment integration
- Geolocation services
- Advanced search and filtering

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
