#!/bin/bash

# Test script for push notifications in iOS Simulator
# This script will test the notification system end-to-end

echo "🧪 Testing Push Notifications in iOS Simulator"
echo "=============================================="

# Configuration
API_BASE_URL="http://127.0.0.1:10052/wp-json/skn-jobs/v1"
USER_ID="111"

echo "📱 Step 1: Register for push notifications in the app first"
echo "   - Open the app in iOS Simulator"
echo "   - Complete authentication"
echo "   - Allow notification permissions when prompted"
echo ""

read -p "Press Enter when you've completed the above steps..."

echo "🔑 Step 2: Getting authentication token..."
TOKEN_RESPONSE=$(curl -s -X POST "http://127.0.0.1:10052/wp-json/jwt-auth/v1/token" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}')

TOKEN=$(echo $TOKEN_RESPONSE | jq -r '.token')

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
    echo "❌ Failed to get authentication token"
    echo "Response: $TOKEN_RESPONSE"
    exit 1
fi

echo "✅ Authentication token obtained"

echo ""
echo "📲 Step 3: Registering push token (simulate app registration)..."
PUSH_TOKEN_RESPONSE=$(curl -s -X POST "$API_BASE_URL/users/$USER_ID/push-token" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "token": "ExponentPushToken[simulator-test-token-123]",
    "platform": "ios",
    "device_id": "ios-simulator-test-device"
  }')

echo "Push token registration response: $PUSH_TOKEN_RESPONSE"

echo ""
echo "🚀 Step 4: Sending test notification..."

# Test different types of notifications
NOTIFICATIONS=(
    '{"title":"Welcome to SKN Jobs!","body":"Thank you for joining our platform. Start exploring jobs and services!","type":"welcome"}'
    '{"title":"New Job Available","body":"A new job posting matches your skills. Check it out!","type":"job_update"}'
    '{"title":"Message Received","body":"You have a new message from a job poster.","type":"message"}'
    '{"title":"Application Status","body":"Your job application has been reviewed.","type":"application_status"}'
)

for i in "${!NOTIFICATIONS[@]}"; do
    echo "Sending notification $((i+1))..."
    
    RESPONSE=$(curl -s -X POST "$API_BASE_URL/test-push-notification" \
      -H "Content-Type: application/json" \
      -d "{
        \"user_id\": $USER_ID,
        \"title\": $(echo ${NOTIFICATIONS[$i]} | jq -r '.title'),
        \"body\": $(echo ${NOTIFICATIONS[$i]} | jq -r '.body'),
        \"type\": $(echo ${NOTIFICATIONS[$i]} | jq -r '.type')
      }")
    
    echo "Response: $RESPONSE"
    echo ""
    
    # Wait 2 seconds between notifications
    sleep 2
done

echo "✅ Test notifications sent!"
echo ""
echo "📱 Check your iOS Simulator for notifications:"
echo "   - Look for notification banners at the top"
echo "   - Check the notification center (swipe down from top)"
echo "   - Verify notifications appear in the app's notification settings"
echo ""
echo "🔍 To debug:"
echo "   - Check Xcode console for logs"
echo "   - Check WordPress admin → SKN Jobs → Notifications for logs"
echo "   - Verify push token is registered in user meta"
