# OTP SMS Verification Setup Guide

This guide explains how to set up Twilio SMS verification for the SKN Jobs app to prevent fake account creation.

## Overview

The OTP (One-Time Password) SMS verification system ensures that users provide valid phone numbers during registration and login. This prevents fake account creation and improves security.

## Features Implemented

### Mobile App Features
- ✅ **Phone number validation** - Validates St. Kitts/Nevis phone formats
- ✅ **OTP sending** - Sends 6-digit verification codes via SMS
- ✅ **OTP verification** - Verifies codes with session management
- ✅ **Resend functionality** - Allows resending OTP with cooldown timer
- ✅ **Auto-formatting** - Formats phone numbers for display
- ✅ **Session management** - Tracks OTP sessions with expiration
- ✅ **Error handling** - Comprehensive error messages and validation

### WordPress Plugin Features
- ✅ **REST API endpoints** - `/auth/send-otp`, `/auth/verify-otp`, `/auth/resend-otp`
- ✅ **Twilio integration** - Sends SMS via Twilio API
- ✅ **Session storage** - Stores OTP data with expiration
- ✅ **Rate limiting** - Prevents abuse with attempt limits
- ✅ **Development mode** - Logs OTP codes when WP_DEBUG is enabled

## Twilio Setup

### 1. Create Twilio Account
1. Go to [Twilio Console](https://console.twilio.com/)
2. Sign up for a free account
3. Verify your phone number
4. Get your Account SID and Auth Token from the dashboard

### 2. Get Phone Number
1. In Twilio Console, go to "Phone Numbers" → "Manage" → "Buy a number"
2. Choose a phone number (preferably US/Canada for St. Kitts/Nevis)
3. Note the phone number (this will be your "From" number)

### 3. Configure WordPress Plugin
Add these settings to your WordPress database or create an admin interface:

```php
// In wp_options table, add or update 'skn_jobs_settings'
$settings = array(
    'twilio_sid' => 'your_account_sid_here',
    'twilio_token' => 'your_auth_token_here',
    'twilio_from' => '+1234567890' // Your Twilio phone number
);
update_option('skn_jobs_settings', $settings);
```

### 4. Test Configuration
The plugin includes development mode logging. When `WP_DEBUG` is enabled, OTP codes are logged to the error log instead of sending actual SMS.

## API Endpoints

### Send OTP
```
POST /wp-json/skn-jobs/v1/auth/send-otp
Content-Type: application/json

{
    "phone": "+18691234567"
}
```

**Response:**
```json
{
    "success": true,
    "message": "OTP sent successfully",
    "session_id": "abc123..."
}
```

### Verify OTP
```
POST /wp-json/skn-jobs/v1/auth/verify-otp
Content-Type: application/json

{
    "phone": "+18691234567",
    "otp": "123456",
    "session_id": "abc123..."
}
```

**Response (Existing User):**
```json
{
    "success": true,
    "message": "Phone number verified successfully",
    "token": "jwt_token_here",
    "user": { ... }
}
```

**Response (New User):**
```json
{
    "success": true,
    "message": "Phone number verified successfully",
    "phone_verified": true
}
```

### Resend OTP
```
POST /wp-json/skn-jobs/v1/auth/resend-otp
Content-Type: application/json

{
    "phone": "+18691234567",
    "session_id": "abc123..."
}
```

## User Flow

### Registration Flow
1. User enters phone number, name, email, password
2. App sends OTP to phone number
3. User navigates to OTP verification screen
4. User enters 6-digit code
5. If verification succeeds:
   - For new users: Complete registration with verified phone
   - For existing users: Login with JWT token

### Login Flow
1. User enters phone number and password
2. App sends OTP to phone number
3. User navigates to OTP verification screen
4. User enters 6-digit code
5. If verification succeeds: Login with JWT token

## Security Features

### Rate Limiting
- Maximum 5 OTP verification attempts per session
- 60-second cooldown between resend requests
- 10-minute OTP expiration

### Session Management
- Unique session IDs for each OTP request
- Automatic cleanup of expired sessions
- Secure OTP storage with expiration

### Phone Validation
- Validates St. Kitts/Nevis phone number formats
- Accepts both 10-digit (869-XXX-XXXX) and 11-digit (1-869-XXX-XXXX) formats
- Normalizes phone numbers for consistent storage

## Development Mode

When `WP_DEBUG` is enabled, the plugin logs OTP codes instead of sending SMS:

```php
// Check WordPress debug log
error_log("SKN Jobs OTP for +18691234567: 123456");
```

This allows testing without using Twilio credits.

## Error Handling

The system handles various error scenarios:

- **Invalid phone format** - Validates phone number format
- **Missing Twilio config** - Checks for required Twilio settings
- **SMS delivery failure** - Handles Twilio API errors
- **OTP expiration** - Cleans up expired sessions
- **Too many attempts** - Prevents brute force attacks
- **Network errors** - Provides user-friendly error messages

## Cost Considerations

### Twilio Pricing
- SMS messages: ~$0.0075 per message
- Phone numbers: ~$1/month per number
- Free tier: $15 credit for new accounts

### Optimization Tips
- Use development mode for testing
- Implement proper rate limiting
- Monitor usage in Twilio console
- Consider SMS templates for consistency

## Troubleshooting

### Common Issues

1. **OTP not received**
   - Check Twilio account balance
   - Verify phone number format
   - Check spam folder
   - Ensure Twilio settings are correct

2. **"Twilio configuration missing" error**
   - Verify `skn_jobs_settings` in wp_options
   - Check Account SID, Auth Token, and From number
   - Ensure settings are properly saved

3. **"Invalid phone number format" error**
   - Use format: +18691234567 or 8691234567
   - Ensure country code is included
   - Check for extra characters or spaces

### Debug Steps

1. Enable WordPress debug logging
2. Check error logs for OTP codes
3. Verify Twilio account status
4. Test with a known working phone number
5. Check network connectivity

## Production Deployment

### Security Checklist
- [ ] Disable WP_DEBUG in production
- [ ] Use HTTPS for all API calls
- [ ] Implement proper rate limiting
- [ ] Monitor Twilio usage and costs
- [ ] Set up error monitoring
- [ ] Test with real phone numbers

### Performance Optimization
- [ ] Use database table instead of wp_options for OTP storage
- [ ] Implement Redis caching for sessions
- [ ] Add database indexes for phone lookups
- [ ] Monitor API response times

## Support

For issues with:
- **Twilio API**: Check [Twilio Documentation](https://www.twilio.com/docs)
- **WordPress Plugin**: Check plugin error logs
- **Mobile App**: Check React Native debugger
- **Phone Validation**: Verify country-specific formats

---

This OTP SMS verification system provides a robust, secure way to prevent fake account creation while maintaining a smooth user experience.
