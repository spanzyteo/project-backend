# 🚀 Complete Setup Guide - Alumni Management System Backend

This guide will walk you through setting up the entire backend from scratch.

## 📦 Step 1: Create Project Directory

```bash
mkdir alumni-management-backend
cd alumni-management-backend
```

## 📝 Step 2: Initialize Node.js Project

```bash
npm init -y
```

## 📚 Step 3: Install All Dependencies

```bash
# Production dependencies
npm install express dotenv bcryptjs jsonwebtoken express-validator cloudinary multer cors @prisma/client

# Development dependencies
npm install -D @types/express @types/node @types/bcryptjs @types/jsonwebtoken @types/multer @types/cors typescript nodemon ts-node prisma
```

## 🗂️ Step 4: Create Folder Structure

```bash
mkdir -p src/{config,controllers,middleware,routes,types,utils}
mkdir prisma
```

Your folder structure should look like:
```
alumni-management-backend/
├── prisma/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── types/
│   └── utils/
├── package.json
└── (other config files)
```

## 📄 Step 5: Create Configuration Files

1. Create `tsconfig.json` (copy from artifact)
2. Create `.env.example` (copy from artifact)
3. Create `.gitignore` (copy from artifact)
4. Create `prisma/schema.prisma` (copy from artifact)

## 🗄️ Step 6: Setup PostgreSQL Database

### Using pgAdmin:

1. **Open pgAdmin**
2. **Connect to PostgreSQL server**
   - Default: localhost
   - Username: postgres
   - Password: (the one you set during PostgreSQL installation)

3. **Create Database**
   - Right-click on "Databases"
   - Select "Create" → "Database"
   - Database name: `alumni_db`
   - Owner: postgres
   - Click "Save"

4. **Verify Connection**
   - Expand the `alumni_db` database
   - You should see "Schemas" → "public"

### Using Command Line:

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE alumni_db;

# List databases to verify
\l

# Exit
\q
```

## 🔐 Step 7: Setup Cloudinary

1. **Sign up at [cloudinary.com](https://cloudinary.com/)**
   - Click "Sign Up for Free"
   - Use your email or Google account

2. **Get Your Credentials**
   - After login, go to Dashboard
   - You'll see:
     - Cloud Name
     - API Key
     - API Secret
   - Copy these values

3. **Configure Cloudinary Folders**
   - Go to Media Library
   - Create folder structure (optional):
     - alumni-system/profiles
     - alumni-system/events
     - alumni-system/announcements

## 🔑 Step 8: Create .env File

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
# Replace 'postgres' with your PostgreSQL username
# Replace 'yourpassword' with your PostgreSQL password
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/alumni_db?schema=public"

PORT=5000
NODE_ENV=development

# Generate a secure random string for JWT_SECRET
# You can use: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=your_generated_secret_key_here
JWT_EXPIRES_IN=7d

# Your Cloudinary credentials from Step 7
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

CLIENT_URL=http://localhost:3000
```

### Generate JWT Secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 📝 Step 9: Copy All Source Files

Copy all the code from the artifacts into their respective files:

### Config Files:
- `src/config/cloudinary.ts`
- `src/config/database.ts`

### Type Definitions:
- `src/types/express.d.ts`

### Middleware:
- `src/middleware/auth.middleware.ts`
- `src/middleware/errorHandler.ts`
- `src/middleware/validators.ts`

### Utils:
- `src/utils/upload.ts`

### Controllers:
- `src/controllers/auth.controller.ts`
- `src/controllers/user.controller.ts`
- `src/controllers/event.controller.ts`
- `src/controllers/announcement.controller.ts`

### Routes:
- `src/routes/auth.routes.ts`
- `src/routes/user.routes.ts`
- `src/routes/event.routes.ts`
- `src/routes/announcement.routes.ts`

### Main Server:
- `src/server.ts`

## 🔨 Step 10: Initialize Prisma

```bash
# Generate Prisma Client
npm run prisma:generate
```

You should see: ✔ Generated Prisma Client

## 🗃️ Step 11: Run Database Migrations

```bash
npm run prisma:migrate
```

When prompted:
- Enter migration name: `init`
- Press Enter

You should see:
```
✔ Generated Prisma Client
✔ Migration init has been created
```

