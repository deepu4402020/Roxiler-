# StoreRate — FullStack Store Rating Platform

A role-based Store Rating web application built with **Express.js**, **PostgreSQL**, and **React (Vite)**.

## Tech Stack

- **Backend**: Node.js, Express.js (ES Modules), JWT Authentication, `bcryptjs`, `pg`
- **Database**: PostgreSQL 16
- **Frontend**: React 18, Vite, React Router v6, Lucide Icons

## Project Structure

```text
Roxiler System/
├── docker-compose.yml
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tests/
│   └── src/
│       ├── index.js
│       ├── db/
│       │   ├── pool.js
│       │   ├── schema.sql
│       │   └── seed.js
│       ├── middleware/
│       │   └── auth.js
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── admin.routes.js
│       │   ├── stores.routes.js
│       │   └── owner.routes.js
│       └── utils/
│           └── validators.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── components/
        ├── pages/
        └── utils/validators.js
```

## Setup & Running Locally

### 1. Start PostgreSQL

Using Docker Compose:
```bash
docker compose up -d
```
Or point `backend/.env` (`DATABASE_URL`) to any running PostgreSQL instance.

### 2. Configure & Start Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed   # Creates tables and seeds sample users, stores, and ratings
npm run dev    # Starts Express API on http://localhost:5000
```

### 3. Start Frontend (Vite)

```bash
cd frontend
npm install
npm run dev    # Starts React app on http://localhost:5173
```

## Demo Credentials (after `npm run seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| System Administrator | `admin@roxiler.com` | `Admin@1234` |
| Store Owner | `owner1@roxiler.com` | `Owner@1234` |
| Normal User | `user1@roxiler.com` | `User@1234` |

## Implemented Validation Rules

- **Name**: 20–60 characters
- **Address**: Max 400 characters
- **Password**: 8–16 characters, at least 1 uppercase letter and 1 special character
- **Email**: Standard email format
- **Rating**: Integer from 1 to 5
