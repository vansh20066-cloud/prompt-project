import { z } from 'zod';

export const SUPPORTED_LANGUAGES = ['javascript', 'python', 'c', 'cpp', 'java'];
export const FINDING_CATEGORIES = ['syntax', 'logic', 'runtime', 'style'];
export const FINDING_SEVERITIES = ['high', 'medium', 'low'];
export const TEST_KINDS = ['normal', 'boundary', 'invalid'];

// Request schema
export const ReviewRequestSchema = z.object({
  language: z.enum(SUPPORTED_LANGUAGES, {
    errorMap: () => ({ message: `Language must be one of: ${SUPPORTED_LANGUAGES.join(', ')}` })
  }),
  code: z.string({
    required_error: 'Code is required'
  })
    .max(12000, 'Code must not exceed 12,000 characters')
    .refine((val) => val.trim().length > 0, {
      message: 'Code cannot be empty or whitespace only'
    }),
  taskContext: z.string()
    .max(2000, 'Task context must not exceed 2,000 characters')
    .optional()
    .nullable()
    .transform((val) => (val && val.trim().length > 0 ? val.trim() : undefined))
}).strict();

// Single finding schema
export const FindingSchema = z.object({
  id: z.string().min(1).max(50),
  category: z.enum(FINDING_CATEGORIES),
  severity: z.enum(FINDING_SEVERITIES),
  title: z.string().min(3).max(120),
  lineStart: z.number().int().positive().nullable(),
  lineEnd: z.number().int().positive().nullable(),
  explanation: z.string().min(5).max(1000),
  hints: z.array(z.string().min(3).max(600)).length(3, 'Each finding must have exactly 3 progressive hints')
}).strict();

// Test suggestion schema
export const TestSuggestionSchema = z.object({
  kind: z.enum(TEST_KINDS),
  input: z.string().min(1).max(500),
  expectedBehavior: z.string().min(1).max(500),
  rationale: z.string().min(3).max(600),
  status: z.literal('suggested_not_run')
}).strict();

// Complete Review Response Schema
export const ReviewResponseSchema = z.object({
  reviewId: z.string().min(1).max(60),
  summary: z.string().min(5).max(1000),
  findings: z.array(FindingSchema).max(8, 'Maximum of 8 findings allowed'),
  tests: z.array(TestSuggestionSchema).max(4, 'Maximum of 4 test suggestions allowed'),
  clarification: z.string().max(1000).nullable(),
  limitations: z.array(z.string().min(3).max(300)).min(1)
}).strict();

// Standard API Error Schema
export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string()
  })
}).strict();
