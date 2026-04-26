import { useState, useCallback } from "react";
import { Release } from "../types";
import releaseAPI from "../api/client";

export function useReleases() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReleases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await releaseAPI.getReleases();
      setReleases(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || "Failed to fetch releases");
    } finally {
      setLoading(false);
    }
  }, []);

  const createRelease = useCallback(
    async (name: string, date: string, additionalInfo?: string) => {
      setError(null);
      try {
        const newRelease = await releaseAPI.createRelease({
          name,
          date,
          additionalInfo,
        });
        setReleases([...releases, newRelease]);
        return newRelease;
      } catch (err: any) {
        const msg = err.response?.data?.error?.message || "Failed to create release";
        setError(msg);
        throw new Error(msg);
      }
    },
    [releases]
  );

  const updateRelease = useCallback(
    async (id: string, name?: string, date?: string, additionalInfo?: string) => {
      setError(null);
      try {
        const updated = await releaseAPI.updateRelease(id, {
          name,
          date,
          additionalInfo,
        });
        setReleases(releases.map((r) => (r.id === id ? updated : r)));
        return updated;
      } catch (err: any) {
        const msg = err.response?.data?.error?.message || "Failed to update release";
        setError(msg);
        throw new Error(msg);
      }
    },
    [releases]
  );

  const toggleStep = useCallback(
    async (id: string, stepId: number, completed: boolean) => {
      setError(null);
      try {
        const updated = await releaseAPI.updateStepStatus(id, stepId, completed);
        setReleases(releases.map((r) => (r.id === id ? updated : r)));
        return updated;
      } catch (err: any) {
        const msg = err.response?.data?.error?.message || "Failed to update step";
        setError(msg);
        throw new Error(msg);
      }
    },
    [releases]
  );

  const deleteRelease = useCallback(
    async (id: string) => {
      setError(null);
      try {
        await releaseAPI.deleteRelease(id);
        setReleases(releases.filter((r) => r.id !== id));
      } catch (err: any) {
        const msg = err.response?.data?.error?.message || "Failed to delete release";
        setError(msg);
        throw new Error(msg);
      }
    },
    [releases]
  );

  return {
    releases,
    loading,
    error,
    fetchReleases,
    createRelease,
    updateRelease,
    toggleStep,
    deleteRelease,
  };
}
