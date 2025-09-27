# Healthcare Management System

A comprehensive healthcare management system built with React, Node.js, Express, and MongoDB.

## Features

### 🏥 Patient Features
- **Health Intelligence Dashboard** - AI-powered health insights and scoring
- **Symptom Reporting** - Report symptoms and get smart health suggestions
- **Appointment Booking** - Book appointments with specialized doctors
- **Medical Records** - Secure storage of medical history
- **Health Reasoning System** - Intelligent health recommendations based on symptoms

### 👨‍⚕️ Doctor Features
- **Profile Management** - Update doctor details and specialization
- **Appointment Management** - View and manage patient appointments
- **Patient Records** - Access patient medical history
- **Billing Management** - Track earnings and consultation fees

### 👑 Admin Features
- **User Management** - Manage patients and doctors
- **Doctor Approval** - Approve pending doctor registrations
- **System Overview** - Monitor system statistics
- **Data Management** - Delete users and manage system data

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide React
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: JWT
- **Styling**: Tailwind CSS with custom components

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd mystic-hub
```

2. Install dependencies
```bash
npm install
```

3. Create environment file
```bash
# Create .env file in root directory
MONGODB_URI=mongodb://127.0.0.1:27017/healthcare
JWT_SECRET=your-secret-key-here
```

4. Start the development server
```bash
# Start backend server
npm run dev:server

# Start frontend (in another terminal)
npm run dev
```

## Project Structure

```
mystic-hub/
├── client/                 # Frontend React application
│   ├── components/        # Reusable components
│   ├── pages/            # Page components
│   ├── hooks/            # Custom React hooks
│   └── lib/              # Utility functions
├── server/               # Backend Express application
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   └── middleware/       # Express middleware
├── shared/               # Shared utilities
└── public/               # Static assets
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Get all users
- `GET /api/admin/doctors` - Get all doctors
- `DELETE /api/admin/users/:id` - Delete user

### Doctor
- `GET /api/doctor/profile` - Get doctor profile
- `PUT /api/doctor/profile` - Update doctor profile
- `GET /api/doctor/appointments` - Get doctor appointments

### Patient
- `GET /api/patient/appointments` - Get patient appointments
- `POST /api/patient/appointments` - Book appointment

## Features Overview

### Health Intelligence System
- Real-time health scoring (0-100)
- Risk level assessment (Low/Medium/High)
- Symptom-based recommendations
- Disease-specific health tips
- Seasonal health advice
- Age-based health guidance

### Smart Health Suggestions
- Clickable suggestion cards
- Detailed health recommendations
- Emergency information
- Specialist doctor referrals
- Priority-based suggestions

### Admin Dashboard
- Interactive user management
- Doctor approval system
- System statistics
- Patient and doctor deletion
- Comprehensive data management

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
