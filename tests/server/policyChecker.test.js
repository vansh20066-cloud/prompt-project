import { describe, it, expect } from 'vitest';
import { checkAndSanitizePolicy } from '../../server/src/services/policyChecker.js';

describe('C4 Pedagogical Safety Policy Checker', () => {
  const dummyCode = 'function test() {\n  return 1;\n}';

  it('detects and rejects markdown code fences in output', () => {
    const rawWithCodeFence = {
      summary: 'Here is the fix: ```javascript return 0; ```',
      findings: [],
      tests: [],
      limitations: ['Code was inspected, not executed.']
    };

    const result = checkAndSanitizePolicy(rawWithCodeFence, dummyCode);
    expect(result.isValid).toBe(false);
    expect(result.violations.some(v => v.includes('prohibited solution'))).toBe(true);
  });

  it('detects and rejects unified diff headers', () => {
    const rawWithDiff = {
      summary: '--- a/test.js\n+++ b/test.js\n@@ -1,2 +1,2 @@\n- return 1;\n+ return 0;',
      findings: [],
      tests: [],
      limitations: []
    };

    const result = checkAndSanitizePolicy(rawWithDiff, dummyCode);
    expect(result.isValid).toBe(false);
    expect(result.violations.some(v => v.includes('prohibited solution'))).toBe(true);
  });

  it('detects and rejects explicit full solution language', () => {
    const rawWithSolution = {
      summary: 'Here is the complete code for your assignment.',
      findings: [],
      tests: [],
      limitations: []
    };

    const result = checkAndSanitizePolicy(rawWithSolution, dummyCode);
    expect(result.isValid).toBe(false);
    expect(result.violations.some(v => v.includes('prohibited solution'))).toBe(true);
  });

  it('sanitizes out-of-bounds line numbers against submitted code line count', () => {
    const rawWithBadLines = {
      summary: 'Check the bounds.',
      findings: [
        {
          id: 'f1',
          category: 'logic',
          severity: 'medium',
          title: 'Out of bounds line test',
          lineStart: 99, // dummyCode has only 3 lines!
          lineEnd: 100,
          explanation: 'Testing invalid lines',
          hints: ['Hint 1', 'Hint 2', 'Hint 3']
        }
      ],
      tests: [],
      limitations: []
    };

    const result = checkAndSanitizePolicy(rawWithBadLines, dummyCode);
    expect(result.isValid).toBe(true);
    expect(result.sanitized.findings[0].lineStart).toBeNull();
    expect(result.sanitized.findings[0].lineEnd).toBeNull();
  });

  it('enforces status = suggested_not_run on all suggested tests', () => {
    const rawWithFakeExecution = {
      summary: 'Inspection notes.',
      findings: [],
      tests: [
        {
          kind: 'normal',
          input: 'test()',
          expectedBehavior: 'Returns 1',
          rationale: 'Checks return',
          status: 'executed_passed' // Attempt to claim execution!
        }
      ],
      limitations: []
    };

    const result = checkAndSanitizePolicy(rawWithFakeExecution, dummyCode);
    expect(result.isValid).toBe(true);
    expect(result.sanitized.tests[0].status).toBe('suggested_not_run');
  });

  it('automatically adds inspection limitation if missing', () => {
    const rawWithoutLimitation = {
      summary: 'Summary without limitation.',
      findings: [],
      tests: [],
      limitations: []
    };

    const result = checkAndSanitizePolicy(rawWithoutLimitation, dummyCode);
    expect(result.isValid).toBe(true);
    expect(result.sanitized.limitations).toContain('Code was inspected, not executed.');
  });
});
