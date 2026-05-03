# Scholarship & Opportunity Platform - Requirements Document

---

## 1. Product Overview

**Working App Name Ideas:**
- Opportunity Hub
- Naija Opportunities
- ScholarLink NG

**Vision:** A mobile-first platform for Nigeria that helps users discover scholarships, jobs, internships, and career support. It connects opportunity seekers with providers through personalized recommendations, alerts, and an easy application process.

**Purpose:**
- Help Nigerian students and young professionals discover relevant funding and work opportunities
- Provide filtering, alerts, and personalization for scholarships, internships, and job listings
- Enable fast, reliable access to opportunity information through mobile and web experiences

**Target Users:**
- **Students/Job Seekers:** Primary users seeking scholarships, grants, internships, and career opportunities
- **Institutions:** Universities, colleges posting scholarship opportunities
- **Organizations:** Companies offering internships, sponsorships, grants
- **Admins:** Platform moderators managing content, users, and compliance

**Core Value Proposition:**
- Centralized discovery of vetted opportunities
- Personalized opportunity matching based on profile/achievements
- Simplified application process with document management
- Real-time notifications and deadline tracking
- Progress tracking from application → acceptance
- Direct communication between seekers and providers

---

## 2. Functional Requirements

### 2.1 User Management
- **Sign Up / Login**
  - Email and password authentication
  - Optional Google login
  - Secure password reset
- **User Profile**
  - Name
  - Education level (SSCE, Undergraduate, Graduate)
  - Field of study
  - Preferred opportunity types (Scholarship, Job, Internship)
  - Location preference (Nigeria, abroad, remote)
  - Save preferences for personalization
- **Personalization**
  - Preference-based opportunity suggestions
  - Saved search criteria
  - Profile-based notifications
- **Account Settings**
  - Notification preferences
  - Email digest settings (daily/weekly)
  - Privacy controls
  - Account management and logout

### 2.2 Opportunity Management (Core Feature)

- **For Opportunity Providers (Institutions/Organizations)**
  - Create opportunity listings with rich details:
    - Title, description, category, subcategory
    - Requirements/eligibility criteria
    - Award amount/benefits
    - Deadlines (application, decision, start date)
    - Location (on-site/remote/hybrid)
    - Contact information and application instructions
    - Document requirements (essays, recommendation letters, etc.)
  - Edit/publish/archive opportunities
  - View applications and applicant details
  - Send decisions (approved/rejected) with feedback
  - Communication tools (messages, updates)
  - Analytics on views, applications, applicant quality

- **For Opportunity Seekers (Students/Job Seekers)**
  - Browse and filter opportunities by:
    - Category (scholarship, grant, internship, fellowship)
    - Location, deadline, eligibility
    - Award amount, duration
  - Save opportunities to wishlist
  - View recommended opportunities (AI-powered matching)
  - Apply with single-click if profile complete
  - Track application status
  - Receive decision notifications
  - View feedback from providers
  - Access application history

### 2.3 Application System

- **Application Submission**
  - Multi-step form builder
  - Auto-fill from profile data
  - File uploads (resume, essays, certificates)
  - Recommendation letter requests (automated email invites to recommenders)
  - Application deadline enforcement
  - Save-and-continue functionality
  - Preview before submission

- **Applicant Tracking (ATS)**
  - View all applications in dashboard
  - Filter/sort applications
  - Rate and review applicants
  - Bulk messaging to applicants
  - Export applicant data (CSV)
  - Decision workflow (approve/reject/waitlist)

### 2.4 Opportunity Discovery

- **Search & Filter (Core Feature)**
  - Search by keyword (e.g. "engineering scholarship")
  - Filter by:
    - Category (Scholarship, Job, Internship)
    - Location (Nigeria, UK, Remote, etc.)
    - Deadline
    - Field of study
    - Funding type (fully funded, partial)
    - Experience level
- **Opportunity Details Page**
  - Title
  - Description
  - Eligibility criteria
  - Deadline
  - Location
  - Category
  - Requirements
  - Application link (external)
  - Source (important for trust)
