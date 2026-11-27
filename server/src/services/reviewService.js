import { nanoid } from 'nanoid';
import { generateReviewWithProvider } from './llmAdapter.js';
import { ReviewResponseSchema } from '../../../shared/reviewSchema.js';

/**
 * Handles end-to-end review orchestration for a student submission.
 * Enforces review IDs, finding IDs, line range validity, test status integrity, and schema compliance.
 */
export async function createCodeReview({ language, code, taskContext }) {
  const result = await generateReviewWithProvider({ language, code, taskContext });

  const totalLines = code.split('\n').length;

  // Ensure top-level reviewId
  const reviewId = result.reviewId || `rev-${nanoid(10)}`;

  // Ensure each finding has a valid id, safe line range, and exactly 3 hints
  const findings = (result.findings || []).slice(0, 8).map((f, idx) => {
    let lineStart = typeof f.lineStart === 'number' ? f.lineStart : null;
    let lineEnd = typeof f.lineEnd === 'number' ? f.lineEnd : null;

    if (lineStart !== null && (lineStart < 1 || lineStart > totalLines)) {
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
      ...f,
      id: f.id || `f${idx + 1}`,
      lineStart,
      lineEnd,
      hints: (f.hints || []).slice(0, 3)
    };
  });

  // Ensure each test has status 'suggested_not_run' strictly enforced server-side
  const tests = (result.tests || []).slice(0, 4).map((t) => ({
    ...t,
    status: 'suggested_not_run'
  }));

  // Ensure limitations array exists and contains truthful disclosure
  const defaultLimitation = 'Code was inspected, not executed.';
  let limitations = Array.isArray(result.limitations) ? [...result.limitations] : [];
  if (!limitations.some((l) => l.toLowerCase().includes('not executed') || l.toLowerCase().includes('inspected'))) {
    limitations.unshift(defaultLimitation);
  }

  const finalPayload = {
    reviewId,
    summary: result.summary,
    findings,
    tests,
    clarification: result.clarification || null,
    limitations
  };

  // Validate strictly with Zod schema
  return ReviewResponseSchema.parse(finalPayload);
}
