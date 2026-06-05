# Job Portal Setup Guide

## Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

## Backend Setup

```bash
cd backend
npm install
```

Edit `backend/.env`:
```
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/jobportal
JWT_SECRET=jobportal_super_secret_key_2024
PORT=5000
```

Start the server:
```bash
npm run dev    # with nodemon (auto-reload)
# or
npm start      # production
```

On first start, 6 demo jobs and 2 demo accounts are seeded automatically:
- **Employer**: demo@employer.com / password123
- **Student**: demo@student.com / password123

## Frontend Setup

Open any HTML file directly in a browser, or serve with VS Code Live Server.

The frontend connects to `http://localhost:5000` by default.

## Pages

| File | Description |
|------|-------------|
| `index.html` | Homepage with job listings and filter sidebar |
| `login.html` | Login & Register with role selector |
| `job-detail.html` | Full job details + apply modal |
| `employer-dashboard.html` | Employer dashboard with stats, listings, applicants |
| `post-job.html` | Post a new job listing (employer only) |

## API Endpoints

### Auth
- `POST /api/auth/register` — register user
- `POST /api/auth/login` — login, returns JWT
- `GET /api/auth/me` — get current user

### Jobs
- `GET /api/jobs` — list jobs (query: search, location, type, locationType, experience, category, page, limit)
- `GET /api/jobs/:id` — job detail
- `POST /api/jobs` — create job (employer + JWT)
- `PUT /api/jobs/:id` — update job (employer + JWT)
- `DELETE /api/jobs/:id` — delete job (employer + JWT)
- `GET /api/jobs/employer/my` — employer's own jobs

### Applications
- `POST /api/applications/:jobId` — apply to job (student + JWT)
- `GET /api/applications/my` — my applications (student)
- `GET /api/applications/job/:jobId` — applicants for a job (employer)
- `PUT /api/applications/:id/status` — update status (employer)
- `GET /api/applications/stats/employer` — dashboard stats
