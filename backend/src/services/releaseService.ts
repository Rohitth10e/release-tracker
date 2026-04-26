import { PrismaClient } from "@prisma/client";
import {
  RELEASE_STEPS,
  ReleaseStatus,
  ApiError,
  IRelease,
  CreateReleaseInput,
  UpdateReleaseInput,
  StepUpdateInput,
} from "../types";

const prisma = new PrismaClient();

/**
 * Release Service - Contains all business logic for releases
 */
export class ReleaseService {
  /**
   * Calculate release status based on completed steps
   */
  private calculateStatus(completedSteps: number[]): ReleaseStatus {
    if (completedSteps.length === 0) return ReleaseStatus.PLANNED;
    if (completedSteps.length === RELEASE_STEPS.length) return ReleaseStatus.DONE;
    return ReleaseStatus.ONGOING;
  }

  /**
   * Format release data with steps
   */
  private formatRelease(data: any): IRelease {
    return {
      id: data.id,
      name: data.name,
      date: data.date.toISOString(),
      additionalInfo: data.additionalInfo,
      steps: RELEASE_STEPS.map((step) => ({
        id: step.id,
        title: step.title,
        completed: data.completedSteps.includes(step.id),
      })),
      status: this.calculateStatus(data.completedSteps),
      createdAt: data.createdAt.toISOString(),
      updatedAt: data.updatedAt.toISOString(),
    };
  }

  /**
   * Get all releases
   */
  async getAllReleases(): Promise<IRelease[]> {
    const releases = await prisma.release.findMany({
      orderBy: { date: "asc" },
    });
    return releases.map((r) => this.formatRelease(r));
  }

  /**
   * Get release by ID
   */
  async getReleaseById(id: string): Promise<IRelease> {
    const release = await prisma.release.findUnique({
      where: { id },
    });

    if (!release) {
      throw new ApiError(404, `Release with ID ${id} not found`);
    }

    return this.formatRelease(release);
  }

  /**
   * Create new release
   */
  async createRelease(input: CreateReleaseInput): Promise<IRelease> {
    if (!input.name || !input.date) {
      throw new ApiError(400, "Name and date are required");
    }

    const releaseDate = new Date(input.date);
    if (isNaN(releaseDate.getTime())) {
      throw new ApiError(400, "Invalid date format. Use ISO 8601 format.");
    }

    const release = await prisma.release.create({
      data: {
        name: input.name.trim(),
        date: releaseDate,
        additionalInfo: input.additionalInfo?.trim() || null,
      },
    });

    return this.formatRelease(release);
  }

  /**
   * Update release information
   */
  async updateRelease(
    id: string,
    input: UpdateReleaseInput
  ): Promise<IRelease> {
    const release = await prisma.release.findUnique({
      where: { id },
    });

    if (!release) {
      throw new ApiError(404, `Release with ID ${id} not found`);
    }

    const updateData: any = {};

    if (input.name !== undefined) {
      if (!input.name.trim()) {
        throw new ApiError(400, "Release name cannot be empty");
      }
      updateData.name = input.name.trim();
    }

    if (input.date !== undefined) {
      const releaseDate = new Date(input.date);
      if (isNaN(releaseDate.getTime())) {
        throw new ApiError(400, "Invalid date format. Use ISO 8601 format.");
      }
      updateData.date = releaseDate;
    }

    if (input.additionalInfo !== undefined) {
      updateData.additionalInfo = input.additionalInfo?.trim() || null;
    }

    const updated = await prisma.release.update({
      where: { id },
      data: updateData,
    });

    return this.formatRelease(updated);
  }

  /**
   * Update step completion status
   */
  async updateStepStatus(
    id: string,
    input: StepUpdateInput
  ): Promise<IRelease> {
    const { stepId, completed } = input;

    if (typeof stepId !== "number" || typeof completed !== "boolean") {
      throw new ApiError(400, "stepId (number) and completed (boolean) required");
    }

    if (!RELEASE_STEPS.find((s) => s.id === stepId)) {
      throw new ApiError(400, `Invalid stepId: ${stepId}`);
    }

    const release = await prisma.release.findUnique({
      where: { id },
    });

    if (!release) {
      throw new ApiError(404, `Release with ID ${id} not found`);
    }

    const completedSteps = Array.from(release.completedSteps);
    const stepIndex = completedSteps.indexOf(stepId);

    if (completed && stepIndex === -1) {
      completedSteps.push(stepId);
    } else if (!completed && stepIndex !== -1) {
      completedSteps.splice(stepIndex, 1);
    }

    const updated = await prisma.release.update({
      where: { id },
      data: { completedSteps },
    });

    return this.formatRelease(updated);
  }

  /**
   * Delete release
   */
  async deleteRelease(id: string): Promise<void> {
    const release = await prisma.release.findUnique({
      where: { id },
    });

    if (!release) {
      throw new ApiError(404, `Release with ID ${id} not found`);
    }

    await prisma.release.delete({
      where: { id },
    });
  }
}

export default new ReleaseService();
