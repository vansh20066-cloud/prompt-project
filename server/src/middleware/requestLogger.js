import { nanoid } from 'nanoid';

/**
 * Privacy-preserving request logger.
 * Complies with Section 11 of PRD:
 * NEVER logs student code, task context, or model response text.
 * Only logs request ID, method, path, HTTP status, and duration.
 */
export function requestLogger(req, res, next) {
  const requestId = nanoid(8);
  req.id = requestId;
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    // Log coarse metadata only
    console.log(
      `[HTTP] ${new Date().toISOString()} | reqId=${requestId} | ${req.method} ${req.originalUrl} | status=${status} | ${duration}ms`
    );
  });

  next();
}
