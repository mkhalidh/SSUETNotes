# SyedNotes API Documentation

## Authentication Routes (`/api/auth`)

### Register User

- **Route**: `POST /api/auth/register`
- **Description**: Register a new user
- **Example Request**:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "whatsapp": "+1234567890"
}
```

### Login User

- **Route**: `POST /api/auth/login`
- **Description**: Login user and get JWT token
- **Example Request**:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Update User Role (Admin Only)

- **Route**: `PUT /api/auth/users/:id/role`
- **Description**: Update user role (requires admin role)
- **Example Request**:

```json
{
  "role": "teacher"
}
```

### Verify Teacher (Admin Only)

- **Route**: `PUT /api/auth/users/:id/verify`
- **Description**: Verify teacher status (requires admin role)
- **Example Request**:

```json
{
  "status": "approved",
  "reason": "Qualifications verified"
}
```

## Contact Routes (`/api/contact`)

### Submit Contact Form

- **Route**: `POST /api/contact`
- **Description**: Submit a contact form (requires basic subscription)
- **Example Request**:

```json
{
  "subject": "Technical Support",
  "message": "Need help with content access"
}
```

### Get User Contacts

- **Route**: `GET /api/contact`
- **Description**: Get user's contact submissions
- **Authorization**: Required

### Update Contact Status (Admin Only)

- **Route**: `PUT /api/contact/:id`
- **Description**: Update contact form status (requires admin role)
- **Example Request**:

```json
{
  "status": "resolved",
  "response": "Issue has been fixed"
}
```

## Content Management Routes (`/api/content-management`)

### Schedule Content (Admin/Editor Only)

- **Route**: `POST /api/content-management/schedule`
- **Description**: Schedule content for future publication
- **Example Request**:

```json
{
  "contentId": "content123",
  "publishDate": "2024-03-20T10:00:00Z",
  "type": "note"
}
```

### Get Content Versions

- **Route**: `GET /api/content-management/versions/:contentType/:contentId`
- **Description**: Get version history of content
- **Authorization**: Required

### Record Content View

- **Route**: `POST /api/content-management/analytics/record-view/:contentType/:contentId`
- **Description**: Record content view for analytics
- **Example Request**:

```json
{
  "duration": 120,
  "device": "mobile"
}
```

## Dashboard Routes (`/api/dashboard`)

### Get Dashboard Overview (Admin Only)

- **Route**: `GET /api/dashboard/overview`
- **Description**: Get platform overview statistics
- **Authorization**: Admin role required

### Get User Analytics (Admin Only)

- **Route**: `GET /api/dashboard/analytics/users`
- **Description**: Get user-related analytics
- **Authorization**: Admin role required

### Get Revenue Analytics (Admin Only)

- **Route**: `GET /api/dashboard/analytics/revenue`
- **Description**: Get revenue-related analytics
- **Authorization**: Admin role required

## Note Routes (`/api/notes`)

### Create Note

- **Route**: `POST /api/notes`
- **Description**: Create a new note
- **Example Request**:

```json
{
  "title": "Mathematics Notes",
  "content": "Content here...",
  "subject": "Mathematics",
  "category": "Lecture Notes"
}
```

### Get Note

- **Route**: `GET /api/notes/:id`
- **Description**: Get note by ID
- **Authorization**: Required

### Add Review

- **Route**: `POST /api/notes/:id/reviews`
- **Description**: Add review to a note
- **Example Request**:

```json
{
  "rating": 5,
  "comment": "Great notes!"
}
```

## Payment Routes (`/api/payments`)

### Process Payment

- **Route**: `POST /api/payments/process`
- **Description**: Process a payment
- **Example Request**:

```json
{
  "amount": 1000,
  "paymentMethod": "jazzcash",
  "subscriptionType": "premium"
}
```

### Get Payment History

- **Route**: `GET /api/payments/history`
- **Description**: Get user's payment history
- **Authorization**: Required

### Get Payment Analytics (Admin Only)

- **Route**: `GET /api/payments/analytics`
- **Description**: Get payment analytics
- **Authorization**: Admin role required

## Promo Routes (`/api/promos`)

### Create Promo (Admin Only)

- **Route**: `POST /api/promos`
- **Description**: Create a new promo code
- **Example Request**:

```json
{
  "code": "WELCOME2024",
  "discount": 20,
  "validUntil": "2024-12-31",
  "maxUses": 100
}
```

### Validate Promo Code

- **Route**: `POST /api/promos/validate`
- **Description**: Validate a promo code
- **Example Request**:

```json
{
  "code": "WELCOME2024"
}
```

### Get Promo Stats (Admin Only)

- **Route**: `GET /api/promos/stats`
- **Description**: Get promo code statistics
- **Authorization**: Admin role required

## Subscription Routes (`/api/subscriptions`)

### Get Pricing

- **Route**: `GET /api/subscriptions/pricing`
- **Description**: Get subscription pricing plans

### Start Trial

- **Route**: `POST /api/subscriptions/start-trial`
- **Description**: Start a subscription trial
- **Authorization**: Required

### Get Subscription Status

- **Route**: `GET /api/subscriptions/status`
- **Description**: Get current subscription status
- **Authorization**: Required

## Teacher Routes (`/api/teacher`)

### Get Teacher Profile

- **Route**: `GET /api/teacher/profile`
- **Description**: Get teacher profile
- **Authorization**: Teacher role required

### Upload Content

- **Route**: `POST /api/teacher/content`
- **Description**: Upload educational content
- **Example Request**:

```json
{
  "title": "Physics Notes",
  "description": "Complete physics notes",
  "subject": "Physics",
  "file": "file.pdf"
}
```

### Get Content Stats

- **Route**: `GET /api/teacher/content/stats`
- **Description**: Get content statistics
- **Authorization**: Teacher role required

## University Routes (`/api/universities`)

### Get Universities

- **Route**: `GET /api/universities`
- **Description**: Get all universities

### Create University (Admin Only)

- **Route**: `POST /api/universities`
- **Description**: Create a new university
- **Example Request**:

```json
{
  "name": "Sir Syed University",
  "location": "Karachi",
  "fields": ["Engineering", "Business"]
}
```

### Add Field (Admin Only)

- **Route**: `POST /api/universities/:id/fields`
- **Description**: Add a new field to university
- **Authorization**: Admin role required

## Upload Routes (`/api/upload`)

### Upload Note File

- **Route**: `POST /api/upload/notes`
- **Description**: Upload a note file
- **Authorization**: Required
- **Content-Type**: multipart/form-data

### Upload Video File

- **Route**: `POST /api/upload/videos`
- **Description**: Upload a video file
- **Authorization**: Required
- **Content-Type**: multipart/form-data

### Upload Profile Picture

- **Route**: `POST /api/upload/profile`
- **Description**: Upload profile picture
- **Authorization**: Required
- **Content-Type**: multipart/form-data

## User Routes (`/api/users`)

### Register User

- **Route**: `POST /api/users/register`
- **Description**: Register a new user
- **Example Request**:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Get All Users (Admin Only)

- **Route**: `GET /api/users`
- **Description**: Get all users
- **Authorization**: Admin role required

### Track User Activity

- **Route**: `POST /api/users/track-activity`
- **Description**: Track user activity
- **Authorization**: Required

## Video Routes (`/api/videos`)

### Create Video

- **Route**: `POST /api/videos`
- **Description**: Create a new video entry
- **Example Request**:

```json
{
  "title": "Physics Lecture",
  "description": "Introduction to Physics",
  "url": "video-url",
  "thumbnail": "thumbnail-url"
}
```

### Get Video

- **Route**: `GET /api/videos/:id`
- **Description**: Get video by ID

### Add Review

- **Route**: `POST /api/videos/:id/reviews`
- **Description**: Add review to a video
- **Authorization**: Required

## Teacher Management

### Creating a Teacher

There are two methods to create a teacher in the system:

#### Method 1: Admin Converting Existing User (Recommended)

1. Admin logs into the system
2. Navigates to user management
3. Selects the user to convert
4. Updates the user's role to "teacher"
5. Verifies the teacher's credentials

**API Endpoint**:

- **Route**: `PUT /api/auth/users/:id/role`
- **File**: `backend/routes/auth.js`
- **Controller**: `backend/controllers/authController.js`
- **Method**: Admin Only
- **Example Request**:

```json
{
  "role": "teacher"
}
```

#### Method 2: Direct Registration as Teacher

1. User registers with teacher role
2. Admin receives notification
3. Admin verifies credentials
4. Teacher status becomes active

**API Endpoint**:

- **Route**: `POST /api/auth/register`
- **File**: `backend/routes/auth.js`
- **Controller**: `backend/controllers/authController.js`
- **Example Request**:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "whatsapp": "+1234567890",
  "role": "teacher",
  "subjects": ["Mathematics", "Physics"],
  "expertise": ["Calculus", "Mechanics"],
  "bio": "Experienced teacher with 5 years of experience"
}
```

