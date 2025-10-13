#!/bin/bash

# SKN Jobs App - Real Device Setup Script
# This script helps you set up the app on a real iOS device

echo "📱 SKN Jobs App - Real Device Setup"
echo "=================================="
echo ""

# Check if we're in the right directory
if [ ! -f "app.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    echo "   Expected: /Users/kurt/Documents/mobile-apps/skn-jobs"
    exit 1
fi

echo "✅ Project directory found"
echo ""

# Check if Expo CLI is installed
if ! command -v expo &> /dev/null; then
    echo "📦 Installing Expo CLI..."
    npm install -g @expo/cli
    echo "✅ Expo CLI installed"
else
    echo "✅ Expo CLI already installed"
fi
echo ""

# Check if development client is installed
if [ ! -d "node_modules/expo-dev-client" ]; then
    echo "📦 Installing Expo Development Client..."
    npx expo install expo-dev-client
    echo "✅ Development client installed"
else
    echo "✅ Development client already installed"
fi
echo ""

# Check if EAS CLI is installed
if ! command -v eas &> /dev/null; then
    echo "📦 Installing EAS CLI..."
    npm install -g @expo/eas-cli
    echo "✅ EAS CLI installed"
else
    echo "✅ EAS CLI already installed"
fi
echo ""

echo "🔧 Setup Options:"
echo "=================="
echo ""
echo "1. Local Build (Requires Xcode)"
echo "   - Builds app locally"
echo "   - Requires macOS with Xcode"
echo "   - Faster build process"
echo ""
echo "2. EAS Build (Cloud Build)"
echo "   - Builds app in the cloud"
echo "   - Works on any platform"
echo "   - Requires Expo account"
echo ""
echo "3. Expo Go (Limited Features)"
echo "   - Quick testing with Expo Go app"
echo "   - Limited push notification support"
echo "   - No build required"
echo ""

read -p "Choose setup method (1/2/3): " choice

case $choice in
    1)
        echo ""
        echo "🏗️  Setting up Local Build..."
        echo ""
        echo "Prerequisites:"
        echo "- macOS with Xcode installed"
        echo "- iOS device connected via USB"
        echo "- Apple Developer Account"
        echo ""
        read -p "Press Enter when ready to build..."
        
        echo "Building for iOS device..."
        npx expo run:ios --device
        
        echo ""
        echo "✅ Build complete!"
        echo ""
        echo "Next steps:"
        echo "1. Trust the developer certificate on your device"
        echo "2. Settings → General → Device Management → Trust Developer"
        echo "3. Start development server: npx expo start --dev-client"
        ;;
        
    2)
        echo ""
        echo "☁️  Setting up EAS Build..."
        echo ""
        
        # Check if user is logged in
        if ! eas whoami &> /dev/null; then
            echo "🔐 Please login to Expo:"
            eas login
        fi
        
        echo "Configuring EAS..."
        eas build:configure
        
        echo ""
        echo "Building for iOS..."
        eas build --platform ios --profile development
        
        echo ""
        echo "✅ Build initiated!"
        echo ""
        echo "Next steps:"
        echo "1. Wait for build to complete"
        echo "2. Download the .ipa file"
        echo "3. Install on your device using Xcode or Apple Configurator 2"
        echo "4. Start development server: npx expo start --dev-client"
        ;;
        
    3)
        echo ""
        echo "📱 Setting up Expo Go..."
        echo ""
        echo "Prerequisites:"
        echo "- Install Expo Go from App Store"
        echo "- Device and computer on same network"
        echo ""
        read -p "Press Enter when Expo Go is installed..."
        
        echo "Starting development server..."
        npx expo start
        
        echo ""
        echo "✅ Development server started!"
        echo ""
        echo "Next steps:"
        echo "1. Open Expo Go on your device"
        echo "2. Scan the QR code"
        echo "3. Or use the Expo Go app to connect to the server"
        ;;
        
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo ""
echo "🧪 Testing Push Notifications:"
echo "=============================="
echo ""
echo "1. Open the app on your device"
echo "2. Complete authentication/login"
echo "3. Allow notification permissions"
echo "4. Run the test script: ./test-ios-notifications.sh"
echo ""
echo "📚 For detailed instructions, see: Real-Device-Setup-Guide.md"
echo ""
echo "🎉 Setup complete! Happy testing!"
