# DineEase — Restaurant Food Ordering & Management System

DineEase is a full-stack MERN (MongoDB, Express, React, Node.js) application with three role-based portals:

1. **Customer Interface** — Browse restaurants, filter menus by category/veg/search, manage a single-restaurant cart, apply coupons, checkout (Cash on Delivery or optional Razorpay), track orders across 6 live stages, manage profile & delivery addresses, and submit reviews.
2. **Restaurant Admin Dashboard** — View real-time MongoDB analytics & 7-day sales chart, manage restaurants (with image uploads & open/closed status), manage food menu items, filter & update orders, and create/toggle discount coupons.
3. **Kitchen Display System** — Real-time Socket.IO + 15-second auto-refresh Kanban board organized into **New Orders**, **Preparing**, and **Ready** columns.

## Quick Start

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev
```
By default in development (`USE_IN_MEMORY_DB=true`), DineEase starts an embedded MongoDB instance and seeds sample restaurants, food items, coupons, orders, reviews, and demo accounts automatically.

To connect **MongoDB Atlas**, edit `backend/.env`:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/dineease?retryWrites=true&w=majority
USE_IN_MEMORY_DB=false
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Demo Credentials
All seeded accounts use password `password123`:
- **Customer**: `customer@dineease.com`
- **Restaurant Admin**: `admin@dineease.com`
- **Kitchen Staff**: `kitchen@dineease.com`
