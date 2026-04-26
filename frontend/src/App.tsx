import { useEffect, useState, ChangeEvent } from "react";
import { Release } from "./types";
import { useReleases } from "./hooks/useReleases";
import { CreateReleaseForm } from "./components/CreateReleaseForm";
import { ReleaseCard } from "./components/ReleaseCard";
import "./App.css";

function App(): JSX.Element {
  const {
    releases,
    loading,
    error,
    fetchReleases,
    createRelease,
    updateRelease,
    toggleStep,
    deleteRelease,
  } = useReleases();

  const [editingRelease, setEditingRelease] = useState<Release | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    fetchReleases();
  }, []);

  const handleCreateRelease = async (
    name: string,
    date: string,
    additionalInfo?: string
  ) => {
    await createRelease(name, date, additionalInfo);
  };

  const handleEditRelease = (release: Release) => {
    setEditingRelease(release);
  };

  const handleUpdateRelease = async (
    name?: string,
    date?: string,
    additionalInfo?: string
  ) => {
    if (editingRelease) {
      await updateRelease(
        editingRelease.id,
        name || editingRelease.name,
        date || editingRelease.date,
        additionalInfo
      );
      setEditingRelease(null);
    }
  };

  const handleDeleteRelease = async (id: string) => {
    await deleteRelease(id);
  };

  const handleToggleStep = async (releaseId: string, stepId: number, completed: boolean) => {
    await toggleStep(releaseId, stepId, completed);
  };

  // Filter releases
  const filteredReleases: Release[] = releases.filter((release: Release) => {
    const matchesSearch =
      release.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      release.additionalInfo?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || release.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <h1 className="app-title">📋 Release Checklist</h1>
          <p className="app-subtitle">Manage your release process efficiently</p>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          {/* Form Section */}
          <CreateReleaseForm
            onSubmit={handleCreateRelease}
            loading={loading}
            editingRelease={editingRelease}
            onEdit={handleUpdateRelease}
            onCancel={() => setEditingRelease(null)}
          />

          {/* Filters Section */}
          <div className="filters">
            <input
              type="text"
              placeholder="Search releases..."
              value={searchTerm}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <select
              value={statusFilter}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
              className="status-filter"
              aria-label="Filter releases by status"
            >
              <option value="all">All Status</option>
              <option value="planned">Planned</option>
              <option value="ongoing">Ongoing</option>
              <option value="done">Done</option>
            </select>
          </div>

          {/* Error Message */}
          {error && <div className="error-banner">{error}</div>}

          {/* Loading State */}
          {loading && !releases.length ? (
            <div className="loading">Loading releases...</div>
          ) : null}

          {/* Releases List */}
          {filteredReleases.length > 0 ? (
            <div className="releases-grid">
              {filteredReleases.map((release) => (
                <ReleaseCard
                  key={release.id}
                  release={release}
                  onStepToggle={(stepId, completed) =>
                    handleToggleStep(release.id, stepId, completed)
                  }
                  onEdit={handleEditRelease}
                  onDelete={() => handleDeleteRelease(release.id)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>📭 No releases found</p>
              <p className="empty-hint">Create your first release to get started!</p>
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>© 2026 Release Checklist Tool | Built with React + TypeScript</p>
      </footer>
    </div>
  );
}

export default App;