- **Bookmarking System**
  - Save opportunities
  - View saved list
  - Remove from saved
  - Optional offline access for saved items
- **Notifications**
  - New opportunity alerts based on user preferences
  - Deadline reminders (e.g. 3 days before)
  - Daily/weekly digest emails or in-app summaries
- **Recommendation System (Basic)**
  - Suggest opportunities based on user profile
  - Factor previous searches and bookmarked opportunities
- **Sharing**
  - Share opportunity via WhatsApp
  - Copy opportunity link

### 2.5 Communication

- **In-App Messaging**
  - Direct messages between seekers and providers
  - Notification system
  - Message read receipts

- **Automated Notifications**
  - Application status updates
  - Deadline reminders
  - New matching opportunities
  - Announcement broadcasts

- **Email Integration (Brevo)**
  - Welcome emails
  - Application confirmations
  - Decision notifications
  - Deadline reminders
  - Newsletter/digest emails

### 2.6 Media Management (Cloudinary)

- **Image Uploads**
  - Profile pictures with automatic optimization
  - Institution/organization logos
  - Opportunity images/thumbnails
  - Responsive image delivery

- **Document Management**
  - Virus scanning on upload
  - Secure storage of resumes, essays, certificates
  - Version history and audit trail

### 2.7 Analytics & Reporting

- **For Providers**
  - Dashboard: application count, acceptance rate, conversion metrics
  - Demographic insights on applicants
  - Quality scores
  - ROI tracking

- **For Admins**
  - Platform health metrics
  - User growth trends
  - Opportunity posting rates
  - System performance metrics

### 2.8 Admin Panel

- **User Management**
  - Ban/suspend users
  - Verify institutional accounts
  - View user activity logs

- **Content Moderation**
  - Review opportunity listings
  - Flag inappropriate content
  - Publish/reject opportunities

- **System Configuration**
  - Manage categories and tags
  - Set platform policies
  - Configure notification templates

---

## 3. Non-Functional Requirements

### 3.1 Performance
- **Search Speed:** Search results return in under 2 seconds for normal queries
- **Page Load:** Fast interface interactions for web and mobile
- **API Latency:** Minimal backend response time with optimized queries
- **Image Delivery:** Use optimized media and CDN distribution
- **Data Efficiency:** Keep payload sizes small to save mobile data

### 3.2 Scalability
- **User Load:** Handle thousands of active users and growing traffic
- **Modular Architecture:** Separate frontend, backend, and services for scale
- **Database Growth:** Efficient indexing and sharding strategy
- **Caching:** Use Redis or similar for search filters and session caches

### 3.3 Reliability & Availability
- **Valid Listings:** Detect and remove fake or expired listings
- **Uptime:** Reliable availability for core discovery and notification flows
- **Offline Support:** Cache saved items for limited offline access
- **Recovery:** Quick service recovery from outages

### 3.4 Security
- **Authentication:** Secure email/password login with optional Google sign-in
- **Authorization:** Protect user and provider data with role-based access
- **Data Protection:** Secure sensitive profile and preference data
- **Input Validation:** Protect against injection, XSS, and common API attacks
- **Session Safety:** Use secure tokens and session policies

### 3.5 Usability
- **Mobile Optimization:** Low-data mobile experience for Nigerian users
- **Offline Awareness:** Saved favorites remain accessible when offline
- **Simple Filtering:** Clearly structured search and filter controls
- **Notification Experience:** Timely alerts for new opportunities and deadlines
- **Localization:** Support Nigerian location and remote opportunity contexts
- **Loading States:** Clear feedback for user actions
- **Error Messages:** Clear, actionable error messages

### 3.6 Maintainability
- **Code Quality:** Consistent naming, documentation, comments
- **Testing:** Unit tests (80%+ coverage), integration tests
- **Logging:** Structured logging for debugging
- **Monitoring:** Real-time error tracking and alerting (Sentry/similar)

---

## 4. System Architecture

### Frontend (Mobile App)
- **Platform:** React Native
- **Handles:**
  - UI and user interaction
  - Local caching of bookmarks and preferences
  - Offline viewing of saved opportunities
  - Low-data mobile experience

