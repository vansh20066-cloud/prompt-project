import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../server/src/app.js';

describe('C4 Review API Integration Tests', () => {
  const app = createApp();

  describe('GET /api/health', () => {
    it('returns service status and mock mode information', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.service).toContain('C4');
      expect(typeof res.body.mockMode).toBe('boolean');
    });
  });

  describe('POST /api/reviews', () => {
    it('successfully reviews a valid beginner program', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          language: 'javascript',
          code: 'function first(arr) { return arr[1]; }',
          taskContext: 'Return the first item of an array.'
        });

      expect(res.status).toBe(200);
      expect(res.body.reviewId).toBeDefined();
      expect(typeof res.body.summary).toBe('string');
      expect(Array.isArray(res.body.findings)).toBe(true);

      // Verify each finding has exactly 3 progressive hints
      for (const finding of res.body.findings) {
        expect(finding.hints).toHaveLength(3);
        expect(finding.category).toBeDefined();
        expect(finding.severity).toBeDefined();
      }

      // Verify all tests have status 'suggested_not_run'
      expect(Array.isArray(res.body.tests)).toBe(true);
      for (const test of res.body.tests) {
        expect(test.status).toBe('suggested_not_run');
      }

      // Verify limitations contains inspection disclosure
      expect(res.body.limitations.some(l => l.includes('not executed') || l.includes('inspected'))).toBe(true);
    });

    it('rejects empty or whitespace-only code with 400 INVALID_INPUT', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          language: 'javascript',
          code: '     \n\t   '
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_INPUT');
      expect(res.body.error.message).toContain('Code cannot be empty');
    });

    it('rejects unsupported languages with 400 INVALID_INPUT', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          language: 'ruby',
          code: 'puts "hello"'
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_INPUT');
      expect(res.body.error.message).toContain('Language must be one of');
    });

    it('rejects code exceeding 12,000 characters with 400 INVALID_INPUT', async () => {
      const hugeCode = 'x = 1;\n'.repeat(2500); // ~17,500 chars
      const res = await request(app)
        .post('/api/reviews')
        .send({
          language: 'javascript',
          code: hugeCode
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_INPUT');
      expect(res.body.error.message).toContain('12,000 characters');
    });

    it('rejects taskContext exceeding 2,000 characters with 400 INVALID_INPUT', async () => {
      const hugeContext = 'Explain this function. '.repeat(150); // > 3,000 chars
      const res = await request(app)
        .post('/api/reviews')
        .send({
          language: 'python',
          code: 'print(42)',
          taskContext: hugeContext
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_INPUT');
      expect(res.body.error.message).toContain('2,000 characters');
    });

    it('rejects unexpected additional root fields with 400 (strict schema)', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          language: 'python',
          code: 'print(1)',
          maliciousInjection: 'admin=true'
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_INPUT');
    });
  });

  describe('Undefined Routes', () => {
    it('returns 404 for unknown endpoints', async () => {
      const res = await request(app).get('/api/unknown');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });
  });
});
