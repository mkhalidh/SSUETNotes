# API Module Documentation

This directory contains a clean and scalable API structure for the SSUET Notes Platform frontend. Each file represents a specific domain and exports functions for related API calls using a centralized Axios instance.

## Structure

```
src/api/
├── axiosInstance.js      # Centralized Axios configuration
├── index.js             # Main exports file
├── auth.js              # Authentication endpoints
├── user.js              # User management endpoints
├── notes.js             # Notes content endpoints
├── videos.js            # Video content endpoints
├── payments.js          # Payment processing endpoints
├── subscriptions.js     # Subscription management endpoints
├── dashboard.js         # Dashboard data endpoints
├── content.js           # Content management endpoints
├── notifications.js     # Notification system endpoints
├── feedback.js          # Feedback system endpoints
├── upload.js            # File upload endpoints
├── universities.js      # University management endpoints
├── contact.js           # Contact form endpoints
└── README.md           # This documentation
```

## Centralized Axios Instance

The `axiosInstance.js` file provides a centralized Axios configuration with:

- Base URL configuration
- Automatic token injection
- Error handling interceptors
- Request/response interceptors
- Timeout configuration

## Usage Examples

### Importing API Functions

```javascript
// Import specific functions
import { loginUser, registerUser } from '../api/auth';
import { getNotes, createNote } from '../api/notes';
import { getCurrentUser } from '../api/user';

// Import entire API modules
import { authAPI, notesAPI, userAPI } from '../api';

// Import centralized axios instance
import { axiosInstance } from '../api';
```

### Authentication

```javascript
import { loginUser, registerUser, forgotPassword } from '../api/auth';

// Login
const handleLogin = async (credentials) => {
  try {
    const response = await loginUser(credentials);
    console.log('Login successful:', response.data);
  } catch (error) {
    console.error('Login failed:', error.response?.data);
  }
};

// Register
const handleRegister = async (userData) => {
  try {
    const response = await registerUser(userData);
    console.log('Registration successful:', response.data);
  } catch (error) {
    console.error('Registration failed:', error.response?.data);
  }
};
```

### Content Management

```javascript
import { getNotes, createNote, updateNote, deleteNote } from '../api/notes';

// Get notes with filters
const fetchNotes = async () => {
  try {
    const params = {
      search: 'javascript',
      semester: '3',
      technology: 'web',
      page: 1,
      limit: 10
    };
    const response = await getNotes(params);
    console.log('Notes:', response.data);
  } catch (error) {
    console.error('Failed to fetch notes:', error);
  }
};

// Create note
const handleCreateNote = async (noteData) => {
  try {
    const response = await createNote(noteData);
    console.log('Note created:', response.data);
  } catch (error) {
    console.error('Failed to create note:', error);
  }
};
```

### File Uploads

```javascript
import { uploadDocument, uploadImage, uploadProfileImage } from '../api/upload';

// Upload document
const handleDocumentUpload = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', 'My Document');
    formData.append('category', 'notes');
    
    const response = await uploadDocument(formData);
    console.log('Document uploaded:', response.data);
  } catch (error) {
    console.error('Upload failed:', error);
  }
};

// Upload profile image
const handleProfileImageUpload = async (file) => {
  try {
    const formData = new FormData();
    formData.append('profileImage', file);
    
    const response = await uploadProfileImage(formData);
    console.log('Profile image uploaded:', response.data);
  } catch (error) {
    console.error('Profile image upload failed:', error);
  }
};
```

### Dashboard Data

```javascript
import { getDashboardOverview, getDashboardStats } from '../api/dashboard';

// Get admin dashboard overview
const fetchDashboardData = async () => {
  try {
    const [overview, stats] = await Promise.all([
      getDashboardOverview(),
      getDashboardStats()
    ]);
    
    console.log('Dashboard overview:', overview.data);
    console.log('Dashboard stats:', stats.data);
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
  }
};
```

### Error Handling

All API functions return Axios responses, so you can handle errors consistently:

```javascript
const handleApiCall = async () => {
  try {
    const response = await someApiFunction(data);
    // Handle success
    console.log('Success:', response.data);
  } catch (error) {
    // Handle different types of errors
    if (error.response) {
      // Server responded with error status
      console.error('Server error:', error.response.data);
    } else if (error.request) {
      // Request was made but no response received
      console.error('Network error:', error.request);
    } else {
      // Something else happened
      console.error('Error:', error.message);
    }
  }
};
```

## API Modules Overview

### Auth API (`auth.js`)
- User authentication (login, register, logout)
- Password management (forgot, reset, update)
- User verification and role management

### User API (`user.js`)
- User profile management
- OTP verification
- User activity tracking
- Admin user management functions

### Notes API (`notes.js`)
- CRUD operations for notes
- Note reviews and ratings
- Note saving and downloading

### Videos API (`videos.js`)
- CRUD operations for videos
- Video streaming and management
- Video saving functionality

### Payments API (`payments.js`)
- Payment processing
- Payment request management
- Payment approval/rejection (admin)

### Subscriptions API (`subscriptions.js`)
- Subscription management
- Subscription plans
- Promo codes and validation

### Dashboard API (`dashboard.js`)
- Dashboard statistics and analytics
- User activity summaries
- Content analytics

### Content API (`content.js`)
- Teacher content management
- Content upload and management
- Featured notes management

### Notifications API (`notifications.js`)
- Notification sending and management
- Notification templates
- Read/unread status management

### Feedback API (`feedback.js`)
- Feedback submission and management
- Feedback analytics
- Feedback categories

### Upload API (`upload.js`)
- File upload functionality
- Upload status tracking
- Upload history management

### Universities API (`universities.js`)
- University data management
- University search and filtering
- Bulk university operations

### Contact API (`contact.js`)
- Contact form submissions
- Contact inquiry management
- Contact analytics

## Best Practices

1. **Use the centralized axios instance**: All API calls should use the configured axios instance for consistent behavior.

2. **Handle errors consistently**: Always wrap API calls in try-catch blocks and handle different types of errors appropriately.

3. **Use proper parameter handling**: For functions that accept parameters, use the URLSearchParams for query strings.

4. **File uploads**: Use FormData for file uploads and set the appropriate Content-Type header.

5. **Authentication**: The axios instance automatically handles token injection, so you don't need to manually add Authorization headers.

6. **Import optimization**: Import only the functions you need to keep bundle size minimal.

## Error Handling

The centralized axios instance includes interceptors that handle:
- Automatic token injection
- 401 Unauthorized responses (redirects to login)
- 403 Forbidden responses (logs access denied)
- Network timeouts
- General error logging

## Contributing

When adding new API endpoints:
1. Add the function to the appropriate domain file
2. Export the function individually and as part of the API object
3. Update the index.js file to export the new function
4. Update this README with usage examples
5. Follow the existing naming conventions and patterns 