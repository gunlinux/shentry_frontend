import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { globalErrorDispatcher } from '../utils/globalErrorDispatcher';

// Define error types
export type ErrorType = 'api' | 'network' | 'validation' | 'unknown' | 'auth';

// Define error structure
export interface AppError {
  id: string;
  message: string;
  type: ErrorType;
  timestamp: Date;
  details?: any;
}

// Define context state and actions
interface ErrorState {
  errors: AppError[];
}

type ErrorAction =
  | { type: 'ADD_ERROR'; payload: AppError }
  | { type: 'REMOVE_ERROR'; payload: string }
  | { type: 'CLEAR_ERRORS' };

// Create context
interface ErrorContextType {
  errors: AppError[];
  addError: (error: Omit<AppError, 'id' | 'timestamp'> & { message: string }) => void;
  removeError: (id: string) => void;
  clearErrors: () => void;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

// Reducer function
const errorReducer = (state: ErrorState, action: ErrorAction): ErrorState => {
  switch (action.type) {
    case 'ADD_ERROR':
      return {
        ...state,
        errors: [
          ...state.errors,
          action.payload,
        ],
      };
    case 'REMOVE_ERROR':
      return {
        ...state,
        errors: state.errors.filter((error) => error.id !== action.payload),
      };
    case 'CLEAR_ERRORS':
      return {
        ...state,
        errors: [],
      };
    default:
      return state;
  }
};

// Provider component
interface ErrorProviderProps {
  children: ReactNode;
}

export const ErrorProvider: React.FC<ErrorProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(errorReducer, { errors: [] });

  const addError = (error: Omit<AppError, 'id' | 'timestamp'> & { message: string }) => {
    const errorWithId: AppError = {
      ...error,
      id: Date.now().toString(),
      timestamp: new Date()
    };
    dispatch({ type: 'ADD_ERROR', payload: errorWithId });
  };

  const removeError = (id: string) => {
    dispatch({ type: 'REMOVE_ERROR', payload: id });
  };

  const clearErrors = () => {
    dispatch({ type: 'CLEAR_ERRORS' });
  };

  useEffect(() => {
    // Subscribe to global error dispatcher
    const unsubscribe = globalErrorDispatcher.subscribe((error) => {
      // Add the global error to our local state
      dispatch({ type: 'ADD_ERROR', payload: error });
    });

    // Cleanup subscription on unmount
    return unsubscribe;
  }, []);

  return (
    <ErrorContext.Provider
      value={{
        errors: state.errors,
        addError,
        removeError,
        clearErrors,
      }}
    >
      {children}
    </ErrorContext.Provider>
  );
};

// Custom hook to use error context
export const useError = (): ErrorContextType => {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useError must be used within an ErrorProvider');
  }
  return context;
};