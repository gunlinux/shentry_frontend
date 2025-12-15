import { useError } from '../contexts/ErrorContext';

// Global error handler utility
export const useGlobalErrorHandler = () => {
  const { addError } = useError();

  const handleError = (error: any, type: 'api' | 'network' | 'validation' | 'unknown' | 'auth' = 'unknown', message?: string) => {
    // Determine error type based on the error object if not provided
    let errorType: 'api' | 'network' | 'validation' | 'unknown' | 'auth' = type;
    let errorMessage = message || 'An unknown error occurred';
    
    // Try to extract meaningful error information
    if (error.response) {
      // Server responded with error status
      if (error.response.status >= 500) {
        errorType = 'api';
        errorMessage = `Server error: ${error.response.status} ${error.response.statusText}`;
      } else if (error.response.status === 401) {
        errorType = 'auth';
        errorMessage = 'Authentication failed. Please log in again.';
      } else {
        errorType = 'api';
        errorMessage = error.response.data?.message || `Request failed: ${error.response.status} ${error.response.statusText}`;
      }
    } else if (error.request) {
      // Request was made but no response received
      errorType = 'network';
      errorMessage = 'Network error. Please check your connection.';
    } else {
      // Something else happened
      errorType = 'unknown';
      errorMessage = error.message || errorMessage;
    }

    // Add error to the global error context
    addError({
      message: errorMessage,
      type: errorType,
      details: error
    });
  };

  return { handleError };
};