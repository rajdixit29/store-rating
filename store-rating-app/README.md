# Store Rating Platform

A full-stack web application for rating stores, built with NestJS, PostgreSQL, and React.

## Tech Stack

- **Backend**: NestJS (Node.js) + TypeORM
- **Database**: PostgreSQL
- **Frontend**: React 18 + React Router v6
- **Auth**: JWT (passport-jwt)

## Features

### Roles
| Role | Access |
|------|--------|
| **Admin** | Dashboard stats, manage users & stores, add users/stores, filter + sort all listings |
| **Normal User** | Browse/search stores, submit/edit ratings (1–5 stars) |
| **Store Owner** | View own store ratings, average rating, customer list |

### Validations
| Field | Rule |
|-------|------|
| Name | 20–60 characters |
| Address | Max 400 characters |
| Password | 8–16 chars, at least 1 uppercase + 1 special char |
| Email | Standard email format |

## Quick Start (Docker)

```bash
# Clone the repo and start everything
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api

## Manual Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run start:dev
```

### Frontend

```bash
cd frontend
npm install
npm start
```

The app uses `"proxy": "http://localhost:4000"` in package.json — no extra config needed for local dev.

## Database

TypeORM `synchronize: true` is enabled in development, so tables are auto-created on first run.

For production:
- Set `NODE_ENV=production` (disables synchronize)
- Run migrations instead: `npm run typeorm migration:run`

## API Endpoints

### Auth
```
POST /api/auth/register    — Normal user signup
POST /api/auth/login       — Login (all roles)
```

### Users
```
GET  /api/users/me         — Get own profile
PATCH /api/users/password  — Change password
```

### Stores (authenticated)
```
GET  /api/stores           — List stores (with search/sort, includes user's rating)
GET  /api/stores/:id       — Store detail
POST /api/stores           — Create store (admin only)
GET  /api/stores/owner/dashboard — Store owner dashboard
```

### Ratings (normal user only)
```
POST  /api/ratings         — Submit rating { value: 1-5, storeId }
PATCH /api/ratings/:id     — Update rating { value: 1-5 }
```

### Admin
```
GET  /api/admin/dashboard  — Stats (total users, stores, ratings)
POST /api/admin/users      — Create user (any role)
GET  /api/admin/users      — List users (filter, sort)
GET  /api/admin/users/:id  — User detail (includes store rating if owner)
GET  /api/admin/stores     — List stores (filter, sort)
```

## Default Admin

You'll need to seed an admin user directly in the DB or via a seed script:

```sql
-- Run after tables are created
INSERT INTO users (id, name, email, password, address, role, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'System Administrator User',
  'admin@example.com',
  '$2a$12$...', -- bcrypt hash of your password
  '123 Admin Street, Admin City',
  'admin',
  NOW(),
  NOW()
);
```

Or use the included seed script:
```bash
cd backend
node seed.js
# Creates admin: admin@example.com / Admin@123!
```

## Project Structure

```
store-rating-app/
├── backend/
│   ├── src/
│   │   ├── auth/          # JWT auth, guards, strategies, decorators
│   │   ├── users/         # User entity, service, controller
│   │   ├── stores/        # Store entity, service, controller
│   │   ├── ratings/       # Rating entity, service, controller
│   │   ├── admin/         # Admin-only service & controller
│   │   └── app.module.ts  # Root module
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── context/       # AuthContext (JWT in localStorage)
│   │   ├── pages/
│   │   │   ├── auth/      # Login, Register
│   │   │   ├── admin/     # Dashboard, Users, Stores, Add forms
│   │   │   ├── user/      # StoreList, ChangePassword
│   │   │   └── owner/     # OwnerDashboard, ChangePassword
│   │   ├── services/      # Axios API client
│   │   └── components/    # Layout (navbar)
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```
