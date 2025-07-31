# Teacher Content Upload Guide

This guide demonstrates how to upload educational content to the platform with complete examples.

## Authentication

First, you need to authenticate as a teacher:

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

## Option 1: Upload Content with File in One Request

```
POST /api/teacher-content/teacher/upload
```

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data
```

**Form Data:**

- `title`: "Introduction to Programming"
- `description`: "This course introduces basic concepts of programming using Python with practical examples."
- `subject`: "Computer Science"
- `semester`: "1"
- `technology`: "Python"
- `university`: "60a1b2c3d4e5f6a7b8c9d0e2" (University ID)
- `file`: [Binary file data - intro-to-programming.pdf]

**cURL Example:**

```bash
curl -X POST \
  https://yourdomain.com/api/teacher-content/teacher/upload \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'title=Introduction to Programming' \
  -F 'description=This course introduces basic concepts of programming using Python with practical examples.' \
  -F 'subject=Computer Science' \
  -F 'semester=1' \
  -F 'technology=Python' \
  -F 'university=60a1b2c3d4e5f6a7b8c9d0e2' \
  -F 'file=@/path/to/intro-to-programming.pdf'
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "60a1b2c3d4e5f6a7b8c9d0e3",
    "title": "Introduction to Programming",
    "description": "This course introduces basic concepts of programming using Python with practical examples.",
    "subject": "Computer Science",
    "semester": "1",
    "technology": "Python",
    "university": "60a1b2c3d4e5f6a7b8c9d0e2",
    "fileUrl": "/uploads/file-1681234567890.pdf",
    "fileType": "pdf",
    "originalFileName": "intro-to-programming.pdf",
    "teacher": "60a1b2c3d4e5f6a7b8c9d0e1",
    "status": "pending",
    "viewCount": 0,
    "downloadCount": 0,
    "isPremium": false,
    "isPublished": false,
    "createdAt": "2023-04-11T12:34:56.789Z",
    "updatedAt": "2023-04-11T12:34:56.789Z"
  }
}
```

## Option 2: Upload File First, Then Create Content

### Step 1: Upload the file

```
POST /api/teacher/content/upload-file
```

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data
```

**Form Data:**

- `file`: [Binary file data - intro-to-programming.pdf]

**cURL Example:**

```bash
curl -X POST \
  https://yourdomain.com/api/teacher/content/upload-file \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'file=@/path/to/intro-to-programming.pdf'
```

**Response:**

```json
{
  "success": true,
  "fileUrl": "/uploads/file-1681234567890.pdf",
  "fileName": "intro-to-programming.pdf",
  "fileType": "application/pdf"
}
```

### Step 2: Create content with the file URL

```
POST /api/teacher-content/teacher/upload
```

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Request Body:**

```json
{
  "title": "Introduction to Programming",
  "description": "This course introduces basic concepts of programming using Python with practical examples.",
  "subject": "Computer Science",
  "semester": "1",
  "technology": "Python",
  "university": "60a1b2c3d4e5f6a7b8c9d0e2",
  "fileUrl": "/uploads/file-1681234567890.pdf",
  "fileType": "pdf",
  "originalFileName": "intro-to-programming.pdf"
}
```

**cURL Example:**

```bash
curl -X POST \
  https://yourdomain.com/api/teacher-content/teacher/upload \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "Introduction to Programming",
    "description": "This course introduces basic concepts of programming using Python with practical examples.",
    "subject": "Computer Science",
    "semester": "1",
    "technology": "Python",
    "university": "60a1b2c3d4e5f6a7b8c9d0e2",
    "fileUrl": "/uploads/file-1681234567890.pdf",
    "fileType": "pdf",
    "originalFileName": "intro-to-programming.pdf"
  }'
```

## Frontend Example (JavaScript)

Here's a JavaScript example using FormData to upload content:

