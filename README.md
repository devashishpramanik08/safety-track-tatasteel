# SafetyTrack — Safety Incident Reporting & Tracking System
### Tata Steel Jamshedpur | Internship Project

A full-stack MERN application for managing workplace safety incidents at Tata Steel Jamshedpur. Employees report incidents and hazards; safety teams (admins) track, update, and resolve them with real-time analytics.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS v4 |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose ODM |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` |
| Uploads | Multer (image uploads) |
| Charts | Chart.js + `react-chartjs-2` |
| HTTP Client | Axios |

---

## Project Structure

```
tata steel/
├── backend/
│   ├── controllers/       # Auth & Incident controllers
│   ├── middleware/        # JWT & role protection middleware
│   ├── models/            # Mongoose schemas (User, Incident, Permit, SafetyEvent)
│   ├── routes/            # Express routes
│   ├── uploads/           # Uploaded incident photos (ignored by git)
│   ├── .env               # Backend environment variables (ignored by git)
│   ├── render.yaml        # Render Blueprint configuration
│   ├── seed.js            # Database seeder script
│   └── server.js          # Express app entry point
│
├── frontend/
│   ├── src/
│   │   ├── api/axios.js   # Axios instance (reads VITE_API_URL)
│   │   ├── components/    # Navbar, Sidebar, ProtectedRoute, etc.
│   │   ├── context/       # AuthContext
│   │   └── pages/         # Dashboard, Incident Report, Analytics, etc.
│   └── vercel.json        # SPA rewrite configuration for Vercel
│
└── .gitignore             # Root-level git ignore rule file
```

---

## Environment Variables

### Backend (`/backend/.env`)

| Variable | Description | Default / Example |
|----------|-------------|-------------------|
| `PORT` | Backend server port | `5000` |
| `MONGODB_URI` | MongoDB connection string (or `MONGO_URI`) | `mongodb+srv://user:pass@cluster.mongodb.net/dbname` |
| `JWT_SECRET` | Secret key used to sign JWT authentication tokens | `your_secure_jwt_secret_key` |
| `JWT_EXPIRES_IN` | Token expiration time | `7d` |
| `ALLOWED_ORIGIN` | Allowed CORS origin(s) (comma-separated for multiple) | `http://localhost:5173` (local dev) |
| `NODE_ENV` | Environment mode | `development` or `production` |

### Frontend (`/frontend/.env` or Vercel Environment Variables)

| Variable | Description | Default / Example |
|----------|-------------|-------------------|
| `VITE_API_URL` | Full URL to backend API endpoint | `http://localhost:5000/api` (local dev) |

---

## Local Development Setup

### Prerequisites
- **Node.js** v18+ and **npm** v9+
- **MongoDB** (local MongoDB service running on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

### 1. Setup & Start Backend

```bash
cd backend
npm install
```

Create `/backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/tata-steel-incidents
JWT_SECRET=super_secret_jwt_key_for_dev
JWT_EXPIRES_IN=7d
ALLOWED_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Seed initial demo data (users, incidents, permits, safety events):
```bash
npm run seed
```

Start backend development server:
```bash
npm run dev
```
Backend will start on `http://localhost:5000`.

### 2. Setup & Start Frontend

```bash
cd ../frontend
npm install
```

Optionally create `/frontend/.env` (defaults to `http://localhost:5000/api` if omitted):
```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend development server:
```bash
npm run dev
```
Frontend will start on `http://localhost:5173`.

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@tatasteel.com` | `admin123` |
| Employee | `amit.singh@tatasteel.com` | `employee123` |
| Employee | `priya.sharma@tatasteel.com` | `employee123` |

---

## Deployment Guide (Render + Vercel + MongoDB Atlas)

### Step 1: Database Setup (MongoDB Atlas)
1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free M0 cluster.
2. Under **Database Access**, create a database user with read/write access.
3. Under **Network Access**, add `0.0.0.0/0` to allow connections from Render.
4. Obtain your connection string under **Connect** > **Drivers** (format: `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority`).

### Step 2: Backend Deployment (Render)
1. Push your repository to GitHub.
2. Log in to [Render Dashboard](https://dashboard.render.com/).
3. Click **New +** > **Blueprint** (or **Web Service**).
4. Connect your GitHub repository.
5. If using Blueprint, Render will auto-detect `/backend/render.yaml`. If setting up manually as a Web Service:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
6. Add the following **Environment Variables** in Render Dashboard:
   - `MONGODB_URI`: *Your MongoDB Atlas connection string*
   - `JWT_SECRET`: *A strong, random secret string*
   - `ALLOWED_ORIGIN`: *Your deployed Vercel frontend URL (e.g. `https://your-app.vercel.app`)*
7. Click **Deploy**. Note your backend service URL (e.g. `https://tata-steel-backend.onrender.com`).

### Step 3: Frontend Deployment (Vercel)
1. Log in to [Vercel Dashboard](https://vercel.com/).
2. Click **Add New** > **Project** and import your GitHub repository.
3. Set **Root Directory** to `frontend`.
4. Vercel will automatically detect Vite.
5. Under **Environment Variables**, add:
   - `VITE_API_URL`: `https://your-backend-name.onrender.com/api`
6. Click **Deploy**.
7. The included `frontend/vercel.json` rewrite file ensures single-page client-side routing works on page refreshes without 404 errors.

---

## Security Best Practices
- Passwords hashed with `bcryptjs` (12 salt rounds).
- Protected API endpoints check JWT signature & expiration.
- Secrets (`.env`) are excluded from Git via `.gitignore`.
- Production CORS origin restricted via `ALLOWED_ORIGIN`.

---

*Built for Tata Steel Jamshedpur Safety Management.*
