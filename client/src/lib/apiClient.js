/**
 * API client for the C4 Code Review Assistant service.
 */
export async function requestReview({ language, code, taskContext }, signal) {
  try {
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        language,
        code,
        taskContext: taskContext && taskContext.trim().length > 0 ? taskContext.trim() : undefined
      }),
      signal
    });

    const data = await response.json();

    if (!response.ok) {
      const errorObj = data.error || {
        code: `HTTP_${response.status}`,
        message: data.message || 'An unexpected server error occurred.'
      };
      const error = new Error(errorObj.message);
      error.code = errorObj.code;
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      const abortErr = new Error('Review request was cancelled.');
      abortErr.code = 'CANCELLED';
      throw abortErr;
    }
    throw err;
  }
}

export async function checkServerHealth() {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false };
    return await res.json();
  } catch {
    return { ok: false };
  }
}