### Teacher Verification Process

After a user becomes a teacher (either method), they need to be verified:

1. **Admin Reviews Teacher**:

   - Checks credentials
   - Reviews submitted documents
   - Verifies expertise

2. **Admin Verifies Teacher**:
   - Approves or rejects the teacher
   - Can provide feedback if rejected

**API Endpoint**:

- **Route**: `PUT /api/auth/users/:id/verify`
- **File**: `backend/routes/auth.js`
- **Controller**: `backend/controllers/authController.js`
- **Method**: Admin Only
- **Example Request**:

```json
{
  "status": "approved",
  "reason": "Credentials verified successfully"
}
```

### Teacher Status States

A teacher can have the following statuses:

1. **Pending**: Initial state after registration or role change
2. **Approved**: Teacher is verified and can upload content
3. **Rejected**: Teacher application was rejected
4. **Suspended**: Teacher temporarily suspended

### Teacher Profile Management

Once verified, teachers can manage their profiles:

**API Endpoints**:

- **Get Profile**:

  - **Route**: `GET /api/teacher/profile`
  - **File**: `backend/routes/teacher.js`
  - **Controller**: `backend/controllers/teacherController.js`
  - **Method**: Teacher Only

- **Update Profile**:
  - **Route**: `PUT /api/teacher/profile`
  - **File**: `backend/routes/teacher.js`
  - **Controller**: `backend/controllers/teacherController.js`
  - **Method**: Teacher Only
  - **Example Request**:

