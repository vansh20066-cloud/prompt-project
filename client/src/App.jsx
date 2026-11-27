import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header.jsx';
import { PrivacyNotice } from './components/PrivacyNotice.jsx';
import { ConfirmModal } from './components/ConfirmModal.jsx';
import { CodeEditor } from './features/editor/CodeEditor.jsx';
import { LanguageSelector } from './features/editor/LanguageSelector.jsx';
import { TaskContextInput } from './features/editor/TaskContextInput.jsx';
import { ReviewPanel } from './features/review/ReviewPanel.jsx';
import { requestReview, checkServerHealth } from './lib/apiClient.js';

const DRAFT_STORAGE_KEY = 'c4_session_draft_v1';

export function App() {
  // Load initial session draft if available
  const initialDraft = (() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      language: 'javascript',
      code: '',
      taskContext: ''
    };
  })();

  const [language, setLanguage] = useState(initialDraft.language || 'javascript');
  const [code, setCode] = useState(initialDraft.code || '');
  const [taskContext, setTaskContext] = useState(initialDraft.taskContext || '');

  const [currentReview, setCurrentReview] = useState(null);
  const [lastReviewedCode, setLastReviewedCode] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isMockMode, setIsMockMode] = useState(true);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [highlightLine, setHighlightLine] = useState(null);
  const [announcement, setAnnouncement] = useState('');

  const abortControllerRef = useRef(null);
  const reviewColumnRef = useRef(null);

  // Sync draft to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ language, code, taskContext })
      );
    } catch {}
  }, [language, code, taskContext]);

  // Check backend server health and mode on mount
  useEffect(() => {
    checkServerHealth().then((info) => {
      if (info && info.status === 'ok') {
        setIsMockMode(Boolean(info.mockMode));
      }
    });
  }, []);

  // Determine if existing review is outdated due to code changes
  const isOutdated = Boolean(
    currentReview &&
    lastReviewedCode !== null &&
    code.trim() !== lastReviewedCode.trim()
  );

  // Submit code for review
  const handleSubmitReview = async () => {
    if (!code || code.trim().length === 0 || isLoading) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);
    setAnnouncement('Submitting code for review...');

    try {
      const reviewData = await requestReview(
        { language, code, taskContext },
        controller.signal
      );

      setCurrentReview(reviewData);
      setLastReviewedCode(code);
      setIsLoading(false);
      setAnnouncement(
        `Review completed with ${reviewData.findings?.length || 0} findings. ${reviewData.summary}`
      );

      // On mobile viewports, scroll review pane into view
      if (window.innerWidth <= 900 && reviewColumnRef.current) {
        reviewColumnRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err) {
      if (err.code !== 'CANCELLED') {
        setError(err);
        setAnnouncement(`Review failed: ${err.message}`);
      }
      setIsLoading(false);
    }
  };

  // Cancel in-flight review
  const handleCancelReview = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setAnnouncement('Review request was cancelled.');
  };

  // Clear workspace
  const handleConfirmClear = () => {
    setCode('');
    setTaskContext('');
    setCurrentReview(null);
    setLastReviewedCode(null);
    setError(null);
    setIsClearModalOpen(false);
    try {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {}
    setAnnouncement('Workspace cleared.');
  };

  const handleSelectLine = (line) => {
    setHighlightLine(line);
    // Reset after trigger so subsequent clicks to same line re-trigger
    setTimeout(() => setHighlightLine(null), 300);
  };

  const hasContent = Boolean(code.trim().length > 0 || taskContext.trim().length > 0 || currentReview);

  return (
    <div className="app-container">
      {/* Screen Reader Live Announcements */}
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      {/* Header */}
      <Header
        isMockMode={isMockMode}
        onClear={() => {
          if (hasContent) {
            setIsClearModalOpen(true);
          } else {
            handleConfirmClear();
          }
        }}
        hasContent={hasContent}
      />

      {/* Privacy Notice Banner */}
      <PrivacyNotice />

      {/* Main Two-Column Workspace */}
      <main className="workspace-layout">
        {/* Left Column: Code Input & Editor */}
        <section className="editor-column" aria-label="Editor Column">
          {/* Editor Language & Context Header */}
          <div className="editor-config-bar">
            <LanguageSelector
              value={language}
              onChange={setLanguage}
              disabled={isLoading}
            />
          </div>

          {/* Optional Task Context Input */}
          <TaskContextInput
            value={taskContext}
            onChange={setTaskContext}
            disabled={isLoading}
          />

          {/* CodeMirror 6 Editor */}
          <CodeEditor
            code={code}
            onChange={setCode}
            language={language}
            onLanguageChange={setLanguage}
            onSubmitReview={handleSubmitReview}
            onCancelReview={handleCancelReview}
            isLoading={isLoading}
            highlightLine={highlightLine}
          />
        </section>

        {/* Right Column: Review Results */}
        <section ref={reviewColumnRef} className="review-column" aria-label="Review Column">
          <ReviewPanel
            review={currentReview}
            isLoading={isLoading}
            isOutdated={isOutdated}
            error={error}
            onRetry={handleSubmitReview}
            onCancel={handleCancelReview}
            onSelectLine={handleSelectLine}
          />
        </section>
      </main>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={isClearModalOpen}
        title="Clear Workspace?"
        message="This will clear your editor code, task context, and current review results. This action cannot be undone."
        confirmText="Clear Everything"
        cancelText="Keep Working"
        onConfirm={handleConfirmClear}
        onCancel={() => setIsClearModalOpen(false)}
      />

      <style>{`
        .editor-config-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 16px;
          border-bottom: 1px solid var(--color-border-subtle);
          background-color: var(--color-surface);
        }
      `}</style>
    </div>
  );
}
