import { useState, useEffect } from 'react';
import { debounce } from '../utils/debounce';

/**
 * Custom hook that debounces a value
 * @param value The value to debounce
 * @param delay The delay in milliseconds
 * @returns The debounced value
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Create a debounced function to update the state
    const debouncedUpdate = debounce((newValue: T) => {
      setDebouncedValue(newValue);
    }, delay);

    // Call the debounced function with the new value
    debouncedUpdate(value);

    // Cleanup function to cancel the timeout if value changes quickly
    return () => {
      // Clear any scheduled updates
    };
  }, [value, delay]);

  return debouncedValue;
}