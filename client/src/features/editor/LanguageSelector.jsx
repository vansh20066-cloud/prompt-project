import React from 'react';

export const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'c', label: 'C' },
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' }
];

export function LanguageSelector({ value, onChange, disabled }) {
  return (
    <div className="language-selector-wrapper">
      <label htmlFor="language-select" className="utility-label">Language</label>
      <select
        id="language-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="language-select"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.value} value={lang.value}>
            {lang.label}
          </option>
        ))}
      </select>

      <style>{`
        .language-selector-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .language-select {
          padding: 5px 10px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          background-color: var(--color-surface);
          color: var(--color-ink);
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
        }

        .language-select:hover:not(:disabled) {
          border-color: var(--color-border-focus);
        }
      `}</style>
    </div>
  );
}
