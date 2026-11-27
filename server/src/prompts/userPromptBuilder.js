/**
 * Builds user prompt by encapsulating untrusted student code and task context
 * in structured JSON to mitigate prompt injection.
 */
export function buildUserPrompt({ language, code, taskContext }) {
  const payload = {
    language,
    taskContext: taskContext || null,
    code
  };

  return `Please review the following student code submission according to your tutoring instructions.
Return strictly valid JSON conforming to the C4 schema.
Do NOT execute code. Do NOT output replacement solutions.

STUDENT_SUBMISSION_DATA:
${JSON.stringify(payload, null, 2)}`;
}
