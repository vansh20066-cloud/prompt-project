import React, { useState } from 'react';
import { ProgressiveHints } from './ProgressiveHints.jsx';

export function FindingCard({ finding, onSelectLine }) {
  const [feedback, setFeedback] = useState(null); // 'yes' | 'no' | null

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'high':
        return { label: 'High Severity', icon: '●', className: 'severity-high' };
      case 'medium':
        return { label: 'Medium Severity', icon: '▲', className: 'severity-medium' };
      case 'low':
      default:
        return { label: 'Low Severity', icon: '■', className: 'severity-low' };
    }
  };

  const getCategoryBadge = (category) => {
    switch (category) {
      case 'syntax':
        return { label: 'Syntax Issue', className: 'cat-syntax' };
      case 'logic':
        return { label: 'Logic Flaw', className: 'cat-logic' };
      case 'runtime':
        return { label: 'Runtime Failure', className: 'cat-runtime' };
      case 'style':
      default:
        return { label: 'Code Style', className: 'cat-style' };
    }
  };

  const sev = getSeverityBadge(finding.severity);
  const cat = getCategoryBadge(finding.category);

  const hasLineRange = finding.lineStart !== null;
  const lineLabel = hasLineRange
    ? finding.lineStart === finding.lineEnd
      ? `Line ${finding.lineStart}`
      : `Lines ${finding.lineStart}–${finding.lineEnd}`
    : null;

  return (
    <article className={`finding-card ${sev.className}`} aria-labelledby={`finding-title-${finding.id}`}>
      <div className="finding-header">
        <div className="badge-group">
          <span className={`badge category-badge ${cat.className}`}>
            {cat.label}
          </span>
          <span className={`badge severity-badge ${sev.className}`}>
            <span className="severity-symbol" aria-hidden="true">{sev.icon}</span>
            {sev.label}
          </span>
        </div>

        {lineLabel && (
          <button
            type="button"
            className="btn-line-indicator"
            onClick={() => onSelectLine?.(finding.lineStart)}
            title="Click to jump to line in editor"
            aria-label={`Jump to ${lineLabel} in editor`}
          >
            <span className="line-pin" aria-hidden="true">📍</span>
            <span>{lineLabel}</span>
          </button>
        )}
      </div>

      <h3 id={`finding-title-${finding.id}`} className="finding-title">
        {finding.title}
      </h3>

      <p className="finding-explanation">
        {finding.explanation}
      </p>

      {/* Progressive 3-level hints */}
      <ProgressiveHints hints={finding.hints} />

      {/* Feedback on usefulness (P1 feature) */}
      <div className="finding-feedback-bar">
        <span className="feedback-prompt">Was this finding helpful?</span>
        {feedback ? (
          <span className="feedback-thanks">Thank you for your feedback!</span>
        ) : (
          <div className="feedback-buttons">
            <button
              type="button"
              className="btn-feedback"
              onClick={() => setFeedback('yes')}
              aria-label="Mark finding as helpful"
            >
              Yes
            </button>
            <button
              type="button"
              className="btn-feedback"
              onClick={() => setFeedback('no')}
              aria-label="Mark finding as unhelpful"
            >
              No
            </button>
          </div>
        )}
      </div>

      <style>{`
        .finding-card {
          padding: 16px;
          border-radius: var(--radius-md);
          background-color: var(--color-surface);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-sm);
          transition: transform var(--transition-fast);
        }

        .finding-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
          flex-wrap: wrap;
          gap: 8px;
        }

        .badge-group {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .badge {
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          padding: 3px 8px;
          border-radius: var(--radius-sm);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .cat-syntax {
          background-color: var(--color-syntax-bg);
          color: var(--color-syntax);
          border: 1px solid var(--color-syntax-border);
        }

        .cat-logic {
          background-color: var(--color-logic-bg);
          color: var(--color-logic);
          border: 1px solid var(--color-logic-border);
        }

        .cat-runtime {
          background-color: var(--color-runtime-bg);
          color: var(--color-runtime);
          border: 1px solid var(--color-runtime-border);
        }

        .cat-style {
          background-color: var(--color-style-bg);
          color: var(--color-style);
          border: 1px solid var(--color-style-border);
        }

        .severity-high {
          background-color: var(--badge-high-bg);
          color: var(--badge-high-text);
        }

        .severity-medium {
          background-color: var(--badge-medium-bg);
          color: var(--badge-medium-text);
        }

        .severity-low {
          background-color: var(--badge-low-bg);
          color: var(--badge-low-text);
        }

        .severity-symbol {
          font-size: 0.65rem;
        }

        .btn-line-indicator {
          font-family: var(--font-mono);
          font-size: 0.74rem;
          font-weight: 600;
          color: var(--color-ink-muted);
          background-color: var(--color-canvas);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          padding: 2px 8px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
        }

        .btn-line-indicator:hover {
          color: var(--color-ink);
          border-color: var(--color-olive);
          background-color: var(--color-olive-surface);
        }

        .line-pin {
          font-size: 0.7rem;
        }

        .finding-title {
          font-size: 0.98rem;
          font-weight: 700;
          color: var(--color-ink);
          margin-bottom: 6px;
          line-height: 1.35;
        }

        .finding-explanation {
          font-size: 0.88rem;
          color: var(--color-ink-muted);
          line-height: 1.5;
        }

        .finding-feedback-bar {
          margin-top: 12px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.75rem;
          color: var(--color-ink-faint);
          padding-top: 8px;
          border-top: 1px dashed var(--color-border-subtle);
        }

        .feedback-buttons {
          display: flex;
          gap: 6px;
        }

        .btn-feedback {
          padding: 2px 8px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          font-size: 0.74rem;
          background-color: var(--color-surface);
          color: var(--color-ink-muted);
        }

        .btn-feedback:hover {
          background-color: var(--color-canvas);
          color: var(--color-ink);
        }

        .feedback-thanks {
          color: var(--color-olive);
          font-weight: 600;
        }
      `}</style>
    </article>
  );
}
