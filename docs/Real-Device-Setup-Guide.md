# 📱 Setting Up SKN Jobs App on Real iOS Device

## 🚀 Method 1: Expo Development Build (Recommended)

### **Prerequisites**
- macOS with Xcode installed
- iOS device (iPhone/iPad)
- Apple Developer Account (free or paid)
- USB cable to connect device

### **Step 1: Install Required Tools**

```bash
# Install Expo CLI globally
npm install -g @expo/cli

# Install development client
cd /Users/kurt/Documents/mobile-apps/skn-jobs
npx expo install expo-dev-client
```

### **Step 2: Configure Apple Developer Account**

1. **Go to Apple Developer Portal**
   - Visit: https://developer.apple.com/account
   - Sign in with your Apple ID

2. **Register Your Device**
   - Go to **Certificates, Identifiers & Profiles**
   - Click **Devices** → **Register a New Device**
   - Enter device name and UDID (get from Xcode or Settings)

3. **Create App Identifier**
   - Go to **Identifiers** → **App IDs**
   - Click **+** to create new identifier
   - Use: `com.sknjobs.app`
   - Enable **Push Notifications** capability

### **Step 3: Build Development Build**

#### **Option A: Local Build (Requires Xcode)**
```bash
# Build for iOS device
npx expo run:ios --device

# This will:
# - Open Xcode
# - Build the app
# - Install on connected device
```

#### **Option B: EAS Build (Cloud Build)**
```bash
# Install EAS CLI
npm install -g @expo/eas-cli

# Login to Expo
eas login

# Configure EAS
eas build:configure

# Build for iOS
eas build --platform ios --profile development
```

### **Step 4: Install on Device**

#### **Local Build**
- Xcode will automatically install the app on your connected device
- Trust the developer certificate in **Settings** → **General** → **Device Management**

#### **EAS Build**
- Download the `.ipa` file from the build page
- Install using Xcode or Apple Configurator 2

### **Step 5: Start Development Server**

```bash
# Start the development server
npx expo start --dev-client

# The app will connect to your development server
# You can reload the app by shaking the device
```

---

## 📱 Method 2: Expo Go (Limited Features)

### **Step 1: Install Expo Go**
- Download **Expo Go** from the App Store
- Install on your iOS device

### **Step 2: Start Development Server**
```bash
cd /Users/kurt/Documents/mobile-apps/skn-jobs
npx expo start
```

### **Step 3: Connect Device**
- Scan the QR code with Expo Go
- Or use the Expo Go app to connect to your development server

### **Limitations of Expo Go**
- ❌ Limited push notification support
- ❌ Some native features may not work
- ❌ Performance may be slower
- ✅ Quick setup and testing

---

## 🔧 Method 3: Production Build

### **Step 1: Configure for Production**

Update `app.json`:
```json
{
  "expo": {
    "name": "SKN Jobs",
    "slug": "skn-jobs",
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.sknjobs",
      "buildNumber": "1"
    }
  }
}
```

### **Step 2: Build Production App**

#### **Using EAS Build**
```bash
# Build production version
eas build --platform ios --profile production

# This creates an App Store ready build
```

#### **Using Xcode**
```bash
# Generate production build
npx expo run:ios --configuration Release
```

### **Step 3: TestFlight Distribution**

1. **Upload to App Store Connect**
   - Use Xcode or Application Loader
   - Upload the `.ipa` file

2. **Add TestFlight Testers**
   - Go to App Store Connect
   - Add internal/external testers
   - Send invitation emails

3. **Install via TestFlight**
   - Testers receive email invitation
   - Install TestFlight app
   - Install your app from TestFlight

---

## 🧪 Testing Push Notifications on Real Device

### **Step 1: Enable Notifications**
1. **Open the app** on your device
2. **Complete authentication/login**
3. **Allow notification permissions** when prompted
4. **Verify push token registration** (check console logs)

### **Step 2: Test Notifications**

#### **Using Test Script**
```bash
cd /Users/kurt/Documents/mobile-apps/skn-jobs
./test-ios-notifications.sh
```

#### **Using WordPress Admin**
1. Go to **WordPress Admin** → **SKN Jobs** → **Notifications**
2. Select your user or "All Users"
3. Send test notification

#### **Using API Directly**
```bash
curl -X POST "http://127.0.0.1:10052/wp-json/skn-jobs/v1/test-push-notification" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": YOUR_USER_ID,
    "title": "Real Device Test",
    "body": "Testing push notifications on real device!",
    "type": "test"
  }'
```

### **Step 3: Verify Results**
- **Device**: Check for notification banners
- **Notification Center**: Swipe down from top
- **App**: Verify notification handling
- **WordPress**: Check delivery logs

---

## 🔍 Troubleshooting

### **Common Issues**

#### **1. "Unable to Install App"**
- **Solution**: Trust developer certificate
- **Steps**: Settings → General → Device Management → Trust Developer

#### **2. Push Notifications Not Working**
- **Check**: Notification permissions are granted
- **Check**: Push token is registered
- **Check**: User is authenticated
- **Check**: Network connectivity

#### **3. App Crashes on Launch**
- **Check**: Console logs in Xcode
- **Check**: Device compatibility
- **Check**: App configuration

#### **4. Development Server Connection Issues**
- **Check**: Device and computer are on same network
- **Check**: Firewall settings
- **Check**: Expo CLI version

### **Debug Commands**

#### **Check Device Logs**
```bash
# View device logs
npx expo logs --platform ios

# Or use Xcode console
# Window → Devices and Simulators → Select device → View Device Logs
```

#### **Check Push Token Registration**
```bash
# Check if push token is registered
curl -X GET "http://127.0.0.1:10052/wp-json/skn-jobs/v1/users/YOUR_USER_ID" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📋 Device Setup Checklist

### **Before Building**
- [ ] Apple Developer Account set up
- [ ] Device registered in Apple Developer Portal
- [ ] App identifier created with push notifications enabled
- [ ] Xcode installed and updated
- [ ] Device connected via USB

### **After Building**
- [ ] App installed on device
- [ ] Developer certificate trusted
- [ ] App launches successfully
- [ ] Authentication works
- [ ] Push notifications enabled
- [ ] Development server connected

### **Testing Checklist**
- [ ] Push notifications appear
- [ ] Notification handling works
- [ ] Deep linking works
- [ ] All app features functional
- [ ] Performance is acceptable

---

## 🎯 Best Practices

### **Development**
- Use **Development Build** for full feature testing
- Test on **multiple devices** and iOS versions
- Use **real device** for push notification testing
- Keep **development server** running during testing

### **Production**
- Use **EAS Build** for production builds
- Test with **TestFlight** before App Store submission
- Monitor **crash reports** and analytics
- Keep **push certificates** updated

### **Testing**
- Test **all notification types**
- Test **different app states** (foreground/background/closed)
- Test **network conditions** (WiFi/cellular)
- Test **device orientations** and screen sizes

---

## 📞 Support

### **Expo Documentation**
- https://docs.expo.dev/
- https://docs.expo.dev/development/build/

### **Apple Developer Resources**
- https://developer.apple.com/documentation/
- https://developer.apple.com/support/

### **Troubleshooting**
- Check Expo CLI version: `npx expo --version`
- Check device compatibility
- Review console logs for errors
- Test with different network conditions

---

## 🎉 Success!

Once everything is set up correctly, you should have:
- ✅ App running on real iOS device
- ✅ Push notifications working
- ✅ All features functional
- ✅ Development workflow established
- ✅ Production build process ready

The real device testing will give you the most accurate representation of how your app will perform for end users!
