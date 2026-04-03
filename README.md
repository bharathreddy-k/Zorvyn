# Finance Data Processing and Access Control Backend

Backend assignment implementation for Zorvyn Backend Developer Intern role.

## Tech Stack

- Node.js + Express + TypeScript
- SQLite (`sqlite3`) for persistence
- JWT for authentication
- Zod for request validation

## Features

- User and role management (admin, analyst, viewer)
- RBAC enforcement via middleware
- Financial record CRUD with filtering
- Dashboard summary and trends APIs
- Input validation and structured error responses
- Soft delete for records

## Role Permissions

- `viewer`
  - Can access dashboard summaries and trends
  - Cannot access records CRUD
- `analyst`
  - Can read records and dashboard data
  - Cannot create/update/delete records
- `admin`
  - Full access: users, records, and dashboard

## Project Structure

```txt
src/
  app.ts
  server.ts
  config/
  controllers/
  db/
  middleware/
  routes/
  types/
  utils/
  validators/
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
copy .env.example .env
```

3. Run in development:

```bash
npm run dev
```

4. Build and run production:

```bash
npm run build
npm start
```

## Default Seed User

On first run, the app creates a default admin user if no admin exists:

- email: `admin@zorvyn.local`
- password: `admin123`

Use `POST /api/auth/login` to get JWT token.

## API Overview

Base URL: `http://localhost:4000`

### Health

- `GET /health`

### Auth

- `POST /api/auth/login`
  - body: `{ "email": "admin@zorvyn.local", "password": "admin123" }`
- `GET /api/auth/me` (Bearer token)

### Users (admin only)

- `POST /api/users`
  - body: `{ "name": "A", "email": "a@x.com", "password": "secret123", "role": "viewer" }`
- `GET /api/users`
- `PATCH /api/users/:id/status`
  - body: `{ "isActive": false }`
- `PATCH /api/users/:id/role`
  - body: `{ "role": "analyst" }`

### Financial Records

- `GET /api/records` (admin, analyst)
  - query params: `type`, `category`, `fromDate`, `toDate`
- `POST /api/records` (admin)
  - body: `{ "amount": 1200, "type": "income", "category": "Salary", "date": "2026-04-01", "notes": "March payroll" }`
- `PATCH /api/records/:id` (admin)
- `DELETE /api/records/:id` (admin, soft delete)

### Dashboard

- `GET /api/dashboard/summary` (admin, analyst, viewer)
  - returns total income, total expenses, net balance, category totals, recent activity
- `GET /api/dashboard/trends?interval=monthly|weekly` (admin, analyst, viewer)

## Error Handling

- `400` invalid input
- `401` unauthenticated
- `403` unauthorized / inactive user
- `404` missing route or resource
- `409` conflict or database constraint violation
- `500` server error

## Assumptions and Tradeoffs

- JWT auth is enough for this assignment (no refresh token flow)
- SQLite chosen for fast local setup and easy review
- Single-tenant scope, no organization-based data partitioning
- Soft delete used for financial records to preserve auditability

## Suggested Evaluation Walkthrough

1. Login as seeded admin and create analyst/viewer users
2. Create multiple income/expense records
3. Verify role restrictions:
   - viewer cannot call record routes
   - analyst cannot mutate records
4. Fetch summary and trend endpoints to validate aggregation logic
