# Smart Job Application Tracker

A modern full-stack web app for students and freshers to track job and internship applications, interview reminders, deadlines, outcomes, and analytics.

## Tech Stack

- Frontend: React, Vite, React Router, Recharts, Lucide Icons
- Backend: Node.js, Express, JWT auth, cookie sessions
- Database: MongoDB with Mongoose
- Extras: CSV export, resume upload, dark/light mode, analytics dashboard

## Project Structure

```text
smart-job-application-tracker/
  backend/
    src/
      config/
      middleware/
      models/
      routes/
      utils/
      server.js
    uploads/
    .env.example
  frontend/
    src/
      api/
      components/
      context/
      pages/
      App.jsx
      main.jsx
      styles.css
    .env.example
```

## Features

- Signup, login, logout, and protected user sessions
- Dashboard with total, applied, interview, rejected, and offer counts
- Upcoming interview reminders and deadline alerts
- Recent activity feed
- Add, edit, delete, search, filter, sort, and favorite applications
- CSV export
- Analytics for applications per month, rejection rate, offer rate, source success, roles, and monthly outcomes
- Profile with name, email, preferred role, and optional resume upload
- Responsive SaaS-style UI with dark/light mode

## Local Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Update `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart-job-tracker
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

4. Start MongoDB locally or use MongoDB Atlas.

5. Run both apps:

```bash
npm run dev
```

6. Open the frontend:

```text
http://localhost:5173
```

The API runs at:

```text
http://localhost:5000/api
```

## Deployment

### Backend on Render

1. Push the project to GitHub.
2. Create a new Render Web Service.
3. Set the root directory to `backend`.
4. Build command:

```bash
npm install
```

5. Start command:

```bash
npm start
```

6. Add environment variables:

```env
MONGO_URI=your-mongodb-atlas-uri
JWT_SECRET=your-production-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=https://your-vercel-app.vercel.app
NODE_ENV=production
```

### Frontend on Vercel

1. Import the GitHub repo into Vercel.
2. Set the root directory to `frontend`.
3. Build command:

```bash
npm run build
```

4. Output directory:

```text
dist
```

5. Add environment variable:

```env
VITE_API_URL=https://your-render-api.onrender.com/api
```

## Notes

- In production, the backend uses secure cross-site cookies with `sameSite: none`.
- The frontend also stores the JWT in `localStorage` as a fallback for platforms where cookies need extra domain configuration.
- Uploaded resumes are stored in `backend/uploads`. For production-grade storage, use S3, Cloudinary, or another object storage provider.
