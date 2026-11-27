import React from 'react';

export function PrivacyNotice() {
  return (
    <div className="c4-privacy-notice" role="note" aria-label="Privacy and Testing Notice">
      <span className="notice-icon" aria-hidden="true">ℹ</span>
      <p className="notice-text">
        <strong>Privacy & Execution Notice:</strong> Your code is sent to an AI service for review. Remove passwords, API keys, and personal information. Tests are suggestions, not executed.
      </p>
      <style>{`
        .c4-privacy-notice {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 8px 16px;
          background-color: var(--color-surface-muted);
          border-bottom: 1px solid var(--color-border-subtle);
          font-size: 0.78rem;
          color: var(--color-ink-muted);
          line-height: 1.4;
        }

        .notice-icon {
          font-weight: 700;
          color: var(--color-olive);
          user-select: none;
          margin-top: 1px;
        }

        .notice-text strong {
          color: var(--color-ink);
        }
      `}</style>
    </div>
  );
}
