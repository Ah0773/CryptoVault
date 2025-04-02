/**
 * API Client Configuration
 */
import { QueryClient } from '@tanstack/react-query';
import { isProduction } from './env-config';
import { trackError } from './monitoring';

// API timeout in milliseconds
const API_TIMEOUT = 30000;

/**
 * Custom fetch function with timeout and error handling
 */
export async function apiRequest<T = any>(
  url: string,
  options?: RequestInit
): Promise<T> {
  try {
    // Create an AbortController for the timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);
    
    // Add the signal to the fetch options
    const fetchOptions: RequestInit = {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    };
    
    // Execute the fetch request
    const response = await fetch(url, fetchOptions);
    
    // Clear the timeout
    clearTimeout(timeoutId);
    
    // Handle error responses
    if (!response.ok) {
      const errorMessage = await response.text();
      throw new Error(`API Error (${response.status}): ${errorMessage}`);
    }
    
    // Return parsed JSON response
    return await response.json();
  } catch (error) {
    const isTimeoutError = error instanceof DOMException && error.name === 'AbortError';
    
    // Track the error with appropriate severity
    trackError(error as Error, isTimeoutError ? 'medium' : 'high', {
      component: 'api-client',
      action: 'fetch',
      additionalData: {
        url,
        method: options?.method || 'GET',
        timeout: isTimeoutError,
      },
    });
    
    // Rethrow with enhanced message
    throw new Error(
      `API request failed: ${isTimeoutError ? 'Request timed out' : (error as Error).message}`
    );
  }
}

/**
 * Create a default query client
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: isProduction ? 1000 * 60 * 5 : 1000 * 60, // 5 minutes in prod, 1 minute in dev
        gcTime: isProduction ? 1000 * 60 * 15 : 1000 * 60 * 5, // 15 minutes in prod, 5 minutes in dev
        retry: isProduction ? 3 : 1, // More retries in production
        retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
        refetchOnWindowFocus: isProduction, // Only refetch on window focus in production
        refetchOnMount: true,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: isProduction ? 2 : 0, // Retry mutations in production
        retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 10000), // Exponential backoff
      }
    }
  });
}

// Create the query client instance
export const queryClient = createQueryClient();

export default queryClient;