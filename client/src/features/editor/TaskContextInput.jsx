import React, { useState } from 'react';

const MAX_TASK_CHARS = 2000;

export function TaskContextInput({ value, onChange, disabled }) {
  const [isExpanded, setIsExpanded] = useState(Boolean(value && value.trim().length > 0));

  const charsLeft = MAX_TASK_CHARS - (value ? value.length : 0);

  return (
    <div className="task-context-container">
      <button
        type="button"
        className="task-context-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls="task-context-panel"
      >
        <span className="toggle-icon">{isExpanded ? '▾' : '▸'}</span>
        <span className="utility-label">Task Context & Expected Behavior (Optional)</span>
        {value && value.trim().length > 0 && !isExpanded && (
          <span className="context-filled-badge">Filled</span>
        )}
      </button>

      {isExpanded && (
        <div id="task-context-panel" className="task-context-body">
          <textarea
            id="task-context-textarea"
            className="task-context-input"
            value={value}
            onChange={(e) => onChange(e.target.value.slice(0, MAX_TASK_CHARS))}
            disabled={disabled}
            placeholder="Paste your assignment prompt or describe what the code should do (e.g., 'Take a list of integers and return the maximum value')."
            rows={3}
            aria-label="Assignment task context and expected behavior"
          />
          <div className="task-context-footer">
            <span className="task-context-hint">
              Providing assignment expectations helps C4 check logic against your requirements.
            </span>
            <span className={`task-char-counter ${charsLeft < 100 ? 'counter-warning' : ''}`}>
              {value.length} / {MAX_TASK_CHARS}
            </span>
          </div>
        </div>
      )}

      <style>{`
        .task-context-container {
          border-bottom: 1px solid var(--color-border-subtle);
          background-color: var(--color-surface-muted);
        }

        .task-context-toggle {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          text-align: left;
          background: none;
        }

        .task-context-toggle:hover {
          background-color: rgba(0, 0, 0, 0.02);
        }

        .toggle-icon {
          font-size: 0.8rem;
          color: var(--color-ink-muted);
          width: 12px;
        }

        .context-filled-badge {
          font-size: 0.7rem;
          font-weight: 600;
          color: var(--color-olive);
          background-color: var(--color-olive-surface);
          border: 1px solid #D4E6D9;
          padding: 1px 6px;
          border-radius: var(--radius-sm);
        }

        .task-context-body {
          padding: 0 16px 12px 16px;
        }

        .task-context-input {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          background-color: var(--color-surface);
          font-family: var(--font-sans);
          font-size: 0.85rem;
          line-height: 1.4;
          resize: vertical;
          min-height: 60px;
        }

        .task-context-input:focus {
          border-color: var(--color-border-focus);
          outline: none;
        }

        .task-context-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 4px;
          font-size: 0.72rem;
          color: var(--color-ink-faint);
        }

        .task-char-counter {
          font-family: var(--font-mono);
          font-weight: 500;
        }

        .counter-warning {
          color: var(--color-syntax);
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}
