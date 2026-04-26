# Architecture & Design Patterns

This document explains the architectural decisions and design patterns used in the Release Checklist Tool.

## 🏗️ Overall Architecture

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Browser   │         │   Express   │         │ PostgreSQL  │
│  (React)    │◄────────│   Server    │◄────────│  Database   │
│             │  REST   │             │  Prisma │             │
└─────────────┘         └─────────────┘         └─────────────┘
     ▲                        ▲
     │                        │
     └────────────────────────┘
           API Calls
         (JSON/HTTPS)
```

### Three-Tier Architecture

1. **Presentation Layer (Frontend)**
   - React components
   - State management via hooks
   - Axios for HTTP requests

2. **Application Layer (Backend)**
   - Express.js HTTP server
   - Controllers (request handling)
   - Services (business logic)
   - Middleware (cross-cutting concerns)

3. **Data Layer (Database)**
   - PostgreSQL
   - Prisma ORM
   - Simple schema (single Release table)

---

## 🎯 Backend Patterns

### 1. Service/Controller Pattern

**Why?** Clean separation of concerns and testability.

```typescript
// routes/releases.ts - Just routing
router.get("/", asyncHandler((req, res) => releaseController.getAllReleases(req, res)));

// controllers/releaseController.ts - Handle HTTP
async getAllReleases(req: Request, res: Response): Promise<void> {
  const releases = await releaseService.getAllReleases();
  res.json(releases);
}

// services/releaseService.ts - Business logic
async getAllReleases(): Promise<IRelease[]> {
  const releases = await prisma.release.findMany({...});
  return releases.map((r) => this.formatRelease(r));
}
```

**Benefits:**
- Routes are thin and easy to understand
- Controllers handle HTTP concerns (status codes, headers)
- Services contain testable business logic
- Easy to mock for unit tests

### 2. Global Error Handling

**Why?** Avoid try/catch in every route. Handle all errors consistently.

```typescript
// Old way (❌)
router.get("/:id", async (req, res) => {
  try {
    const release = await releaseService.getRelease(req.params.id);
    res.json(release);
  } catch (err) {
    res.status(500).json({error: err.message});
  }
});

// New way (✅)
router.get("/:id", asyncHandler(async (req, res) => {
  const release = await releaseService.getRelease(req.params.id);
  res.json(release);
}));
```

**How it works:**
```typescript
// asyncHandler catches errors and passes to middleware
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Middleware handles all errors uniformly
app.use(errorHandler);
```

**Benefits:**
- DRY - no repeated error handling
- Consistent error responses
- Easier to maintain
- Cleaner code

### 3. Custom Error Class

```typescript
// Throw specific errors
throw new ApiError(404, "Release not found");
throw new ApiError(400, "Invalid input");

// Middleware catches and formats
if (err instanceof ApiError) {
  return res.status(err.statusCode).json({
    error: {
      message: err.message,
      statusCode: err.statusCode,
    },
  });
}
```

---

## 💾 Database Design

### Approach: Hybrid Document + Relational

The Release table uses a hybrid approach:

```sql
CREATE TABLE "Release" (
  id            TEXT PRIMARY KEY,           -- CUID (unique)
  name          TEXT NOT NULL,              -- Release name
  date          TIMESTAMP NOT NULL,         -- Due date
  additionalInfo TEXT,                      -- Optional notes
  completedSteps INTEGER[] DEFAULT '{}',   -- Array of step IDs
  createdAt     TIMESTAMP DEFAULT now(),    -- Auto-timestamp
  updatedAt     TIMESTAMP NOT NULL,         -- Auto-update
  
  KEY idx_date (date)                       -- For sorting
);
```

**Why this design?**

1. **Single Table**: Simpler than join-heavy schema
2. **Array Field**: PostgreSQL supports integer arrays natively
3. **Steps are Static**: No need for separate steps table (same for all releases)
4. **Scalable**: Works fine for 1,000+ releases

### Alternative Approaches Considered

**Option 1: Separate Steps Table** ❌
```sql
CREATE TABLE Release {...}
CREATE TABLE ReleaseStep (
  id INT,
  releaseId TEXT FK,
  stepId INT,
  completed BOOL
)
```
Rejected: Overkill complexity for static steps.

**Option 2: JSON Field** ❌
```sql
completedSteps: JSON -- Instead of array
```
Rejected: PostgreSQL array is more efficient for our use case.

---

## 🎨 Frontend Architecture

### Component Hierarchy

```
App
├── CreateReleaseForm
├── Filters
└── ReleaseCard (repeating)
    └── StepList
