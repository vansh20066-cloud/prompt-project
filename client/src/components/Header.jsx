import React from 'react';

export function Header({ isMockMode, onClear, hasContent }) {
  return (
    <header className="c4-header">
      <div className="header-brand">
        <div className="logo-badge">C4</div>
        <div className="brand-text">
          <h1 className="brand-title">Code Review Assistant</h1>
          <span className="brand-subtitle">For beginner programmers</span>
        </div>
      </div>

      <div className="header-actions">
        <div
          className={`mode-indicator ${isMockMode ? 'mode-mock' : 'mode-live'}`}
          title={isMockMode ? 'Running in offline pedagogical mock mode (no API key required)' : 'Connected to live AI provider'}
        >
          <span className="mode-dot" aria-hidden="true"></span>
          <span className="mode-label">{isMockMode ? 'Mock Mode (Offline Demo)' : 'Live AI Provider'}</span>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="btn-clear"
          disabled={!hasContent}
          title="Clear editor and review results"
          aria-label="Clear workspace"
        >
          Clear Workspace
        </button>
      </div>

      <style>{`
        .c4-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 24px;
          background-color: var(--color-surface);
          border-bottom: 1px solid var(--color-border);
          min-height: 56px;
        }

        .header-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-badge {
          font-family: var(--font-mono);
          font-weight: 700;
          font-size: 1.15rem;
          background-color: var(--color-ink);
          color: var(--color-canvas);
          padding: 4px 8px;
          border-radius: var(--radius-sm);
          letter-spacing: -0.02em;
          line-height: 1;
        }

        .brand-text {
          display: flex;
          flex-direction: column;
        }

        .brand-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--color-ink);
          line-height: 1.2;
          letter-spacing: -0.01em;
        }

        .brand-subtitle {
          font-size: 0.75rem;
          color: var(--color-ink-muted);
          line-height: 1.2;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .mode-indicator {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 600;
          border: 1px solid transparent;
        }

        .mode-mock {
          background-color: #EBF5FB;
          color: #21618C;
          border-color: #AED6F1;
        }

        .mode-live {
          background-color: #EAFAF1;
          color: #196F3D;
          border-color: #A9DFBF;
        }

        .mode-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background-color: currentColor;
        }

        .btn-clear {
          font-size: 0.8rem;
          font-weight: 600;
          padding: 6px 12px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          background-color: var(--color-surface);
          color: var(--color-ink-muted);
          transition: all var(--transition-fast);
        }

        .btn-clear:hover:not(:disabled) {
          color: var(--color-syntax);
          border-color: var(--color-syntax-border);
          background-color: var(--color-syntax-bg);
        }

        @media (max-width: 640px) {
          .c4-header {
            padding: 10px 16px;
          }
          .brand-subtitle {
            display: none;
          }
          .mode-label {
            display: none;
          }
          .mode-indicator {
            padding: 6px;
          }
        }
      `}</style>
    </header>
  );
}
