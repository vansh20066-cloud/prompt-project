import React, { useMemo } from 'react';
import { EmptyState } from './EmptyState.jsx';
import { LoadingState } from './LoadingState.jsx';
import { ErrorState } from './ErrorState.jsx';
import { FindingCard } from './FindingCard.jsx';
import { TestSuggestions } from './TestSuggestions.jsx';

export function ReviewPanel({
  review,
  isLoading,
  isOutdated,
  error,
  onRetry,
  onCancel,
  onSelectLine
}) {
  // Sort findings: high severity first, correctness (syntax/runtime/logic) before style
  const sortedFindings = useMemo(() => {
    if (!review?.findings) return [];

    const severityWeight = { high: 3, medium: 2, low: 1 };
    const categoryWeight = { syntax: 4, runtime: 3, logic: 2, style: 1 };

    return [...review.findings].sort((a, b) => {
      const sevDiff = (severityWeight[b.severity] || 0) - (severityWeight[a.severity] || 0);
      if (sevDiff !== 0) return sevDiff;
      return (categoryWeight[b.category] || 0) - (categoryWeight[a.category] || 0);
    });
  }, [review]);

  // Loading state
  if (isLoading && !review) {
    return <LoadingState onCancel={onCancel} />;
  }

  // Error state when no previous review exists
  if (error && !review) {
    return <ErrorState error={error} onRetry={onRetry} />;
  }

  // Empty state
  if (!review && !isLoading) {
    return <EmptyState />;
  }

  return (
    <div className="review-panel-container" role="region" aria-label="Code Review Results">
      {/* Loading banner if reviewing in background while preserving previous review */}
      {isLoading && (
        <div className="review-updating-banner" role="status" aria-live="polite">
          <span className="spinner-small" aria-hidden="true"></span>
          <span>Generating updated review...</span>
        </div>
      )}

      {/* Outdated / Stale warning banner if student changed code */}
      {isOutdated && !isLoading && (
        <div className="outdated-banner" role="status" aria-live="polite">
          <span className="outdated-icon" aria-hidden="true">✎</span>
          <div className="outdated-content">
            <strong>Review Outdated:</strong> Code was modified after this review was generated. Click "Request Review" to analyze your latest edits.
          </div>
        </div>
      )}

      {/* Error banner if a refresh attempt failed but old review is retained */}
      {error && (
        <div className="review-error-banner" role="alert">
          <span>Failed to refresh review: {error.message}</span>
          <button type="button" onClick={onRetry} className="btn-banner-retry">Retry</button>
        </div>
      )}

      {/* Review Summary Card */}
      <div className="review-summary-card">
        <div className="summary-header">
          <span className="utility-label">Review Summary</span>
          <span className="review-id-tag">ID: {review.reviewId}</span>
        </div>
        <p className="summary-text">{review.summary}</p>
      </div>

      {/* Clarification Callout if ambiguous */}
      {review.clarification && (
        <div className="clarification-callout" role="note">
          <div className="clarification-title">
            <span aria-hidden="true">❓</span>
            <strong>Clarification Needed:</strong>
          </div>
          <p className="clarification-text">{review.clarification}</p>
        </div>
      )}

      {/* Findings Section */}
      <section className="findings-section" aria-labelledby="findings-heading">
        <div className="findings-section-header">
          <h2 id="findings-heading" className="findings-heading">
            Findings ({sortedFindings.length})
          </h2>
          {sortedFindings.length > 0 && (
            <span className="findings-subtext">Prioritized by correctness severity</span>
          )}
        </div>

        {sortedFindings.length === 0 ? (
          <div className="no-findings-card">
            <div className="no-findings-icon" aria-hidden="true">✓</div>
            <h3 className="no-findings-title">No obvious issues identified from inspection</h3>
            <p className="no-findings-desc">
              Static inspection did not reveal obvious syntax or logic defects. Note that static analysis does not guarantee the program is completely correct for all inputs. Test the code locally using the suggested test cases below.
            </p>
          </div>
        ) : (
          <div className="findings-list">
            {sortedFindings.map((finding) => (
              <FindingCard
                key={finding.id}
                finding={finding}
                onSelectLine={onSelectLine}
              />
            ))}
          </div>
        )}
      </section>

      {/* Suggested Tests Section */}
      <TestSuggestions tests={review.tests} />

      {/* Truthful Limitations Disclosure */}
      {review.limitations && review.limitations.length > 0 && (
        <footer className="review-limitations-footer">
          <span className="utility-label">Review Limitations</span>
          <ul className="limitations-list">
            {review.limitations.map((lim, idx) => (
              <li key={idx}>{lim}</li>
            ))}
          </ul>
        </footer>
      )}

      <style>{`
        .review-panel-container {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .review-updating-banner {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          background-color: var(--color-surface);
          border: 1px solid var(--color-olive);
          border-radius: var(--radius-sm);
          font-size: 0.82rem;
          color: var(--color-olive-dark);
          font-weight: 600;
        }

        .spinner-small {
          width: 12px;
          height: 12px;
          border: 2px solid var(--color-border);
          border-top-color: var(--color-olive);
          border-radius: 50%;
          animation: c4-spin 0.8s linear infinite;
        }

        .outdated-banner {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px 14px;
          background-color: var(--color-logic-bg);
          border: 1px solid var(--color-logic-border);
          border-radius: var(--radius-sm);
          font-size: 0.82rem;
          color: #7D6608;
          line-height: 1.4;
        }

        .outdated-icon {
          font-size: 0.9rem;
          color: var(--color-logic);
        }

        .review-error-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 14px;
          background-color: var(--color-syntax-bg);
          border: 1px solid var(--color-syntax-border);
          border-radius: var(--radius-sm);
          font-size: 0.82rem;
          color: var(--color-syntax);
        }

        .btn-banner-retry {
          font-size: 0.75rem;
          font-weight: 700;
          text-decoration: underline;
          color: var(--color-syntax);
        }

        .review-summary-card {
          padding: 16px;
          background-color: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
        }

        .summary-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .review-id-tag {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          color: var(--color-ink-faint);
        }

        .summary-text {
          font-size: 0.95rem;
          color: var(--color-ink);
          line-height: 1.5;
          font-weight: 500;
        }

        .clarification-callout {
          padding: 12px 16px;
          background-color: #EBF5FB;
          border-left: 3px solid #2980B9;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          color: #1A5276;
        }

        .clarification-title {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 4px;
        }

        .clarification-text {
          line-height: 1.45;
        }

        .findings-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .findings-section-header {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
        }

        .findings-heading {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--color-ink);
        }

        .findings-subtext {
          font-size: 0.75rem;
          color: var(--color-ink-faint);
        }

        .findings-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .no-findings-card {
          padding: 24px;
          text-align: center;
          background-color: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
        }

        .no-findings-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background-color: #EAF2EC;
          color: var(--color-olive);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 10px auto;
          font-weight: 700;
        }

        .no-findings-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--color-ink);
          margin-bottom: 6px;
        }

        .no-findings-desc {
          font-size: 0.82rem;
          color: var(--color-ink-muted);
          line-height: 1.5;
          max-width: 480px;
          margin: 0 auto;
        }

        .review-limitations-footer {
          margin-top: 20px;
          padding-top: 14px;
          border-top: 1px solid var(--color-border);
        }

        .limitations-list {
          list-style: none;
          margin-top: 6px;
          font-size: 0.75rem;
          color: var(--color-ink-faint);
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .limitations-list li::before {
          content: "— ";
        }
      `}</style>
    </div>
  );
}
