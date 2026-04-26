export interface Step {
  id: number;
  title: string;
  completed: boolean;
}

export type ReleaseStatus = "planned" | "ongoing" | "done";

export interface Release {
  id: string;
  name: string;
  date: string;
  additionalInfo?: string;
  steps: Step[];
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
