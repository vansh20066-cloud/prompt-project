import React from 'react';

export function ErrorState({ error, onRetry }) {
  const isRateLimited = error?.code === 'RATE_LIMITED' || error?.status === 429;
  const isTimeout = error?.code === 'TIMEOUT' || error?.status === 504;
  const isOversized = error?.code === 'REQUEST_TOO_LARGE' || error?.status === 413;
  const isInvalidInput = error?.code === 'INVALID_INPUT' || error?.status === 400;

  const getTitle = () => {
    if (isRateLimited) return 'Rate Limit Reached';
    if (isTimeout) return 'Review Request Timed Out';
    if (isOversized) return 'Submission Too Large';
    if (isInvalidInput) return 'Invalid Input';
    return 'Review Service Unavailable';
  };

  const getMessage = () => {
    if (error?.message) return error.message;
    if (isRateLimited) return 'Please wait a few moments before submitting again.';
    if (isTimeout) return 'The AI service took longer than 30 seconds to reply. Please try again.';
    return 'An unexpected error occurred while reviewing your code. Your submitted code has been preserved.';
  };

  return (
    <div className="error-state-card" role="alert" aria-live="assertive">
      <div className="error-header">
        <span className="error-badge-icon" aria-hidden="true">⚠️</span>
        <h2 className="error-title">{getTitle()}</h2>
      </div>

      <p className="error-message">{getMessage()}</p>

      <div className="error-footer">
        <span className="error-code">Code: {error?.code || 'UNKNOWN_ERROR'}</span>
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-retry-action">
            Retry Review
          </button>
        )}
      </div>

      <style>{`
        .error-state-card {
          margin: 24px;
          padding: 20px 24px;
          background-color: var(--color-syntax-bg);
          border: 1px solid var(--color-syntax-border);
          border-radius: var(--radius-md);
        }

        .error-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .error-badge-icon {
          font-size: 1.1rem;
        }

        .error-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-syntax);
        }

        .error-message {
          font-size: 0.88rem;
          color: var(--color-ink);
          line-height: 1.5;
          margin-bottom: 16px;
        }

        .error-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid rgba(169, 50, 38, 0.2);
          padding-top: 12px;
        }

        .error-code {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--color-syntax);
          font-weight: 600;
        }

        .btn-retry-action {
          padding: 6px 14px;
          background-color: var(--color-syntax);
          color: #ffffff;
          font-size: 0.82rem;
          font-weight: 600;
          border-radius: var(--radius-sm);
        }

        .btn-retry-action:hover {
          background-color: #922B21;
        }
      `}</style>
    </div>
  );
}
