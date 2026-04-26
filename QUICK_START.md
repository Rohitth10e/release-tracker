# Quick Start Guide

Get the Release Checklist Tool running in under 5 minutes!

## 🚀 Fastest Way: Docker

```bash
cd Cracto-full-stack

# Start everything
docker-compose up

# In another terminal (wait 10 seconds first)
docker exec release_checklist_api npm run prisma:push

# Open browser
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
```

That's it! Everything is running.

---

## 💻 Local Development (Without Docker)

### Step 1: Backend Setup (Terminal 1)

```bash
cd backend

npm install
cp .env.example .env

# Edit .env - set your PostgreSQL connection string
# Example: DATABASE_URL="postgresql://postgres:postgres@localhost:5432/release_checklist"

npm run prisma:generate
npm run prisma:push
npm run dev
```

Backend runs on `http://localhost:5000`

### Step 2: Frontend Setup (Terminal 2)

```bash
cd frontend

npm install
cp .env.example .env

npm run dev
```

Frontend runs on `http://localhost:3000`

### Step 3: PostgreSQL Database

Make sure you have PostgreSQL running. Quick options:

**Option A: Docker PostgreSQL Only**
```bash
docker run --name postgres-release \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=release_checklist \
  -p 5432:5432 \
  -d postgres:15-alpine
```

**Option B: Install PostgreSQL Locally**
- Download from https://www.postgresql.org/download/
- Create database: `createdb release_checklist`

---

## 🧪 Test the API

### Create a Release
```bash
curl -X POST http://localhost:5000/api/releases \
  -H "Content-Type: application/json" \
  -d '{
    "name": "v1.0.0",
    "date": "2026-05-01T10:00:00Z",
    "additionalInfo": "Initial release"
  }'
```

### Get All Releases
```bash
curl http://localhost:5000/api/releases
```

### Update Step
```bash
curl -X PATCH http://localhost:5000/api/releases/{release-id}/steps \
  -H "Content-Type: application/json" \
  -d '{"stepId": 1, "completed": true}'
```

---

## 📱 Using the UI

1. Go to `http://localhost:3000`
2. Fill in the form:
   - Release Name (e.g., "v1.2.0")
   - Release Date (future date)
   - Notes (optional)
3. Click "Create Release"
4. Click checkboxes to mark steps complete
5. Watch status change: planned → ongoing → done
6. Use search and filters to find releases

---

## 🔧 Troubleshooting

### Port Already in Use

**Backend (5000)**
```bash
# Find process on port 5000
lsof -i :5000
# Kill it
kill -9 <PID>
```

**Frontend (3000)**
```bash
# Find process on port 3000
lsof -i :3000
# Kill it
kill -9 <PID>
```

### Database Connection Error

Check your `DATABASE_URL`:
```bash
# Test connection
psql "postgresql://postgres:postgres@localhost:5432/release_checklist"
```

If it fails:
- PostgreSQL not running: Start it
- Wrong credentials: Update .env file
- Database doesn't exist: Create it with `createdb release_checklist`

### Prisma Issues

```bash
# Regenerate Prisma client
npm run prisma:generate

# Reset database (DELETES DATA)
npm run prisma:push -- --force-reset

# View database in UI
npm run prisma:studio
```

### Frontend Can't Reach Backend

Check `VITE_API_BASE_URL` in `frontend/.env`:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 📚 Next Steps

1. **Read the docs**: Check `README.md` in each folder
2. **Deploy**: Follow `DEPLOYMENT.md` for cloud deployment
3. **Customize**: Add more steps, change colors, etc.
4. **Share**: Push to GitHub and deploy!

---

## ✅ Checklist

- [ ] Clone/download the project
- [ ] Start PostgreSQL
- [ ] `npm install` in backend folder
- [ ] `npm install` in frontend folder
- [ ] Set `DATABASE_URL` in backend `.env`
- [ ] Run `npm run prisma:push` in backend
- [ ] Start backend: `npm run dev`
- [ ] Start frontend: `npm run dev`
- [ ] Open http://localhost:3000
- [ ] Create your first release!

---

## 🆘 Need Help?

Check these files:
- Backend issues: `backend/README.md`
- Frontend issues: `frontend/README.md`
- Deployment: `DEPLOYMENT.md`
- API docs: `backend/README.md` (API Endpoints section)

---

## 🎉 You're Ready!

Your Release Checklist Tool is now running. Start creating and managing releases!
