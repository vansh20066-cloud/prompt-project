import React, { useMemo, useState, useRef, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { EditorView } from '@codemirror/view';
import { SAMPLE_PROGRAMS } from '../../lib/samplePrograms.js';

const MAX_CODE_CHARS = 12000;

export function CodeEditor({
  code,
  onChange,
  language,
  onLanguageChange,
  onSubmitReview,
  onCancelReview,
  isLoading,
  highlightLine = null
}) {
  const [accessibleFallback, setAccessibleFallback] = useState(false);
  const editorRef = useRef(null);

  // Determine language extension
  const extensions = useMemo(() => {
    const list = [EditorView.lineWrapping];
    switch (language) {
      case 'python':
        list.push(python());
        break;
      case 'c':
      case 'cpp':
        list.push(cpp());
        break;
      case 'java':
        list.push(java());
        break;
      case 'javascript':
      default:
        list.push(javascript({ jsx: true }));
        break;
    }
    return list;
  }, [language]);

  // Jump / highlight line when requested
  useEffect(() => {
    if (highlightLine && editorRef.current?.view) {
      const view = editorRef.current.view;
      try {
        const line = view.state.doc.line(Math.min(highlightLine, view.state.doc.lines));
        view.dispatch({
          selection: { anchor: line.from, head: line.to },
          scrollIntoView: true
        });
        view.focus();
      } catch (e) {
        // Line out of range or unmounted
      }
    }
  }, [highlightLine]);

  const charCount = code.length;
  const isOverLimit = charCount > MAX_CODE_CHARS;
  const isCloseToLimit = charCount > 10000;
  const isEmptyOrWhitespace = code.trim().length === 0;

  const handleSampleSelect = (e) => {
    const sampleId = e.target.value;
    if (!sampleId) return;
    const sample = SAMPLE_PROGRAMS.find((s) => s.id === sampleId);
    if (sample) {
      onLanguageChange(sample.language);
      onChange(sample.code);
    }
    e.target.value = '';
  };

  return (
    <div className="code-editor-component">
      <div className="editor-top-bar">
        <div className="editor-starters">
          <label htmlFor="sample-starter-select" className="utility-label">
            Sample Starter:
          </label>
          <select
            id="sample-starter-select"
            onChange={handleSampleSelect}
            defaultValue=""
            className="sample-select"
            disabled={isLoading}
          >
            <option value="" disabled>Load beginner example...</option>
            {SAMPLE_PROGRAMS.map((sample) => (
              <option key={sample.id} value={sample.id}>
                {sample.label}
              </option>
            ))}
          </select>
        </div>

        <div className="editor-controls-right">
          <button
            type="button"
            className="btn-text-subtle"
            onClick={() => setAccessibleFallback(!accessibleFallback)}
            title="Toggle plain textarea editor for screen reader accessibility"
          >
            {accessibleFallback ? 'Use Rich Editor' : 'Plain Textarea Mode'}
          </button>
        </div>
      </div>

      <div className="editor-canvas" role="region" aria-label="Code Editor">
        {accessibleFallback ? (
          <textarea
            id="code-plain-textarea"
            className="accessible-textarea"
            value={code}
            onChange={(e) => onChange(e.target.value)}
            disabled={isLoading}
            placeholder="Paste your program code here..."
            aria-label="Code input"
            rows={18}
          />
        ) : (
          <CodeMirror
            ref={editorRef}
            value={code}
            height="100%"
            minHeight="350px"
            extensions={extensions}
            onChange={(val) => onChange(val)}
            readOnly={isLoading}
            placeholder="// Paste or write your program code here...&#10;function calculate() {&#10;  // Your code&#10;}"
            basicSetup={{
              lineNumbers: true,
              highlightActiveLineGutter: true,
              highlightSpecialChars: true,
              history: true,
              foldGutter: false,
              drawSelection: true,
              dropCursor: true,
              allowMultipleSelections: false,
              indentOnInput: true,
              syntaxHighlighting: true,
              bracketMatching: true,
              closeBrackets: true,
              autocompletion: false,
              rectangularSelection: false,
              crosshairCursor: false,
              highlightActiveLine: true,
              highlightSelectionMatches: true,
              closeBracketsKeymap: true,
              defaultKeymap: true,
              searchKeymap: true,
              historyKeymap: true,
              foldKeymap: false,
              completionKeymap: false,
              lintKeymap: false
            }}
          />
        )}
      </div>

      <div className="editor-bottom-bar">
        <div className="editor-stats">
          <span className={`char-counter ${isOverLimit ? 'limit-exceeded' : isCloseToLimit ? 'limit-warning' : ''}`}>
            {charCount.toLocaleString()} / {MAX_CODE_CHARS.toLocaleString()} characters
          </span>
          {isOverLimit && (
            <span className="limit-error-msg">Code exceeds maximum permitted limit</span>
          )}
        </div>

        <div className="editor-action-group">
          {isLoading ? (
            <button
              type="button"
              className="btn-cancel-review"
              onClick={onCancelReview}
              aria-label="Cancel in-progress code review"
            >
              Cancel Request
            </button>
          ) : null}

          <button
            type="button"
            className="btn-submit-review"
            onClick={onSubmitReview}
            disabled={isEmptyOrWhitespace || isOverLimit || isLoading}
            aria-label="Request code review"
          >
            {isLoading ? (
              <span className="loading-content">
                <span className="spinner" aria-hidden="true"></span>
                <span>Reviewing Code...</span>
              </span>
            ) : (
              <span>Request Review</span>
            )}
          </button>
        </div>
      </div>

      <style>{`
        .code-editor-component {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-height: 0;
          background-color: var(--color-surface);
        }

        .editor-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 16px;
          border-bottom: 1px solid var(--color-border-subtle);
          background-color: var(--color-surface);
        }

        .editor-starters {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .sample-select {
          padding: 4px 8px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          font-size: 0.78rem;
          background-color: var(--color-surface);
          color: var(--color-ink);
          cursor: pointer;
        }

        .editor-controls-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .btn-text-subtle {
          font-size: 0.75rem;
          color: var(--color-ink-muted);
          text-decoration: underline;
          padding: 2px 4px;
        }

        .btn-text-subtle:hover {
          color: var(--color-ink);
        }

        .editor-canvas {
          flex: 1;
          min-height: 400px;
          position: relative;
          display: flex;
          flex-direction: column;
          background-color: #FAFAFA;
        }

        .editor-canvas .cm-editor {
          height: 100%;
          min-height: 400px;
          font-family: var(--font-mono);
          font-size: 13.5px;
          line-height: 1.6;
        }

        .editor-canvas .cm-scroller {
          overflow: auto;
          font-family: var(--font-mono);
        }

        .editor-canvas .cm-focused {
          outline: none;
        }

        .accessible-textarea {
          width: 100%;
          height: 100%;
          min-height: 400px;
          padding: 16px;
          border: none;
          font-family: var(--font-mono);
          font-size: 13.5px;
          line-height: 1.6;
          background-color: #FAFAFA;
          color: var(--color-ink);
          resize: none;
        }

        .editor-bottom-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          border-top: 1px solid var(--color-border);
          background-color: var(--color-surface);
        }

        .editor-stats {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .char-counter {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: var(--color-ink-faint);
        }

        .limit-warning {
          color: var(--color-logic);
          font-weight: 600;
        }

        .limit-exceeded {
          color: var(--color-syntax);
          font-weight: 700;
        }

        .limit-error-msg {
          font-size: 0.75rem;
          color: var(--color-syntax);
          font-weight: 600;
        }

        .editor-action-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .btn-cancel-review {
          padding: 8px 14px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--color-ink-muted);
          background-color: var(--color-surface);
        }

        .btn-cancel-review:hover {
          background-color: var(--color-canvas);
          color: var(--color-ink);
        }

        .btn-submit-review {
          padding: 9px 20px;
          background-color: var(--color-olive);
          color: #ffffff;
          border-radius: var(--radius-sm);
          font-size: 0.88rem;
          font-weight: 600;
          letter-spacing: 0.01em;
          box-shadow: var(--shadow-sm);
        }

        .btn-submit-review:hover:not(:disabled) {
          background-color: var(--color-olive-dark);
        }

        .loading-content {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: #ffffff;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
