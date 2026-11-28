/**
 * Formats Django REST Framework error responses into human-readable strings.
 */
export function formatError(error: any): string {
  if (!error) return 'An unknown error occurred';

  // Extract data from Axios error if present
  const data = error.response?.data;
  
  if (!data) {
    return error.message || 'Request failed';
  }

  // If it's a string, return it
  if (typeof data === 'string') {
    return data;
  }

  // Handle Django REST Framework standard formats
  if (typeof data === 'object') {
    // 1. Handle "detail" key (common in 401, 403, 404)
    if (data.detail && typeof data.detail === 'string') {
      return data.detail;
    }

    // 2. Handle field-specific errors
    const messages: string[] = [];
    
    for (const [key, value] of Object.entries(data)) {
      // Skip metadata
      if (key === 'status' || key === 'error') continue;

      if (Array.isArray(value)) {
        // value is an array of messages
        value.forEach(v => {
          messages.push(typeof v === 'string' ? v : JSON.stringify(v));
        });
      } else if (typeof value === 'string') {
        messages.push(value);
      } else if (typeof value === 'object' && value !== null) {
        // Recursive handling for nested objects
        messages.push(formatError({ response: { data: value } }));
      }
    }

    if (messages.length > 0) {
      // Remove duplicates and join with newlines
      return Array.from(new Set(messages)).join('\n');
    }
  }

  return JSON.stringify(data);
}