```

### State Management

No Redux/Zustand needed! Using React hooks:

```typescript
// Custom hook handles all state
const {
  releases,
  loading,
  error,
  fetchReleases,
  createRelease,
  toggleStep,
  deleteRelease,
} = useReleases();
```

**Why?**
- Simple data flow
- No prop drilling
- Easy to test
- Suitable for single-page app

### API Client Pattern

```typescript
// Centralized API client
class ReleaseAPI {
  async getReleases(): Promise<Release[]> {...}
  async createRelease(data): Promise<Release> {...}
  async updateStepStatus(id, stepId, completed): Promise<Release> {...}
}

export default new ReleaseAPI();
```

**Why?**
- Single point for API configuration
- Easy to add interceptors (auth, logging)
- Testable
- Reusable across components

---

## 🔄 Data Flow Example

### Creating a Release

```
User fills form → Form Submit
    ↓
handleCreateRelease() → releaseAPI.createRelease()
    ↓
POST /api/releases → Backend Controller
    ↓
releaseService.createRelease() → Validate input
    ↓
prisma.release.create() → Database insert
    ↓
Response with new Release object
    ↓
React state updated → UI re-renders
```

### Updating a Step

```
User checks checkbox → onChange event
    ↓
handleToggleStep(releaseId, stepId, completed)
    ↓
releaseAPI.updateStepStatus() → PATCH /api/releases/:id/steps
    ↓
releaseService.updateStepStatus() → Update array
    ↓
prisma.release.update({data: {completedSteps}})
    ↓
Calculate new status (planned/ongoing/done)
    ↓
Response with updated Release
    ↓
State updated → UI reflects new status
```

---

## ⚙️ Middleware Stack

```
Request
  ↓
1. CORS - Allow cross-origin requests
  ↓
2. express.json() - Parse JSON body
  ↓
3. Logging - Log request method & path
  ↓
4. Routes - Handle specific endpoints
  ↓
5. Not Found Handler - 404 for unknown routes
  ↓
6. Error Handler - Catch all errors
  ↓
Response
```

---

## 🧪 Type Safety

### End-to-End TypeScript

**Frontend:**
```typescript
interface Release {
  id: string;
  name: string;
  steps: Step[];
  status: ReleaseStatus;
  ...
}
```

**Backend:**
```typescript
interface IRelease {
  id: string;
  name: string;
  steps: IStep[];
  status: ReleaseStatus;
  ...
}
```

**API Contract:**
```typescript
// Both frontend and backend use same interfaces
// Caught at compile time, not runtime!
```

---

## 🚀 Performance Optimizations

### Backend
1. **Index on date field** - Fast sorting/filtering
2. **Compression** - Express gzip by default
3. **Connection pooling** - Prisma handles pooling
4. **Minimal data transfer** - Only send what's needed

### Frontend
1. **Vite bundling** - Fast builds
2. **Code splitting** - Not applicable here (single page)
3. **Lazy loading** - Not needed (data is small)
4. **Memoization** - useCallback for handlers

---

## 🔒 Security Considerations

### Implemented
- ✅ CORS headers
- ✅ Input validation (date, string length)
- ✅ Error messages don't leak internals
- ✅ Type checking prevents injection

### Not Implemented (By Design)
- ❌ Authentication (single-user app)
- ❌ Rate limiting (internal use)
- ❌ HTTPS (handled by host)
- ❌ SQL injection (using Prisma ORM)

---

## 📊 Deployment Architecture

### Development
```
Localhost:3000 → Localhost:5000 → PostgreSQL local
```

### Production
```
Vercel CDN (Frontend) → Render/Heroku API → Managed PostgreSQL
```

### Docker
```
Frontend Container → Backend Container → PostgreSQL Container
```

---

## 🎓 Design Decisions Summary

| Decision | Why | Trade-off |
|----------|-----|-----------|
| Service/Controller | Clean architecture | Extra layer |
| Global error middleware | DRY error handling | Less explicit |
| Array for steps | Simplicity | Not normalized |
| Single table | KISS principle | Limited querying |
| React hooks | Lightweight | No time-travel debugging |
| Vite | Fast builds | Less adoption than CRA |
| Prisma | Type-safe ORM | Overkill for simple schema |

---

## 🔮 Future Improvements

- [ ] Add authentication (OAuth/JWT)
- [ ] Add release templates
- [ ] Custom steps per release
- [ ] Release timeline view
- [ ] Email notifications
- [ ] Audit log
- [ ] GraphQL API (nice-to-have mentioned)
- [ ] Unit tests (Jest)
- [ ] Integration tests (Vitest)
- [ ] API rate limiting
