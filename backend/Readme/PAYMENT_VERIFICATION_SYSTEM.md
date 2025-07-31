# Payment Verification System

## Overview
This system handles manual payment verification for SSUETNotes. Students pay via Easypaisa and submit payment proofs through a form, which admins can then approve or reject.

## Features

### For Students
- Submit payment proof with receipt image
- No authentication required (public endpoint)
- Email validation and user linking
- Real-time form validation
- File upload with security checks

### For Admins
- View all payment requests with filtering
- Review receipt images
- Approve/reject requests with notes
- Statistics dashboard
- Automatic user subscription activation

## API Endpoints

### Public Endpoints (No Auth Required)

#### POST `/api/payment-proof`
Submit a payment proof with receipt image.

**Request Body (multipart/form-data):**
```json
{
  "name": "John Doe",
  "email": "john@example.com", 
  "amount": 500,
  "paymentDate": "2024-01-15",
  "receipt": [image file]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment proof submitted successfully. We'll review it within 24 hours.",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "status": "pending",
    "submittedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Admin Endpoints (Require Admin Auth)

#### GET `/api/payment-requests`
Get all payment requests with pagination and filtering.

**Query Parameters:**
- `status`: Filter by status (pending/approved/rejected)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `sort`: Sort field (default: "-createdAt")

**Response:**
```json
{
  "success": true,
  "count": 5,
  "total": 25,
  "pagination": {
    "page": 1,
    "limit": 10,
    "pages": 3
  },
  "data": [...]
}
```

#### GET `/api/payment-requests/:id`
Get a specific payment request.

#### PATCH `/api/payment-requests/:id/approve`
Approve a payment request.

**Request Body:**
```json
{
  "adminNotes": "Payment verified successfully"
}
```

#### PATCH `/api/payment-requests/:id/reject`
Reject a payment request.

**Request Body:**
```json
{
  "adminNotes": "Payment verification failed - invalid receipt"
}
```

#### GET `/api/payment-requests/stats`
Get payment request statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "byStatus": {
      "pending": { "count": 5, "totalAmount": 2500 },
      "approved": { "count": 20, "totalAmount": 10000 },
      "rejected": { "count": 3, "totalAmount": 1500 }
    },
    "total": { "totalCount": 28, "totalAmount": 14000 }
  }
}
```

## Database Schema

### PaymentRequest Model
```javascript
{
  name: String,           // Required, max 100 chars
  email: String,          // Required, email validation
  userId: ObjectId,       // Optional, ref to User
  amount: Number,         // Required, min 1
  paymentDate: Date,      // Required, cannot be future
  receiptImage: String,   // Required, filename
  status: String,         // pending/approved/rejected
  processedBy: ObjectId,  // Admin who processed
  processedAt: Date,      // When processed
  adminNotes: String,     // Max 500 chars
  createdAt: Date,        // Auto-generated
  updatedAt: Date         // Auto-generated
}
```

## Security Features

### File Upload Security
- **File Type Validation**: Only JPG, PNG, GIF, WebP allowed
- **File Size Limit**: 5MB maximum
- **Secure Filenames**: Timestamp + random suffix
- **Directory Isolation**: Separate receipts folder
- **MIME Type Checking**: Double validation

### Data Validation
- **Input Sanitization**: Trim whitespace, validate formats
- **Email Validation**: Regex pattern matching
- **Amount Validation**: Numeric, positive values only
- **Date Validation**: Cannot be future date
- **Required Fields**: All essential fields validated

### Access Control
- **Public Submission**: No auth required for payment proof
- **Admin Only**: All management endpoints require admin role
- **JWT Protection**: Admin routes use JWT authentication

## File Structure

```
backend/
├── models/
│   └── PaymentRequest.js          # Payment request schema
├── controllers/
│   └── paymentRequestController.js # Business logic
├── routes/
│   └── paymentRequestRoutes.js    # API routes
├── middleware/
│   └── paymentUpload.js           # File upload handling
└── uploads/
    └── receipts/                  # Receipt images storage
```

## Frontend Components

### PaymentProofForm.jsx
- React component for payment proof submission
- Form validation and error handling
- File upload with preview
- Responsive design with Tailwind CSS

### PaymentRequestManager.jsx
- Admin dashboard for managing requests
- Statistics display
- Filtering and pagination
- Modal for request review

## Error Handling

### Common Error Responses
```json
{
  "success": false,
  "error": "Error message"
}
```

### Validation Errors
- Missing required fields
- Invalid email format
- Invalid amount (non-numeric, negative)
- Future payment date
- Invalid file type/size
- Missing receipt image

### Processing Errors
- Payment request not found
- Already processed request
- Database connection issues
- File upload failures

## Usage Examples

### Submit Payment Proof (Frontend)
```javascript
const formData = new FormData();
formData.append('name', 'John Doe');
formData.append('email', 'john@example.com');
formData.append('amount', '500');
formData.append('paymentDate', '2024-01-15');
formData.append('receipt', file);

const response = await axios.post('/api/payment-proof', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
```

### Approve Payment Request (Admin)
```javascript
const response = await axios.patch(`/api/payment-requests/${requestId}/approve`, {
  adminNotes: 'Payment verified successfully'
});
```

## Next Steps & Improvements

### Immediate Enhancements
1. **Email Notifications**: Implement Nodemailer for admin alerts
2. **User Notifications**: Email users when requests are processed
3. **Rate Limiting**: Prevent spam submissions
4. **Image Compression**: Optimize receipt images

### Advanced Features
1. **Cloud Storage**: Move images to AWS S3 or similar
2. **OCR Processing**: Automatically extract payment details
3. **Payment Verification**: Integrate with payment gateway APIs
4. **Analytics Dashboard**: Detailed payment analytics
5. **Bulk Operations**: Process multiple requests at once

### Security Enhancements
1. **CSRF Protection**: Add CSRF tokens
2. **Rate Limiting**: Implement request throttling
3. **File Scanning**: Virus scanning for uploaded images
4. **Audit Logging**: Track all admin actions

## Testing

### Manual Testing Checklist
- [ ] Submit payment proof with valid data
- [ ] Submit with invalid email format
- [ ] Submit with future payment date
- [ ] Submit without receipt image
- [ ] Upload invalid file type
- [ ] Upload oversized file
- [ ] Admin can view all requests
- [ ] Admin can filter by status
- [ ] Admin can approve request
- [ ] Admin can reject request
- [ ] User subscription activates on approval
- [ ] Statistics update correctly

### API Testing Commands
```bash
# Submit payment proof
curl -X POST http://localhost:5000/api/payment-proof \
  -F "name=Test User" \
  -F "email=test@example.com" \
  -F "amount=500" \
  -F "paymentDate=2024-01-15" \
  -F "receipt=@receipt.jpg"

# Get payment requests (admin)
curl -X GET http://localhost:5000/api/payment-requests \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Approve request (admin)
curl -X PATCH http://localhost:5000/api/payment-requests/REQUEST_ID/approve \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"adminNotes": "Approved"}'
```

## Troubleshooting

### Common Issues
1. **File Upload Fails**: Check file size and type
2. **Database Errors**: Verify MongoDB connection
3. **Admin Access Denied**: Check JWT token and admin role
4. **Image Not Displaying**: Verify file path and permissions

### Debug Steps
1. Check server logs for error messages
2. Verify file upload directory exists
3. Test database connection
4. Validate JWT token format
5. Check file permissions on upload directory 