# Deployment Guide

Deploy your Release Checklist Tool to production using these guides.

## 📋 Prerequisites

- GitHub account with repository
- Cloud provider account (Vercel, Render, Heroku, etc.)

## Option 1: Vercel (Frontend) + Render (Backend)

### Backend Deployment on Render

1. **Create PostgreSQL Database**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New" → "PostgreSQL"
   - Name: `release-checklist-db`
   - Region: Choose closest to you
   - Create database
   - Copy the Internal Database URL

2. **Create Web Service for Backend**
   - Click "New" → "Web Service"
   - Connect your GitHub repository
   - Name: `release-checklist-api`
   - Runtime: Node
   - Build Command: `npm install && npm run build && npm run prisma:push`
   - Start Command: `npm start`
   - Add environment variables:
     ```
     DATABASE_URL=<paste-internal-database-url>
     NODE_ENV=production
     PORT=10000
     ```
   - Choose "Free" or "Starter" plan
   - Deploy

3. **Get Backend URL**
   - Copy the service URL (e.g., `https://release-checklist-api.onrender.com`)

### Frontend Deployment on Vercel

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Deploy on Vercel**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "Add New..." → "Project"
   - Import your GitHub repository
   - Select the `frontend` directory as root
   - Add environment variable:
     ```
     VITE_API_BASE_URL=https://release-checklist-api.onrender.com/api
     ```
   - Deploy

3. **Get Frontend URL**
   - Your app is now live at `https://<your-project>.vercel.app`

---

## Option 2: Heroku (Full Stack)

### Prerequisites
```bash
npm install -g heroku
heroku login
```

### Create Two Heroku Apps

```bash
# Backend app
heroku create release-checklist-api
heroku addons:create heroku-postgresql:hobby-dev --app release-checklist-api

# Frontend app
heroku create release-checklist-web
```

### Deploy Backend

```bash
cd backend

# Set environment variables
heroku config:set NODE_ENV=production --app release-checklist-api

# Push to Heroku
git subtree push --prefix backend heroku-backend main
```

### Deploy Frontend

```bash
cd frontend

# Set environment variable (replace with your backend URL)
heroku config:set VITE_API_BASE_URL=https://release-checklist-api.herokuapp.com/api --app release-checklist-web

# Build and deploy
git subtree push --prefix frontend heroku-frontend main
```

---

## Option 3: Netlify (Frontend) + Railway (Backend)

### Backend on Railway

1. Go to [Railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository
5. Create PostgreSQL Database
6. Set environment variables:
   ```
   DATABASE_URL=<from-railway-postgres>
   NODE_ENV=production
   PORT=8080
   ```
7. Deploy

### Frontend on Netlify

1. Go to [Netlify](https://netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Connect GitHub repository
4. Set build settings:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`
5. Add environment variable:
   ```
   VITE_API_BASE_URL=<your-railway-backend-url>/api
   ```
6. Deploy

---

## Option 4: AWS (EC2 + RDS)

### RDS PostgreSQL Setup

```bash
# Create RDS instance through AWS Console
# Note the endpoint, username, password, database name
```

### EC2 Instance Setup

```bash
# SSH into instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Clone repository
git clone your-repo-url
cd Cracto-full-stack/backend

# Install dependencies
npm install

# Set environment variables
export DATABASE_URL="postgresql://user:password@rds-endpoint:5432/release_checklist"
export NODE_ENV=production
export PORT=80

# Run production build
npm run build
npm run prisma:push
npm start
```

### CloudFront + S3 (Frontend)

1. Build frontend: `npm run build`
2. Upload `dist` folder to S3
3. Create CloudFront distribution pointing to S3
4. Add API URL to environment before build

---

## Monitoring & Logs

### Render
```bash
# View logs
# Go to service dashboard → Logs tab
```

### Heroku
```bash
heroku logs --tail --app release-checklist-api
```

### Railway
```bash
# View logs in dashboard
# Go to project → Deployments → Logs
```

---

## Environment Variables Summary

### Backend (Production)
```
DATABASE_URL=postgresql://user:pass@host:5432/db
NODE_ENV=production
PORT=10000 (or 8080, 5000 depending on provider)
```

### Frontend (Production)
```
VITE_API_BASE_URL=https://your-backend-url/api
```

---

## Domain Setup (Optional)

### Add Custom Domain to Vercel
1. Go to project settings
2. Click "Domains"
3. Add your domain
4. Follow DNS configuration steps

### Add Custom Domain to Render
1. Go to service settings
2. Click "Custom Domain"
3. Add your domain
4. Update DNS records

---

## Database Backups

### Render PostgreSQL
- Automatic backups included
- Restore from dashboard

### Heroku PostgreSQL
```bash
heroku pg:backups --app release-checklist-api
heroku pg:backups:capture --app release-checklist-api
```

### Railway PostgreSQL
- Backups in dashboard
- Automatic retention policy

---

## Performance Optimization

1. **Enable caching** (frontend)
   ```javascript
   // Set Cache-Control headers
   Cache-Control: public, max-age=3600
   ```

2. **CDN** - All providers include CDN by default

3. **Database indexing** - Already configured on `date` field

4. **API response compression** - Enabled by default in Express

---

## Troubleshooting

### Database Connection Issues
```bash
# Test connection
psql postgresql://user:pass@host:port/db

# Check environment variable
echo $DATABASE_URL
```

### CORS Errors
- Ensure backend is running on correct port
- Check `VITE_API_BASE_URL` is correct
- Verify CORS middleware in Express

### Deployment Fails
- Check build logs
- Verify Node.js version (18+)
- Ensure all dependencies are in `package.json`

---

## Cost Estimates (Monthly)

| Provider | Frontend | Backend | Database | Total |
|----------|----------|---------|----------|-------|
| **Render** | - | $7-12 | $15 | $22-27 |
| **Vercel** | Free | - | - | Free |
| **Railway** | - | $5+ | $10+ | $15+ |
| **Heroku** | - | $7+ | $9+ | $16+ |
| **AWS** | Free tier | $8+ | $15+ | $23+ |

*Free tier options available for all except domain costs*

---

## Production Checklist

- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] CORS configured correctly
- [ ] SSL/HTTPS enabled
- [ ] Error monitoring setup (optional)
- [ ] Database backups configured
- [ ] Logging enabled
- [ ] Custom domain added (optional)
