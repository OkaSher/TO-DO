
# Secure Task Management API

A RESTful API for managing tasks with secure authentication, role-based access control, and native MongoDB integration.

## Features
- **User Authentication**: Register, Login, Logout using JWT via HttpOnly cookies.
- **Role-Based Access Control**: Users manage their own tasks; Admins can manage all.
- **Security**: 
  - Password hashing with Bcrypt.
  - Rate limiting on auth endpoints.
  - Secure HTTP headers (Helmet).
  - Input validation (Zod).
- **Task Management**: Create, Read, Update, Delete tasks.
- **Native MongoDB**: Uses the official Node.js MongoDB driver.

## Prerequisites
- Node.js (v14+)
- MongoDB (v4+)
- Docker (optional)

## Setup & Run

### Local Setup
1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Configure Environment**:
   - Rename `.env.example` (or create `.env`) with:
     ```
     PORT=3000
     MONGO_URI=mongodb://localhost:27017
     DB_NAME=taskmgr
     JWT_SECRET=your_secret_key
     ```
3. **Start Server**:
   ```bash
   npm start
   # Or for development:
   npm run dev
   ```

### Docker Setup
1. **Build and Run**:
   ```bash
   docker-compose up --build
   ```
   The API will be available at `http://localhost:3000`.

## API Endpoints

### Auth
- `POST /auth/register` - { username, password, [role] }
- `POST /auth/login` - { username, password }
- `POST /auth/logout`
- `GET /auth/me` - Get current user details

### Tasks
- `POST /tasks` - { title, description, priority, deadline, category }
- `GET /tasks` - Get my tasks
- `GET /tasks/:id` - Get specific task
- `PATCH /tasks/:id` - { status, title, description, priority, deadline, category }
- `DELETE /tasks/:id`

## Validation
Inputs are validated using Zod schemas. Invalid requests return `400 Bad Request`.
