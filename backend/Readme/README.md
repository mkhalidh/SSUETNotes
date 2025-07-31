# SyedNotes Backend API

A robust backend API for an educational platform that provides study materials, subscription management, and content management features.

## Features

- 🔐 User Authentication & Authorization
- 💳 Subscription Management
- 💰 Payment Processing (JazzCash, EasyPaisa, SadaPay)
- 🎟️ Promo Code System
- 📚 Content Management (Notes & Videos)
- 📊 Analytics Dashboard
- 📧 Email Notifications
- 📱 WhatsApp Notifications
- 🔄 File Upload System
- 🎓 University Management
- 📝 Contact Form System

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_email_user
EMAIL_PASS=your_email_password
EMAIL_FROM=noreply@studynotes.com
ADMIN_EMAIL=admin@example.com
```

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Start the server:

```bash
npm start
```

For development:

```bash
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password
- `POST /api/auth/forgotpassword` - Forgot password
- `PUT /api/auth/resetpassword/:resettoken` - Reset password

### Subscriptions

- `GET /api/subscription/pricing` - Get subscription plans
- `GET /api/subscription/status` - Get subscription status
- `POST /api/subscription/start-trial` - Start trial period
- `POST /api/subscription/initialize-jazzcash` - Initialize JazzCash payment
- `POST /api/subscription/initialize-easypaisa` - Initialize EasyPaisa payment
- `POST /api/subscription/initialize-sadapay` - Initialize SadaPay payment
- `GET /api/subscription/verify-payment/:paymentId` - Verify payment status
- `GET /api/subscription/payment-history` - Get payment history
- `POST /api/subscription/cancel` - Cancel subscription

### Payments

- `POST /api/payments/process` - Process payment
- `GET /api/payments/verify/:paymentId` - Verify payment
- `GET /api/payments/history` - Get payment history

### Promo Codes

- `POST /api/promos/validate` - Validate promo code
- `POST /api/promos/apply` - Apply promo code
- `GET /api/promos` - Get all promo codes (Admin)
- `POST /api/promos` - Create promo code (Admin)
- `GET /api/promos/:id` - Get single promo code (Admin)
- `PUT /api/promos/:id` - Update promo code (Admin)
- `DELETE /api/promos/:id` - Delete promo code (Admin)

### Content Management

- `GET /api/content` - Get all content
- `POST /api/content` - Create content
- `GET /api/content/:id` - Get single content
- `PUT /api/content/:id` - Update content
- `DELETE /api/content/:id` - Delete content

### Dashboard

- `GET /api/dashboard/overview` - Get dashboard overview
- `GET /api/dashboard/user-analytics` - Get user analytics
- `GET /api/dashboard/content-analytics` - Get content analytics
- `GET /api/dashboard/revenue-analytics` - Get revenue analytics

### Contact

- `POST /api/contact` - Submit contact form

### Universities

- `GET /api/universities` - Get all universities
- `GET /api/universities/:id` - Get single university
- `POST /api/universities` - Create university (Admin)
- `PUT /api/universities/:id` - Update university (Admin)
- `DELETE /api/universities/:id` - Delete university (Admin)

## Models

### User

- Basic user information
- Subscription details
- Authentication fields
- Notification preferences

### Subscription

- Plan details
- Payment history
- Status tracking
- Expiry dates

### Payment

- Transaction details
- Payment method
- Status tracking
- Promo code integration

### Promo

- Code details
- Discount information
- Validity period
- Usage tracking

### Content

- Title and description
- File attachments
- University and field details
- Author information

### University

- Name and location
- Associated content
- Field of study information

## Security Features

- JWT Authentication
- Password Hashing
- Role-based Access Control
- Input Validation
- Rate Limiting
- CORS Protection

## Error Handling

The API uses a centralized error handling system that includes:

- Validation errors
- Authentication errors
- Database errors
- Custom error responses

## Testing

Run tests using:

```bash
npm test
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@studynotes.com or create an issue in the repository.
