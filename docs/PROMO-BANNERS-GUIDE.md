# Promo Banners Control Guide

## Overview
The promo banners (PromoToday and Professional Services) are now dynamically controlled via API. You can manage them through your WordPress admin panel or directly via the API.

## How It Works

### Current Implementation
- Banners are fetched from the API endpoint: `/wp-json/skn-jobs/v1/promo-banners`
- The app displays only banners where `enabled: true`
- Banners are sorted by the `order` field
- If the API fails, default banners are shown as fallback

### Banner Data Structure

Each banner should return the following structure:

```json
{
  "id": "promo-today",
  "tag": "#PromoToday",
  "title": "Work with our best service provider",
  "image": "https://example.com/image.jpg",
  "backgroundColor": "#FFE066",
  "actionUrl": null,
  "enabled": true,
  "order": 1
}
```

**Fields:**
- `id`: Unique identifier for the banner
- `tag`: The hashtag/tag displayed (e.g., "#PromoToday", "#Pro")
- `title`: The main title text
- `image`: URL to the banner image
- `backgroundColor`: Hex color code for the banner background
- `actionUrl`: Optional URL to navigate to when clicked (can be null)
- `enabled`: Boolean - set to `false` to hide the banner
- `order`: Number - determines display order (lower numbers appear first)

## Control Methods

### Method 1: WordPress Plugin (✅ Already Implemented)
The WordPress plugin now includes the promo banners endpoint at `/wp-json/skn-jobs/v1/promo-banners`.

**Using the Helper Class:**
```php
// Include the promo banners helper class
require_once SKN_JOBS_PLUGIN_DIR . 'includes/class-promo-banners.php';

// Update banners
$banners = array(
    array(
        'id' => 'promo-today',
        'tag' => '#PromoToday',
        'title' => 'Your Custom Title',
        'image' => 'https://your-image-url.com/image.jpg',
        'backgroundColor' => '#FFE066',
        'actionUrl' => 'https://your-link.com',
        'enabled' => true,
        'order' => 1,
    ),
    array(
        'id' => 'professional-services',
        'tag' => '#Pro',
        'title' => 'Your Professional Services Title',
        'image' => 'https://your-image-url.com/image2.jpg',
        'backgroundColor' => '#FF6B35',
        'actionUrl' => null,
        'enabled' => true,
        'order' => 2,
    ),
);

SKN_Jobs_Promo_Banners::update_banners($banners);

// Or use WordPress options directly
update_option('skn_jobs_promo_banners', $banners);
```

**Enable/Disable a Banner:**
```php
SKN_Jobs_Promo_Banners::set_banner_enabled('promo-today', false); // Hide banner
SKN_Jobs_Promo_Banners::set_banner_enabled('promo-today', true);  // Show banner
```

**Reset to Defaults:**
```php
SKN_Jobs_Promo_Banners::reset_to_defaults();
```

### Method 2: WordPress Options API (Direct)
Update banners directly using WordPress options:

```php
// Save banners
$banners = array(
    array(
        'id' => 'promo-today',
        'tag' => '#PromoToday',
        'title' => 'Your Custom Title',
        'image' => 'https://your-image-url.com/image.jpg',
        'backgroundColor' => '#FFE066',
        'actionUrl' => 'https://your-link.com',
        'enabled' => true,
        'order' => 1,
    ),
);
update_option('skn_jobs_promo_banners', $banners);
```

### Method 3: WP-CLI Command
You can also create a WP-CLI command to manage banners (future enhancement).

### Method 4: WordPress Admin Interface (Future)
A custom admin interface can be added to manage banners through the WordPress dashboard.

## Quick Control Guide

### To Hide a Banner
Set `enabled: false` in the banner data.

### To Change Banner Order
Modify the `order` field (lower numbers appear first).

### To Change Banner Content
Update the `tag`, `title`, `image`, or `backgroundColor` fields.

### To Add a Click Action
Set `actionUrl` to the desired URL. The app will handle the click.

## Testing

1. **Test API Endpoint:**
   ```
   GET https://sknjobs.com/wp-json/skn-jobs/v1/promo-banners
   ```

2. **Expected Response:**
   ```json
   {
     "success": true,
     "data": [
       {
         "id": "promo-today",
         "tag": "#PromoToday",
         "title": "Work with our best service provider",
         "image": "https://...",
         "backgroundColor": "#FFE066",
         "actionUrl": null,
         "enabled": true,
         "order": 1
       }
     ]
   }
   ```

3. **Fallback Behavior:**
   - If API fails, default banners are shown
   - If no banners are enabled, the section is hidden
   - Banner order is automatically sorted

## Mobile App Integration

The mobile app:
- Fetches banners on landing page load
- Filters out disabled banners (`enabled: false`)
- Sorts by `order` field
- Displays banners dynamically
- Handles banner clicks via `actionUrl`

## Quick Usage Examples

### Example 1: Update via PHP (in functions.php or custom plugin)
```php
// Add this to your theme's functions.php or a custom plugin
add_action('init', function() {
    if (is_admin() && current_user_can('manage_options')) {
        // Only run when manually triggered or in admin
        $banners = array(
            array(
                'id' => 'promo-today',
                'tag' => '#PromoToday',
                'title' => 'New Promotional Campaign',
                'image' => 'https://example.com/promo-image.jpg',
                'backgroundColor' => '#FFE066',
                'actionUrl' => 'https://sknjobs.com/promo',
                'enabled' => true,
                'order' => 1,
            ),
        );
        update_option('skn_jobs_promo_banners', $banners);
    }
});
```

### Example 2: Hide All Banners Temporarily
```php
require_once WP_PLUGIN_DIR . '/skn-jobs/includes/class-promo-banners.php';
$banners = SKN_Jobs_Promo_Banners::get_banners();
foreach ($banners as &$banner) {
    $banner['enabled'] = false;
}
SKN_Jobs_Promo_Banners::update_banners($banners);
```

## Next Steps

1. ✅ WordPress REST API endpoint is implemented
2. ✅ Helper class is available for banner management
3. Test the endpoint: `GET /wp-json/skn-jobs/v1/promo-banners`
4. Update banners using the helper class or WordPress options
5. Consider adding an admin interface for easier management (optional)

