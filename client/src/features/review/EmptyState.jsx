import React from 'react';

export function EmptyState() {
  return (
    <div className="empty-state-card" role="region" aria-label="Review instructions">
      <div className="empty-state-graphic">
        <span className="notebook-glyph" aria-hidden="true">✎</span>
      </div>
      <h2 className="empty-title">Paste a program to start a review</h2>
      <p className="empty-desc">
        C4 is a quiet programming tutor designed for first-year students. Paste your code on the left, optionally enter your assignment description, and request a review.
      </p>

      <div className="empty-principles">
        <h3 className="utility-label principles-heading">How C4 teaches debugging</h3>
        <ul className="principles-list">
          <li><strong>No full solutions:</strong> C4 points out logical or syntax defects without rewriting your assignment.</li>
          <li><strong>Progressive hints:</strong> Hints unfold one level at a time—from the underlying concept to a specific debugging question.</li>
          <li><strong>Inspection only:</strong> Suggested tests are meant for you to run locally; C4 inspects code without executing it.</li>
        </ul>
      </div>

      <style>{`
        .empty-state-card {
          margin: 32px 24px;
          padding: 32px 24px;
          border: 1px dashed var(--color-border);
          border-radius: var(--radius-md);
          background-color: var(--color-surface);
          text-align: center;
        }

        .empty-state-graphic {
          width: 48px;
          height: 48px;
          margin: 0 auto 16px auto;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--color-canvas);
          border: 1px solid var(--color-border);
          border-radius: 50%;
        }

        .notebook-glyph {
          font-size: 1.3rem;
          color: var(--color-olive);
        }

        .empty-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--color-ink);
          margin-bottom: 8px;
        }

        .empty-desc {
          font-size: 0.88rem;
          color: var(--color-ink-muted);
          line-height: 1.5;
          max-width: 460px;
          margin: 0 auto 24px auto;
        }

        .empty-principles {
          text-align: left;
          background-color: var(--color-canvas);
          border: 1px solid var(--color-border-subtle);
          border-radius: var(--radius-sm);
          padding: 16px 20px;
        }

        .principles-heading {
          margin-bottom: 10px;
          display: block;
        }

        .principles-list {
          list-style: none;
          font-size: 0.82rem;
          color: var(--color-ink-muted);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .principles-list strong {
          color: var(--color-ink);
        }
      `}</style>
    </div>
  );
}
