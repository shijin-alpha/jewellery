# Jewellery Marketing Campaign System

A full-stack web app for managing jewellery shop marketing campaigns.

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas

## Setup & Run

### 1. Backend
```bash
cd server
npm install
npm start         # production
# or
npm run dev       # with hot-reload (nodemon)
```
Server runs on: http://localhost:5000

### 2. Frontend
```bash
cd client
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

## Default Login
- **Username**: admin
- **Password**: admin123

## Features
- JWT Authentication
- Customer Management (add/edit/delete, phone validation)
- Campaign Creation (5 types: GoldRate, Festival, NewDesign, Event, Quick)
- Poster image upload
- Send Now or Schedule campaigns
- Simulated message delivery with logs
- Dashboard with stats
- Campaign history / logs page
