# Release Checklist Tool - Backend API

A simple and efficient REST API for managing release checklists using Node.js, Express, Prisma, and PostgreSQL.

## Architecture

The backend follows a clean MVC architecture:

```
src/
├── controllers/    # HTTP request handlers
├── services/       # Business logic layer
├── routes/         # API route definitions
├── middleware/     # Express middleware (error handling, etc.)
├── types/          # TypeScript interfaces and constants
└── index.ts        # Express server entry point
```

### Design Patterns

- **Service/Controller Pattern**: Separation of concerns for maintainability
- **Global Error Handling**: Centralized error handling via middleware (no try/catch needed)
- **Async Handler Wrapper**: Automatic error propagation for async route handlers
- **Type Safety**: Full TypeScript for compile-time type checking

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Container**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 12+ (or Docker)
- npm or yarn

### Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup environment**
   ```bash
   cp .env.example .env
   # Edit .env with your PostgreSQL connection string
   ```

3. **Setup database**
   ```bash
   npm run prisma:generate
   npm run prisma:push
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

Server runs on `http://localhost:5000`

### Docker Setup

1. **Start services**
   ```bash
   docker-compose up
   ```

2. **Run migrations** (in another terminal)
   ```bash
   docker exec release_checklist_api npm run prisma:push
   ```

3. **Access API**: `http://localhost:5000`

## Database Schema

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

**Fields:**
- `id`: UUID-like identifier (auto-generated CUID)
- `name`: Release name (required)
- `date`: Release due date (required)
- `additionalInfo`: Optional release notes or description
- `completedSteps`: Array of step IDs (1-10) that are completed
- `createdAt`: Timestamp of creation
- `updatedAt`: Timestamp of last update

## API Endpoints

### Base URL
```
http://localhost:5000/api/releases
```

### 1. List All Releases
```http
GET /api/releases
```

**Response**: `200 OK`
```json
[
  {
    "id": "clu1abcd123",
    "name": "v1.2.0",
    "date": "2026-05-01T00:00:00.000Z",
    "additionalInfo": "Bug fixes and performance improvements",
    "status": "ongoing",
    "steps": [
      { "id": 1, "title": "Code Review", "completed": true },
      { "id": 2, "title": "Testing", "completed": true },
      { "id": 3, "title": "Documentation", "completed": false },
      ...
    ],
    "createdAt": "2026-04-26T10:00:00.000Z",
    "updatedAt": "2026-04-26T11:30:00.000Z"
  }
]
```

---

### 2. Create Release
```http
POST /api/releases
Content-Type: application/json

{
  "name": "v1.2.0",
  "date": "2026-05-01T00:00:00.000Z",
  "additionalInfo": "Bug fixes and improvements"
}
```

**Response**: `201 Created`
```json
{
  "id": "clu1abcd123",
  "name": "v1.2.0",
  "date": "2026-05-01T00:00:00.000Z",
  "additionalInfo": "Bug fixes and improvements",
  "status": "planned",
  "steps": [
    { "id": 1, "title": "Code Review", "completed": false },
    { "id": 2, "title": "Testing", "completed": false },
    ...
  ],
  "createdAt": "2026-04-26T10:00:00.000Z",
  "updatedAt": "2026-04-26T10:00:00.000Z"
}
```

**Error Responses**:
- `400 Bad Request`: Missing name or date
- `400 Bad Request`: Invalid date format

---

### 3. Get Release by ID
```http
GET /api/releases/{id}
```

**Response**: `200 OK` (same format as Create Release)

**Error Responses**:
- `404 Not Found`: Release not found

---

### 4. Update Release
```http
PATCH /api/releases/{id}
Content-Type: application/json

{
  "name": "v1.2.1",
  "date": "2026-05-02T00:00:00.000Z",
  "additionalInfo": "Updated notes"
}
```

**Response**: `200 OK` (updated release object)

**Error Responses**:
- `404 Not Found`: Release not found
- `400 Bad Request`: Invalid data

---

### 5. Update Step Completion
```http
PATCH /api/releases/{id}/steps
Content-Type: application/json

{
  "stepId": 1,
  "completed": true
}
```

**Response**: `200 OK` (updated release with new status)

**Error Responses**:
- `400 Bad Request`: Invalid stepId (must be 1-10)
- `400 Bad Request`: Missing stepId or completed
- `404 Not Found`: Release not found

---

### 6. Delete Release
```http
DELETE /api/releases/{id}
```

**Response**: `204 No Content`

**Error Responses**:
- `404 Not Found`: Release not found

---

## Release Steps Reference

All releases use the same 10 predefined steps:

| ID | Title | Description |
|----|-------|-------------|
| 1 | Code Review | Review code changes |
| 2 | Testing | Execute test suite |
| 3 | Documentation | Update documentation |
| 4 | Build Process | Run build pipeline |
| 5 | Security Audit | Security review |
| 6 | Performance Review | Performance testing |
| 7 | Deployment | Deploy to production |
| 8 | Smoke Tests | Run smoke tests |
| 9 | Monitoring Setup | Setup monitoring |
| 10 | Release Notes | Publish release notes |

## Release Status Logic

Status is **automatically computed** based on completed steps:

- **planned**: 0 steps completed
- **ongoing**: 1-9 steps completed
- **done**: All 10 steps completed

## Error Handling

All errors return consistent JSON format:

```json
{
  "error": {
    "message": "Error description",
    "statusCode": 400,
    "details": {}
  }
}
```

### Common Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 204 | No Content (delete success) |
| 400 | Bad Request (validation error) |
| 404 | Not Found |
| 500 | Internal Server Error |

## Available Scripts

```bash
npm run dev              # Start dev server with auto-reload
npm run build           # Compile TypeScript
npm start              # Run production build
npm run prisma:migrate # Create and run migrations
npm run prisma:generate # Generate Prisma client
npm run prisma:push    # Push schema to database
npm run prisma:studio  # Open Prisma Studio (GUI)
```

## Environment Variables

```
DATABASE_URL="postgresql://user:password@host:port/dbname"
PORT=5000
NODE_ENV=development|production
```

## Health Check

```http
GET /health
```

**Response**: `200 OK`
```json
{
  "status": "ok",
  "timestamp": "2026-04-26T11:00:00.000Z"
}
```

## Testing the API

### Using cURL

```bash
# Create release
curl -X POST http://localhost:5000/api/releases \
  -H "Content-Type: application/json" \
  -d '{
    "name": "v1.0.0",
    "date": "2026-05-01T00:00:00Z",
    "additionalInfo": "Initial release"
  }'

# Get all releases
curl http://localhost:5000/api/releases

# Update step
curl -X PATCH http://localhost:5000/api/releases/{id}/steps \
  -H "Content-Type: application/json" \
  -d '{"stepId": 1, "completed": true}'
```

### Using Postman/Thunder Client

Import this collection endpoint:
```
GET  /api/releases
POST /api/releases
GET  /api/releases/:id
PATCH /api/releases/:id
PATCH /api/releases/:id/steps
DELETE /api/releases/:id
```

## Deployment

### Vercel (Frontend + Serverless Backend)
1. Push to GitHub
2. Connect repo to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### Render
1. Create PostgreSQL database on Render
2. Create Web Service from GitHub
3. Set `DATABASE_URL` environment variable
4. Deploy

### Heroku
```bash
heroku create
heroku addons:create heroku-postgresql:hobby-dev
git push heroku main
```

## Contributing

1. Create feature branch
2. Make changes
3. Ensure no errors: `npm run build`
4. Push and open PR

## License

MIT
