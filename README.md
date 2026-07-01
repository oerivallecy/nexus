# NEXUS - Full Stack Dating App

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm

### 1. Setup Database
```bash
createdb nexus
# Or use pgAdmin / psql to create a database named "nexus"
```

### 2. Backend
```bash
cd backend
npm install
# Edit .env with your PostgreSQL credentials
npx prisma migrate dev --name init
mkdir uploads
npm run dev
```
Backend runs on http://localhost:5000

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:5173

## Features
- ✅ JWT Authentication
- ✅ Multi-step registration
- ✅ Geolocation-based matching (50km radius)
- ✅ Swipe interface with drag physics
- ✅ Real-time chat (Socket.IO)
- ✅ Typing indicators
- ✅ Match detection
- ✅ Photo uploads
- ✅ Block/Report users
- ✅ Profile editing

## Deployment
- Backend: Railway / Render
- Frontend: Vercel / Netlify
- Database: Supabase / Neon PostgreSQL
# nexus
