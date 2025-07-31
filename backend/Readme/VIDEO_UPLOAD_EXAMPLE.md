# Uploading Video Content Guide

This guide demonstrates how to upload video content to the platform.

## Authentication

First, authenticate as a teacher:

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

## Option 1: Upload Video with Metadata in One Request

```
POST /api/teacher-content/teacher/upload
```

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data
```

**Form Data:**

- `title`: "Introduction to Python Programming"
- `description`: "Visual guide to Python programming fundamentals"
- `subject`: "Computer Science"
- `semester`: "1"
- `technology`: "Python"
- `university`: "67e4e753030a7bd326ebcb4a" (University ID)
- `file`: [Binary video file - intro-python.mp4]

**cURL Example:**

```bash
curl -X POST \
  https://yourdomain.com/api/teacher-content/teacher/upload \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'title=Introduction to Python Programming' \
  -F 'description=Visual guide to Python programming fundamentals' \
  -F 'subject=Computer Science' \
  -F 'semester=1' \
  -F 'technology=Python' \
  -F 'university=67e4e753030a7bd326ebcb4a' \
  -F 'file=@/path/to/intro-python.mp4'
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "60a1b2c3d4e5f6a7b8c9d0e3",
    "title": "Introduction to Python Programming",
    "description": "Visual guide to Python programming fundamentals",
    "subject": "Computer Science",
    "semester": "1",
    "technology": "Python",
    "university": "67e4e753030a7bd326ebcb4a",
    "fileUrl": "/uploads/file-1681234567890.mp4",
    "fileType": "video",
    "originalFileName": "intro-python.mp4",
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

## Option 2: Upload Video First, Then Create Content

### Step 1: Upload the video file

```
POST /api/teacher/content/upload-file
```

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data
```

**Form Data:**

- `file`: [Binary video file - intro-python.mp4]

**cURL Example:**

```bash
curl -X POST \
  https://yourdomain.com/api/teacher/content/upload-file \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'file=@/path/to/intro-python.mp4'
```

**Response:**

```json
{
  "success": true,
  "fileUrl": "/uploads/file-1681234567890.mp4",
  "fileName": "intro-python.mp4",
  "fileType": "video/mp4"
}
```

### Step 2: Create content with the video URL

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
  "title": "Introduction to Python Programming",
  "description": "Visual guide to Python programming fundamentals",
  "subject": "Computer Science",
  "semester": "1",
  "technology": "Python",
  "university": "67e4e753030a7bd326ebcb4a",
  "fileUrl": "/uploads/file-1681234567890.mp4",
  "fileType": "video",
  "originalFileName": "intro-python.mp4"
}
```

**cURL Example:**

```bash
curl -X POST \
  https://yourdomain.com/api/teacher-content/teacher/upload \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "Introduction to Python Programming",
    "description": "Visual guide to Python programming fundamentals",
    "subject": "Computer Science",
    "semester": "1",
    "technology": "Python",
    "university": "67e4e753030a7bd326ebcb4a",
    "fileUrl": "/uploads/file-1681234567890.mp4",
    "fileType": "video",
    "originalFileName": "intro-python.mp4"
  }'
```

## Option 3: Providing a Video URL (External Video)

If the video is hosted elsewhere (e.g., on a CDN or streaming service), you can provide the URL:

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
  "title": "Introduction to Python Programming",
  "description": "Visual guide to Python programming fundamentals",
  "subject": "Computer Science",
  "semester": "1",
  "technology": "Python",
  "university": "67e4e753030a7bd326ebcb4a",
  "fileUrl": "https://example.com/videos/intro-python.mp4",
  "fileType": "video",
  "originalFileName": "intro-python.mp4"
}
```

## Frontend Example (JavaScript)

Here's a JavaScript example for uploading video content:

```javascript
async function uploadVideoContent() {
  const formData = new FormData();
  formData.append("title", "Introduction to Python Programming");
  formData.append(
    "description",
    "Visual guide to Python programming fundamentals"
  );
  formData.append("subject", "Computer Science");
  formData.append("semester", "1");
  formData.append("technology", "Python");
  formData.append("university", "67e4e753030a7bd326ebcb4a");

  // Get the video file from input element
  const fileInput = document.getElementById("videoInput");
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
    console.log("Video upload successful:", data);
  } catch (error) {
    console.error("Error uploading video:", error);
  }
}
```

## HTML Form Example for Video Upload

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Upload Video Content</title>
  </head>
  <body>
    <h1>Upload Video Content</h1>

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
        <label for="videoInput">Video File:</label>
        <input
          type="file"
          id="videoInput"
          name="file"
          accept="video/mp4,video/avi,video/mov,video/quicktime"
          required
        />
        <p class="help-text">Supported formats: MP4, AVI, MOV (max 100MB)</p>
      </div>

      <button type="button" onclick="uploadVideoContent()">Upload Video</button>
    </form>

    <script>
      // The JavaScript function from above would go here
    </script>
  </body>
</html>
```

## Important Notes About Video Uploads

1. **File Size Limits**: Videos can be up to 100MB. For larger videos, consider compressing them or hosting them externally.

2. **Supported Formats**: MP4, AVI, MOV, and WebM are supported formats.

3. **Processing Time**: Video uploads may take longer to process than document uploads. The system will return a response once the upload is complete.

4. **External URLs**: If providing an external URL, ensure the video is accessible and doesn't require authentication.

5. **Playback**: Videos will be streamed to users rather than requiring a full download.

## Common Errors and Solutions

1. **File Too Large**

   - Error: `{"success":false,"error":"File size exceeds the limit of 100MB"}`
   - Solution: Compress your video or use an external hosting service.

2. **Unsupported Format**

   - Error: `{"success":false,"error":"Invalid file type. Only PDF, Word documents, and videos are allowed"}`
   - Solution: Convert your video to MP4, AVI, or MOV format.

3. **Upload Timeout**
   - Error: Network timeout or connection error
   - Solution: Try uploading a smaller file or check your internet connection.
