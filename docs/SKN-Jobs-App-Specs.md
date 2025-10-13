# 📱 SKN Jobs
**A Service Marketplace for St. Kitts & Nevis**  
*Inspired by Fiverr, Thumbtack, and Task Rabbit*

---

## 🧩 Overview

**SKN Jobs** is a two-sided marketplace mobile app designed for **St. Kitts & Nevis**, connecting everyday users with local service providers.  
Users can post **jobs or tasks**, while providers can list **services** and **apply for jobs**.  
Both sides manage their own listings and interactions directly through the app, powered by a **WordPress backend** with custom REST API endpoints.

---

## 🏗️ System Architecture

| Layer | Technology | Purpose |
|--------|-------------|----------|
| **Frontend** | React Native (Expo) | Mobile app for Android & iOS |
| **Backend CMS** | WordPress | Content & data management |
| **Database** | MySQL | Data storage (WordPress default) |
| **Authentication** | JWT Auth Plugin | Secure login/session handling |
| **Media** | WordPress Media Library / S3 | Store uploaded photos & files |
| **Notifications** | Expo Notifications / Firebase | Push notifications |
| **Payments (Phase 2)** | Stripe | In-app service payments |

---

## 👤 User Roles

### 1. Client (Job Poster)
- Create and manage job listings.
- Browse service providers.
- Accept or reject provider applications.
- Chat with providers.
- Leave reviews and ratings after completion.

### 2. Service Provider
- Create service listings under one or more categories.
- Apply for open jobs.
- Manage applications (pending, accepted, completed).
- Chat with clients.
- Receive and display client reviews.

### 3. Admin (via WordPress)
- Manage listings, categories, and user accounts.
- Moderate reported listings or reviews.
- Handle disputes or content removal.
- Approve featured listings and manage premium plans.

---

## 🗂️ WordPress Backend Structure

### Custom Post Types

| Post Type | Description |
|------------|-------------|
| `job_listing` | Represents user-submitted jobs. |
| `service_listing` | Represents service provider offerings. |
| `application` | Tracks job applications from providers. |
| `review` | Stores ratings and reviews. |

### Custom Taxonomies

| Taxonomy | Linked To | Example Terms |
|-----------|------------|---------------|
| `service_category` | `job_listing`, `service_listing` | Cleaning, Landscaping, Electrical |
| `location` | `job_listing`, `service_listing` | Basseterre, Sandy Point, Nevis |
| `skills` | `service_listing` | DJ, Bartending, Plumbing |

### Custom Fields (via ACF)

| Field | Type | Description |
|--------|------|-------------|
| `price` | Number | Fixed or hourly rate |
| `budget` | Number | Client budget for job |
| `availability` | Select | Available, Booked, Custom Hours |
| `rating_average` | Number | Auto-calculated from reviews |
| `attachments` | File / Image | Uploads for job or service |
| `status` | Select | Open, In Progress, Completed, Canceled |

---

## 🔌 REST API Endpoints

| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/wp-json/skn/v1/jobs` | GET / POST | List or create job listings |
| `/wp-json/skn/v1/jobs/{id}` | GET / PUT / DELETE | View, update, or delete a specific job |
| `/wp-json/skn/v1/services` | GET / POST | List or create service listings |
| `/wp-json/skn/v1/services/{id}` | GET / PUT / DELETE | View, update, or delete a service |
| `/wp-json/skn/v1/applications` | POST | Apply to a job |
| `/wp-json/skn/v1/applications/{id}` | PUT | Update application status |
| `/wp-json/skn/v1/reviews` | POST | Submit review after completion |
| `/wp-json/skn/v1/chat` | GET / POST | Fetch or send chat messages |
| `/wp-json/jwt-auth/v1/token` | POST | User login/authentication |

---

## 📱 Mobile App Modules

### 1. Onboarding & Authentication
- Welcome screen introducing app purpose.
- Email/social login.
- Role selection: *Client* or *Service Provider*.
- Profile setup: name, phone, location, profile photo, short bio.

### 2. Dashboard
- Role-based home screen:
  - Clients: “My Jobs”, “New Applications”, “Messages”.
  - Providers: “My Services”, “Applied Jobs”, “Messages”.
- Quick actions for posting jobs or offering services.

### 3. Browse / Discover
- Category filters.
- Search by keyword, category, or location.
- View listings in grid or list view.
- Sort by price, distance, or rating.

### 4. Job Posting / Service Creation
**Job Posting Fields:**
- Title  
- Description  
- Category (dropdown)  
- Budget  
- Location (map or dropdown)  
- Photos (up to 5)  

**Service Listing Fields:**
- Title  
- Description  
- Category / Subcategory  
- Price or hourly rate  
- Availability schedule  
- Gallery images  

### 5. Applications
- Providers can apply to jobs with a cover message.
- Clients can review all applicants, view profiles, and hire.
- Status updates: *Pending → Accepted → Completed.*

### 6. Messaging System
- Real-time chat using WordPress REST endpoints or Firebase.
- Supports:
  - Text
  - Images
  - Location sharing
- Notifications for new messages.

### 7. Reviews & Ratings
- 1–5 star rating system.
- Written feedback.
- Profile displays total jobs completed and average rating.

### 8. Notifications
- Push notifications for:
  - New job postings (based on provider category).
  - Application responses.
  - Chat messages.
  - Job completion reminders.

---

## 🗺️ Category Hierarchy

### **Home & Garden**
- House Cleaning  
- Spring Cleaning  
- Garden Maintenance  
- Airbnb Tasks  
- BBQ Help  
- Car Wash  
- Cooking & Baking  
- Health & Wellness  
- Home Theatre Help  
- House Sitting  
- Landscaping  
- Laundry Services  
- Lawncare  
- Nutritional Advice  
- Pet Chores  
- Dog Walking  
- Steam Cleaning  
- Upholstery Cleaning  
- Vacate Cleaning  
- Wardrobe Organisation  
- Window Cleaning  
- Pool Cleaning  
- Chef  
- Pet Sitting  
- Home Organisation  
- Oven Cleaning  

### **Tradesman**
- Handyman Services  
- Furniture Assembly  
- Carpentry  
- Appliance Repair  
- Electrical Installation  
- Plumbing  
- Roofing  
- Painting  
- Mechanic  
- Lighting Solutions  
- TV Mounting  
- Waste Removal  
- Whitegoods Installation  

### **General Help**
- Personal Assistant  
- Wait in Line  
- Delivery  
- Shopping  

### **Delivery & Shopping**
- Garbage Disposal  
- Customs Pickup  
- Grocery Shopping  
- Movers  
- Pickup & Delivery  

### **Events & Photography**
- Bartending  
- Catering  
- Chef  
- DJ  
- Event Setup & Cleaning  
- Event Staff  
- Hair & Makeup Artist  
- Models  
- Photo & Video Editing  
- Photography & Video  
- Promotional Staff  
- Wedding Assistant  
- Wedding Planning  
- Wedding Photography  
- Product Photography  

---

## 💵 Monetization (Phase 2)

| Revenue Model | Description |
|----------------|-------------|
| **Featured Listings** | Service providers can pay to appear higher in results. |
| **Transaction Fee** | Commission on each completed job (escrow via Stripe/Wipay). |
| **Subscription Plans** | Monthly premium membership with advanced features. |
| **Ad Placements** | Banner ads for local businesses or sponsors. |

---

## 🔒 Security & Permissions

- All endpoints secured via **JWT Auth**.
- Role-based access control:
  - Clients cannot create services.
  - Providers cannot post jobs (unless dual role enabled).
- File upload validation (MIME types, max file size).
- HTTPS enforced.

---

## 📊 Admin Features (WordPress)

- Review and moderate all listings and applications.
- Approve featured providers.
- Manage categories and subcategories.
- Access analytics dashboard (listings, users, transactions).
- Handle disputes or remove abusive content.

---

## 🚀 MVP Goals

1. Users can create and manage job listings.  
2. Providers can post services and apply for jobs.  
3. Basic in-app chat between users and providers.  
4. Review and rating system.  
5. Full management via WordPress backend.

---

## 🧠 Future Enhancements

- In-app payments and escrow system.  
- Geolocation-based provider discovery.  
- Calendar scheduling for services.  
- Admin analytics and reporting.  
- AI-powered job matching.  
- Push-to-Web sync (public job board website).  

---

## 🧾 Technical Summary

| Feature | Technology |
|----------|-------------|
| Framework | React Native (Expo) |
| Backend | WordPress (CPT + REST API + ACF) |
| Authentication | JWT Auth |
| Database | MySQL |
| Notifications | Expo / Firebase |
| Hosting | WordPress Managed Hosting (SiteGround / Cloudways) |
| Media | WP Media Library / S3 |
| Payment Integration (Future) | Stripe / Wipay Caribbean |
| Map Integration | Google Maps API |

---

## 🧭 Development Roadmap

| Phase | Features |
|--------|-----------|
| **Phase 1 (MVP)** | Auth, Job Posting, Service Listing, Applications, Messaging, Reviews |
| **Phase 2** | Payments, Premium Plans, Push Notifications, Admin Dashboard |
| **Phase 3** | Geolocation Search, Scheduling, Analytics, Local Business Ads |
