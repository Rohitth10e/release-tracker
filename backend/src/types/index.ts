// Step definitions - same for all releases
export const RELEASE_STEPS = [
  { id: 1, title: "Code Review" },
  { id: 2, title: "Testing" },
  { id: 3, title: "Documentation" },
  { id: 4, title: "Build Process" },
  { id: 5, title: "Security Audit" },
  { id: 6, title: "Performance Review" },
  { id: 7, title: "Deployment" },
  { id: 8, title: "Smoke Tests" },
  { id: 9, title: "Monitoring Setup" },
  { id: 10, title: "Release Notes" },
];

export enum ReleaseStatus {
  PLANNED = "planned",
  ONGOING = "ongoing",
  DONE = "done",
}

export interface IStep {
  id: number;
  title: string;
  completed: boolean;
}

export interface IRelease {
  id: string;
  name: string;
  date: string;
  additionalInfo?: string;
  steps: IStep[];
  status: ReleaseStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReleaseInput {
  name: string;
  date: string;
  additionalInfo?: string;
}

export interface UpdateReleaseInput {
  name?: string;
  date?: string;
  additionalInfo?: string;
}

export interface StepUpdateInput {
  stepId: number;
  completed: boolean;
}

// Error handling
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = "ApiError";
  }
}
