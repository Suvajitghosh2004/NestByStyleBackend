# Maison NestByStyle — Full MERN Stack Setup Guide

## Architecture
```
Frontend (Next.js) → Vercel (free)
Backend (Express)  → Render.com (free)
Database (MongoDB) → MongoDB Atlas (free)
Images             → Cloudinary (free)
```

---

## Step 1 — MongoDB Atlas (Free Database)

1. Go to https://cloud.mongodb.com → Sign up free
2. Create a **Free M0 cluster** (choose any region)
3. Under **Database Access** → Add user → set username + password
4. Under **Network Access** → Add IP Address → `0.0.0.0/0` (allow all)
5. Click **Connect** → **Connect your application** → copy the URI:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/maison?retryWrites=true&w=majority
   ```

---

## Step 2 — Cloudinary (Free Image Hosting)

1. Go to https://cloudinary.com → Sign up free
2. From the Dashboard, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

---

## Step 3 — Backend Setup

```bash
cd maison-backend
cp .env.example .env
# Fill in .env with your MongoDB URI, JWT secret, and Cloudinary keys

npm install
npm run seed      # Seeds database with 12 demo products + admin user
npm run dev       # Start dev server on port 5000
```

Test it works:
```bash
curl http://localhost:5000/api/health
# Should return: {"success":true,"status":"healthy",...}
```

---

## Step 4 — Frontend Setup

```bash
cd maison-updated
cp .env.local.example .env.local
# Set: NEXT_PUBLIC_API_URL=http://localhost:5000

npm install
npm run dev       # Start on http://localhost:3000
```

---

## Step 5 — Deploy Backend to Render.com (Free)

1. Push `maison-backend` to a new GitHub repo
2. Go to https://render.com → New → **Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
5. Add Environment Variables (same as your .env file)
6. Click **Deploy** — you get a URL like `https://maison-backend.onrender.com`
7. After deploy, run seed: in Render dashboard → Shell → `npm run seed`

---

## Step 6 — Update Frontend for Production

In Vercel dashboard → your project → **Settings → Environment Variables**:
```
NEXT_PUBLIC_API_URL = https://maison-backend.onrender.com
```

Then redeploy:
```bash
git add .
git commit -m "connect to production backend"
git push
```

---

## API Endpoints Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/health | No | Health check |
| POST | /api/auth/login | No | Admin login → JWT token |
| GET | /api/auth/verify | JWT | Verify token |
| GET | /api/products | No | Get all products |
| GET | /api/products/:id | No | Get single product + related |
| POST | /api/products | JWT | Create product (multipart/form-data) |
| PUT | /api/products/:id | JWT | Update product |
| DELETE | /api/products/:id | JWT | Delete product |
| POST | /api/messages | No | Send contact message |
| GET | /api/messages | JWT | Get all messages |
| PATCH | /api/messages/:id/read | JWT | Mark message as read |
| DELETE | /api/messages/:id | JWT | Delete message |

---

## How It Works Now

```
Admin creates/edits product via dashboard
         ↓
Saved to MongoDB Atlas (cloud)
         ↓
ALL visitors fetch from same database
         ↓
Changes visible to everyone instantly
```
