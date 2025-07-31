# Deleting Teacher Content Guide

This guide explains how to delete teacher content from the platform.

## Authentication

First, ensure you're authenticated as a teacher:

```
POST /api/auth/login
```

**Request Body:**

```json
{
  "email": "teacher@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "60a1b2c3d4e5f6a7b8c9d0e1",
    "name": "Teacher Name",
    "email": "teacher@example.com",
    "role": "teacher"
  }
}
```

Save the token for use in subsequent requests.

## Getting Your Content

Before deleting content, you may want to retrieve a list of your content:

```
GET /api/teacher-content/teacher
```

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60a1b2c3d4e5f6a7b8c9d0e3",
      "title": "Introduction to Programming",
      "description": "This course introduces basic concepts...",
      "subject": "Computer Science",
      "semester": "1",
      "fileType": "pdf",
      "status": "approved",
      "createdAt": "2023-04-11T12:34:56.789Z"
    },
    {
      "_id": "60a1b2c3d4e5f6a7b8c9d0e4",
      "title": "Advanced Programming Techniques",
      "description": "In-depth coverage of advanced...",
      "subject": "Computer Science",
      "semester": "2",
      "fileType": "pdf",
      "status": "pending",
      "createdAt": "2023-04-12T09:12:34.567Z"
    }
  ]
}
```

## Deleting Content

Use the DELETE request to remove a specific content item:

```
DELETE /api/teacher-content/teacher/:id
```

Replace `:id` with the actual ID of the content you want to delete.

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**cURL Example:**

```bash
curl -X DELETE \
  https://yourdomain.com/api/teacher-content/teacher/60a1b2c3d4e5f6a7b8c9d0e3 \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

**Response:**

```json
{
  "success": true,
  "data": {}
}
```

## What Happens When Content is Deleted?

When you delete content:

1. The content record is removed from the database
2. The associated file is deleted from the server's storage
3. References to the content are removed from your teacher profile
4. All content analytics, views, and download stats are permanently deleted

## Frontend Example (JavaScript)

Here's a JavaScript example for deleting content:

```javascript
async function deleteContent(contentId) {
  try {
    const response = await fetch(
      `https://yourdomain.com/api/teacher-content/teacher/${contentId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      }
    );

    const data = await response.json();

    if (data.success) {
      console.log("Content deleted successfully");
      // Update UI or redirect as needed
    } else {
      console.error("Error deleting content:", data.error);
    }
  } catch (error) {
    console.error("Error deleting content:", error);
  }
}

// Usage:
// deleteContent('60a1b2c3d4e5f6a7b8c9d0e3');
```

## UI Example for Delete Confirmation

```html
<div class="modal" id="deleteConfirmModal">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title">Confirm Delete</h5>
        <button type="button" class="close" data-dismiss="modal">
          &times;
        </button>
      </div>
      <div class="modal-body">
        <p>
          Are you sure you want to delete this content? This action cannot be
          undone.
        </p>
        <p>The file and all associated data will be permanently removed.</p>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-dismiss="modal">
          Cancel
        </button>
        <button type="button" class="btn btn-danger" id="confirmDeleteBtn">
          Delete
        </button>
      </div>
    </div>
  </div>
</div>

<script>
  // Set up the delete confirmation
  let contentIdToDelete = null;

  function showDeleteConfirmation(contentId) {
    contentIdToDelete = contentId;
    $("#deleteConfirmModal").modal("show");
  }

  document
    .getElementById("confirmDeleteBtn")
    .addEventListener("click", function () {
      if (contentIdToDelete) {
        deleteContent(contentIdToDelete);
        $("#deleteConfirmModal").modal("hide");
      }
    });
</script>
```

## Common Errors and Solutions

1. **Content Not Found**

   - Error: `{"success":false,"error":"Content not found with id of 60a1b2c3d4e5f6a7b8c9d0e3"}`
   - Solution: Verify the content ID is correct and still exists.

2. **Not Authorized**

   - Error: `{"success":false,"error":"Not authorized to delete this content"}`
   - Solution: Ensure you're the owner of the content or an admin.

3. **Authentication Error**
   - Error: `{"success":false,"error":"Not authorized to access this route"}`
   - Solution: Check your authentication token is valid and you're logged in as a teacher.
