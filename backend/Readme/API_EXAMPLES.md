# API Examples Documentation

## Authentication Endpoints

### 1. Register User

```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "university": "65f3a1b2c3d4e5f6g7h8i9j0",
  "field": "Computer Science",
  "semester": "Fall 2023",
  "phone": "03001234567"
}
```

### 2. Login User

```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123!"
}
```

### 3. Get Current User

```http
GET http://localhost:5000/api/auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Update User Details

```http
PUT http://localhost:5000/api/auth/updatedetails
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.updated@example.com",
  "field": "Software Engineering",
  "semester": "Spring 2024"
}
```

### 5. Update Password

```http
PUT http://localhost:5000/api/auth/updatepassword
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "currentPassword": "Password123!",
  "newPassword": "NewPassword123!"
}
```

## Subscription Endpoints

### 1. Get Pricing

```http
GET http://localhost:5000/api/subscriptions/pricing
```

### 2. Get Subscription Status

```http
GET http://localhost:5000/api/subscriptions/status
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Start Trial

```http
POST http://localhost:5000/api/subscriptions/start-trial
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Initialize EasyPaisa Payment

```http
POST http://localhost:5000/api/subscriptions/initialize-easypaisa
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "planType": "monthly",
  "promoCode": "PROMO20"  // Optional
}
```

### 5. Verify Payment Status

```http
GET http://localhost:5000/api/subscriptions/verify/65f3a1b2c3d4e5f6g7h8i9j0
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
The payment is currently in "pending" status, which means:
The payment has been initialized
The transaction ID (ORD-1743047366944-119268) has been generated
The payment is waiting for confirmation from EasyPaisa
To complete the payment:
The user needs to complete the payment on EasyPaisa
EasyPaisa will send a callback to your webhook endpoint
The status will be updated to "completed" once the payment is confirmed
```

## Payment Endpoints

### 1. Process Payment

```http
POST http://localhost:5000/api/payments/process
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "amount": 5000,
  "paymentMethod": "EasyPaisa",
  "subscriptionPlan": "monthly"
}
```

### 2. Get Payment History

```http
GET http://localhost:5000/api/payments/history
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Promo Code Endpoints

### 1. Validate Promo Code

```http
POST http://localhost:5000/api/promos/validate
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "code": "PROMO20",
  "subscriptionType": "monthly",
  "amount": 5000
}
```

### 2. Create Promo Code (Admin)

```http
POST http://localhost:5000/api/promos
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "code": "PROMO20",
  "name": "20% Off Monthly",
  "description": "Get 20% off on monthly subscription",
  "discountType": "percentage",
  "discountValue": 20,
  "validFrom": "2024-03-26T00:00:00.000Z",
  "validUntil": "2024-04-26T00:00:00.000Z",
  "maxUses": 100,
  "appliesTo": "monthly",
  "minPurchaseAmount": 500
}
```

## Content Management Endpoints

### 1. Create Content

```http
POST http://localhost:5000/api/content
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

{
  "title": "Data Structures Notes",
  "description": "Comprehensive notes on data structures",
  "content": "Content text here...",
  "type": "note",
  "university": "65f3a1b2c3d4e5f6g7h8i9j0",
  "field": "Computer Science",
  "semester": "Fall 2023",
  "subject": "Programming",
  "file": [File Upload]
}
```

### 2. Get All Content

```http
GET http://localhost:5000/api/content
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Dashboard Endpoints

### 1. Get Dashboard Overview

```http
GET http://localhost:5000/api/dashboard/overview
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2. Get User Analytics

```http
GET http://localhost:5000/api/dashboard/user-analytics
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Contact Form Endpoint

### 1. Submit Contact Form

```http
POST http://localhost:5000/api/contact
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "subject": "Technical Support",
  "message": "I need help with my subscription"
}
```

## University Endpoints

### 1. Create University (Admin)

```http
POST http://localhost:5000/api/universities
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "name": "Example University",
  "location": "Example City",
  "description": "A prestigious university"
}
```

### 2. Get All Universities

```http
GET http://localhost:5000/api/universities
```

## Common Response Formats

### Success Response

```json
{
  "success": true,
  "data": {
    // Response data here
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message here"
}
```

## Authentication Token Format

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Important Notes

1. All protected routes require a valid JWT token in the Authorization header
2. Admin routes require the user to have admin privileges
3. File uploads should use multipart/form-data
4. Dates should be in ISO format
5. Default prices:
   - Monthly subscription: 500 PKR
   - Yearly subscription: 5000 PKR
   - Trial: Free

## Testing Credentials

### Admin User

```
Email: admin@example.com
Password: AdminPass123!
```

### Regular User

```
Email: user@example.com
Password: UserPass123!
```
