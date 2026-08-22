# 🚀 Deploying SewaSathi to Vercel (Unified Frontend + Backend)

This project is configured for **Unified Full-Stack Deployment** on [Vercel](https://vercel.com). Both the React/Vite frontend and Node/Express backend deploy together into a single project under the same domain with **zero CORS issues**.

---

## 📋 Prerequisites
1. A [Vercel Account](https://vercel.com/signup).
2. A [Supabase Project](https://supabase.com) with the database schema applied (`backend/src/database/full_setup.sql`).
3. Your Git repository pushed to GitHub, GitLab, or Bitbucket.

---

## 🛠️ Step-by-Step Deployment Instructions

### 1. Import Repository into Vercel
1. Log in to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **"Add New..."** ➔ **"Project"**.
3. Select your Git repository containing this project and click **"Import"**.

---

### 2. Configure Project Settings
In the Vercel Project Configuration screen:
- **Framework Preset**: Select **Vite** or leave as **Other** (Vercel automatically detects `vercel.json`).
- **Root Directory**: `./` (leave default project root).
- **Build Command**: `npm run build --prefix frontend` (or leave default from `vercel.json`).
- **Output Directory**: `frontend/dist` (or leave default from `vercel.json`).

---

### 3. Add Environment Variables
Expand the **"Environment Variables"** section in Vercel and add the following keys (matching your Supabase project):

| Variable Name | Description | Example / Source |
| :--- | :--- | :--- |
| `NODE_ENV` | Environment mode | `production` |
| `JWT_SECRET` | Secret key for JWT auth tokens | A strong 32+ character random string |
| `SUPABASE_URL` | Supabase project API URL | `https://your-project.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase Public / Anon API key | `eyJhbGciOi...` (from Supabase API Settings) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Service Role key | `eyJhbGciOi...` (from Supabase API Settings) |
| `CLIENT_URL` | *(Optional)* Custom domain if not using default | `https://your-app.vercel.app` |

---

### 4. Click "Deploy"
1. Click **"Deploy"**.
2. Vercel will build the frontend assets, compile the Serverless API function (`api/index.js`), and deploy everything to a single public URL (e.g. `https://your-project.vercel.app`).
3. Done! All `/api/*` requests route directly to your Express backend, and all other routes serve the React frontend with full client-side routing.

---

## ⚡ How It Works
- **Routing**: `vercel.json` routes `/api/(.*)` to `api/index.js` (Express backend) and `/(.*)` to `/index.html` (React SPA).
- **Communication**: Frontend calls use `/api/...` relative paths, avoiding all cross-origin preflights and DNS delays.
- **Serverless Scaling**: Backend routes execute on-demand in Vercel's high-speed global Edge/Serverless infrastructure.
