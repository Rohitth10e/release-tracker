import { useEffect, useState } from "react";
import { Release } from "../types";
import "./CreateReleaseForm.css";

interface CreateReleaseFormProps {
    onSubmit: (name: string, date: string, additionalInfo?: string) => Promise<void>;
    loading?: boolean;
    editingRelease?: Release | null;
    onEdit?: (name?: string, date?: string, additionalInfo?: string) => Promise<void>;
    onCancel?: () => void;
}

export function CreateReleaseForm({
    onSubmit,
    loading = false,
    editingRelease,
    onEdit,
    onCancel,
}: CreateReleaseFormProps) {
    const [name, setName] = useState("");
    const [date, setDate] = useState("");
    const [additionalInfo, setAdditionalInfo] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (editingRelease) {
            setName(editingRelease.name);
            setDate(new Date(editingRelease.date).toISOString().slice(0, 16));
            setAdditionalInfo(editingRelease.additionalInfo || "");
        } else {
            setName("");
            setDate("");
            setAdditionalInfo("");
        }
    }, [editingRelease]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!name.trim() || !date) {
            setError("Name and date are required");
            return;
        }

        try {
            if (editingRelease && onEdit) {
                await onEdit(name, date + ":00", additionalInfo);
            } else {
                await onSubmit(name, date + ":00", additionalInfo);
            }
            setName("");
            setDate("");
            setAdditionalInfo("");
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <form className="create-release-form" onSubmit={handleSubmit}>
            <h2>{editingRelease ? "Edit Release" : "Create New Release"}</h2>

            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
                <label htmlFor="name">Release Name *</label>
                <input
                    id="name"
                    type="text"
                    placeholder="e.g., v1.2.0"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    maxLength={100}
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="date">Release Date *</label>
                <input
                    id="date"
                    type="datetime-local"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    disabled={loading}
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="notes">Additional Information</label>
                <textarea
                    id="notes"
                    placeholder="Release notes, description, or important information..."
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                    disabled={loading}
                    maxLength={500}
                    rows={3}
                />
                <span className="char-count">{additionalInfo.length}/500</span>
            </div>

            <div className="form-actions">
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                >
                    {loading ? "Processing..." : editingRelease ? "Update Release" : "Create Release"}
                </button>
                {editingRelease && onCancel && (
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}
