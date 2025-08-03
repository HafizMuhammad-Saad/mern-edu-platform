# MERN Education Platform

A multi-tenant education platform built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- **Material UI**: Modern UI components and styling
- **Zustand**: Simple and effective state management
- **CopilotKit**: AI-powered assistance for users
- **Multi-tenancy**: Support for multiple schools with isolated data
- **CSV Import**: Easy data import for students and classes

## Tech Stack

### Frontend
- React with TypeScript
- Vite for fast development and building
- Material UI for UI components
- Zustand for state management
- React Router for navigation
- CopilotKit for AI-powered assistance

### Backend
- Node.js with Express
- TypeScript for type safety
- MongoDB with Mongoose for data storage
- JWT for authentication
- CSV parsing for data import

## Getting Started

### Prerequisites

- Node.js (v16+)
- npm or yarn
- MongoDB (local or Atlas)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd mern-edu-platform
```

2. Install dependencies
```bash
npm run setup
```

3. Create a `.env` file in the server directory (copy from `.env.example`)
```bash
cp server/.env.example server/.env
```

4. Start the development servers
```bash
npm run dev
```

This will start both the frontend and backend servers concurrently.
- Frontend: http://localhost:5173
- Backend: http://localhost:8000

### Seeding the Database

To populate the database with sample data:

```bash
cd server
npm run seed
```

This will create sample schools, users (admins, teachers, students), and classes.

## Project Structure

```
mern-edu-platform/
├── client/                 # React frontend
│   ├── public/             # Static files
│   └── src/                # Source files
│       ├── components/     # Reusable components
│       ├── hooks/          # Custom hooks
│       ├── pages/          # Page components
│       ├── services/       # API service functions
│       ├── store/          # Zustand state stores
│       └── utils/          # Utility functions
│
├── server/                 # Express backend
│   ├── src/
│       ├── config/         # Configuration files
│       ├── controllers/    # Request handlers
│       ├── middleware/     # Express middleware
│       ├── models/         # Mongoose models
│       ├── routes/         # API routes
│       ├── services/       # Business logic
│       └── utils/          # Utility functions
│
└── package.json           # Root package.json for scripts
```

## Multi-Tenancy

The application is designed with multi-tenancy in mind, allowing multiple schools to use the platform with their data completely isolated from each other.

Key multi-tenancy features:
- School-specific domains and login
- Data isolation by schoolId
- School-specific themes and settings
- Role-based access control within each school

## CSV Import

The platform supports importing students and classes via CSV files:

### Student CSV Format
- firstName (required)
- lastName (required)
- email (required)
- studentId (optional)

### Class CSV Format
- name (required)
- code (required)
- description (optional)
- teacherEmail (required)
- semester (optional)
- year (optional)
- capacity (optional)

## Authentication

The platform uses JWT (JSON Web Tokens) for authentication. Users can register and login with their school domain, and the system ensures data isolation between schools.

## License

MIT