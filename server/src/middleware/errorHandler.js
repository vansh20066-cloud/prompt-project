import { ZodError } from 'zod';

export function errorHandler(err, req, res, next) {
  // If response headers were already sent, delegate to default express handler
  if (res.headersSent) {
    return next(err);
  }

  // Handle JSON body parse errors (e.g., malformed JSON or payload too large)
  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({
      error: {
        code: 'REQUEST_TOO_LARGE',
        message: 'The submitted request exceeds the maximum permitted size limit.'
      }
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Request body must be valid JSON.'
      }
    });
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    const message = firstIssue ? `${firstIssue.path.join('.') || 'input'}: ${firstIssue.message}` : 'Validation error';
    return res.status(400).json({
      error: {
        code: 'INVALID_INPUT',
        message
      }
    });
  }

  // Handle known error status codes
  const status = err.status || 500;
  let code = 'INTERNAL_ERROR';

  if (status === 400) code = 'INVALID_INPUT';
  else if (status === 413) code = 'REQUEST_TOO_LARGE';
  else if (status === 429) code = 'RATE_LIMITED';
  else if (status === 502) code = 'INVALID_MODEL_OUTPUT';
  else if (status === 503) code = 'PROVIDER_UNAVAILABLE';
  else if (status === 504) code = 'TIMEOUT';

  const userMessage =
    status >= 500
      ? (err.message || 'The review service encountered an unexpected error. Please retry.')
      : err.message;

  return res.status(status).json({
    error: {
      code,
      message: userMessage
    }
  });
}
