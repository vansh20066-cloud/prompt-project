import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProgressiveHints } from '../../client/src/features/review/ProgressiveHints.jsx';
import { FindingCard } from '../../client/src/features/review/FindingCard.jsx';
import { TestSuggestions } from '../../client/src/features/review/TestSuggestions.jsx';
import { EmptyState } from '../../client/src/features/review/EmptyState.jsx';

describe('C4 Client Review UI Components', () => {
  describe('ProgressiveHints', () => {
    const sampleHints = [
      'Think about zero-based array indexing.',
      'Inspect the return statement in line 2.',
      'Trace with an array of two items like [10, 20].'
    ];

    it('reveals hints progressively one by one on user interaction', () => {
      render(<ProgressiveHints hints={sampleHints} />);

      // Initially no hint cards are visible
      expect(screen.queryByText(sampleHints[0])).toBeNull();
      expect(screen.queryByText(sampleHints[1])).toBeNull();
      expect(screen.queryByText(sampleHints[2])).toBeNull();

      // Button offers to reveal hint 1
      const button = screen.getByRole('button', { name: /reveal hint 1/i });
      expect(button).toBeDefined();

      // Click 1: Reveal Hint 1
      fireEvent.click(button);
      expect(screen.getByText(sampleHints[0])).toBeDefined();
      expect(screen.queryByText(sampleHints[1])).toBeNull();
      expect(screen.getByText(/1 of 3 revealed/i)).toBeDefined();

      // Click 2: Reveal Hint 2
      const button2 = screen.getByRole('button', { name: /reveal hint 2/i });
      fireEvent.click(button2);
      expect(screen.getByText(sampleHints[0])).toBeDefined();
      expect(screen.getByText(sampleHints[1])).toBeDefined();
      expect(screen.queryByText(sampleHints[2])).toBeNull();
      expect(screen.getByText(/2 of 3 revealed/i)).toBeDefined();

      // Click 3: Reveal Hint 3
      const button3 = screen.getByRole('button', { name: /reveal hint 3/i });
      fireEvent.click(button3);
      expect(screen.getByText(sampleHints[0])).toBeDefined();
      expect(screen.getByText(sampleHints[1])).toBeDefined();
      expect(screen.getByText(sampleHints[2])).toBeDefined();
      expect(screen.getByText(/3 of 3 revealed/i)).toBeDefined();

      // Now all 3 hints are revealed; button should disappear
      expect(screen.queryByRole('button', { name: /reveal hint/i })).toBeNull();
    });
  });

  describe('FindingCard', () => {
    const sampleFinding = {
      id: 'f1',
      category: 'logic',
      severity: 'medium',
      title: 'Possible off-by-one array index',
      lineStart: 2,
      lineEnd: 2,
      explanation: 'Array indexes start at zero in JavaScript.',
      hints: ['Hint 1', 'Hint 2', 'Hint 3']
    };

    it('renders finding metadata, badges, and line link', () => {
      const handleSelectLine = vi.fn();
      render(<FindingCard finding={sampleFinding} onSelectLine={handleSelectLine} />);

      expect(screen.getByText('Possible off-by-one array index')).toBeDefined();
      expect(screen.getByText('Array indexes start at zero in JavaScript.')).toBeDefined();
      expect(screen.getByText('Logic Flaw')).toBeDefined();
      expect(screen.getByText('Medium Severity')).toBeDefined();

      // Click line indicator
      const lineBtn = screen.getByRole('button', { name: /jump to line 2/i });
      fireEvent.click(lineBtn);
      expect(handleSelectLine).toHaveBeenCalledWith(2);

      // Feedback buttons
      const yesBtn = screen.getByRole('button', { name: /mark finding as helpful/i });
      fireEvent.click(yesBtn);
      expect(screen.getByText(/thank you for your feedback/i)).toBeDefined();
    });
  });

  describe('TestSuggestions', () => {
    const sampleTests = [
      {
        kind: 'normal',
        input: 'first([1, 2])',
        expectedBehavior: 'Returns 1',
        rationale: 'Distinguishes first and second element',
        status: 'suggested_not_run'
      }
    ];

    it('prominently displays suggested_not_run status and details', () => {
      render(<TestSuggestions tests={sampleTests} />);

      expect(screen.getByText('suggested_not_run')).toBeDefined();
      expect(screen.getByText('first([1, 2])')).toBeDefined();
      expect(screen.getByText('Returns 1')).toBeDefined();
      expect(screen.getByText('Distinguishes first and second element')).toBeDefined();
      expect(screen.getByRole('button', { name: /copy test input/i })).toBeDefined();
    });
  });

  describe('EmptyState', () => {
    it('renders editorial welcome copy and debugging principles', () => {
      render(<EmptyState />);

      expect(screen.getByText('Paste a program to start a review')).toBeDefined();
      expect(screen.getByText(/no full solutions/i)).toBeDefined();
      expect(screen.getByText(/progressive hints/i)).toBeDefined();
    });
  });
});