### Backend (Server)
- **Platform:** Node.js + Express.js
- **Handles:**
  - API endpoints for users, opportunities, bookmarks, and notifications
  - Business logic and personalization
  - Notification scheduling and delivery
  - Search, filter, and data processing
- **Stores:**
  - Users
  - Opportunities
  - Bookmarks
  - Notifications

### External Services
- **Hosting:** AWS or Google Cloud
- **Push Notifications:** Firebase Cloud Messaging (FCM)
- **Optional APIs:** Third-party job listing and scholarship feeds

### Architecture Notes
- Mobile-first architecture with API-first backend
- Start with manual opportunity curation, then automate with scraping later
- Use MongoDB for flexible data storage
- Use Redis for cache and session support if needed
- Keep frontend and backend decoupled for future web or app clients

---

## 5. Database Design

### 5.1 Collections/Schema

#### Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  phone: String,
  password: String (hashed),
  firstName: String,
  lastName: String,
  role: Enum ['student', 'institution', 'organization', 'admin'],
  profilePicture: String (Cloudinary URL),
  bio: String,
  skills: [String],
  interests: [String],
  educationHistory: [{
    school: String,
    degree: String,
    fieldOfStudy: String,
    startDate: Date,
    endDate: Date,
    grade: String
  }],
  achievements: [{
    title: String,
    date: Date,
    description: String,
    certificate: String (Cloudinary URL)
  }],
  isEmailVerified: Boolean,
  isPhoneVerified: Boolean,
  createdAt: Date,
  updatedAt: Date,
  lastLogin: Date,
  isActive: Boolean,
  metadata: {
    loginAttempts: Number,
    lockedUntil: Date
  }
}
```

#### Opportunities Collection
```javascript
{
  _id: ObjectId,
  title: String (indexed),
  description: String,
  category: Enum ['scholarship', 'grant', 'internship', 'fellowship', 'job'],
  subcategory: String,
  providerId: ObjectId (ref: Users),
  providerName: String (denormalized for performance),
  award: {
    type: Enum ['cash', 'tuition', 'stipend', 'other'],
    amount: Number,
    currency: String
  },
  eligibility: {
    minGPA: Number,
    maxAge: Number,
    fieldsOfStudy: [String],
    countries: [String],
    educationLevel: [String]
  },
  location: {
    type: Enum ['on-site', 'remote', 'hybrid'],
    city: String,
    country: String,
    coordinates: GeoJSON
  },
  deadlines: {
    applicationDeadline: Date,
    decisionDate: Date,
    startDate: Date
  },
  requirements: {
    documents: [String], // ['resume', 'essay', 'recommendation', 'transcript']
    essayTopics: [{
      topic: String,
      wordLimit: Number
    }],
    recommendationLettersRequired: Number
  },
  image: String (Cloudinary URL),
  views: Number,
  applicationCount: Number,
  status: Enum ['draft', 'published', 'closed', 'archived'],
  createdAt: Date,
  updatedAt: Date,
  tags: [String] (indexed)
}
```

#### Applications Collection
```javascript
{
  _id: ObjectId,
  opportunityId: ObjectId (ref: Opportunities, indexed),
  applicantId: ObjectId (ref: Users, indexed),
  providerId: ObjectId (denormalized from opportunity),
  status: Enum ['draft', 'submitted', 'under_review', 'accepted', 'rejected', 'waitlisted'],
  submittedAt: Date,
  responses: {
    // Dynamic based on opportunity requirements
    resumeUrl: String (Cloudinary URL),
    essayResponses: [{
      topic: String,
      response: String
    }],
    recommendationLetters: [{
      recommenderName: String,
      recommenderEmail: String,
      status: Enum ['pending', 'submitted'],
      submittedUrl: String (Cloudinary URL),
      submittedAt: Date
    }],
    customFields: Map // JSON-like structure
  },
  score: Number, // AI-generated match score (0-100)
  decision: {
    status: String,
    decidedAt: Date,
    decidedBy: ObjectId (ref: Users - admin/provider),
    feedback: String
  },
  notes: [{
    content: String,
    createdBy: ObjectId (ref: Users),
    createdAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

#### Messages Collection
```javascript
{
  _id: ObjectId,
  conversationId: ObjectId (indexed),
  senderId: ObjectId (ref: Users),
  recipientId: ObjectId (ref: Users),
  content: String,
  attachments: [String] (Cloudinary URLs),
  readAt: Date,
  createdAt: Date
}
```

#### Notifications Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users, indexed),
  type: String ['application_status', 'deadline_reminder', 'new_match', 'message'],
  title: String,
  content: String,
  relatedEntityId: ObjectId,
  relatedEntityType: String,
  read: Boolean,
  readAt: Date,
  createdAt: Date
}
```

### 5.2 Indexing Strategy
```javascript
// Critical indexes for performance
db.users.createIndex({ email: 1 });
db.users.createIndex({ role: 1 });
db.opportunities.createIndex({ title: 'text', description: 'text' });
db.opportunities.createIndex({ category: 1, status: 1 });
db.opportunities.createIndex({ deadlines.applicationDeadline: 1 });
db.opportunities.createIndex({ location.coordinates: '2dsphere' }); // Geospatial
db.applications.createIndex({ opportunityId: 1, applicantId: 1 }); // Composite
db.applications.createIndex({ status: 1, applicantId: 1 });
db.notifications.createIndex({ userId: 1, createdAt: -1 });
```

---

## 6. Workflow

### User Flow
1. User signs up
2. User sets preferences
3. User lands on dashboard with recommended opportunities
4. User searches or filters
5. User views opportunity details
6. User bookmarks or applies
7. System tracks behavior and sends notifications

### Admin / Data Flow
**Option A (Manual Curation – BEST for MVP)**
- Admin uploads opportunities via dashboard
- Admin verifies source and trust
- Admin ensures data quality and expiry status
- Admin keeps a healthy opportunity count for launch

**Option B (Automated Scraping – ADVANCED)**
- Scrape websites for opportunities later
- Clean and verify scraped data
- Remove duplicates and bad listings
- Use automated feeds only after manual curation is stable

> ⚠️ Start with manual curation, automate later.

---

## 7. App Screens (UI Structure)

- Splash Screen
- Onboarding
- Login / Register
- Home (feed of opportunities)
- Search & Filter
- Opportunity Details
- Bookmarks
- Profile
- Notifications

---

## 8. MVP Scope (Build This First)

### Phase 1: Launch Fast
- User authentication
- Opportunity listing
- Search/filter
- Opportunity details page
- Bookmark saved opportunities

### Phase 2
- Notifications
- Personalization
- Deadline reminders

### Phase 3
- Recommendation engine
- Admin dashboard
- Analytics

---

## 9. Security Considerations

- Password hashing with bcrypt
- HTTPS APIs only
- Input validation to avoid spam and fake data
- Admin-only content upload and verification

---

## 10. Biggest Risks (Read This Carefully)

- ❌ Fake opportunities
  - You must verify sources
- ❌ Outdated listings
  - Add expiry system (auto-hide after deadline)
- ❌ Too many notifications
  - Users uninstall fast
- ❌ Empty app problem
  - You need at least 50–100 opportunities at launch

---

## 11. What Will Make Your App Stand Out

- **Verified badge for trusted opportunities**
- **Nigeria-focused filtering**
- **Clean, simple UI** (most apps in this space are messy)
- **Fast loading even on low data**

---

## 12. Testing & Localhost Links

- Frontend development server: http://localhost:3000
- Backend development server: http://localhost:4000
**What:** Students request letters → Email sent to recommenders → One-click submission link
- **Why it matters:** Makes tedious process frictionless; increases completion rate
- **Implementation:**
  - In-app request with pre-filled details
  - Recommender gets unique secure link
  - Direct upload to application
  - Auto-reminder emails (1 week before deadline)

#### 4. **Provider Analytics Dashboard**
**What:** Real-time insights: views, applicants, conversion, demographic breakdowns
- **Why it matters:** Providers optimize their opportunities; attracts serious organizations
- **Metrics:**
  - Geographic distribution of applicants
  - Top skills of applicants
  - Application funnel (views → applications → accepted)
  - Time-to-hire/decide metrics

#### 5. **Real-Time Notifications & Deadline Tracking**
**What:** Push notifications on application status, deadline reminders, new matches
- **Why it matters:** Students don't miss deadlines; get updates instantly
- **Smart Timing:**
  - Reminder 7 days before deadline
  - Reminder 1 day before
  - Notification when decision made
  - Option for personalized digest emails

#### 6. **Community & Social Proof**
**What:** Provider reviews/ratings, success stories, testimonials, forum
- **Why it matters:** Builds trust, increases platform stickiness
- **Features:**
  - Student reviews of their experience (5-star rating)
  - Provider reputation score
  - Success stories blog (students who won scholarships)
  - Community forum for Q&A

#### 7. **Opportunity Verification & Badge System**
**What:** Verified opportunities have badge; manual provider verification
- **Why it matters:** Filters scams, builds trust, differentiates from competitors
- **Verification Process:**
  - Email domain match (university.edu) or business verification
  - Manual review by admin
  - Blue badge displayed
  - Previous year data validation (did they give awards?)

#### 8. **Multi-Opportunity Bulk Applications**
**What:** Smart template system to apply to multiple similar opportunities at once
- **Why it matters:** Saves students hours; increases application volume
- **How:**
  - Save application responses as template
  - Apply to 3+ opportunities with auto-fill + minimal edits
  - Selective overrides per opportunity

#### 9. **Mobile-First Design & Progressive Web App**
**What:** Highly optimized mobile experience + PWA for offline access
- **Why it matters:** 60%+ users on mobile; offline access during travel
- **Implementation:**
  - React Native for iOS/Android
  - PWA wrapper for web (installable, offline)
  - Lightning-fast load times (< 2 sec)

#### 10. **Transparent Opportunity Scoring**
**What:** Show students WHY they're recommended an opportunity (transparency)
- **Why it matters:** Users trust recommendations more; feel seen
- **Example:**
  ```
  ✓ Your skills match 85% (Computer Science + Python)
  ✓ You meet eligibility (GPA 3.5+, age < 25)
  ✓ Similar students have won before (50+ acceptances)
  ✓ Deadline in 2 weeks (good timing)
  Overall Fit: 8.2/10 ⭐⭐⭐⭐
  ```

#### 11. **Direct Provider Integration**
**What:** APIs/webhooks for organizations to post opportunities directly
- **Why it matters:** Seamless integration for big partners; more opportunities
- **Use Cases:**
  - Company posts internship → Shows in platform automatically
  - University syncs scholarship data nightly

---

## Recommended Tech Stack

### Frontend
- **Web:** Next.js (React) + TypeScript + TailwindCSS
- **Mobile:** React Native + Expo (for rapid deployment)

### Backend
- **Runtime:** Node.js (Express.js or Fastify)
- **Language:** TypeScript

### Database
- **Primary:** MongoDB (Atlas for managed hosting)
- **Cache:** Redis (for sessions, real-time data)

### Third-Party Services
- **Media:** Cloudinary
- **Email:** Brevo (formerly Sendinblue)
- **Hosting:** AWS (or Heroku for simpler deployment)
- **Monitoring:** Sentry + LogRocket

### DevOps
- **CI/CD:** GitHub Actions
- **Containerization:** Docker
- **Infrastructure:** AWS ECS or Heroku

---

## Recommended Build Order

1. **Phase 1: MVP (Weeks 1-8)** ← START HERE
   - Web app only (React + Next.js)
   - Core features (auth, profiles, CRUD opportunities, applications, basic notifications)
   
2. **Phase 2: Enhancement (Weeks 9-12)**
   - Mobile app (React Native)
   - Recommendation letters
   - Real-time notifications
   - Basic matching

3. **Phase 3: Scale & Polish (Weeks 13+)**
   - Advanced features (analytics, AI recommendations, payment)
   - Performance optimization
   - Community features

---

**Document Version:** 1.0 | **Date:** April 19, 2026 | **Status:** Ready for Development
