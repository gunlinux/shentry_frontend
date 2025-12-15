// Global error dispatcher - a utility that can be used in stores and other non-component contexts
// This will use a global event system to notify the error context

// Define error types
export type ErrorType = 'api' | 'network' | 'validation' | 'unknown' | 'auth';

// Define error structure
export interface GlobalError {
  id: string;
  message: string;
  type: ErrorType;
  timestamp: Date;
  details?: any;
}

// Define a global error dispatcher
class GlobalErrorDispatcher {
  private listeners: Array<(error: GlobalError) => void> = [];

  // Subscribe to error events
  subscribe(listener: (error: GlobalError) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Dispatch an error to all subscribers
  dispatch(error: Omit<GlobalError, 'id' | 'timestamp'> & { message: string }) {
    const errorWithId: GlobalError = {
      ...error,
      id: Date.now().toString(),
      timestamp: new Date()
    };
    
    this.listeners.forEach(listener => listener(errorWithId));
  }
}

// Create a single instance of the error dispatcher
export const globalErrorDispatcher = new GlobalErrorDispatcher();