## ✅ Step 12: Verify Database Setup

Open Prisma Studio to view your database:
```bash
npm run prisma:studio
```

This opens `http://localhost:5555` where you can see your tables:
- User
- Event
- Announcement

## 🚀 Step 13: Start Development Server

```bash
npm run dev
```

You should see:
```
🚀 Server is running on http://localhost:5000
📊 Environment: development
☁️  Cloudinary configured successfully
```

## 🧪 Step 14: Test the API

### Test 1: Health Check

Open browser or use curl:
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "success",
  "message": "Alumni Management System API is running",
  "timestamp": "2025-10-24T..."
}
```

### Test 2: Register First Admin

Use Postman, Insomnia, or curl:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123",
    "firstName": "Admin",
    "lastName": "User",
    "graduationYear": 2020,
    "department": "Computer Science",
    "role": "ADMIN",
    "phone": "+1234567890"
  }'
```

Expected response:
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Test 3: Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

Copy the `token` from response.

### Test 4: Access Protected Route

```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🎯 Step 15: Create Sample Data

Use Prisma Studio or create via API:

### Register Alumni Users:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "graduationYear": 2019,
    "department": "Computer Science",
    "degreeProgram": "B.Sc Computer Science"
  }'
```

### Create Event (Admin only):
```bash
curl -X POST http://localhost:5000/api/events \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Alumni Reunion 2025",
    "description": "Join us for our annual alumni reunion",
    "eventDate": "2025-12-15T18:00:00Z",
    "location": "University Main Hall"
  }'
```

## 🔍 Troubleshooting

### Database Connection Issues

**Error**: `Can't reach database server`
```bash
# Check if PostgreSQL is running
# Windows:
services.msc  # Look for postgresql service

# Mac:
brew services list

# Linux:
sudo systemctl status postgresql
```

**Error**: `Authentication failed`
- Verify username and password in DATABASE_URL
- Check PostgreSQL user permissions

### Prisma Migration Errors

**Error**: `Migration failed`
```bash
# Reset database
npx prisma migrate reset

# Run migrations again
npm run prisma:migrate
```

### Cloudinary Upload Fails

- Check .env credentials
- Verify internet connection
- Check file size (max 5MB)

### Port Already in Use

**Error**: `Port 5000 is already in use`
```bash
# Change PORT in .env to different value
PORT=5001
```

## 📊 View Database in pgAdmin

1. Open pgAdmin
2. Navigate to: Servers → PostgreSQL → Databases → alumni_db
3. Right-click → Query Tool
4. Run queries:

```sql
-- View all users
SELECT * FROM "User";

-- Count users by role
SELECT role, COUNT(*) FROM "User" GROUP BY role;

-- View recent events
SELECT * FROM "Event" ORDER BY "createdAt" DESC LIMIT 10;
```

## 🎉 Success Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `alumni_db` created
- [ ] Cloudinary account created
- [ ] All dependencies installed
- [ ] .env file configured
- [ ] Prisma migrations run successfully
- [ ] Server starts without errors
- [ ] Health check endpoint responds
- [ ] Can register users
- [ ] Can login and receive token
- [ ] Protected routes work with token
- [ ] Can upload images

## 🚀 Next Steps

1. **Test all endpoints** using Postman/Insomnia
2. **Create seed data** for testing
3. **Setup frontend** (Next.js/React)
4. **Implement additional features**:
   - Password reset
   - Email notifications
   - Alumni messaging
   - Job board
   - Photo gallery

## 📚 Useful Commands

```bash
# Development
npm run dev                  # Start dev server
npm run prisma:studio        # Open database viewer
npm run build                # Build for production
npm start                    # Start production server

# Database
npm run prisma:generate      # Generate Prisma Client
npm run prisma:migrate       # Run migrations
npx prisma migrate reset     # Reset database
npx prisma db push           # Push schema without migration

# Debugging
npx prisma validate          # Validate schema
npx prisma format            # Format schema file
```

## 💡 Tips

1. **Use Prisma Studio** for easy database management
2. **Save your JWT token** when testing in Postman
3. **Create a Postman collection** with all endpoints
4. **Use environment variables** in Postman for token
5. **Test admin and alumni roles** separately
6. **Check Cloudinary dashboard** to verify uploads

---

Need help? Check the README.md or create an issue!