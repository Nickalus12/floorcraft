export const errors: Record<number, string> = {
  400: "The request body is not valid JSON.",
  401: "Missing or invalid API key.",
  403: "This key cannot access that resource.",
  404: "No resource at this path.",
  429: "Too many requests. Retry after the time in Retry-After.",
};
