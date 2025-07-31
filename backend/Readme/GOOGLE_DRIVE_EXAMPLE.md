# Using Google Drive Links for Teacher Content

This guide explains how to use Google Drive links for educational content in the system.

## Benefits of Using Google Drive

1. **Storage Efficiency**: No need to store files on your server
2. **Bandwidth Savings**: Google handles the bandwidth for serving files
3. **Simplified Management**: Use files you already have in Google Drive
4. **Sharing Controls**: Leverage Google Drive's sharing features

## How to Add Content with Google Drive Links

### Step 1: Get Your Google Drive File Sharing Link

1. Open Google Drive and locate your file
2. Right-click on the file and select "Get link" or "Share"
3. Set the sharing permission to "Anyone with the link" can view
4. Copy the link (it should look like: `https://drive.google.com/file/d/1abc123def456/view?usp=sharing`)

### Step 2: Create Content Entry with the Link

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
  "university": "67e4e753030a7bd326ebcb4a",
  "fileUrl": "https://drive.google.com/file/d/1abc123def456/view?usp=sharing",
  "fileType": "pdf",
  "originalFileName": "introduction-to-programming.pdf"
}
```

For videos, you can use the same approach but specify `"fileType": "video"` or `"fileType": "drive"`.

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
    "university": "67e4e753030a7bd326ebcb4a",
    "fileUrl": "https://drive.google.com/file/d/1abc123def456/view?usp=sharing",
    "fileType": "pdf",
    "originalFileName": "introduction-to-programming.pdf"
  }'
```

## Downloading Content with Google Drive Links

### Accessing Content Downloads

To access content, including Google Drive links, use the download endpoint:

```
GET /api/teacher-content/download/:teacherContentId
```

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response for External URLs (Google Drive):**

```json
{
  "success": true,
  "status": 200,
  "message": "External content URL",
  "data": {
    "fileUrl": "https://drive.google.com/file/d/1abc123def456/view?usp=sharing",
    "fileType": "pdf",
    "fileName": "introduction-to-programming.pdf",
    "isExternal": true
  }
}
```

For external URLs, the API will return the file URL rather than directly streaming the file. Your frontend should handle this by either:

1. Redirecting the user to the URL
2. Embedding the content directly in your application (preferred for better user experience)

**cURL Example:**

```bash
curl -X GET \
  https://yourdomain.com/api/teacher-content/download/60d21b4667d0d8992e610c85 \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

## Embedding Google Drive Content in Frontend

### For PDF Documents

Convert the Google Drive sharing URL to an embed URL:

```javascript
function getGoogleDriveEmbedUrl(url) {
  // Extract the file ID
  const match = url.match(/[-\w]{25,}/);
  if (match) {
    const fileId = match[0];
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  return url;
}

// Then use in your React component
function DocumentViewer({ fileUrl }) {
  const embedUrl = getGoogleDriveEmbedUrl(fileUrl);

  return (
    <iframe
      src={embedUrl}
      width="100%"
      height="600"
      frameBorder="0"
      allowFullScreen
    ></iframe>
  );
}
```

### For Video Content

The same approach works for videos:

```javascript
function VideoPlayer({ fileUrl }) {
  const embedUrl = getGoogleDriveEmbedUrl(fileUrl);

  return (
    <iframe
      src={embedUrl}
      width="100%"
      height="480"
      frameBorder="0"
      allowFullScreen
      allow="autoplay"
    ></iframe>
  );
}
```

## Sample Implementation in React

```jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

function TeacherContentViewer({ contentId }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await axios.get(
          `/api/teacher-content/download/${contentId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        // Handle external URLs differently
        if (response.data.data && response.data.data.isExternal) {
          setContent(response.data.data);
        } else {
          // Handle locally stored files (not used with Google Drive approach)
          // ...
        }
      } catch (error) {
        console.error("Error fetching content:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [contentId]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!content) {
    return <div>Content not found</div>;
  }

  // Function to convert Google Drive URL to embed URL
  const getEmbedUrl = (url) => {
    if (url.includes("drive.google.com")) {
      const match = url.match(/[-\w]{25,}/);
      if (match) {
        return `https://drive.google.com/file/d/${match[0]}/preview`;
      }
    }
    return url;
  };

  // Determine what type of content viewer to use
  const renderContentViewer = () => {
    const embedUrl = getEmbedUrl(content.fileUrl);

    if (
      content.fileType === "pdf" ||
      content.fileType === "doc" ||
      content.fileType === "docx" ||
      content.fileType === "drive"
    ) {
      return (
        <iframe
          src={embedUrl}
          width="100%"
          height="600"
          frameBorder="0"
          allowFullScreen
        ></iframe>
      );
    } else if (
      content.fileType === "video" ||
      content.fileType === "mp4" ||
      content.fileType === "avi" ||
      content.fileType === "mov"
    ) {
      return (
        <iframe
          src={embedUrl}
          width="100%"
          height="480"
          frameBorder="0"
          allowFullScreen
          allow="autoplay"
        ></iframe>
      );
    } else {
      // For other file types or external links
      return (
        <div>
          <p>This content can't be previewed directly.</p>
          <a
            href={content.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            Open Content
          </a>
        </div>
      );
    }
  };

  return (
    <div className="content-viewer">
      <h2>{content.title}</h2>
      <p>{content.description}</p>
      <div className="metadata">
        <span>Subject: {content.subject}</span>
        <span>Semester: {content.semester}</span>
        {content.technology && <span>Technology: {content.technology}</span>}
      </div>
      <div className="content-display">{renderContentViewer()}</div>
    </div>
  );
}

export default TeacherContentViewer;
```

## Important Notes

1. **File Access**: Make sure your Google Drive file is shared with the proper permissions (usually "Anyone with the link")
2. **URL Format**: The system accepts both standard view URLs and already-formatted embed URLs:

   - View URL: `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`
   - Embed URL: `https://drive.google.com/file/d/FILE_ID/preview`

3. **File Types**: Specify the correct file type to ensure proper handling:
   - For PDF documents: `"fileType": "pdf"` or `"fileType": "drive"`
   - For videos: `"fileType": "video"` or `"fileType": "drive"`
   - For Word documents: `"fileType": "doc"` or `"fileType": "docx"`
4. **Embedding Limitations**: Some file types may not embed properly in all browsers. Consider testing your content across different browsers and devices.

5. **Google Drive Quotas**: Be aware that Google Drive has usage quotas and bandwidth limitations for frequently accessed files.
