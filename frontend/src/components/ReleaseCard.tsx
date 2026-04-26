import { Release } from "../types";
import { StepList } from "./StepList";
import "./ReleaseCard.css";

interface ReleaseCardProps {
  release: Release;
  onStepToggle: (stepId: number, completed: boolean) => Promise<void>;
  onEdit: (release: Release) => void;
  onDelete: () => Promise<void>;
}

export function ReleaseCard({
  release,
  onStepToggle,
  onEdit,
  onDelete,
}: ReleaseCardProps): JSX.Element {
  const releaseDate = new Date(release.date);
  const isOverdue = releaseDate < new Date() && release.status !== "done";

  const handleDelete = async () => {
    if (confirm(`Delete release "${release.name}"?`)) {
      try {
        await onDelete();
      } catch (err) {
        alert("Failed to delete release");
      }
    }
  };

  return (
    <div className={`release-card ${isOverdue ? "overdue" : ""}`}>
      <div className="release-header">
        <div className="release-info">
          <h3 className="release-name">{release.name}</h3>
          <span
            className={`release-status release-status-${release.status}`}
          >
            {release.status.charAt(0).toUpperCase() + release.status.slice(1)}
          </span>
        </div>
        <div className="release-actions">
          <button
            className="btn btn-secondary"
            onClick={() => onEdit(release)}
          >
            Edit
          </button>
          <button
            className="btn btn-danger"
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="release-details">
        <p className="release-date">
          📅 {releaseDate.toLocaleDateString()} {releaseDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </p>
        {isOverdue && <p className="overdue-warning">⚠️ This release is overdue</p>}
        {release.additionalInfo && (
          <p className="release-notes">📝 {release.additionalInfo}</p>
        )}
      </div>

      <StepList release={release} onStepToggle={onStepToggle} />
    </div>
  );
}
