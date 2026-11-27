import { nanoid } from 'nanoid';
import { C4_SYSTEM_PROMPT, FEW_SHOT_EXAMPLES } from '../prompts/systemPrompt.js';
import { buildUserPrompt } from '../prompts/userPromptBuilder.js';
import { checkAndSanitizePolicy } from './policyChecker.js';
import { generateMockReview } from './mockReviews.js';
import { ReviewResponseSchema } from '../../../shared/reviewSchema.js';

export class LlmAdapter {
  constructor(config = {}) {
    this.mockMode = config.mockMode ?? (process.env.MOCK_MODE === 'true' || !process.env.LLM_API_KEY);
    this.provider = config.provider || process.env.LLM_PROVIDER || (this.mockMode ? 'mock' : 'gemini');
    this.apiKey = config.apiKey || process.env.LLM_API_KEY || '';
    this.model = config.model || process.env.LLM_MODEL || (this.provider === 'gemini' ? 'gemini-1.5-flash' : 'gpt-4o-mini');
    this.baseUrl = config.baseUrl || process.env.LLM_BASE_URL || '';
    this.timeoutMs = parseInt(config.timeoutMs || process.env.SERVER_TIMEOUT_MS || '30000', 10);
  }

  isMockMode() {
    return this.mockMode;
  }

  getProviderInfo() {
    return {
      provider: this.provider,
      model: this.mockMode ? 'mock-pedagogical-engine' : this.model,
      isMock: this.mockMode
    };
  }

  async generateReview({ language, code, taskContext }) {
    if (this.mockMode) {
      const mockResult = generateMockReview({ language, code, taskContext });
      const policyCheck = checkAndSanitizePolicy(mockResult, code);
      if (!policyCheck.isValid) {
        throw new Error('Mock review violated internal safety policy');
      }
      return policyCheck.sanitized;
    }

    // Attempt 1 with primary LLM call
    let responseText = await this._callProvider({ language, code, taskContext });
    let parsed = this._tryParseJson(responseText);

    // Validate schema & policy
    let policyResult = parsed ? checkAndSanitizePolicy(parsed, code) : { isValid: false, violations: ['Invalid JSON format'] };
    let schemaValidation = policyResult.isValid && policyResult.sanitized ? ReviewResponseSchema.safeParse(policyResult.sanitized) : null;

    if (!schemaValidation || !schemaValidation.success) {
      // Retry once with error feedback
      const feedback = [
        ...(policyResult.violations || []),
        ...(schemaValidation?.error?.errors?.map((e) => `${e.path.join('.')}: ${e.message}`) || [])
      ].join('; ');

      responseText = await this._callProvider({
        language,
        code,
        taskContext,
        retryFeedback: `Your previous response was rejected due to: ${feedback}. Remember: Return ONLY pure JSON matching the schema, exactly 3 hints per finding, no markdown fences, no solution code.`
      });

      parsed = this._tryParseJson(responseText);
      policyResult = parsed ? checkAndSanitizePolicy(parsed, code) : { isValid: false, violations: ['Invalid JSON format on retry'] };
      schemaValidation = policyResult.isValid && policyResult.sanitized ? ReviewResponseSchema.safeParse(policyResult.sanitized) : null;

      if (!schemaValidation || !schemaValidation.success) {
        const err = new Error('Model produced unsafe or invalid response after retry');
        err.code = 'INVALID_MODEL_OUTPUT';
        throw err;
      }
    }

    return schemaValidation.data;
  }

  _tryParseJson(text) {
    if (!text || typeof text !== 'string') return null;
    let clean = text.trim();
    // Strip markdown code fences if wrapped despite instructions
    if (clean.startsWith('```json')) {
      clean = clean.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
    } else if (clean.startsWith('```')) {
      clean = clean.replace(/^```\s*/, '').replace(/```\s*$/, '');
    }
    clean = clean.trim();

    try {
      return JSON.parse(clean);
    } catch {
      return null;
    }
  }

  async _callProvider({ language, code, taskContext, retryFeedback }) {
    if (this.provider === 'gemini') {
      return this._callGemini({ language, code, taskContext, retryFeedback });
    } else {
      return this._callOpenAiCompatible({ language, code, taskContext, retryFeedback });
    }
  }

  async _callGemini({ language, code, taskContext, retryFeedback }) {
    const endpoint = this.baseUrl
      ? `${this.baseUrl}/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`
      : `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    const userContent = buildUserPrompt({ language, code, taskContext });
    const contents = [
      ...FEW_SHOT_EXAMPLES.map((ex) => ({
        role: ex.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: ex.content }]
      })),
      {
        role: 'user',
        parts: [{ text: retryFeedback ? `${userContent}\n\nIMPORTANT CORRECTION: ${retryFeedback}` : userContent }]
      }
    ];

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: C4_SYSTEM_PROMPT }]
          },
          contents,
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json'
          }
        }),
        signal: controller.signal
      });

      clearTimeout(timer);

      if (!response.ok) {
        const err = new Error(`LLM provider returned HTTP ${response.status}`);
        err.code = response.status === 429 ? 'RATE_LIMITED' : 'PROVIDER_ERROR';
        throw err;
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        const err = new Error('Empty response from model');
        err.code = 'INVALID_MODEL_OUTPUT';
        throw err;
      }
      return text;
    } catch (error) {
      clearTimeout(timer);
      if (error.name === 'AbortError') {
        const err = new Error('Review request timed out after 30 seconds');
        err.code = 'TIMEOUT';
        throw err;
      }
      throw error;
    }
  }

  async _callOpenAiCompatible({ language, code, taskContext, retryFeedback }) {
    const endpoint = this.baseUrl
      ? `${this.baseUrl}/chat/completions`
      : 'https://api.openai.com/v1/chat/completions';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    const userContent = buildUserPrompt({ language, code, taskContext });
    const messages = [
      { role: 'system', content: C4_SYSTEM_PROMPT },
      ...FEW_SHOT_EXAMPLES,
      {
        role: 'user',
        content: retryFeedback ? `${userContent}\n\nIMPORTANT CORRECTION: ${retryFeedback}` : userContent
      }
    ];

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: 0.1,
          response_format: { type: 'json_object' }
        }),
        signal: controller.signal
      });

      clearTimeout(timer);

      if (!response.ok) {
        const err = new Error(`LLM provider returned HTTP ${response.status}`);
        err.code = response.status === 429 ? 'RATE_LIMITED' : 'PROVIDER_ERROR';
        throw err;
      }

      const data = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (!text) {
        const err = new Error('Empty response from model');
        err.code = 'INVALID_MODEL_OUTPUT';
        throw err;
      }
      return text;
    } catch (error) {
      clearTimeout(timer);
      if (error.name === 'AbortError') {
        const err = new Error('Review request timed out after 30 seconds');
        err.code = 'TIMEOUT';
        throw err;
      }
      throw error;
    }
  }
}

export const defaultLlmAdapter = new LlmAdapter();

export async function generateReviewWithProvider({ language, code, taskContext }) {
  return defaultLlmAdapter.generateReview({ language, code, taskContext });
}
