# 🎓 Online Alumni Management System - Backend

A comprehensive backend API for managing alumni connections, events, and announcements built with Express.js, TypeScript, PostgreSQL, and Prisma.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **User Management**: Complete CRUD operations for alumni profiles
- **Events Management**: Create and manage school events and reunions
- **Announcements**: Admin can post announcements visible to all alumni
- **Image Upload**: Cloudinary integration for profile pictures, event images, and announcement images
- **Filtering & Pagination**: Advanced filtering by department, graduation year with pagination
- **Statistics Dashboard**: Analytics for admin dashboard

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (JSON Web Tokens)
- **Image Storage**: Cloudinary
- **Validation**: Express Validator
- **Password Hashing**: Bcrypt

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn
- pgAdmin (optional, for database management)
- Cloudinary account (free tier works fine)

## 🔧 Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd alumni-management-backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup PostgreSQL Database

**Using pgAdmin:**
1. Open pgAdmin and connect to your PostgreSQL server
2. Right-click on "Databases" → Create → Database
3. Name it `alumni_db`
4. Click "Save"

**Using Command Line:**
```bash
psql -U postgres
CREATE DATABASE alumni_db;
\q
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

Edit `.env` with your actual values:
```env
# Database - Replace with your PostgreSQL credentials
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/alumni_db?schema=public"

# Server
PORT=5000
NODE_ENV=development

# JWT Secret - Generate a strong random string
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# Cloudinary - Get these from your Cloudinary dashboard
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# CORS
CLIENT_URL=http://localhost:3000
```

**Getting Cloudinary Credentials:**
1. Go to [cloudinary.com](https://cloudinary.com/) and sign up
2. Go to your dashboard
3. Copy Cloud Name, API Key, and API Secret

### 5. Setup Prisma and Database

Generate Prisma Client:
```bash
npm run prisma:generate
```

Run database migrations:
```bash
npm run prisma:migrate
```

When prompted, enter a migration name like: `init`

### 6. Start the Development Server
```bash
npm run dev
```

Server should now be running on `http://localhost:5000` 🎉

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (Protected)

### Users
- `GET /api/users` - Get all alumni with filters (Protected)
- `GET /api/users/:id` - Get user by ID (Protected)
- `PUT /api/users/profile` - Update own profile (Protected)
- `DELETE /api/users/:id` - Delete user (Admin only)
- `GET /api/users/statistics` - Get statistics (Admin only)

### Events
- `GET /api/events` - Get all events (Protected)
- `GET /api/events/:id` - Get event by ID (Protected)
- `POST /api/events` - Create event (Admin only)
- `PUT /api/events/:id` - Update event (Admin only)
- `DELETE /api/events/:id` - Delete event (Admin only)

### Announcements
- `GET /api/announcements` - Get all announcements (Protected)
- `GET /api/announcements/:id` - Get announcement by ID (Protected)
- `POST /api/announcements` - Create announcement (Admin only)
- `PUT /api/announcements/:id` - Update announcement (Admin only)
- `DELETE /api/announcements/:id` - Delete announcement (Admin only)

## 🧪 Testing the API

### 1. Register a new admin user
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "graduationYear": 2020,
  "department": "Computer Science",
  "role": "ADMIN"
}
```

### 2. Login
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}
```

Copy the `token` from the response.

### 3. Access protected routes
Add the token to Authorization header:
```bash
GET http://localhost:5000/api/users
Authorization: Bearer YOUR_TOKEN_HERE
```

## 📁 Project Structure

```
alumni-management-backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── config/
│   │   ├── cloudinary.ts      # Cloudinary configuration
│   │   └── database.ts        # Prisma client setup
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── event.controller.ts
│   │   └── announcement.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts # JWT authentication
│   │   ├── errorHandler.ts    # Error handling
│   │   └── validators.ts      # Request validation
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── event.routes.ts
│   │   └── announcement.routes.ts
│   ├── types/
│   │   └── express.d.ts       # TypeScript type definitions
│   ├── utils/
│   │   └── upload.ts          # File upload utilities
│   └── server.ts              # Main application entry
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🔐 Authentication Flow

1. User registers/logs in → receives JWT token
2. Client stores token (localStorage/cookie)
3. Client includes token in Authorization header: `Bearer <token>`
4. Server validates token and grants access

## 🖼️ Image Upload

Images are uploaded using multipart/form-data:
```javascript
// Example with FormData
const formData = new FormData();
formData.append('title', 'Event Title');
formData.append('description', 'Event Description');
formData.append('eventDate', '2025-12-31');
formData.append('eventImage', imageFile);

fetch('http://localhost:5000/api/events', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_TOKEN'
  },
  body: formData
});
```

## 🗄️ Database Management

### View database in Prisma Studio
```bash
npm run prisma:studio
```

Opens a visual database editor at `http://localhost:5555`

### Reset database
```bash
npx prisma migrate reset
```

## 🚨 Common Issues & Solutions

### Database Connection Error
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify username, password, and database name

### Cloudinary Upload Fails
- Verify Cloudinary credentials in .env
- Check file size (max 5MB)
- Ensure file is an image format

### JWT Token Expired
- Token expires after 7 days by default
- User needs to login again
- Adjust JWT_EXPIRES_IN in .env

## 📝 Notes

- First registered user can be set as ADMIN by including `"role": "ADMIN"` in registration
- Default role is ALUMNI
- Images are automatically optimized by Cloudinary
- All dates should be in ISO 8601 format
- Pagination defaults to 10-20 items per page

## 🔜 Next Steps

For the frontend:
1. Use Next.js or React
2. Set up Axios/Fetch for API calls
3. Store JWT token in localStorage or httpOnly cookies
4. Create protected routes using the token
5. Build forms for registration, login, profile updates
6. Display events and announcements

## 📄 License

MIT

## 👤 Author

Your Name

---

Happy Coding! 🚀