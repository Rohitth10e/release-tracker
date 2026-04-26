import express, { Request, Response, NextFunction } from "express";
import cors from 'cors';
import dotenv from "dotenv";
import { errorHandler } from "./middleware/errorHandler";
import releaseRoutes from "./routes/releases";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/releases", releaseRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: { message: "Route not found", statusCode: 404 } });
});

// Global error handler (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Release Checklist API running on http://localhost:${PORT}`);
  console.log(`📝 Database: ${process.env.DATABASE_URL}`);
});
