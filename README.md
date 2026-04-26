# Release Checklist Tool

A full-stack modern web application for managing release checklists. Built with React, Node.js, Express, Prisma, and PostgreSQL.

## 🚀 Features

- **Create & Manage Releases**: Create releases with name, date, and notes
- **Track Completion**: Mark steps as complete to track progress
- **Auto Status**: Status is automatically calculated (planned → ongoing → done)
- **Responsive UI**: Works on desktop and mobile devices
- **Real-time Updates**: Instant feedback on all operations
- **Search & Filter**: Find releases by status or name
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Docker Support**: Run the entire stack with Docker

## 📋 Architecture

```
Release Checklist Tool
├── Frontend (React + TypeScript + Vite)
│   ├── Components (ReleaseCard, StepList, CreateReleaseForm)
│   ├── Hooks (useReleases)
│   └── API Client (Axios)
│
├── Backend (Express + TypeScript)
│   ├── Controllers (Handle HTTP requests)
│   ├── Services (Business logic)
│   ├── Routes (API endpoints)
│   └── Middleware (Error handling, validation)
│
└── Database (PostgreSQL)
    └── Release table with step completion tracking
```

## 🛠️ Tech Stack

### Frontend
- React 18
- TypeScript
- Vite
- Axios
- CSS3 (responsive)

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL

### DevOps
- Docker
- Docker Compose

## 📦 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone repository
cd Carcto-full-stack

# Start all services
docker-compose up

# In another terminal, setup database
docker exec release_checklist_api npm run prisma:push
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Database: localhost:5432

### Option 2: Local Development

#### Backend

```bash
cd backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your PostgreSQL connection

# Setup database
npm run prisma:generate
npm run prisma:push

# Start server
npm run dev
```

API runs on `http://localhost:5000`

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start dev server
npm run dev
```

UI runs on `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### List All Releases
```http
GET /releases
Response: 200 OK
```

#### Create Release
```http
POST /releases
Body: {
  "name": "v1.2.0",
  "date": "2026-05-01T00:00:00Z",
  "additionalInfo": "Bug fixes"
}
Response: 201 Created
```

#### Get Release
```http
GET /releases/{id}
Response: 200 OK
```

#### Update Release
```http
PATCH /releases/{id}
Body: {
  "name": "v1.2.1",
  "date": "2026-05-02T00:00:00Z",
  "additionalInfo": "Updated notes"
}
Response: 200 OK
```

#### Update Step Status
```http
PATCH /releases/{id}/steps
Body: {
  "stepId": 1,
  "completed": true
}
Response: 200 OK
```

#### Delete Release
```http
DELETE /releases/{id}
Response: 204 No Content
```

See [Backend README](./backend/README.md) for detailed API documentation.

## 🗄️ Database Schema

### Release Table

```sql
CREATE TABLE "Release" (
  id            TEXT NOT NULL PRIMARY KEY,
  name          TEXT NOT NULL,
  date          TIMESTAMP(3) NOT NULL,
  additionalInfo TEXT,
  completedSteps INTEGER[] NOT NULL DEFAULT '{}',
  createdAt     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt     TIMESTAMP(3) NOT NULL,
  
  KEY idx_date (date)
);
```

### Release Steps (Predefined)

| ID | Title | 
|----|-------|
| 1 | Code Review |
| 2 | Testing |
| 3 | Documentation |
| 4 | Build Process |
| 5 | Security Audit |
| 6 | Performance Review |
| 7 | Deployment |
| 8 | Smoke Tests |
| 9 | Monitoring Setup |
| 10 | Release Notes |

## 🚀 Deployment

### Vercel (Frontend) + Render (Backend)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy Backend on Render**
   - Create PostgreSQL database
   - Create Web Service from GitHub repo
   - Set environment: `DATABASE_URL`, `NODE_ENV`
   - Deploy

3. **Deploy Frontend on Vercel**
   - Connect GitHub repo
   - Set build command: `npm run build`
   - Set environment: `VITE_API_BASE_URL` (your Render backend URL)
   - Deploy

### Heroku

```bash
heroku create
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set NODE_ENV=production
git push heroku main
```

## 📝 Release Status Logic

Status is **automatically computed**:

- **planned**: 0 steps completed
- **ongoing**: 1-9 steps completed  
- **done**: All 10 steps completed

## 🧪 Testing

### Manual API Testing

Using cURL:
```bash
# Create release
curl -X POST http://localhost:5000/api/releases \
  -H "Content-Type: application/json" \
  -d '{
    "name": "v1.0.0",
    "date": "2026-05-01T00:00:00Z"
  }'

# Get all releases
curl http://localhost:5000/api/releases

# Update step
curl -X PATCH http://localhost:5000/api/releases/{id}/steps \
  -H "Content-Type: application/json" \
  -d '{"stepId": 1, "completed": true}'
```

## 🔍 Error Handling

All errors return consistent JSON:

```json
{
  "error": {
    "message": "Error description",
    "statusCode": 400
  }
}
```

Backend uses **global error middleware** - no try/catch blocks needed!

## 📂 Project Structure

```
Carcto-full-stack/
├── backend/
│   ├── src/
│   │   ├── controllers/        # HTTP handlers
│   │   ├── services/           # Business logic
│   │   ├── routes/             # API routes
│   │   ├── middleware/         # Error handling
│   │   ├── types/              # TypeScript types
│   │   └── index.ts            # Server entry
│   ├── prisma/
│   │   └── schema.prisma       # Database schema
│   ├── Dockerfile
│   ├── package.json
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── hooks/              # Custom hooks
│   │   ├── api/                # API client
│   │   ├── types/              # TypeScript types
│   │   ├── App.tsx             # Main app
│   │   └── main.tsx            # Entry point
│   ├── index.html
│   ├── vite.config.ts
│   ├── package.json
│   └── README.md
│
├── docker-compose.yaml
├── .gitignore
└── README.md
```

## 🔧 Available Scripts

### Backend
```bash
npm run dev              # Start dev server
npm run build           # Compile TypeScript
npm start              # Run production build
npm run prisma:push    # Sync schema with DB
npm run prisma:studio  # Open Prisma Studio
```

### Frontend
```bash
npm run dev            # Start dev server
npm run build         # Build for production
npm run preview       # Preview production build
```

## 🎨 UI Features

- **Responsive Design**: Works on mobile, tablet, desktop
- **Progress Tracking**: Visual progress bar for each release
- **Status Badges**: Color-coded status indicators
- **Search & Filter**: Find releases quickly
- **Overdue Warnings**: Visual alerts for overdue releases
- **Smooth Animations**: Polished UX with transitions

## 🐛 Known Limitations

- Single-user (no authentication)
- Steps are predefined and cannot be customized per release
- No email notifications
- No release history/audit log

## 📄 License

MIT

## 👨‍💻 Built with

- React + TypeScript
- Express + TypeScript
- Prisma ORM
- PostgreSQL
- Docker
