import React, { useState } from 'react';

export function TestSuggestions({ tests = [] }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleCopy = (inputStr, idx) => {
    navigator.clipboard.writeText(inputStr);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!tests || tests.length === 0) return null;

  return (
    <section className="test-suggestions-section" aria-labelledby="tests-heading">
      <div className="tests-header">
        <h3 id="tests-heading" className="tests-title">
          Suggested Tests
        </h3>
        <span className="not-run-pill" title="These tests were formulated by inspection and were not executed">
          suggested_not_run
        </span>
      </div>

      <p className="tests-disclaimer">
        Try running these test cases locally in your own development environment to observe your code’s actual behavior:
      </p>

      <div className="tests-list">
        {tests.map((test, idx) => (
          <div key={idx} className="test-card">
            <div className="test-card-top">
              <span className={`test-kind-badge kind-${test.kind}`}>
                {test.kind} test
              </span>
              <button
                type="button"
                className="btn-copy-test"
                onClick={() => handleCopy(test.input, idx)}
                title="Copy test input to clipboard"
                aria-label={`Copy test input for case ${idx + 1}`}
              >
                {copiedIndex === idx ? '✓ Copied' : 'Copy Input'}
              </button>
            </div>

            <div className="test-row">
              <span className="test-label">Input / Setup:</span>
              <code className="test-code">{test.input}</code>
            </div>

            <div className="test-row">
              <span className="test-label">Expected Behavior:</span>
              <span className="test-value">{test.expectedBehavior}</span>
            </div>

            <div className="test-row">
              <span className="test-label">Rationale:</span>
              <span className="test-rationale">{test.rationale}</span>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .test-suggestions-section {
          margin-top: 24px;
        }

        .tests-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .tests-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-ink);
        }

        .not-run-pill {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
          background-color: var(--color-canvas);
          color: var(--color-ink-muted);
          border: 1px solid var(--color-border);
          text-transform: lowercase;
        }

        .tests-disclaimer {
          font-size: 0.8rem;
          color: var(--color-ink-muted);
          margin-bottom: 12px;
          line-height: 1.4;
        }

        .tests-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .test-card {
          padding: 12px 14px;
          background-color: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
        }

        .test-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .test-kind-badge {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          padding: 2px 6px;
          border-radius: var(--radius-sm);
          letter-spacing: 0.04em;
        }

        .kind-normal {
          background-color: #EBF5FB;
          color: #21618C;
        }

        .kind-boundary {
          background-color: #FEF9E7;
          color: #B85D19;
        }

        .kind-invalid {
          background-color: #FADBD8;
          color: #922B21;
        }

        .btn-copy-test {
          font-size: 0.72rem;
          font-weight: 600;
          padding: 3px 8px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          background-color: var(--color-surface);
          color: var(--color-ink-muted);
        }

        .btn-copy-test:hover {
          color: var(--color-ink);
          background-color: var(--color-canvas);
        }

        .test-row {
          display: flex;
          align-items: baseline;
          gap: 8px;
          font-size: 0.82rem;
          margin-top: 4px;
        }

        .test-label {
          font-weight: 600;
          color: var(--color-ink-muted);
          min-width: 125px;
          flex-shrink: 0;
          font-size: 0.76rem;
        }

        .test-code {
          font-family: var(--font-mono);
          background-color: var(--color-canvas);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--color-border-subtle);
          color: var(--color-ink);
          word-break: break-all;
        }

        .test-value {
          color: var(--color-ink);
        }

        .test-rationale {
          color: var(--color-ink-muted);
          font-style: italic;
        }
      `}</style>
    </section>
  );
}
