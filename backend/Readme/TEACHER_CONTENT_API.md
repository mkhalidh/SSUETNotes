# Teacher Content API Documentation

This document provides information about the Teacher Content API endpoints used for uploading and managing educational content files.

## Base URL

```
/api/teacher-content
```

## Authentication

Most routes require authentication using JSON Web Tokens (JWT). Include the token in the Authorization header of your request:

```
Authorization: Bearer <your-token>
```

## Content Upload Workflow

1. Teacher uploads educational content with a file
2. Content is stored with "pending" status
3. Admin reviews and approves/rejects the content
4. Approved content is visible to students/users

## Endpoints

### Public Endpoints

#### Get Single Content

```
GET /api/teacher-content/:id
```

Returns details of a specific teacher content item.

**Response**

```json
{
  "success": true,
  "data": {
    "_id": "content-id",
    "title": "Introduction to Programming",
    "description": "Learn the basics of programming with this guide",
    "subject": "Computer Science",
    "semester": "1st Semester",
    "technology": "Python",
    "university": {
      "_id": "university-id",
      "name": "Sample University"
    },
    "fileUrl": "/uploads/file-name.pdf",
    "fileType": "pdf",
    "originalFileName": "intro-to-programming.pdf",
    "teacher": {
      "_id": "teacher-id",
      "name": "Teacher Name"
    },
    "status": "approved",
    "viewCount": 10,
    "downloadCount": 5,
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
}
```

#### Download Content

```
GET /api/teacher-content/:id/download
```

Downloads the file associated with the content. Requires authentication.

#### Search Content

```
GET /api/teacher-content/search
```

Search for content based on various criteria.

**Query Parameters**

- `query`: Text search query
- `subject`: Filter by subject
- `semester`: Filter by semester
- `university`: Filter by university ID

**Response**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "content-id-1",
      "title": "Introduction to Programming",
      "description": "Learn the basics of programming with this guide",
      "subject": "Computer Science",
      "semester": "1st Semester",
      "teacher": {
        "_id": "teacher-id",
        "name": "Teacher Name"
      },
      "university": {
        "_id": "university-id",
        "name": "Sample University"
      },
      "fileType": "pdf",
      "status": "approved",
      "viewCount": 10,
      "downloadCount": 5,
      "createdAt": "2023-01-01T00:00:00.000Z"
    },
    {
      "_id": "content-id-2",
      "title": "Advanced Programming Techniques",
      "description": "Advanced programming concepts and patterns",
      "subject": "Computer Science",
      "semester": "2nd Semester",
      "teacher": {
        "_id": "teacher-id",
        "name": "Teacher Name"
      },
      "university": {
        "_id": "university-id",
        "name": "Sample University"
      },
      "fileType": "pdf",
      "status": "approved",
      "viewCount": 8,
      "downloadCount": 3,
      "createdAt": "2023-01-02T00:00:00.000Z"
    }
  ]
}
```

### Teacher Endpoints

All teacher endpoints require authentication and the "teacher" role.

#### Upload Content

```
POST /api/teacher-content/teacher/upload
```

Uploads new educational content with a file.

**Request Body (multipart/form-data)**

- `title`: Content title (required)
- `description`: Content description (required)
- `subject`: Subject name (required)
- `semester`: Semester (required)
- `technology`: Technology or tools covered (optional)
- `university`: University ID (required)
- `file`: PDF or Word document file (required)

**Response**

```json
{
  "success": true,
  "data": {
    "_id": "content-id",
    "title": "Introduction to Programming",
    "description": "Learn the basics of programming with this guide",
    "subject": "Computer Science",
    "semester": "1st Semester",
    "technology": "Python",
    "university": "university-id",
    "fileUrl": "/uploads/file-name.pdf",
    "fileType": "pdf",
    "originalFileName": "intro-to-programming.pdf",
    "teacher": "teacher-id",
    "status": "pending",
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
}
```

#### Get Teacher's Content

```
GET /api/teacher-content/teacher
```

Returns all content uploaded by the authenticated teacher.

**Response**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "content-id-1",
      "title": "Introduction to Programming",
      "description": "Learn the basics of programming with this guide",
      "subject": "Computer Science",
      "semester": "1st Semester",
      "status": "approved",
      "fileType": "pdf",
      "createdAt": "2023-01-01T00:00:00.000Z"
    },
    {
      "_id": "content-id-2",
      "title": "Advanced Programming Techniques",
      "description": "Advanced programming concepts and patterns",
      "subject": "Computer Science",
      "semester": "2nd Semester",
      "status": "pending",
      "fileType": "pdf",
      "createdAt": "2023-01-02T00:00:00.000Z"
    }
  ]
}
```

#### Update Content

```
PUT /api/teacher-content/teacher/:id
```

Updates a specific content item. Teachers can only update their own content.

**Request Body**

```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "subject": "Updated Subject",
  "semester": "Updated Semester",
  "technology": "Updated Technology"
}
```

**Response**

```json
{
  "success": true,
  "data": {
    "_id": "content-id",
    "title": "Updated Title",
    "description": "Updated description",
    "subject": "Updated Subject",
    "semester": "Updated Semester",
    "technology": "Updated Technology",
    "status": "pending",
    "updatedAt": "2023-01-03T00:00:00.000Z"
  }
}
```

#### Delete Content

```
DELETE /api/teacher-content/teacher/:id
```

Deletes a specific content item. Teachers can only delete their own content.

**Response**

```json
{
  "success": true,
  "data": {}
}
```

### Admin Endpoints

All admin endpoints require authentication and the "admin" role.

#### Get All Content

```
GET /api/teacher-content/admin
```

Returns all content with pagination.

**Query Parameters**

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 25)
- `sort`: Sort field (default: -createdAt)
- `status`: Filter by status (approved, pending, rejected)

**Response**

```json
{
  "success": true,
  "count": 50,
  "pagination": {
    "current": 1,
    "pages": 2,
    "next": 2,
    "prev": null
  },
  "data": [
    {
      "_id": "content-id-1",
      "title": "Introduction to Programming",
      "description": "Learn the basics of programming with this guide",
      "subject": "Computer Science",
      "semester": "1st Semester",
      "teacher": {
        "_id": "teacher-id",
        "name": "Teacher Name"
      },
      "status": "pending",
      "createdAt": "2023-01-01T00:00:00.000Z"
    }
    // More items...
  ]
}
```

#### Update Content Status

```
PUT /api/teacher-content/admin/:id/status
```

Updates the status of a content item (approve or reject).

**Request Body**

```json
{
  "status": "approved",
  "rejectedReason": "Reason for rejection (required if status is 'rejected')"
}
```

**Response**

```json
{
  "success": true,
  "data": {
    "_id": "content-id",
    "title": "Introduction to Programming",
    "status": "approved",
    "approvedBy": "admin-id",
    "approvedAt": "2023-01-03T00:00:00.000Z",
    "isPublished": true
  }
}
```

## File Types

The system accepts the following file types:

- PDF documents (`.pdf`)
- Microsoft Word documents (`.doc`, `.docx`)

## Error Responses

```json
{
  "success": false,
  "error": "Error message",
  "code": 400
}
```

Common error codes:

- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error
