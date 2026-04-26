import { Router } from "express";
import releaseController from "../controllers/releaseController";
import { asyncHandler } from "../middleware/errorHandler";

const router = Router();

/**
 * Release Routes
 * All endpoints are wrapped with asyncHandler for global error handling
 */

// GET /api/releases - List all releases
router.get("/", asyncHandler((req, res) => releaseController.getAllReleases(req, res)));

// POST /api/releases - Create new release
router.post("/", asyncHandler((req, res) => releaseController.createRelease(req, res)));

// GET /api/releases/:id - Get single release
router.get("/:id", asyncHandler((req, res) => releaseController.getReleaseById(req, res)));

// PATCH /api/releases/:id - Update release info
router.patch("/:id", asyncHandler((req, res) => releaseController.updateRelease(req, res)));

// PATCH /api/releases/:id/steps - Update step completion
router.patch("/:id/steps", asyncHandler((req, res) => releaseController.updateStepStatus(req, res)));

// DELETE /api/releases/:id - Delete release
router.delete("/:id", asyncHandler((req, res) => releaseController.deleteRelease(req, res)));

export default router;
