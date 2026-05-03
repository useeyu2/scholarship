# Scholarship & Opportunity

A scalable scholarship and opportunity platform built as a web-first system with a future React Native mobile app.

## Project Structure

- `backend/` – Node.js + Express API server with TypeScript
- `frontend/` – Next.js web app with TypeScript
- `mobile/` – React Native Expo mobile app skeleton
- `REQUIREMENTS.md` – Product requirements, architecture, and roadmap

## Getting Started

### Backend

1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env`
4. Fill in your MongoDB, Cloudinary, Brevo, and JWT secrets
5. `npm run dev`

### Frontend

1. `cd frontend`
2. `npm install`
3. `npm run dev`
4. Open http://localhost:3000 in your browser

### Mobile

1. `cd mobile`
2. `npm install`
3. `npm start`
4. Open Expo dev tools at http://localhost:19002
5. Screens: Onboarding → Search → Details → Bookmarks

### Backend

1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env`
4. Fill in your MongoDB, Cloudinary, Brevo, and JWT secrets
5. `npm run dev`
6. Open http://localhost:4000/api in your browser

## Recommended Flow

1. Build the backend API and data models.
2. Build the web frontend for core student/provider workflows.
3. Add mobile app support after validating the web MVP.

## Environment Variables

Use `.env.example` as the starting point. Do not commit `.env` to source control.

## Notes

- This scaffold is designed for rapid development and future scalability.
- The backend and frontend are separated so you can deploy them independently.
- Keep secrets safe and use secure storage for production credentials.
