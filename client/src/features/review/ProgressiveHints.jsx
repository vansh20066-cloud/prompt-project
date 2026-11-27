import React, { useState } from 'react';

const HINT_METADATA = [
  { level: 1, title: 'Hint 1: Guiding Concept', label: 'Concept' },
  { level: 2, title: 'Hint 2: Where to Inspect', label: 'Inspection Area' },
  { level: 3, title: 'Hint 3: Debugging Experiment', label: 'Actionable Step' }
];

export function ProgressiveHints({ hints = [] }) {
  // Number of revealed hints: 0, 1, 2, or 3
  const [revealedCount, setRevealedCount] = useState(0);

  const handleRevealNext = () => {
    if (revealedCount < hints.length) {
      setRevealedCount(revealedCount + 1);
    }
  };

  if (!hints || hints.length === 0) return null;

  return (
    <div className="progressive-hints-wrapper" aria-label="Progressive Hints">
      <div className="hints-header">
        <span className="utility-label">Progressive Hints ({revealedCount} of {hints.length} revealed)</span>
      </div>

      <div className="hints-list">
        {hints.map((hintText, idx) => {
          const isRevealed = idx < revealedCount;
          const meta = HINT_METADATA[idx] || { level: idx + 1, title: `Hint ${idx + 1}` };

          if (!isRevealed) return null;

          return (
            <div key={idx} className="hint-card revealed-card" role="region" aria-label={meta.title}>
              <div className="hint-meta">
                <span className="hint-step-badge">Step {idx + 1}</span>
                <span className="hint-title">{meta.title}</span>
              </div>
              <p className="hint-text">{hintText}</p>
            </div>
          );
        })}
      </div>

      {revealedCount < hints.length && (
        <div className="reveal-control-area">
          <button
            type="button"
            className="btn-reveal-hint"
            onClick={handleRevealNext}
            aria-expanded={revealedCount > 0}
            aria-label={`Reveal ${HINT_METADATA[revealedCount]?.title || `Hint ${revealedCount + 1}`}`}
          >
            <span className="reveal-icon" aria-hidden="true">+</span>
            <span>
              Reveal {HINT_METADATA[revealedCount]?.title || `Hint ${revealedCount + 1}`}
            </span>
          </button>
          <span className="hints-pedagogical-note">
            Try reflecting on revealed hints first before asking for more assistance.
          </span>
        </div>
      )}

      <style>{`
        .progressive-hints-wrapper {
          margin-top: 14px;
          border-top: 1px solid var(--color-border-subtle);
          padding-top: 12px;
        }

        .hints-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .hints-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .hint-card {
          padding: 10px 14px;
          border-radius: var(--radius-sm);
          background-color: var(--color-surface);
          border: 1px solid var(--color-border);
          transition: all var(--transition-fast);
        }

        .revealed-card {
          border-left: 3px solid var(--color-olive);
          background-color: #FCFDFB;
        }

        .hint-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;
        }

        .hint-step-badge {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          background-color: var(--color-olive-surface);
          color: var(--color-olive-dark);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
        }

        .hint-title {
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--color-ink);
        }

        .hint-text {
          font-size: 0.85rem;
          color: var(--color-ink);
          line-height: 1.45;
        }

        .reveal-control-area {
          margin-top: 10px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .btn-reveal-hint {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 7px 14px;
          border: 1px dashed var(--color-olive);
          border-radius: var(--radius-sm);
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--color-olive-dark);
          background-color: var(--color-olive-surface);
        }

        .btn-reveal-hint:hover {
          background-color: #E2ECE1;
          border-style: solid;
        }

        .reveal-icon {
          font-weight: 700;
        }

        .hints-pedagogical-note {
          font-size: 0.72rem;
          color: var(--color-ink-faint);
          font-style: italic;
        }
      `}</style>
    </div>
  );
}