```json
{
  "subjects": ["Mathematics", "Physics"],
  "expertise": ["Calculus", "Mechanics"],
  "bio": "Updated bio information"
}
```

### Teacher Content Management

After verification, teachers can:

1. **Upload Content**:
   - **Route**: `POST /api/teacher/content`
   - **File**: `backend/routes/teacher.js`
   - **Controller**: `backend/controllers/teacherController.js`
   - **Method**: Teacher Only
   - **Example Request**:

```json
{
  "title": "Physics Notes",
  "description": "Complete physics notes",
  "subject": "Physics",
  "file": "file.pdf",
  "tags": ["mechanics", "kinematics"]`
}
```

2. **View Content Statistics**:
   - **Route**: `GET /api/teacher/content/stats`
   - **File**: `backend/routes/teacher.js`
   - **Controller**: `backend/controllers/teacherController.js`
   - **Method**: Teacher Only

### Important Notes for Teachers

1. **Verification Requirements**:

   - Valid educational credentials
   - Teaching experience
   - Subject expertise
   - Professional references

2. **Content Guidelines**:

   - Must follow platform guidelines
   - Content must be original
   - Must include proper citations
   - Must be properly formatted

3. **Account Management**:
   - Keep profile updated
   - Maintain active status
   - Follow platform policies
