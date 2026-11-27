const FORBIDDEN_PATTERNS = [
  /```/,                                   // Code fences
  /~~~/,                                   // Tilde code fences
  /^(---|\+\+\+)\s+[ab]\//m,              // Unified diff headers
  /@@\s+-\d+,\d+\s+\+\d+,\d+\s+@@/,       // Diff hunk headers
  /here is the (correct|corrected|complete|full) (code|solution|program|function|implementation)/i,
  /replace (your|this|the) (code|function|line|implementation) with/i,
  /copy and paste (the following|this)/i,
  /use this (code|implementation) instead/i,
  /the corrected version is/i,
  /fixed (version|code):/i
];

/**
 * Validates model output against C4 pedagogical safety policies.
 * Ensures no solution code leakage, valid line ranges, and strict schema compliance.
 *
 * @param {object} rawOutput Parsed JSON output from LLM or mock
 * @param {string} studentCode The original student code submitted
 * @returns {{ isValid: boolean, sanitized: object | null, violations: string[] }}
 */
export function checkAndSanitizePolicy(rawOutput, studentCode) {
  const violations = [];

  if (!rawOutput || typeof rawOutput !== 'object') {
    return { isValid: false, sanitized: null, violations: ['Output is not an object'] };
  }

  // Count lines in student code
  const totalLines = studentCode.split('\n').length;

  // Deep check for forbidden phrases or code fences in all text fields
  const serialized = JSON.stringify(rawOutput);
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(serialized)) {
      violations.push(`Output contains prohibited solution or code fence pattern: ${pattern.toString()}`);
    }
  }

  // Findings validation and sanitization
  const findings = Array.isArray(rawOutput.findings) ? rawOutput.findings : [];
  if (findings.length > 8) {
    violations.push(`Output contained ${findings.length} findings; maximum allowed is 8`);
  }

  const sanitizedFindings = findings.slice(0, 8).map((finding, idx) => {
    // Validate hints count
    const hints = Array.isArray(finding.hints) ? finding.hints : [];
    if (hints.length !== 3) {
      violations.push(`Finding "${finding.title || idx}" has ${hints.length} hints; exactly 3 are required`);
    }

    // Line number validation against submitted code
    let lineStart = typeof finding.lineStart === 'number' ? finding.lineStart : null;
    let lineEnd = typeof finding.lineEnd === 'number' ? finding.lineEnd : null;

    if (lineStart !== null && (lineStart < 1 || lineStart > totalLines)) {
      // Invalid line start - reset to null
      lineStart = null;
      lineEnd = null;
    }
    if (lineEnd !== null && (lineEnd < 1 || lineEnd > totalLines)) {
      lineEnd = null;
    }
    if (lineStart !== null && lineEnd !== null && lineStart > lineEnd) {
      lineStart = null;
      lineEnd = null;
    }

    return {
      ...finding,
      lineStart,
      lineEnd,
      hints: hints.slice(0, 3)
    };
  });

  // Tests validation and sanitization
  const tests = Array.isArray(rawOutput.tests) ? rawOutput.tests : [];
  if (tests.length > 4) {
    violations.push(`Output contained ${tests.length} tests; maximum allowed is 4`);
  }

  const sanitizedTests = tests.slice(0, 4).map((test) => ({
    ...test,
    // Strictly enforce server-side status
    status: 'suggested_not_run'
  }));

  // Limitations verification
  const defaultLimitation = 'Code was inspected, not executed.';
  let limitations = Array.isArray(rawOutput.limitations) ? [...rawOutput.limitations] : [];
  if (!limitations.some((l) => l.toLowerCase().includes('not executed') || l.toLowerCase().includes('inspected'))) {
    limitations.unshift(defaultLimitation);
  }

  const sanitized = {
    ...rawOutput,
    findings: sanitizedFindings,
    tests: sanitizedTests,
    limitations
  };

  const isFatal = violations.some((v) =>
    v.includes('prohibited solution') || v.includes('exactly 3 are required')
  );

  return {
    isValid: !isFatal,
    sanitized: isFatal ? null : sanitized,
    violations
  };
}
