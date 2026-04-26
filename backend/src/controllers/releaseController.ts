import { Request, Response } from "express";
import releaseService from "../services/releaseService";
import { CreateReleaseInput, UpdateReleaseInput, StepUpdateInput } from "../types";

/**
 * Release Controller - Handles HTTP requests and delegates to service
 */
export class ReleaseController {
  /**
   * GET /releases - List all releases
   */
  async getAllReleases(req: Request, res: Response): Promise<void> {
    const releases = await releaseService.getAllReleases();
    res.json(releases);
  }

  /**
   * GET /releases/:id - Get single release
   */
  async getReleaseById(req: Request, res: Response): Promise<void> {
    const release = await releaseService.getReleaseById(req.params.id);
    res.json(release);
  }

  /**
   * POST /releases - Create new release
   */
  async createRelease(req: Request, res: Response): Promise<void> {
    const input = req.body as CreateReleaseInput;
    const release = await releaseService.createRelease(input);
    res.status(201).json(release);
  }

  /**
   * PATCH /releases/:id - Update release info
   */
  async updateRelease(req: Request, res: Response): Promise<void> {
    const input = req.body as UpdateReleaseInput;
    const release = await releaseService.updateRelease(req.params.id, input);
    res.json(release);
  }

  /**
   * PATCH /releases/:id/steps - Update step completion
   */
  async updateStepStatus(req: Request, res: Response): Promise<void> {
    const input = req.body as StepUpdateInput;
    const release = await releaseService.updateStepStatus(
      req.params.id,
      input
    );
    res.json(release);
  }

  /**
   * DELETE /releases/:id - Delete release
   */
  async deleteRelease(req: Request, res: Response): Promise<void> {
    await releaseService.deleteRelease(req.params.id);
    res.status(204).send();
  }
}

export default new ReleaseController();
