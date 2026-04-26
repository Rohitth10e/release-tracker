import axios, { AxiosInstance } from "axios";
import { Release, CreateReleaseInput, UpdateReleaseInput } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

class ReleaseAPI {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  // Get all releases
  async getReleases(): Promise<Release[]> {
    const response = await this.client.get<Release[]>("/releases");
    return response.data;
  }

  // Get single release
  async getRelease(id: string): Promise<Release> {
    const response = await this.client.get<Release>(`/releases/${id}`);
    return response.data;
  }

  // Create release
  async createRelease(data: CreateReleaseInput): Promise<Release> {
    const response = await this.client.post<Release>("/releases", data);
    return response.data;
  }

  // Update release
  async updateRelease(id: string, data: UpdateReleaseInput): Promise<Release> {
    const response = await this.client.patch<Release>(`/releases/${id}`, data);
    return response.data;
  }

  // Update step completion
  async updateStepStatus(
    id: string,
    stepId: number,
    completed: boolean
  ): Promise<Release> {
    const response = await this.client.patch<Release>(
      `/releases/${id}/steps`,
      { stepId, completed }
    );
    return response.data;
  }

  // Delete release
  async deleteRelease(id: string): Promise<void> {
    await this.client.delete(`/releases/${id}`);
  }
}

export default new ReleaseAPI();
