import React, { lazy, ComponentType, Suspense } from 'react';
import { CompactSkeleton, DefaultSkeleton } from '@/components/ui/suspense-boundary';
import ErrorBoundary from '@/components/ui/error-boundary';

/**
 * Options for lazy loading components
 */
interface LazyLoadOptions {
  /** Custom error fallback component */
  errorFallback?: React.ReactNode;
  /** Custom loading fallback component */
  loadingFallback?: React.ReactNode;
  /** Maximum number of retry attempts on load failure */
  maxRetries?: number;
  /** Delay in ms before showing loading state (prevents flickering) */
  delayMs?: number;
  /** Flag to use compact loading skeleton instead of default */
  compact?: boolean;
  /** Extra retry delay (increases with each retry) */
  retryDelay?: number;
}

/**
 * Delay rendering of a loading fallback to prevent UI flicker
 */
function DelayedFallback({ 
  children, 
  delayMs 
}: { 
  children: React.ReactNode; 
  delayMs: number;
}) {
  const [show, setShow] = React.useState(false);
  
  React.useEffect(() => {
    const timer = setTimeout(() => setShow(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);
  
  return show ? <>{children}</> : null;
}

/**
 * Enhanced lazy loading utility that includes:
 * - Automatic retry on chunk load failures
 * - Error boundary wrapping
 * - Suspense with skeleton feedback
 * - Performance optimizations to prevent layout shifts
 */
export function lazyLoad<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  options: LazyLoadOptions = {}
) {
  const {
    errorFallback,
    maxRetries = 2,
    delayMs = 300,
    compact = false,
    retryDelay = 1000,
  } = options;

  // Loading fallback based on compact option
  const loadingFallback = options.loadingFallback || (compact ? <CompactSkeleton /> : <DefaultSkeleton />);

  // Create component with retry logic
  const LazyComponent = lazy(() => {
    let retryCount = 0;

    const loadComponent = async (): Promise<{ default: T }> => {
      try {
        return await factory();
      } catch (error) {
        // If we've reached max retries, throw the error
        if (retryCount >= maxRetries) {
          console.error(`Failed to load component after ${maxRetries} retries`, error);
          throw error;
        }

        // Exponential backoff for retries
        const delay = retryDelay * Math.pow(2, retryCount);
        retryCount++;
        
        console.warn(`Error loading component. Retrying (${retryCount}/${maxRetries}) in ${delay}ms...`);
        
        // Wait and retry
        return new Promise((resolve) => {
          setTimeout(() => resolve(loadComponent()), delay);
        });
      }
    };

    return loadComponent();
  });

  // Return wrapped component with proper error and suspense boundaries
  function WrappedComponent(props: React.ComponentProps<T>) {
    return (
      <ErrorBoundary fallback={errorFallback}>
        <Suspense fallback={
          delayMs > 0 ? (
            <DelayedFallback delayMs={delayMs}>
              {loadingFallback}
            </DelayedFallback>
          ) : loadingFallback
        }>
          <LazyComponent {...props} />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return WrappedComponent;
}

export default lazyLoad;