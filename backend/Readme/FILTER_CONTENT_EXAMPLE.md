# Filtering Teacher Content

This guide explains how to filter educational content by university, semester, technology, and subject.

## Filter Endpoint

```
GET /api/teacher-content/filter
```

## Query Parameters

| Parameter  | Description               | Example                       |
| ---------- | ------------------------- | ----------------------------- |
| university | University ID             | 60d21b4667d0d8992e610c85      |
| semester   | Semester number or name   | 1, 2, "Spring 2023"           |
| technology | Technology/framework/tool | "Python", "React", "Java"     |
| subject    | Subject/course name       | "Computer Science", "Physics" |

You can use any combination of these parameters to filter the content.

## Examples

### Filter by University

```
GET /api/teacher-content/filter?university=60d21b4667d0d8992e610c85
```

### Filter by Semester

```
GET /api/teacher-content/filter?semester=1
```

### Filter by Technology

```
GET /api/teacher-content/filter?technology=Python
```

### Filter by Subject

```
GET /api/teacher-content/filter?subject=Computer%20Science
```

### Multiple Filters

```
GET /api/teacher-content/filter?university=60d21b4667d0d8992e610c85&semester=1&technology=Python&subject=Computer%20Science
```

## cURL Example

```bash
curl -X GET \
  'https://yourdomain.com/api/teacher-content/filter?university=60d21b4667d0d8992e610c85&semester=1' \
  -H 'Content-Type: application/json'
```

## Example Response

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60d21b4667d0d8992e610c88",
      "title": "Introduction to Programming",
      "description": "This course introduces basic concepts of programming using Python with practical examples.",
      "subject": "Computer Science",
      "semester": "1",
      "technology": "Python",
      "university": {
        "_id": "60d21b4667d0d8992e610c85",
        "name": "Example University"
      },
      "fileUrl": "https://drive.google.com/file/d/1abc123def456/view?usp=sharing",
      "fileType": "pdf",
      "originalFileName": "introduction-to-programming.pdf",
      "teacher": {
        "_id": "60d21b4667d0d8992e610c86",
        "name": "John Doe"
      },
      "status": "approved",
      "viewCount": 42,
      "downloadCount": 18,
      "createdAt": "2023-07-01T12:34:56.789Z",
      "updatedAt": "2023-07-15T10:11:12.134Z"
    },
    {
      "_id": "60d21b4667d0d8992e610c89",
      "title": "Data Structures in Python",
      "description": "Learn about fundamental data structures and their implementation in Python.",
      "subject": "Computer Science",
      "semester": "1",
      "technology": "Python",
      "university": {
        "_id": "60d21b4667d0d8992e610c85",
        "name": "Example University"
      },
      "fileUrl": "https://drive.google.com/file/d/9xyz876wvu543/view?usp=sharing",
      "fileType": "pdf",
      "originalFileName": "data-structures-python.pdf",
      "teacher": {
        "_id": "60d21b4667d0d8992e610c87",
        "name": "Jane Smith"
      },
      "status": "approved",
      "viewCount": 35,
      "downloadCount": 12,
      "createdAt": "2023-07-05T09:08:07.654Z",
      "updatedAt": "2023-07-14T16:15:14.321Z"
    }
  ]
}
```

## Frontend Implementation Example (React)

```jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

function FilteredContentList() {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    university: "",
    semester: "",
    technology: "",
    subject: "",
  });

  // Universities list (you would fetch this from your API)
  const universities = [
    { _id: "60d21b4667d0d8992e610c85", name: "Example University" },
    { _id: "60d21b4667d0d8992e610c90", name: "Another University" },
  ];

  // Available semesters
  const semesters = ["1", "2", "3", "4", "5", "6", "7", "8"];

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value,
    });
  };

  const applyFilters = async () => {
    setLoading(true);

    // Build query string from non-empty filters
    const queryParams = Object.entries(filters)
      .filter(([_, value]) => value !== "")
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join("&");

    try {
      const response = await axios.get(
        `/api/teacher-content/filter?${queryParams}`
      );
      setContent(response.data.data);
    } catch (error) {
      console.error("Error fetching filtered content:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Fetch initial content
    applyFilters();
  }, []);

  return (
    <div className="filtered-content">
      <h2>Find Educational Content</h2>

      <div className="filter-controls">
        <div className="filter-group">
          <label htmlFor="university">University:</label>
          <select
            name="university"
            id="university"
            value={filters.university}
            onChange={handleFilterChange}
          >
            <option value="">All Universities</option>
            {universities.map((uni) => (
              <option key={uni._id} value={uni._id}>
                {uni.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="semester">Semester:</label>
          <select
            name="semester"
            id="semester"
            value={filters.semester}
            onChange={handleFilterChange}
          >
            <option value="">All Semesters</option>
            {semesters.map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="technology">Technology:</label>
          <input
            type="text"
            name="technology"
            id="technology"
            value={filters.technology}
            onChange={handleFilterChange}
            placeholder="e.g. Python, React"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="subject">Subject:</label>
          <input
            type="text"
            name="subject"
            id="subject"
            value={filters.subject}
            onChange={handleFilterChange}
            placeholder="e.g. Computer Science"
          />
        </div>

        <button className="btn btn-primary" onClick={applyFilters}>
          Apply Filters
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading content...</div>
      ) : (
        <div className="content-results">
          <h3>{content.length} Results Found</h3>

          {content.length === 0 ? (
            <div className="no-results">
              No content matching your filters. Try adjusting your criteria.
            </div>
          ) : (
            <div className="content-grid">
              {content.map((item) => (
                <div key={item._id} className="content-card">
                  <h4>{item.title}</h4>
                  <p className="description">{item.description}</p>
                  <div className="content-meta">
                    <span>Subject: {item.subject}</span>
                    <span>Semester: {item.semester}</span>
                    {item.technology && (
                      <span>Technology: {item.technology}</span>
                    )}
                    <span>University: {item.university.name}</span>
                    <span>Teacher: {item.teacher.name}</span>
                  </div>
                  <div className="content-stats">
                    <span>Views: {item.viewCount}</span>
                    <span>Downloads: {item.downloadCount}</span>
                  </div>
                  <a
                    href={`/content/${item._id}`}
                    className="btn btn-secondary"
                  >
                    View Details
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default FilteredContentList;
```

## Important Notes

1. **Authorization Awareness**: The filter endpoint is smart enough to handle different user roles:

   - Admins can see all content
   - Teachers can see their own content plus approved content
   - Students and guests can only see approved content

2. **Case Sensitivity**: String filters like "subject" and "technology" are case-sensitive. Make sure to match the exact case or consider implementing case-insensitive filtering in your backend.

3. **Multiple Values**: Currently, the API doesn't support filtering by multiple values for the same parameter (e.g., multiple subjects). You'd need to implement custom logic on the frontend to handle this use case.

4. **Pagination**: For large result sets, consider implementing pagination by adding limit and page query parameters to your API endpoint.
