# 📱 Testing Push Notifications in iOS Simulator

## 🚀 Quick Start Guide

### **Method 1: Using Expo Development Build (Recommended)**

1. **Install Development Client**
   ```bash
   cd /Users/kurt/Documents/mobile-apps/skn-jobs
   npx expo install expo-dev-client
   ```

2. **Create Development Build**
   ```bash
   npx expo run:ios
   ```

3. **Test Notifications**
   - The development build supports real push notifications
   - Use the test script: `./test-ios-notifications.sh`

### **Method 2: Using Expo Go (Limited)**

1. **Start Expo Development Server**
   ```bash
   npx expo start
   ```

2. **Open in iOS Simulator**
   - Press `i` in the terminal to open iOS Simulator
   - Or scan QR code with Expo Go

3. **Enable Simulator Notifications**
   - In iOS Simulator: **Device** → **Notifications** → **Turn On**
   - Or: **Device** → **Push Notifications** → **Simulate Push Notification**

## 🧪 Testing Steps

### **Step 1: Prepare the App**
1. Open your app in iOS Simulator
2. Complete authentication/login
3. Allow notification permissions when prompted
4. Verify the app registers for push notifications

### **Step 2: Register Push Token**
The app should automatically register its push token when:
- User logs in
- App starts and user is authenticated
- User grants notification permissions

### **Step 3: Test Notifications**

#### **Option A: Use Test Script**
```bash
cd /Users/kurt/Documents/mobile-apps/skn-jobs
./test-ios-notifications.sh
```

#### **Option B: Manual Testing**
```bash
# Send a test notification
curl -X POST "http://127.0.0.1:10052/wp-json/skn-jobs/v1/test-push-notification" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 111,
    "title": "Test Notification",
    "body": "This is a test notification from the iOS Simulator!",
    "type": "test"
  }'
```

#### **Option C: WordPress Admin Interface**
1. Go to WordPress Admin → SKN Jobs → Notifications
2. Fill out the notification form
3. Select user or "All Users"
4. Click "Send Notification"

## 🔍 What to Look For

### **In iOS Simulator**
- **Notification Banner**: Appears at the top of the screen
- **Notification Center**: Swipe down from top to see all notifications
- **App Icon Badge**: Number appears on app icon (if configured)
- **Sound**: Notification sound plays (if enabled)

### **In App Console**
- Check Xcode console for notification logs
- Look for Expo notification service logs
- Verify notification handlers are triggered

### **In WordPress Admin**
- Go to SKN Jobs → Notifications
- Check notification logs table
- Verify delivery status and error messages

## 🐛 Troubleshooting

### **Common Issues**

#### **1. No Notifications Appearing**
- **Check**: Notification permissions are granted
- **Check**: Push token is registered in WordPress
- **Check**: User is authenticated in the app
- **Check**: iOS Simulator notifications are enabled

#### **2. "No Push Token Found" Error**
- **Solution**: Ensure user is logged in and has granted notification permissions
- **Solution**: Check if push token registration is working
- **Solution**: Verify user meta contains `_skn_push_token`

#### **3. Notifications Not Delivered**
- **Check**: WordPress error logs
- **Check**: Expo Push API status
- **Check**: Network connectivity
- **Check**: Push token format is correct

### **Debug Commands**

#### **Check Push Token Registration**
```bash
curl -X GET "http://127.0.0.1:10052/wp-json/skn-jobs/v1/users/111" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### **Check Notification Logs**
```bash
# Check WordPress admin → SKN Jobs → Notifications
# Or query database directly
```

#### **Test Push Token Endpoint**
```bash
curl -X POST "http://127.0.0.1:10052/wp-json/skn-jobs/v1/users/111/push-token" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "token": "ExponentPushToken[test-token-123]",
    "platform": "ios",
    "device_id": "test-device-123"
  }'
```

## 📊 Expected Results

### **Successful Test**
- ✅ Notification appears in iOS Simulator
- ✅ WordPress logs show "delivered: 1"
- ✅ No error messages in logs
- ✅ App receives notification data

### **Failed Test**
- ❌ No notification appears
- ❌ WordPress logs show "delivered: 0"
- ❌ Error message in logs
- ❌ App doesn't receive notification

## 🎯 Testing Different Notification Types

### **Test Scenarios**
1. **Welcome Message**: User registration
2. **Job Application**: New application received
3. **Application Status**: Status update
4. **Chat Message**: New message received
5. **System Update**: App maintenance notice

### **Test Data**
```json
{
  "welcome": {
    "title": "Welcome to SKN Jobs!",
    "body": "Thank you for joining our platform. Start exploring jobs and services!",
    "type": "welcome"
  },
  "job_application": {
    "title": "New Application Received",
    "body": "John Doe has applied for your job posting.",
    "type": "application"
  },
  "message": {
    "title": "New Message",
    "body": "You have a new message from a job poster.",
    "type": "message"
  }
}
```

## 🔧 Advanced Testing

### **Testing Notification Handling**
1. **Foreground**: App is open and active
2. **Background**: App is minimized but running
3. **Closed**: App is completely closed
4. **Deep Linking**: Notification opens specific screen

### **Testing Different Users**
- Test with different user IDs
- Test with users who have/don't have push tokens
- Test with users on different platforms

### **Performance Testing**
- Send multiple notifications quickly
- Test with large notification payloads
- Monitor delivery rates and error rates

## 📝 Notes

- **iOS Simulator Limitations**: Some notification features may not work exactly like real devices
- **Development vs Production**: Use development builds for full notification testing
- **Expo Go Limitations**: Limited push notification support
- **Real Device Testing**: For production testing, use physical iOS devices

## 🎉 Success Indicators

When everything is working correctly, you should see:
- Notifications appearing in iOS Simulator
- WordPress admin showing successful delivery
- App handling notifications appropriately
- No errors in logs
- Proper notification data in the app
