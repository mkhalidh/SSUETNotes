# SyedNotes - Educational Content Platform

A comprehensive educational content platform that connects students with quality educational resources and teachers.

## Features

### For Students

- Access to quality educational content
- Subscription management
- Content bookmarking and saving
- Progress tracking
- Interactive learning experience

### For Teachers

- Content upload and management
- Profile management with expertise showcase
- Content approval workflow
- Analytics and statistics
- Student engagement tracking

### For Administrators

- User role management
- Teacher verification system
- Content moderation
- Platform analytics
- Subscription management

## Tech Stack

### Frontend

- React.js with Vite
- React Router for navigation
- Context API for state management
- Tailwind CSS for styling
- React Icons for UI elements

### Backend

- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- Multer for file uploads
- Nodemailer for email notifications

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone https://github.com/yourusername/syednotes.git
cd syednotes
```

2. Install dependencies:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../client
npm install
```

3. Set up environment variables:

```bash
# Backend (.env)
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
FROM_EMAIL=noreply@syednotes.com
FROM_NAME=SyedNotes

# Frontend (.env)
VITE_API_URL=http://localhost:5000/api
```

4. Start the development servers:

```bash
# Start backend server
cd backend
npm run dev

# Start frontend server
cd ../client
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password
- `POST /api/auth/forgotpassword` - Request password reset
- `PUT /api/auth/resetpassword/:resettoken` - Reset password

### Teacher Management

- `GET /api/teacher/profile` - Get teacher profile
- `PUT /api/teacher/profile` - Update teacher profile
- `POST /api/teacher/content` - Upload content
- `GET /api/teacher/content` - Get teacher's content
- `PUT /api/teacher/content/:id` - Update content
- `DELETE /api/teacher/content/:id` - Delete content
- `GET /api/teacher/content/stats` - Get content statistics

### Admin Management

- `PUT /api/auth/users/:id/role` - Update user role
- `PUT /api/auth/users/:id/verify` - Verify teacher

## User Roles

### Student

- Default role for new users
- Access to approved content
- Subscription management
- Content bookmarking

### Teacher

- Content upload and management
- Profile management
- Content approval workflow
- Analytics dashboard

### Admin

- User role management
- Teacher verification
- Content moderation
- Platform analytics

## Content Management

### Supported Content Types

- PDF documents
- Word documents
- PowerPoint presentations
- Video content
- Interactive quizzes

### Content Approval Process

1. Teacher uploads content
2. Content goes to pending state
3. Admin reviews content
4. Content is approved or rejected
5. Approved content becomes available to students

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@syednotes.com or join our Slack channel.
