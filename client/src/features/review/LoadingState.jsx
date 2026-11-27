import React from 'react';

export function LoadingState({ onCancel }) {
  return (
    <div className="loading-state-container" role="status" aria-live="polite">
      <div className="loading-spinner-ring" aria-hidden="true"></div>
      <h2 className="loading-title">Inspecting code structure and logic...</h2>
      <p className="loading-desc">
        Checking syntax, mental models, boundary cases, and formulating pedagogical hints.
      </p>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="btn-cancel-in-progress"
          aria-label="Cancel in-progress code review"
        >
          Cancel Request
        </button>
      )}

      <style>{`
        .loading-state-container {
          margin: 40px 24px;
          padding: 36px 24px;
          text-align: center;
          background-color: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
        }

        .loading-spinner-ring {
          width: 32px;
          height: 32px;
          border: 3px solid var(--color-border);
          border-top-color: var(--color-olive);
          border-radius: 50%;
          margin: 0 auto 16px auto;
          animation: c4-spin 0.9s linear infinite;
        }

        @keyframes c4-spin {
          to { transform: rotate(360deg); }
        }

        .loading-title {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--color-ink);
          margin-bottom: 6px;
        }

        .loading-desc {
          font-size: 0.85rem;
          color: var(--color-ink-muted);
          max-width: 360px;
          margin: 0 auto 20px auto;
        }

        .btn-cancel-in-progress {
          padding: 6px 14px;
          font-size: 0.8rem;
          font-weight: 600;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          color: var(--color-ink-muted);
          background-color: var(--color-canvas);
        }

        .btn-cancel-in-progress:hover {
          color: var(--color-syntax);
          border-color: var(--color-syntax-border);
        }
      `}</style>
    </div>
  );
}
