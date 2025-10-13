# 📱 Testing SKN Jobs App with Expo Go

## 🚀 Quick Start Guide

### **Step 1: Install Expo Go**
1. **Open App Store** on your iOS device
2. **Search for "Expo Go"**
3. **Install the app** (it's free)

### **Step 2: Start Development Server**
```bash
cd /Users/kurt/Documents/mobile-apps/skn-jobs
npx expo start --tunnel
```

The `--tunnel` flag ensures your device can connect even if you're on different networks.

### **Step 3: Connect Your Device**

#### **Option A: QR Code**
1. **Open Expo Go** on your device
2. **Tap "Scan QR Code"**
3. **Scan the QR code** from your terminal
4. **Wait for the app to load**

#### **Option B: Manual Connection**
1. **Open Expo Go** on your device
2. **Tap "Enter URL manually"**
3. **Enter the URL** shown in your terminal
4. **Tap "Connect"**

### **Step 4: Test the App**

#### **Basic Functionality**
- ✅ **App launches** successfully
- ✅ **Navigation works** between screens
- ✅ **Authentication** (login/register)
- ✅ **API calls** to WordPress backend
- ✅ **Image uploads** (photos)
- ✅ **Form submissions** (jobs/services)

#### **Push Notifications (Limited)**
- ⚠️ **Basic notifications** may work
- ⚠️ **Deep linking** may not work perfectly
- ⚠️ **Background notifications** limited

### **🔧 Troubleshooting**

#### **Common Issues**

##### **1. "Unable to connect to server"**
- **Solution**: Use `--tunnel` flag
- **Check**: Device and computer on same network
- **Try**: Restart Expo Go app

##### **2. "App not loading"**
- **Check**: Internet connection
- **Try**: Clear Expo Go cache
- **Restart**: Development server

##### **3. "Metro bundler error"**
- **Solution**: Clear cache
- **Command**: `npx expo start --clear`

##### **4. "Network request failed"**
- **Check**: WordPress server is running
- **Check**: API URL in `.env` file
- **Test**: API endpoints directly

### **📱 What Works in Expo Go**

#### **✅ Fully Supported**
- React Native components
- Navigation
- API calls
- Image picker
- AsyncStorage
- Basic notifications
- Form handling
- Authentication

#### **⚠️ Limited Support**
- Push notifications (basic only)
- Deep linking
- Background tasks
- Some native modules

#### **❌ Not Supported**
- Custom native modules
- Advanced push notification features
- Production-level performance

### **🧪 Testing Checklist**

#### **App Functionality**
- [ ] App launches without errors
- [ ] Login/registration works
- [ ] Navigation between screens
- [ ] Job posting works
- [ ] Service creation works
- [ ] Image uploads work
- [ ] Search functionality
- [ ] Categories display
- [ ] User profiles

#### **API Integration**
- [ ] WordPress backend responds
- [ ] Authentication tokens work
- [ ] Data loads correctly
- [ ] Form submissions succeed
- [ ] Error handling works

#### **UI/UX**
- [ ] Screens render properly
- [ ] Touch interactions work
- [ ] Loading states display
- [ ] Error messages show
- [ ] Responsive design

### **🔍 Debugging Tips**

#### **Check Console Logs**
```bash
# View logs in terminal
npx expo logs

# Or check Expo Go app logs
# Shake device → "Show developer menu" → "Debug remote JS"
```

#### **Test API Endpoints**
```bash
# Test WordPress API
curl http://127.0.0.1:10052/wp-json/skn-jobs/v1/categories

# Test authentication
curl -X POST http://127.0.0.1:10052/wp-json/jwt-auth/v1/token \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}'
```

#### **Check Network Connectivity**
- Ensure WordPress server is running
- Verify API URLs in `.env` file
- Test from device browser

### **📊 Performance Notes**

#### **Expo Go Limitations**
- **Slower startup** than development builds
- **Limited native features**
- **Network dependency** for updates
- **Debugging overhead**

#### **Optimization Tips**
- **Close other apps** on device
- **Use stable WiFi** connection
- **Restart Expo Go** if sluggish
- **Clear cache** if issues persist

### **🎯 Next Steps**

#### **After Expo Go Testing**
1. **Fix any issues** found during testing
2. **Create development build** for full features
3. **Test push notifications** on real device
4. **Prepare for production** build

#### **Development Build Benefits**
- ✅ **Full push notification support**
- ✅ **Better performance**
- ✅ **All native features**
- ✅ **Production-like experience**

### **📞 Support**

#### **Expo Go Issues**
- Check Expo documentation
- Restart development server
- Clear Expo Go cache
- Update Expo Go app

#### **App Issues**
- Check console logs
- Verify API connectivity
- Test individual features
- Review error messages

### **🎉 Success Indicators**

When everything works correctly:
- ✅ App loads in Expo Go
- ✅ All screens accessible
- ✅ API calls successful
- ✅ Forms submit properly
- ✅ Images upload correctly
- ✅ Navigation smooth
- ✅ No console errors

Expo Go is perfect for initial testing and development! 🚀