```javascript
// Option 1: Upload content with file in one request
async function uploadContentWithFile() {
  const formData = new FormData();
  formData.append("title", "Introduction to Programming");
  formData.append(
    "description",
    "This course introduces basic concepts of programming using Python with practical examples."
  );
  formData.append("subject", "Computer Science");
  formData.append("semester", "1");
  formData.append("technology", "Python");
  formData.append("university", "60a1b2c3d4e5f6a7b8c9d0e2");

  // Get the file from input element
  const fileInput = document.getElementById("fileInput");
  const file = fileInput.files[0];
  formData.append("file", file);

  try {
    const response = await fetch(
      "https://yourdomain.com/api/teacher-content/teacher/upload",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: formData,
      }
    );

    const data = await response.json();
    console.log("Upload successful:", data);
  } catch (error) {
    console.error("Error uploading content:", error);
  }
}

// Option 2: Upload file first, then create content
async function uploadFileAndCreateContent() {
  // Step 1: Upload the file
  const fileFormData = new FormData();
  const fileInput = document.getElementById("fileInput");
  const file = fileInput.files[0];
  fileFormData.append("file", file);

  try {
    const fileResponse = await fetch(
      "https://yourdomain.com/api/teacher/content/upload-file",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: fileFormData,
      }
    );

    const fileData = await fileResponse.json();
    console.log("File upload successful:", fileData);

    // Step 2: Create content with the file URL
    const contentResponse = await fetch(
      "https://yourdomain.com/api/teacher-content/teacher/upload",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "Introduction to Programming",
          description:
            "This course introduces basic concepts of programming using Python with practical examples.",
          subject: "Computer Science",
          semester: "1",
          technology: "Python",
          university: "60a1b2c3d4e5f6a7b8c9d0e2",
          fileUrl: fileData.fileUrl,
          fileType: "pdf",
          originalFileName: fileData.fileName,
        }),
      }
    );

    const contentData = await contentResponse.json();
    console.log("Content creation successful:", contentData);
  } catch (error) {
    console.error("Error in upload process:", error);
  }
}
```

## HTML Form Example

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Upload Educational Content</title>
  </head>
  <body>
    <h1>Upload Educational Content</h1>

    <form id="uploadForm">
      <div>
        <label for="title">Title:</label>
        <input type="text" id="title" name="title" required />
      </div>

      <div>
        <label for="description">Description:</label>
        <textarea id="description" name="description" required></textarea>
      </div>

      <div>
        <label for="subject">Subject:</label>
        <input type="text" id="subject" name="subject" required />
      </div>

      <div>
        <label for="semester">Semester:</label>
        <input type="text" id="semester" name="semester" required />
      </div>

      <div>
        <label for="technology">Technology:</label>
        <input type="text" id="technology" name="technology" />
      </div>

      <div>
        <label for="university">University:</label>
        <select id="university" name="university" required>
          <option value="">Select University</option>
          <!-- Universities will be populated dynamically -->
        </select>
      </div>

      <div>
        <label for="fileInput">File:</label>
        <input
          type="file"
          id="fileInput"
          name="file"
          accept=".pdf,.doc,.docx"
          required
        />
      </div>

      <button type="button" onclick="uploadContentWithFile()">
        Upload Content
      </button>
    </form>

    <script>
      // The JavaScript functions from above would go here
    </script>
  </body>
</html>
```

## Common Errors and Solutions

1. **File Too Large**

   - Error: `{"success":false,"error":"File too large"}`
   - Solution: The file size limit is 100MB. Reduce the file size.

2. **Unsupported File Type**

   - Error: `{"success":false,"error":"Invalid file type. Only PDF and Word documents are allowed"}`
   - Solution: Only upload PDF (.pdf) or Word documents (.doc, .docx).

3. **Missing Required Fields**

   - Error: `{"success":false,"error":"Please add a title"}`
   - Solution: Ensure all required fields are provided.

4. **Authentication Error**

   - Error: `{"success":false,"error":"Not authorized to access this route"}`
   - Solution: Ensure you're logged in as a teacher and the token is valid.

5. **University Not Found**
   - Error: `{"success":false,"error":"University not found"}`
   - Solution: Provide a valid university ID.
