/** Error options for a request body that must be a JSON object. */
export const bodyObjectOptions = {
  error: (issue: { input: unknown }) =>
    issue.input === undefined
      ? 'Request body is required'
      : 'Request body must be a JSON object',
};
