import { Release } from "../types";
import "./StepList.css";

interface StepListProps {
  release: Release;
  onStepToggle: (stepId: number, completed: boolean) => Promise<void>;
}

export function StepList({ release, onStepToggle }: StepListProps): JSX.Element {
  const handleToggle = async (stepId: number, currentStatus: boolean) => {
    try {
      await onStepToggle(stepId, !currentStatus);
    } catch (err) {
      console.error("Failed to toggle step:", err);
    }
  };

  const completedCount = release.steps.filter((s) => s.completed).length;
  const progress = Math.round((completedCount / release.steps.length) * 100);

  return (
    <div className="step-list">
      <div className="step-progress">
        <div className="progress-bar">
          <div className="progress-fill" style={{"--progress": `${progress}%`} as React.CSSProperties}></div>
        </div>
        <span className="progress-text">{completedCount} / {release.steps.length} steps</span>
      </div>

      <div className="steps">
        {release.steps.map((step) => (
          <label key={step.id} className="step-item">
            <input
              type="checkbox"
              checked={step.completed}
              onChange={() => handleToggle(step.id, step.completed)}
              className="step-checkbox"
            />
            <span className={`step-title ${step.completed ? "completed" : ""}`}>
              {step.title}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
