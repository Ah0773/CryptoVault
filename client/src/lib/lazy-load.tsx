/**
 * Lazy Loading Module
 * 
 * This module provides utilities for lazy loading components and
 * dynamically importing modules to improve performance.
 */

import React, { lazy, Suspense, ComponentType, ReactNode } from 'react';

// Loading indicators or fallbacks
const DEFAULT_LOADING_TEXT = 'Loading...';

/**
 * Generic interface for the lazy loading component
 */
interface LazyComponentProps {
  fallback?: ReactNode;
}

/**
 * Create a lazy-loaded component with a custom fallback
 */
export function createLazyComponent<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  fallback?: ReactNode
): React.FC<React.ComponentProps<T> & LazyComponentProps> {
  const LazyComponent = lazy(importFn);
  
  return (props: React.ComponentProps<T> & LazyComponentProps) => (
    <Suspense fallback={props.fallback || fallback || <div>{DEFAULT_LOADING_TEXT}</div>}>
      <LazyComponent {...props} />
    </Suspense>
  );
}

/**
 * Options for lazy loading components
 */
export interface LazyLoadOptions {
  /** Show a compact/minimal loading indicator */
  compact?: boolean;
  /** Custom loading node to show while component is loading */
  loadingNode?: ReactNode;
}

/**
 * Lazy load a component with a loading state
 */
export function lazyLoad<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  options?: LazyLoadOptions | ReactNode
): React.FC<React.ComponentProps<T>> {
  const LazyComponent = lazy(importFn);
  
  // Handle the case where options is a ReactNode for backward compatibility
  let loadingNode: ReactNode;
  if (options && React.isValidElement(options)) {
    loadingNode = options;
  } else {
    const opts = options as LazyLoadOptions || {};
    loadingNode = opts.loadingNode || 
      (opts.compact ? <span className="text-xs text-muted-foreground">{DEFAULT_LOADING_TEXT}</span> 
      : <div className="p-2">{DEFAULT_LOADING_TEXT}</div>);
  }
  
  return (props: React.ComponentProps<T>) => (
    <Suspense fallback={loadingNode}>
      <LazyComponent {...props} />
    </Suspense>
  );
}

/**
 * Lazy load multiple components with a shared loading state
 */
export function lazyLoadGroup<T extends Record<string, ComponentType<any>>>(
  importFns: { [K in keyof T]: () => Promise<{ default: T[K] }> },
  loadingNode: ReactNode = <div>{DEFAULT_LOADING_TEXT}</div>
): { [K in keyof T]: React.FC<React.ComponentProps<T[K]>> } {
  const result = {} as { [K in keyof T]: React.FC<React.ComponentProps<T[K]>> };
  
  for (const key in importFns) {
    const LazyComponent = lazy(importFns[key]);
    
    result[key] = (props: any) => (
      <Suspense fallback={loadingNode}>
        <LazyComponent {...props} />
      </Suspense>
    );
  }
  
  return result;
}

/**
 * Lazy load and execute a module function
 */
export async function lazyLoadModule<T>(
  importFn: () => Promise<{ default: T }>,
  onProgress?: (progress: number) => void
): Promise<T> {
  try {
    // Simulate progress until the actual module is loaded
    let progress = 0;
    const progressInterval = setInterval(() => {
      progress = Math.min(progress + 5, 90);
      onProgress?.(progress);
    }, 100);
    
    // Load the module
    const module = await importFn();
    
    // Clear the progress interval and set to 100%
    clearInterval(progressInterval);
    onProgress?.(100);
    
    return module.default;
  } catch (error) {
    onProgress?.(0);
    console.error('Failed to lazy load module:', error);
    throw error;
  }
}

/**
 * Preload a component in the background
 */
export function preloadComponent<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>
): () => void {
  let loaded = false;
  let loadPromise: Promise<void> | null = null;
  
  return () => {
    if (loaded || loadPromise) return;
    
    loadPromise = importFn()
      .then(() => {
        loaded = true;
        loadPromise = null;
      })
      .catch(error => {
        console.error('Failed to preload component:', error);
        loadPromise = null;
      });
  };
}

export default {
  createLazyComponent,
  lazyLoad,
  lazyLoadGroup,
  lazyLoadModule,
  preloadComponent
};