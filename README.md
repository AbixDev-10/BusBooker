# MERN Bus Booking App

Full-stack bus ticket booking app (RedBus-style) with:
- Search by route/date
- Seat layout with lock + anti-double-booking checks
- Passenger details and Razorpay payment
- PNR confirmation + ticket download
- JWT auth (user/admin)
- User dashboard + admin management

## Folder Structure

```text
project/
  backend/
  frontend/
```

## Quick Start

### 1) Backend setup
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2) Frontend setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 3) Required env variables
Backend (`backend/.env`):
- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `SEAT_LOCK_MINUTES`

Frontend (`frontend/.env`):
- `VITE_API_URL`
- `VITE_RAZORPAY_KEY_ID`

## Deployment

- Backend: deploy to Render/Railway/EC2, set env vars, allow CORS origin to frontend URL.
- Frontend: deploy to Vercel/Netlify, set `VITE_API_URL` and `VITE_RAZORPAY_KEY_ID`.
- MongoDB: use Atlas connection string in `MONGO_URI`.
